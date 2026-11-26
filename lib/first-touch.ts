import { CLICK_ID_PARAMS, UTM_KEYS, type VisitPayload } from '@/lib/shop-visit';

/**
 * Browser-side half of the shop visit record (see lib/shop-visit.ts).
 *
 * The first page load in a tab remembers how the visitor arrived: by the time
 * they reach /shop, document.referrer only names our own page (or nothing, after
 * client-side navigation), and the UTM tags are gone from the URL.
 *
 * Kept in sessionStorage, so it describes this visit rather than the first ever,
 * and it is cleared when the tab closes. Storage can be unavailable (privacy
 * modes, blocked storage), in which case nothing is recorded and checkout still
 * works.
 */
const STORAGE_KEY = 'ifound_first_touch';

interface StoredFirstTouch {
  referrerHost: string | null;
  landingPath: string;
  utm: VisitPayload['utm'];
  clickId: VisitPayload['clickId'];
  landedAtMs: number;
}

/** Records this tab's first page load. Later loads in the same tab leave it alone. */
export function recordFirstTouch(): void {
  try {
    if (window.sessionStorage.getItem(STORAGE_KEY)) return;

    let referrerHost: string | null = null;
    if (document.referrer) {
      try {
        referrerHost = new URL(document.referrer).host || null;
      } catch {
        referrerHost = null;
      }
    }

    const params = new URLSearchParams(window.location.search);
    const utmEntries = UTM_KEYS.map((key) => [key, params.get(key)?.slice(0, 100) ?? ''] as const).filter(
      ([, value]) => value !== ''
    );

    const record: StoredFirstTouch = {
      referrerHost,
      landingPath: window.location.pathname.slice(0, 300),
      utm: utmEntries.length > 0 ? Object.fromEntries(utmEntries) : null,
      clickId: CLICK_ID_PARAMS.find((id) => params.has(id)) ?? null,
      landedAtMs: Date.now(),
    };
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Storage unavailable: nothing to record.
  }
}

/** The payload sent with a checkout request, or null if this tab recorded nothing. */
export function currentVisitPayload(): VisitPayload | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as StoredFirstTouch;
    return {
      referrerHost: stored.referrerHost ?? null,
      landingPath: stored.landingPath ?? null,
      utm: stored.utm ?? null,
      clickId: stored.clickId ?? null,
      secondsSinceLanding:
        typeof stored.landedAtMs === 'number' ? Math.max(0, Math.round((Date.now() - stored.landedAtMs) / 1000)) : null,
    };
  } catch {
    return null;
  }
}
