/**
 * Tests for the visit record stored on web shop orders.
 *
 * The client half is untrusted input written straight into Firestore, so the
 * sanitizer must cap and drop rather than pass anything through, and must never
 * throw (a bad payload must not cost us the order).
 */
import { describe, it, expect } from 'vitest';
import { buildShopVisitRecord, describeUserAgent, sanitizeVisitPayload } from '../shop-visit';

describe('sanitizeVisitPayload', () => {
  it('keeps a well-formed payload', () => {
    expect(
      sanitizeVisitPayload({
        referrerHost: 'L.Instagram.com',
        landingPath: '/pt/share/abc',
        utm: { utm_source: 'facebook', utm_campaign: 'tag-sale', other: 'x' },
        clickId: 'fbclid',
        secondsSinceLanding: 93.4,
      })
    ).toEqual({
      referrerHost: 'l.instagram.com',
      landingPath: '/pt/share/abc',
      utm: { utm_source: 'facebook', utm_campaign: 'tag-sale' },
      clickId: 'fbclid',
      secondsSinceLanding: 93,
    });
  });

  it('turns anything malformed into nulls without throwing', () => {
    for (const raw of [undefined, null, 'x', 42, [], { utm: 'x', clickId: 'evil', secondsSinceLanding: -1 }]) {
      expect(sanitizeVisitPayload(raw)).toEqual({
        referrerHost: null,
        landingPath: null,
        utm: null,
        clickId: null,
        secondsSinceLanding: null,
      });
    }
  });

  it('drops a referrer that is not a bare host and a path that is not a path', () => {
    const out = sanitizeVisitPayload({ referrerHost: 'https://x.com/a?b', landingPath: 'javascript:alert(1)' });
    expect(out.referrerHost).toBeNull();
    expect(out.landingPath).toBeNull();
  });

  it('caps long values', () => {
    const out = sanitizeVisitPayload({
      landingPath: '/' + 'a'.repeat(1000),
      utm: { utm_source: 'b'.repeat(500) },
      secondsSinceLanding: 1e12,
    });
    expect(out.landingPath).toHaveLength(300);
    expect(out.utm?.utm_source).toHaveLength(100);
    expect(out.secondsSinceLanding).toBe(30 * 24 * 60 * 60);
  });

  it('treats an all-empty utm object as no utm', () => {
    expect(sanitizeVisitPayload({ utm: { utm_source: '  ' } }).utm).toBeNull();
  });
});

describe('describeUserAgent', () => {
  it('recognises an iPhone in the Instagram browser', () => {
    expect(
      describeUserAgent(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 330.0.0.0 (iPhone14,5; iOS 17_5; pt_PT; FBAN/FBIOS)'
      )
    ).toEqual({ device: 'mobile', os: 'ios', inAppBrowser: 'instagram' });
  });

  it('recognises Android in the Facebook browser', () => {
    expect(
      describeUserAgent(
        'Mozilla/5.0 (Linux; Android 14; SM-S918B Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/470.0.0.0;]'
      )
    ).toEqual({ device: 'mobile', os: 'android', inAppBrowser: 'facebook' });
  });

  it('recognises plain desktop and tablet browsers', () => {
    expect(
      describeUserAgent(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15'
      )
    ).toEqual({ device: 'desktop', os: 'macos', inAppBrowser: null });
    expect(
      describeUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36')
    ).toEqual({ device: 'desktop', os: 'windows', inAppBrowser: null });
    expect(
      describeUserAgent('Mozilla/5.0 (Linux; Android 13; SM-X710) AppleWebKit/537.36 Chrome/126.0 Safari/537.36')
    ).toEqual({ device: 'tablet', os: 'android', inAppBrowser: null });
  });

  it('returns nulls without a user agent', () => {
    expect(describeUserAgent(null)).toEqual({ device: null, os: null, inAppBrowser: null });
  });
});

describe('buildShopVisitRecord', () => {
  it('merges the checked client half with what the server saw', () => {
    expect(
      buildShopVisitRecord({ landingPath: '/fr', clickId: 'gclid' }, { country: 'FR', userAgent: null })
    ).toEqual({
      referrerHost: null,
      landingPath: '/fr',
      utm: null,
      clickId: 'gclid',
      secondsSinceLanding: null,
      country: 'FR',
      device: null,
      os: null,
      inAppBrowser: null,
    });
  });
});
