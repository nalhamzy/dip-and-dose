// Site settings. Environment variables (set on the Render service) override the defaults.

export const SITE = {
  name: 'Dip & Dose',
  tagline: 'Pool maths, done for you',
  url: (process.env.SITE_URL || 'https://dip-and-dose.onrender.com').replace(/\/$/, ''),
  gscToken: process.env.GSC_TOKEN || '', // Google Search Console meta-tag verification
  owner: 'Ideal Intelligence',
  contact: 'support@idealailabs.com',
};

/** Date the dose maths and ranges were last checked against the published sources. */
export const CHECKED = '2026-12-12';

export const INDEXNOW_KEY = '7c1f0a9e5b3d4f6a8e2c9b1d0f4a6c3e';

/**
 * Money switches. Everything is OFF until the owner joins a program and sets the value on Render.
 * With no values the site shows no ads and no partner links at all.
 *   ADSENSE_CLIENT  e.g. ca-pub-1234567890123456 (adds the AdSense loader and ad slots)
 *   PARTNER_LINKS   JSON: { "robot": { "name": "Aiper", "url": "https://..." }, "salt": {...}, "test": {...}, "chem": {...} }
 *                   Each key switches on one "Where to get it" link in the matching places.
 */
export const MONEY = {
  adsenseClient: process.env.ADSENSE_CLIENT || '',
  partners: (() => { try { return JSON.parse(process.env.PARTNER_LINKS || '{}'); } catch { return {}; } })(),
};
