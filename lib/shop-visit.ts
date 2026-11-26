/**
 * Where a web shop buyer came from, stored on their ShopOrders document.
 *
 * Web orders used to carry nothing about the visit, so an abandoned checkout
 * could not be traced back to a source at all. This records two halves:
 *
 * - What the browser saw when the visitor first arrived in this tab (external
 *   referrer, landing page, UTM tags, ad click id). It is captured on the first
 *   page load by FirstTouchRecorder and sent with the checkout request.
 * - What the server can see for itself: IP country, device, and whether the
 *   page was opened in a social app's in-app browser. Those browsers often send
 *   no referrer, so the user agent is the only clue that a visit came from
 *   Instagram or Facebook.
 *
 * Analytics only, never used to price or gate anything. The client half is
 * untrusted, so every field is checked and capped here. No IP address or raw
 * user agent is kept.
 */

export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
export type UtmKey = (typeof UTM_KEYS)[number];

/** Ad click ids whose presence says the visit came from a paid or tracked link. Values are never kept. */
export const CLICK_ID_PARAMS = ['fbclid', 'gclid', 'ttclid', 'msclkid'] as const;
export type ClickId = (typeof CLICK_ID_PARAMS)[number];

/** What the client sends with the checkout request. */
export interface VisitPayload {
  referrerHost: string | null;
  landingPath: string | null;
  utm: Partial<Record<UtmKey, string>> | null;
  clickId: ClickId | null;
  secondsSinceLanding: number | null;
}

export type DeviceClass = 'mobile' | 'tablet' | 'desktop';
export type OsName = 'ios' | 'android' | 'windows' | 'macos' | 'chromeos' | 'linux' | 'other';
export type InAppBrowser = 'instagram' | 'facebook' | 'tiktok' | 'whatsapp' | 'messenger' | 'linkedin' | 'snapchat';

/** What is stored on the order as `visit`. */
export interface ShopVisitRecord extends VisitPayload {
  country: string | null;
  device: DeviceClass | null;
  os: OsName | null;
  inAppBrowser: InAppBrowser | null;
}

const MAX_SECONDS_SINCE_LANDING = 30 * 24 * 60 * 60;

function cappedString(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, max) : null;
}

/** Checks and caps the client's half. Anything malformed becomes null rather than failing the checkout. */
export function sanitizeVisitPayload(raw: unknown): VisitPayload {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;

  let utm: VisitPayload['utm'] = null;
  if (input.utm && typeof input.utm === 'object') {
    const rawUtm = input.utm as Record<string, unknown>;
    const entries = UTM_KEYS.map((key) => [key, cappedString(rawUtm[key], 100)] as const).filter(
      (entry): entry is readonly [UtmKey, string] => entry[1] !== null
    );
    if (entries.length > 0) utm = Object.fromEntries(entries);
  }

  const seconds = input.secondsSinceLanding;
  const secondsSinceLanding =
    typeof seconds === 'number' && Number.isFinite(seconds) && seconds >= 0
      ? Math.min(Math.round(seconds), MAX_SECONDS_SINCE_LANDING)
      : null;

  const referrerHost = cappedString(input.referrerHost, 200);
  const landingPath = cappedString(input.landingPath, 300);

  return {
    // A host is all we keep; anything shaped otherwise is dropped.
    referrerHost: referrerHost && /^[a-z0-9.-]+(:\d+)?$/i.test(referrerHost) ? referrerHost.toLowerCase() : null,
    landingPath: landingPath && landingPath.startsWith('/') ? landingPath : null,
    utm,
    clickId: CLICK_ID_PARAMS.find((id) => id === input.clickId) ?? null,
    secondsSinceLanding,
  };
}

/** Coarse facts from the user agent. The raw string is not stored. */
export function describeUserAgent(userAgent: string | null): {
  device: DeviceClass | null;
  os: OsName | null;
  inAppBrowser: InAppBrowser | null;
} {
  if (!userAgent) return { device: null, os: null, inAppBrowser: null };
  const ua = userAgent;

  // iOS first: its user agents also say "like Mac OS X".
  const os: OsName = /iPhone|iPad|iPod/.test(ua)
    ? 'ios'
    : /Android/.test(ua)
      ? 'android'
      : /CrOS/.test(ua)
        ? 'chromeos'
        : /Windows/.test(ua)
          ? 'windows'
          : /Macintosh|Mac OS X/.test(ua)
            ? 'macos'
            : /Linux/.test(ua)
              ? 'linux'
              : 'other';

  const device: DeviceClass =
    /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua))
      ? 'tablet'
      : /Mobi|iPhone|iPod|Android/.test(ua)
        ? 'mobile'
        : 'desktop';

  // Order matters: Instagram's and Messenger's browsers also carry Facebook's FBAN/FBAV tokens.
  const inAppBrowser: InAppBrowser | null = /Instagram/.test(ua)
    ? 'instagram'
    : /FBAN\/Messenger|FB_IAB\/MESSENGER|MessengerForiOS|MessengerLite/i.test(ua)
      ? 'messenger'
      : /FBAN|FBAV|FB_IAB|FBIOS|\[FB/.test(ua)
        ? 'facebook'
        : /musical_ly|TikTok|BytedanceWebview/i.test(ua)
          ? 'tiktok'
          : /WhatsApp/i.test(ua)
            ? 'whatsapp'
            : /LinkedInApp/i.test(ua)
              ? 'linkedin'
              : /Snapchat/i.test(ua)
                ? 'snapchat'
                : null;

  return { device, os, inAppBrowser };
}

/** The full `visit` record for an order: the client's checked half plus what the server sees. */
export function buildShopVisitRecord(
  rawPayload: unknown,
  server: { country: string | null; userAgent: string | null }
): ShopVisitRecord {
  return {
    ...sanitizeVisitPayload(rawPayload),
    country: server.country,
    ...describeUserAgent(server.userAgent),
  };
}
