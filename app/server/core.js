// ============================================================================================
// core.js — the event settings and how they reach every page and message.
//
// The app's text is written once with placeholders such as ⟦EV⟧ (event name) or ⟦VENUE⟧.
// The settings (saved by the setup wizard in D1, table docs, col 'kit', id 'event') fill them:
//   - pages (index.html, screen.html, ...) are filled when served (see servePage),
//   - API answers are filled on the way out (fillResp),
//   - WhatsApp and other outgoing requests are filled just before they leave (fetchT).
// Dates: the built-in schedule (registration close, reminders, family pass, certificates ...) was
// written for an event on BASE_DAY. Every date moves by (event date − BASE_DAY), so the whole
// schedule follows the event date chosen in the wizard. Placeholders:
//   ⟦D:2026-12-16:d M⟧   -> a date shown as text (formats below), moved to the new event date
//   ⟦DI:2026-12-26T14:00:00+05:30⟧ -> the same moved date as ISO text (pages only); EVT('…') in the server
// ============================================================================================

const BASE_DAY = '2026-12-26';
const DATE_INIT = [];               // top-level date constants of app.js re-run here when the settings change
const TOK_RX = /( ?)⟦([A-Za-z_][A-Za-z0-9_]*)(?::([^⟧]*))?⟧/g;

const CFG_DEF = {
  ready: false,                     // false until the setup wizard is finished: the home page opens /setup
  event: 'Family Meet 2027',        // full event name
  short: 'Family Meet',             // short name (used where the year is not needed)
  org: 'Our Org',                   // organisation short name or initials
  orgFull: 'Our Organisation',      // organisation full name
  zone: 'Region',                   // zone / region / district name
  lead: 'Leadership',               // the group in which leaders from outside every chapter register
  tag: 'Together',                  // hashtag / tagline
  venue: 'Venue name', city: 'City', region: 'State',
  eventL: '', shortL: '', venueL: '', cityL: '', regionL: '',   // the same in the local language (optional)
  mapUrl: '',                       // Google Maps link of the venue (made from venue + city when empty)
  date: '2027-02-27',               // event day, YYYY-MM-DD
  report: '2:30 PM',                // reporting time
  tz: '+05:30', tzName: 'IST', tzId: 'Asia/Kolkata',
  cc: '91',                         // country calling code for WhatsApp
  theme: 'royal',                   // colour preset (THEMES)
  groups: [],                       // [{ id: 'ALPHA', city: 'City A', l: '' }]  chapters with their city
  owner: '',                        // user id of the site owner (made by the first login)
  special: { invite: [], evoff: [], evres: [] },  // user ids with extra rights (flyer maker, official time marks, results)
  signs: [{ n: '', t: '' }, { n: '', t: '' }],   // the two names and titles printed on certificates and thank-you notes
  drawSkip: [],                     // names left out of the lucky draw
  lat: 23.02, lon: 72.57,              // venue location for the weather card (decimal degrees)
  lunch: [],
  live: '',
  mapNote: '',                      // one line about the entry gate, parking ... sent with the venue map                         // live-stream link (YouTube etc.) sent on the event day                        // cities whose own-car families get the 'lunch on the way' question
  desig: [],                        // designations (empty: the defaults of setup.js)
  wa: 'none',                       // WhatsApp provider chosen in the wizard: none | meta | aisensy | onbbits | other
  v: 1,                             // version, raised by every save (pages are re-filled)
};
let CFG = JSON.parse(JSON.stringify(CFG_DEF)), CFG_AT = 0, SHIFT = 0, KIT = { roster: {}, leaders: null, people: [] };

// ---------- loading and saving ----------
async function loadCfg(env, force) {
  if (!force && CFG_AT && Date.now() - CFG_AT < 30e3) return CFG;
  try {
    const R = (await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'kit'").all()).results || [];
    const o = {}; R.forEach(r => { try { o[r.id] = JSON.parse(r.val); } catch { } });
    CFG = normCfg({ ...CFG_DEF, ...(o.event || {}) });
    KIT = { roster: o.roster || {}, leaders: o.leaders || null, people: Array.isArray(o.people) ? o.people : [] };
  } catch (e) { /* first run: the tables are made by init() */ }
  CFG_AT = Date.now();
  applyCfg();
  return CFG;
}
async function kitPut(env, id, val) {
  const now = Date.now();
  await env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('kit', ?, ?, ?) ON CONFLICT(col, id) DO UPDATE SET val = excluded.val, ts = excluded.ts").bind(id, JSON.stringify(val), now).run();
}
async function cfgSave(env, patch) {
  await loadCfg(env, true);
  const next = normCfg({ ...CFG, ...patch, v: (CFG.v || 1) + 1 });
  await kitPut(env, 'event', next);
  await loadCfg(env, true);
  PAGE_C.clear();
  return CFG;
}
// text of the settings goes into pages and JavaScript as it is, so quotes, < > and braces are taken out
const cleanTxt = (v, max = 120) => String(v == null ? '' : v).replace(/[\u0000-\u001f'"`\\<>{}⟦⟧]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
function normCfg(c) {
  const o = { ...CFG_DEF, ...c };
  for (const k of ['event', 'short', 'org', 'orgFull', 'zone', 'lead', 'tag', 'venue', 'city', 'region', 'eventL', 'shortL', 'venueL', 'cityL', 'regionL', 'report', 'tzName']) o[k] = cleanTxt(o[k]);
  o.mapUrl = /^https:\/\/[^\s'"<>`\\]+$/.test(String(o.mapUrl || '')) ? String(o.mapUrl).slice(0, 400) : '';
  o.date = /^20\d\d-\d\d-\d\d$/.test(o.date) ? o.date : CFG_DEF.date;
  o.tz = /^[+-]\d\d:\d\d$/.test(o.tz) ? o.tz : CFG_DEF.tz;
  o.tzId = /^[A-Za-z_]+\/[A-Za-z_+-]+$/.test(o.tzId) ? o.tzId : CFG_DEF.tzId;
  o.cc = /^\d{1,4}$/.test(String(o.cc)) ? String(o.cc) : '91';
  o.theme = THEMES[o.theme] ? o.theme : 'royal';
  o.groups = (Array.isArray(o.groups) ? o.groups : []).map(g => ({ id: String(g.id || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16), city: cleanTxt(g.city, 40) || o.city, l: cleanTxt(g.l, 40) }))
    .filter((g, i, a) => g.id.length >= 2 && a.findIndex(x => x.id === g.id) === i).slice(0, 60);
  const sp = o.special || {}; o.special = { invite: ids(sp.invite), evoff: ids(sp.evoff), evres: ids(sp.evres) };
  o.signs = [0, 1].map(i => { const x = (Array.isArray(o.signs) && o.signs[i]) || {}; return { n: cleanTxt(x.n, 60).toUpperCase(), t: cleanTxt(x.t, 60) }; });
  o.drawSkip = (Array.isArray(o.drawSkip) ? o.drawSkip : []).map(x => cleanTxt(x, 80).toUpperCase()).filter(Boolean).slice(0, 200);
  o.wa = ['none', 'meta', 'aisensy', 'onbbits', 'other'].includes(o.wa) ? o.wa : 'none';
  o.lat = Math.max(-90, Math.min(90, +o.lat || 0)); o.lon = Math.max(-180, Math.min(180, +o.lon || 0));
  o.lunch = (Array.isArray(o.lunch) ? o.lunch : []).map(x => cleanTxt(x, 40)).filter(Boolean).slice(0, 20);
  o.mapNote = cleanTxt(o.mapNote, 300);
  o.live = /^https:\/\/[^\s'"<>`\\]+$/.test(String(o.live || '')) ? String(o.live).slice(0, 300) : '';
  o.owner = /^u_[\w-]{1,30}$/.test(o.owner || '') ? o.owner : '';
  o.ready = !!o.ready; o.v = +o.v || 1;
  return o;
}
function ids(a) { return (Array.isArray(a) ? a : []).filter(x => /^u_[\w-]{1,30}$/.test(x)).slice(0, 50); }
function applyCfg() {
  SHIFT = Math.round((Date.parse(CFG.date + 'T00:00:00Z') - Date.parse(BASE_DAY + 'T00:00:00Z')) / 864e5) || 0;
  DATE_INIT.forEach(f => { try { f(); } catch (e) { console.error('date init', e && e.message); } });
  if (typeof applyGroups === 'function') { try { applyGroups(); } catch (e) { console.error('groups', e && e.message); } }
}

// ---------- dates and time zone ----------
const TZS = () => CFG.tz;
const TZH = () => { const m = /^([+-])(\d\d):(\d\d)$/.exec(CFG.tz) || [0, '+', '05', '30']; return (m[1] === '-' ? -1 : 1) * (+m[2] + m[3] / 60); };
function EVT(s) {
  s = String(s);
  const d = new Date(Date.parse(s.slice(0, 10) + 'T00:00:00Z') + SHIFT * 864e5).toISOString().slice(0, 10);
  if (s.length <= 10) return d;
  return d + s.slice(10).replace(/([+-]\d\d:\d\d|Z)$/, '') + CFG.tz;
}
const MON_L = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WDAY_L = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MON_G = ['જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઑગસ્ટ', 'સપ્ટેમ્બર', 'ઑક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર'];
const WDAY_G = ['રવિવાર', 'સોમવાર', 'મંગળવાર', 'બુધવાર', 'ગુરુવાર', 'શુક્રવાર', 'શનિવાર'];
// formats: W weekday, w short weekday, d day, dd 2-digit day, M month, m short month, nn 2-digit month, Y year,
//          V weekday in Gujarati, G month in Gujarati; a leading U makes it upper case
function fmtD(iso, f) {
  let up = false; if (f[0] === 'U') { up = true; f = f.slice(1); }
  const t = new Date(EVT(iso.slice(0, 10)) + 'T12:00:00Z'), D = t.getUTCDate(), M = t.getUTCMonth(), W = t.getUTCDay();
  const o = f.replace(/dd|nn|[WwdMmYVG]/g, k => ({ dd: String(D).padStart(2, '0'), nn: String(M + 1).padStart(2, '0'), W: WDAY_L[W], w: WDAY_L[W].slice(0, 3), d: String(D), M: MON_L[M], m: MON_L[M].slice(0, 3), Y: String(t.getUTCFullYear()), V: WDAY_G[W], G: MON_G[M] })[k]);
  return up ? o.toUpperCase() : o;
}

// ---------- the placeholders ----------
function tokMap() {
  const c = CFG, map = c.mapUrl || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([c.venue, c.city].filter(Boolean).join(' '));
  const slugT = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'event';
  return {
    EV: c.event, EVS: c.short || c.event, EV_L: c.eventL || c.event, EVS_L: c.shortL || c.eventL || c.short || c.event,
    EVS_HASH: String(c.short || c.event).replace(/[^A-Za-z0-9]/g, ''), ORG: c.org, ORGF: c.orgFull || c.org, ZONE: c.zone, LEAD: c.lead,
    TAG: c.tag, VENUE: c.venue, VENUE_L: c.venueL || c.venue, CITY: c.city, CITY_L: c.cityL || c.city, REGION: c.region, REGION_L: c.regionL || c.region,
    MAPURL: map, SITE: c.site || '', HOST: String(c.site || '').replace(/^https?:\/\//, ''), FILE: slugT(c.event), REPORT: c.report,
    SIGN1: c.signs[0].n || ('TEAM ' + c.org).toUpperCase(), SIGN1T: c.signs[0].t || [c.org, c.zone].filter(Boolean).join(' '),
    SIGN2: c.signs[1].n || ('TEAM ' + (c.short || c.event)).toUpperCase(), SIGN2T: c.signs[1].t || [c.zone, c.event].filter(Boolean).join(' · '),
    TZ: c.tz, TZH: String(TZH()), TZN: c.tzName, TZID: c.tzId,
  };
}
// JSON placeholders, only used inside <script> blocks of the pages
function tokJson(n) {
  if (n === 'CITIES_JSON') return JSON.stringify(cityList());
  if (n === 'GROUPS_JSON') return JSON.stringify(CFG.groups);
  if (n === 'MEMBERS_JSON') return JSON.stringify(KIT.roster || {});
  if (n === 'LEADERS_JSON') return JSON.stringify(KIT.leaders || { top: { ZA: '', areas: [] }, chapters: {}, coffee_tables: {} });
  if (n === 'CITY_OPTIONS') return cityList().map(c => '<option>' + c[0] + '</option>').join('');
  if (n === 'CFG_JSON') { const { owner, special, drawSkip, ...pub } = CFG; return JSON.stringify(pub); }
  return null;
}
function cityList() {
  const m = new Map();
  CFG.groups.forEach(g => { if (!m.has(g.city)) m.set(g.city, []); m.get(g.city).push(g.id); });
  return [...m.entries()];
}
function fillT(s) {
  if (typeof s !== 'string' || s.indexOf('⟦') < 0) return s;
  const M = tokMap();
  return s.replace(TOK_RX, (all, sp, n, a) => {
    let v;
    const N = n.toUpperCase(), low = n !== N && n === n.toLowerCase();
    if (N === 'D') v = a ? fmtD(a.split(':')[0], a.slice(a.indexOf(':') + 1)) : '';
    else if (N === 'DI') v = a ? EVT(a) : '';
    else if (/_JSON$|_OPTIONS$/.test(N)) v = tokJson(N);
    else if (N.endsWith('_U') && M[N.slice(0, -2)] != null) v = String(M[N.slice(0, -2)]).toUpperCase();
    else v = M[N];
    if (v == null) return all;
    v = String(v); if (low) v = v.toLowerCase();
    return v === '' ? '' : sp + v;
  }).replace(/⟦[^⟧\n]{0,60}$/, '');
}
// a pattern written with placeholders (server code): the filled values are matched as plain text
const escRx = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function rxT(src, fl) { return new RegExp(src.replace(TOK_RX, m => escRx(fillT(m))), fl || ''); }

// ---------- colours: a preset moves the maroon and gold of the built-in design to other hues ----------
const THEMES = {
  royal: { name: 'Royal purple & gold', p: 268, a: 45 },
  ocean: { name: 'Deep blue & amber', p: 218, a: 38 },
  emerald: { name: 'Emerald & gold', p: 158, a: 46 },
  maroon: { name: 'Maroon & gold', p: null, a: null },
  sunset: { name: 'Wine & orange', p: 345, a: 24 },
  slate: { name: 'Charcoal & gold', p: 220, ps: 0.18, a: 44 },
};
function hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return [h, s, l];
}
function rgb(h, s, l) {
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map(x => Math.round(x * 255));
}
function themeOne(r, g, b) {
  const t = THEMES[CFG.theme]; if (!t || t.p == null) return null;
  const [h, s, l] = hsl(r, g, b);
  if (s >= 0.25 && (h >= 328 || h <= 6)) return rgb(t.p, Math.min(1, s * (t.ps || 1)), l);
  if (s >= 0.4 && h >= 36 && h <= 58) return rgb(t.a, s, l);
  return null;
}
function recolor(t) {
  const th = THEMES[CFG.theme]; if (!th || th.p == null) return t;
  const hex2 = x => x.toString(16).padStart(2, '0');
  t = t.replace(/#([0-9a-fA-F]{6})\b/g, (m, x) => { const n = themeOne(parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4), 16)); return n ? '#' + n.map(hex2).join('') : m; });
  t = t.replace(/rgba?\((\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})/g, (m, r, g, b) => { const n = themeOne(+r, +g, +b); return n ? m.replace(/\(.*/, '(' + n.join(',')) : m; });
  return t;
}

// ---------- serving: pages, answers, outgoing requests ----------
const PAGE_C = new Map();
async function servePage(req, env, url) {
  await loadCfg(env);
  if (url.origin.startsWith('https:') && CFG.site !== url.origin) CFG.site = url.origin;
  const p = url.pathname;
  if (!CFG.ready && (p === '/' || p === '/index.html')) return Response.redirect(url.origin + '/setup', 302);
  const b = p.match(/^\/b\/([a-z0-9-]{2,30}\.(png|jpg|ics))$/);
  if (b) return brandGet(env, url, b[1]);
  const r = await env.ASSETS.fetch(req);
  const ct = r.headers.get('content-type') || '';
  if (r.status !== 200 || !/text\/html|json|manifest|text\/plain|calendar/.test(ct)) return r;
  const key = p + '|' + CFG.v + '|' + CFG.site;
  let t = PAGE_C.get(key);
  if (t == null) {
    t = await r.text();
    if (t.indexOf('⟦') >= 0) t = fillT(t);
    if (/html/.test(ct)) t = recolor(t);
    if (PAGE_C.size > 40) PAGE_C.clear();
    PAGE_C.set(key, t);
  }
  const h = new Headers(r.headers); h.delete('content-length'); h.delete('etag'); h.set('cache-control', 'no-cache');
  return new Response(req.method === 'HEAD' ? null : t, { status: 200, headers: h });
}
async function fillResp(r) {
  const ct = r.headers.get('content-type') || '';
  if (!/json|text\/|javascript/.test(ct) || r.status === 204 || r.status === 206) return r;
  let t = await r.text();
  if (t.indexOf('⟦') >= 0) t = fillT(t);
  if (/html/.test(ct)) t = recolor(t);
  const h = new Headers(r.headers); h.delete('content-length');
  return new Response(t, { status: r.status, headers: h });
}
// every outgoing request of the server (WhatsApp, Meta, weather ...) goes through here, so its text is filled
const fetchT = (u, o) => {
  if (typeof u === 'string' && u.indexOf('⟦') >= 0) u = fillT(u);
  if (o && typeof o.body === 'string' && o.body.indexOf('⟦') >= 0) o = { ...o, body: fillT(o.body) };
  return fetch(u, o);
};

// ---------- brand pictures: uploaded in the wizard (D1 blobs 'brand:<name>'), else the neutral defaults in /a/brand ----------
const BRAND = {
  'lockup.png': 'Logo for dark backgrounds (organisation + event), transparent PNG',
  'org-logo.png': 'Organisation logo, white, transparent PNG',
  'event-logo.png': 'Event logo, transparent PNG',
  'lockup-bg.jpg': 'Logo on the theme background (JPG, used on certificates and flyers)',
  'poster.jpg': 'Link preview picture, 1280 × 720',
  'hero.jpg': 'Top picture of the home page, wide (2100 × 900)',
  'story-bg.jpg': 'Background for shareable posts, 1080 × 1920',
  'wa-invite.jpg': 'WhatsApp header: invitation / registration reminder, 1080 × 1350',
  'wa-thanks.jpg': 'WhatsApp header: thank you / registration done, 1080 × 1350',
  'wa-update.jpg': 'WhatsApp header: every other update, 1080 × 1350',
  'venue-map.jpg': 'Venue map',
  'icon-192.png': 'App icon 192 × 192', 'icon-512.png': 'App icon 512 × 512', 'icon-maskable-512.png': 'App icon (maskable) 512 × 512',
  'apple-touch-icon.png': 'iPhone icon 180 × 180', 'favicon-32.png': 'Browser icon 32 × 32',
};
const BRAND_FALLBACK = { 'org-logo.png': 'lockup.png', 'event-logo.png': 'lockup.png' };
async function brandGet(env, url, name) {
  if (name === 'event.ics') return icsGet();
  if (!BRAND[name]) return new Response('Not found', { status: 404 });
  for (const n of [name, BRAND_FALLBACK[name]].filter(Boolean)) {
    const b = await env.DB.prepare('SELECT type, data FROM blobs WHERE k = ?').bind('brand:' + n).first().catch(() => null);
    if (b) return new Response(new Uint8Array(b.data), { headers: { 'content-type': b.type, 'cache-control': 'public, max-age=300' } });
  }
  return env.ASSETS.fetch(new Request(url.origin + '/a/brand/' + name));
}
function icsGet() {
  const d = CFG.date.replace(/-/g, ''), m = /(\d{1,2}):(\d\d)\s*(AM|PM)?/i.exec(CFG.report) || [0, '14', '30', ''];
  let h = +m[1] % 12 + (/pm/i.test(m[3] || '') ? 12 : 0); if (!m[3]) h = +m[1];
  const t = String(h).padStart(2, '0') + m[2] + '00';
  const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//event-kit//EN', 'BEGIN:VEVENT', 'UID:' + d + '-' + tokMap().FILE + '@event-kit',
    'DTSTART;TZID=' + CFG.tzId + ':' + d + 'T' + t, 'DURATION:PT8H', 'SUMMARY:' + [CFG.org, CFG.event].filter(Boolean).join(' '), 'LOCATION:' + [CFG.venue, CFG.city].filter(Boolean).join(', '),
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  return new Response(body, { headers: { 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': 'attachment; filename="' + tokMap().FILE + '.ics"' } });
}
