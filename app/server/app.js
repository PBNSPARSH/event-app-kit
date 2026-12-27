let REGEND = Date.parse(EVT("2026-12-16T23:59:59")); DATE_INIT.push(() => { REGEND = Date.parse(EVT("2026-12-16T23:59:59")); });

let NEWREG_END = Date.parse(EVT("2026-12-24T23:59:59")); DATE_INIT.push(() => { NEWREG_END = Date.parse(EVT("2026-12-24T23:59:59")); });

let DESK_END = Date.parse(EVT("2026-12-26T23:59:59")); DATE_INIT.push(() => { DESK_END = Date.parse(EVT("2026-12-26T23:59:59")); });
const COLS = new Set(['rsvp', 'busloc', 'buses', 'busa', 'buslist', 'busx', 'pgrp', 'regs', 'roles', 'travel', 'settings', 'budget', 'appr', 'paid', 'kitty', 'props', 'plan', 'perf', 'perfm', 'demo', 'org', 'media', 'fin', 'jury', 'teams', 'tasks', 'vendors', 'cash', 'stage', 'chk', 'board', 'run', 'busst']);
const PUBLIC_COLS = ['settings', 'plan'];
let CITIES = [], CITY_CH = {}, CHAPTERS = new Set(), CITY_OF = {};
// the chapters (groups) and their cities come from the settings (setup wizard); rebuilt by applyCfg()
function applyGroups() {
  CITIES = cityList(); CITY_CH = Object.fromEntries(CITIES); CHAPTERS = new Set(CITIES.flatMap(c => c[1]));
  CITY_OF = Object.fromEntries(CITIES.flatMap(([c, l]) => l.map(h => [h, c])));
  ROSTER0 = KIT.roster || {};
  INVITE_IDS = new Set(CFG.special.invite); EV_OFF = new Set(CFG.special.evoff); EV_RES = new Set(CFG.special.evres);
  VCH.length = 0; VCH.push(...CFG.groups.map(g => g.id).sort());
  Object.keys(GU_CH).forEach(k => delete GU_CH[k]); CFG.groups.forEach(g => { if (g.l) GU_CH[g.id] = g.l; });
  DRAW_SKIP.length = 0; DRAW_SKIP.push(...CFG.drawSkip);
  ZONE_REG.length = 0; ZONE_REG.push('TEST FAMILY', ...KIT.people.filter(x => x.zone).map(x => x.name));
}
const PUBLIC_REG_FIELDS = ['chapter', 'city', 'going', 'spouse', 'kidsU', 'kidsO', 'bus', 'food', 'swami', 'jain', 'ros'];
const MAX_BODY = 16384;
const SESSION_DAYS = 120;

let INVITE_IDS = new Set();
const ALL_V = ['evaluate', 'photos', 'stagescreen', 'dashboard', 'tasks', 'registration', 'ganatri', 'sheet', 'teams', 'team', 'perf', 'program', 'finance', 'vendor', 'media', 'user', 'checkin', 'pickup', 'runsheet', 'food', 'flow', 'pgroups', 'busplan', 'command', 'cperf'];
const ROLES = {
  admin: { v: ALL_V, w: [...COLS] },
  main: { v: ALL_V, w: ['buses', 'busa', 'buslist', 'busx', 'pgrp', 'regs', 'roles', 'travel', 'org', 'perf', 'perfm', 'demo', 'props', 'budget', 'media', 'plan', 'teams', 'vendors', 'chk', 'board', 'run'] },
  finance: { v: ['dashboard', 'ganatri', 'teams', 'finance', 'vendor', 'user', 'runsheet', 'food'], w: ['budget', 'paid', 'kitty', 'fin', 'vendors'] },
  ops: { v: ['dashboard', 'registration', 'ganatri', 'sheet', 'teams', 'team', 'busplan', 'command', 'user', 'checkin', 'pickup', 'runsheet', 'food'], w: ['regs', 'travel', 'roles', 'chk', 'board', 'buses', 'busa', 'buslist', 'busx'] },
  cultural: { v: ['dashboard', 'ganatri', 'team', 'teams', 'perf', 'pgroups', 'cperf', 'stagescreen', 'program', 'user', 'runsheet'], w: ['perf', 'perfm', 'demo', 'props', 'run', 'pgrp'] },

  perfco: { v: ['dashboard', 'pgroups', 'cperf', 'stagescreen', 'runsheet', 'user'], w: ['pgrp'] },

  screen: { v: ['dashboard', 'stagescreen', 'runsheet', 'flow', 'user'], w: [] },

  stage: { v: ['dashboard', 'stagescreen', 'runsheet', 'flow', 'user'], w: ['run'] },

  perfch: { v: ['dashboard', 'cperf', 'flow', 'runsheet', 'user'], w: ['pgrp'] },

  busco: { v: ['dashboard', 'team', 'busplan', 'pickup', 'flow', 'runsheet', 'command', 'user'], w: ['travel', 'board', 'buses', 'busa', 'buslist', 'busx'] },
  buscity: { v: ['dashboard', 'team', 'busplan', 'pickup', 'flow', 'user'], w: ['travel', 'board', 'buses', 'busa', 'busx'] },
  convener: { v: ['dashboard', 'registration', 'ganatri', 'sheet', 'teams', 'perf', 'cperf', 'program', 'user', 'checkin', 'runsheet'], w: ['regs', 'perf', 'perfm', 'demo', 'props', 'jury', 'chk', 'pgrp'] },
  leader: { v: ['dashboard', 'registration', 'ganatri', 'sheet', 'teams', 'team', 'perf', 'cperf', 'program', 'user', 'checkin', 'runsheet'], w: ['regs', 'perf', 'perfm', 'demo', 'props', 'chk', 'pgrp'] },
  media: { v: ['dashboard', 'ganatri', 'teams', 'media', 'user', 'runsheet'], w: ['media'] },
  team: { v: ['dashboard', 'ganatri', 'team', 'teams', 'program', 'user', 'runsheet', 'food'], w: ['roles'] },
  jury: { v: ['dashboard', 'evaluate', 'user'], w: [] },

  desk: { v: ['dashboard', 'checkin', 'runsheet', 'food', 'user'], w: ['chk'] },

  desklead: { v: ['dashboard', 'checkin', 'registration', 'ganatri', 'runsheet', 'food', 'user'], w: ['chk', 'regs'] },

  photos: { v: ['dashboard', 'photos', 'user'], w: [] },
};

Object.entries(ROLES).forEach(([k, r]) => { if (k === 'admin' || k === 'jury') return; if (!r.v.includes('tasks')) r.v.push('tasks'); if (!r.w.includes('tasks')) r.w.push('tasks'); });

Object.values(ROLES).forEach(r => { if (r.v.includes('runsheet') && !r.v.includes('flow')) r.v.push('flow'); });

const TPAGE = {
  registration: { v: ['registration', 'sheet', 'ganatri'], w: ['regs'] },
  team: { v: ['team'], w: ['travel', 'org'] },
  perf: { v: ['perf'], w: ['perf', 'perfm', 'demo', 'props'] },
  teams: { v: ['teams'], w: ['teams'] },
  finance: { v: ['finance'], w: ['budget', 'paid', 'kitty', 'fin'] },
  vendor: { v: ['vendor'], w: ['vendors', 'budget'] },
  checkin: { v: ['checkin'], w: ['chk'] },
  pickup: { v: ['pickup'], w: ['board'] },
  runsheet: { v: ['runsheet', 'flow'], w: ['run'] },
  food: { v: ['food'], w: [] },
};

const TBASE = { v: ['dashboard', 'tasks', 'teams', 'user'], w: ['tasks', 'roles'] };
const isTRole = r => typeof r === 'string' && /^t:t_[\w-]{1,60}$/.test(r);
function accOf(a) {
  const ok = x => Array.isArray(x) ? [...new Set(x.filter(k => typeof k === 'string' && TPAGE[k]))] : [];
  const w = ok(a && a.w).filter(k => TPAGE[k].w.length);
  return { v: [...new Set([...ok(a && a.v), ...w])], w };
}

let TACC = { t: 0, m: null };
async function teamAcc(env) {
  if (TACC.m && Date.now() - TACC.t < 60e3) return TACC.m;
  const R = (await env.DB.prepare("SELECT id, json_extract(val, '$.name') AS n, json_extract(val, '$.acc') AS a FROM docs WHERE col = 'teams'").all()).results || [];
  const m = {};
  R.forEach(r => { let a = null; try { a = r.a ? JSON.parse(r.a) : null; } catch { } m[r.id] = { name: String(r.n || '').toUpperCase(), ...accOf(a) }; });
  TACC = { t: Date.now(), m };
  return m;
}
const tLinks = u => { try { const R = JSON.parse(u.roles); return Array.isArray(R) ? R.filter(isTRole).map(r => r.slice(2)) : []; } catch { return []; } };

const OWNER_DEF = [];
const nmKey = n => String(n || '').toUpperCase().replace(/[^A-Z ]+/g, ' ').replace(/\s+/g, ' ').trim();
const ownerNames = env => (env.OWNER ? String(env.OWNER).split(',') : OWNER_DEF).map(nmKey).filter(Boolean);
const isOwnerName = (env, n) => { const k = nmKey(n), r = k.split(' ').reverse().join(' '); return !!k && ownerNames(env).some(o => o === k || o === r); };
let OWNC = { t: 0, has: true };
async function ownerHas(env) {
  if (Date.now() - OWNC.t < 60e3) return OWNC.has;
  const R = (await env.DB.prepare(`SELECT id, name FROM users WHERE roles LIKE '%"admin"%'`).all()).results || [];
  OWNC = { t: Date.now(), has: R.some(u => (CFG.owner && u.id === CFG.owner) || isOwnerName(env, u.name)) };
  return OWNC.has;
}
async function meFor(env, u) {
  const m = meOf(u, tLinks(u).length ? await teamAcc(env) : null);
  m.owner = m.admin && ((!!CFG.owner && m.id === CFG.owner) || isOwnerName(env, m.name) || !(await ownerHas(env)));
  if (!m.owner) m.views = m.views.filter(v => v !== 'media' && v !== 'user');
  return m;
}
const tmName = n => /team$/i.test(String(n || '').trim()) ? String(n).trim() : (String(n || '').trim() || '⟦EVS⟧') + ' team';

const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'x';
const regId = (ch, n) => 'r_' + slug(ch) + '_' + slug(n);

const ZONE_REG = ['TEST FAMILY'];

const TEST_ID = 'r_zone_test-family';
const regChapter = id => id.startsWith('r_zone_') ? 'ZONE' : [...CHAPTERS].find(c => id.startsWith('r_' + slug(c) + '_')) || null;

let ready = null;
function init(env) {
  return ready || (ready = env.DB.batch([
    env.DB.prepare('CREATE TABLE IF NOT EXISTS docs (col TEXT NOT NULL, id TEXT NOT NULL, val TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (col, id))'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v INTEGER NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS regkeys (id TEXT PRIMARY KEY, key TEXT NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS hits (k TEXT PRIMARY KEY, n INTEGER NOT NULL, ts INTEGER NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, mobile TEXT NOT NULL UNIQUE, name TEXT NOT NULL, chapter TEXT NOT NULL DEFAULT \'\', roles TEXT NOT NULL, scope TEXT NOT NULL, ts INTEGER NOT NULL, byname TEXT NOT NULL DEFAULT \'\')'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS sessions (th TEXT PRIMARY KEY, uid TEXT NOT NULL, pinfp TEXT NOT NULL, exp INTEGER NOT NULL, ts INTEGER NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS walog (id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL, mob TEXT NOT NULL, ok INTEGER NOT NULL, info TEXT NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS wasent (kind TEXT NOT NULL, k TEXT NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (kind, k))'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS mobiles (id TEXT PRIMARY KEY, chapter TEXT NOT NULL, name TEXT NOT NULL, mobile TEXT NOT NULL, ts INTEGER NOT NULL)'),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS outbox (id INTEGER PRIMARY KEY AUTOINCREMENT, batch TEXT NOT NULL, mobile TEXT NOT NULL, name TEXT NOT NULL, reg INTEGER NOT NULL DEFAULT 0, state INTEGER NOT NULL DEFAULT 0, tries INTEGER NOT NULL DEFAULT 0, due INTEGER NOT NULL DEFAULT 0, ts INTEGER NOT NULL, info TEXT NOT NULL DEFAULT '')"),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS outbox_q ON outbox (batch, state, id)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS outbox_m ON outbox (mobile, state, ts)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS walog_ts ON walog (ts)'),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS batches (id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, text TEXT NOT NULL DEFAULT '', img TEXT NOT NULL DEFAULT '', byname TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL, total INTEGER NOT NULL DEFAULT 0, stopped INTEGER NOT NULL DEFAULT 0)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS profiles (id TEXT PRIMARY KEY, company TEXT NOT NULL DEFAULT '', cat TEXT NOT NULL DEFAULT '', ts INTEGER NOT NULL)"),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS outkey (oid INTEGER PRIMARY KEY, k TEXT NOT NULL, ch TEXT NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS batchtpl (batch TEXT PRIMARY KEY, name TEXT NOT NULL, params TEXT NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS blobs (k TEXT PRIMARY KEY, type TEXT NOT NULL, data BLOB NOT NULL, ts INTEGER NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS votes (pid TEXT NOT NULL, vid TEXT NOT NULL, s INTEGER NOT NULL, ts INTEGER NOT NULL, PRIMARY KEY (pid, vid))'),
    env.DB.prepare("INSERT OR IGNORE INTO meta (k, v) VALUES ('v', 1)"),
  ]).catch(e => { ready = null; throw e; }));
}

const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra },
});
const err = (code, message, status) => json({ error: { code, message } }, status);

function same(a, b) {
  a = String(a); b = String(b);
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}
function newKey(n = 18) {
  const b = crypto.getRandomValues(new Uint8Array(n));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function sha(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s)));
  return [...new Uint8Array(d)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const ipOf = req => req.headers.get('cf-connecting-ip') || 'local';

const dbDown = e => /D1_ERROR|D1 DB|row read limit|exceeded D1/i.test(String((e && e.message) || e));
const Q_IP = new Map();
let LASTQ = 0;
async function queueReg(req, env, id) {
  if (Date.now() > NEWREG_END) return err('closed', 'Registration closed on ⟦D:2026-12-16:d M⟧.', 403);
  if (!/^[\w.-]{1,140}$/.test(id)) return err('invalid_argument', 'Unknown place to save.', 400);
  const text = await req.text();
  if (text.length > MAX_BODY) return err('quota_exceeded', 'This entry is too long.', 413);
  let body = null; try { body = JSON.parse(text); } catch { }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return err('invalid_argument', 'The entry could not be read.', 400);
  const bad = checkReg(id, body); if (bad) return err('invalid_argument', bad, 400);
  if (Date.now() > REGEND && r0Has(body.chapter, body.name)) return err('closed', 'Registration closed on ⟦D:2026-12-16:d M⟧. Please call your chapter convener.', 403);
  const ip = ipOf(req), n = (Q_IP.get(ip) || 0) + 1; Q_IP.set(ip, n);
  if (n > 40) return err('locked', 'Too many entries from here. Try again later.', 429);
  const cur = await env.REGQ.get('q:' + id, 'json');
  const given = parseKeys(req.headers.get('x-keys'))[id] || '';
  if (cur && !(given && same(cur.key, given))) return err('exists', 'This family is already registered. Tap "Already registered?" to get your private link on WhatsApp.', 409);

  const key = cur ? cur.key : /^[\w-]{10,80}$/.test(given) ? given : newKey();
  const now = Date.now();
  await env.REGQ.put('q:' + id, JSON.stringify({ id, body, key, ts: cur ? cur.ts : now, at: now }));
  await env.REGQ.put('pending', String(now));
  return json({ ok: true, key, wa: false, queued: true });
}
async function drainQ(env) {
  const p = await env.REGQ.get('pending');
  if (!p) return;
  const ls = await env.REGQ.list({ prefix: 'q:', limit: 40 });
  for (const k of ls.keys) {
    const x = await env.REGQ.get(k.name, 'json');
    if (x && x.id && x.body && x.key) {
      const cur = await env.DB.prepare("SELECT k.key AS key, d.id AS id FROM docs d LEFT JOIN regkeys k ON k.id = d.id WHERE d.col = 'regs' AND d.id = ?").bind(x.id).first();
      if (!cur || (cur.key && same(cur.key, x.key))) {
        await env.DB.batch([
          env.DB.prepare('INSERT OR REPLACE INTO regkeys (id, key) VALUES (?, ?)').bind(x.id, x.key),
          env.DB.prepare('INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES (?, ?, ?, ?)').bind('regs', x.id, JSON.stringify(x.body), x.ts || Date.now()),
          bump(env)]);
      } else {
        console.error('regq: already registered, kept aside', x.id);
        await env.REGQ.put('c:' + x.id + ':' + (x.at || Date.now()), JSON.stringify(x));
      }
    }
    await env.REGQ.delete(k.name);
  }

  if (!ls.keys.length && Date.now() - +p > 5 * 60e3) await env.REGQ.delete('pending');
}
const mobileOf = v => String(v || '').replace(/\D/g, '').slice(-10);
async function readJson(req, max = MAX_BODY) {
  const text = await req.text();
  if (text.length > max) return null;
  try { const o = JSON.parse(text); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch { return null; }
}

async function overLimit(env, k, max, windowMs) {
  const r = await env.DB.prepare('SELECT n, ts FROM hits WHERE k = ?').bind(k).first();
  return !!r && Date.now() - r.ts < windowMs && r.n >= max;
}
async function hit(env, k, windowMs) {
  const now = Date.now();
  await env.DB.prepare('INSERT INTO hits (k, n, ts) VALUES (?1, 1, ?2) ON CONFLICT(k) DO UPDATE SET n = CASE WHEN ?2 - ts > ?3 THEN 1 ELSE n + 1 END, ts = CASE WHEN ?2 - ts > ?3 THEN ?2 ELSE ts END')
    .bind(k, now, windowMs).run();
}

const version = async env => (await env.DB.prepare("SELECT v FROM meta WHERE k = 'v'").first('v')) || 1;
let seeded = false;

async function fixOnce(env) {
  if (true || env.FIX_OFF || await env.DB.prepare("SELECT v FROM meta WHERE k = 'fix_nand2'").first('v')) return;
  const { results } = await env.DB.prepare("SELECT d.id AS id, d.val AS val, d.ts AS ts, k.key AS key FROM docs d LEFT JOIN regkeys k ON k.id = d.id WHERE d.col = 'regs' AND (d.id = ?1 OR UPPER(IFNULL(json_extract(d.val, '$.name'), '')) LIKE '%NANDANIYA%')").bind(regId('COPPER', 'SUBHASH NANDANIYA')).all();
  const now = Date.now(), st = [env.DB.prepare("INSERT INTO meta (k, v) VALUES ('fix_nand2', ?1) ON CONFLICT(k) DO UPDATE SET v = ?1").bind(results.length + 1)];
  for (const r of results) st.push(
    env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('trash', ?, ?, ?)").bind(r.id, JSON.stringify({ val: r.val, key: r.key || '', ts: r.ts, why: 'Registered by mistake (user, 5 and ⟦D:2026-12-06:d m⟧)' }), now),
    env.DB.prepare("DELETE FROM docs WHERE col = 'regs' AND id = ?").bind(r.id),
    env.DB.prepare('DELETE FROM regkeys WHERE id = ?').bind(r.id));
  if (results.length) st.push(env.DB.prepare("UPDATE meta SET v = v + 1 WHERE k = 'v'"));
  await env.DB.batch(st);
}
const bump = env => env.DB.prepare("UPDATE meta SET v = v + 1 WHERE k = 'v'");

const pinOK = (env, pin) => !!pin && ((env.TEAM_PIN && same(pin, env.TEAM_PIN)) || (env.ADMIN_PIN && same(pin, env.ADMIN_PIN)));
const pinFp = async env => (await sha('evt-pin:' + (env.TEAM_PIN || '') + '|' + (env.ADMIN_PIN || ''))).slice(0, 24);

const LEAD_ROLES = ['leader', 'convener', 'perfco', 'perfch', 'busco', 'buscity', 'desk', 'desklead', 'photos', 'jury', 'screen', 'stage'];
const leadOnly = u => { let R = []; try { R = JSON.parse(u.roles || '[]') } catch { } return Array.isArray(R) && R.length > 0 && R.every(r => LEAD_ROLES.includes(r)); };
const leadPinOK = (env, pin) => !!pin && !!env.LEADER_PIN && same(pin, env.LEADER_PIN);
const leadFp = async env => env.LEADER_PIN ? 'L' + (await sha('evt-lpin:' + env.LEADER_PIN)).slice(0, 23) : '';

const perfOnly = u => { let R = []; try { R = JSON.parse(u.roles || '[]') } catch { } return Array.isArray(R) && R.length > 0 && R.every(r => r === 'perfch' || r === 'screen'); };
const perfH = async env => String((await getMeta(env, 'perf_pin_h')) || '');
const perfPinOK = async (env, pin) => { const h = await perfH(env), i = h.indexOf(':'); return !!pin && i > 0 && same(await sha('evt-ppin:' + h.slice(0, i) + ':' + pin), h.slice(i + 1)); };
const perfFp = async env => { const h = await perfH(env); return h ? 'P' + (await sha('evt-pfp:' + h)).slice(0, 23) : ''; };

function meOf(u, TA) {
  let roles = [], scope = [];
  try { roles = JSON.parse(u.roles).filter(r => ROLES[r]); } catch {}
  try { scope = JSON.parse(u.scope); } catch {}
  const admin = roles.includes('admin');
  const all = admin || scope === '*';
  const v = new Set(['dashboard', 'user']), w = new Set();
  roles.forEach(r => { ROLES[r].v.forEach(x => v.add(x)); ROLES[r].w.forEach(x => w.add(x)); });
  if (INVITE_IDS.has(u.id)) v.add('invite');

  if (!(roles.length && roles.every(r => r === 'jury'))) { v.add('photos'); v.add('teambts'); }

  const tl = tLinks(u), teams = tl.map(id => ({ id, name: TA && TA[id] ? TA[id].name : '' }));
  if (tl.length) {
    TBASE.v.forEach(x => v.add(x)); TBASE.w.forEach(x => w.add(x));
    tl.forEach(id => { const t = TA && TA[id]; if (!t) return; t.v.forEach(k => TPAGE[k].v.forEach(x => v.add(x))); t.w.forEach(k => TPAGE[k].w.forEach(x => w.add(x))); });
  }
  return {
    id: u.id, name: u.name, mobile: u.mobile, chapter: u.chapter || '', roles, admin, all,
    scope: all ? [] : (Array.isArray(scope) ? scope.filter(c => CHAPTERS.has(c)) : []),
    views: [...v], cols: [...w], judge: admin || roles.includes('convener') || roles.includes('jury'), teams,
  };
}

async function sessionOf(req, env) {
  const t = (req.headers.get('x-session') || '').trim();
  if (!t) return null;
  if (t.length > 100) return 'expired';
  const r = await env.DB.prepare('SELECT u.*, s.th AS th, s.pinfp AS pinfp FROM sessions s JOIN users u ON u.id = s.uid WHERE s.th = ? AND s.exp > ?')
    .bind(await sha(t), Date.now()).first();
  if (!r) return 'expired';
  if (r.pinfp !== await pinFp(env) && !(r.pinfp && r.pinfp === await leadFp(env) && leadOnly(r)) && !(r.pinfp && r.pinfp[0] === 'P' && r.pinfp === await perfFp(env) && perfOnly(r))) return 'expired';
  return { me: await meFor(env, r), th: r.th };
}
async function newSession(env, uid, fp) {
  const token = newKey(32), now = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE exp < ?').bind(now),
    env.DB.prepare('INSERT INTO sessions (th, uid, pinfp, exp, ts) VALUES (?, ?, ?, ?, ?)').bind(await sha(token), uid, fp || await pinFp(env), now + SESSION_DAYS * 864e5, now),
  ]);
  return token;
}

const LOGIN_MAX = 10, LOGIN_WIN = 15 * 60 * 1000;
async function login(req, env) {
  const k = 'pin:' + ipOf(req);
  if (await overLimit(env, k, LOGIN_MAX, LOGIN_WIN)) return err('locked', 'Too many wrong tries. Try again in 15 minutes.', 429);
  const b = await readJson(req) || {};
  const mobile = mobileOf(b.mobile);
  if (mobile.length !== 10) return err('invalid_argument', 'Mobile number needs 10 digits.', 400);
  const pin = String(b.pin || '').trim(), team = pinOK(env, pin), lead0 = !team && leadPinOK(env, pin), perf0 = !team && await perfPinOK(env, pin);
  if (!team && !lead0 && !perf0) { await hit(env, k, LOGIN_WIN); return err('bad_pin', 'Wrong team PIN.', 401); }
  const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM users').first('n');
  if (!count) { if (!team) { await hit(env, k, LOGIN_WIN); return err('bad_pin', 'Wrong team PIN.', 401); } return json({ setup: true }); }
  const u = await env.DB.prepare('SELECT * FROM users WHERE mobile = ?').bind(mobile).first();

  const lead = lead0 && !!u && leadOnly(u), perf = !lead && perf0 && !!u && perfOnly(u);
  if (!team && !lead && !perf) { await hit(env, k, LOGIN_WIN); return err('bad_pin', 'Wrong team PIN.', 401); }
  if (!u) { await hit(env, k, LOGIN_WIN); return err('not_in_team', 'This mobile number is not in the ⟦EVS⟧ team list. Ask ZA or CA to add you.', 403); }
  return json({ token: await newSession(env, u.id, team ? '' : lead ? await leadFp(env) : await perfFp(env)), me: await meFor(env, u) });
}

async function setup(req, env) {
  const k = 'pin:' + ipOf(req);
  if (await overLimit(env, k, LOGIN_MAX, LOGIN_WIN)) return err('locked', 'Too many wrong tries. Try again in 15 minutes.', 429);
  const b = await readJson(req) || {};
  if (!pinOK(env, String(b.pin || '').trim())) { await hit(env, k, LOGIN_WIN); return err('bad_pin', 'Wrong team PIN.', 401); }
  if (await env.DB.prepare('SELECT COUNT(*) AS n FROM users').first('n')) return err('exists', 'The team list is already started. Log in with your mobile number.', 409);
  const u = { name: b.name, mobile: b.mobile, chapter: b.chapter, roles: ['admin'], scope: '*' };
  const bad = checkUser(u);
  if (bad) return err('invalid_argument', bad, 400);
  const id = 'u_' + newKey(9);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO users (id, mobile, name, chapter, roles, scope, ts, byname) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, mobileOf(u.mobile), cleanName(u.name), u.chapter || '', '["admin"]', '"*"', Date.now(), 'first login'),
    bump(env),
  ]);
  await cfgSave(env, { owner: id });
  const row = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
  return json({ token: await newSession(env, id), me: await meFor(env, row) });
}

const cleanName = n => String(n || '').trim().replace(/\s+/g, ' ').toUpperCase().slice(0, 80);

const roleLab = v => String(v || '').toUpperCase().replace(/[^A-Z&]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
function checkUser(u) {
  if (!u || typeof u !== 'object') return 'The entry is empty.';
  if (cleanName(u.name).length < 2) return 'Pick the member name.';
  if (mobileOf(u.mobile).length !== 10) return 'Mobile number needs 10 digits.';
  if (u.chapter && !CHAPTERS.has(u.chapter)) return 'Pick a chapter.';
  if (!Array.isArray(u.roles) || !u.roles.length || u.roles.length > 12 || u.roles.some(r => !ROLES[r] && !isTRole(r)) || new Set(u.roles).size !== u.roles.length) return 'Pick at least one role.';
  if (!u.roles.includes('admin') && u.roles.some(r => r !== 'jury' && !isTRole(r)) && u.scope !== '*' && (!Array.isArray(u.scope) || !u.scope.length || u.scope.some(c => !CHAPTERS.has(c)))) return 'Pick the cities or chapters this login covers.';
  return '';
}

async function listUsers(env) {
  const { results } = await env.DB.prepare('SELECT id, mobile, name, chapter, roles, scope, ts, byname FROM users ORDER BY name').all();
  const TA = await teamAcc(env);
  return json({ users: results.map(u => { const m = meOf(u, TA); return { id: u.id, mobile: u.mobile, name: u.name, chapter: u.chapter, roles: m.roles.concat(m.teams.map(t => 't:' + t.id)), teams: m.teams, scope: m.all ? '*' : m.scope, ts: u.ts, by: u.byname }; }) });
}

const WA_URL = 'https://api.messagegateway.in/v1/whatsapp/send-message', WA_URL2 = 'https://api.messagegateway.in/v1/messages/send';
const ROLE_L = { busco: 'Bus head', buscity: 'City bus coordinator', perfco: 'Performance coordinator', perfch: 'Chapter performance coordinator', screen: 'Stage screen (PPT) coordinator', stage: 'Stage manager (live running order)', admin: 'Admin', main: 'City main coordinator', finance: 'Finance coordinator', ops: 'Operation coordinator', cultural: 'Cultural coordinator', convener: 'Chapter convener', leader: 'Chapter leadership', media: 'Media coordinator', team: 'Team coordinator', jury: 'Performance evaluator', desk: 'Registration desk', desklead: 'Lead, registration desk', photos: 'Photo download' };

const WA_IMG = { thanks: ['/b/wa-thanks.jpg', '⟦FILE⟧-thank-you.jpg'], remind: ['/b/wa-invite.jpg', '⟦FILE⟧-registration.jpg'] };

async function waHeld(env) { return (await getMeta(env, 'wa_off')) || (await getMeta(env, 'wa_hold')) || ((await getMeta(env, 'wa_ok80')) ? 0 : 1); }
async function waSend(env, kind, name, mobile, text, img, origin, tpl) {
  const to = mobileOf(mobile);
  if (!waOn(env)) return { ok: false, info: 'WhatsApp is not connected' };
  if (to.length !== 10) return { ok: false, info: 'Mobile number is not 10 digits' };

  if (kind !== 'test' && await waHeld(env)) return { ok: false, info: 'Sending is paused' };
  if (kind !== 'test' && waSafe(env) && (await sentToday(env)) >= waDayMax(env)) return { ok: false, info: 'Today\'s safe limit is reached' };
  if (waMeta(env)) {
    tpl = await altSwap(env, await newSwap(env, await libSwap(env, tpl || await metaText(env, text, name, img && img[0]))));
    const no = await tplGate(env, tpl.name);
    if (no) return { ok: false, ...no };
  }
  let ok = false, info = '', nocamp = false;
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 25000);
  try {
    if (waMeta(env)) ({ ok, info, nocamp } = await metaSend(env, to, { ...tpl, who: name }, origin, ac.signal));
    else {
    const base = { recipient: '+' + CFG.cc + to, message: text };
    const pic = img && origin ? { ...base, mediaUrl: origin + img[0], mediaFileName: img[1], mediaMimeType: 'image/jpeg' } : null;
    const send = (u, body) => fetchT(u, { method: 'POST', signal: ac.signal, headers: { authorization: 'Bearer ' + env.WA_TOKEN, 'x-api-key': env.WA_TOKEN, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const read = async r => { const raw = (await r.text()).slice(0, 400); let j = null; try { j = JSON.parse(raw); } catch {} return { r, raw, j, ok: r.ok && !(j && (j.success === false || j.error)) }; };
    let u = env.WA_URL || WA_URL, x = await read(await send(u, pic || base));
    if (!env.WA_URL && (x.r.status === 404 || x.r.status === 405)) { u = WA_URL2; x = await read(await send(u, pic || base)); }
    let note = '';

    if (!x.ok && pic && x.r.status >= 400 && x.r.status < 500 && x.r.status !== 401 && x.r.status !== 403 && x.r.status !== 429) {
      const y = await read(await send(u, base));
      if (y.ok) { x = y; note = ' · text only, picture refused'; }
    }
    ok = x.ok;
    const j = x.j, said = j ? (j.messageId || j.id || j.status || j.message || (j.error && (j.error.message || j.error)) || '') : x.raw;
    info = (x.r.status + ' ' + String(typeof said === 'string' ? said : JSON.stringify(said)) + note).split(env.WA_TOKEN).join('***').slice(0, 160);
    }
  } catch (e) { info = e && e.name === 'AbortError' ? 'No answer in 25 seconds' : 'Network error'; }
  clearTimeout(t);
  try {
    await env.DB.batch([env.DB.prepare('INSERT INTO walog (ts, kind, name, mob, ok, info) VALUES (?, ?, ?, ?, ?, ?)').bind(Date.now(), kind, String(name || '').slice(0, 80), to.slice(-4), ok ? 1 : 0, info),
      ...(kind === 'test' ? [] : [env.DB.prepare('UPDATE meta SET v = v + 1 WHERE k = ?').bind('sent:' + dayStart())])]);
  } catch {}

  if (!ok && nocamp) return { ok: false, skip: 2, info: 'waits: AiSensy campaign is not live yet · ' + info };
  return { ok, info };
}
const waMark = (env, kind, k) => env.DB.prepare('INSERT OR REPLACE INTO wasent (kind, k, ts) VALUES (?, ?, ?)').bind(kind, k, Date.now()).run().catch(() => {});
const istDay = () => new Date(Date.now() + TZH() * 3600 * 1000).toISOString().slice(0, 10);
const MAP_URL = '⟦MAPURL⟧';
const TEAM_THANKS = '*આભાર...⟦ORG⟧ ⟦EVS_U⟧ TEAM*';

async function privLink(env, id, origin) {
  let k = await env.DB.prepare('SELECT key FROM regkeys WHERE id = ?').bind(id).first('key');
  if (!k) { k = newKey(); await env.DB.prepare('INSERT OR REPLACE INTO regkeys (id, key) VALUES (?, ?)').bind(id, k).run(); }
  return `${origin}/?k=${id}.${k}`;
}

const spMob = r => { const m = mobileOf(r && r.sm); return m.length === 10 && m !== mobileOf(r.mobile) ? m : ''; };
const asSp = r => ({ ...r, name: String(r.sn || '').trim() || r.name });

const withSp = L => L.flatMap(x => { const m = spMob(x.r); return m ? [x.q, { ...x.q, k: x.q.k + '~s', m, n: asSp(x.r).name }] : [x.q]; });
async function waThanks(env, kind, id, r, origin) {
  const pic = r.going === false ? null : WA_IMG.thanks;
  const link = await privLink(env, id, origin);
  const x = await waSend(env, kind, r.name, r.mobile, waReg(r, origin, link, !waSafe(env)), pic, origin, metaThanks(r, keyOf(link)));
  if (x.ok && pic) await waMark(env, 'thanks', id);
  const sm = r.going === false ? '' : spMob(r);
  if (sm && x.ok) { const s = asSp(r); try { await waSend(env, kind, s.name, sm, waReg(s, origin, link, !waSafe(env)), pic, origin, metaThanks(s, keyOf(link))); } catch { } }
  return x;
}

const WA_GAP = 30e3, WA_JITTER = 20e3, WA_IDLE = 5 * 60e3, WA_PAUSE = 10 * 60e3, WA_RETRY = 30 * 60e3, WA_TRIES = 3;
const WA_RUN = 15, WA_BREAK = 4 * 60e3, WA_BREAK_J = 3 * 60e3, WA_DAYMAX = 450, WA_PERNUM = 3, WA_HOLD = 3;

const WA_SAFE = { gap: 60e3, jitter: 40e3, run: 10, brk: 5 * 60e3, brkJ: 4 * 60e3, day: 80, people: 120 };

const META_API = 'https://graph.facebook.com/', META_VER = 'v23.0';

const WA_META = { gap: 3e3, jitter: 2e3, run: 100, day: 2600 };
const metaRead = env => !!(env.WA_META_TOKEN && env.WA_PHONE_ID);

const waAis = env => !!env.AISENSY_KEY;

const waOnb = env => !!env.ONBBITS_TOKEN;
const ONB_URL = 'https://api.onbbits.io/api/campaigns/send';
const onbCamp = (env, n) => { let m = {}; try { m = JSON.parse(env.ONBBITS_CAMPAIGNS || '{}') || {}; } catch { } return String(m[n] || n); };

const ONB_MAP0 = { evt_confirm: 'onb_confirm' };
['evt_reminder', 'evt_eventday', 'evt_busleft', 'evtx_bus_details', 'evt_stage', 'evt_thankyou', 'evt_perform', 'evt_leaders', 'evt_group'].forEach(n => { ONB_MAP0[n] = 'onb_update'; });
const ONB_IMG = { onb_confirm: '/b/wa-thanks.jpg', onb_update: '/b/wa-update.jpg' };
ONB_MAP0.evt_post = 'onb_update';
ONB_MAP0.evt_rsvp = 'onb_update';
ONB_MAP0.evt_daily = 'onb_update';

['evt_pin', 'evt_hype', 'evt_cert', 'evt_plog', 'evt_wall', 'evt_trv', 'evt_lunch', 'evt_rcf', 'evt_alog', 'evt_bgap', 'evt_bseat', 'evt_bsch', 'evt_chc', 'evt_slot', 'evt_trf', 'evt_bsd', 'evt_wx', 'evt_fp'].forEach(n => { ONB_MAP0[n] = 'onb_update'; });

ONB_MAP0.evt_video = 'onb_video';
const VID_FILE = '/a/video.mp4';

let ONB_DYN = {};
async function onbDyn(env) { const o = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'wacfg' AND id = 'onb'").first('val')); ONB_DYN = o.all ? { evt_post_all: String(o.all) } : {}; return o; }
const ONB_OWNIMG = new Set(['evt_post', 'evt_post_all', 'evt_chc', 'evt_fp']);
const onbMap = env => { let m = {}; try { m = JSON.parse(env.ONBBITS_MAP || '{}') || {}; } catch { } return { ...ONB_MAP0, ...ONB_DYN, ...m }; };

const onbLive = env => { const L = String(env.ONBBITS_LIVE || '').split(/[\s,]+/).filter(Boolean), M = onbMap(env); return n => !!M[n] || L.includes(n); };

function onbLine(t) {
  const p = t.params || [];
  if (t.name === 'evt_confirm') return [p[0], p[1], p[2], p[3] ? p[3] + ' FOOD' : '', p[4], '⟦D:2026-12-26:UW, d M Y⟧, ⟦VENUE_U⟧, ⟦CITY_U⟧, REPORTING 2:30 PM',
    p[5] && p[5] !== '-' ? 'SEE OR CHANGE YOUR ENTRY TILL ⟦D:2026-12-15:Ud M⟧: ' + TPL_SITE + '/k/' + p[5] : ''].filter(Boolean).join(' · ');
  if (t.name === 'evt_group') return [p[0], 'YOUR PERFORMANCE GROUP AT ⟦EV_U⟧: ' + p[1], 'ON STAGE ' + p[2], 'GROUP LEAD: ' + p[3], 'TOGETHER WITH: ' + p[4],
    'PLEASE CONNECT WITH YOUR GROUP LEAD FOR THE PRACTICE'].join(' · ');

  if (t.name === 'evt_reminder') return [p[1] + ' & FAMILY', '⏳ ' + p[0] + ' TO GO', t.note, '👨‍👩‍👧 ' + p[2], '🚌 ' + p[3], '🕘 REPORTING ' + UP(t.rep || '2:30 PM')].filter(Boolean).join(' · ');
  if (t.name === 'evt_eventday') return [p[0] + ' & FAMILY', '🙏 SEE YOU TOMORROW', t.note, '👨‍👩‍👧 ' + p[1], '🚌 ' + p[2], '🕘 REPORTING ' + UP(t.rep || '2:30 PM'), 'PLEASE SHOW THIS MESSAGE AT THE REGISTRATION DESK'].filter(Boolean).join(' · ');

  if (t.name === 'evt_daily' || t.name === 'evt_video' || t.name === 'evt_pin' || t.name === 'evt_hype' || t.name === 'evt_cert' || t.name === 'evt_plog' || t.name === 'evt_wall' || t.name === 'evt_trv' || t.name === 'evt_lunch' || t.name === 'evt_rcf' || t.name === 'evt_alog' || t.name === 'evt_bgap' || t.name === 'evt_bseat' || t.name === 'evt_bsch' || t.name === 'evt_chc' || t.name === 'evt_slot' || t.name === 'evt_trf' || t.name === 'evt_bsd' || t.name === 'evt_wx' || t.name === 'evt_fp') return String(p[0] || '');
  if (t.name === 'evt_stage') return [p[0], '🎭 GET READY · તૈયાર થઈ જાઓ!', '“' + p[1] + '” GOES ON STAGE AT ABOUT ' + p[2], 'તમારી પ્રસ્તુતિ આશરે ' + p[2] + ' વાગ્યે છે', 'PLEASE COME TO THE BACKSTAGE NOW WITH YOUR PROPS AND COSTUME', 'હમણાં જ બેકસ્ટેજ પર પહોંચો, સ્ટેજ ટીમ તમારી રાહ જુએ છે 👏'].join(' · ');
  if (t.name === 'evt_rsvp') return [p[0], '🙏 PLEASE CONFIRM YOU ARE STILL COMING ON ⟦D:2026-12-26:Ud M⟧', '👨‍👩‍👧 YOUR ENTRY: ' + p[1], '🚌 ' + p[2], 'TAP YOUR LINK AND CHOOSE: YES, WE ARE COMING / FEWER PEOPLE / CANNOT COME. IT HELPS US PLAN FOOD AND BUS SEATS', '🔗 ' + p[3]].join(' · ');
  if (t.name === 'evt_post' || t.name === 'evt_post_all') return [p[0], postLine(p[1])].filter(Boolean).join(' · ');
  return onbOne(t, TPL_SITE).params[0];
}
const postLine = v => String(v || '').split(/\r?\n/).map(x => x.replace(/\s+/g, ' ').trim()).filter(x => x && !rxT('⟦D:2026-12-26:d M Y⟧|⟦VENUE⟧', 'i').test(x)).join(' · ').slice(0, 850);

async function regByMobile(env, m) {
  const d = await env.DB.prepare("SELECT val FROM docs WHERE col = 'regs' AND IFNULL(json_extract(val, '$.going'), 1) != 0 AND (json_extract(val, '$.mobile') = ?1 OR json_extract(val, '$.sm') = ?1) LIMIT 1").bind(mobileOf(m)).first('val');
  return d ? jv(d) : null;
}
async function postTpl(env, mobile, name, text, img) {
  const r = await regByMobile(env, mobile), nm = UP(String(name || '').replace(/^(PRESIDENT|VP|ST|LVH|CONVENER|CA|ZA|CITY MAIN)( & \S+)* /, '')).trim();
  if (r) return { name: 'evt_post', params: [(nm || UP(r.name)) + ' & FAMILY', text], img, who: nm };
  return { name: 'evt_post_all', params: [nm, text], img, who: nm };
}

const CD_NOTE_MAX = 300;
const cdNoteClean = v => String(v == null ? '' : v).replace(/\{\{|\}\}/g, '').split(/\r?\n/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean).join(' · ').slice(0, CD_NOTE_MAX);
async function cdNotes(env) { const o = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'wacfg' AND id = 'cdnote'").first('val')); return { 7: o[7] || '', 3: o[3] || '', 1: o[1] || '', by: o.by || '', ts: o.ts || 0 }; }

const ONB_ONE = 'evtx_registration_update';
const onbOneOn = env => { const L = String(env.ONBBITS_LIVE || '').split(/[\s,]+/).filter(Boolean); return L.includes(ONB_ONE); };
function onbState(env) { const live = onbLive(env), one = onbOneOn(env), c = {}, st = {}; WA_TPL.forEach(t => { c[t.name] = one ? 'UTILITY' : t.cat; st[t.name] = live(t.name) || one ? 'APPROVED' : 'PENDING'; }); return { c, s: st }; }
function onbOne(t, origin) {
  const full = tplFill(t.name, t.params || []) || (t.params || []).join('\n');
  const L = full.split('\n').map(x => x.trim()).filter(x => x && !/^\*?DEAR\b/i.test(x) && !rxT('#⟦EVS_U⟧ - ').test(x) && !rxT('^\\*?આભાર\\.\\.\\.⟦ORG⟧ ⟦EVS_U⟧ TEAM').test(x)
    && !rxT('^📅 \\*?⟦D:2026-12-26:UW, d M Y⟧\\*?$', 'i').test(x) && !rxT('^📍 \\*?⟦VENUE_U⟧\\*?,? \\*?⟦CITY_U⟧', 'i').test(x));
  if (t.url) L.push('🔗 ' + (TPL_SITE || origin) + '/k/' + t.url);
  let b = L.join(' · ').replace(/\s+/g, ' ').trim(); if (b.length > 850) b = b.slice(0, 849) + '…';
  const nm = UP(String(t.who || (t.params && t.params[0]) || '')).slice(0, 60);
  return { name: ONB_ONE, params: [((nm && !b.includes(nm) ? nm + ' · ' : '') + (b || '⟦ORG⟧ ⟦EV_U⟧')).slice(0, 900)], who: nm };
}
async function onbSend(env, to, t, origin, signal) {
  const M = onbMap(env);
  if (M[t.name] && t.vid) t = { name: M[t.name], params: [onbLine(t).slice(0, 60)], vid: t.vid, who: t.who };
  else if (M[t.name]) t = { name: M[t.name], params: [onbLine(t).slice(0, 900)], img: (ONB_OWNIMG.has(t.name) && t.img) || ONB_IMG[M[t.name]] || WA_IMG.thanks[0], who: t.who };
  else if (t.name !== ONB_ONE && onbOneOn(env) && !(String(env.ONBBITS_LIVE || '').split(/[\s,]+/).includes(t.name))) t = onbOne(t, origin);
  const camp = onbCamp(env, t.name), comp = [];
  if (t.vid && origin) comp.push({ type: 'header', parameters: [{ type: 'video', video: { link: /^https:\/\//.test(t.vid) ? t.vid : origin + t.vid } }] });
  else if (t.img && origin) comp.push({ type: 'header', parameters: [{ type: 'image', image: { link: origin + t.img } }] });
  if (t.params && t.params.length) comp.push({ type: 'body', parameters: t.params.map(v => ({ type: 'text', text: tv(v).text })) });
  if (t.url) comp.push({ type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: String(t.url) }] });
  const body = { token: env.ONBBITS_TOKEN, campaignName: camp, destination: '+' + CFG.cc + to, userName: String(t.who || (t.params && t.params[0]) || '⟦ORG⟧ member').slice(0, 60), components: comp };
  const r = await fetchT(env.ONBBITS_URL || ONB_URL, { method: 'POST', signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const raw = (await r.text()).slice(0, 600); let j = null; try { j = JSON.parse(raw); } catch { }
  const bad = !j || j.success === false || j.success === 'false' || j.status === 'error' || !!j.errorMessage || !!j.error;
  const why = j ? j.errorMessage || (typeof j.error === 'string' ? j.error : j.error && j.error.message) || j.message || raw : raw;
  const id = j && (j.messageId || j.message_id || j.id || (j.data && (j.data.messageId || j.data.id)));
  return { ok: r.ok && !bad, info: ('Onbbits ' + r.status + ' ' + camp + ' ' + (r.ok && !bad ? id || 'sent' : why)).split(env.ONBBITS_TOKEN).join('***').slice(0, 160) };
}
const waMeta = env => metaRead(env) || waAis(env) || waOnb(env);
const aisOn = async env => waAis(env) && (!metaRead(env) || String(await getMeta(env, 'ais_on')) === '1');
const AIS_URL = 'https://backend.aisensy.com/campaign/t1/api/v2';
const aisCamp = (env, n) => { let m = {}; try { m = JSON.parse(env.AISENSY_CAMPAIGNS || '{}') || {}; } catch { } return String(m[n] || n); };

const AIS_TPLN = { evt_confirm: 'evt_confirm_v2', evt_eventday: 'evt_tomorrow', evt_thankyou: 'evt_thankyou_v2' };
const aisTpl = (env, n) => { let m = {}; try { m = JSON.parse(env.AISENSY_TEMPLATES || '{}') || {}; } catch { } return String(m[n] || AIS_TPLN[n] || n); };
async function aisSend(env, to, t, origin, signal) {
  const camp = aisCamp(env, t.name);
  const body = { apiKey: env.AISENSY_KEY, campaignName: camp, destination: CFG.cc + to, userName: String(t.who || (t.params && t.params[0]) || '⟦ORG⟧ member').slice(0, 60),
    source: 'mbr-evt-2027', templateParams: (t.params || []).map(v => tv(v).text) };
  if (t.img && origin) body.media = { url: origin + t.img, filename: String(t.img).split('/').pop() || 'evt.jpg' };
  if (t.url) body.buttons = [{ type: 'button', sub_type: 'url', index: 0, parameters: [{ type: 'text', text: String(t.url) }] }];
  const r = await fetchT(env.AISENSY_URL || AIS_URL, { method: 'POST', signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const raw = (await r.text()).slice(0, 600); let j = null; try { j = JSON.parse(raw); } catch { }
  const bad = !j || j.success === false || j.success === 'false' || !!j.errorMessage || !!j.error;
  const why = j ? j.errorMessage || (typeof j.error === 'string' ? j.error : j.error && j.error.message) || j.message || raw : raw;
  const id = j && (j.submitted_message_id || j.messageId || j.id);
  return { ok: r.ok && !bad, nocamp: !(r.ok && !bad) && r.status < 500 && /campaign/i.test(String(why)),
    info: ('AiSensy ' + r.status + ' ' + camp + ' ' + (r.ok && !bad ? id || 'sent' : why)).split(env.AISENSY_KEY).join('***').slice(0, 160) };
}

const AIS_PRJ = 'https://apis.aisensy.com/project-apis/v1/';
const aisPrjOn = env => !!(env.AISENSY_PROJECT_ID && env.AISENSY_PROJECT_PWD);
async function aisPrj(env, method, p, body) {
  const base = String(env.AISENSY_PRJ_URL || AIS_PRJ).replace(/\/?$/, '/'), pw = String(env.AISENSY_PROJECT_PWD);
  try {
    const r = await fetchT(base + 'project/' + encodeURIComponent(env.AISENSY_PROJECT_ID) + '/' + p, { method, signal: AbortSignal.timeout(15000),
      headers: { 'content-type': 'application/json', 'x-aisensy-project-api-pwd': pw }, body: body ? JSON.stringify(body) : undefined });
    const raw = await r.text(); let j = null; try { j = JSON.parse(raw); } catch { }
    const e = j && (j.message || j.errorMessage || (typeof j.error === 'string' ? j.error : j.error && (j.error.message || j.error.error_user_msg)));
    const why = r.ok ? '' : ('AiSensy ' + r.status + ' ' + (e || raw.slice(0, 160) || '')).split(pw).join('***').replace(/\s+/g, ' ').slice(0, 200);
    return { ok: r.ok, status: r.status, j, why };
  } catch (e) { return { ok: false, status: 0, j: null, why: 'AiSensy could not be reached' }; }
}
const aisArr = (j, k) => Array.isArray(j) ? j : j && Array.isArray(j[k]) ? j[k] : j && Array.isArray(j.data) ? j.data : j && j.data && Array.isArray(j.data[k]) ? j.data[k] : [];

async function aisPrjSync(env, fresh) {
  if (!aisPrjOn(env)) return { on: false };
  let o = null; try { o = JSON.parse((await getMeta(env, 'ais_prj')) || 'null'); } catch { }

  const keep = o && o.basic ? (fresh === true ? 60e3 : 6 * 3600e3) : fresh ? 10e3 : 60e3;
  if (o && o.ts && Date.now() - o.ts < keep) return o;
  const t = {}, c = {}, made = [], cut = v => String(v == null ? '' : v).slice(0, 160);
  let after = '', err = '';
  for (let pg = 0; pg < 4; pg++) {
    const r = await aisPrj(env, 'GET', 'wa_template/?limit=100' + (after ? '&after=' + encodeURIComponent(after) : ''));
    if (!r.ok) { err = r.why; break; }
    const L = aisArr(r.j, 'templates');
    for (const x of L) if (x && x.name) t[cut(x.name)] = { st: cut(x.status).toUpperCase(), cat: cut(x.category).toUpperCase(), why: cut(x.rejected_reason), lang: cut(x.language) };
    if (L.length < 100 || !L[L.length - 1] || !L[L.length - 1].id) break;
    after = String(L[L.length - 1].id);
  }
  if (!err) {
    const r = await aisPrj(env, 'POST', 'campaigns', { skip: 0, limit: 100, campaignType: 'API' });
    if (r.ok) for (const x of aisArr(r.j, 'campaigns')) if (x && x.name) c[cut(x.name)] = { st: cut(x.status).toUpperCase(), tpl: cut(x.message_payload && x.message_payload.template && x.message_payload.template.name), id: cut(x.id) };
    else err = r.why;
  }
  if (!err) {

    for (const n of WA_NEW) {
      const cn = aisCamp(env, n), tn = aisTpl(env, n);
      if (!t[tn] || t[tn].st !== 'APPROVED' || c[cn] || made.length >= 3) continue;
      const r = await aisPrj(env, 'POST', 'campaign/api', { template_name: tn, campaign_name: cn });
      const x = r.j && (r.j.data || r.j);
      made.push({ name: n, ok: r.ok, why: r.why });
      if (r.ok) {
        c[cn] = { st: cut(x && x.status || 'MADE').toUpperCase(), tpl: tn, id: cut(x && x.id), new: 1 };
        const m = await aisCampMap(env); if (m[cn] && m[cn].st === 'NOCAMP') { delete m[cn]; try { await setMeta(env, 'ais_camp', JSON.stringify(m)); } catch { } }
      }
    }
  }
  o = { on: true, ok: !err, err, basic: /\b40[13]\b/.test(err), ts: Date.now(), t, c, made };
  try { await setMeta(env, 'ais_prj', JSON.stringify(o)); } catch { }
  return o;
}

const aisMtTok = env => env.WA_AIS_TOKEN || env.WA_META_TOKEN || '';
async function aisWabaId(env, fresh) {
  if (env.WA_AIS_WABA) return String(env.WA_AIS_WABA);
  const T = aisMtTok(env); if (!T) return '';
  let c = null; try { c = JSON.parse((await getMeta(env, 'ais_waba')) || 'null'); } catch { }
  if (c && c.ts && Date.now() - c.ts < (c.id ? 12 * 3600e3 : fresh ? 60e3 : 30 * 60e3)) return c.id || '';
  const own = new Set([WA_WABA, env.WA_WABA_ID].filter(Boolean).map(String)), base = tplBase(env);
  const g = async u => { const r = await fetchT(base + u, { headers: { authorization: 'Bearer ' + T }, signal: AbortSignal.timeout(12000) }); const j = await r.json().catch(() => null); return { ok: r.ok && !!j && !j.error, j }; };
  let id = '';
  try {
    const d = await g('debug_token?input_token=' + encodeURIComponent(T));
    const ids = new Set([WA_WABA2].filter(Boolean));
    ((d.ok && d.j.data && d.j.data.granular_scopes) || []).filter(x => /whatsapp/.test(x.scope)).forEach(x => (x.target_ids || []).forEach(i => ids.add(String(i))));
    for (const w of ids) {
      if (own.has(w)) continue;
      const t = await g(w + '/message_templates?fields=name&limit=1'); if (!t.ok) continue;
      const ph = await g(w + '/phone_numbers?fields=id');
      if (ph.ok && (ph.j.data || []).some(x => String(x.id) === String(env.WA_PHONE_ID))) continue;
      id = w; break;
    }
  } catch { }
  try { await setMeta(env, 'ais_waba', JSON.stringify({ ts: Date.now(), id })); } catch { }
  return id;
}
async function aisMtRead(env, fresh) {
  let o = null; try { o = JSON.parse((await getMeta(env, 'ais_mt')) || 'null'); } catch { }
  if (o && o.ts && Date.now() - o.ts < (fresh ? 30e3 : 5 * 60e3)) return o;
  const id = await aisWabaId(env, fresh), T = aisMtTok(env), t = {}, cut = v => String(v == null ? '' : v).slice(0, 160);
  let why = id ? '' : 'no access';
  if (id) {
    let u = tplBase(env) + id + '/message_templates?fields=name,status,category,language,rejected_reason&limit=200';
    try {
      for (let pg = 0; pg < 3 && u; pg++) {
        const r = await fetchT(u, { headers: { authorization: 'Bearer ' + T }, signal: AbortSignal.timeout(15000) }), j = await r.json().catch(() => null);
        if (!r.ok || !j || !Array.isArray(j.data)) { why = cut(j && j.error && j.error.message || 'Meta ' + r.status).split(T).join('***'); break; }
        for (const x of j.data) { const n = cut(x.name); if (!t[n] || x.status === 'APPROVED') t[n] = { st: cut(x.status).toUpperCase(), cat: cut(x.category).toUpperCase(), why: x.rejected_reason && x.rejected_reason !== 'NONE' ? cut(x.rejected_reason) : '' }; }
        u = j.paging && j.paging.next || '';
      }
    } catch { why = 'Meta could not be reached'; }
  }
  o = { ok: !!id && !why, why, ts: Date.now(), t };
  try { await setMeta(env, 'ais_mt', JSON.stringify(o)); } catch { }
  return o;
}

function aisTplBody(d, cat) {
  const ex = d.ex || [];
  const b = { label: d.name, category: cat, type: 'TEXT', language: /[઀-૿]/.test(d.body) ? 'Gujarati' : 'English', name: d.name,
    text: d.body, sample_text: d.body.replace(/\{\{(\d+)\}\}/g, (m, k) => '[' + String(ex[k - 1] == null ? 'SAMPLE' : ex[k - 1]) + ']'),
    message_action_type: null, call_to_action: null, quick_replies: null };
  const B = d.btns || (d.btn ? [d.btn] : []);
  if (B.length) { b.message_action_type = 'CTA'; b.call_to_action = B.map(x => ({ type: 'URL', button_value: x.url, button_title: x.text })); }
  return b;
}
async function aisPush(env, names) {
  const o = await aisPrjSync(env, true);
  if (!o.ok) return { ok: false, error: o.err || 'AiSensy could not be read.' };
  const done = [];
  for (const n of names) {
    const d = WA_TPL.find(x => x.name === n);
    if (!d || !WA_NEW.includes(n)) { done.push({ name: n, ok: false, why: 'not one of the website\'s templates' }); continue; }
    const have = o.t[aisTpl(env, n)];
    if (have && have.st !== 'REJECTED') { done.push({ name: n, ok: true, st: have.st, had: 1 }); continue; }
    if (d.img || (d.btns || (d.btn ? [d.btn] : [])).some(b => String(b.url || '').includes('{{'))) { done.push({ name: n, ok: false, why: 'it has a picture or a link button with a value: make it in AiSensy' }); continue; }
    let r = await aisPrj(env, 'POST', 'wa_template', aisTplBody(d, d.cat));
    if (!r.ok && d.cat === 'UTILITY' && /categor/i.test(r.why)) r = await aisPrj(env, 'POST', 'wa_template', aisTplBody(d, 'TRANSACTIONAL'));
    const x = r.j && (r.j.data || r.j);
    done.push(r.ok ? { name: n, ok: true, st: String(x && x.status || 'PENDING').toUpperCase() } : { name: n, ok: false, why: r.why });
  }
  try { await setMeta(env, 'ais_prj', ''); } catch { }
  return { ok: true, done, state: await aisPrjSync(env, true) };
}

const waGw = env => false;
const waOn = env => waGw(env) || waMeta(env);
const waSafe = env => !env.WA_FULL && !waMeta(env);
const waDayMax = env => envMs(env, 'WA_DAYMAX', waMeta(env) ? WA_META.day : waSafe(env) ? WA_SAFE.day : WA_DAYMAX);

const tv = s => ({ type: 'text', text: String(s == null ? '' : s).replace(/[\r\n\t]+/g, ' ').replace(/ {4,}/g, '   ').trim().slice(0, 900) || '-' });

function metaFromText(text, name, img) {
  const L = String(text || '').replace(/\r/g, '').split('\n').map(x => x.trim());
  while (L.length && !L[0]) L.shift();
  let title = 'Message';
  if (/^\*[^*]+\*/.test(L[0] || '')) {
    title = L.shift().replace(/[*_~]/g, '').replace(rxT('^⟦ORG_U⟧ ⟦EV_U⟧\\s*(·\\s*)?', 'i'), '').replace(rxT('\\s*·\\s*⟦EV⟧$', 'i'), '').trim() || 'Message';
  }
  const body = L.filter(x => x && x !== TEAM_THANKS && !/^(Dear|Hello|Namaste)\b[^,]{0,60},$/.test(x)).join(' · ');
  return { name: img ? 'evtx_update_photo' : 'evtx_update', params: [title, firstName(name) || 'Sir', body || title], img: img || null };
}

const UP = s => String(s == null ? '' : s).toUpperCase();
const famUp = r => { const n = regPeople(r), kids = (r.kids || []).length || (+r.kidsU || 0) + (+r.kidsO || 0);
  return [`${n} ${n === 1 ? 'PERSON' : 'PEOPLE'}`, r.spouse ? 'WITH SPOUSE' : '', kids ? `${kids} ${kids === 1 ? 'CHILD' : 'KIDS'}` : ''].filter(Boolean).join(' · '); };

function metaThanks(r, k) {
  if (r.going === false) return { name: 'evtx_not_coming', params: [r.name], url: k };
  const place = r.chapter === 'ZONE' ? '⟦LEAD⟧' : [r.chapter, r.city].filter(Boolean).join(', ');
  const n = regPeople(r), kids = (r.kids || []).length, food = foodOf(r);
  const fam = [`${n} ${n === 1 ? 'person' : 'people'}`, r.spouse ? 'with spouse' : '', kids ? `${kids} ${kids === 1 ? 'child' : 'kids'}` : ''].filter(Boolean).join(' · ');
  return { name: 'evt_confirm', params: [UP(r.name), famUp(r), r.bus ? '⟦ORG⟧ BUS' : 'OWN CAR', UP(food), UP(place || '⟦ORG⟧ ⟦ZONE⟧'), k || '-'],
    old: { name: 'evtx_thanks', params: [r.name, fam, r.bus ? '⟦ORG⟧ Bus' : 'Own car', food, place || '⟦ORG⟧ ⟦ZONE⟧', k || '-'] } };
}

const metaRemind = (name, chapter, n, m) => { const ch = chapter === 'ZONE' ? '⟦LEAD⟧' : chapter || '⟦ZONE⟧';
  return { name: 'evt_invite', params: [UP(name || 'Member'), UP(ch), `${n} OF ${m}`], old: { name: 'evtx_registration', params: [name || 'Member', ch, String(n), String(m)] } }; };

const tplNowFill = t => tplFill(t.name, t.params);
const tplFill = (name, p) => { const d = WA_TPL.find(t => t.name === name); return d ? d.body.replace(/\{\{(\d+)\}\}/g, (x, i) => p[i - 1] == null ? '' : String(p[i - 1])) + (d.nofoot ? '' : '\n\n' + TPL_FOOT) : ''; };
function metaCd(n, name, reg, day, img) {
  const fn = firstName(name) || 'Sir', pic = img || WA_IMG.remind[0];
  if (n === 0) return { name: 'evtx_update_photo', params: ['Today is the day! 🎉', fn, '⟦EV⟧ is today. See you at ⟦VENUE⟧, ⟦CITY⟧!'], img: pic };
  const d = n + (n === 1 ? ' day' : ' days');
  if (!reg && day <= REG_LAST) return { name: 'evtx_countdown_join', params: [d, fn], img: pic };
  return { name: 'evtx_countdown', params: [d, fn, reg ? '⟦EV⟧ is coming closer. Your family is registered ✅' : '⟦EV⟧ is coming closer.'], img: pic };
}
const keyOf = link => String(link || '').split('?k=')[1] || 'x';

const busUp = async (env, r) => { if (!r.bus) return 'OWN CAR'; const t = await famTravel(env, r); return t.pickup ? UP(`⟦ORG⟧ Bus · pickup ${t.pickup}${t.time ? ', ' + t.time : ''}`) : '⟦ORG⟧ BUS'; };

const ONB2_TOP = ['⟦ORG⟧ ⟦EV_U⟧', 'Your Seat Is Confirmed!'], ONB2_END = ['⟦D:2026-12-26:W, d M Y⟧', '⟦VENUE⟧, ⟦CITY⟧', '#⟦EVS_U⟧ – ⟦TAG_U⟧ · Team ⟦ORG⟧ ⟦EVS_U⟧', '[ ⟦EVS⟧ Location ]'];
async function cdOnbPreview(env) {
  const r = { name: 'RAVI KUMAR', spouse: true, kidsU: 1, kidsO: 1, bus: true, going: true }, bus = '⟦ORG⟧ BUS · PICKUP CITY BUS STAND, 11:00 AM', out = {};
  for (const n of [7, 3, 1]) { const t = await metaEvent(env, n, r); t.params = t.params.map(v => String(v).toUpperCase().startsWith(fillT('⟦ORG_U⟧ BUS')) ? bus : v); out[n] = [...ONB2_TOP, tv(onbLine(t)).text, ...ONB2_END].join('\n'); }
  return out;
}
async function metaEvent(env, n, r) {
  const note = (await cdNotes(env))[n <= 1 ? 1 : n] || '', rep = String((await eventSet(env)).report || '').trim() || '2:30 PM';
  if (n <= 1) return { name: 'evt_eventday', params: [UP(r.name), famUp(r), await busUp(env, r)], note, rep };
  return { name: 'evt_reminder', params: [n + ' DAYS', UP(r.name), famUp(r), await busUp(env, r)], note, rep };
}

const eventSet = async env => jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'settings' AND id = 'event'").first('val'));
async function metaCdFor(env, n, name, reg, day, img, mobile, origin) {
  if (reg && waMeta(env)) {
    const d = await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs' AND json_extract(val, '$.mobile') = ? AND IFNULL(json_extract(val, '$.going'), 1) != 0 ORDER BY ts LIMIT 1").bind(mobileOf(mobile)).first()
      || await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs' AND json_extract(val, '$.sm') = ? AND IFNULL(json_extract(val, '$.going'), 1) != 0 ORDER BY ts LIMIT 1").bind(mobileOf(mobile)).first();
    let r = null; try { r = d && JSON.parse(d.val); } catch {}
    if (r) return metaEvent(env, n, mobileOf(r.mobile) === mobileOf(mobile) ? r : asSp(r));
  }
  return metaCd(n, name, reg, day, img);
}
async function metaSend(env, to, t, origin, signal) {
  if (waOnb(env)) return onbSend(env, to, t, origin, signal);
  if (await aisOn(env)) {
    let x = await aisSend(env, to, t, origin, signal);

    if (!x.ok && x.nocamp && aisPrjOn(env) && WA_NEW.includes(t.name)) {
      const o = await aisPrjSync(env, 'send');
      if (o.ok && o.c[aisCamp(env, t.name)]) x = await aisSend(env, to, t, origin, signal);
    }
    if (x.ok || x.nocamp) await aisMark(env, aisCamp(env, t.name), x.ok ? 'LIVE' : 'NOCAMP', x.info);
    return x;
  }
  const c = [];
  if (t.img) c.push({ type: 'header', parameters: [{ type: 'image', image: { link: origin + t.img } }] });
  if (t.params && t.params.length) c.push({ type: 'body', parameters: t.params.map((v, i) => t.names && t.names[i] && !/^\d+$/.test(t.names[i]) ? { ...tv(v), parameter_name: t.names[i] } : tv(v)) });
  if (t.url) c.push({ type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: t.url }] });
  const body = { messaging_product: 'whatsapp', recipient_type: 'individual', to: CFG.cc + to, type: 'template', template: { name: t.name, language: { code: t.lang || env.WA_LANG || 'en' }, components: c } };
  const r = await fetchT((env.WA_META_URL || META_API + (env.WA_GRAPH || META_VER) + '/') + env.WA_PHONE_ID + '/messages',
    { method: 'POST', signal, headers: { authorization: 'Bearer ' + env.WA_META_TOKEN, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const raw = (await r.text()).slice(0, 600); let j = null; try { j = JSON.parse(raw); } catch {}
  const id = j && Array.isArray(j.messages) && j.messages[0] && j.messages[0].id;
  const e = j && j.error ? (j.error.error_data && j.error.error_data.details) || j.error.message || '' : '';
  return { ok: r.ok && !!id, info: (r.status + ' ' + t.name + ' ' + (id || e || raw)).split(env.WA_META_TOKEN).join('***').slice(0, 160) };
}
const SAFE_NOTE = 'Safe mode: WhatsApp does not go to all members, so the ⟦EVS⟧ number is not blocked again. Download the picture and send it to the chapter leaders; they share it in their chapter group.';

async function safeClean(env) {
  if (await getMeta(env, 'safe86')) return;
  const big = "SELECT id FROM batches WHERE kind IN ('cd', 'remind') OR (kind = 'msg' AND total > ?1)";
  await env.DB.batch([
    env.DB.prepare(`UPDATE batches SET stopped = 1 WHERE stopped = 0 AND id IN (${big}) AND EXISTS (SELECT 1 FROM outbox o WHERE o.batch = batches.id AND o.state = 0)`).bind(WA_SAFE.people),
    env.DB.prepare(`UPDATE outbox SET state = 3, info = 'safe mode: not to all members' WHERE state = 0 AND batch IN (${big})`).bind(WA_SAFE.people),
    env.DB.prepare("INSERT INTO meta (k, v) VALUES ('cd_on', 0) ON CONFLICT(k) DO UPDATE SET v = 0"),
    env.DB.prepare("INSERT INTO meta (k, v) VALUES ('safe86', ?1) ON CONFLICT(k) DO UPDATE SET v = ?1").bind(Date.now()),
  ]);
}

async function waRegNow(env) {
  if (!waSafe(env)) return true;
  const t = await env.DB.prepare('SELECT MAX(ts) AS t FROM walog').first('t');
  return !t || Date.now() - t >= envMs(env, 'WA_GAP', WA_SAFE.gap);
}
const CATCH_AGE = 10 * 60e3, CATCH_TRIES = 3, DAY_MS = 864e5;
const SEND_FROM = 8 * 60, SEND_TO = 21 * 60, CD_FROM = 8 * 60 + 30;
let EVENT_DAY = EVT("2026-12-26"), REG_LAST = EVT("2026-12-15"); DATE_INIT.push(() => { EVENT_DAY = EVT("2026-12-26"); REG_LAST = EVT("2026-12-15"); });
const istMin = () => { const d = new Date(Date.now() + TZH() * 3600e3); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
const envMs = (env, k, d) => (env[k] != null && env[k] !== '' ? +env[k] : d);
const dayStart = () => Date.parse(istDay() + ("T00:00:00" + TZS() + ""));

async function sentToday(env) {
  const k = 'sent:' + dayStart(), n = await getMeta(env, k);
  if (n != null) return n;
  const c = (await env.DB.prepare("SELECT COUNT(*) AS n FROM walog WHERE ts >= ? AND kind != 'test'").bind(dayStart()).first('n')) || 0;
  await env.DB.prepare('INSERT OR IGNORE INTO meta (k, v) VALUES (?, ?)').bind(k, c).run();
  return c;
}
const setMeta = (env, k, v) => env.DB.prepare('INSERT INTO meta (k, v) VALUES (?1, ?2) ON CONFLICT(k) DO UPDATE SET v = ?2').bind(k, v).run();
const getMeta = (env, k) => env.DB.prepare('SELECT v FROM meta WHERE k = ?').bind(k).first('v');

const CD_N = [7, 3, 1], CD_JOIN = 22;
const cdMarketing = day => (cdDays(day) ?? -1) >= CD_JOIN;
function cdDays(day) {
  const n = Math.round((Date.parse(EVENT_DAY) - Date.parse(day)) / DAY_MS);
  return CD_N.includes(n) ? n : null;
}
function firstName(n) {
  const p = String(n || '').trim().split(/\s+/), cap = x => x ? x.charAt(0).toUpperCase() + x.slice(1).toLowerCase() : '';
  return (/^(DR|AR|CA|CS|ER|ADV)\.?$/i.test(p[0] || '') && p[1] ? cap(p[0]) + ' ' + cap(p[1]) : cap(p[0])) || '';
}
const CD_LATE = 14 * 60;
const cdSkipToday = async env => {
  if (env.WA_ALLDAY) return false;
  const on = await getMeta(env, 'cd_on');
  if (!on) return istMin() >= CD_LATE;
  if (on < 1e12) return false;
  const d = new Date(on + TZH() * 3600e3);
  return d.toISOString().slice(0, 10) === istDay() && d.getUTCHours() * 60 + d.getUTCMinutes() >= CD_LATE;
};
function cdText(n, name, reg, day, origin) {
  const L = ['*⟦ORG_U⟧ ⟦EV_U⟧* ✨', '', n === 0 ? '*Today is the day!* 🎉' : `*${n} ${n === 1 ? 'day' : 'days'} to go* ⏳`, '', `Namaste ${firstName(name)},`,
    n === 0 ? '⟦EV⟧ is today. See you at the venue!' : '⟦EV⟧ is coming closer.', '',
    '📅 ⟦D:2026-12-26:W, d M Y⟧', '📍 ⟦VENUE⟧, ⟦CITY⟧'];
  if (reg) L.push('', n === 0 ? 'Your family is registered ✅' : 'Your family is registered ✅ See you there!');
  else if (day <= REG_LAST) L.push('', 'Not registered yet? Last date: *⟦D:2026-12-15:d M⟧* 👇', origin + '/');
  L.push('', TEAM_THANKS);
  return L.join('\n');
}

const cdWho = (name, reg) => { const n = String(name || '').trim().split(/\s+/).map(x => x.charAt(0).toUpperCase() + x.slice(1).toLowerCase()).join(' '); return +reg === 1 ? n : n + ' & Family'; };
const cdKey = (day, who) => 'cn-' + day + '-' + slug(who);
const CD_PEOPLE = `SELECT mobile, MIN(name) AS name, MAX(reg) AS reg FROM (
    SELECT json_extract(val, '$.mobile') AS mobile, json_extract(val, '$.name') AS name, CASE WHEN IFNULL(json_extract(val, '$.spouse'), 0) OR json_array_length(IFNULL(json_extract(val, '$.kids'), '[]')) > 0 OR IFNULL(json_extract(val, '$.kidsU'), 0) + IFNULL(json_extract(val, '$.kidsO'), 0) > 0 THEN 2 ELSE 1 END AS reg FROM docs
      WHERE col = 'regs' AND IFNULL(json_extract(val, '$.going'), 1) != 0 AND length(IFNULL(json_extract(val, '$.mobile'), '')) = 10
    UNION ALL
    SELECT json_extract(val, '$.sm'), COALESCE(NULLIF(json_extract(val, '$.sn'), ''), json_extract(val, '$.name')), 2 FROM docs
      WHERE col = 'regs' AND IFNULL(json_extract(val, '$.going'), 1) != 0 AND length(IFNULL(json_extract(val, '$.sm'), '')) = 10 AND json_extract(val, '$.sm') != IFNULL(json_extract(val, '$.mobile'), '')
    UNION ALL
    SELECT m.mobile, m.name, IFNULL((SELECT CASE WHEN IFNULL(json_extract(d.val, '$.spouse'), 0) OR json_array_length(IFNULL(json_extract(d.val, '$.kids'), '[]')) > 0 OR IFNULL(json_extract(d.val, '$.kidsU'), 0) + IFNULL(json_extract(d.val, '$.kidsO'), 0) > 0 THEN 2 ELSE 1 END FROM docs d WHERE d.col = 'regs' AND d.id = m.id), 0) FROM mobiles m
      WHERE NOT EXISTS (SELECT 1 FROM docs d WHERE d.col = 'regs' AND d.id = m.id
        AND (IFNULL(json_extract(d.val, '$.going'), 1) = 0 OR length(IFNULL(json_extract(d.val, '$.mobile'), '')) = 10))
  ) GROUP BY mobile`;
async function cdQueue(env) {
  if (waSafe(env) || !(await getMeta(env, 'cd_on'))) return;
  if (waMeta(env) && !tplNow(env, 'evt_reminder')) return;
  if (await cdSkipToday(env)) return;
  const day = istDay(), n = cdDays(day);
  if (n == null || (!env.WA_ALLDAY && istMin() < CD_FROM)) return;
  const id = 'cd_' + day, now = Date.now();
  const ins = await env.DB.prepare("INSERT OR IGNORE INTO batches (id, kind, title, byname, ts) VALUES (?, 'cd', ?, 'Countdown', ?)")
    .bind(id, n === 0 ? 'Countdown · Today' : `Countdown · ${n} ${n === 1 ? 'day' : 'days'} to go`, now).run();
  if (!ins.meta || !ins.meta.changes) return;
  await env.DB.batch([
    env.DB.prepare("UPDATE outbox SET state = 3, info = 'day over' WHERE state = 0 AND batch LIKE 'cd_%' AND batch < ?").bind(id),
    env.DB.prepare("DELETE FROM blobs WHERE k LIKE 'cn-%' AND k < ?").bind('cn-' + day),
    env.DB.prepare(`INSERT INTO outbox (batch, mobile, name, reg, ts) SELECT ?1, mobile, name, reg, ?2 FROM (${CD_PEOPLE}) WHERE ${n >= CD_JOIN ? 'reg = 0' : 'reg > 0'} AND mobile NOT IN (${OFF_MOB})`).bind(id, now, JSON.stringify(await mbrOff(env))),
    env.DB.prepare('UPDATE batches SET total = (SELECT COUNT(*) FROM outbox WHERE batch = ?1) WHERE id = ?1').bind(id),
  ]);
}

const kidTot = r => (Array.isArray(r.kids) && r.kids.length) || (+r.kidsU || 0) + (+r.kidsO || 0);
const kidMiss = r => Math.max(0, kidTot(r) - (Array.isArray(r.kids) ? r.kids.filter(k => k && String(k.n || '').trim()).length : 0));
let AUTO_FAM = [['kids', EVT("2026-12-16"), EVT("2026-12-18"), 'Kids names'], ['kids', EVT("2026-12-19"), EVT("2026-12-23"), 'Kids names · again'], ['pass', EVT("2026-12-21"), EVT("2026-12-20"), 'Family pass']]; DATE_INIT.push(() => { AUTO_FAM = [['kids', EVT("2026-12-16"), EVT("2026-12-18"), 'Kids names'], ['kids', EVT("2026-12-19"), EVT("2026-12-23"), 'Kids names · again'], ['pass', EVT("2026-12-21"), EVT("2026-12-20"), 'Family pass']]; });
async function autoFam(env) {
  if (waSafe(env) || !waMeta(env)) return;
  const day = env.AUTO_DAY || istDay();
  if (!env.WA_ALLDAY && istMin() < CD_FROM) return;
  for (const [type, d0, d1, title] of AUTO_FAM) {
    if (day < d0 || day > d1) continue;
    if (await getMeta(env, 'auto_' + type + '_off')) continue;
    if (await env.DB.prepare('SELECT 1 FROM batches WHERE id >= ? AND id <= ?').bind(type + '_' + d0, type + '_' + d1).first()) continue;
    if (!tplGo(await tplState(env), 'evt_' + type)) continue;
    const R = ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs' AND IFNULL(json_extract(val, '$.going'), 1) != 0").all()).results || [])
      .map(x => ({ id: x.id, ...jv(x.val) })).filter(r => mobileOf(r.mobile).length === 10 && (type !== 'kids' || kidMiss(r) > 0));
    const bid = type + '_' + day, now = Date.now();
    await env.DB.prepare("INSERT OR IGNORE INTO batches (id, kind, title, byname, ts) VALUES (?, 'fam', ?, 'By itself', ?)").bind(bid, title + ' · ' + dmy(day), now).run();
    for (let i = 0; i < R.length; i += 40) {
      const st = [];
      for (const r of R.slice(i, i + 40)) st.push(
        env.DB.prepare('INSERT INTO outbox (batch, mobile, name, reg, ts, due) VALUES (?, ?, ?, 0, ?, 0)').bind(bid, mobileOf(r.mobile), String(r.name || ''), now),
        env.DB.prepare("INSERT OR REPLACE INTO outkey (oid, k, ch) VALUES (last_insert_rowid(), ?, '')").bind(r.id));
      await env.DB.batch(st);
    }
    await env.DB.prepare('UPDATE batches SET total = (SELECT COUNT(*) FROM outbox WHERE batch = ?1) WHERE id = ?1').bind(bid).run();
    return;
  }
}

const WELCOME_LATE = 60 * 60e3;
function welcomeTpl(r, c) {
  const a = +c.a || 0, kd = (+c.ku || 0) + (+c.ko || 0), p = a + kd;
  return { name: 'evt_welcome', params: [UP(r.name), `${p} ${p === 1 ? 'PERSON' : 'PEOPLE'}` + (kd ? ` · ${a} ${a === 1 ? 'ADULT' : 'ADULTS'}, ${kd} ${kd === 1 ? 'KID' : 'KIDS'}` : ''), UP(c.food && c.food !== 'mix' ? (c.food === 'jain' ? 'Swaminarayan' : c.food === 'fast' ? 'Fasting' : 'Regular') : foodOf(r))] };
}
async function welcomeNow(env, id, r, origin) {
  if (waSafe(env) || !waMeta(env) || mobileOf(r.mobile).length !== 10) return;
  if (await getMeta(env, 'auto_welcome_off')) return;
  if (!tplGo(await tplState(env), 'evt_welcome')) return;
  const day = istDay(), bid = 'ci_' + day, now = Date.now();

  if (await env.DB.prepare('SELECT 1 FROM outbox o JOIN outkey k ON k.oid = o.id WHERE o.batch = ? AND k.k = ?').bind(bid, id).first()) return;
  await env.DB.prepare("INSERT OR IGNORE INTO batches (id, kind, title, byname, ts) VALUES (?, 'fam', ?, 'By itself', ?)").bind(bid, 'Welcome · ' + dmy(day), now).run();

  await env.DB.batch([
    env.DB.prepare('INSERT INTO outbox (batch, mobile, name, reg, ts, due) VALUES (?, ?, ?, 0, ?, ?)').bind(bid, mobileOf(r.mobile), String(r.name || ''), now, now + 2 * 60e3),
    env.DB.prepare("INSERT OR REPLACE INTO outkey (oid, k, ch) VALUES (last_insert_rowid(), ?, '')").bind(id),
    env.DB.prepare('UPDATE batches SET total = (SELECT COUNT(*) FROM outbox WHERE batch = ?1) WHERE id = ?1').bind(bid),
  ]);
  const o = await env.DB.prepare('SELECT o.id, o.batch, o.mobile, o.name, o.reg, b.kind, b.text, b.img, b.byname FROM outbox o JOIN outkey k ON k.oid = o.id JOIN batches b ON b.id = o.batch WHERE o.batch = ? AND k.k = ? AND o.state = 0')
    .bind(bid, id).first();
  if (o) await sendOut(env, o, origin, true);
}
const passBus = async (env, r) => { if (!r.bus) return 'OWN CAR'; const t = await famTravel(env, r); return t.pickup ? UP(`⟦ORG⟧ Bus · pickup ${t.pickup}${t.time ? ', ' + t.time : ''}`) : '⟦ORG⟧ BUS'; };
function kidsTpl(r, k) { const n = kidMiss(r) || kidTot(r); return { name: 'evt_kids', params: [UP(r.name), `${n} ${n === 1 ? 'KID' : 'KIDS'}`], url: k }; }
async function passTpl(env, r, k) { return { name: 'evt_pass', params: [UP(r.name), famUp(r), await passBus(env, r), UP(foodOf(r))], url: k }; }

const SOP = [["overall", "Overall event coordination", "Name a coordinator for every team on this page|Keep CA & ZA updated: the event runs under their observation|Share emergency numbers with every bus and venue coordinator|Final round at the venue on ⟦D:2026-12-25:d m⟧ by 6 PM", "Every team on track; CA and ZA kept updated; final venue round on ⟦D:2026-12-25:d m⟧."], ["finance", "Budget & Finance", "Make the event budget|Bus budget from Travel; release advance where needed|Games budget from the Games team|Props and dressing quotations confirmed with chapter event coordinators|Keep a record of every payment", "Event budget, advances, quotations and a record of every payment."], ["travel", "Travel & Operations", "Get city-wise strength from the Registration counts|Book good buses for members and families as per strength|Give bus budget to Finance; ask Finance for any advance|Confirm pickup place, date and time in writing and on call; bus at the pickup place the night before|Event day: welcome entry from 2:30 PM at the venue; tell all chapters the bus time|Number every bus: 1, 2, 3 …|3 cartons of small water bottles and snacks (wafers, sing) in every bus|General medical kit in every bus|Chapter-wise seating in the bus|Take attendance at departure; carry a printed member list|Refreshment stop: all buses at the same place; no frequent stops|Tea and coffee on the way paid by the coordinator; no food stop, the welcome hi-tea is at the venue|After departure inform the city operation coordinator, who informs the main event coordinator|Inform Operations 30 minutes before reaching the venue; they inform the Welcome team|Park properly at the venue; take driver and bus agency numbers; driver stays at the venue|Pay the bus in full after reaching home|Emergency: inform the event coordinators directly", "Buses for every city: strength, booking, pickup points and event day reporting."], ["culture", "Culture & Performances", "Performance time: max 8 minutes each (over 8 minutes loses 10 marks)|Max 2 performances per chapter: 1 mandatory (judged) + 1 optional|City performance, minimum 10 people|Kids group performance, minimum 10 kids, 5 min|Spouse group performance, minimum 10 spouses, 5 min|Optional performance types: spouse, kids, drama, ramp walk or city level; ranked on its own|Collect script and song from each chapter in advance|Demo video from every group, approved by the ⟦EVS⟧ team (submission by ⟦D:2026-12-22:d m⟧ gives 10 marks)|Drama pre-recorded and submitted|Social message in dance and drama; no double-meaning words or actions|Props: fixed ₹5,000 per performance from the ⟦EVS⟧ fund, asked in Event › Performances; no extra chapter kitty|Stage needs (table, chair) told to Culture and Sitting teams in advance|Only members and their families perform|Appreciation for every participant (2025: customised mug)", "Chapter performances: rules, time, music, props and the stage order."], ["anchor", "Anchoring & Hosting", "Fix hosting pairs (2025: 7 pairs)|Welcome, transition and closing speeches ready (2025 demo script)|Performance sequence from the Culture team|Award names list from the Award team", "Hosting pairs, speeches and the stage flow for the whole day."], ["award", "Award & Appreciation", "Collect all awards from the ⟦ORG⟧ office one week before|Appreciation awards ready one week before|Award list and trophy count (2025: 23 trophies)|Family photo link for CC, CA, ZA|Gift for all members|Kids gifts, announced before dinner", "Awards, trophies, appreciation and gifts for members and kids."], ["venue", "Venue & Food", "Coordinate sitting, sound, stage and food with the ⟦VENUE⟧ manager|Food on time (time sheet ⟦D:2026-12-09:d m⟧: welcome hi-tea 2:30 PM, dinner 8:00 to 9:45 PM)|Jain food count from the Registration counts|Check food quality every time|Power backup DG (2025: 125 KVA)", "Resort coordination: sitting, sound, stage, power backup and food on time."], ["stage", "Stage & Sitting", "Sitting, stage, sound and screen ready on ⟦D:2026-12-25:d m⟧ by 6 PM|Seating as per hall drawing (2025: 542 seats)|Chair and table cloth theme|Water bottle on every table|1 podium with ⟦ORG⟧ ⟦EVS⟧ theme|Mics: 4 lapel + 6 cordless|Seating for the Sound, PPT and Screen teams", "Stage, seating, mics and tables ready on ⟦D:2026-12-25:d m⟧ by 6 PM."], ["av", "Audio-Video & PPT", "4 laptops|3 HDMI cables of the required length|2 audio cables to play music from a mobile|Switcher to change the screen between laptops|Collect and test every performance's song and background video", "Laptops, cables and the screen switcher; every song and video tested."], ["led", "LED, Sound & Light (agency)", "LED screen (2025: 30 × 10 ft with side partitions)|Sound (2025: 4 heads, 8 cordless mics)|Truss light, T-type post|Agency timing and payment fixed with Finance", "LED screen, sound and lights with the agency."], ["photo", "Photo & Video", "1 table for the photo and video team|Welcome photography|Full event video|Family photos for leaders (CC, CA, ZA)", "Welcome photos, full event video and family photos for leaders."], ["branding", "Branding & Decoration", "Use only the official ⟦EV⟧ kit; no changes without approval|Selfie zone|Main banner|Screen side banners|Colour-wise hand bands|All branding material approved|Theme ready at the venue on ⟦D:2026-12-25:d m⟧ by 6 PM", "Official ⟦EV⟧ branding: banners, selfie zone and hand bands."], ["welcome", "Welcome", "All CC, CA and ZA welcome the families|Plan how to welcome with PME|Welcome chapter-wise and family-wise as each bus arrives|Flower pandadi or haar|Dhol and shehnai (2025: 3 dholis, 2 dance groups)|Photography of the welcome", "Welcome every family as their bus arrives, with dhol and flowers."], ["attend", "Attendance & Registration", "Every member registered on this page|Chapter LVHs follow up the pending list (Chapters page)|City-wise strength given to Travel|Jain food count given to Food|Attendance at the entry on event day", "Every member registered; pending follow-up; counts to Travel and Food."], ["games", "Games", "Find indoor games where the most people can take part|Fix teams and members per team (2025: 35 teams × 7)|Winner criteria|Buy all material one week before|Games budget to Finance|Portable sound, furniture tape, Fevistick|Maximum enjoy, minimum waste", "Indoor games for the most people: teams, rules, material and winners."]];

let ROSTER0 = {};

const MBR_WEB = '', MBR_API = '';
const MBR_EVERY = 20 * 3600e3, MBR_FROM = 6 * 60, MBR_MIN_SHARE = 0.6;
const mbrClean = s => String(s || '').toUpperCase().replace(/\([^)]*\)/g, ' ').replace(/[0-9+]+/g, ' ').replace(/\./g, '. ').replace(/[^A-Z.' -]/g, ' ').replace(/\s+/g, ' ').replace(/\s+\./g, '.').trim().replace(/\s*-\s*$/, '');
const mbrKey = s => mbrClean(s).replace(/[.'-]/g, ' ').split(' ').filter(Boolean).sort().join(' ');
function mbrJar() {
  const j = new Map();
  return {
    add(r) {
      const L = typeof r.headers.getSetCookie === 'function' ? r.headers.getSetCookie() : String(r.headers.get('set-cookie') || '').split(/,(?=\s*[^;,=\s]+=)/);
      L.forEach(c => { const m = /^\s*([^=;\s]+)=([^;]*)/.exec(c); if (m) j.set(m[1], m[2]); });
    },
    get h() { return [...j].map(([k, v]) => k + '=' + v).join('; '); },
  };
}
async function mbrGo(jar, url, opt = {}) {
  for (let i = 0; i < 6; i++) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 20000);
    let r;
    try { r = await fetchT(url, { ...opt, signal: ac.signal, redirect: 'manual', headers: { ...(opt.headers || {}), cookie: jar.h, 'user-agent': 'Mozilla/5.0 (⟦EV⟧ member list)' } }); }
    finally { clearTimeout(t); }
    jar.add(r);
    const loc = r.status >= 300 && r.status < 400 && r.headers.get('location');
    if (!loc) return r;
    url = new URL(loc, url).toString(); opt = {};
  }
  throw new Error('⟦ORG⟧ portal: too many redirects');
}
const mbrAttr = (h, id) => ((new RegExp('id="' + id + '" value="([^"]*)"').exec(h) || [])[1] || '').replace(/&amp;/g, '&').replace(/&#43;/g, '+').replace(/&#47;/g, '/').replace(/&#61;/g, '=');

async function mbrJson(r) {
  const buf = new Uint8Array(await r.arrayBuffer());
  const read = b => { try { return JSON.parse(new TextDecoder().decode(b)); } catch { return undefined; } };
  let j = read(buf);
  if (j !== undefined) return j;
  for (const f of ['deflate-raw', 'deflate', 'gzip']) {
    try { j = read(new Uint8Array(await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream(f))).arrayBuffer())); } catch { j = undefined; }
    if (j !== undefined) return j;
  }
  throw new Error('⟦ORG⟧ API: the answer could not be read');
}

async function mbrRead(env) {
  if (!env.MBR_ID || !env.MBR_PASS) throw new Error('⟦ORG⟧ login is not set (MBR_ID, MBR_PASS)');
  const web = env.MBR_WEB || MBR_WEB, api = env.MBR_API || MBR_API, jar = mbrJar();
  const h0 = await (await mbrGo(jar, web)).text();
  const f = new URLSearchParams({
    __EVENTTARGET: 'ctl00$ContentPlaceHolder1$ucLogin$btnLogin', __EVENTARGUMENT: '',
    __VIEWSTATE: mbrAttr(h0, '__VIEWSTATE'), __VIEWSTATEGENERATOR: mbrAttr(h0, '__VIEWSTATEGENERATOR'), __EVENTVALIDATION: mbrAttr(h0, '__EVENTVALIDATION'),
    'ctl00$ContentPlaceHolder1$ucLogin$txtEmail': env.MBR_ID, 'ctl00$ContentPlaceHolder1$ucLogin$txtPassword': env.MBR_PASS,
  });
  await (await mbrGo(jar, web, { method: 'POST', body: f.toString(), headers: { 'content-type': 'application/x-www-form-urlencoded' } })).text();
  const h1 = await (await mbrGo(jar, new URL('Module/Chapter/MyChapter.aspx', web).toString())).text();
  const tok = (/authToken\s*=\s*'([^']+)'/.exec(h1) || [])[1], uid = (/authUserId\s*=\s*'([^']+)'/.exec(h1) || [])[1];
  if (!tok || !uid) throw new Error('⟦ORG⟧ login did not work (check MBR_ID and MBR_PASS in Cloudflare)');
  const get = async p => {
    const r = await mbrGo(jar, api + p, { headers: { authorization: 'bearer ' + tok, accept: 'application/json' } });
    if (r.status !== 200) throw new Error('⟦ORG⟧ API ' + r.status);
    const j = await mbrJson(r);
    if (!j || !Array.isArray(j.Result)) throw new Error('⟦ORG⟧ API: no list');
    return j.Result;
  };
  const out = {}, ph = {};
  for (const c of await get('User/GetChapterByUserId?userId=' + encodeURIComponent(uid))) {
    const h = String(c.ChapterName || '').split(' - ').pop().trim().toUpperCase();
    if (!CHAPTERS.has(h) || out[h]) continue;
    const L = await get('User/DashboardUserProfileDetails?ChapterId=' + encodeURIComponent(c.ChapterId) + '&CategoryIds=');
    out[h] = L.map(x => String(x.Name || ''));

    ph[h] = L.map(x => [String(x.Name || ''), [x.PhoneNumber, x.UserName].map(mobileOf).find(m => /^[6-9]\d{9}$/.test(m)) || '']);
  }
  Object.defineProperty(out, '_ph', { value: ph });
  return out;
}
async function mbrGetRo(env) {
  const b = await env.DB.prepare("SELECT data FROM blobs WHERE k = 'mbr-ro'").first('data');
  if (!b) return null;
  try { return JSON.parse(new TextDecoder().decode(new Uint8Array(b))); } catch { return null; }
}
const mbrSetRo = (env, o) => env.DB.prepare("INSERT INTO blobs (k, type, data, ts) VALUES ('mbr-ro', 'application/json', ?1, ?2) ON CONFLICT(k) DO UPDATE SET type = 'application/json', data = ?1, ts = ?2")
  .bind(new TextEncoder().encode(JSON.stringify(o)), Date.now());

const mbrPub = o => {
  if (!o || !o.v) return null;
  const ov = o.ov || {}, del = {};
  for (const [h, l] of Object.entries(o.del || {})) { const x = l.filter(n => ov[h + '|' + n] && ov[h + '|' + n].a === 0); if (x.length) del[h] = x; }
  return { v: o.v, add: o.add || {}, del };
};
async function mbrSync(env) {
  return mbrGetRo(env);
  const prev = (await mbrGetRo(env)) || { v: 0, add: {}, del: {}, left: {} };
  let got;
  try { got = await mbrRead(env); }
  catch (e) {
    const o = { ...prev, at: Date.now(), err: String((e && e.message) || e).slice(0, 200) };
    await mbrSetRo(env, o).run();
    return o;
  }
  const regs = new Set(((await env.DB.prepare("SELECT id FROM docs WHERE col = 'regs'").all()).results || []).map(r => r.id));
  const add = {}, del = {}, left = {}, n = {}, warn = [], fill = [];
  for (const h of CHAPTERS) {
    const base = ROSTER0[h] || [], P = (got[h] || []).map(mbrClean).filter(x => x.length > 2 && x !== fillT('⟦ORG⟧'));
    if (!got[h] || P.length < Math.max(1, Math.floor(base.length * MBR_MIN_SHARE))) {
      warn.push(h + ': ⟦ORG⟧ gave ' + (got[h] ? P.length : 'no') + ' members, ours ' + base.length + '; not changed today');
      if ((prev.add || {})[h]) add[h] = prev.add[h];
      if ((prev.del || {})[h]) del[h] = prev.del[h];
      if ((prev.left || {})[h]) left[h] = prev.left[h];
      continue;
    }
    const byKey = new Map(); base.forEach(x => byKey.set(mbrKey(x), x)); ((prev.add || {})[h] || []).forEach(x => { if (!byKey.has(mbrKey(x))) byKey.set(mbrKey(x), x); });
    const used = new Set(), pick = p => { const k = mbrKey(p), w = k.split(' '); let x = byKey.get(k);
      if (!x || used.has(x)) x = [...byKey.values()].find(b => !used.has(b) && w.every(t => mbrKey(b).split(' ').includes(t)));
      if (x) used.add(x); return x || p; };
    const now = new Set(P.map(pick));
    for (const [raw, m] of ((got._ph || {})[h] || [])) {
      const p = mbrClean(raw);
      if (m && p.length > 2 && p !== fillT('⟦ORG⟧')) { const rn = byKey.get(mbrKey(p)) || p; fill.push([regId(h, rn), h, rn, m]); }
    }
    const isReg = x => regs.has(regId(h, x));
    const gone = [...base, ...((prev.add || {})[h] || [])].filter((x, i, a) => !now.has(x) && a.indexOf(x) === i);
    const a = [...now].filter(x => !base.includes(x)), d = gone.filter(x => base.includes(x) && !isReg(x)), l = gone.filter(isReg);
    l.filter(x => !base.includes(x)).forEach(x => a.push(x));
    if (a.length) add[h] = a.sort(); if (d.length) del[h] = d.sort(); if (l.length) left[h] = l.sort();
    n[h] = now.size;
  }
  let phn = 0;
  if (fill.length) {
    try {
      const r = await env.DB.prepare("INSERT OR IGNORE INTO mobiles (id, chapter, name, mobile, ts) SELECT json_extract(value, '$[0]'), json_extract(value, '$[1]'), json_extract(value, '$[2]'), json_extract(value, '$[3]'), ?2 FROM json_each(?1)")
        .bind(JSON.stringify(fill), Date.now()).run();
      phn = (r && r.meta && r.meta.changes) || 0;
    } catch (e) { warn.push('⟦ORG⟧ numbers not saved: ' + String((e && e.message) || e).slice(0, 80)); }
  }
  const same = JSON.stringify([prev.add || {}, prev.del || {}]) === JSON.stringify([add, del]);

  const flat = (x, f) => Object.entries(x || {}).flatMap(([h, l]) => l.filter(y => f(h, y)).map(y => ({ n: y, h })));
  const inL = (x, h, y) => ((x || {})[h] || []).includes(y);
  const joined = [...flat(add, (h, y) => !inL(prev.add, h, y)), ...flat(prev.del, (h, y) => !inL(del, h, y))];
  const removed = [...flat(del, (h, y) => !inL(prev.del, h, y)), ...flat(prev.add, (h, y) => !inL(add, h, y))];
  const gone = flat(left, (h, y) => !inL(prev.left, h, y));
  const news = joined.length || removed.length || gone.length;
  for (const x of gone) {
    const r = await regDoc(env, regId(x.h, x.n));
    if (!r || r.going === false) { x.d = r ? 'not coming' : ''; continue; }
    const k = (+r.kidsU || 0) + (+r.kidsO || 0) || (Array.isArray(r.kids) ? r.kids.length : 0), p = 1 + (r.spouse ? 1 : 0) + k;
    x.d = [p + (p === 1 ? ' person' : ' people'), k ? k + (k === 1 ? ' child' : ' kids') : '', foodOf(r) + ' food', r.bus === false ? 'own car' : '⟦ORG⟧ Bus',
      r.perf && (r.perf.m || r.perf.s) ? 'on stage' : ''].filter(Boolean).join(', ');
  }
  const ov = {}, inL2 = (k, h, y) => (({ add, del, left })[k][h] || []).includes(y);
  for (const [id, x] of Object.entries(prev.ov || {})) {
    const i = id.indexOf('|'), h = id.slice(0, i), y = id.slice(i + 1);
    if (inL2(x.k, h, y)) ov[id] = x; else if (x.k === 'del' && (x.a === 1 || x.a === 2) && inL2('left', h, y)) ov[id] = { ...x, k: 'left' };
  }
  const o = { v: same && prev.v ? prev.v : Date.now(), at: Date.now(), ok: Date.now(), add, del, left, n, warn, err: '', ov, dropped: prev.dropped || [],
    ph: fill.length ? { at: Date.now(), n: phn, of: fill.length, all: ((prev.ph || {}).all || 0) + phn } : prev.ph || null,
    chg: news ? { at: Date.now(), joined, removed, left: gone } : prev.chg || null };
  const stmts = [mbrSetRo(env, o), ...(same ? [] : [bump(env)])];
  if (news) {
    const L = a => a.slice(0, 40).map(x => x.n + ' (' + x.h + ')').join(', ') + (a.length > 40 ? ' and ' + (a.length - 40) + ' more' : '');
    const text = ['*⟦ORG⟧ member list changed* · ⟦EV⟧', joined.length ? '➕ Added: ' + L(joined) : '', removed.length ? '➖ Not in ⟦ORG⟧ any more: ' + L(removed) : '',
      gone.length ? '⚠️ Left ⟦ORG⟧, but registered for ⟦EVS⟧: ' + gone.slice(0, 40).map(x => x.n + ' (' + x.h + (x.d ? ': ' + x.d : '') + ')').join(', ') + '' : '', removed.length || gone.length ? 'Nobody is removed by itself: on the User page choose Keep active or Remove for each.' : '', 'Details: ' + (env.SITE || '⟦SITE⟧/') + '#user'].filter(Boolean).join('\n');
    const adm = (((await env.DB.prepare('SELECT name, mobile, roles FROM users').all()).results) || [])
      .filter(u => { try { return JSON.parse(u.roles).includes('admin') && /^\d{10}$/.test(u.mobile); } catch { return false; } }).map(u => ({ n: u.name, m: u.mobile }));
    if (adm.length && !(waMeta(env) && !tplNow(env, 'evtx_notice'))) {
      const id = 'm_' + Date.now().toString(36) + '_' + newKey(4), now = Date.now();
      stmts.push(
        env.DB.prepare("INSERT INTO batches (id, kind, title, text, img, byname, ts, total) VALUES (?, 'msg', '⟦ORG⟧ member list', ?, '', '⟦ORG⟧ check', ?, ?)").bind(id, text, now, adm.length),
        env.DB.prepare("INSERT INTO outbox (batch, mobile, name, reg, ts) SELECT ?1, json_extract(value, '$.m'), json_extract(value, '$.n'), 0, ?2 FROM json_each(?3)").bind(id, now, JSON.stringify(adm)),
        env.DB.prepare("INSERT INTO meta (k, v) VALUES ('wanext', 0) ON CONFLICT(k) DO UPDATE SET v = MIN(v, ?1)").bind(now + 5e3));
    }
  }
  await env.DB.batch(stmts);
  return o;
}

async function mbrOff(env) {
  const o = await mbrGetRo(env);
  if (!o) return [];
  const ids = Object.entries(o.ov || {}).filter(([, x]) => x && (x.a === 0 || x.a === 2)).map(([k]) => { const i = k.indexOf('|'); return regId(k.slice(0, i), k.slice(i + 1)); });
  (o.dropped || []).forEach(x => ids.push(regId(x.h, x.n)));
  return [...new Set(ids)];
}
const OFF_MOB = `SELECT m.mobile FROM mobiles m WHERE m.id IN (SELECT value FROM json_each(?3))
    UNION SELECT json_extract(d.val, '$.mobile') FROM docs d WHERE d.col = 'regs' AND d.id IN (SELECT value FROM json_each(?3))`;

async function mbrDue(env, ctx) {
  if (!env.MBR_ID || !env.MBR_PASS || !ctx || (!env.MBR_ALLDAY && istMin() < MBR_FROM)) return;
  if (Date.now() - ((await getMeta(env, 'mbr_at')) || 0) < MBR_EVERY) return;
  await setMeta(env, 'mbr_at', Date.now());
  ctx.waitUntil(mbrSync(env).catch(e => console.error('mbr', String((e && e.message) || e).slice(0, 160))));
}

let TJ_FIRST = EVT("2026-12-07"), TJ_LAST = EVT("2027-01-10"), TJ_FROM = 9 * 60; DATE_INIT.push(() => { TJ_FIRST = EVT("2026-12-07"); TJ_LAST = EVT("2027-01-10"); TJ_FROM = 9 * 60; });
const tjDay = env => env.TJ_TEST_DAY || istDay();
const jv = v => { try { const o = JSON.parse(v); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
const dmy = d => { const x = new Date(String(d) + 'T00:00:00Z'); return isNaN(x) ? String(d) : x.getUTCDate() + ' ' + 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[x.getUTCMonth()]; };

async function tjTeams(env) {
  const R = (await env.DB.prepare("SELECT col, id, val FROM docs WHERE col IN ('teams', 'roles', 'tasks')").all()).results || [];
  const roles = {}, tasks = [];
  const teams = R.filter(r => r.col === 'teams').map(r => { const t = jv(r.val); return { ...t, id: r.id, members: Array.isArray(t.members) ? t.members : [] }; })
    .sort((a, b) => (a.c || 0) - (b.c || 0) || String(a.name).localeCompare(String(b.name)));
  R.forEach(r => { if (r.col === 'roles') roles[r.id] = jv(r.val); else if (r.col === 'tasks' && !/^[pc]-/.test(r.id)) { const o = jv(r.val); if (o.t && o.team) tasks.push(o); } });
  const used = new Set(), L = SOP.map(s => { const t = teams.find(y => y.kaam === s[0] && !used.has(y.id)); if (t) used.add(t.id); return { key: t ? t.id : 'k:' + s[0], s, t }; });
  teams.filter(t => !used.has(t.id)).forEach(t => L.push({ key: t.id, s: SOP.find(y => y[0] === t.kaam) || null, t }));
  return L.map(({ key, s, t }) => {
    const ro = (s && roles[s[0]]) || {}, tk = ro.ticks && typeof ro.ticks === 'object' ? ro.ticks : {}, items = s ? s[2].split('|') : [], name = String(t ? t.name : s[1]).toUpperCase();
    let leads = t ? t.members.filter(m => m && m.lead && m.n).map(m => ({ n: String(m.n), h: String(m.h || '') })) : [];
    if (!leads.length && ro.who) leads = String(ro.who).split(',').map(n => ({ n: n.trim(), h: '' })).filter(m => m.n);
    const jobs = items.filter((_, i) => !tk[i]), more = tasks.filter(o => String(o.team).toUpperCase() === name && o.st !== 'done').sort((a, b) => String(a.d || '9999').localeCompare(String(b.d || '9999'))).map(o => String(o.t) + (o.d ? ` (by ${dmy(o.d)})` : ''));
    return { key, name, brief: s ? s[3] || '' : String((t && t.note) || ''), leads, jobs, more, pend: [...jobs, ...more],
      all: items.length, done: items.length - jobs.length };
  });
}

function tjTpl(x, name) {
  const list = k => x.pend.slice(0, k).map((t, i) => `${i + 1}. ${t}`).join(' · ') + (x.pend.length > k ? ` · … and ${x.pend.length - k} more in Tasks` : '');
  let k = x.pend.length;
  while (k > 1 && list(k).length > 700) k--;
  return { name: 'evtx_team_jobs', params: [name === '{name}' ? name : firstName(name) || 'Sir', x.name, x.all ? `${x.done} of ${x.all} jobs done` : `${x.pend.length} pending`, list(k) || 'none'] };
}
function tjText(x, origin, max = 2900) {
  const head = [`*⟦ORG_U⟧ ⟦EV_U⟧ · ${x.name}* 📋`, '', 'Dear {name},', ''];
  if (x.brief) head.push(`*Team work:* ${x.brief}`, '');
  if (x.all) head.push(`Status: *${x.done} of ${x.all}* jobs done ✅`);
  const tail = ['', 'Mark each job done here:', origin + '/#login', '', TEAM_THANKS];

  const make = k => {
    const J = x.jobs.slice(0, k), O = x.more.slice(0, Math.max(0, k - x.jobs.length)), cut = x.pend.length - J.length - O.length;
    return [...head, ...(x.jobs.length ? ['', `Pending (${x.jobs.length}):`, ...J.map((t, i) => `${i + 1}. ${t}`)] : []),
      ...(x.more.length ? ['', `Other tasks (${x.more.length}):`, ...O.map(t => `• ${t}`)] : []),
      ...(cut > 0 ? [`… and ${cut} more in Tasks`] : []), ...tail].join('\n');
  };
  let k = x.pend.length;

  while (k > 1 && make(k).length > max) k--;
  return make(k);
}

const TK_NEW = Date.UTC(2026, 11, 7, 14, 0);
const nmU = s => String(s || '').replace(/\s+/g, ' ').trim().toUpperCase();
const whoU = s => String(s || '').split(',').map(nmU).filter(Boolean);
async function tkData(env) {
  const R = (await env.DB.prepare("SELECT col, id, val FROM docs WHERE col IN ('teams', 'tasks')").all()).results || [];
  return { teams: R.filter(r => r.col === 'teams').map(r => jv(r.val)).filter(t => t.name && Array.isArray(t.members)),
    tasks: R.filter(r => r.col === 'tasks' && !/^[pc]-/.test(r.id)).map(r => jv(r.val)).filter(o => o.t && o.st !== 'done' && (+o.at || 0) >= TK_NEW) };
}

function tkFor(d, name, team) {
  const n = nmU(name), T = d.teams.filter(t => !team || nmU(t.name) === nmU(team)), has = (t, f) => t.members.some(m => m && nmU(m.n) === n && f(m));
  const lead = T.filter(t => has(t, m => m.lead)), mem = T.filter(t => has(t, () => true));
  const L = d.tasks.filter(o => (whoU(o.who).includes(n) && (!team || !o.team || nmU(o.team) === nmU(team))) || lead.some(t => nmU(o.team) === nmU(t.name)))
    .sort((a, b) => String(a.d || '9999').localeCompare(String(b.d || '9999')));
  return { n, team: (lead.length ? lead : mem).map(t => t.name).join(', ') || team || '⟦EVS⟧ team', L };
}

function tkTpl(x, today) {
  const line = (o, i) => `${i + 1}) ${o.t}` + (!o.who || whoU(o.who).includes(x.n) ? '' : ' · ' + whoU(o.who).join(', ')) + (o.d ? ` · DUE ${dmy(o.d)}${o.d < today ? ' (LATE)' : ''}` : '');
  const L = x.L.slice(0, 8).map(line), more = x.L.length - L.length, k = x.L.length;
  return { name: 'evt_tasks', params: [x.n, UP(x.team), `${k} ${k === 1 ? 'TASK' : 'TASKS'}`, UP(L.join(' ') + (more > 0 ? ` +${more} MORE` : ''))] };
}
async function pickTk(env, now) {
  for (let i = 0; i < 8; i++) {
    const o = await pickOut(env, 'tasks', now);
    if (!o) return null;
    let b = {}; try { b = JSON.parse(o.text || '{}') || {}; } catch { }
    const x = tkFor(await tkData(env), o.name, b.team || '');
    if (x.L.length) return { ...o, tk: x };
    await env.DB.prepare("UPDATE outbox SET state = 3, info = 'nothing pending now' WHERE id = ?").bind(o.id).run();
  }
  return null;
}

async function tjTo(env, leads) {
  const ok = [], miss = [], seen = new Set();
  for (const p of leads) {
    const r = await env.DB.prepare(`SELECT COALESCE(
        (SELECT mobile FROM users WHERE name = ?1 LIMIT 1),
        (SELECT mobile FROM mobiles WHERE name = ?1 AND (chapter = ?2 OR (?2 = '' AND (SELECT COUNT(*) FROM mobiles WHERE name = ?1) = 1)) LIMIT 1),
        (SELECT json_extract(val, '$.mobile') FROM docs WHERE col = 'regs' AND ?2 != '' AND json_extract(val, '$.name') = ?1 AND json_extract(val, '$.chapter') = ?2 AND length(IFNULL(json_extract(val, '$.mobile'), '')) = 10 LIMIT 1)
      ) AS m`).bind(p.n, p.h).first();
    const m = mobileOf(r && r.m);
    if (m.length !== 10) { if (!miss.includes(p.n)) miss.push(p.n); continue; }
    if (!seen.has(m)) { seen.add(m); ok.push({ m, n: p.n }); }
  }
  return { ok, miss };
}

async function tjQueue(env) {
  const day = tjDay(env);
  if (day < TJ_FIRST || day > TJ_LAST || (!env.WA_ALLDAY && istMin() < TJ_FROM)) return;
  if (await getMeta(env, 'tj_off')) return;
  if (waMeta(env) && !tplNow(env, 'evtx_team_jobs')) return;
  const id = 'tj_' + day, now = Date.now();
  const ins = await env.DB.prepare("INSERT OR IGNORE INTO batches (id, kind, title, text, byname, ts) VALUES (?, 'tj', ?, 'Each team leader gets the team''s pending jobs.', 'Daily team jobs', ?)")
    .bind(id, 'Team jobs to the leaders · ' + dmy(day), now).run();
  if (!ins.meta || !ins.meta.changes) return;
  const st = [env.DB.prepare("UPDATE outbox SET state = 3, info = 'day over' WHERE state = 0 AND batch LIKE 'tj_%' AND batch < ?").bind(id)];
  for (const x of await tjTeams(env)) {
    if (!x.pend.length) continue;
    for (const p of (await tjTo(env, x.leads)).ok) st.push(
      env.DB.prepare('INSERT INTO outbox (batch, mobile, name, reg, ts) VALUES (?, ?, ?, 0, ?)').bind(id, p.m, p.n, now),
      env.DB.prepare("INSERT OR REPLACE INTO outkey (oid, k, ch) VALUES (last_insert_rowid(), ?, '')").bind(x.key));
  }
  st.push(env.DB.prepare('UPDATE batches SET total = (SELECT COUNT(*) FROM outbox WHERE batch = ?1) WHERE id = ?1').bind(id));
  await env.DB.batch(st);
}
async function pickTj(env, now, origin) {
  for (let i = 0; i < 8; i++) {
    const o = await pickOut(env, 'tj', now, 'tj_' + tjDay(env));
    if (!o) return null;
    const k = await env.DB.prepare('SELECT k FROM outkey WHERE oid = ?').bind(o.id).first('k');
    const x = k ? (await tjTeams(env)).find(y => y.key === k) : null;
    if (x && x.pend.length) return { ...o, text: tjText(x, origin, waMeta(env) ? 850 : 2900), team: x };
    await env.DB.prepare('UPDATE outbox SET state = 3, info = ? WHERE id = ?').bind(x ? 'every job is done' : 'team not found', o.id).run();
  }
  return null;
}
const hasBlob = async (env, k) => !!(await env.DB.prepare('SELECT 1 FROM blobs WHERE k = ?').bind(k).first());

const nextOut = (env, kind, now, only) => env.DB.prepare(`SELECT o.id, o.batch, o.mobile, o.name, o.reg, b.kind, b.text, b.img, b.byname FROM batches b CROSS JOIN outbox o
    WHERE b.kind = ?2 AND b.stopped = 0 ${only ? 'AND b.id = ?3' : ''} AND o.batch = b.id AND o.state = 0 AND o.due <= ?1 ORDER BY o.id LIMIT 1`)
  .bind(...(only ? [now, kind, only] : [now, kind])).first();

async function pickOut(env, kind, now, only) {
  const lim = envMs(env, 'WA_PERNUM', WA_PERNUM) * (kind === 'fam' ? 2 : 1), d0 = dayStart();
  for (let i = 0; i < 8; i++) {
    const o = await nextOut(env, kind, now, only);
    if (!o) return null;
    const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM outbox WHERE mobile = ? AND state = 1 AND ts >= ?').bind(o.mobile, d0).first('n');
    const rem = kind === 'cd' && !o.reg && await env.DB.prepare("SELECT 1 FROM outbox x JOIN batches y ON y.id = x.batch WHERE y.kind = 'remind' AND x.mobile = ? AND x.state = 1 AND x.ts >= ?").bind(o.mobile, d0).first();
    if (rem) { await env.DB.prepare("UPDATE outbox SET state = 3, info = 'got the registration reminder today' WHERE id = ?").bind(o.id).run(); continue; }

    if (n < lim || /^(trv|lunchl|alog|bgap|bseat|chrem|chc|slot|pcs|trf|bsd|wx|fp|fpa|fpb|cert|vm|yt|bret|ty|vd|vc)_/.test(String(o.batch || ''))) return o;
    if (kind === 'cd' || kind === 'fam') await env.DB.prepare('UPDATE outbox SET state = 3, info = ? WHERE id = ?').bind('already ' + lim + ' messages today', o.id).run();
    else await env.DB.prepare("UPDATE outbox SET due = ?, info = 'waits for tomorrow: 3 messages today' WHERE id = ?").bind(d0 + DAY_MS + SEND_FROM * 60e3, o.id).run();
  }
  return null;
}
async function pickRemind(env, now) {
  for (let i = 0; i < 12; i++) {
    const o = await pickOut(env, 'remind', now);
    if (!o) return null;
    const m = await env.DB.prepare('SELECT k AS id, ch AS chapter FROM outkey WHERE oid = ?').bind(o.id).first();
    const why = !m ? 'not in the list'
      : (await env.DB.prepare("SELECT 1 FROM docs WHERE col = 'regs' AND (id = ?1 OR json_extract(val, '$.mobile') = ?2)").bind(m.id, o.mobile).first()) ? 'registered'
      : (await env.DB.prepare("SELECT 1 FROM wasent WHERE kind = 'remind' AND k = ?").bind(istDay() + '|' + m.id).first()) ? 'already got it today' : '';
    if (!why) return { ...o, rid: m.id, chapter: m.chapter };
    await env.DB.prepare('UPDATE outbox SET state = 3, info = ? WHERE id = ?').bind(why, o.id).run();
  }
  return null;
}

const FAM_WAIT = 10 * 60e3;
const jainN = r => r.going === false ? 0 : Number.isInteger(r.jn) ? r.jn : (r.jain || r.food === 'jain') ? regPeople(r) : 0;

const fastN = r => r.going === false ? 0 : Number.isInteger(r.fn) ? r.fn : r.food === 'fast' ? regPeople(r) : 0;
const foodOf = r => { const n = regPeople(r), j = jainN(r), f = fastN(r); if (r.food !== 'mix') return r.food === 'fast' ? 'Fasting' : r.jain || r.food === 'jain' ? 'Swaminarayan' : 'Regular';
  return [n - j - f ? `${n - j - f} Regular` : '', j ? `${j} Swaminarayan` : '', f ? `${f} Fasting` : ''].filter(Boolean).join(', '); };
function famOf(r) {
  const n = regPeople(r), kids = (r.kids || []).length;
  return { fam: [`${n} ${n === 1 ? 'person' : 'people'}`, r.spouse ? 'with spouse' : '', kids ? `${kids} ${kids === 1 ? 'child' : 'kids'}` : ''].filter(Boolean).join(' · '), bus: r.bus ? '⟦ORG⟧ Bus' : 'Own car', food: foodOf(r) };
}
const famSig = r => JSON.stringify([regPeople(r), !!r.spouse, (r.kids || []).length, +r.kidsU || 0, +r.kidsO || 0, !!r.bus, foodOf(r)]);
const busCity = r => String(r.city || CITY_OF[r.chapter] || '');
const travelOf = async (env, city) => jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'travel' AND id = ?").bind(city).first('val'));

const famSeats = r => !r || r.going === false ? 0 : 1 + (r.spouse ? 1 : 0) + (+r.kidsU || 0) + (+r.kidsO || 0);

const busLay = b => b && b.lay === 'sofa' ? 'sofa' : 'seat';
const busMax = b => busLay(b) === 'sofa' ? (+b.sofas || 0) : (+b.seats || 0);
const busPer = b => Math.max(1, Math.min(6, +b.per || 2));
const famPpl = r => { const n = famSeats({ ...r, going: true }), K = Array.isArray(r.kids) ? r.kids : [], L = [UP(r.name)]; if (r.spouse) L.push(UP(r.sn || 'SPOUSE'));
  for (let i = 0; L.length < n; i++) L.push(UP((K[i] && K[i].n) || 'CHILD ' + (i + 1))); return L.slice(0, n); };
const seatLabel = (b, sn, n) => { if (!Array.isArray(sn) || sn.length !== n || !sn.some(x => x > 0)) return '';
  const S = sn.filter(x => x > 0); if (busLay(b) === 'seat') return 'SEAT' + (S.length > 1 ? 'S ' : ' ') + S.join(', ');
  const c = {}; S.forEach(x => { c[x] = (c[x] || 0) + 1; }); const k = Object.keys(c).map(Number).sort((a, z) => a - z);
  return k.map(x => 'SOFA ' + x + (k.length > 1 || c[x] !== S.length ? ' (' + c[x] + ')' : '')).join(', '); };
const seatLabelL = (b, sn, n) => { let l = seatLabel(b, sn, n); const c = Array.isArray(sn) ? sn.filter(x => x === -1).length : 0, w = l && Array.isArray(sn) ? sn.filter(x => x === 0).length : 0;
  if (l && c) l += ' + ' + c + (c === 1 ? ' CHILD' : ' CHILDREN') + ' ON LAP'; if (w) l += ' + ' + w + (w === 1 ? ' SEAT' : ' SEATS') + ' TO BE GIVEN'; return l; };

async function busUsed(env, bus, skip) {
  const A = ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'busa'").all()).results || []).map(x => ({ id: x.id, ...jv(x.val) })).filter(a => a.bus === bus && a.id !== skip && Array.isArray(a.sn));
  const U = new Map(); if (!A.length) return U;
  const R = {}; for (let i = 0; i < A.length; i += 50) { const q = A.slice(i, i + 50).map(a => a.id); for (const x of ((await env.DB.prepare(`SELECT id, val FROM docs WHERE col = 'regs' AND id IN (${q.map(() => '?').join(',')})`).bind(...q).all()).results || [])) R[x.id] = jv(x.val); }
  for (const a of A) { const r = R[a.id]; if (!r || r.going === false || !r.bus) continue; a.sn.slice(0, famSeats(r)).forEach(x => { if (x > 0) U.set(x, (U.get(x) || 0) + 1); }); }
  return U;
}

const lapN = sn => Array.isArray(sn) ? sn.filter(x => x === -1).length : 0;
const famBusSeats = (r, sn) => Math.max(1, famSeats(r) - lapN(sn));
async function busFill(env, bus, skip) {
  const A = {}; ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'busa'").all()).results || []).forEach(x => { const a = jv(x.val); if (x.id !== skip && a.bus === bus) A[x.id] = a; });
  const ids = Object.keys(A);
  let n = 0;
  for (let i = 0; i < ids.length; i += 50) { const q = ids.slice(i, i + 50); for (const x of ((await env.DB.prepare(`SELECT id, val FROM docs WHERE col = 'regs' AND id IN (${q.map(() => '?').join(',')})`).bind(...q).all()).results || [])) { const r = jv(x.val); if (r.bus && r.going !== false) n += famBusSeats(r, (A[x.id] || {}).sn); } }
  return n;
}
async function busPlan(env) { const B = {}, A = {}; for (const x of ((await env.DB.prepare("SELECT col, id, val FROM docs WHERE col IN ('buses', 'busa')").all()).results || [])) (x.col === 'buses' ? B : A)[x.id] = jv(x.val); return { B, A }; }
const hm12 = v => { const m = /^(\d{2}):(\d{2})$/.exec(String(v || '')); if (!m) return String(v || ''); const h = +m[1]; return ((h % 12) || 12) + ':' + m[2] + (h >= 12 ? ' PM' : ' AM'); };
function famTrvP(P, T, r, id) {
  const city = busCity(r), a = P.A[id || r.id], b = a && P.B[a.bus], st = b && (b.stops || []).find(x => x.id === a.stop);
  if (b && st && b.city === city) return { city, seat: seatLabelL(b, a.sn, famPpl(r).length), pickup: st.name + (st.addr ? ', ' + st.addr : ''), stop: st.name, addr: st.addr || '', map: st.map || '', time: hm12(st.time), who: b.who || '', phone: b.phone || '', bus: b.label || '', plate: b.plate || '', halts: (b.halts || []).map(x => ({ name: x.name, time: hm12(x.time), min: x.min || 0, addr: x.addr || '', map: x.map || '', note: x.note || '' })), planned: 1 };
  if (Object.values(P.B).some(x => x.city === city)) return { city, pickup: '', time: '', who: '', phone: '', planned: 2 };
  return { city, pickup: String(T.pickup || ''), time: String(T.time || ''), who: String(T.who || ''), phone: String(T.phone || ''), planned: 0 };
}
async function famTravel(env, r, id) { return famTrvP(await busPlan(env), await travelOf(env, busCity(r)), r, id); }
const busLab = t => t.bus ? UP(t.bus + (t.plate ? ' (' + t.plate + ')' : '') + (t.seat ? ' · ' + t.seat : '')) : '';
const busHash = t => { let h = 5381; for (const ch of [t.pickup, t.time, t.who, t.phone, ...[t.bus, t.plate, t.map, t.seat].filter(Boolean)].map(v => String(v || '')).join('|')) h = (h * 33 + ch.charCodeAt(0)) >>> 0; return h.toString(36); };
async function famQueue(env, type, id, mobile, name, due, title) {
  if (waMeta(env) && env.WA_ALL !== '1') return;
  const bid = type + '_' + istDay(), now = Date.now();
  await env.DB.prepare("INSERT OR IGNORE INTO batches (id, kind, title, byname, ts) VALUES (?, 'fam', ?, ?, ?)").bind(bid, title + ' · ' + dmy(istDay()), title, now).run();
  const w = await env.DB.prepare('SELECT o.id FROM outbox o JOIN outkey k ON k.oid = o.id WHERE o.batch = ? AND o.state = 0 AND k.k = ?').bind(bid, id).first('id');
  if (w) { await env.DB.prepare('UPDATE outbox SET due = ?, mobile = ?, name = ? WHERE id = ?').bind(due, mobile, name, w).run(); return; }
  await env.DB.batch([
    env.DB.prepare('INSERT INTO outbox (batch, mobile, name, reg, ts, due) VALUES (?, ?, ?, 0, ?, ?)').bind(bid, mobile, name, now, due),
    env.DB.prepare("INSERT OR REPLACE INTO outkey (oid, k, ch) VALUES (last_insert_rowid(), ?, '')").bind(id),
    env.DB.prepare('UPDATE batches SET total = (SELECT COUNT(*) FROM outbox WHERE batch = ?1) WHERE id = ?1').bind(bid),
    env.DB.prepare("INSERT INTO meta (k, v) VALUES ('wanext', 0) ON CONFLICT(k) DO UPDATE SET v = MIN(v, ?1)").bind(due + 1e3),
  ]);
}

const hmIST = ms => { const d = new Date(+ms + TZH() * 3600e3); let h = d.getUTCHours(); const m = d.getUTCMinutes(), ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + String(m).padStart(2, '0') + ' ' + ap; };

async function evQueue(env, type, title, L) {
  const day = istDay(), bid = type + '_' + day, now = Date.now(); let n = 0, nomob = 0;
  await env.DB.prepare("INSERT OR IGNORE INTO batches (id, kind, title, byname, ts) VALUES (?, 'fam', ?, 'Event day', ?)").bind(bid, title + ' · ' + dmy(day), now).run();
  const have = new Set((((await env.DB.prepare('SELECT k.k AS k FROM outbox o JOIN outkey k ON k.oid = o.id WHERE o.batch = ?').bind(bid).all()).results) || []).map(x => x.k));
  let st = [];
  const flush = async () => { if (st.length) { await env.DB.batch(st); st = []; } };
  for (const x of L) {
    if (have.has(x.k)) continue;
    const m = mobileOf(x.m);
    if (m.length !== 10) { nomob++; continue; }
    have.add(x.k);
    st.push(env.DB.prepare('INSERT INTO outbox (batch, mobile, name, reg, ts, due) VALUES (?, ?, ?, 0, ?, ?)').bind(bid, m, String(x.n || ''), now, now),
      env.DB.prepare('INSERT OR REPLACE INTO outkey (oid, k, ch) VALUES (last_insert_rowid(), ?, ?)').bind(x.k, String(x.ch || '')));
    n++;
    if (st.length >= 80) await flush();
  }
  await flush();
  if (n) await env.DB.batch([env.DB.prepare('UPDATE batches SET total = (SELECT COUNT(*) FROM outbox WHERE batch = ?1) WHERE id = ?1').bind(bid),
    env.DB.prepare("INSERT INTO meta (k, v) VALUES ('wanext', 0) ON CONFLICT(k) DO UPDATE SET v = MIN(v, ?1)").bind(now)]);
  return { n, nomob };
}

async function evKick(env, origin) { for (let i = 0; i < 6; i++) { const x = await waTick(env, origin).catch(() => null); if (!x || x.idle === 'none' || x.idle === 'off' || x.idle === 'hold' || x.idle === 'day limit' || x.idle === 'night') return; await new Promise(r => setTimeout(r, x.idle === 'wait' ? Math.max(500, Math.min(5e3, (x.next || 0) - Date.now())) : 300)); } }

async function busStatus(req, env, me, ctx, origin) {
  const b = (await readJson(req)) || {}, city = String(b.city || ''), st = b.st;
  const chs = Object.keys(CITY_OF).filter(h => CITY_OF[h] === city);
  if (!chs.length || (st !== 'left' && st !== 'near')) return err('invalid_argument', 'Pick the city and what happened.', 400);
  if (!me.cols.includes('board') || !(me.all || chs.some(h => me.scope.includes(h)))) return err('not_allowed', 'Only the bus team of this city can do this.', 403);
  const min = st === 'near' ? Math.round(+b.min) : 0;
  if (st === 'near' && !(min >= 5 && min <= 90)) return err('invalid_argument', 'Minutes: 5 to 90.', 400);
  const cur = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'busst' AND id = ?").bind(city).first('val'));

  if (st === 'left') {
    const on = +(await env.DB.prepare("SELECT COUNT(*) AS n FROM docs WHERE col = 'board' AND json_extract(val, '$.city') = ?").bind(city).first('n')) || 0;
    if (!on) return err('failed_precondition', 'Tick the families on the bus first (Bus page), then tap Bus left: the WhatsApp goes only to the families not ticked.', 409);
  }
  if (cur[st] && new Date(cur[st].at + TZH() * 3600e3).toISOString().slice(0, 10) === istDay()) return err('already', (st === 'left' ? 'Bus left was told at ' : 'Reaching was told at ') + hmIST(cur[st].at) + '.', 409);
  const { results } = await env.DB.prepare("SELECT d.id AS id, d.val AS val, (SELECT 1 FROM docs b WHERE b.col = 'board' AND b.id = d.id) AS onb FROM docs d WHERE d.col = 'regs' AND json_extract(d.val, '$.bus') = 1").all();
  const fam = (results || []).map(x => ({ id: x.id, r: jv(x.val), on: !!x.onb })).filter(x => x.r.going !== false && busCity(x.r) === city);
  const to = fam.filter(x => st === 'left' ? !x.on : x.on), now = Date.now();
  const tname = st === 'left' ? 'evt_busleft' : 'evt_busnear';
  let why = '', q = { n: 0, nomob: 0 };
  if (st === 'near') why = 'Reaching has no WhatsApp message (turned off)';
  else if (!waMeta(env)) why = 'WhatsApp is not set up';
  else if (waSafe(env)) why = 'WhatsApp is in safe mode';
  else if (!tplGo(await tplState(env), tname)) why = 'the WhatsApp message is not approved by Meta yet';

  const rec = { ...cur, [st]: { at: now, by: me.name, min, fam: to.length } };
  await env.DB.batch([env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('busst', ?, ?, ?)").bind(city, JSON.stringify(rec), now), bump(env)]);
  if (!why && to.length) q = await evQueue(env, st === 'left' ? 'bl' : 'bn', st === 'left' ? 'Bus left' : 'Bus reaching', withSp(to.map(x => ({ r: x.r, q: { k: x.id, m: x.r.mobile, n: x.r.name, ch: x.r.chapter } }))));
  rec[st].n = q.n; rec[st].nomob = q.nomob; rec[st].why = why;
  await env.DB.prepare("UPDATE docs SET val = ? WHERE col = 'busst' AND id = ?").bind(JSON.stringify(rec), city).run();
  if (q.n && ctx) ctx.waitUntil(evKick(env, origin));
  return json({ ok: true, fam: to.length, n: q.n, nomob: q.nomob, why });
}

const STAGE_LEAD = 30 * 60e3;
async function runNow(env) {
  const o = {};
  for (const x of ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'run' AND id IN ('list', 'live', 'called')").all()).results || [])) o[x.id] = jv(x.val);
  const lv = o.live || {};
  return { items: Array.isArray((o.list || {}).items) ? o.list.items : [], lv: { cur: String(lv.cur || ''), t0: +lv.t0 || 0, done: lv.done && typeof lv.done === 'object' ? lv.done : {} }, called: o.called || {} };
}

function stageEta(items, lv, now) {
  const out = {}, ci = items.findIndex(x => x.id === lv.cur);
  let t = ci >= 0 && lv.t0 ? Math.max(lv.t0 + (+items[ci].min || 0) * 60e3, now) : 0;
  for (let i = ci >= 0 ? ci + 1 : 0; i < items.length; i++) {
    const y = items[i];
    if (lv.done[y.id] || y.id === lv.cur) continue;
    if (!t) { const at = y.at ? Date.parse(EV_DAY + 'T' + y.at + (":00" + TZS() + "")) : 0; t = Math.max(now, at || now); }
    out[y.id] = t; t += (+y.min || 0) * 60e3;
  }
  return out;
}
const stageWho = (u, t) => { u = String(u || ''); if (u.startsWith('g-')) return UP(String(t || 'YOUR GROUP').replace(/\s+/g, ' ').trim()); const opt = u.startsWith('opt-'); return UP((opt ? u.slice(4) : u) + ' CHAPTER' + (opt ? ' (SECOND PERFORMANCE)' : '') + (t ? ' · ' + String(t).replace(/\s+/g, ' ').trim() : '')); };

async function pgPeople(env, g) {
  const by = new Map(), miss = [];
  for (const k of (Array.isArray(g.mem) ? g.mem : [])) {
    const p = pgKey(k), r = p && await regDoc(env, p.rid);
    if (!r || r.going === false) continue;
    const n = pgName(r, p), m = p.w === 's' ? (mobileOf(r.sm) || mobileOf(r.mobile)) : mobileOf(r.mobile);
    if (!n) continue;
    if (m.length !== 10) { miss.push(UP(n)); continue; }
    const x = by.get(m);
    if (x) { if (!x.all.includes(UP(n))) x.all.push(UP(n)); } else by.set(m, { k, m, ch: r.chapter, all: [UP(n)] });
  }
  return { ok: [...by.values()].map(x => ({ k: x.k, m: x.m, ch: x.ch, n: x.all.join(' & ').slice(0, 120) })), miss };
}
async function stageCall(env, it, by, auto) {
  const u = String(it.u || ''), ch = u.startsWith('opt-') ? u.slice(4) : u;
  if (u.startsWith('g-')) return stageCallG(env, it, by, auto, u);
  const pm = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'perfm' AND id = ?").bind(u).first('val'));
  const names = [...new Set((Array.isArray(pm.names) ? pm.names : []).map(x => String(x || '').replace(/\s+/g, ' ').trim()).filter(Boolean))];
  let why = '', n = 0, miss = [];
  if (!waMeta(env)) why = 'WhatsApp is not set up';
  else if (waSafe(env)) why = 'WhatsApp is in safe mode';
  else if (!tplGo(await tplState(env), 'evt_stage')) why = 'the WhatsApp message is not approved by Meta yet';
  else if (!names.length) why = 'no performers are listed for this performance';
  if (!why) {
    const r = await tjTo(env, names.map(x => ({ n: x, h: ch })));
    miss = r.miss;
    n = (await evQueue(env, 'stg', 'Performers to the stage', r.ok.map(x => ({ k: it.id + '|' + x.n, m: x.m, n: x.n, ch: u })))).n;
  }
  const all = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'run' AND id = 'called'").first('val')), old = all[it.id] || {}, now = Date.now();
  all[it.id] = { at: now, by, auto: auto ? 1 : 0, n: (+old.n || 0) + n, of: names.length, miss: miss.slice(0, 30), why };
  await env.DB.batch([env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('run', 'called', ?, ?)").bind(JSON.stringify(all), now), bump(env)]);
  return { n, of: names.length, miss, why };
}
async function stageCallG(env, it, by, auto, u) {
  const g = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'pgrp' AND id = ?").bind(u).first('val'));
  const P = await pgPeople(env, g);
  let why = '', n = 0;
  if (!waMeta(env)) why = 'WhatsApp is not set up';
  else if (waSafe(env)) why = 'WhatsApp is in safe mode';
  else if (!tplGo(await tplState(env), 'evt_stage')) why = 'the WhatsApp message is not approved yet';
  else if (!P.ok.length) why = 'no performers with a mobile number in this group';
  if (!why) n = (await evQueue(env, 'stg', 'Performers to the stage', P.ok.map(x => ({ k: it.id + '|' + x.k, m: x.m, n: x.n, ch: u })))).n;
  const all = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'run' AND id = 'called'").first('val')), old = all[it.id] || {}, now = Date.now();
  all[it.id] = { at: now, by, auto: auto ? 1 : 0, n: (+old.n || 0) + n, of: P.ok.length + P.miss.length, miss: P.miss.slice(0, 30), why };
  await env.DB.batch([env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('run', 'called', ?, ?)").bind(JSON.stringify(all), now), bump(env)]);
  return { n, of: P.ok.length + P.miss.length, miss: P.miss, why };
}

async function pgWa(req, env, me, ctx, origin) {
  if (!me.cols.includes('pgrp')) return err('not_allowed', 'Only the performance coordinator sends this.', 403);
  const b = (await readJson(req)) || {}, id = String(b.id || '');
  if (!/^g-[a-z0-9]{4,12}$/.test(id)) return err('invalid_argument', 'Pick a group.', 400);
  const g = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'pgrp' AND id = ?").bind(id).first('val'));
  if (!g.name) return err('invalid_argument', 'Save the group first.', 400);
  if (!waMeta(env)) return err('failed_precondition', 'WhatsApp is not set up.', 400);
  if (waSafe(env)) return err('failed_precondition', 'WhatsApp is in safe mode.', 400);
  const P = await pgPeople(env, g);
  if (!P.ok.length) return err('invalid_argument', 'No one in this group has a mobile number.', 400);
  const nth = ((g.wa && +g.wa.n) || 0) + 1;
  const q = await evQueue(env, 'grp', 'Performance groups', P.ok.map(x => ({ k: 'grp|' + id + '|' + nth + '|' + x.k, m: x.m, n: x.n, ch: id })));
  g.wa = { n: nth, at: Date.now(), by: me.name, to: q.n };
  await env.DB.batch([env.DB.prepare("UPDATE docs SET val = ?, ts = ? WHERE col = 'pgrp' AND id = ?").bind(JSON.stringify(g), Date.now(), id), bump(env)]);
  if (q.n && ctx) ctx.waitUntil(evKick(env, origin));
  return json({ ok: true, n: q.n, miss: P.miss, held: !!(await waHeld(env)) });
}
async function pgTpl(env, g, gid, who) {
  const R = await runNow(env), it = g.slot ? R.items.find(x => x.id === g.slot && x.u === gid) : null;
  const when = it && it.at ? (() => { const [h, m] = it.at.split(':').map(Number); return 'ABOUT ' + ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + (h >= 12 ? ' PM' : ' AM') + ', ⟦D:2026-12-26:Ud M⟧'; })() : 'THE TIME WILL BE SHARED SOON';
  const lead = g.lead ? UP(g.lead) + (g.lph ? ' · ' + g.lph.slice(0, 5) + ' ' + g.lph.slice(5) : '') : 'YOUR CHAPTER CONVENER';
  const P = await pgPeople(env, g), names = [...new Set([...P.ok.map(x => x.n), ...P.miss])].filter(n => n !== UP(who));
  const with_ = names.length ? (names.slice(0, 15).join(', ') + (names.length > 15 ? ' AND ' + (names.length - 15) + ' MORE' : '')) : '-';
  return { name: 'evt_group', params: [UP(who), UP(g.name), when, lead, with_] };
}

let BUS_LOCK = Date.parse(EVT("2026-12-24T18:00:00")); DATE_INIT.push(() => { BUS_LOCK = Date.parse(EVT("2026-12-24T18:00:00")); });
const busLockMsg = 'Bus travel was locked at 6 PM on ⟦D:2026-12-24:d M⟧. For a bus change please call your city bus coordinator.';

const busTouch = (o, n) => n.going !== false && (!!o.bus !== !!n.bus || (!!n.bus && (o.going === false || famSeats(o) !== famSeats(n))));
async function trfMsg(env, k0, origin) {
  const r = await regDoc(env, k0);
  if (!r || r.going === false) return { skip: 'not coming' };
  const site = String(TPL_SITE || origin).replace(/\/+$/, ''), link = String(await privLink(env, k0, site)).replace('/?k=', '/k/'), n = famSeats(r);
  const text = ['🚌 ⟦EV_U⟧ · મુસાફરી પ્લાન માટે અંતિમ યાદ', `પ્રિય ${UP(r.name)} પરિવાર,`,
    `હાલનો પ્લાન: ${r.bus ? '🚌 ⟦ORG⟧ બસ' : '🚗 પોતાની કાર'} · ${n} ${n === 1 ? 'વ્યક્તિ' : 'વ્યક્તિઓ'}`,
    '⏰ કૃપા કરી આજે, ⟦D:2026-12-24:V d G⟧, સાંજે 6:00 વાગ્યા સુધીમાં તમારો મુસાફરી પ્લાન નક્કી કરી લેશો',
    '🔒 સાંજે 6 વાગ્યા પછી બસ મુસાફરીમાં કોઈ ફેરફાર થઈ શકશે નહીં (બસમાં આવવું કે નહીં, અને બસમાં આવનાર વ્યક્તિઓની સંખ્યા), કારણ કે બસ અને સીટની ફાળવણી ફાઇનલ થશે',
    '✅ પ્લાન બરાબર છે? કંઈ કરવાનું નથી.', '✏️ ફેરફાર કરવો છે? તમારી લિંક ખોલી "Change our plan" દબાવો: ' + link,
    '🗓️ ⟦D:2026-12-26:V, d G⟧ · ⟦VENUE_L⟧, ⟦CITY_L⟧ · 🙏'].join(' · ').slice(0, 890);
  return { type: 'trf', tpl: { name: 'evt_trf', params: [text], who: UP(r.name) }, text };
}

async function busLockAll(env) { return jv(await getMeta(env, 'buslock')); }
const busCanCity = (me, city) => { const c = CITIES.find(([n]) => n === city); return !!c && me.cols.includes('busa') && (me.all || c[1].every(h => me.scope.includes(h))); };
async function busFams(env, P, busId) {
  const out = [];
  for (const [rid, a] of Object.entries(P.A)) {
    if (a.bus !== busId) continue;
    const r = await regDoc(env, rid); if (!r || r.going === false || !r.bus) continue;
    const t = await famTravel(env, r, rid);

    out.push({ rid, r, t, seat: Array.isArray(a.sn) && a.sn.length === famPpl(r).length && a.sn.some(x => x > 0) && a.sn.every(x => x !== 0), h: busHash(t) });
  }
  return out;
}
async function busLockGet(env, me, url) {
  const city = String(url.searchParams.get('city') || '');
  if (!busCanCity(me, city)) return err('not_allowed', 'Only this city\'s bus coordinators see this.', 403);
  const P = await busPlan(env), all = await busLockAll(env), o = {};
  for (const [id, b] of Object.entries(P.B)) {
    if (b.city !== city) continue;
    const s = all[id] || {}, F = await busFams(env, P, id), sent = s.sent || {};
    o[id] = { locked: !!s.at, at: s.at || 0, by: s.by || '', last: s.last || 0, fams: F.length, noseat: F.filter(f => !f.seat).length,
      todo: F.filter(f => f.seat && sent[f.rid] !== f.h).length, done: F.filter(f => f.seat && sent[f.rid] === f.h).length,
      notime: (b.stops || []).some(x => !x.time), nomap: (b.stops || []).some(x => !x.map), noseats: !(+b.seats > 0) };
  }
  return json({ ok: true, buses: o });
}
async function busLockPost(req, env, me, ctx, origin) {
  const b = (await readJson(req)) || {}, P = await busPlan(env), bus = P.B[String(b.bus || '')];
  if (!bus) return err('invalid_argument', 'Pick a bus.', 400);
  if (!busCanCity(me, bus.city)) return err('not_allowed', 'Only this city\'s bus coordinators lock and send.', 403);
  const all = await busLockAll(env), id = String(b.bus), s = all[id] || {};
  if (b.act === 'lock') { all[id] = { ...s, at: Date.now(), by: me.name }; await setMeta(env, 'buslock', JSON.stringify(all)); return json({ ok: true }); }
  if (b.act === 'unlock') { all[id] = { ...s, at: 0, by: me.name }; await setMeta(env, 'buslock', JSON.stringify(all)); return json({ ok: true }); }
  if (b.act !== 'send') return err('invalid_argument', 'Unknown action.', 400);
  if (!s.at) return err('failed_precondition', 'Lock the bus allocation first.', 400);
  if (!waMeta(env)) return err('failed_precondition', 'WhatsApp is not set up.', 400);
  if (waSafe(env)) return err('failed_precondition', 'WhatsApp is in safe mode.', 400);
  if (!(bus.stops || []).length) return err('failed_precondition', 'Add the boarding point first (Edit bus).', 400);
  const F = await busFams(env, P, id), sent = { ...(s.sent || {}) }, L = [];
  for (const f of F) {
    if (!f.seat || f.t.planned === 2 || !f.t.pickup) continue;
    if (!b.all && sent[f.rid] === f.h) continue;
    L.push({ k: 'bd|' + id + '|' + f.rid + '|' + f.h, m: f.r.mobile, n: f.r.name, ch: f.r.chapter, rid: f.rid, h: f.h });
  }
  if (!L.length) return err('invalid_argument', F.some(f => !f.seat) ? 'Nobody to send: pick the seats first, or every family already has these details.' : 'Every family on this bus already has these exact details.', 400);
  const q = await evQueue(env, 'bsd', 'Bus details · ' + bus.label, L);
  for (const x of L) if (mobileOf(x.m).length === 10) sent[x.rid] = x.h;
  all[id] = { ...s, sent, last: Date.now(), lby: me.name };
  await setMeta(env, 'buslock', JSON.stringify(all));
  if (q.n && ctx) ctx.waitUntil(evKick(env, origin));
  return json({ ok: true, n: q.n, nomob: q.nomob, noseat: F.filter(f => !f.seat).length, held: !!(await waHeld(env)) });
}
async function bsdMsg(env, k0, origin) {
  const [, bid, rid, h] = String(k0 || '').split('|');
  const r = await regDoc(env, rid);
  if (!r || r.going === false || !r.bus) return { skip: 'not on the bus now' };
  const a = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'busa' AND id = ?").bind(rid).first('val'));
  if (a.bus !== bid) return { skip: 'moved to another bus' };
  const t = await famTravel(env, r, rid);
  if (busHash(t) !== h) return { skip: 'the details changed again: send once more' };
  const site = String(TPL_SITE || origin).replace(/\/+$/, ''), link = String(await privLink(env, rid, site)).replace('/?k=', '/k/');
  const text = [UP(r.name) + ' & FAMILY', '🚌 ⟦EV_U⟧ · YOUR BUS DETAILS ✅',
    '🚌 BUS NUMBER: ' + (t.plate ? UP(t.plate) + ' (' + UP(t.bus) + ')' : UP(t.bus)),
    '💺 ' + (/^SOFA/i.test(t.seat || '') ? 'SOFA NO: ' + String(t.seat).replace(/^SOFAS? /i, '').replace(/SOFA /g, '') : 'SEAT NO: ' + String(t.seat || '').replace(/^SEATS? /i, '')),
    '📍 BOARDING LOCATION: ' + UP(t.pickup), t.map ? '🗺️ MAP: ' + t.map : '',
    t.time ? '⏰ BUS TIME: ' + t.time + ' · please reach 10 minutes early' : '⏰ BUS TIME: your bus coordinator will confirm it', '👤 BUS COORDINATOR: ' + UP(t.who || '-') + (t.phone ? ' · 📱 ' + t.phone : ''),
    '🗓️ ⟦D:2026-12-26:UW d M⟧ · ⟦EVS_U⟧ AT ⟦VENUE_U⟧, ⟦CITY_U⟧', 'YOUR PAGE: ' + link,
    '🙏 કૃપા કરી બસના સમયથી 10 મિનિટ પહેલાં બોર્ડિંગ પોઇન્ટ પર પહોંચી જશો'].filter(Boolean).join(' · ').slice(0, 890);
  return { type: 'bsd', tpl: { name: 'evt_bsd', params: [text], who: UP(r.name) }, text };
}

async function tyMsg(env, k0) {
  const [, a, b] = String(k0 || '').split('|');
  let nm, text;
  if (a === 'u') {
    const u = await env.DB.prepare('SELECT name FROM users WHERE id = ?').bind(b).first();
    if (!u) return { skip: 'login removed' };
    nm = UP(u.name);
    text = [nm, '🙏 હૃદયપૂર્વક આભાર · ⟦ORG⟧ ⟦EV_U⟧',
      'આપની મહેનત, સમય અને સમર્પણથી ⟦EV_U⟧ એક ભવ્ય અને યાદગાર ઉત્સવ બન્યો',
      'દરેક તૈયારી, દરેક વ્યવસ્થા અને દરેક સ્મિત પાછળ આપનો મોટો ફાળો છે',
      '🌟 સમગ્ર ⟦ORG⟧ ⟦ZONE⟧ પરિવાર વતી આપનો દિલથી આભાર',
      '💛 ⟦SIGN1⟧ · ⟦SIGN1T⟧'].join(' · ');
  } else {
    const r = await regDoc(env, a);
    if (!r) return { skip: 'registration removed' };
    nm = b === 's' ? UP(r.sn || r.name) : UP(r.name) + ' & FAMILY';
    text = [nm, '🙏 હૃદયપૂર્વક આભાર · ⟦ORG⟧ ⟦EV_U⟧',
      'આપ અને આપના પરિવારની હાજરી, ઉત્સાહ અને પ્રેમથી ⟦EV_U⟧ એક યાદગાર ઉત્સવ બન્યો',
      'આપના સાથ અને સહકાર બદલ ખૂબ ખૂબ આભાર',
      '🌟 આ ભવ્ય ⟦EVS_U⟧ માટે તમામ કોઓર્ડિનેટર્સ અને ટીમનો પણ દિલથી આભાર',
      'ફરી મળીશું... 💛 ⟦SIGN1⟧ · ⟦SIGN1T⟧'].join(' · ');
  }
  return { type: 'wx', tpl: { name: 'evt_wx', params: [text], who: nm }, text };
}

async function vidTokOk(req, env) {
  const t = req.headers.get('x-vid-token') || '';
  if (t.length < 32) return false;
  const c = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'cfg' AND id = 'vidtok'").first('val'));
  return !!c.h && Date.now() < (+c.exp || 0) && same(await sha(t), c.h);
}
async function vidPlan(req, env) {
  if (!(await vidTokOk(req, env))) return err('not_allowed', 'Not allowed.', 403);
  const { results } = await env.DB.prepare(`WITH perf AS (SELECT DISTINCT CASE WHEN instr(j.value, '~') > 0 THEN substr(j.value, 1, instr(j.value, '~') - 1) ELSE j.value END AS rid,
      json_extract(g.val, '$.ch') AS ch FROM docs g, json_each(json_extract(g.val, '$.mem')) j WHERE g.col = 'pgrp'),
    ph AS (SELECT json_extract(val, '$.rid') AS rid, group_concat(id) AS ids FROM (SELECT * FROM docs WHERE col = 'wall' AND json_extract(val, '$.kind') = 'fam'
      AND IFNULL(json_extract(val, '$.st'), '') != 'hide' ORDER BY ts) GROUP BY 1)
    SELECT c.id AS rid, json_extract(r.val, '$.name') AS nm, json_extract(r.val, '$.chapter') AS ch, ph.ids AS ids,
      (SELECT group_concat(DISTINCT ch) FROM perf WHERE perf.rid = c.id) AS pch, (SELECT json_extract(v.val, '$.k') FROM docs v WHERE v.col = 'vid' AND v.id = c.id) AS done
    FROM docs c JOIN docs r ON r.col = 'regs' AND r.id = c.id LEFT JOIN ph ON ph.rid = c.id
    WHERE c.col = 'chk' AND json_extract(c.val, '$.a') IS NOT NULL AND (ph.ids IS NOT NULL OR c.id IN (SELECT rid FROM perf)) ORDER BY c.id`).all();
  return json({ ok: true, fams: (results || []).map(x => ({ rid: x.rid, nm: UP(x.nm), ch: x.ch, ids: x.ids ? String(x.ids).split(',') : [], pch: x.pch ? String(x.pch).split(',') : [], done: !!x.done })) });
}
async function vidChPlan(req, env) {
  if (!(await vidTokOk(req, env))) return err('not_allowed', 'Not allowed.', 403);
  const { results } = await env.DB.prepare(`SELECT json_extract(r.val, '$.chapter') AS ch, w.rid AS rid, group_concat(w.id) AS ids FROM (SELECT id, json_extract(val, '$.rid') AS rid, ts FROM docs
    WHERE col = 'wall' AND json_extract(val, '$.kind') = 'fam' AND IFNULL(json_extract(val, '$.st'), '') != 'hide' ORDER BY ts) w JOIN docs r ON r.col = 'regs' AND r.id = w.rid GROUP BY 1, 2 ORDER BY 1, 2`).all();
  const o = {};
  for (const x of results || []) (o[x.ch] = o[x.ch] || []).push(String(x.ids).split(','));
  return json({ ok: true, ch: o });
}
async function vidUp(req, env, rid) {
  if (!(await vidTokOk(req, env))) return err('not_allowed', 'Not allowed.', 403);
  if (!env.VIDS) return err('not_ready', 'The R2 binding VIDS is not set on the site yet.', 409);
  if (!(await env.DB.prepare("SELECT 1 FROM docs WHERE col = 'regs' AND id = ?").bind(rid).first())) return err('not_found', 'No such registration.', 404);
  const b = await req.arrayBuffer();
  if (b.byteLength < 10000 || b.byteLength > 25 * 1024 * 1024) return err('invalid_argument', 'The video must be an MP4 up to 25 MB.', 400);
  const old = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'vid' AND id = ?").bind(rid).first('val'));
  const k = old.k || newKey(12);
  await env.VIDS.put('v/' + k + '.mp4', b, { httpMetadata: { contentType: 'video/mp4' } });
  await env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('vid', ?1, ?2, ?3) ON CONFLICT(col, id) DO UPDATE SET val = ?2, ts = ?3")
    .bind(rid, JSON.stringify({ k, size: b.byteLength, at: Date.now() }), Date.now()).run();
  return json({ ok: true, k });
}
async function vidByKey(env, k) {
  const x = await env.DB.prepare("SELECT d.id AS id, r.val AS rv FROM docs d JOIN docs r ON r.col = 'regs' AND r.id = d.id WHERE d.col = 'vid' AND json_extract(d.val, '$.k') = ?").bind(k).first();
  return x ? { rid: x.id, r: jv(x.rv) } : null;
}
async function vidGet(req, env, k, url) {
  if (!env.VIDS) return new Response('Not found', { status: 404 });
  const hd = await env.DB.prepare("SELECT col, id FROM docs WHERE col IN ('vid', 'chvid') AND json_extract(val, '$.k') = ?").bind(k).first();
  if (!hd) return new Response('Not found', { status: 404 });
  const rg = req.headers.get('range');
  const o = await env.VIDS.get('v/' + k + '.mp4', rg ? { range: req.headers } : {});
  if (!o) return new Response('Not found', { status: 404 });
  const h = new Headers({ 'content-type': 'video/mp4', 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=86400', etag: o.httpEtag });
  if (url.searchParams.get('dl')) {
    const v = hd.col === 'chvid' ? { r: { name: hd.id + ' chapter' } } : await vidByKey(env, k);
    h.set('content-disposition', 'attachment; filename="⟦FILE⟧-' + String((v && v.r.name) || 'family').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.mp4"');
  }
  if (rg && o.range) {
    const off = o.range.offset != null ? o.range.offset : o.size - o.range.suffix, len = o.range.length != null ? o.range.length : o.size - off;
    h.set('content-range', 'bytes ' + off + '-' + (off + len - 1) + '/' + o.size); h.set('content-length', String(len));
    return new Response(req.method === 'HEAD' ? null : o.body, { status: 206, headers: h });
  }
  h.set('content-length', String(o.size));
  return new Response(req.method === 'HEAD' ? null : o.body, { headers: h });
}
const escH = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function vidPage(env, k) {
  const v = await vidByKey(env, k);
  if (!v) return new Response('This video link is not valid.', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  const nm = escH(UP(v.r.name)), src = '/api/vid/' + k + '.mp4';
  const h = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>⟦EV⟧ · ${nm} & family</title><meta property="og:title" content="Your ⟦EV⟧ memories 🎉"><meta property="og:description" content="${nm} & family · ⟦ORG⟧ ⟦ZONE⟧">
<style>body{margin:0;font-family:Montserrat,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:radial-gradient(120% 70% at 50% 0,#6C1020,#12020A 70%);color:#FFD9A6;min-height:100vh}
main{max-width:480px;margin:0 auto;padding:18px 16px 36px;text-align:center}.lk{width:220px;max-width:70%;display:block;margin:6px auto 10px}.k{letter-spacing:.16em;font-size:12px;color:#ECC73F;text-transform:uppercase;margin:6px 0 0}
h1{color:#fff;font-size:24px;margin:6px 0 4px}.mut{font-size:14px;margin:0 0 14px;opacity:.9}video{display:block;margin:0 auto;max-width:100%;max-height:64vh;border-radius:16px;border:2px solid #ECC73F;background:#000;box-shadow:0 18px 40px rgba(0,0,0,.5)}
.b{display:flex;gap:10px;margin-top:16px}.b a,.b button{flex:1;padding:14px 10px;border-radius:999px;font:700 15px inherit;border:0;text-decoration:none;cursor:pointer}
.g{background:linear-gradient(135deg,#FFE58A,#ECC73F 45%,#C9962B);color:#12020A}.o{background:transparent;color:#FFD9A6;border:1.5px solid #ECC73F!important}.f{font-size:12px;opacity:.75;margin-top:22px}</style></head><body><main>
<img class="lk" src="/b/lockup.png" alt="⟦ORG⟧ ⟦EV⟧"><p class="k">Your ⟦EV⟧ memories</p><h1>${nm} & FAMILY</h1><p class="mut">⟦D:2026-12-26:d M Y⟧ · ⟦VENUE⟧, ⟦CITY⟧</p>
<video src="${src}" controls playsinline preload="metadata"></video>
<div class="b"><a class="g" href="${src}?dl=1">Download</a><button class="o" id="sh" type="button">Share</button></div>
<p class="f">This link is only for your family. Thank you for making ⟦EV⟧ so memorable · ⟦ORG⟧ ⟦ZONE⟧</p></main>
<script>document.getElementById('sh').onclick=async()=>{try{const r=await fetchT('${src}'),b=await r.blob(),f=new File([b],'⟦EV⟧.mp4',{type:'video/mp4'});
if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:'⟦EV⟧'});else location.href='${src}?dl=1';}catch(e){}};</script></body></html>`;
  return new Response(h, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, max-age=300', 'x-robots-tag': 'noindex' } });
}

const VCH = [];
async function vidChUp(req, env, ch) {
  if (!(await vidTokOk(req, env))) return err('not_allowed', 'Not allowed.', 403);
  if (!env.VIDS) return err('not_ready', 'The R2 binding VIDS is not set on the site yet.', 409);
  if (!VCH.includes(ch)) return err('not_found', 'No such chapter.', 404);
  const b = await req.arrayBuffer();
  if (b.byteLength < 10000 || b.byteLength > 60 * 1024 * 1024) return err('invalid_argument', 'The video must be an MP4 up to 60 MB.', 400);
  const old = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'chvid' AND id = ?").bind(ch).first('val'));
  const k = old.k || newKey(12);
  await env.VIDS.put('v/' + k + '.mp4', b, { httpMetadata: { contentType: 'video/mp4' } });
  await env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('chvid', ?1, ?2, ?3) ON CONFLICT(col, id) DO UPDATE SET val = ?2, ts = ?3")
    .bind(ch, JSON.stringify({ k, size: b.byteLength, at: Date.now() }), Date.now()).run();
  return json({ ok: true, k });
}
async function chStats(env, ch) {
  const a = await env.DB.prepare(`SELECT COUNT(*) AS reg, SUM(IFNULL(json_extract(r.val, '$.going'), 1) != 0) AS coming, SUM(c.id IS NOT NULL) AS came,
      SUM(IFNULL(json_extract(c.val, '$.a'), 0) + IFNULL(json_extract(c.val, '$.ku'), 0) + IFNULL(json_extract(c.val, '$.ko'), 0)) AS ppl
    FROM docs r LEFT JOIN docs c ON c.col = 'chk' AND c.id = r.id WHERE r.col = 'regs' AND json_extract(r.val, '$.chapter') = ?`).bind(ch).first();
  const b = await env.DB.prepare("SELECT COUNT(*) AS f, IFNULL(SUM(json_extract(val, '$.n')), 0) AS p FROM docs WHERE col = 'board' AND json_extract(val, '$.ch') = ?").bind(ch).first();
  const s = await env.DB.prepare(`SELECT COUNT(DISTINCT g.id) AS perfs, COUNT(DISTINCT j.value) AS ppl,
      COUNT(DISTINCT CASE WHEN instr(j.value, '~') > 0 THEN substr(j.value, 1, instr(j.value, '~') - 1) ELSE j.value END) AS fams
    FROM docs g, json_each(json_extract(g.val, '$.mem')) j WHERE g.col = 'pgrp' AND json_extract(g.val, '$.ch') = ?`).bind(ch).first();
  const w = await env.DB.prepare(`SELECT SUM(json_extract(w.val, '$.kind') = 'fam') AS fam, COUNT(DISTINCT CASE WHEN json_extract(w.val, '$.kind') = 'fam' THEN json_extract(w.val, '$.rid') END) AS ff
    FROM docs w JOIN docs r ON r.col = 'regs' AND r.id = json_extract(w.val, '$.rid') WHERE w.col = 'wall' AND IFNULL(json_extract(w.val, '$.st'), '') != 'hide' AND json_extract(r.val, '$.chapter') = ?`).bind(ch).first();
  const t = await env.DB.prepare("SELECT COUNT(*) AS n FROM docs WHERE col = 'wall' AND json_extract(val, '$.kind') = 'bts' AND IFNULL(json_extract(val, '$.st'), '') != 'hide' AND json_extract(val, '$.ch') = ?").bind(ch).first();
  return { reg: a.reg || 0, coming: a.coming || 0, came: a.came || 0, ppl: a.ppl || 0, busF: b.f || 0, busP: b.p || 0, perfs: s.perfs || 0, stageP: s.ppl || 0, stageF: s.fams || 0,
    famPh: w.fam || 0, famPhF: w.ff || 0, bts: t.n || 0 };
}
async function chPage(env, k) {
  const x = await env.DB.prepare("SELECT id FROM docs WHERE col = 'chvid' AND json_extract(val, '$.k') = ?").bind(k).first();
  if (!x) return new Response('This video link is not valid.', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  const ch = x.id, s = await chStats(env, ch), src = '/api/vid/' + k + '.mp4', pc = s.coming ? Math.round(s.came / s.coming * 100) : 0;
  const F = [[s.came, 'families came', s.came + ' of ' + s.coming + ' confirmed · ' + pc + '%'], [s.ppl, 'people came', 'members, spouses and children'],
    [s.stageP, 'people on stage', 'from ' + s.stageF + ' families · ' + s.perfs + (s.perfs > 1 ? ' performances' : ' performance')],
    [s.famPh, 'family photos shared', 'by ' + s.famPhF + ' families on the photo wall'], [s.bts, 'behind-the-scenes photos', 'rehearsals and preparation']];
  if (s.busF) F.push([s.busF, 'families by ⟦ORG⟧ bus', s.busP + ' people']);
  F.push([s.reg, 'families registered', s.coming + ' confirmed they were coming']);
  const cards = F.map(([n, t, d]) => `<div class="c"><b>${n}</b><span>${escH(t)}</span><i>${escH(d)}</i></div>`).join('');
  const h = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>⟦EV⟧ · ${ch} chapter</title><meta property="og:title" content="${ch} chapter · ⟦EV⟧ 🎉"><meta property="og:description" content="Chapter celebration video and report · ⟦ORG⟧ ⟦ZONE⟧">
<style>body{margin:0;font-family:Montserrat,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:radial-gradient(120% 60% at 50% 0,#6C1020,#12020A 70%) #12020A;color:#FFD9A6;min-height:100vh}
main{max-width:520px;margin:0 auto;padding:18px 16px 36px;text-align:center}.lk{width:220px;max-width:70%;display:block;margin:6px auto 10px}.k{letter-spacing:.16em;font-size:12px;color:#ECC73F;text-transform:uppercase;margin:6px 0 0}
h1{color:#fff;font-size:28px;margin:6px 0 4px}h2{color:#fff;font-size:20px;margin:30px 0 4px}.mut{font-size:14px;margin:0 0 14px;opacity:.9}
video{display:block;margin:0 auto;max-width:100%;max-height:64vh;border-radius:16px;border:2px solid #ECC73F;background:#000;box-shadow:0 18px 40px rgba(0,0,0,.5)}
.b{display:flex;gap:10px;margin-top:16px}.b a,.b button{flex:1;padding:14px 10px;border-radius:999px;font:700 15px inherit;border:0;text-decoration:none;cursor:pointer}
.g{background:linear-gradient(135deg,#FFE58A,#ECC73F 45%,#C9962B);color:#12020A}.o{background:transparent;color:#FFD9A6;border:1.5px solid #ECC73F!important}
.gr{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px;text-align:left}.c{background:rgba(74,9,21,.75);border:1px solid rgba(236,199,63,.35);border-radius:14px;padding:12px}
.c b{display:block;font-size:30px;line-height:1.05;color:#ECC73F}.c span{display:block;color:#fff;font-weight:700;font-size:13.5px;margin-top:4px}.c i{display:block;font-style:normal;font-size:12px;opacity:.85;margin-top:3px}
.f{font-size:12px;opacity:.75;margin-top:22px}</style></head><body><main>
<img class="lk" src="/b/lockup.png" alt="⟦ORG⟧ ⟦EV⟧"><p class="k">Chapter celebration</p><h1>${ch} CHAPTER</h1><p class="mut">⟦EV⟧ · ⟦D:2026-12-26:d M Y⟧ · ⟦VENUE⟧, ⟦CITY⟧</p>
<video src="${src}" controls playsinline preload="metadata"></video>
<div class="b"><a class="g" href="${src}?dl=1">Download</a><button class="o" id="sh" type="button">Share</button></div>
<h2>${ch} at ⟦EV⟧</h2><p class="mut" style="margin:0">A short report for the chapter, from the event app</p><div class="gr">${cards}</div>
<p class="f">Please share the video with your chapter. Figures as recorded in the event app on ⟦D:2026-12-27:d M Y⟧ · ⟦ORG⟧ ⟦ZONE⟧</p></main>
<script>document.getElementById('sh').onclick=async()=>{try{const r=await fetchT('${src}'),b=await r.blob(),f=new File([b],'⟦FILE⟧-${ch}.mp4',{type:'video/mp4'});
if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:'⟦EV⟧ · ${ch}'});else location.href='${src}?dl=1';}catch(e){}};</script></body></html>`;
  return new Response(h, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, max-age=300', 'x-robots-tag': 'noindex' } });
}

async function vcMsg(env, k0, origin) {
  const uid = String(k0 || '').split('|')[1];
  const u = await env.DB.prepare('SELECT name, chapter FROM users WHERE id = ?').bind(uid).first();
  if (!u) return { skip: 'login removed' };
  const v = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'chvid' AND id = ?").bind(u.chapter).first('val'));
  if (!v.k) return { skip: 'no chapter video yet' };
  const nm = UP(u.name);
  const text = [nm + ' · ' + u.chapter + ' ચેપ્ટર પ્રમુખશ્રી', '🎉 ⟦EV_U⟧ માં ' + u.chapter + ' ચેપ્ટરનો સેલિબ્રેશન વિડિયો અને ચેપ્ટરનો ટૂંકો રિપોર્ટ તૈયાર છે',
    'અહીં જુઓ 👉 ' + (TPL_SITE || origin) + '/c/' + v.k, 'કૃપા કરી આ વિડિયો આપના ચેપ્ટરના ગ્રુપમાં શેર કરો 💛', '⟦ORG⟧ ⟦ZONE_U⟧'].join(' · ');
  return { type: 'wx', tpl: { name: 'evt_wx', params: [text], who: nm }, text };
}

async function vdMsg(env, k0, origin) {
  const [, rid, w] = String(k0 || '').split('|');
  const r = await regDoc(env, rid);
  if (!r) return { skip: 'registration removed' };
  const v = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'vid' AND id = ?").bind(rid).first('val'));
  if (!v.k) return { skip: 'no video yet' };
  const nm = w === 's' ? UP(r.sn || r.name) : UP(r.name) + ' & FAMILY';
  const text = [nm, '🎉 આપની ⟦EV_U⟧ ની યાદગાર પળો', 'આપના પરિવાર માટે ખાસ બનાવેલો સેલિબ્રેશન વિડિયો તૈયાર છે',
    'અહીં જુઓ અને ડાઉનલોડ કરો 👉 ' + (TPL_SITE || origin) + '/m/' + v.k, 'પરિવાર અને મિત્રો સાથે જરૂર શેર કરો 💛', '⟦ORG⟧ ⟦ZONE_U⟧'].join(' · ');
  return { type: 'wx', tpl: { name: 'evt_wx', params: [text], who: nm }, text };
}

async function bretMsg(env, k0, origin) {
  const [, rid, w] = String(k0 || '').split('|');
  const r = await regDoc(env, rid);
  if (!r || r.going === false || !r.bus) return { skip: 'not on the bus now' };
  const t = await famTravel(env, r, rid);
  const nm = w === 's' ? UP(r.sn || r.name) : UP(r.name) + ' & FAMILY';
  const text = [nm, '🚌 બસ · પરત પ્રવાસ',
    '⏰ બસ ઉપડવાના સમય પહેલાં બસ પાસે ભેગા થઈ જશો',
    '🅿️ બસ પાર્કિંગમાં ઉભી છે',
    t.bus ? '🚌 બસ: ' + (t.plate ? UP(t.plate) + ' (' + UP(t.bus) + ')' : UP(t.bus)) + (t.seat ? ' · 💺 ' + String(t.seat) : '') : '',
    t.who ? '👤 બસ કોઓર્ડિનેટર: ' + UP(t.who) + (t.phone ? ' · 📱 ' + t.phone : '') : '',
    '🙏 કૃપા કરી સમયસર પહોંચી જશો · આભાર · ⟦ORG⟧ ⟦EV_U⟧'].filter(Boolean).join(' · ').slice(0, 890);
  return { type: 'wx', tpl: { name: 'evt_wx', params: [text], who: nm }, text };
}

const WX_TTL = 30 * 60e3;
const wxUrl = () => `https://api.open-meteo.com/v1/forecast?latitude=${CFG.lat}&longitude=${CFG.lon}&current=temperature_2m,apparent_temperature,wind_speed_10m&hourly=temperature_2m,apparent_temperature,wind_speed_10m,precipitation_probability&timezone=Asia%2FKolkata&forecast_days=7`;
async function wxData(env, fresh) {
  let c = {}; try { c = JSON.parse((await getMeta(env, 'wx')) || '{}') || {}; } catch { }
  if (!fresh && c.at && Date.now() - c.at < WX_TTL) return c;
  try {
    const r = await fetchT(env.WX_URL || wxUrl(), { headers: { accept: 'application/json' } });
    if (!r.ok) throw new Error('weather ' + r.status);
    const j = await r.json(), hr = j.hourly || {}, T = hr.time || [], day = [];
    T.forEach((t, i) => { if (String(t).startsWith(EVENT_DAY + 'T')) { const h = +String(t).slice(11, 13); if (h >= 14 && h <= 23) day.push({ h, t: Math.round(hr.temperature_2m[i]), f: Math.round(hr.apparent_temperature[i]), w: Math.round(hr.wind_speed_10m[i] || 0), r: Math.round((hr.precipitation_probability || [])[i] || 0) }); } });
    const cu = j.current || {};
    c = { at: Date.now(), now: cu.temperature_2m != null ? { t: Math.round(cu.temperature_2m), f: Math.round(cu.apparent_temperature), w: Math.round(cu.wind_speed_10m || 0) } : null, day };
    await setMeta(env, 'wx', JSON.stringify(c));
  } catch (e) { c.err = String((e && e.message) || e).slice(0, 80); }
  return c;
}
const wxAt = (c, h) => (c.day || []).find(x => x.h === h);
function wxSum(c) {
  const D = c.day || []; if (!D.length) return null;
  const late = D.filter(x => x.h >= 19), lo = late.reduce((m, x) => (m && m.t <= x.t ? m : x), null), lf = Math.min(...late.map(x => x.f));
  return { aft: wxAt(c, 15), eve: wxAt(c, 18), lo, lf: Number.isFinite(lf) ? lf : null };
}
async function wxGet(env) {
  const c = await wxData(env);
  return json({ ok: true, at: c.at || 0, place: '⟦VENUE⟧, ⟦CITY⟧', day: EVENT_DAY, now: c.now || null, hours: c.day || [], sum: wxSum(c), src: 'Open-Meteo' }, 200, { 'cache-control': 'public, max-age=300' });
}
let WX_SENDS = [{ tag: 'd1', at: EVT("2026-12-24T15:00:00"), to: EVT("2026-12-24T20:45:00") }, { tag: 'd2', at: EVT("2026-12-25T09:30:00"), to: EVT("2026-12-25T20:45:00") }, { tag: 'd3', at: EVT("2026-12-26T06:00:00"), to: EVT("2026-12-26T11:00:00") }]; DATE_INIT.push(() => { WX_SENDS = [{ tag: 'd1', at: EVT("2026-12-24T15:00:00"), to: EVT("2026-12-24T20:45:00") }, { tag: 'd2', at: EVT("2026-12-25T09:30:00"), to: EVT("2026-12-25T20:45:00") }, { tag: 'd3', at: EVT("2026-12-26T06:00:00"), to: EVT("2026-12-26T11:00:00") }]; });

const QRLIB = (() => { /*__QRLIB__*/ return typeof qrcode === 'function' ? qrcode : null; })();
let FP_SENDS = [{ type: 'fp', at: EVT("2026-12-26T11:00:00"), to: EVT("2026-12-26T14:00:00"), title: 'Family pass' },
  { type: 'fpa', at: EVT("2026-12-26T12:15:00"), to: EVT("2026-12-26T14:00:00"), title: 'Family pass, resend 1' },
  { type: 'fpb', at: EVT("2026-12-26T13:15:00"), to: EVT("2026-12-26T14:00:00"), title: 'Family pass, resend 2' }]; DATE_INIT.push(() => { FP_SENDS = [{ type: 'fp', at: EVT("2026-12-26T11:00:00"), to: EVT("2026-12-26T14:00:00"), title: 'Family pass' },
  { type: 'fpa', at: EVT("2026-12-26T12:15:00"), to: EVT("2026-12-26T14:00:00"), title: 'Family pass, resend 1' },
  { type: 'fpb', at: EVT("2026-12-26T13:15:00"), to: EVT("2026-12-26T14:00:00"), title: 'Family pass, resend 2' }]; });
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC_T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
async function zlibOf(raw) { const cs = new CompressionStream('deflate'), w = cs.writable.getWriter(); w.write(raw); w.close(); return new Uint8Array(await new Response(cs.readable).arrayBuffer()); }

async function qrPng(text) {
  if (!QRLIB) throw new Error('no QR library');
  const q = QRLIB(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(), S = 16, Q = 4, F = 36, G = 6, inner = (n + 2 * Q) * S, W = inner + 2 * F;
  const raw = new Uint8Array((W + 1) * W);
  for (let y = 0; y < W; y++) {
    const o = y * (W + 1); raw[o] = 0;
    for (let x = 0; x < W; x++) {
      let c;
      const dx = Math.min(x, W - 1 - x), dy = Math.min(y, W - 1 - y), d = Math.min(dx, dy);
      if (d < F) c = d >= F - G - 6 && d < F - 6 ? 3 : 2;
      else { const mx = Math.floor((x - F) / S) - Q, my = Math.floor((y - F) / S) - Q; c = mx >= 0 && my >= 0 && mx < n && my < n && q.isDark(my, mx) ? 1 : 0; }
      raw[o + 1 + x] = c;
    }
  }
  const chunk = (type, data) => { const b = new Uint8Array(12 + data.length), v = new DataView(b.buffer); v.setUint32(0, data.length);
    for (let i = 0; i < 4; i++) b[4 + i] = type.charCodeAt(i); b.set(data, 8); v.setUint32(8 + data.length, crc32(b.subarray(4, 8 + data.length))); return b; };
  const ih = new Uint8Array(13), iv = new DataView(ih.buffer); iv.setUint32(0, W); iv.setUint32(4, W); ih[8] = 8; ih[9] = 3;
  const pal = new Uint8Array([255, 255, 255, 0x1C, 0x02, 0x07, 0x6C, 0x10, 0x20, 0xEC, 0xC7, 0x3F]);
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('PLTE', pal), chunk('IDAT', await zlibOf(raw)), chunk('IEND', new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

async function passQrGet(env, path) {
  const m = /^pq\/(r_[A-Za-z0-9_.-]{3,140})\.([A-Za-z0-9_-]{8,40})\.png$/.exec(path);
  if (!m) return new Response('Not found', { status: 404 });
  const k = await env.DB.prepare('SELECT key FROM regkeys WHERE id = ?').bind(m[1]).first('key');
  if (!k || k !== m[2]) return new Response('Not found', { status: 404 });
  return new Response(await qrPng('EVTPASS:' + m[1]), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' } });
}
async function fpSched(env) {
  if (waSafe(env) || !waMeta(env)) return;
  const now = env.FP_NOW ? +env.FP_NOW : Date.now();
  const s = FP_SENDS.find(x => now >= Date.parse(x.at) && now < Date.parse(x.to) && !FP_SENDS.some(y => y !== x && Date.parse(y.at) > Date.parse(x.at) && now >= Date.parse(y.at)));
  if (!s) return;
  const fk = 'fp_' + s.type, cur = String((await getMeta(env, fk)) || '');
  if (cur === 'done' || (cur && Date.now() - +cur < 180e3)) return;
  const day = istDay(), bids = FP_SENDS.map(x => x.type + '_' + day);

  const have = new Set((((await env.DB.prepare(`SELECT k.k AS k FROM outbox o JOIN outkey k ON k.oid = o.id WHERE o.batch IN (${bids.map(() => '?').join(',')}) AND o.state IN (0, 1)`).bind(...bids).all()).results) || []).map(x => x.k));
  const R = ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs'").all()).results || []).map(x => ({ ...jv(x.val), id: x.id }));
  const seen = new Set(), L = [];
  for (const r of R) {
    if (r.going === false || r.id === 'r_zone_test-family' || /^x\d+$/.test(r.id)) continue;
    const m = mobileOf(r.mobile), sm = spMob(r);
    if (m.length === 10 && !seen.has(m)) { seen.add(m); if (!have.has('fp|' + r.id)) L.push({ k: 'fp|' + r.id, m, n: r.name, ch: r.chapter }); }
    if (sm && !seen.has(sm)) { seen.add(sm); if (!have.has('fp|' + r.id + '|s')) L.push({ k: 'fp|' + r.id + '|s', m: sm, n: r.sn || r.name, ch: r.chapter }); }
  }

  const t0 = String(Date.now()), c = cur
    ? await env.DB.prepare('UPDATE meta SET v = ? WHERE k = ? AND v = ?').bind(t0, fk, cur).run()
    : await env.DB.prepare('INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO NOTHING').bind(fk, t0).run();
  if (!c.meta || !c.meta.changes) return;
  const q = L.length ? await evQueue(env, s.type, s.title, L) : { n: 0 };
  await setMeta(env, fk, 'done');
  if (q.n) { await setMeta(env, 'wa_rush', Date.now() + 50 * 60e3); await setMeta(env, 'wanext', 0); }
}
async function fpMsg(env, k0, origin, to) {
  const [, rid, sp] = String(k0 || '').split('|');
  const r = await regDoc(env, rid);
  if (!r || r.going === false) return { skip: 'not coming now' };

  if (to != null && mobileOf(to) !== (sp === 's' ? spMob(r) : mobileOf(r.mobile))) return { skip: 'the number is not this family\'s ' + (sp === 's' ? 'spouse' : 'member') + ' number' };
  const site = String(TPL_SITE || origin).replace(/\/+$/, ''), link = String(await privLink(env, rid, site));
  const key = link.split('.').pop(), nm = UP(sp === 's' ? (r.sn || r.name) : r.name);

  const hasPh = !!(await env.DB.prepare("SELECT 1 FROM docs WHERE col = 'wall' AND json_extract(val, '$.kind') = 'fam' AND json_extract(val, '$.rid') = ? LIMIT 1").bind(rid).first());
  const text = ['🎟️ ' + UP(r.name) + ' & FAMILY · ⟦EV_U⟧ FAMILY PASS', `પ્રિય ${nm}, આજે ⟦EV_L⟧ માટે આપના પરિવારનો પાસ 🎉`,
    '👨‍👩‍👧 ' + famUp(r), '🚌 ' + (await busUp(env, r)),
    '📲 ઉપરનો QR કોડ રજીસ્ટ્રેશન ડેસ્ક પર બતાવો, એક જ સ્કેનમાં આખા પરિવારની એન્ટ્રી થશે',
    '🎫 પાસ ખોલો: ' + link.replace('/?k=', '/k/') + '#pass',
    ...(hasPh ? [] : ['📸 આપના પરિવારનો ફોટો હજી અપલોડ નથી થયો: આ જ લિંક ખોલી ADD PHOTOS દબાવી પરિવારનો એક સરસ ફોટો મૂકો, આપ પહોંચશો ત્યારે વેલકમ સ્ક્રીન પર આપના નામ સાથે બતાવીશું 🎉']),
    '⏰ REPORTING ⟦REPORT⟧ · ⟦VENUE_U⟧, ⟦CITY_U⟧', '🙏 આખા પરિવાર સાથે સમયસર પધારશો'].join(' · ');
  return { type: 'fp', tpl: { name: 'evt_fp', params: [text], who: nm, img: '/api/pq/' + rid + '.' + key + '.png' }, text };
}
async function wxSched(env) {
  const now = Date.now(), s = WX_SENDS.find(x => now >= Date.parse(x.at) && now < Date.parse(x.to));
  if (!s || (await getMeta(env, 'wx_' + s.tag))) return;
  await wxData(env, true);
  const R = ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs'").all()).results || []).map(x => ({ ...jv(x.val), id: x.id }));
  const seen = new Set(), L = [];
  for (const r of R) {
    const m = mobileOf(r.mobile);
    if (r.going === false || r.id === 'r_zone_test-family' || /^x\d+$/.test(r.id) || m.length !== 10 || seen.has(m)) continue;
    seen.add(m); L.push({ k: 'wx|' + s.tag + '|' + r.id, m, n: r.name, ch: r.chapter });
  }
  if (!L.length) return;

  const c = await env.DB.prepare('INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO NOTHING').bind('wx_' + s.tag, now).run();
  if (!c.meta || !c.meta.changes) return;
  const q = await evQueue(env, 'wx', 'Winter clothes reminder (' + s.tag + ')', L);
  if (q.n) { await setMeta(env, 'wa_rush', now + 50 * 60e3); await setMeta(env, 'wanext', 0); }
}


async function ytMsg(env, k0) {
  if (!CFG.live) return { skip: 'no live-stream link in setup' };
  const [, a, b] = String(k0 || '').split('|');
  let nm = '', fam = '';
  if (a === 'u') { const u = await env.DB.prepare('SELECT name FROM users WHERE id = ?').bind(b).first(); if (!u) return { skip: 'no such login' }; nm = UP(u.name); }
  else { const r = await regDoc(env, a); if (!r) return { skip: 'no such family' }; nm = UP(b === 's' ? (r.sn || r.name) : r.name); fam = UP(r.name) + ' & FAMILY'; }
  const text = [fam || nm, '🔴 LIVE NOW · ⟦ORG⟧ ⟦EV_U⟧', `પ્રિય ${nm}, ⟦EV_L⟧ નો કાર્યક્રમ હમણાં YouTube પર લાઇવ ચાલી રહ્યો છે! 🎉`,
    '📺 WATCH THE EVENT LIVE: performances, cheer and the celebration of ⟦ORG⟧ ⟦ZONE⟧', '▶️ ' + CFG.live,
    'ઘરે હો કે કાર્યક્રમમાં, લાઇવ જુઓ અને પરિવાર-મિત્રો સાથે શેર કરો 🙏'].join(' · ');
  return { type: 'yt', tpl: { name: 'evt_wx', params: [text], who: nm }, text };
}
async function vmMsg(env, k0, origin) {
  const [, rid, sp] = String(k0 || '').split('|');
  const r = await regDoc(env, rid);
  if (!r || r.going === false) return { skip: 'not coming now' };
  const site = String(TPL_SITE || origin).replace(/\/+$/, ''), link = String(await privLink(env, rid, site)), nm = UP(sp === 's' ? (r.sn || r.name) : r.name);
  const text = ['📍 ' + UP(r.name) + ' & FAMILY · ⟦EV_U⟧ VENUE MAP', `પ્રિય ${nm}, ઉપર ⟦EV_L⟧ ના સ્થળનો નકશો છે 🗺️`,
    ...(CFG.mapNote ? [CFG.mapNote] : []),
    '🗺️ નકશો: ' + site + '/b/venue-map.jpg', '🎫 આપનું પોર્ટલ (પાસ + નકશો): ' + link.replace('/?k=', '/k/'),
    '⏰ REPORTING ⟦REPORT⟧ · ⟦VENUE_U⟧, ⟦CITY_U⟧'].join(' · ');
  return { type: 'vm', tpl: { name: 'evt_chc', params: [text], who: nm, img: '/b/venue-map.jpg' }, text };
}
async function wxMsg(env, k0, origin) {
  const [, tag, rid] = String(k0 || '').split('|');
  const r = await regDoc(env, rid);
  if (!r || r.going === false) return { skip: 'not coming now' };
  const c = await wxData(env), S = wxSum(c), site = String(TPL_SITE || origin).replace(/\/+$/, '');
  const day = tag === 'd3' ? 'આજે' : tag === 'd2' ? 'આવતીકાલે' : '⟦D:2026-12-26:d G⟧ે';
  const fc = S && S.lo ? '🌡️ ' + (tag === 'd3' ? 'આજની' : '⟦D:2026-12-26:d G⟧ની') + ' આગાહી, ⟦CITY_L⟧: ' + [S.aft ? 'બપોરે 3 વાગ્યે ' + S.aft.t + '°C' : '', S.eve ? 'સાંજે 6 વાગ્યે ' + S.eve.t + '°C' : '', 'રાત્રે ' + S.lo.t + '°C સુધી' + (S.lf != null && S.lf < S.lo.t ? ' (ઠંડી ' + S.lf + '°C જેવી લાગશે)' : '')].filter(Boolean).join(', ') : '';
  const text = [UP(r.name) + ' & FAMILY', tag === 'd3' ? '🌅 સુપ્રભાત! આજે ⟦EV_L⟧ ❄️' : '❄️ ⟦EV_U⟧ · ઠંડી માટે ખાસ સૂચના',
    day + ' ⟦EV_L⟧ નો કાર્યક્રમ ખુલ્લા વાતાવરણમાં (open air) છે, સાંજ પછી ઠંડી વધશે', fc,
    '🧥 પોતાના માટે અને ખાસ કરીને બાળકો માટે સ્વેટર / જેકેટ, ટોપી, મફલર, શાલ અને મોજાં સાથે રાખશો',
    '👶 નાના બાળકો માટે ધાબળો / ગરમ ચાદર', '💊 જરૂરી દવાઓ અને પાણીની બોટલ', '🚌 રાત્રે પરત ફરતી વખતે બસ / કારમાં વધુ ઠંડી લાગશે',
    tag === 'd3' ? '⏰ REPORTING ⟦REPORT⟧ · ⟦VENUE_U⟧, ⟦CITY_U⟧' : '',
    '🔗 તાપમાન લાઇવ જુઓ: ' + site + '/w', '🙏 ગરમ કપડાં સાથે આવો અને પરિવાર સાથે કાર્યક્રમનો પૂરો આનંદ માણો!'].filter(Boolean).join(' · ').slice(0, 890);
  return { type: 'wx', tpl: { name: 'evt_wx', params: [text], who: UP(r.name) }, text };
}
function wxPage() {
  const h = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>⟦EV⟧ · Weather at the venue</title><meta name="theme-color" content="#6C1020">
<style>body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#3a0710;color:#F7EBD0}main{max-width:560px;margin:0 auto;padding:22px 16px 40px}
.k{letter-spacing:.14em;font-size:12px;color:#ECC73F;text-transform:uppercase;margin:0}h1{font-size:26px;margin:6px 0 2px;color:#fff}.mut{color:#d6bf9a;font-size:14px}
.card{background:#5a0d1a;border:1px solid rgba(236,199,63,.35);border-radius:16px;padding:16px;margin-top:16px}.now{display:flex;align-items:baseline;gap:12px}.big{font-size:52px;font-weight:700;color:#ECC73F}
table{width:100%;border-collapse:collapse;margin-top:6px}td,th{padding:9px 6px;border-bottom:1px solid rgba(236,199,63,.18);text-align:left;font-size:15px}th{color:#ECC73F;font-weight:600;font-size:13px}
td.t{font-weight:700;color:#fff}ul{margin:8px 0 0;padding-left:20px;line-height:1.7}a{color:#ECC73F}.cold{color:#F3C9A0}</style></head><body><main>
<p class="k">⟦ORG⟧ ⟦ZONE⟧ · ⟦EV⟧</p><h1>Weather at the venue</h1><p class="mut">⟦VENUE⟧, ⟦CITY⟧ · ⟦D:2026-12-26:W d M Y⟧</p>
<div class="card" id="now"><p class="mut">Loading…</p></div><div class="card"><p class="k">⟦D:2026-12-26:d M⟧ · forecast, 2 PM to 11 PM</p><table id="hrs"><tr><td class="mut">Loading…</td></tr></table></div>
<div class="card"><p class="k">Bring for the evening ❄️</p><ul><li>સ્વેટર / જેકેટ, ટોપી, મફલર, શાલ, મોજાં · sweater or jacket, cap, muffler, shawl, socks</li><li>નાના બાળકો માટે ધાબળો · a blanket for small kids</li><li>જરૂરી દવાઓ, પાણીની બોટલ · medicines, a water bottle</li><li>રાત્રે પરત ફરતી વખતે વધુ ઠંડી · colder on the way back at night</li></ul></div>
<p class="mut" id="upd" style="margin-top:14px"></p><p class="mut">Forecast by Open-Meteo, refreshed every 30 minutes. <a href="/">⟦EV⟧ home</a></p></main>
<script>const h12=h=>((h%12)||12)+(h>=12?' PM':' AM');async function go(){try{const r=await fetchT('/api/weather',{cache:'no-store'}),j=await r.json();
const n=j.now;document.getElementById('now').innerHTML=n?'<p class="k">Now in ⟦CITY⟧</p><div class="now"><span class="big">'+n.t+'°C</span><span class="mut">feels like '+n.f+'°C · wind '+n.w+' km/h</span></div>':'<p class="mut">The current temperature is not available right now.</p>';
const H=j.hours||[];document.getElementById('hrs').innerHTML=H.length?'<tr><th>Time</th><th>Temp</th><th>Feels like</th><th>Wind</th></tr>'+H.map(x=>'<tr><td>'+h12(x.h)+'</td><td class="t">'+x.t+'°C</td><td class="'+(x.f<=15?'cold':'')+'">'+x.f+'°C</td><td>'+x.w+' km/h</td></tr>').join(''):'<tr><td class="mut">The forecast for ⟦D:2026-12-26:d M⟧ is not available yet. Try again later.</td></tr>';
document.getElementById('upd').textContent=j.at?'Updated '+new Date(j.at).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'}):''}catch(e){document.getElementById('now').innerHTML='<p class="mut">Could not load the weather. Check the internet and reload.</p>'}}go();setInterval(go,600000);</script></body></html>`;
  return new Response(h, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}

const fhm = s => { const [h, m] = String(s || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const fm2 = n => String(Math.floor(n / 60) % 24).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
const fRange = it => atTxt(it.at) + ' TO ' + atTxt(fm2(fhm(it.at) + (+it.min || 0)));
const lineCh = u => { u = String(u || ''); return pgCh(u) || (u.startsWith('opt-') ? u.slice(4) : CHAPTERS.has(u) ? u : ''); };
async function flowList(env) { const L = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'run' AND id = 'list'").first('val')); return Array.isArray(L.items) ? L.items : []; }
async function slotMsg(env, k0, origin) {
  const p = String(k0 || '').split('|'), I = await flowList(env), site = String(TPL_SITE || origin).replace(/\/+$/, '');
  if (p[0] === 'sl') {
    const it = I.find(x => x.id === p[1]);
    if (!it) return { skip: 'the line is no longer on the flow' };
    if (!(it.ppl || []).includes(p[2])) return { skip: 'no longer named on this line' };
    const r = await regDoc(env, p[2]); if (!r) return { skip: 'the entry was removed' };
    const oth = []; for (const id of it.ppl) if (id !== p[2]) { const o = await regDoc(env, id); if (o) oth.push(UP(o.name)); }
    const link = String(await privLink(env, p[2], site)).replace('/?k=', '/k/');
    const text = [UP(r.name), '🎤 ⟦EV_U⟧ · YOUR SLOT ON STAGE', '🗓️ ⟦D:2026-12-26:UW d M⟧ · ⟦VENUE_U⟧, ⟦CITY_U⟧',
      '⏰ ' + fRange(it) + ' (' + it.min + ' MIN)', '🎭 ' + UP(it.t0 || it.t), oth.length ? '👥 WITH: ' + oth.join(', ') : '',
      it.w ? '📋 TIME SHEET: ' + it.w : '', it.note ? '📝 ' + it.note : '',
      'Please be near the stage 10 minutes before your slot. All your slots are on your family page: ' + link,
      '🙏 તમારા સ્લોટ પહેલાં 10 મિનિટ સ્ટેજ પાસે હાજર રહેવા વિનંતી'].filter(Boolean).join(' · ').slice(0, 890);
    return { type: 'slot', tpl: { name: 'evt_slot', params: [text], who: UP(r.name) }, text };
  }
  if (p[0] === 'ps') {
    const u = await env.DB.prepare('SELECT id, name, scope FROM users WHERE id = ?').bind(p[1] || '').first();
    if (!u) return { skip: 'login removed' };
    let sc = []; try { sc = JSON.parse(u.scope); } catch { }
    const ch = Array.isArray(sc) && sc.length === 1 ? sc[0] : '';
    const P = I.filter(x => x.k === 'perf'), mine = P.filter(x => lineCh(x.u) === ch);
    if (!ch || !mine.length) return { skip: 'no slot for this chapter' };
    const G = await pgAll(env); let todo = 0;
    const L = mine.map(it => {
      const g = String(it.u).startsWith('g-') ? G[it.u] : null, n = g ? (g.mem || []).length : 0;
      if (!g) todo++;
      return `🎭 PERFORMANCE ${P.indexOf(it) + 1} OF ${P.length} · ⏰ ${fRange(it)} · ${it.min} MIN · ${g ? '"' + UP(g.name) + '" · ' + n + ' PERFORMERS ✅ LINKED' : 'NOT ENTERED YET'}${it.w ? ' · ANCHORS: ' + it.w : ''}`;
    });
    const text = [UP(u.name), `🎭 ⟦EV_U⟧ · ${guCh(ch)} · YOUR PERFORMANCE SLOT ON THE EVENT FLOW`, ...L,
      todo ? 'TO DO TODAY: log in → EVENT → CHAPTER PERFORMANCES → add your performance (name, minutes, performers) and SAVE. It takes the slot above by itself.'
        : 'Your performance is in its slot. Performers see the number and time on their family page and get a WhatsApp 30 minutes before stage.',
      'Please keep to the minutes: the next item starts right after.', 'OPEN: ' + site + '/#cperf',
      todo ? '🙏 આજે જ તમારું પર્ફોર્મન્સ એપમાં ઉમેરવા વિનંતી' : '🙏 સમયસર તૈયાર રહેવા વિનંતી'].join(' · ').slice(0, 890);
    return { type: 'pcs', tpl: { name: 'evt_slot', params: [text], who: UP(u.name) }, text };
  }
  return { skip: 'unknown message' };
}

async function pcsQueue(env, ch, tag) {
  const U = ((await env.DB.prepare("SELECT id, name, mobile, scope, roles FROM users WHERE roles LIKE '%perfch%'").all()).results || []).filter(u => { try { const s = JSON.parse(u.scope); return Array.isArray(s) && s.length === 1 && s[0] === ch; } catch { return false; } });
  return evQueue(env, 'pcs', 'Performance slot to the chapter coordinator', U.map(u => ({ k: 'ps|' + u.id + '|' + tag, m: u.mobile, n: u.name, ch })));
}
async function slotPost(req, env, me, ctx, origin) {
  if (!(me.admin || me.cols.includes('run') || me.roles.some(r => ['main', 'cultural', 'perfco'].includes(r)))) return err('not_allowed', 'Only ZA, CA and the stage coordinators send this.', 403);
  if (!waMeta(env)) return err('failed_precondition', 'WhatsApp is not set up.', 400);
  if (waSafe(env)) return err('failed_precondition', 'WhatsApp is in safe mode.', 400);
  const b = (await readJson(req)) || {}, I = await flowList(env), it = I.find(x => x.id === String(b.item || ''));
  if (!it) return err('invalid_argument', 'That line is not on the event flow now.', 400);
  const all = jv(await getMeta(env, 'slotwa')), nth = ((all[it.id] && +all[it.id].n) || 0) + 1, u = String(it.u || '');
  let q = { n: 0 }, to = '', miss = [];
  if (u.startsWith('g-')) {
    const g = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'pgrp' AND id = ?").bind(u).first('val'));
    if (!g.name) return err('invalid_argument', 'The stage group of this line was removed.', 400);
    const P = await pgPeople(env, g); miss = P.miss;
    if (!P.ok.length) return err('invalid_argument', 'No one in this group has a mobile number.', 400);
    const gn = ((g.wa && +g.wa.n) || 0) + 1;
    q = await evQueue(env, 'grp', 'Performance groups', P.ok.map(x => ({ k: 'grp|' + u + '|' + gn + '|' + x.k, m: x.m, n: x.n, ch: u })));
    g.wa = { n: gn, at: Date.now(), by: me.name, to: q.n };
    await env.DB.prepare("UPDATE docs SET val = ?, ts = ? WHERE col = 'pgrp' AND id = ?").bind(JSON.stringify(g), Date.now(), u).run();
    to = 'group';
  } else if (Array.isArray(it.ppl) && it.ppl.length) {
    const L = [];
    for (const id of it.ppl) { const r = await regDoc(env, id); if (!r) continue; if (mobileOf(r.mobile).length !== 10) { miss.push(UP(r.name)); continue; } L.push({ k: 'sl|' + it.id + '|' + id + '|' + nth, m: r.mobile, n: r.name, ch: r.chapter }); }
    if (!L.length) return err('invalid_argument', 'The hosts of this line have no mobile number in their registration' + (miss.length ? ': ' + miss.join(', ') : '') + '.', 400);
    q = await evQueue(env, 'slot', 'Event flow: hosts', L); to = 'hosts';
  } else if (it.k === 'perf' && lineCh(u)) {
    q = await pcsQueue(env, lineCh(u), 'b' + nth); to = 'coordinator';
    if (!q.n) return err('invalid_argument', 'This chapter has no performance coordinator login.', 400);
  } else return err('invalid_argument', 'No host or stage group is linked to this line.', 400);
  all[it.id] = { n: nth, at: Date.now(), by: me.name, to, q: q.n };
  await setMeta(env, 'slotwa', JSON.stringify(all));
  if (q.n && ctx) ctx.waitUntil(evKick(env, origin));
  return json({ ok: true, n: q.n, to, miss, held: !!(await waHeld(env)) });
}

const PG_ONE = 14, PG_TWO = 7;
const pgCh = id => { const m = /^g-([a-z]{3,10})([12])$/.exec(String(id || '')); return m && CHAPTERS.has(m[1].toUpperCase()) ? m[1].toUpperCase() : ''; };
const pgIds = ch => ['g-' + ch.toLowerCase() + '1', 'g-' + ch.toLowerCase() + '2'];

function pgKey(k) {
  const m = /^(r_[a-z0-9-]{1,60}_[a-z0-9-]{1,60})(?:~(s)|~k(\d{1,2}))?$/.exec(String(k || ''));
  return m ? { rid: m[1], w: m[2] ? 's' : m[3] != null ? 'k' : 'm', i: m[3] != null ? +m[3] : -1 } : null;
}
function pgName(r, p) {
  if (p.w === 'm') return String(r.name || '');
  if (p.w === 's') return r.spouse ? String(r.sn || 'Spouse of ' + r.name) : '';
  const K = Array.isArray(r.kids) ? r.kids : [], c = K[p.i];
  return c ? String(c.n || 'Child of ' + r.name) : '';
}
const GU_CH = {};
const guCh = ch => (GU_CH[ch] || ch) + ' (' + ch + ')';
async function pgAll(env) { const o = {}; for (const x of ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'pgrp'").all()).results || [])) o[x.id] = jv(x.val); return o; }

function pgSlot(R, g, gid, now, ev) {
  const it = g.slot ? R.items.find(x => x.id === g.slot && x.u === gid) : null;
  if (!it) return null;
  const P = R.items.filter(x => x.k === 'perf'), no = P.findIndex(x => x.id === it.id) + 1;
  const eta = (ev ? stageEta(R.items, R.lv, now) : {})[it.id] || 0;
  return { no: no || 0, at: it.at || '', eta, st: R.lv.done[it.id] ? 'done' : R.lv.cur === it.id ? 'now' : eta && eta - now <= STAGE_LEAD ? 'soon' : '' };
}
const atTxt = at => { if (!/^\d\d:\d\d$/.test(at || '')) return ''; const [h, m] = at.split(':').map(Number); return ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + (h >= 12 ? ' PM' : ' AM'); };

async function famStage(env, mine) {
  if (!mine.length) return;
  const G = await pgAll(env), R = await runNow(env), now = Date.now(), ev = !!(env.EV_TEST || istDay() >= EV_DAY);
  for (const r of mine) {
    const my = [], chap = [];
    for (const [gid, g] of Object.entries(G)) {
      if (!g.name) continue;
      const who = (g.mem || []).map(pgKey).filter(p => p && p.rid === r.id).map(p => pgName(r, p)).filter(Boolean);
      const sl = pgSlot(R, g, gid, now, ev), ch = pgCh(gid);
      if (who.length) my.push({ id: gid, name: g.name, min: +g.min || 0, ch, who, n: (g.mem || []).length, ...(sl || {}) });
      else if (ch && ch === r.chapter) chap.push({ id: gid, name: g.reveal ? g.name : '', min: +g.min || 0, n: (g.mem || []).length, ...(sl || {}) });
    }
    if (my.length || chap.length) r.stg = { my, chap };
    const D = R.items.filter(x => Array.isArray(x.ppl) && x.ppl.includes(r.id));
    if (D.length) r.duty = D.map(x => ({ t: x.t0 || x.t, at: x.at || '', min: x.min, w: x.w || '', st: R.lv.done[x.id] ? 'done' : R.lv.cur === x.id ? 'now' : '' }));
  }
}

async function maskRun(env, live, mine) {
  if (!live || !Array.isArray(live.items) || !live.items.some(x => String(x.u || '').startsWith('g-'))) return live;
  const G = await pgAll(env), own = new Set(mine.flatMap(r => (r.stg && r.stg.my || []).map(x => x.id))), dn = new Set(live.done || []);
  return { ...live, items: live.items.map(x => {
    const ch = pgCh(x.u); if (!ch) return x;
    const g = G[x.u] || {}, open = g.reveal || own.has(x.u) || dn.has(x.id) || live.cur === x.id;
    return { ...x, ch, t: open ? x.t : 'Surprise performance' };
  }) };
}

async function pgPin(env, gid, keys, origin) {
  if (!keys.length || !waMeta(env) || waSafe(env) || await getMeta(env, 'auto_pin_off')) return { n: 0 };
  const g = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'pgrp' AND id = ?").bind(gid).first('val'));
  const nth = (+g.pn || 0) + 1, L = [], fam = new Map(), pd = new Set(Array.isArray(g.pd) ? g.pd : []);
  for (const k of keys) { const p = pgKey(k); if (p) (fam.get(p.rid) || fam.set(p.rid, []).get(p.rid)).push(p); }
  for (const [rid, ps] of fam) {
    const r = await regDoc(env, rid); if (!r || r.going === false) continue;
    const sOwn = mobileOf(r.sm).length === 10 && mobileOf(r.sm) !== mobileOf(r.mobile);

    if (ps.some(p => p.w !== 's' || !sOwn) && !pd.has(rid + '|m')) { pd.add(rid + '|m'); L.push({ k: 'pin|' + gid + '|' + nth + '|' + rid + '|m', m: r.mobile, n: r.name, ch: r.chapter }); }
    if (sOwn && ps.some(p => p.w === 's') && !pd.has(rid + '|s')) { pd.add(rid + '|s'); L.push({ k: 'pin|' + gid + '|' + nth + '|' + rid + '|s', m: r.sm, n: r.sn || r.name, ch: r.chapter }); }
  }
  if (!L.length) return { n: 0 };
  const q = await evQueue(env, 'pin', 'Chapter performance · performers picked', L);
  g.pn = nth; g.pd = [...pd]; await env.DB.prepare("UPDATE docs SET val = ? WHERE col = 'pgrp' AND id = ?").bind(JSON.stringify(g), gid).run();
  return q;
}

const ALOG_TITLE = {};

const CT_TITLE = {};
function desigOf(u) { const m = mobileOf(u && u.mobile); const p = m && KIT.people.find(x => mobileOf(x.mobile) === m && x.title); return p ? p.title : ''; }
const titleCase = t => String(t || '').toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());
function ctTitle(u) {
  const dz = desigOf(u); if (dz) return dz;
  let R = []; try { R = JSON.parse(u.roles || '[]'); } catch { }
  const ch = u.chapter ? titleCase(u.chapter) : '';
  if (R.includes('leader')) return 'Chapter President' + (ch ? ' · ' + ch : '');
  if (R.includes('perfch')) return 'Chapter Performance Coordinator' + (ch ? ' · ' + ch : '');
  if (R.includes('desk')) return 'Registration Desk Team';
  if (R.includes('screen')) return 'Stage Screen Coordinator';
  return R.map(r => ROLE_L[r]).filter(Boolean)[0] || 'Team ⟦ORG⟧ ⟦EVS⟧';
}
async function ctToken(env, uid) {
  const v = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'cct' AND id = ?").bind(uid).first('val'));
  if (v.t) return v.t;
  const t = [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join('');
  await env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('cct', ?, ?, ?)").bind(uid, JSON.stringify({ t }), Date.now()).run();
  return t;
}
async function ccertGet(env, url) {
  const t = String(url.searchParams.get('t') || '');
  if (!/^[0-9a-f]{24}$/.test(t)) return err('invalid_argument', 'This certificate link is not complete.', 400);
  const id = await env.DB.prepare("SELECT id FROM docs WHERE col = 'cct' AND json_extract(val, '$.t') = ?").bind(t).first('id');
  const u = id && await env.DB.prepare('SELECT id, name, chapter, roles FROM users WHERE id = ?').bind(id).first();
  if (!u) return err('not_found', 'This certificate link is not valid.', 404);
  return json({ n: UP(u.name), title: ctTitle(u), self: u.id === 'u_rs8UgRuQN_25' ? 1 : 0 }, 200, { 'cache-control': 'no-store' });
}
let CT_AUTO = Date.parse(EVT("2026-12-26T21:30:00")); DATE_INIT.push(() => { CT_AUTO = Date.parse(EVT("2026-12-26T21:30:00")); });
async function ctSched(env) {
  const now = Date.now();
  if (now < CT_AUTO || now > CERT_AUTO_END || (await getMeta(env, 'ct_auto'))) return;

  const left = +(await env.DB.prepare("SELECT COUNT(*) AS n FROM outbox WHERE batch LIKE 'cert_%' AND state = 0").first('n')) || 0;
  if (left && now < CT_AUTO + 15 * 60e3) return;
  await setMeta(env, 'ct_auto', now);
  const bid = 'alog_ct_' + istDay();
  await env.DB.prepare("INSERT OR IGNORE INTO batches (id, kind, title, byname, ts) VALUES (?, 'fam', 'Coordinators · certificate of appreciation', 'Event day', ?)").bind(bid, now).run();
  const have = new Set((((await env.DB.prepare('SELECT k.k AS k FROM outbox o JOIN outkey k ON k.oid = o.id WHERE o.batch = ?').bind(bid).all()).results) || []).map(x => x.k));
  const U = ((await env.DB.prepare('SELECT id, name, mobile FROM users').all()).results || []).filter(u => mobileOf(u.mobile).length === 10 && !have.has('ct|' + u.id));
  for (const u of U) {
    const r = await env.DB.prepare("INSERT INTO outbox (batch, mobile, name, reg, state, tries, due, ts) VALUES (?, ?, ?, '', 0, 0, 0, ?)").bind(bid, mobileOf(u.mobile), u.name, now).run();
    await env.DB.prepare("INSERT INTO outkey (oid, k, ch) VALUES (?, ?, '')").bind(r.meta.last_row_id, 'ct|' + u.id).run();
  }
  await env.DB.prepare('UPDATE batches SET total = (SELECT COUNT(*) FROM outbox WHERE batch = ?) WHERE id = ?').bind(bid, bid).run();
  const rr = +((await getMeta(env, 'wa_rush')) || 0);
  if (rr < now + 30 * 60e3) await setMeta(env, 'wa_rush', now + 30 * 60e3);
  await setMeta(env, 'wanext', 0);
}
async function alogMsg(env, k0, origin) {
  const u = await env.DB.prepare('SELECT id, name, mobile, roles, chapter, scope FROM users WHERE id = ?').bind(String(k0 || '').split('|')[1] || '').first();
  if (!u) return { skip: 'login removed' };
  let R = []; try { R = JSON.parse(u.roles); } catch { }
  const adm = R.includes('admin');

  if (String(k0).startsWith('tu|')) {
    const me = UP(u.name), site = String(TPL_SITE || origin).replace(/\/+$/, '');
    const text = [me, '📢 ⟦ORG⟧ ⟦EV_U⟧ · TEAM UPDATE', '📸 NEW: MEDIA → PHOTOS · every photo uploaded by the families and every behind-the-scenes photo; filter by chapter, download one or all as ZIP',
      '👨‍👩‍👧 ONE LOGIN: after your team login, the switch on top opens MY FAMILY (your registration, family pass, program) and TEAM MODULES (your work), no second login',
      '📲 હવે એક જ લોગિનમાં તમારું ફેમિલી પેજ અને ટીમ મોડ્યુલ બંને, ઉપરના બટનથી બદલો',
      '🔗 ' + site + '/?team=' + u.mobile, '🔑 PIN: the same as before'].join(' · ');
    return { type: 'alog', tpl: { name: 'evt_alog', params: [text], who: me }, text };
  }

  if (String(k0).startsWith('ju|')) {
    const me = UP(u.name), site = String(TPL_SITE || origin).replace(/\/+$/, '');
    const text = [me, '⭐ ⟦ORG⟧ ⟦EV_U⟧ · YOU ARE A PERFORMANCE EVALUATOR',
      'ALL CC, CA AND ZA (INCLUDING OUTGOING) MARK THE CHAPTER PERFORMANCES TODAY',
      'AFTER LOGIN: EVENT → PERFORMANCE EVALUATION shows every performance in the stage order with the chapter name; mark each one right after it ends',
      'YOU MARK 3 POINTS, 20 EACH: creativity · energy · props and stage (participation is worked out from the stage lists; time used is given by the official timekeepers; a chapter with 2 slots: 10 each per slot)',
      'THE SCORE IS THE AVERAGE OF THE LEADERS WHO MARKED IT, SO A MISSED ONE DOES NOT HURT ANY CHAPTER',
      'આજે દરેક ચેપ્ટરના પરફોર્મન્સ પછી તરત માર્ક આપજો 🙏',
      '🔗 ' + site + '/?team=' + u.mobile, '🔑 PIN: the same as before'].join(' · ');
    return { type: 'alog', tpl: { name: 'evt_alog', params: [text], who: me }, text };
  }

  if (String(k0).startsWith('pr|')) {
    const me = UP(u.name), site = String(TPL_SITE || origin).replace(/\/+$/, ''), ch = (jv(u.scope)[0] || u.chapter || '').toUpperCase();
    const P = (await evalPart(env, await evalOffDocs(env)))[ch];
    const text = [me, '⏰ ' + ch + ' · સાંજે 7 વાગ્યા પહેલાં ફરજિયાત',
      'આપના પરફોર્મન્સમાં ભાગ લેનાર દરેક સભ્ય, જીવનસાથી અને બાળકને એપમાં ટિક કરો',
      P ? '📊 હાલ: ' + P.fon + ' / ' + P.fc + ' પરિવાર સ્ટેજ પર' : '',
      '✅ બંને પરફોર્મન્સમાં હોય તે સભ્યને બંનેમાં પસંદ કરી શકો છો (ગણતરી એક જ વાર થશે)',
      '⚠️ 7 વાગ્યા પછી જે માહિતી હશે તેના આધારે જ માર્ક ગણાશે',
      '📲 MY CHAPTER ON STAGE · 🔗 ' + site + '/?team=' + u.mobile].filter(Boolean).join(' · ');
    return { type: 'alog', tpl: { name: 'evt_alog', params: [text], who: me }, text };
  }

  if (String(k0).startsWith('jv|')) {
    const me = UP(u.name), site = String(TPL_SITE || origin).replace(/\/+$/, ''), off = EV_OFF.has(u.id);
    const text = [me, '⚖️ ⟦ORG⟧ ⟦EV_U⟧ · PERFORMANCE EVALUATION · UPDATED RULES',
      'YOU NOW MARK ONLY 3 POINTS, 20 EACH: CREATIVITY · ENERGY · PROPS AND STAGE (a chapter with 2 performances: 10 each per slot)',
      'POINT 1 PARTICIPATION IS WORKED OUT BY THE APP: families on stage ÷ the chapter\'s coming families × 20 (a family in both performances counts once)',

      off ? '⏱ OFFICIAL TIMEKEEPERS ONLY: give TIME UTILISE on each performance card (the latest entry counts) and correct participation if needed' : 'POINT 5 TIME UTILISE IS GIVEN ONLY BY THE OFFICIAL TIMEKEEPERS',
      ...(off ? [] : ['THE SCORE IS THE AVERAGE OF THE LEADERS WHO MARKED IT']),
      'AFTER LOGIN: EVENT → PERFORMANCE EVALUATION · mark each performance right after it ends',
      'હવે ફક્ત 3 પોઈન્ટ: ક્રિએટિવિટી, એનર્જી અને પ્રોપ્સ-સ્ટેજ 🙏',
      '🔗 ' + site + '/?team=' + u.mobile, '🔑 PIN: the same as before'].join(' · ');
    return { type: 'alog', tpl: { name: 'evt_alog', params: [text], who: me }, text };
  }

  if (String(k0).startsWith('st|')) {
    const me = UP(u.name), site = String(TPL_SITE || origin).replace(/\/+$/, '');
    const text = [me, '🎤 ⟦ORG⟧ ⟦EV_U⟧ · ON STAGE + STAGE SCREEN (PPT) ACCESS IS ON ✅',
      'EVENT DAY → RUN SHEET: the live running order; mark each item NOW and DONE, call the next performers (they get a WhatsApp)',
      'EVENT DAY → STAGE SCREEN: open the LED screen (photo wall, arrivals, Team Behind ⟦EVS⟧, lucky draw, Top 3 reveal) and hide a wrong photo',
      'આજે સ્ટેજ અને સ્ક્રીનનું સંચાલન તમારા હાથમાં 🙏', '🔗 ' + site + '/?team=' + u.mobile, '🔑 PIN: the same as before'].join(' · ');
    return { type: 'alog', tpl: { name: 'evt_alog', params: [text], who: me }, text };
  }

  if (String(k0).startsWith('ct|')) {
    const me = UP(u.name), site = String(TPL_SITE || origin).replace(/\/+$/, ''), t = await ctToken(env, u.id);
    const text = [me, '🏆 ⟦ORG⟧ ⟦EV_U⟧ · THANK YOU!', 'આપની મહેનત, સમય અને સમર્પણથી ⟦EV_L⟧ એક યાદગાર સફળતા બન્યું, દિલથી આભાર 🙏',
      '📜 YOUR CERTIFICATE OF APPRECIATION (' + UP(ctTitle(u)) + ') IS READY', 'ખોલો અને SAVE કરો: ' + site + '/c?t=' + t, 'WITH GRATITUDE, ⟦ORG⟧ ⟦ZONE_U⟧ · #⟦EVS_U⟧ - ⟦TAG_U⟧'].join(' · ');
    return { type: 'alog', tpl: { name: 'evt_alog', params: [text], who: me }, text };
  }

  if (String(k0).startsWith('tb|')) {
    const me = UP(u.name), site = String(TPL_SITE || origin).replace(/\/+$/, '');
    const text = [me, '📸 ⟦ORG⟧ ⟦EV_U⟧ · TEAM BEHIND ⟦EVS_U⟧ ✨',
      '⟦EV_L⟧ ની તૈયારીમાં તમારી ટીમની મહેનતના ફોટા હવે અપલોડ કરો: મીટિંગ, પ્રેક્ટિસ, ડેકોરેશન, બસ પ્લાન, ડેસ્ક, જે પણ કામ ચાલી રહ્યું છે',
      '✍️ દરેક ફોટા નીચે ટૂંકમાં લખો કે શું ચાલી રહ્યું છે',
      '🎬 આ ફોટા અને તમારું લખાણ ઇવેન્ટમાં સ્ટેજ સ્ક્રીન પર "Team Behind ⟦EVS⟧" તરીકે બતાવાશે',
      '👉 ટીમ લોગિન કરો → MEDIA → TEAM BEHIND ⟦EVS_U⟧',
      '🔗 ' + site + '/?team=' + u.mobile, '🔑 PIN: પહેલાં જેવો જ',
      'આપના સહયોગ બદલ આભાર 🙏'].join(' · ');
    return { type: 'alog', tpl: { name: 'evt_alog', params: [text], who: me }, text };
  }
  if (!adm && (!R.length || !R.every(r => LEAD_ROLES.includes(r)))) return { skip: 'not a leader-PIN login' };
  const pw = String((adm ? env.TEAM_PIN || env.ADMIN_PIN : env.LEADER_PIN) || '').trim(); if (!pw) return { skip: 'no PIN' };
  if (adm && String(k0).startsWith('dp|')) return deskMsg(env, u, R, '', String(TPL_SITE || origin).replace(/\/+$/, ''), true);
  if (adm) {
    const me = UP(u.name), site = String(TPL_SITE || origin).replace(/\/+$/, ''), t = UP(desigOf(u)) || 'ADMIN';
    const text = [me, '🎉 ⟦ORG⟧ ⟦EV_U⟧ · YOUR ADMIN LOGIN IS READY ✅', 'ROLE: ' + t + ' · ADMIN, ALL OF ⟦ZONE_U⟧',
      '🔗 LOGIN: ' + site + '/?team=' + u.mobile, '📱 MOBILE: ' + u.mobile, '🔑 PIN: ' + pw,
      'FULL ACCESS: DASHBOARD, REGISTRATIONS, CHAPTERS, BUS PLAN, PERFORMANCES, STAGE SCREEN, EVENT DAY, FINANCE AND MEDIA' + (INVITE_IDS.has(u.id) ? '; MEDIA → INVITATION FLYER makes a personal ⟦EVS⟧ invitation with your guest\'s name' : ''),
      'આ PIN ફક્ત તમારા માટે છે, કૃપા કરી કોઈને ફોરવર્ડ ન કરશો 🙏'].join(' · ');
    return { type: 'alog', tpl: { name: 'evt_alog', params: [text], who: me }, text };
  }
  const me = UP(u.name), site = String(TPL_SITE || origin).replace(/\/+$/, '');
  if (R.some(r => r === 'desk' || r === 'desklead')) return deskMsg(env, u, R, pw, site, String(k0).startsWith('dp|'));
  if (R.length === 1 && R[0] === 'jury') {
    const text = [me, '🏆 ⟦ORG⟧ ⟦EV_U⟧ · YOUR EVALUATOR LOGIN IS READY ✅', 'ROLE: PERFORMANCE EVALUATOR',
      '🔗 LOGIN: ' + site + '/?team=' + u.mobile, '📱 MOBILE: ' + u.mobile, '🔑 PIN: ' + pw,
      'AFTER LOGIN: EVENT → PERFORMANCE EVALUATION shows every performance in the stage order with the chapter name; mark each one right after it ends',
      '5 POINTS OF 20 EACH (100): MAX PARTICIPATION (CHAPTER STRENGTH WITH FAMILY %) · CREATIVITY (THEME, SCRIPT, DIALOGUES) · ENERGY LEVEL · USE OF PROPS AND STAGE · TIME UTILISE (7 & 14 MIN)',
      'A CHAPTER ON STAGE TWICE (2 SLOTS OF 7 MIN): EACH SLOT OUT OF 10 A POINT, ADDED FOR THE CHAPTER',
      'આપના માર્ક્સ ગુપ્ત રહેશે, ફક્ત ZA / CA જોઈ શકશે · આ PIN ફક્ત તમારા માટે છે 🙏'].join(' · ');
    return { type: 'alog', tpl: { name: 'evt_alog', params: [text], who: me }, text };
  }
  if (R.length === 1 && R[0] === 'photos') {
    const text = [me, '📸 ⟦ORG⟧ ⟦EV_U⟧ · YOUR PHOTO LOGIN IS READY ✅', 'ROLE: PHOTO DOWNLOAD · ALL CHAPTERS',
      '🔗 LOGIN: ' + site + '/?team=' + u.mobile, '📱 MOBILE: ' + u.mobile, '🔑 PIN: ' + pw,
      'AFTER LOGIN: MEDIA → PHOTOS: every photo uploaded by the families and every behind-the-scenes photo of the chapters; filter by chapter or type, download one photo or all of them as ZIP files',
      'આ PIN ફક્ત તમારા માટે છે, કૃપા કરી કોઈને ફોરવર્ડ ન કરશો 🙏'].join(' · ');
    return { type: 'alog', tpl: { name: 'evt_alog', params: [text], who: me }, text };
  }

  let SC = []; try { SC = JSON.parse(u.scope || '[]'); } catch { }
  const cch = Array.isArray(SC) && SC.length ? SC.filter(c => CHAPTERS.has(c)) : (u.chapter ? [u.chapter] : []);
  if (R.length === 1 && R[0] === 'convener' && cch.length) {
    const c = cch.join(' & '), other = cch.some(x => x !== u.chapter);
    const text = [me, '🎉 ⟦ORG⟧ ⟦EV_U⟧ · YOUR CC LOGIN IS READY ✅', 'ROLE: ' + c + ' CHAPTER CONVENER (CC)',
      '🔗 LOGIN: ' + site + '/?team=' + u.mobile, '📱 MOBILE: ' + u.mobile, '🔑 PIN: ' + pw,
      (other ? 'AFTER LOGIN, THE 🏷️ ' + c + ' TAB ON TOP OPENS YOUR ROLE CHAPTER: ' : 'AFTER LOGIN, REGISTRATION → CHAPTERS: ') + 'its families, who is coming, who is pending, counts and leaders; TEAM: check-in, the chapter\'s performance, tasks; MY FAMILY: your own registration and family pass',
      'આ PIN ફક્ત તમારા માટે છે, કૃપા કરી કોઈને ફોરવર્ડ ન કરશો 🙏'].join(' · ');
    return { type: 'alog', tpl: { name: 'evt_alog', params: [text], who: me }, text };
  }
  const role = R.map(r => r === 'convener' ? (cch.join(' & ') || 'TOPAZ') + ' CHAPTER CONVENER (CC)' : UP(ROLE_L[r] || r) + (r === 'busco' ? ' (ALL CITIES)' : '')).join(' + ');
  const text = [me, '🚌 ⟦ORG⟧ ⟦EV_U⟧ · YOUR LOGIN IS READY ✅', 'ROLE: ' + role,
    '🔗 LOGIN: ' + site + '/?team=' + u.mobile, '📱 MOBILE: ' + u.mobile, '🔑 PIN: ' + pw,
    'AFTER LOGIN: EVENT → BUS PLAN: every city\'s buses, boarding points, seats, families by bus, lunch list; you get a WhatsApp when a family changes its bus plan',
    'આ PIN ફક્ત તમારા માટે છે, કૃપા કરી કોઈને ફોરવર્ડ ન કરશો 🙏'].join(' · ');
  return { type: 'alog', tpl: { name: 'evt_alog', params: [text], who: me }, text };
}

function deskMsg(env, u, R, pw, site, proc) {
  const me = UP(u.name), lead = R.includes('desklead');
  if (!proc) {
    const text = [me, '🎉 ⟦ORG⟧ ⟦EV_U⟧ · YOUR REGISTRATION DESK LOGIN IS READY ✅', 'ROLE: ' + (lead ? 'LEAD, REGISTRATION DESK' : 'REGISTRATION DESK') + ' · ALL CHAPTERS',
      '🔗 LOGIN: ' + site + '/?team=' + u.mobile, '📱 MOBILE: ' + u.mobile, '🔑 PIN: ' + pw,
      'AFTER LOGIN: EVENT DAY → CHECK-IN (mark families as arrived), RUN SHEET and FOOD COUNT' + (lead ? '; REGISTER → add a walk-in family or correct an entry, till ⟦D:2026-12-26:d M⟧' : ''),
      'Please log in once today and keep it open on ⟦D:2026-12-26:d M⟧. The way to take the attendance comes in the next message.',
      'આ PIN ફક્ત તમારા માટે છે, કૃપા કરી કોઈને ફોરવર્ડ ન કરશો 🙏'].join(' · ');
    return { type: 'alog', tpl: { name: 'evt_alog', params: [text], who: me }, text };
  }
  const text = [me, '📋 ⟦EV_U⟧ · HOW TO TAKE THE ATTENDANCE AT THE REGISTRATION DESK',
    '1️⃣ Open the site on the phone where you logged in → EVENT DAY → CHECK-IN',
    '2️⃣ Tap SCAN FAMILY PASS and scan the QR on the family\'s pass page, or type the name or the last digits of the mobile',
    '3️⃣ Same number as registered: tap ARRIVED. Different: tap the name, set ADULTS, KIDS BELOW 10, KIDS 10 AND ABOVE, then ARRIVED',
    '4️⃣ The family gets a WELCOME on WhatsApp and the food count updates by itself',
    '5️⃣ Wrong family marked: tap UNDO on the message at the bottom, or open the name → UNDO ARRIVAL',
    '6️⃣ Family not in the list: ' + (lead ? 'you add it in REGISTER (name, chapter, mobile, people, food), then mark it ARRIVED' : 'send them to the lead of the desk (the desk lead), who adds it'),
    '7️⃣ Top of CHECK-IN: people arrived and families still to come, by chapter',
    '🙏 Desk team reporting 2:30 PM, ⟦D:2026-12-26:d M⟧, ⟦VENUE⟧. Thank you!'].join(' · ').slice(0, 890);
  return { type: 'alog', tpl: { name: 'evt_alog', params: [text], who: me }, text };
}

async function bgapMsg(env, k0, origin) {
  const u = await env.DB.prepare('SELECT id, name, roles, scope FROM users WHERE id = ?').bind(String(k0 || '').split('|')[1] || '').first();
  if (!u) return { skip: 'login removed' };
  let sc = []; try { sc = JSON.parse(u.scope); } catch { }
  const c = CITIES.find(([, L]) => Array.isArray(sc) && L.length === sc.length && L.every(h => sc.includes(h)));
  if (!c) return { skip: 'not one city' };
  const city = c[0], P = await busPlan(env), Bs = Object.entries(P.B).map(([id, b]) => ({ id, ...b })).filter(b => b.city === city);
  const R = ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs'").all()).results || []).map(x => ({ ...jv(x.val), id: x.id })).filter(r => r.going !== false && r.bus && busCity(r) === city);
  const ppl = R.reduce((t, r) => t + famSeats(r), 0), al = R.filter(r => { const a = P.A[r.id], b = a && P.B[a.bus]; return b && (b.stops || []).some(x => x.id === a.stop); });
  const seats = Bs.reduce((t, b) => t + (+b.seats || 0), 0), site = String(TPL_SITE || origin).replace(/\/+$/, '');
  const todo = [];
  if (!Bs.length) todo.push(`NO BUS ADDED YET: tap + ADD BUS and fill bus name, vehicle number, seats, coordinator name and mobile, boarding point and time`);
  for (const b of Bs) { const m = []; if (!(b.stops || []).length) m.push('BOARDING POINT AND TIME'); if (mobileOf(b.phone).length !== 10) m.push('COORDINATOR MOBILE'); if (!b.plate) m.push('VEHICLE NUMBER'); if (m.length) todo.push(`${UP(b.label)}: ADD ${m.join(', ')} (tap EDIT)`); }
  if (seats && seats < ppl) todo.push(`SEATS ${seats} BUT ${ppl} PEOPLE BY BUS: ADD A BUS OR RAISE SEATS`);
  if (al.length < R.length) todo.push(`ALLOT ${R.length - al.length} ${R.length - al.length === 1 ? 'FAMILY' : 'FAMILIES'} TO A BUS AND BOARDING POINT (FAMILIES BY BUS, AT THE END OF THE PAGE)`);
  if (!todo.length) return { skip: 'nothing missing' };
  const text = [UP(u.name), `🚌 ⟦EV_U⟧ · ${UP(city)} BUS PLAN · PLEASE COMPLETE TODAY`, `${R.length} FAMILIES, ${ppl} PEOPLE BY BUS · ${Bs.length} ${Bs.length === 1 ? 'BUS' : 'BUSES'}, ${seats} SEATS · ${al.length} ALLOTTED`,
    ...todo.map((t, i) => `${i + 1}️⃣ ${t}`), 'Families get their bus, boarding point and time on WhatsApp only after this is done.',
    'OPEN: ' + site + '/#busplan (log in with your mobile and the leader PIN)', '🙏 આજે જ બસ પ્લાન પૂરો કરવા વિનંતી'].join(' · ').slice(0, 890);
  return { type: 'bgap', tpl: { name: 'evt_bgap', params: [text], who: UP(u.name) }, text };
}

async function bseatMsg(env, k0, origin) {
  const nm = UP(String(k0 || '').split('|').slice(1).join('|') || 'BUS COORDINATOR'), site = String(TPL_SITE || origin).replace(/\/+$/, '');
  const text = [nm, '🚌 ⟦EV_U⟧ · BUS PLAN UPDATE: SEAT OR SOFA',
    'Each bus is now 💺 SEAT (a seat number for every person, children too) or 🛋️ SOFA (numbered sofas; a family can share one)',
    '1️⃣ Log in → EVENT → BUS PLAN → your city', '2️⃣ EDIT the bus → BUS TYPE: Seat or Sofa; for Sofa write the number of sofas and people per sofa → SAVE BUS',
    '3️⃣ FAMILIES BY BUS: pick the bus and boarding point', '4️⃣ Under the family tap PICK SEAT / PICK SOFA → choose for each person or tap AUTO → SAVE',
    'Taken seats and full sofas cannot be picked. Existing buses start as Seat; families already allotted can get seats now. Families see it on their page and bus WhatsApp.',
    'OPEN: ' + site + '/#busplan',
    '🙏 દરેક બસ માટે SEAT અથવા SOFA પસંદ કરો અને દરેક સભ્ય (બાળકો સહિત) ને સીટ / સોફા નંબર આપો'].join(' · ');
  return { type: 'bseat', tpl: { name: 'evt_bseat', params: [text], who: nm }, text };
}

const BSCH = {};
async function bschMsg(env, k0, origin) {
  const id = String(k0 || ''), r = await regDoc(env, id);
  if (!r || r.going === false) return { skip: 'not coming' };
  const city = busCity(r), L = BSCH[city];
  if (!L) return { skip: 'no bus day plan for this city' };
  let was = false;
  if (!r.bus) { was = !!(await env.DB.prepare("SELECT 1 FROM docs WHERE col = 'regchg' AND id LIKE ? AND json_extract(val, '$.was.bus') = 1 AND json_extract(val, '$.was.going') = 1 LIMIT 1").bind(id + ':%').first()); if (!was) return { skip: 'own car' }; }
  const site = String(TPL_SITE || origin).replace(/\/+$/, ''), link = String(await privLink(env, id, site)).replace('/?k=', '/k/'), n = famSeats(r);
  const out = [`🚌 ⟦EV_U⟧ · ${city} બસ કાર્યક્રમ`, `પ્રિય ${UP(r.name)} પરિવાર,`, '🗓️ ⟦D:2026-12-26:V, d G⟧', ...L,
    '🍛 ⟦CITY_L⟧માં બપોરનું ભોજન, પછી ⟦EVS⟧ સ્થળ પર', '🎉 બસમાં રસ્તામાં મજેદાર રમતો, ઘણી મસ્તી અને નાસ્તો',
    'ચાલો, મસ્તીભરી પરિવાર યાત્રા સાથે વધુ રોમાંચક ⟦EVS⟧ તરફ! 🥳'];
  if (r.bus) out.push(`👨‍👩‍👧 તમારી એન્ટ્રી: ${n} ${n === 1 ? 'વ્યક્તિ' : 'લોકો'} · ⟦ORG⟧ બસ`, '✅ બસમાં સીટ માટે તમારો મુસાફરી પ્લાન તપાસો અને ⟦D:2026-12-23:V d G⟧ સાંજે 5 વાગ્યા પહેલા ફાઇનલ કરો. ફેરફાર હોય તો લિંક ખોલી "Change our plan" દબાવો: ' + link);
  else out.push(`🚗 તમે પહેલાં બસ પસંદ કરી હતી, હવે તમારી એન્ટ્રીમાં પોતાની કાર છે (${n} ${n === 1 ? 'વ્યક્તિ' : 'લોકો'})`, '✅ બસમાં આવવું હોય તો ⟦D:2026-12-23:V d G⟧ સાંજે 5 વાગ્યા પહેલા લિંક ખોલી "Change our plan" માં બસ પસંદ કરો, જેથી સીટ મળી શકે: ' + link);
  const text = out.join(' · ');
  return { type: 'bsch', tpl: { name: 'evt_bsch', params: [text], who: UP(r.name) }, text };
}

let CHR_AT = Date.parse(EVT("2026-12-23T21:00:00")), CHC_CUT = Date.parse(EVT("2026-12-24T12:30:00")), CHC_AT = Date.parse(EVT("2026-12-24T13:00:00")), CHC_MIN = 5; DATE_INIT.push(() => { CHR_AT = Date.parse(EVT("2026-12-23T21:00:00")); CHC_CUT = Date.parse(EVT("2026-12-24T12:30:00")); CHC_AT = Date.parse(EVT("2026-12-24T13:00:00")); CHC_MIN = 5; });

let CHC2_CUT = Date.parse(EVT("2026-12-25T16:30:00")), CHC2_AT = Date.parse(EVT("2026-12-25T17:00:00")); DATE_INIT.push(() => { CHC2_CUT = Date.parse(EVT("2026-12-25T16:30:00")); CHC2_AT = Date.parse(EVT("2026-12-25T17:00:00")); });
const btsCount = async (env, ch, upto) => +(await env.DB.prepare("SELECT COUNT(*) AS n FROM docs WHERE col = 'wall' AND json_extract(val, '$.kind') = 'bts' AND json_extract(val, '$.ch') = ? AND IFNULL(json_extract(val, '$.st'), 'show') != 'hide' AND json_extract(val, '$.ts') <= ?").bind(ch, upto).first('n')) || 0;
async function chCheerAuto(env) {
  if (waSafe(env) || !waMeta(env)) return;
  const now = env.CHC_NOW ? +env.CHC_NOW : Date.now();
  const mk = async (bid, title, L) => {
    const ins = await env.DB.prepare("INSERT OR IGNORE INTO batches (id, kind, title, byname, ts) VALUES (?, 'fam', ?, 'By itself', ?)").bind(bid, title, Date.now()).run();
    if (!ins.meta || !ins.meta.changes) return false;
    const seen = new Set();
    for (let i = 0; i < L.length; i += 40) {
      const st = [];
      for (const x of L.slice(i, i + 40)) { const m = mobileOf(x.m); if (m.length !== 10 || seen.has(m)) continue; seen.add(m);
        st.push(env.DB.prepare('INSERT INTO outbox (batch, mobile, name, reg, ts, due) VALUES (?, ?, ?, 0, ?, 0)').bind(bid, m, String(x.n || ''), Date.now()),
          env.DB.prepare("INSERT OR REPLACE INTO outkey (oid, k, ch) VALUES (last_insert_rowid(), ?, ?)").bind(x.k, x.ch || '')); }
      if (st.length) await env.DB.batch(st);
    }
    await env.DB.prepare('UPDATE batches SET total = (SELECT COUNT(*) FROM outbox WHERE batch = ?1) WHERE id = ?1').bind(bid).run();
    return true;
  };
  if (now >= CHR_AT && now < CHR_AT + 3 * 3600e3 && !(await getMeta(env, 'chc_off'))) {
    const U = ((await env.DB.prepare("SELECT id, name, mobile, chapter FROM users WHERE roles LIKE '%\"perfch\"%'").all()).results || []);
    await mk('chrem_2026-12-23', 'Chapter photos · reminder to the coordinators', U.map(u => ({ k: 'cr|' + u.id, m: u.mobile, n: u.name, ch: u.chapter })));
  }
  if (now >= CHC_AT && now < CHC_AT + 6 * 3600e3 && !(await getMeta(env, 'chc_off'))) {
    if (await env.DB.prepare("SELECT 1 FROM batches WHERE id = 'chc_2026-12-24'").first()) return;
    const L = [];
    for (const ch of CHAPTERS) {
      if (ch === 'ZONE' || (await btsCount(env, ch, CHC_CUT)) < CHC_MIN) continue;
      const R = ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs' AND json_extract(val, '$.chapter') = ?").bind(ch).all()).results || []).map(x => ({ id: x.id, ...jv(x.val) }));
      for (const r of R) { L.push({ k: 'cc|' + ch + '|' + r.id, m: r.mobile, n: r.name, ch }); const sm = spMob(r); if (sm) L.push({ k: 'cc|' + ch + '|' + r.id + '|s', m: sm, n: r.sn || r.name, ch }); }
    }
    if (await mk('chc_2026-12-24', 'Chapter cheer · behind-the-scenes photos', L)) await setMeta(env, 'wa_rush', Date.now() + 45 * 60e3);
  }
  if (now >= CHC2_AT && now < CHC2_AT + 3 * 3600e3 && !(await getMeta(env, 'chc_off'))) {
    if (await env.DB.prepare("SELECT 1 FROM batches WHERE id = 'chc_2026-12-25'").first()) return;
    const done = new Set((((await env.DB.prepare("SELECT DISTINCT k.ch AS ch FROM outbox o JOIN outkey k ON k.oid = o.id WHERE o.batch = 'chc_2026-12-24'").all()).results) || []).map(x => x.ch));
    const L = [];
    for (const ch of CHAPTERS) {
      if (ch === 'ZONE' || done.has(ch) || (await btsCount(env, ch, CHC2_CUT)) < CHC_MIN) continue;
      const R = ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs' AND json_extract(val, '$.chapter') = ?").bind(ch).all()).results || []).map(x => ({ id: x.id, ...jv(x.val) }));
      for (const r of R) { L.push({ k: 'cc|' + ch + '|' + r.id, m: r.mobile, n: r.name, ch }); const sm = spMob(r); if (sm) L.push({ k: 'cc|' + ch + '|' + r.id + '|s', m: sm, n: r.sn || r.name, ch }); }
    }
    if (L.length && await mk('chc_2026-12-25', 'Chapter cheer, round 2 · behind-the-scenes photos', L)) { await setMeta(env, 'wa_rush', Date.now() + 45 * 60e3); await setMeta(env, 'wanext', 0); }
  }
}
async function chcMsg(env, k0, origin) {
  const P = String(k0 || '').split('|'), site = String(TPL_SITE || origin).replace(/\/+$/, '');
  if (P[0] === 'cr2') {
    const u = await env.DB.prepare('SELECT id, name, mobile, chapter FROM users WHERE id = ?').bind(P[1] || '').first();
    if (!u) return { skip: 'login removed' };
    const ch = String(u.chapter || '').toUpperCase(), n = await btsCount(env, ch, Date.now());
    if (n >= CHC_MIN) return { skip: 'already has ' + n + ' photos' };
    const text = ['🎬 ' + UP(u.name) + ' · ' + guCh(ch) + ' ચેપ્ટર', '📸 આજે, ⟦D:2026-12-25:d G⟧ સાંજે 5 વાગ્યે, જે ચેપ્ટરના ઓછામાં ઓછા ' + CHC_MIN + ' ફોટા હશે તેના બધા સભ્યો અને જીવનસાથીને તૈયારીના ફોટા સાથે ચીયર-અપ મેસેજ જશે',
      `તમારી ચેપ્ટરના અત્યાર સુધી ${n} ફોટા છે. કૃપા કરી ${CHC_MIN} કે વધુ ફોટા આજે સાંજે 4:30 પહેલા ઉમેરશો, જેથી તમારી ચેપ્ટર પણ પોતાની ટીમ માટે ચીયર કરી શકે! 👏`,
      'પ્રેક્ટિસ, કોસ્ચ્યુમ, મેક-અપ, ટીમના ફોટા ચાલશે',
      '👉 ' + site + '/?team=' + u.mobile + ' → MY CHAPTER ON STAGE → BEHIND THE SCENES PHOTOS → ADD PHOTOS',
      '🔒 પ્રસ્તુતિનું નામ ક્યાંય દેખાતું નથી, સરપ્રાઇઝ સલામત છે'].join(' · ');
    return { type: 'chc', tpl: { name: 'evt_chc', params: [text], who: UP(u.name) }, text };
  }
  if (P[0] === 'cr') {
    const u = await env.DB.prepare('SELECT id, name, mobile, chapter FROM users WHERE id = ?').bind(P[1] || '').first();
    if (!u) return { skip: 'login removed' };
    const ch = String(u.chapter || '').toUpperCase(), n = await btsCount(env, ch, Date.now());
    const text = ['🎬 ' + UP(u.name) + ' · ' + guCh(ch) + ' ચેપ્ટર', '📸 આવતીકાલે, ⟦D:2026-12-24:d G⟧ બપોરે 1 વાગ્યે, તમારી ચેપ્ટરના બધા સભ્યો અને તેમના જીવનસાથીને તમારી તૈયારીના ફોટા સાથે ચીયર-અપ મેસેજ જશે',
      `અત્યાર સુધી ${n} ફોટા ઉમેરાયા છે. ઓછામાં ઓછા ${CHC_MIN} ફોટા ⟦D:2026-12-24:d G⟧ બપોરે 12:30 પહેલા ઉમેરશો તો જ મેસેજ જશે`,
      'પ્રેક્ટિસ, કોસ્ચ્યુમ, મેક-અપ, ટીમના ફોટા ઉમેરો, જેથી તમારી ચેપ્ટર તમારા માટે ચીયર કરી શકે! 👏',
      '👉 ' + site + '/?team=' + u.mobile + ' → MY CHAPTER ON STAGE → BEHIND THE SCENES PHOTOS → ADD PHOTOS',
      '🔒 પ્રસ્તુતિનું નામ ક્યાંય દેખાતું નથી, સરપ્રાઇઝ સલામત છે'].join(' · ');
    return { type: 'chc', tpl: { name: 'evt_chc', params: [text], who: UP(u.name) }, text };
  }
  const ch = String(P[1] || ''), id = P[2] || '', sp = P[3] === 's', r = await regDoc(env, id);
  if (!r) return { skip: 'the entry was removed' };
  const A = (await wallAll(env)).filter(p => p.kind === 'bts' && p.ch === ch && p.st === 'show');
  if (A.length < CHC_MIN) return { skip: 'photos were removed' };
  const link = String(await privLink(env, id, site)).replace('/?k=', '/k/') + '#cheer', nm = UP(sp ? (r.sn || r.name) : r.name);
  const out = ['🎉 ' + guCh(ch) + ' ચેપ્ટર · ⟦EV_U⟧', `પ્રિય ${nm},`, `આપણી ચેપ્ટરની ટીમ ⟦D:2026-12-26:d G⟧ના સ્ટેજ માટે દિલથી તૈયારી કરી રહી છે! 💃🕺 તેમની તૈયારીના ${A.length} ખાસ ફોટા જુઓ 📸`,
    '👉 બધા ફોટા અહીં: ' + link];
  if (r.going === false) out.push(Date.now() < CHC2_CUT - 16 * 3600e3 ? 'તમે હજી આવી શકો છો! ⟦D:2026-12-24:d G⟧ રાત સુધી લિંક ખોલી "We can come now" દબાવો 🙏' : 'આપણી ટીમને શુભેચ્છા પાઠવો, તેમનો જોશ વધારો! 👏');
  else out.push('⟦D:2026-12-26:d G⟧ે તાળીઓ અને ચીયર્સથી આપણી ટીમનો જોશ વધારીએ! 👏🔥');
  out.push('📅 ⟦D:2026-12-26:V, d G⟧ · ⟦VENUE⟧, ⟦CITY_L⟧', '🔒 ફક્ત તમારા પરિવાર માટે');
  const text = out.join(' · ');
  return { type: 'chc', tpl: { name: 'evt_chc', params: [text], who: nm, img: '/api/img/' + A[0].id + '.jpg' }, text };
}
async function plogMsg(env, k0, origin) {
  const [, uid, part] = String(k0 || '').split('|');
  const u = await env.DB.prepare('SELECT id, name, mobile, chapter, roles FROM users WHERE id = ?').bind(uid || '').first();
  if (!u) return { skip: 'login removed' };
  const scr = String(u.roles || '').includes('screen');
  if (!scr && !String(u.roles || '').includes('perfch')) return { skip: 'not a coordinator now' };
  const me = UP(u.name), gc = guCh(u.chapter), site = String(TPL_SITE || origin).replace(/\/+$/, '');
  let text;
  if (scr && part === '1') {
    const pw = String((await getMeta(env, 'perf_pin_tx')) || '').trim();
    if (!pw) return { skip: 'no password set for the send' };
    text = [me, '🎬 ⟦ORG⟧ ⟦EV_U⟧ · તમારું લોગિન તૈયાર છે ✅', 'ભૂમિકા: STAGE SCREEN (PPT) COORDINATOR · પ્રેક્ષક મતદાન અને લકી ડ્રો',
      '🔗 લોગિન લિંક: ' + site + '/?team=' + u.mobile, '📱 મોબાઇલ: ' + u.mobile, '🔑 પાસવર્ડ: ' + pw,
      'આ પાસવર્ડ ફક્ત તમારા માટે છે, કૃપા કરી કોઈને ફોરવર્ડ ન કરશો 🙏'].join(' · ');
  } else if (scr) {
    text = [me, '🎬 ⟦D:2026-12-26:d G⟧ે LED સ્ક્રીન પર તમારું કામ:', '1️⃣ LED લેપટોપ પર લોગિન કરો → EVENT DAY → STAGE SCREEN → LIVE VOTING SCREEN ખોલો, ડબલ-ક્લિક કરી ફુલ સ્ક્રીન કરો',
      '2️⃣ દરેક પ્રસ્તુતિ પછી, ફોન કે બીજા લેપટોપથી પ્રસ્તુતિ પસંદ કરી START VOTING (બે વાર ટેપ): 45 સેકન્ડ સુધી પ્રેક્ષકો QR સ્કેન કરી 1 થી 10 રેટિંગ આપશે, પછી પરિણામ સ્ક્રીન પર આવશે',
      '3️⃣ અંતે સ્ક્રીન પર F દબાવો: BEST PERFORMANCE, SPACE દબાવી એક પછી એક રિવીલ, વિજેતા હોસ્ટ જાહેર કરશે',
      '4️⃣ લકી ડ્રો: સ્ક્રીન પર D દબાવો, પછી RUN THE LUCKY DRAW (બે વાર ટેપ)',
      '🗓️ ⟦D:2026-12-25:d G⟧ે પંકજભાઈ વસાણી સાથે LED પર એક ટ્રાયલ જરૂર કરો 👏'].join(' · ');
  } else if (part === '1') {
    const pw = String((await getMeta(env, 'perf_pin_tx')) || '').trim();
    if (!pw) return { skip: 'no password set for the send' };
    text = [me, '🎭 ⟦ORG⟧ ⟦EV_U⟧ · તમારું લોગિન તૈયાર છે ✅', 'ભૂમિકા: ' + gc + ' ચેપ્ટર · CHAPTER PERFORMANCE COORDINATOR',
      '🔗 લોગિન લિંક: ' + site + '/?team=' + u.mobile, '📱 મોબાઇલ: ' + u.mobile, '🔑 પાસવર્ડ: ' + pw,
      'આ પાસવર્ડ ફક્ત તમારા માટે છે, કૃપા કરી કોઈને ફોરવર્ડ ન કરશો 🙏'].join(' · ');
  } else {
    text = [me, '🎭 ⟦EV_U⟧ માં તમે શું કરી શકો:', '1️⃣ ' + gc + ' ચેપ્ટર માટે એક પ્રસ્તુતિ (14 મિનિટ સુધી) અથવા બે પ્રસ્તુતિ (7 + 7 મિનિટ) બનાવો, નામ ગુજરાતી કે અંગ્રેજીમાં',
      '2️⃣ ચેપ્ટરના આવનાર સભ્યો, જીવનસાથી અને બાળકોને કલાકાર તરીકે પસંદ કરો, તેમને તરત WhatsApp જશે',
      '3️⃣ નામ ચેપ્ટરને બતાવો કે સ્ટેજ સુધી સરપ્રાઇઝ રાખો', '4️⃣ આખી ચેપ્ટરને ચિયર કરવા ઉત્સાહનો WhatsApp મોકલો',
      '⏰ સ્ટેજ પરનો ક્રમ અને સમય પંકજભાઈ વસાણી નક્કી કરશે', 'લોગિન પછી EVENT → MY CHAPTER ON STAGE ખોલો 👏'].join(' · ');
  }
  return { type: 'plog', tpl: { name: 'evt_plog', params: [text], who: me }, text };
}
async function pinMsg(env, k0, o, origin) {
  const [, gid, , rid, w] = String(k0 || '').split('|');
  const g = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'pgrp' AND id = ?").bind(gid || '').first('val')), r = await regDoc(env, rid);
  if (!g.name) return { skip: 'the performance was removed' };
  if (!r || r.going === false) return { skip: 'not coming' };
  const who = (g.mem || []).map(pgKey).filter(p => p && p.rid === rid).map(p => pgName(r, p)).filter(Boolean);
  if (!who.length) return { skip: 'no longer in the performance' };
  const R = await runNow(env);
  const sl = pgSlot(R, g, gid, Date.now(), !!(env.EV_TEST || istDay() >= EV_DAY)), ch = pgCh(gid) || r.chapter, link = String(await privLink(env, rid, TPL_SITE || origin)).replace('/?k=', '/k/');
  const me = UP(w === 's' ? (r.sn || r.name) : r.name);
  const text = [me, '🎭 અભિનંદન! ⟦ORG⟧ ⟦EV_U⟧ માં તમે સ્ટેજ પર છો', 'પ્રસ્તુતિ: “' + g.name + '” · ' + guCh(ch) + ' ચેપ્ટર · ' + (+g.min || 0) + ' મિનિટ',
    'તમારા પરિવારમાંથી: ' + who.map(UP).join(', '), sl ? '⏰ સ્ટેજ પર ક્રમ #' + sl.no + (sl.at ? ', આશરે ' + atTxt(sl.at) : '') : '⏰ સ્ટેજ પરનો ક્રમ અને સમય જલ્દી જણાવીશું',
    '🔗 તમારી પ્રસ્તુતિ અને સમય તમારી લિંક પર: ' + link, 'તૈયારી માટે ખૂબ શુભેચ્છાઓ! 👏'].join(' · ');
  const tp = { name: 'evt_pin', params: [text], who: me };
  return { type: 'pin', tpl: tp, text };
}

function hypeLine(ch, G) {
  const L = pgIds(ch).map(id => G[id]).filter(g => g && g.name && (g.mem || []).length);
  if (!L.length) return '';
  const n = new Set(L.flatMap(g => g.mem)).size, gc = guCh(ch), op = L.filter(g => g.reveal), q = x => '“' + x.name + '”';
  let what;
  if (L.length === 1) what = op.length ? 'આપણી ' + gc + ' ચેપ્ટર ⟦ORG⟧ ⟦EV_U⟧ ના સ્ટેજ પર ' + q(L[0]) + ' રજૂ કરશે! 🎉' : 'આપણી ' + gc + ' ચેપ્ટર ⟦ORG⟧ ⟦EV_U⟧ ના સ્ટેજ પર એક સરપ્રાઇઝ પ્રસ્તુતિ લઈને આવી રહી છે, નામ સ્ટેજ પર જ ખુલશે! 🤫';
  else if (op.length === 2) what = 'આપણી ' + gc + ' ચેપ્ટર ⟦ORG⟧ ⟦EV_U⟧ ના સ્ટેજ પર બે પ્રસ્તુતિઓ રજૂ કરશે: ' + q(L[0]) + ' અને ' + q(L[1]) + '! 🎉';
  else if (op.length === 1) what = 'આપણી ' + gc + ' ચેપ્ટર ⟦ORG⟧ ⟦EV_U⟧ ના સ્ટેજ પર બે પ્રસ્તુતિઓ રજૂ કરશે: ' + q(op[0]) + ' અને એક સરપ્રાઇઝ પ્રસ્તુતિ! 🎉🤫';
  else what = 'આપણી ' + gc + ' ચેપ્ટર ⟦ORG⟧ ⟦EV_U⟧ ના સ્ટેજ પર બે સરપ્રાઇઝ પ્રસ્તુતિઓ લઈને આવી રહી છે, નામ સ્ટેજ પર જ ખુલશે! 🤫';
  return [what, 'આપણી ચેપ્ટરના ' + n + ' કલાકારો દિલથી તૈયારી કરી રહ્યા છે 💪', '⟦D:2026-12-26:d G⟧ે તાળીઓ, ચિયર્સ અને પૂરા જોશ સાથે તેમનો ઉત્સાહ વધારવા તૈયાર રહો! 📣👏', 'ચાલો, ' + ch + ' માટે સૌથી જોરદાર ચિયર કરીએ!'].join(' · ');
}

const VOTE_SEC = 45;

const EVK = ['pa', 'cr', 'en', 'ps', 'tu'];

const EVJ = ['cr', 'en', 'ps'];
let EV_OFF = new Set();
const isOff = me => !!me && EV_OFF.has(me.id);

let EV_RES = new Set();
const isRes = me => !!me && EV_RES.has(me.id);
const isEval = me => !!me && me.roles.includes('jury');
async function evalOffDocs(env) {
  const o = { tu: {}, pa: {} };
  for (const r of (((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'evoff'").all()).results) || [])) {
    const v = jv(r.val), i = String(r.id); if (i.startsWith('tu:')) o.tu[i.slice(3)] = v; else if (i.startsWith('pa:')) o.pa[i.slice(3)] = v;
  }
  return o;
}
async function evalPart(env, off) {
  const regs = (((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs' AND id != 'r_zone_test-family'").all()).results) || []).map(r => ({ id: r.id, ...jv(r.val) }));
  const coming = new Map(regs.filter(r => r.going !== false && r.going !== 0).map(r => [r.id, String(r.chapter || '').toUpperCase()]));
  const on = {};
  for (const g of (((await env.DB.prepare("SELECT val FROM docs WHERE col = 'pgrp'").all()).results) || []).map(r => jv(r.val))) {
    for (const p of (Array.isArray(g.mem) ? g.mem : [])) { const rid = String(p).split('~')[0], ch = coming.get(rid); if (ch) (on[ch] = on[ch] || new Set()).add(rid); }
  }
  const P = {};
  for (const ch of CHAPTERS) {
    if (ch === 'ZONE') continue;
    const fc = [...coming.values()].filter(c => c === ch).length, fon = on[ch] ? on[ch].size : 0, auto = fc ? r2(20 * Math.min(1, fon / fc)) : 0;
    const ov = off.pa[ch] && typeof off.pa[ch].v === 'number' ? off.pa[ch] : null;
    P[ch] = { ch, fc, fon, pct: fc ? Math.round(100 * fon / fc) : 0, auto, ov: ov ? ov.v : null, by: ov ? ov.by : '', v: ov ? ov.v : auto };
  }
  return P;
}
const r2 = x => Math.round(x * 100) / 100;
async function evalSlots(env) {
  const run = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'run' AND id = 'list'").first('val')), G = await pgAll(env), out = [], seen = new Set();
  for (const it of (Array.isArray(run.items) ? run.items : [])) {
    if (it.k !== 'perf' || !it.u || seen.has(it.u)) continue;
    const g = G[it.u]; if (g && g.kind === 'filler') continue;
    const uc = unitChapters(it.u)[0], ch = (g && g.ch) || pgCh(it.u) || (CHAPTERS.has(uc) ? uc : '');
    if (!CHAPTERS.has(ch)) continue;
    seen.add(it.u);
    let name = String((g && g.name) || it.t || '').trim();
    const px = new RegExp('^' + ch + '\\s*:\\s*', 'i'); if (px.test(name) && name.replace(px, '')) name = name.replace(px, '');
    out.push({ u: it.u, name, ch, city: CITY_OF[ch] || '', at: it.at || '', min: +it.min || 0 });
  }
  const n = {}; out.forEach(s => { n[s.ch] = (n[s.ch] || 0) + 1; });
  const k = {}; out.forEach((s, i) => { k[s.ch] = (k[s.ch] || 0) + 1; s.no = i + 1; s.of = n[s.ch]; s.part = k[s.ch]; s.mx = r2(20 / n[s.ch]); });
  return out;
}
async function evalRows(env) { return (((await env.DB.prepare("SELECT val FROM docs WHERE col = 'eval'").all()).results) || []).map(r => jv(r.val)).filter(r => r && r.u && r.m); }
async function evalResults(env, S, rows, off, P) {
  S = S || await evalSlots(env); rows = rows || await evalRows(env); off = off || await evalOffDocs(env); P = P || await evalPart(env, off);
  const by = {}; rows.forEach(r => (by[r.u] = by[r.u] || []).push(r));
  const C = {};
  for (const s of S) {
    const L = by[s.u] || [], av = {}; EVJ.forEach(q => { av[q] = L.length ? L.reduce((a, r) => a + (+r.m[q] || 0), 0) / L.length : 0; });
    av.pa = P[s.ch] ? P[s.ch].v / s.of : 0;
    const t = off.tu[s.u]; av.tu = t && typeof t.v === 'number' ? t.v : 0;
    const tot = EVK.reduce((a, q) => a + av[q], 0);
    const c = C[s.ch] || (C[s.ch] = { ch: s.ch, city: s.city, names: [], slots: [], k: Object.fromEntries(EVK.map(q => [q, 0])), score: 0, full: true, part: P[s.ch] || null });
    c.names.push(s.name);
    c.slots.push({ u: s.u, name: s.name, mx: s.mx, n: L.length, tu: t ? t.v : null, tot: r2(tot), who: L.map(r => ({ judge: r.judge, t: r2(EVJ.reduce((a, q) => a + (+r.m[q] || 0), 0)) })) });
    EVK.forEach(q => { c.k[q] += av[q]; }); c.score += tot; if (!L.length || !t) c.full = false;
  }
  const out = Object.values(C).map(c => ({ ...c, score: r2(c.score), k: Object.fromEntries(EVK.map(q => [q, r2(c.k[q])])) }));
  out.sort((a, b) => b.score - a.score || b.k.cr - a.k.cr || b.k.en - a.k.en);
  let rk = 0, pv = null; out.forEach((c, i) => { if (pv === null || c.score !== pv) rk = i + 1; pv = c.score; c.rank = rk; });
  return out;
}
const evalLocked = async env => +(await env.DB.prepare("SELECT v FROM meta WHERE k = 'eval_lock'").first('v')) || 0;
async function evalApi(req, env, url, M, me) {
  if (!me) return err('session_expired', 'Log in as the team.', 401);
  const now = Date.now(), lock = await evalLocked(env);
  if (M === 'GET' && url.searchParams.get('m') === 'top3') {
    if (!canShow(me)) return err('not_allowed', 'Only the stage screen login.', 403);
    if (!lock) return json({ locked: false }, 200, { 'cache-control': 'no-store' });
    const R = (await evalResults(env)).filter(c => c.rank <= 3).map(c => ({ rank: c.rank, ch: c.ch, city: c.city, names: c.names, score: c.score }));
    return json({ locked: true, top: R }, 200, { 'cache-control': 'no-store' });
  }
  const judge = isEval(me), offi = isOff(me), resv = isRes(me);
  if (!judge && !offi && !resv && !me.admin) return err('not_allowed', 'Only the evaluators and ZA / CA open this.', 403);
  if (M === 'GET') {
    const S = await evalSlots(env), rows = await evalRows(env), o = { slots: S, judge: judge ? 1 : 0, off: offi ? 1 : 0, lock: lock ? 1 : 0, admin: me.admin ? 1 : 0, now };
    if (judge) { o.mine = {}; rows.filter(r => r.uid === me.id).forEach(r => { o.mine[r.u] = { m: Object.fromEntries(EVJ.map(q => [q, r.m[q]])), ts: r.ts }; }); }
    if (offi || resv) { const off = await evalOffDocs(env); o.part = Object.values(await evalPart(env, off)); o.tu = Object.fromEntries(Object.entries(off.tu).map(([u, t]) => [u, { v: t.v, by: t.by }])); }
    if (resv) o.res = await evalResults(env, S, rows);
    if (me.admin || resv) {
      const J = ((await env.DB.prepare("SELECT id, name FROM users WHERE roles LIKE '%\"jury\"%' ORDER BY name").all()).results) || [];
      o.judges = J.map(j => ({ name: j.name, done: rows.filter(r => r.uid === j.id && S.some(s => s.u === r.u)).length, of: S.length }));
    }
    return json(o, 200, { 'cache-control': 'no-store' });
  }
  const b = await readJson(req) || {};
  if (b.act === 'lock') {
    if (!me.admin) return err('not_allowed', 'Only ZA / CA lock the marks.', 403);
    await env.DB.prepare("INSERT INTO meta (k, v) VALUES ('eval_lock', ?1) ON CONFLICT(k) DO UPDATE SET v = ?1").bind(b.on ? now : 0).run();
    return json({ ok: true, lock: b.on ? 1 : 0 });
  }
  if (b.act === 'tu' || b.act === 'pa') {
    if (!offi) return err('not_allowed', 'Only the official timekeepers give this point.', 403);
    if (lock) return err('failed_precondition', 'The marks are locked by ZA / CA.', 409);
    const put = (id, v) => env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('evoff', ?1, ?2, ?3) ON CONFLICT(col, id) DO UPDATE SET val = ?2, ts = ?3").bind(id, JSON.stringify(v), now).run();
    if (b.act === 'tu') {
      const s = (await evalSlots(env)).find(x => x.u === String(b.u || ''));
      if (!s) return err('invalid_argument', 'Pick the performance.', 400);
      const v = b.v;
      if (typeof v !== 'number' || !(v >= 0 && v <= s.mx) || Math.round(v * 2) !== v * 2) return err('invalid_argument', `Time used is 0 to ${s.mx} here.`, 400);
      await put('tu:' + s.u, { v, by: me.name, ts: now });
      return json({ ok: true, v });
    }
    const ch = String(b.ch || '').toUpperCase();
    if (!CHAPTERS.has(ch) || ch === 'ZONE') return err('invalid_argument', 'Pick the chapter.', 400);
    if (b.v === null) { await env.DB.prepare("DELETE FROM docs WHERE col = 'evoff' AND id = ?").bind('pa:' + ch).run(); return json({ ok: true, auto: true }); }
    const v = b.v;
    if (typeof v !== 'number' || !(v >= 0 && v <= 20) || Math.round(v * 2) !== v * 2) return err('invalid_argument', 'Participation is 0 to 20.', 400);
    await put('pa:' + ch, { v, by: me.name, ts: now });
    return json({ ok: true, v });
  }
  if (!judge) return err('not_allowed', 'Only the evaluators give marks.', 403);
  if (lock) return err('failed_precondition', 'The marks are locked by ZA / CA.', 409);
  const S = await evalSlots(env), s = S.find(x => x.u === String(b.u || ''));
  if (!s) return err('invalid_argument', 'Pick the performance.', 400);
  const m = b.m;
  if (!m || typeof m !== 'object' || Array.isArray(m) || EVJ.some(q => !Object.prototype.hasOwnProperty.call(m, q))) return err('invalid_argument', 'Give marks for all 3 points.', 400);
  for (const q of EVJ) { const v = m[q]; if (typeof v !== 'number' || !(v >= 0 && v <= s.mx) || Math.round(v * 2) !== v * 2) return err('invalid_argument', `Marks are 0 to ${s.mx} for each point here.`, 400); }
  const v = { uid: me.id, judge: me.name, u: s.u, ch: s.ch, m: Object.fromEntries(EVJ.map(q => [q, m[q]])), ts: now };
  await env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('eval', ?1, ?2, ?3) ON CONFLICT(col, id) DO UPDATE SET val = ?2, ts = ?3").bind(me.id + '__' + s.u, JSON.stringify(v), now).run();
  return json({ ok: true, tot: r2(EVJ.reduce((a, q) => a + m[q], 0)) });
}
const canShow = me => !!me && me.views.includes('stagescreen');
const voteLive = async env => jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'vote' AND id = 'live'").first('val'));
async function voteAgg(env, pid) {
  const rows = ((await env.DB.prepare('SELECT s, COUNT(*) AS n FROM votes WHERE pid = ? GROUP BY s').bind(pid || '').all()).results) || [];
  const dist = Array(10).fill(0); let n = 0, sum = 0;
  for (const r of rows) { const k = +r.s; if (k >= 1 && k <= 10) { dist[k - 1] = +r.n; n += +r.n; sum += k * +r.n; } }
  return { n, sum, avg: n ? Math.round(sum / n * 100) / 100 : 0, dist };
}

async function liveAgg(env, L, now) {
  if (now <= +L.end + 4000) return voteAgg(env, L.pid);
  if (L.agg && +L.aggAt > +L.end) return L.agg;
  const a = await voteAgg(env, L.pid), P = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'vote' AND id = ?").bind('p:' + L.pid).first('val'));
  L.agg = a; L.aggAt = now;
  await env.DB.batch([env.DB.prepare("UPDATE docs SET val = ?, ts = ? WHERE col = 'vote' AND id = 'live'").bind(JSON.stringify(L), now),
    env.DB.prepare("UPDATE docs SET val = ?, ts = ? WHERE col = 'vote' AND id = ?").bind(JSON.stringify({ ...P, n: a.n, sum: a.sum, avg: a.avg, sat: now }), now, 'p:' + L.pid)]);
  return a;
}
async function voteApi(req, env, url, M) {
  const L = await voteLive(env), now = Date.now(), on = !!L.pid && now <= (+L.end || 0);
  if (M === 'GET') {
    const vid = String(url.searchParams.get('vid') || '');
    const mine = on && /^[A-Za-z0-9_-]{12,40}$/.test(vid) ? await env.DB.prepare('SELECT s FROM votes WHERE pid = ? AND vid = ?').bind(L.pid, vid).first('s') : null;
    return json({ on, pid: L.pid || '', name: L.name || '', ch: L.ch || '', end: +L.end || 0, sec: +L.sec || VOTE_SEC, now, mine: mine || 0 }, 200, { 'cache-control': 'no-store' });
  }
  const b = (await readJson(req)) || {}, vid = String(b.vid || ''), sc = Math.floor(+b.s);
  if (!/^[A-Za-z0-9_-]{12,40}$/.test(vid)) return err('invalid_argument', 'Open the voting page again.', 400);
  if (!(sc >= 1 && sc <= 10)) return err('invalid_argument', 'Pick a rating from 1 to 10.', 400);

  if (!L.pid || String(b.pid || '') !== L.pid || now > (+L.end || 0) + 1500) return err('failed_precondition', 'The voting for this performance is closed.', 409);
  const k = 'vote:' + ipOf(req) + ':' + L.pid;
  if (await overLimit(env, k, 400, 30 * 60e3)) return err('locked', 'Too many votes from this network.', 429);
  await hit(env, k, 30 * 60e3);
  await env.DB.prepare('INSERT INTO votes (pid, vid, s, ts) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(pid, vid) DO UPDATE SET s = ?3, ts = ?4').bind(L.pid, vid, sc, now).run();
  return json({ ok: true, s: sc, pid: L.pid, end: +L.end });
}

async function votePerfs(env) {
  const run = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'run' AND id = 'list'").first('val')), G = await pgAll(env), out = [], seen = new Set();
  for (const it of (Array.isArray(run.items) ? run.items : [])) {
    if (it.k !== 'perf' && !it.u) continue;
    const g = it.u ? G[it.u] : null; if (g && g.kind === 'filler') continue;
    const pid = it.u || it.id; if (seen.has(pid)) continue; seen.add(pid);
    out.push({ pid, name: (g && g.name) || it.t || '', ch: (g && (g.ch || pgCh(it.u))) || '', at: it.at || '' });
  }
  for (const [id, g] of Object.entries(G)) if (g && g.name && g.kind !== 'filler' && !seen.has(id)) { seen.add(id); out.push({ pid: id, name: g.name, ch: g.ch || pgCh(id) || '', at: '' }); }
  return out;
}
async function voteResults(env, L, la) {
  const out = [];
  for (const x of (((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'vote' AND id LIKE 'p:%'").all()).results) || [])) {
    const pid = x.id.slice(2), P = jv(x.val);

    const live = L && L.pid === pid;
    let a = live && la ? la : P.sat && (live ? +P.sat > +L.end : true) ? P : null;
    if (!a) { a = await voteAgg(env, pid); if (!live) await env.DB.prepare("UPDATE docs SET val = ?, ts = ? WHERE col = 'vote' AND id = ?").bind(JSON.stringify({ ...P, n: a.n, sum: a.sum, avg: a.avg, sat: Date.now() }), Date.now(), x.id).run(); }
    if (a.n) out.push({ pid, name: P.name || pid, ch: P.ch || '', n: +a.n, sum: +a.sum, avg: +a.avg });
  }
  return out.sort((a, b) => b.avg - a.avg || b.n - a.n || b.sum - a.sum);
}

const DRAW_SKIP = [];
const drawSkipName = n => DRAW_SKIP.includes(UP(n).replace(/\s+/g, ' ').trim());
async function drawWins(env) { return (((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'draw' AND id LIKE 'w%' ORDER BY id").all()).results) || []).map(x => ({ id: x.id, ...jv(x.val) })); }
let DPOOL = null;
async function drawCount(env, W) { const k = W.length + ':' + W.filter(w => w.away).length; if (DPOOL && DPOOL.k === k && Date.now() - DPOOL.at < 30e3) return DPOOL.n; const n = (await drawPool(env, W)).length; DPOOL = { k, n, at: Date.now() }; return n; }
async function drawPool(env, W) {
  const won = new Set(W.map(w => w.rid));
  const rows = ((await env.DB.prepare(`SELECT d.id, d.val FROM docs d JOIN docs c ON c.col = 'chk' AND c.id = d.id AND json_extract(c.val, '$.a') IS NOT NULL
    WHERE d.col = 'regs' AND IFNULL(json_extract(d.val, '$.going'), 1) != 0`).all()).results) || [];
  return rows.map(x => ({ id: x.id, ...jv(x.val) })).filter(r => r.id !== TEST_ID && !r.id.startsWith('r_zone_') && CHAPTERS.has(r.chapter) && !drawSkipName(r.name) && !won.has(r.id));
}
const drawCard = r => ({ rid: r.id, name: UP(r.name), sn: r.spouse && r.sn ? UP(r.sn) : '', kids: (Array.isArray(r.kids) ? r.kids : []).map(k => UP(k && k.n)).filter(Boolean), ch: r.chapter, city: r.city || '' });
async function showApi(req, env, me, url, M) {
  if (!canShow(me)) return err('not_allowed', 'Only the event host or the stage screen (PPT) coordinator runs the screen.', 403);
  const now = Date.now();
  if (M === 'GET') {
    const m = url.searchParams.get('m') || 'vote', o = { now };
    const L = m === 'pool' ? {} : await voteLive(env), la = L.pid && m !== 'draw' ? await liveAgg(env, L, now) : null;
    if (m === 'vote' || m === 'ctl') { o.live = L.pid ? { ...L, agg: undefined, on: now <= +L.end } : null; if (L.pid) o.agg = la; }
    if (m === 'final' || m === 'ctl') o.res = await voteResults(env, L, la);
    if (m === 'ctl') { o.perfs = await votePerfs(env); o.sec = VOTE_SEC; }
    if (m === 'draw' || m === 'ctl') {
      const W = await drawWins(env), D = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'draw' AND id = 'live'").first('val'));
      o.draw = { live: D.wid ? { ...(W.find(w => w.id === D.wid) || {}), at: +D.at || 0 } : null, wins: m === 'ctl' ? W : undefined, n: await drawCount(env, W), skip: m === 'ctl' ? DRAW_SKIP : undefined };
    }

    if (m === 'pool') { const W = await drawWins(env), P = await drawPool(env, W), won = W.map(w => ({ n: w.name, ch: w.ch })); o.pool = [...P.map(r => ({ n: UP(r.name), ch: r.chapter })), ...won].slice(0, 400); }
    return json(o, 200, { 'cache-control': 'no-store' });
  }
  const b = (await readJson(req)) || {}, a = String(b.a || '');
  if (a === 'start') {
    const P = await votePerfs(env), p = P.find(x => x.pid === String(b.pid || ''));
    if (!p) return err('invalid_argument', 'Pick the performance.', 400);
    const L = await voteLive(env);
    if (L.pid && L.pid !== p.pid && now <= +L.end) return err('failed_precondition', 'The voting for ' + L.name + ' is still open. Stop it first.', 409);
    const sec = Math.max(15, Math.min(180, Math.floor(+b.sec || VOTE_SEC)));
    const v = { pid: p.pid, name: p.name, ch: p.ch, sec, t0: now, end: now + sec * 1000, by: me.name };
    await env.DB.batch([
      env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('vote', 'live', ?1, ?2) ON CONFLICT(col, id) DO UPDATE SET val = ?1, ts = ?2").bind(JSON.stringify(v), now),
      env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('vote', ?1, ?2, ?3) ON CONFLICT(col, id) DO UPDATE SET val = ?2, ts = ?3").bind('p:' + p.pid, JSON.stringify({ name: p.name, ch: p.ch, at: now, by: me.name }), now)]);
    return json({ ok: true, live: { ...v, on: true } });
  }
  if (a === 'stop') {
    const L = await voteLive(env); if (!L.pid || now > +L.end) return json({ ok: true });
    L.end = now; L.stopBy = me.name;
    await env.DB.prepare("UPDATE docs SET val = ?, ts = ? WHERE col = 'vote' AND id = 'live'").bind(JSON.stringify(L), now).run();
    return json({ ok: true });
  }
  if (a === 'draw') {
    const W = await drawWins(env), P = await drawPool(env, W); DPOOL = null;
    if (!P.length) return err('failed_precondition', 'No checked-in family is left for the draw.', 400);
    const u = new Uint32Array(1); let i; do { crypto.getRandomValues(u); i = u[0]; } while (i >= 4294967296 - (4294967296 % P.length)); i %= P.length;
    const n = W.length + 1, wid = 'w' + String(n).padStart(3, '0');
    const w = { n, ...drawCard(P[i]), prize: String(b.prize || '').replace(/\s+/g, ' ').trim().slice(0, 60), pool: P.length, at: now, by: me.name };
    await env.DB.batch([
      env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('draw', ?1, ?2, ?3)").bind(wid, JSON.stringify(w), now),
      env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('draw', 'live', ?1, ?2) ON CONFLICT(col, id) DO UPDATE SET val = ?1, ts = ?2").bind(JSON.stringify({ wid, at: now }), now)]);
    return json({ ok: true, win: { id: wid, ...w } });
  }
  if (a === 'away') {

    const id = String(b.wid || ''); if (!/^w\d{3}$/.test(id)) return err('invalid_argument', 'Pick the winner.', 400);
    const w = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'draw' AND id = ?").bind(id).first('val')); if (!w.rid) return err('not_found', 'Not found.', 404);
    w.away = !w.away; w.awayBy = me.name;
    await env.DB.prepare("UPDATE docs SET val = ?, ts = ? WHERE col = 'draw' AND id = ?").bind(JSON.stringify(w), now, id).run();
    return json({ ok: true, away: w.away });
  }
  if (a === 'blank') {
    await env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('draw', 'live', ?1, ?2) ON CONFLICT(col, id) DO UPDATE SET val = ?1, ts = ?2").bind(JSON.stringify({ wid: '', at: now }), now).run();
    return json({ ok: true });
  }
  return err('invalid_argument', 'Unknown action.', 400);
}

const WALL_MAX = 15, WALL_BTS_MAX = 60, WALL_FULL = 1200000, WALL_TH = 120000;
let WALLC = { at: 0, L: null };
const wallHex = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, '0')).join('');
const isJpg = u => u.length > 1500 && u[0] === 0xFF && u[1] === 0xD8;
async function wallAll(env) {
  return (((await env.DB.prepare("SELECT id, val, ts FROM docs WHERE col = 'wall' ORDER BY ts DESC LIMIT 3000").all()).results) || []).map(x => ({ id: x.id, ...jv(x.val) }));
}
const wallPub = p => ({ id: p.id, k: p.kind, who: p.who || '', fam: p.fam || '', ch: p.ch || '', w: +p.w || 0, h: +p.h || 0, ts: +p.ts || 0, cap: p.cap || '', role: p.role || '', top: p.top ? 1 : 0 });

const TEAM_IMPORT = [];
async function teamImport(env, origin) {
  return;
  if (await getMeta(env, 'team_imp_gift')) return;
  await setMeta(env, 'team_imp_gift', Date.now());
  const u = await env.DB.prepare("SELECT id, name, chapter FROM users WHERE id = 'u_rs8UgRuQN_25'").first();
  if (!u) return;
  for (const [n, x] of TEAM_IMPORT.entries()) {
    const get = async p => { const r = await env.ASSETS.fetch(new Request(origin + p)); return r.ok ? new Uint8Array(await r.arrayBuffer()) : null; };
    const full = await get(x.f), th = await get(x.t);
    if (!full || !th || !isJpg(full) || !isJpg(th)) continue;
    const now = Date.now() + n, id = 'w' + wallHex(), wh = jpgSize(full);
    const v = { kind: 'team', uid: u.id, who: UP(u.name), fam: '', ch: u.chapter || '', role: x.role, st: 'show', w: wh[0], h: wh[1], cap: x.cap, ts: now, imp: x.key };
    await env.DB.batch([
      env.DB.prepare('INSERT INTO blobs (k, type, data, ts) VALUES (?, ?, ?, ?)').bind(id, 'image/jpeg', full, now),
      env.DB.prepare('INSERT INTO blobs (k, type, data, ts) VALUES (?, ?, ?, ?)').bind(id + 't', 'image/jpeg', th, now),
      env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('wall', ?, ?, ?)").bind(id, JSON.stringify(v), now)]);
  }
  WALLC = { at: 0, L: null };
}

function jpgSize(b) {
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xFF) { i++; continue; }
    const m = b[i + 1], len = (b[i + 2] << 8) | b[i + 3];
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return [(b[i + 7] << 8) | b[i + 8], (b[i + 5] << 8) | b[i + 6]];
    i += 2 + len;
  }
  return [0, 0];
}
async function wallShown(env) {
  if (WALLC.L && Date.now() - WALLC.at < 12e3) return WALLC.L;

  const L = (await wallAll(env)).filter(p => p.st !== 'hide').map(wallPub);
  WALLC = { at: Date.now(), L };
  return L;
}
async function wallUp(req, env, me) {
  if (+(req.headers.get('content-length') || 0) > 1500000) return err('too_big', 'The photo is too big.', 413);
  let F; try { F = await req.formData(); } catch { return err('invalid_argument', 'The photo could not be read.', 400); }
  const g = k => String(F.get(k) || '').trim(), kind = g('kind') === 'bts' ? 'bts' : g('kind') === 'team' ? 'team' : 'fam';
  const bin = async k => { const f = F.get(k); return f && typeof f === 'object' && f.arrayBuffer ? new Uint8Array(await f.arrayBuffer()) : null; };
  const full = await bin('f'), th = await bin('t');
  if (!full || !th || !isJpg(full) || !isJpg(th) || full.length > WALL_FULL || th.length > WALL_TH) return err('invalid_argument', 'The photo could not be read. Try another photo.', 400);
  const w = Math.round(+g('w')) || 0, h = Math.round(+g('h')) || 0, cap = g('cap').replace(/\s+/g, ' ').slice(0, kind === 'team' ? 200 : 60);
  const now = Date.now(), mod = +((await getMeta(env, 'wall_mod')) || 0) === 1;
  let v;
  if (kind === 'fam') {
    const rid = g('rid');
    if (!/^r_[a-z0-9-]{1,60}_[a-z0-9-]{1,60}$/.test(rid)) return err('invalid_argument', 'Open your own private link to add photos.', 400);
    const cur = await env.DB.prepare("SELECT k.key AS key, d.val AS val FROM docs d JOIN regkeys k ON k.id = d.id WHERE d.col = 'regs' AND d.id = ?").bind(rid).first();
    const given = parseKeys(req.headers.get('x-keys'))[rid];
    if (!cur || !given || !same(cur.key, given)) return err('not_allowed', 'Open your own private link to add photos.', 403);
    const r = jv(cur.val);
    if (r.going === false) return err('not_allowed', 'Your registration says your family is not coming.', 403);
    const n = +(await env.DB.prepare("SELECT COUNT(*) AS n FROM docs WHERE col = 'wall' AND json_extract(val, '$.rid') = ?").bind(rid).first('n')) || 0;
    if (n >= WALL_MAX) return err('limit', `Your family has added ${WALL_MAX} photos, the most for one family. Thank you!`, 429);
    const sp = g('by') === 's' && r.spouse && r.sn;
    v = { kind, rid, by: sp ? 's' : 'm', who: UP(sp ? r.sn : r.name), fam: UP(r.name), ch: r.chapter || '', st: mod ? 'wait' : 'show' };
  } else if (kind === 'team') {

    if (!me) return err('session_expired', 'Log in as the team.', 401);
    if (!me.views.includes('teambts')) return err('not_allowed', 'Your login does not add team photos.', 403);
    if (cap.length < 3) return err('invalid_argument', 'Write a line on what is going on in the photo.', 400);
    const n = +(await env.DB.prepare("SELECT COUNT(*) AS n FROM docs WHERE col = 'wall' AND json_extract(val, '$.kind') = 'team' AND json_extract(val, '$.uid') = ?").bind(me.id).first('n')) || 0;
    if (n >= 40) return err('limit', '40 photos are the most for one coordinator.', 429);
    const rl = me.admin ? (desigOf(me) || 'Admin') : (me.roles.map(r => ROLE_L[r]).filter(Boolean)[0] || (me.teams[0] && me.teams[0].name) || 'Coordinator');
    v = { kind, uid: me.id, who: UP(me.name), fam: '', ch: me.chapter || '', role: rl, st: 'show' };
  } else {
    if (!me) return err('session_expired', 'Log in as the team.', 401);
    const ch = g('ch').toUpperCase();
    if (!CHAPTERS.has(ch)) return err('invalid_argument', 'Pick the chapter.', 400);
    if (!me.views.includes('cperf') || !me.cols.includes('pgrp') || !(me.all || me.scope.includes(ch))) return err('not_allowed', "Only the chapter's performance coordinator adds these photos.", 403);
    const n = +(await env.DB.prepare("SELECT COUNT(*) AS n FROM docs WHERE col = 'wall' AND json_extract(val, '$.kind') = 'bts' AND json_extract(val, '$.ch') = ?").bind(ch).first('n')) || 0;
    if (n >= WALL_BTS_MAX) return err('limit', `${WALL_BTS_MAX} photos are the most for one chapter.`, 429);
    v = { kind, uid: me.id, who: UP(me.name), fam: '', ch, st: mod ? 'wait' : 'show' };
  }
  const ik = 'wall:' + ipOf(req);
  if (await overLimit(env, ik, 80, 3600e3)) return err('locked', 'Too many photos from here for now. Try again in a while.', 429);
  const id = 'w' + wallHex();
  Object.assign(v, { w, h, cap, ts: now });
  await env.DB.batch([
    env.DB.prepare('INSERT INTO blobs (k, type, data, ts) VALUES (?, ?, ?, ?)').bind(id, 'image/jpeg', full, now),
    env.DB.prepare('INSERT INTO blobs (k, type, data, ts) VALUES (?, ?, ?, ?)').bind(id + 't', 'image/jpeg', th, now),
    env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('wall', ?, ?, ?)").bind(id, JSON.stringify(v), now)]);
  await hit(env, ik, 3600e3);
  WALLC.at = 0;
  return json({ ok: true, id, st: v.st });
}

async function wallDel(req, env, me) {
  const b = await readJson(req), id = String((b && b.id) || '');
  if (!/^w[0-9a-f]{16}$/.test(id)) return err('invalid_argument', 'Unknown photo.', 400);
  const p = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'wall' AND id = ?").bind(id).first('val'));
  if (!p.kind) return json({ ok: true, gone: true });
  if (p.kind === 'team') {
    if (!me) return err('session_expired', 'Log in as the team.', 401);
    if (!me.admin && p.uid !== me.id) return err('not_allowed', 'Only the coordinator who added this photo, or an admin, deletes it.', 403);
  } else if (p.kind === 'fam') {
    const k = await env.DB.prepare('SELECT key FROM regkeys WHERE id = ?').bind(p.rid || '').first('key'), given = parseKeys(req.headers.get('x-keys'))[p.rid];
    if (!k || !given || !same(k, given)) return err('not_allowed', 'Only your family can delete this photo, from your own private link.', 403);
  } else {
    if (!me) return err('session_expired', 'Log in as the team.', 401);
    if (!me.admin && !(me.views.includes('cperf') && me.cols.includes('pgrp') && (me.all || me.scope.includes(p.ch)))) return err('not_allowed', "Only the chapter's performance coordinator deletes these photos.", 403);
  }
  await env.DB.batch([env.DB.prepare('DELETE FROM blobs WHERE k = ? OR k = ?').bind(id, id + 't'), env.DB.prepare("DELETE FROM docs WHERE col = 'wall' AND id = ?").bind(id)]);
  WALLC.at = 0;
  return json({ ok: true });
}

async function wallTop(req, env) {
  const b = await readJson(req), id = String((b && b.id) || '');
  if (!/^w[0-9a-f]{16}$/.test(id)) return err('invalid_argument', 'Unknown photo.', 400);
  const p = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'wall' AND id = ?").bind(id).first('val'));
  if (p.kind !== 'fam') return err('not_found', 'The photo is not there.', 404);
  const k = await env.DB.prepare('SELECT key FROM regkeys WHERE id = ?').bind(p.rid || '').first('key'), given = parseKeys(req.headers.get('x-keys'))[p.rid];
  if (!k || !given || !same(k, given)) return err('not_allowed', 'Only your family picks its welcome photo, from your own private link.', 403);
  if (p.st === 'hide') return err('failed_precondition', 'This photo is not on the wall. Pick another one.', 409);
  const L = (((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'wall' AND json_extract(val, '$.rid') = ?").bind(p.rid).all()).results) || []);
  const S = L.map(x => ({ id: x.id, v: jv(x.val) })).filter(x => x.id === id || x.v.top).map(x => { const v = { ...x.v }; if (x.id === id) v.top = 1; else delete v.top;
    return env.DB.prepare("UPDATE docs SET val = ? WHERE col = 'wall' AND id = ?").bind(JSON.stringify(v), x.id); });
  if (S.length) await env.DB.batch(S);
  WALLC.at = 0;
  return json({ ok: true, id, st: p.st });
}

async function arrScreen(env) {
  const rows = ((await env.DB.prepare("SELECT col, id, val FROM docs WHERE col IN ('regs', 'chk', 'rsvp')").all()).results) || [];
  const R = {}, C = {}, V = {};
  for (const x of rows) { const v = jv(x.val); if (x.col === 'regs') R[x.id] = v; else if (x.col === 'chk') C[x.id] = v; else V[x.id] = v; }

  const ph = {}, WA = (await wallAll(env)).filter(p => p.kind === 'fam' && p.st === 'show' && p.rid);
  for (const p of WA) if (p.top) ph[p.rid] = p.id;
  for (const p of WA) if (!ph[p.rid]) ph[p.rid] = p.id;
  const exp = r => { const v = V[r.id] || {}; return v.a === 'no' ? 0 : v.a === 'less' ? +v.n || 0 : regPeople(r); };
  const ch = {}, out = []; let E = 0, F = 0, P = 0, FI = 0;
  const row = c => ch[c] || (ch[c] = { ch: c, f: 0, fi: 0, p: 0, pi: 0, fe: 0, fie: 0, fat: 0 });
  for (const [id, r] of Object.entries(R)) {
    if (id === 'r_zone_test-family' || /^x\d+$/.test(id)) continue;
    const c = C[id], o = row(String(r.chapter || 'ZONE'));
    if (r.going !== false) { o.f++; F++; const e = exp(r); o.p += e; E += e; if (e > 0) { o.fe++; if (c && c.at) { o.fie++; o.fat = Math.max(o.fat, +c.at); } } }
    if (c && c.at) { const n = (+c.a || 0) + (+c.ku || 0) + (+c.ko || 0); o.fi++; o.pi += n; FI++; P += n;
      out.push({ id, name: UP(r.name), sn: r.spouse ? UP(r.sn || '') : '', kids: (r.kids || []).filter(k => k && k.n).map(k => UP(k.n)).slice(0, 6), ch: o.ch, n, at: +c.at, ph: ph[id] || '' }); }
  }
  out.sort((a, b) => a.at - b.at);

  Object.values(ch).forEach(x => { x.full = x.fe > 0 && x.fie >= x.fe ? 1 : 0; });
  return { now: Date.now(), tot: { e: E, p: P, f: F, fi: FI }, ch: Object.values(ch).filter(x => x.f || x.fi), arr: out };
}
async function wallGet(req, env, me, url) {
  const m = url.searchParams.get('m') || '';
  if (m === 'team') {
    if (!me || !me.views.includes('teambts')) return err('not_allowed', 'Log in as the team.', 403);
    const L = (await wallAll(env)).filter(p => p.kind === 'team' && p.st !== 'hide').map(p => ({ ...wallPub(p), mine: p.uid === me.id ? 1 : 0 }));
    return json({ list: L, admin: me.admin ? 1 : 0 }, 200, { 'cache-control': 'no-store' });
  }
  if (m === 'screen' || m === 'ctl' || m === 'arr') {
    if (!canShow(me)) return err('not_allowed', 'Only the event host or the stage screen (PPT) coordinator runs the screen.', 403);
    if (m === 'screen') return json({ now: Date.now(), list: await wallShown(env) }, 200, { 'cache-control': 'no-store' });
    if (m === 'arr') return json(await arrScreen(env), 200, { 'cache-control': 'no-store' });
    const A = await wallAll(env);
    return json({ now: Date.now(), mod: +((await getMeta(env, 'wall_mod')) || 0) === 1, list: A.map(p => ({ ...wallPub(p), st: p.st })) }, 200, { 'cache-control': 'no-store' });
  }
  if (m === 'bts') {
    if (!me || !me.views.includes('cperf')) return err('not_allowed', 'Log in as the team.', 403);
    const A = (await wallAll(env)).filter(p => p.kind === 'bts' && (me.all || me.scope.includes(p.ch)));
    return json({ list: A.map(p => ({ ...wallPub(p), st: p.st })) }, 200, { 'cache-control': 'no-store' });
  }
  const rid = url.searchParams.get('rid') || '';
  const k = await env.DB.prepare('SELECT key FROM regkeys WHERE id = ?').bind(rid).first('key'), given = parseKeys(req.headers.get('x-keys'))[rid];
  if (!k || !given || !same(k, given)) return err('not_allowed', 'Open your own private link.', 403);
  const A = await wallAll(env);
  if (m === 'ch') { const r = await regDoc(env, rid), ch = (r && r.chapter) || '';
    return json({ ch, list: A.filter(p => p.kind === 'bts' && p.ch === ch && p.st === 'show').map(wallPub) }, 200, { 'cache-control': 'no-store' }); }
  return json({ max: WALL_MAX, mine: A.filter(p => p.rid === rid).map(p => ({ ...wallPub(p), st: p.st })), recent: A.filter(p => p.st === 'show' && p.kind === 'fam').slice(0, 30).map(wallPub) }, 200, { 'cache-control': 'no-store' });
}

async function photosGet(env, me) {
  if (!me || !me.views.includes('photos')) return err('not_allowed', 'Your login does not open the photos.', 403);
  const L = (await wallAll(env)).filter(p => p.st !== 'hide').map(p => ({ ...wallPub(p), st: p.st === 'show' ? 'show' : 'wait' }));
  return json({ list: L }, 200, { 'cache-control': 'no-store' });
}
async function wallSet(req, env, me) {
  if (!canShow(me)) return err('not_allowed', 'Only the event host or the stage screen (PPT) coordinator looks after the photo wall.', 403);
  const b = (await readJson(req)) || {};
  if (typeof b.mod === 'boolean') { await setMeta(env, 'wall_mod', b.mod ? 1 : 0); return json({ ok: true, mod: b.mod }); }
  const id = String(b.id || ''), st = ['show', 'hide'].includes(b.st) ? b.st : '';
  if (!/^w[0-9a-f]{16}$/.test(id) || !st) return err('invalid_argument', 'Pick the photo.', 400);
  const cur = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'wall' AND id = ?").bind(id).first('val'));
  if (!cur.kind) return err('not_found', 'The photo is not there.', 404);
  await env.DB.prepare("UPDATE docs SET val = ? WHERE col = 'wall' AND id = ?").bind(JSON.stringify({ ...cur, st, sby: UP(me.name), sat: Date.now() }), id).run();
  WALLC.at = 0;
  return json({ ok: true, id, st });
}
async function pgHype(req, env, me, ctx, origin) {
  const b = (await readJson(req)) || {}, ch = String(b.ch || '').toUpperCase();
  if (!CHAPTERS.has(ch)) return err('invalid_argument', 'Pick the chapter.', 400);
  if (!me.cols.includes('pgrp') || !(me.all || me.scope.includes(ch))) return err('not_allowed', 'Only the chapter\'s performance coordinator sends this.', 403);
  const G = await pgAll(env), line = hypeLine(ch, G), id1 = pgIds(ch).find(id => G[id] && G[id].name);
  const R = ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs' AND json_extract(val, '$.chapter') = ? AND IFNULL(json_extract(val, '$.going'), 1) != 0").bind(ch).all()).results || []).map(x => ({ id: x.id, ...jv(x.val) })).filter(r => r.id !== TEST_ID);
  if (b.preview) return json({ text: line, to: R.filter(r => mobileOf(r.mobile).length === 10).length });
  if (!line) return err('invalid_argument', 'Save the performance and pick its performers first.', 400);
  if (!waMeta(env)) return err('failed_precondition', 'WhatsApp is not set up.', 400);
  if (waSafe(env)) return err('failed_precondition', 'WhatsApp is in safe mode.', 400);
  const g = G[id1], nth = ((g.hype && +g.hype.n) || 0) + 1;

  if (g.hype && g.hype.at && istDayOf(+g.hype.at) === istDay()) return err('failed_precondition', 'The cheer went to your chapter today already (by ' + (g.hype.by || 'the team') + '). You can send it again tomorrow.', 400);
  const q = await evQueue(env, 'hype', 'Chapter performance · cheer ' + ch, R.map(r => ({ k: 'hype|' + ch + '|' + nth + '|' + r.id, m: r.mobile, n: r.name, ch })));
  g.hype = { n: nth, at: Date.now(), by: me.name, to: q.n };
  await env.DB.batch([env.DB.prepare("UPDATE docs SET val = ?, ts = ? WHERE col = 'pgrp' AND id = ?").bind(JSON.stringify(g), Date.now(), id1), bump(env)]);
  if (q.n && ctx) ctx.waitUntil(evKick(env, origin));
  return json({ ok: true, n: q.n, nomob: q.nomob, held: !!(await waHeld(env)) });
}
async function hypeMsg(env, k0) {
  const [, ch, nth, rid] = String(k0 || '').split('|'), G = await pgAll(env), g = G[pgIds(ch).find(id => G[id] && G[id].name) || ''];
  if (!g || (g.hype && +g.hype.n > +nth)) return { skip: 'a newer cheer is on its way' };
  const r = await regDoc(env, rid);
  if (!r || r.going === false) return { skip: 'not coming' };
  const line = hypeLine(ch, G); if (!line) return { skip: 'no performance now' };
  const text = UP(r.name) + ' & FAMILY · ' + line, tp = { name: 'evt_hype', params: [text], who: UP(r.name) };
  return { type: 'hype', tpl: tp, text };
}

let CERT_FROM = Date.parse(EVT("2026-12-26T21:00:00")); DATE_INIT.push(() => { CERT_FROM = Date.parse(EVT("2026-12-26T21:00:00")); });
async function certList(env) {
  const G = await pgAll(env), fam = new Map();
  for (const [gid, g] of Object.entries(G)) for (const k of (g.name ? g.mem || [] : [])) { const p = pgKey(k); if (p) (fam.get(p.rid) || fam.set(p.rid, []).get(p.rid)).push({ p, g: g.name, gid }); }
  const L = [];
  for (const [rid, ps] of fam) {
    const r = await regDoc(env, rid); if (!r || r.going === false) continue;
    const sOwn = mobileOf(r.sm).length === 10 && mobileOf(r.sm) !== mobileOf(r.mobile);
    if (ps.some(x => x.p.w !== 's' || !sOwn)) L.push({ k: 'cert|' + rid + '|m', m: r.mobile, n: r.name, ch: r.chapter });
    if (sOwn && ps.some(x => x.p.w === 's')) L.push({ k: 'cert|' + rid + '|s', m: r.sm, n: r.sn || r.name, ch: r.chapter });
  }
  return L;
}

let CERT_AUTO = Date.parse(EVT("2026-12-26T21:15:00")), CERT_AUTO_END = Date.parse(EVT("2026-12-27T12:00:00")); DATE_INIT.push(() => { CERT_AUTO = Date.parse(EVT("2026-12-26T21:15:00")); CERT_AUTO_END = Date.parse(EVT("2026-12-27T12:00:00")); });
async function certSched(env) {
  const now = Date.now();
  if (now < CERT_AUTO || now > CERT_AUTO_END || (await getMeta(env, 'cert_auto'))) return;
  await setMeta(env, 'cert_auto', now);
  const L = await certList(env);
  const done = new Set((((await env.DB.prepare("SELECT k.k AS k FROM outbox o JOIN outkey k ON k.oid = o.id WHERE o.batch LIKE 'cert_%' AND o.state IN (0, 1)").all()).results) || []).map(x => x.k));
  const todo = L.filter(x => !done.has(x.k));
  if (!todo.length) return;
  await evQueue(env, 'cert', 'Performers · certificate (9:15 PM)', todo);
  const r = +((await getMeta(env, 'wa_rush')) || 0);
  if (r < now + 45 * 60e3) await setMeta(env, 'wa_rush', now + 45 * 60e3);
  await setMeta(env, 'wanext', 0);
}
async function pgCert(req, env, me, ctx, origin) {
  if (!(me.all && me.cols.includes('pgrp'))) return err('not_allowed', 'Only the performance coordinator or ZA / CA send the certificates.', 403);
  const b = (await readJson(req)) || {}, L = await certList(env);
  const sent = (await env.DB.prepare("SELECT COUNT(*) AS n FROM outbox WHERE batch LIKE 'cert_%' AND state = 1").first('n')) || 0;
  if (!b.go) return json({ to: L.length, sent, open: !!(env.EV_TEST || Date.now() >= CERT_FROM) });
  if (!(env.EV_TEST || Date.now() >= CERT_FROM)) return err('failed_precondition', 'The certificates go after the event: from ⟦D:2026-12-26:d M⟧, 9 PM.', 400);
  if (!waMeta(env)) return err('failed_precondition', 'WhatsApp is not set up.', 400);
  const done = new Set((((await env.DB.prepare("SELECT k.k AS k FROM outbox o JOIN outkey k ON k.oid = o.id WHERE o.batch LIKE 'cert_%' AND o.state IN (0, 1)").all()).results) || []).map(x => x.k));
  const q = await evQueue(env, 'cert', 'Performers · certificate', L.filter(x => !done.has(x.k)));
  if (q.n) { const r = +((await getMeta(env, 'wa_rush')) || 0); if (r < Date.now() + 45 * 60e3) await setMeta(env, 'wa_rush', Date.now() + 45 * 60e3); }
  if (q.n && ctx) ctx.waitUntil(evKick(env, origin));
  return json({ ok: true, n: q.n, nomob: q.nomob });
}
async function certMsg(env, k0, origin) {
  const [, rid, w] = String(k0 || '').split('|'), r = await regDoc(env, rid);
  if (!r || r.going === false) return { skip: 'not coming' };
  const G = await pgAll(env), mine = [];
  for (const g of Object.values(G)) { if (!g.name) continue; const ps = (g.mem || []).map(pgKey).filter(p => p && p.rid === rid && (w === 's' ? p.w === 's' : true)); if (ps.length && !mine.includes(g.name)) mine.push(g.name); }
  if (!mine.length) return { skip: 'not in a performance now' };
  const link = String(await privLink(env, rid, TPL_SITE || origin)).replace('/?k=', '/k/'), me = UP(w === 's' ? (r.sn || r.name) : r.name);
  const text = [me, '🏆 ⟦ORG⟧ ⟦EV_U⟧ · આભાર અને અભિનંદન!', 'સ્ટેજ પર તમારી પ્રસ્તુતિ ' + mine.map(x => '“' + x + '”').join(' અને ') + ' એ સૌના દિલ જીતી લીધા 👏',
    '📜 તમારું APPRECIATION & PARTICIPATION CERTIFICATE તૈયાર છે', 'ખોલો અને SAVE કરો: ' + link, 'THANK YOU FOR MAKING ⟦EV_U⟧ SPECIAL 🙏'].join(' · ');
  const tp = { name: 'evt_cert', params: [text], who: me };
  return { type: 'cert', tpl: tp, text };
}

async function stageAuto(env) {
  if (!(env.EV_TEST || istDay() === EV_DAY) || waSafe(env) || !waMeta(env)) return 0;
  if (await getMeta(env, 'auto_stage_off')) return 0;
  const R = await runNow(env);
  if (!R.lv.cur && !Object.keys(R.lv.done).length) return 0;
  const now = Date.now(), eta = stageEta(R.items, R.lv, now);
  const due = R.items.filter(x => x.k === 'perf' && x.u && eta[x.id] && eta[x.id] - now <= STAGE_LEAD && !R.called[x.id]);
  if (!due.length || !tplGo(await tplState(env), 'evt_stage')) return 0;
  let n = 0;
  for (const it of due) n += (await stageCall(env, it, 'By itself', 1)).n;
  return n;
}

async function stagePost(req, env, me, ctx, origin) {
  if (!me.cols.includes('run')) return err('not_allowed', 'Only the stage team can call the performers.', 403);
  if (!env.EV_TEST && istDay() !== EV_DAY) return err('not_allowed', 'Performers can be called on ⟦D:2026-12-26:d M⟧.', 403);
  const b = (await readJson(req)) || {}, R = await runNow(env), it = R.items.find(x => x.id === String(b.item || ''));
  if (!it || it.k !== 'perf' || !it.u) return err('invalid_argument', 'Pick a performance on the run sheet.', 400);
  if (R.lv.done[it.id]) return err('invalid_argument', 'This performance is done.', 400);
  if (R.lv.cur === it.id) return err('invalid_argument', 'This performance is on stage now.', 400);
  const r = await stageCall(env, it, me.name, 0);
  if (r.n && ctx) ctx.waitUntil(evKick(env, origin));
  return json({ ok: true, ...r });
}

let TY_FROM = Date.parse(EVT("2026-12-26T22:00:00")); DATE_INIT.push(() => { TY_FROM = Date.parse(EVT("2026-12-26T22:00:00")); });
async function tyPost(req, env, me, ctx, origin) {
  if (!me.owner) return err('not_allowed', 'Only the site owner sends the thank-you (Media).', 403);
  if (!env.EV_TEST && Date.now() < TY_FROM) return err('not_allowed', 'The thank-you goes after the event, from ⟦D:2026-12-26:d M⟧ 10 PM.', 403);
  const b = (await readJson(req)) || {}, who = b.who === 'all' ? 'all' : 'chk';
  if (!jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'settings' AND id = 'photos'").first('val')).url) return err('invalid_argument', 'Save the event photos link first.', 400);
  let why = '';
  if (!waMeta(env)) why = 'WhatsApp is not set up';
  else if (waSafe(env)) why = 'WhatsApp is in safe mode';
  else if (!tplGo(await tplState(env), 'evt_thankyou')) why = 'the WhatsApp message is not approved by Meta yet';
  if (why) return err('not_ready', 'Not sent: ' + why + '.', 409);
  const { results } = await env.DB.prepare(`SELECT d.id AS id, d.val AS val,
      (SELECT 1 FROM docs c WHERE c.col = 'chk' AND c.id = d.id AND json_extract(c.val, '$.a') IS NOT NULL) AS came,
      (SELECT 1 FROM wasent w WHERE w.kind = 'ty' AND w.k = d.id) AS done,
      (SELECT 1 FROM outbox o JOIN outkey k ON k.oid = o.id WHERE o.batch LIKE 'ty_%' AND o.state = 0 AND k.k = d.id) AS pend
    FROM docs d WHERE d.col = 'regs' AND IFNULL(json_extract(d.val, '$.going'), 1) != 0`).all();
  const F = (results || []).map(x => ({ id: x.id, r: jv(x.val), came: !!x.came, done: !!x.done || !!x.pend }));
  const q = await evQueue(env, 'ty', 'Thank-you after the event', withSp(F.filter(x => (who === 'all' || x.came) && !x.done).map(x => ({ r: x.r, q: { k: x.id, m: x.r.mobile, n: x.r.name, ch: x.r.chapter } }))));
  if (q.n && ctx) ctx.waitUntil(evKick(env, origin));
  return json({ ok: true, who, n: q.n, nomob: q.nomob, before: F.filter(x => x.done).length });
}

const QF_MAX = 6 * 1024 * 1024, QF_PART = 1500000, QF_RE = /^qf_[0-9a-f]{20}$/;
const QF_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
async function qfPut(req, env, me) {
  if (!me.cols.includes('budget')) return err('not_allowed', 'Only the finance team adds quote files.', 403);
  const type = String(req.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!QF_TYPES.includes(type)) return err('invalid_argument', 'Pick a PDF or a photo (JPG or PNG) of the quote.', 400);
  if ((+req.headers.get('content-length') || 0) > QF_MAX) return err('quota_exceeded', 'The file is too big: at most 6 MB.', 413);
  const u = new Uint8Array(await req.arrayBuffer());
  if (u.length < 100) return err('invalid_argument', 'The file is empty.', 400);
  if (u.length > QF_MAX) return err('quota_exceeded', 'The file is too big: at most 6 MB.', 413);
  const sig = String.fromCharCode(...u.slice(0, 4));
  const okSig = type === 'application/pdf' ? sig === '%PDF' : type === 'image/jpeg' ? u[0] === 0xFF && u[1] === 0xD8 : type === 'image/png' ? sig === '\x89PNG' : sig === 'RIFF';
  if (!okSig) return err('invalid_argument', 'This file does not look like a ' + (type === 'application/pdf' ? 'PDF' : 'photo') + '.', 400);
  const k = 'qf_' + [...crypto.getRandomValues(new Uint8Array(10))].map(x => x.toString(16).padStart(2, '0')).join(''), n = Math.ceil(u.length / QF_PART), now = Date.now();
  for (let i = n - 1; i >= 0; i--)
    await env.DB.prepare('INSERT INTO blobs (k, type, data, ts) VALUES (?, ?, ?, ?)').bind(i ? k + '.' + i : k, i ? 'part' : type + '|' + n, u.slice(i * QF_PART, (i + 1) * QF_PART), now).run();
  return json({ ok: true, k, size: u.length });
}
async function qfGet(env, me, k) {
  if (!(me.views.includes('finance') || me.views.includes('vendor'))) return err('not_allowed', 'Only the finance team opens quote files.', 403);
  const h = QF_RE.test(k) ? await env.DB.prepare('SELECT type, data FROM blobs WHERE k = ?').bind(k).first() : null;
  if (!h) return err('not_found', 'This file is not there any more.', 404);
  const [type, n] = String(h.type).split('|'), parts = [new Uint8Array(h.data)];
  for (let i = 1; i < (+n || 1); i++) { const d = await env.DB.prepare('SELECT data FROM blobs WHERE k = ?').bind(k + '.' + i).first('data'); if (!d) return err('not_found', 'This file is not complete.', 404); parts.push(new Uint8Array(d)); }
  const out = new Uint8Array(parts.reduce((a, x) => a + x.length, 0)); let o = 0; for (const x of parts) { out.set(x, o); o += x.length; }
  return new Response(out, { headers: { 'content-type': QF_TYPES.includes(type) ? type : 'application/octet-stream', 'content-disposition': 'inline', 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' } });
}
const vidCase = n => String(n || '').toLowerCase().replace(/\s+/g, ' ').trim().replace(/(^|[\s.])([a-z])/g, (m, a, b) => a + b.toUpperCase());

const VID_TITLE = { 'DR': 'Dr.', 'CA': 'CA', 'CS': 'CS', 'AR': 'Ar.' };
function vidName(n) {
  const s = String(n || '').toUpperCase().replace(/^MY NAME IS\s+/, '').replace(/\s+/g, ' ').trim();
  const t = /^(DR|CA|CS|AR)(?:\.\s*|\s+)(.+)$/.exec(s);
  if (t) return (VID_TITLE[t[1]] + ' ' + vidCase(t[2])).slice(0, 60);
  return (vidCase(s) || 'Member').slice(0, 60);
}

async function wallMsg(env, k0, origin) {
  const [kd, id] = String(k0 || '').split('|'), site = String(TPL_SITE || origin).replace(/\/+$/, '');
  let text;
  if (kd === 'wf') {
    const r = await regDoc(env, id);
    if (!r) return { skip: 'the entry was removed' };
    if (r.going === false) return { skip: 'not coming' };
    const link = String(await privLink(env, id, site)).replace('/?k=', '/k/');
    text = ['📸 ⟦EVS_U⟧ PHOTO WALL IS OPEN!', `Dear ${UP(r.name)}, your photos can now appear on the big LED screen at ⟦EV⟧, with your name 🎉`,
      '👉 Open your private link: ' + link, 'Tap ADD PHOTOS and pick selfies or family photos, before or at the event', 'Up to 15 per family, by the member or the spouse, shown with your name',
      '🙏 Only photos that suit the stage please', '⟦EVS_L⟧ ફોટો વોલ શરૂ! લિંક ખોલો, ADD PHOTOS દબાવો, તમારા ફોટા હોલની મોટી સ્ક્રીન પર તમારા નામ સાથે આવશે 📸',
      '📅 ⟦D:2026-12-26:w d m⟧ · ⟦VENUE⟧, ⟦CITY⟧ · 2:30 PM', '🔒 Only for your family, please do not forward'].join(' · ');
    return { type: 'wall', tpl: { name: 'evt_wall', params: [text], who: UP(r.name) }, text };
  }
  const u = await env.DB.prepare('SELECT id, name, mobile, chapter, roles FROM users WHERE id = ?').bind(id || '').first();
  if (!u) return { skip: 'login removed' };
  const R = String(u.roles || ''), me = UP(u.name), login = site + '/?team=' + u.mobile;
  if (R.includes('screen')) text = ['📸 PHOTO WALL ON THE LED SCREEN', `Dear ${me}, a new screen is added for you`,
    '1️⃣ Log in (' + login + ') → EVENT DAY → STAGE SCREEN → PHOTO WALL SCREEN (or press W on the screen laptop), double-click for full screen',
    '2️⃣ New photos come first, then the whole wall repeats; a behind-the-scenes photo every 4th slide',
    '3️⃣ On the same page under PHOTO WALL every photo has a HIDE button: it leaves the screen in about 20 seconds, nothing is deleted, SHOW brings it back',
    '4️⃣ To check photos before they appear, tick NEW PHOTOS WAIT UNTIL A COORDINATOR TAPS SHOW',
    'Suggested: run the wall before the program, in breaks and during dinner', 'ફોટો વોલ: EVENT DAY → STAGE SCREEN → PHOTO WALL SCREEN · ખોટો ફોટો હોય તો HIDE દબાવો'].join(' · ');
  else if (R.includes('perfch')) text = ['🎬 BEHIND THE SCENES PHOTOS', `Dear ${me}, take photos of your chapter getting ready: practice, costumes, make-up, the team`,
    'They appear on the big screen between the family photos as BEHIND THE SCENES. Only the chapter name is shown, never the performance name, so your surprise stays safe',
    '👉 Log in: ' + login + ' → MY CHAPTER ON STAGE → BEHIND THE SCENES PHOTOS → ADD PHOTOS (up to 60 for the chapter)',
    'તમારા ચેપ્ટરની તૈયારીના ફોટા ઉમેરો, એ મોટી સ્ક્રીન પર BEHIND THE SCENES તરીકે આવશે 📸'].join(' · ');
  else return { skip: 'not a coordinator now' };
  return { type: 'wall', tpl: { name: 'evt_wall', params: [text], who: me }, text };
}
async function famMsg(env, o, origin) {
  const type = o.batch.split('_')[0], k0 = await env.DB.prepare('SELECT k FROM outkey WHERE oid = ?').bind(o.id).first('k'),
    sp = /~s$/.test(String(k0 || '')), id = sp ? String(k0).slice(0, -2) : k0;
  if (type === 'daily') {
    const u = await env.DB.prepare('SELECT id, name, mobile, roles, scope FROM users WHERE id = ?').bind(String(k0 || '').slice(2)).first();
    if (!u) return { skip: 'login removed' };
    const tp = { name: 'evt_daily', params: [dailyLine(await dailyData(env), u, istDay())], who: UP(u.name) };
    return { type, tpl: tp, text: tp.params[0] };
  }
  if (type === 'vid') {
    const r = await regDoc(env, id);
    if (!r) return { skip: 'the entry was removed' };
    const nm = sp ? r.sn : r.name;
    if (sp && !String(nm || '').trim()) return { skip: 'no spouse name' };
    const tp = { name: 'evt_video', params: [vidName(nm)], vid: VID_FILE, who: UP(nm) };
    return { type, tpl: tp, text: '⟦EVS⟧ video · Dear ' + tp.params[0] };
  }
  if (type === 'rsvp') {
    const r = await regDoc(env, id);
    if (!r || r.going === false) return { skip: 'not coming' };
    if (jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'rsvp' AND id = ?").bind(id).first('val')).a) return { skip: 'already answered' };
    const link = await privLink(env, id, TPL_SITE || origin), tp = { name: 'evt_rsvp', params: [UP(r.name) + ' & FAMILY', famUp(r), await busUp(env, r), String(link).replace('/?k=', '/k/')] };
    return { type, tpl: tp, text: onbLine(tp) };
  }
  if (type === 'pin') return await pinMsg(env, k0, o, origin);
  if (type === 'plog') return await plogMsg(env, k0, origin);
  if (type === 'wall') return await wallMsg(env, k0, origin);
  if (type === 'trv') return await trvMsg(env, k0, origin);
  if (type === 'lunch') return await lunchMsg(env, k0, origin);
  if (type === 'lunchl') return await lunchListMsg(env, k0, origin);
  if (type === 'alog') return await alogMsg(env, k0, origin);
  if (type === 'bgap') return await bgapMsg(env, k0, origin);
  if (type === 'bseat') return await bseatMsg(env, k0, origin);
  if (type === 'bsch') return await bschMsg(env, k0, origin);
  if (type === 'chrem' || type === 'chc') return await chcMsg(env, k0, origin);
  if (type === 'slot' || type === 'pcs') return await slotMsg(env, k0, origin);
  if (type === 'trf') return await trfMsg(env, k0, origin);
  if (type === 'bsd') return await bsdMsg(env, k0, origin);
  if (type === 'wx') return await wxMsg(env, k0, origin);
  if (type === 'bret') return await bretMsg(env, k0, origin);
  if (type === 'ty') return await tyMsg(env, k0);
  if (type === 'vd') return await vdMsg(env, k0, origin);
  if (type === 'vc') return await vcMsg(env, k0, origin);
  if (type === 'vm') return await vmMsg(env, k0, origin);
  if (type === 'yt') return await ytMsg(env, k0);
  if (type === 'fp' || type === 'fpa' || type === 'fpb') return await fpMsg(env, k0, origin, o.mobile);
  if (type === 'rcf') return await rcfMsg(env, k0, origin);
  if (type === 'hype') return await hypeMsg(env, k0);
  if (type === 'cert') return await certMsg(env, k0, origin);
  if (type === 'grp') {
    const [, gid, nth, mk] = String(k0 || '').split('|'), g = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'pgrp' AND id = ?").bind(gid || '').first('val'));
    if (!g.name) return { skip: 'the group was removed' };
    if (!(g.mem || []).includes(mk)) return { skip: 'no longer in the group' };
    if (g.wa && +g.wa.n > +nth) return { skip: 'a newer message for this group is on its way' };
    const tp = await pgTpl(env, g, gid, o.name);
    return { type, tpl: tp, text: tplFill(tp.name, tp.params) };
  }
  if (type === 'stg') {
    const iid = String(id || '').split('|')[0], R = await runNow(env), it = R.items.find(x => x.id === iid);
    if (!it) return { skip: 'the line is not on the run sheet now' };
    if (R.lv.done[iid]) return { skip: 'the performance is over' };
    if (R.lv.cur === iid) return { skip: 'already on stage' };
    const tp = { name: 'evt_stage', params: [UP(o.name), stageWho(it.u, it.t), hmIST(stageEta(R.items, R.lv, Date.now())[iid] || Date.now())] };
    return { type, tpl: tp, text: tplFill(tp.name, tp.params) };
  }
  const r0 = id ? await regDoc(env, id) : null;
  if (!r0) return { skip: 'entry not found' };
  if (sp && !spMob(r0)) return { skip: 'no spouse number now' };
  const r = sp ? asSp(r0) : r0;
  if (r.going === false && type !== 'ci') return { skip: 'not coming' };
  if (type === 'ci') {
    const c = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'chk' AND id = ?").bind(id).first('val'));
    if (c.a == null) return { skip: 'check-in undone' };
    if (c.at && Date.now() - c.at > WELCOME_LATE) return { skip: 'more than an hour after the check-in' };
    const t = welcomeTpl(r, c);
    return { type, tpl: t, text: tplFill(t.name, t.params) };
  }
  if (type === 'bl' || type === 'bn') {
    if (!r.bus) return { skip: 'comes by own car' };
    const city = busCity(r), st = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'busst' AND id = ?").bind(city).first('val'));
    const on = !!(await env.DB.prepare("SELECT 1 FROM docs WHERE col = 'board' AND id = ?").bind(id).first());
    if (type === 'bl') {
      if (!st.left) return { skip: 'the bus has not left' };
      if (on) return { skip: 'on the bus' };
      const t = await famTravel(env, r, id), who = [t.who, t.phone].filter(Boolean).join(' · ') || 'YOUR CHAPTER CONVENER';
      const tp = { name: 'evt_busleft', params: [UP(r.name), UP([busLab(t), t.stop || t.pickup, city].filter(Boolean).join(', ') || city), hmIST(st.left.at), UP(who)] };
      return { type, tpl: tp, text: tplFill(tp.name, tp.params) };
    }
    if (!st.near) return { skip: 'the bus is not near yet' };
    if (Date.now() > st.near.at + st.near.min * 60e3) return { skip: 'the bus has reached already' };
    const left = Math.max(5, Math.round((st.near.at + st.near.min * 60e3 - Date.now()) / 60e3));
    const tp = { name: 'evt_busnear', params: [UP(r.name), String(left)], url: keyOf(await privLink(env, id, origin)) };
    return { type, tpl: tp, text: tplFill(tp.name, tp.params) };
  }
  const fn = firstName(r.name) || 'Sir', k = keyOf(await privLink(env, id, origin));
  if (type === 'ty') {
    const tk = sp ? id + '~s' : id;
    if (await env.DB.prepare("SELECT 1 FROM wasent WHERE kind = 'ty' AND k = ?").bind(tk).first()) return { skip: 'thanked already' };
    const tp = { name: 'evt_thankyou', params: [UP(r.name)], url: k };
    return { type, tpl: tp, text: tplFill(tp.name, tp.params), mark: ['ty', tk] };
  }
  if (type === 'chg') {
    if (!(await env.DB.prepare("SELECT 1 FROM wasent WHERE kind = 'thanks' AND k = ?").bind(id).first())) return { skip: 'the thank-you has not gone yet (it shows the entry as it is)' };
    const t = famOf(r);
    return { type, tpl: { name: 'evtx_entry_changed', params: [fn, t.fam, t.bus, t.food], url: k }, text: `*⟦ORG⟧ ⟦EV⟧ · Entry changed*\n${t.fam} · ${t.bus} · ${t.food} food` };
  }
  if (type === 'kids') {
    if (!kidMiss(r)) return { skip: 'kids names are filled' };
    const t = kidsTpl(r, k);
    return { type, tpl: t, text: tplFill(t.name, t.params) };
  }
  if (type === 'pass') {
    const t = await passTpl(env, r, k);
    return { type, tpl: t, text: tplFill(t.name, t.params) };
  }
  if (type === 'bus') {
    if (!r.bus) return { skip: 'comes by own car' };
    const city = busCity(r), t = await famTravel(env, r, id);
    if (t.planned === 2) return { skip: 'no bus and boarding point allotted yet' };
    if (!t.pickup || !t.time) return { skip: 'the bus details of ' + (city || 'the city') + ' are not filled' };
    const who = [t.who, t.phone].filter(Boolean).join(' · ') || 'your chapter convener';
    return { type, tpl: { name: 'evtx_bus_details', params: [fn, [city, busLab(t)].filter(Boolean).join(' · '), t.pickup + (t.map ? ' · MAP: ' + t.map : ''), t.time, who], url: k }, mark: ['bus', id + '|' + busHash(t)],
      text: `*⟦ORG⟧ ⟦EV⟧ · Your bus details*\nPickup: ${t.pickup} at ${t.time}` };
  }
  return { skip: 'unknown message' };
}

async function busSum(env, sent) {
  const T = {}; for (const r of ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'travel'").all()).results || [])) T[r.id] = jv(r.val);
  const R = ((await env.DB.prepare("SELECT id, json_extract(val, '$.name') AS n, json_extract(val, '$.city') AS city, json_extract(val, '$.chapter') AS ch, json_extract(val, '$.mobile') AS m FROM docs WHERE col = 'regs' AND json_extract(val, '$.bus') = 1 AND IFNULL(json_extract(val, '$.going'), 1) != 0").all()).results || []);
  const wait = new Set(((await env.DB.prepare("SELECT k.k AS id FROM outbox o JOIN outkey k ON k.oid = o.id WHERE o.batch LIKE 'bus_%' AND o.state = 0").all()).results || []).map(x => x.id));
  const S = new Set((sent || []).filter(x => x.kind === 'bus').map(x => x.k)), C = {}, P = await busPlan(env);
  for (const r of R) {
    const city = String(r.city || CITY_OF[r.ch] || ''), t0 = T[city] || {}, t = famTrvP(P, t0, { city: r.city, chapter: r.ch }, r.id);
    const nb = Object.values(P.B).filter(b => b.city === city);
    const c = C[city] || (C[city] = nb.length ? { city, pickup: nb.length + (nb.length === 1 ? ' bus' : ' buses') + ', ' + nb.reduce((n, b) => n + (b.stops || []).length, 0) + ' boarding points', time: 'Bus plan', who: '', plan: 1, noal: 0, fam: 0, sent: 0, wait: 0, nomob: 0, todo: [] }
      : { city, pickup: String(t0.pickup || ''), time: String(t0.time || ''), who: String(t0.who || ''), fam: 0, sent: 0, wait: 0, nomob: 0, todo: [] });
    c.fam++;
    if (t.planned === 2) c.noal++;
    else if (!t.pickup || !t.time) c.noal = (c.noal || 0) + 1;
    else if (S.has(r.id + '|' + busHash(t))) c.sent++;
    else if (wait.has(r.id)) c.wait++;
    else if (mobileOf(r.m).length !== 10) c.nomob++;
    else c.todo.push([r.id, mobileOf(r.m), String(r.n || '')]);
  }
  return Object.values(C).sort((a, b) => a.city.localeCompare(b.city));
}
async function sendOut(env, o, origin, own) {

  const lease = await env.DB.prepare('UPDATE outbox SET due = ?1 WHERE id = ?2 AND state = 0 AND (due <= ?3 OR ?4 = 1)').bind(Date.now() + 120e3, o.id, Date.now(), own ? 1 : 0).run();
  if (!lease.meta || !lease.meta.changes) return { ok: false, skip: 1, info: 'taken by another send' };
  let text, img = null, tpl, mark = null, kind = o.kind;
  if (o.kind === 'cd') {
    const day = o.batch.slice(3), n = cdDays(day);
    text = cdText(n, o.name, o.reg, day, origin);
    const nk = cdKey(day, cdWho(o.name, o.reg));
    if (await hasBlob(env, nk)) img = [`/api/img/${nk}.jpg`, `⟦FILE⟧-${n}-days.jpg`];
    else if (await hasBlob(env, 'cd-' + day)) img = [`/api/img/cd-${day}.jpg`, `⟦FILE⟧-${n}-days.jpg`];
    tpl = await metaCdFor(env, n, o.name, o.reg, day, img && img[0], o.mobile, origin);
  } else if (o.kind === 'remind') {

    let ch = {}; try { ch = JSON.parse(o.text) || {}; } catch {}
    const c = Array.isArray(ch[o.chapter]) ? ch[o.chapter] : [];
    text = waRemind(o.name, o.chapter, num(c[0], 999), num(c[1], 999), origin);
    img = WA_IMG.remind;
    tpl = metaRemind(o.name, o.chapter, num(c[0], 999), num(c[1], 999));
  } else if (o.kind === 'tasks') {
    tpl = tkTpl(o.tk || tkFor(await tkData(env), o.name, ''), istDay());
    text = tplFill(tpl.name, tpl.params);
  } else if (o.kind === 'fam') {
    const f = await famMsg(env, o, origin);
    if (f.skip) { await env.DB.prepare('UPDATE outbox SET state = 3, info = ? WHERE id = ?').bind(f.skip, o.id).run(); return { ok: false, skip: 1, info: f.skip }; }
    ({ text, tpl } = f); mark = f.mark || null; kind = f.type;
  } else {
    text = String(o.text).split('{name}').join(firstName(o.name)).split('{NAME}').join(UP(o.name));
    if (o.img) img = [`/api/img/${o.img}.jpg`, '⟦FILE⟧.jpg'];
    const btO = waOnb(env) && o.kind === 'msg' && !o.team ? await env.DB.prepare('SELECT name FROM batchtpl WHERE batch = ?').bind(o.batch).first('name') : null;
    if (waOnb(env) && o.kind === 'msg' && !o.team && !btO) {
      await onbDyn(env);
      tpl = await postTpl(env, o.mobile, o.name, text, img && img[0]);
      if (tpl.name === 'evt_post_all' && !ONB_DYN.evt_post_all) { await env.DB.prepare("UPDATE outbox SET state = 3, info = 'not registered: the members template is not set in Media' WHERE id = ?").bind(o.id).run(); return { ok: false, skip: 1, info: 'not registered: no members template' }; }
    } else if (waMeta(env)) {
      const bt = o.kind === 'msg' ? await env.DB.prepare('SELECT name, params FROM batchtpl WHERE batch = ?').bind(o.batch).first() : null;
      let bp = null; try { bp = bt && JSON.parse(bt.params); } catch { }
      const alt = await metaText(env, text, o.name, img && img[0], o.byname);
      if (o.team) tpl = await tplOr(env, tjTpl(o.team, o.name), alt);
      else if (Array.isArray(bp)) {
        const t1 = { name: bt.name, params: bp.map(v => String(v) === '{name}' ? firstName(o.name) || 'Sir' : String(v) === '{NAME}' ? UP(o.name) || 'MEMBER' : String(v)), img: img && img[0] };
        tpl = WA_NEW.includes(bt.name) ? t1 : await tplOr(env, t1, alt);
      }
      else tpl = alt;
    }
  }
  const x = await waSend(env, kind, o.name, o.mobile, text, img, origin, tpl);
  if (x.ok) {
    await env.DB.prepare("UPDATE outbox SET state = 1, ts = ?, info = '' WHERE id = ?").bind(Date.now(), o.id).run();
    if (o.kind === 'remind') await waMark(env, 'remind', istDay() + '|' + o.rid);
    if (mark) await waMark(env, mark[0], mark[1]);
  } else if (x.skip === 2) await env.DB.prepare('UPDATE outbox SET due = ?, info = ? WHERE id = ?').bind(Date.now() + envMs(env, 'TPL_WAIT', 5 * 60e3), String(x.info || '').slice(0, 120), o.id).run();
  else if (x.skip) await env.DB.prepare('UPDATE outbox SET state = 3, info = ? WHERE id = ?').bind(String(x.info || '').slice(0, 120), o.id).run();
  else await env.DB.prepare('UPDATE outbox SET tries = tries + 1, state = CASE WHEN tries + 1 >= ?1 THEN 2 ELSE 0 END, due = ?2, info = ?3 WHERE id = ?4')
    .bind(WA_TRIES, Date.now() + WA_RETRY, String(x.info || '').slice(0, 120), o.id).run();
  return x;
}

const missedThanks = (env, now, age) => env.DB.prepare(`SELECT d.id, d.val FROM docs d WHERE d.col = 'regs' AND d.ts < ?1
    AND IFNULL(json_extract(d.val, '$.going'), 1) != 0 AND length(IFNULL(json_extract(d.val, '$.mobile'), '')) = 10
    AND NOT EXISTS (SELECT 1 FROM wasent w WHERE w.kind = 'thanks' AND w.k = d.id)
    AND NOT EXISTS (SELECT 1 FROM hits h WHERE h.k = 'thx:' || d.id AND h.n >= ?2 AND ?3 - h.ts < ?4)
    ORDER BY d.ts LIMIT 1`).bind(now - age, CATCH_TRIES, now, DAY_MS).first();

const WA_HEALTH_EVERY = 3 * 3600e3;
async function waHealth(env, force) {
  if (!metaRead(env)) return null;
  let h = null; try { h = JSON.parse((await getMeta(env, 'wa_health')) || 'null'); } catch { }
  if (h && h.ts && !force && Date.now() - h.ts < WA_HEALTH_EVERY) return h;
  const base = env.WA_META_URL || META_API + (env.WA_GRAPH || META_VER) + '/';
  const ask = async f => {
    try {
      const r = await fetchT(base + env.WA_PHONE_ID + '?fields=' + f, { headers: { authorization: 'Bearer ' + env.WA_META_TOKEN }, signal: AbortSignal.timeout(8000) });
      const j = await r.json().catch(() => null);
      return r.ok && j && typeof j === 'object' ? j : null;
    } catch { return null; }
  };
  const j = (await ask('quality_rating,status,messaging_limit_tier,verified_name,name_status,platform_type,code_verification_status')) || (await ask('quality_rating,status,messaging_limit_tier,verified_name,name_status')) || (await ask('quality_rating'));
  const t = v => String(v == null ? '' : v).slice(0, 40);
  h = { ok: j ? 1 : 0, q: t(j && j.quality_rating).toUpperCase() || 'UNKNOWN', st: t(j && j.status).toUpperCase(), tier: t(j && j.messaging_limit_tier), name: t(j && j.verified_name), ns: t(j && j.name_status), pt: t(j && j.platform_type).toUpperCase(), cv: t(j && j.code_verification_status).toUpperCase(), ts: Date.now() };
  await setMeta(env, 'wa_health', JSON.stringify(h));
  return h;
}

const WA_REG_HINT = {
  133005: 'The PIN does not match the two-step PIN this number already has. Type that PIN, or turn off two-step verification for the number in WhatsApp Manager and try again.',
  133006: 'Meta needs the number verified again: in WhatsApp Manager open the number and verify it with the SMS code, then register here.',
  133008: 'Too many wrong PINs. Wait for the time Meta gives, then try again.',
  133009: 'The PIN was typed too fast after the last try. Wait a minute and try again.',
  133015: 'The number was deleted a short while ago. Wait about 5 minutes and try again.',
  133016: 'Too many register tries for this number. Meta lets it be tried again later (up to 72 hours).',
  190: 'The WhatsApp key (WA_META_TOKEN) is not valid or has expired. Make a new system-user token and put it in Cloudflare.',
  200: 'The WhatsApp key does not have the whatsapp_business_management permission, or the number is not given to the system user.',
  10: 'The WhatsApp key does not have the whatsapp_business_management permission, or the number is not given to the system user.',
  100: 'Meta did not accept the request: check that WA_PHONE_ID is the number\'s Phone number ID (not the test number\'s).',
};
async function waRegister(env, pin) {
  const base = env.WA_META_URL || META_API + (env.WA_GRAPH || META_VER) + '/';
  let r, j = null;
  try {
    r = await fetchT(base + env.WA_PHONE_ID + '/register', { method: 'POST', headers: { authorization: 'Bearer ' + env.WA_META_TOKEN, 'content-type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', pin }), signal: AbortSignal.timeout(20000) });
    j = await r.json().catch(() => null);
  } catch { return { ok: false, error: 'Meta could not be reached. Try again later.' }; }
  if (r.ok && j && j.success) return { ok: true };
  const e = (j && j.error) || {}, code = +e.code || 0, sub = +e.error_subcode || 0;
  const said = String(e.error_user_msg || (e.error_data && e.error_data.details) || e.message || ('HTTP ' + r.status)).slice(0, 300);
  const clean = x => x.split(env.WA_META_TOKEN).join('***').split(pin).join('******');
  return { ok: false, code, error: clean(said + (code ? ' (code ' + code + (sub ? '/' + sub : '') + ')' : '')), hint: WA_REG_HINT[code] || '' };
}

const WA_WABA = '', WA_WABA2 = '', WA_APP = '', TPL_SITE = '⟦SITE⟧';
const TPL_FOOT = 'આભાર...⟦ORG⟧ ⟦EVS_U⟧ TEAM', TPL_VENUE = '📍 ⟦VENUE⟧';
const TPL_ENTRY = { type: 'URL', text: 'My entry', url: TPL_SITE + '/k/{{1}}', example: [TPL_SITE + '/k/r_alpha_ravi-kumar.Ab12Cd34'] };
const TPL_OPEN = { type: 'URL', text: 'Open ⟦EVS⟧', url: TPL_SITE + '/' }, TPL_REG = { type: 'URL', text: 'Register', url: TPL_SITE + '/' };
const TPL_UPD = '*⟦ORG⟧ ⟦EV⟧* · {{1}}\n\nDear {{2}},\n{{3}}\n\nThank you for your support.';
const TPL_MAP = { type: 'URL', text: 'Venue map', url: MAP_URL };
const TPL_NOTE = '*⟦ORG⟧ ⟦EV⟧ · Team notice* 📌\nDear {{1}},\nNotice from {{2}} for the ⟦EV⟧ team:\n\n{{3}}\n\nTap *Open ⟦EVS⟧* to see your work.';
const TPL_NOTEX = ['Ravi', 'EVENT TEAM', 'Team meeting on ⟦D:2026-12-20:d M⟧ at 6 PM at the ⟦ORG⟧ office.'];
const TPL_UPDX = ['Team jobs · Food', 'Ravi', 'Status: 3 of 8 jobs done. Pending: 1. Book the caterer · 2. Final food count by ⟦D:2026-12-20:d M⟧'];

const WA_NEW = ['evt_invite', 'evt_confirm', 'evt_reminder', 'evt_eventday', 'evt_tasks', 'evt_busleft', 'evt_stage', 'evt_thankyou', 'evt_perform', 'evt_leaders', 'evt_group'];

const WA_NOW = ['evt_fp', 'evt_wx', 'evt_bsd', 'evt_trf', 'evt_slot', 'evt_chc', 'evt_bsch', 'evt_bseat', 'evt_bgap', 'evt_alog', 'evt_rcf', 'evt_lunch', 'evt_trv', 'evt_wall', 'evt_plog', 'evt_pin', 'evt_hype', 'evt_cert', 'evt_video', 'evt_daily', 'evt_rsvp', 'evt_post', 'evt_post_all', 'evtx_registration', 'evtx_registration_2', 'evtx_thanks', 'evtx_thanks_2', 'evtx_bus_details', ...WA_NEW];

const NEW_OLD = { evt_invite: 'evtx_registration', evt_confirm: 'evtx_thanks' };
const TPL_TAG = '*#⟦EVS_U⟧ - ⟦TAG_U⟧*\n*' + TPL_FOOT + '*';

const TPL_ALT = { evtx_registration: 'evtx_registration_2', evtx_thanks: 'evtx_thanks_2' };
const tplNow = (env, n) => env.WA_ALL === '1' || WA_NOW.includes(n);
const WA_TPL = [
  { name: 'evt_daily', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['RAVI KUMAR · DAILY UPDATE ⟦D:2026-12-14:Ud m⟧ · 12 DAYS TO GO'] },
  { name: 'evt_plog', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['RAVI KUMAR · YOUR ⟦EV_U⟧ LOGIN IS READY'] },
  { name: 'evt_wall', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['RAVI KUMAR · YOUR PHOTO WALL LINK'] },
  { name: 'evt_lunch', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['RAVI KUMAR · LUNCH ON ⟦D:2026-12-26:dd/nn/Y⟧'] },
  { name: 'evt_trv', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['RAVI KUMAR · TRAVEL PLAN CHANGED BY THE FAMILY'] },
  { name: 'evt_wx', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['⟦EV_U⟧ · WINTER CLOTHES REMINDER'] },
  { name: 'evt_fp', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['⟦EV_U⟧ · FAMILY PASS'] },
  { name: 'evt_bsd', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['⟦EV_U⟧ · YOUR BUS DETAILS'] },
  { name: 'evt_trf', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['⟦EV_U⟧ · TRAVEL PLAN FINAL REMINDER'] },
  { name: 'evt_slot', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['⟦EV_U⟧ · YOUR SLOT ON STAGE'] },
  { name: 'evt_chc', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['⟦EV_U⟧ · CHAPTER CHEER'] },
  { name: 'evt_bsch', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['⟦EV_U⟧ · BUS DAY PLAN'] },
  { name: 'evt_bseat', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['RAVI KUMAR · BUS PLAN UPDATE: SEAT OR SOFA'] },
  { name: 'evt_bgap', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['RAVI KUMAR · CITY BUS PLAN'] },
  { name: 'evt_alog', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['RAVI KUMAR · YOUR LOGIN IS READY'] },
  { name: 'evt_rcf', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['⟦EV_U⟧ · PLEASE CHECK YOUR ENTRY'] },
  { name: 'evt_pin', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['RAVI KUMAR · YOU ARE PERFORMING AT ⟦EV_U⟧'] },
  { name: 'evt_hype', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['RAVI KUMAR & FAMILY · OUR CHAPTER PERFORMS AT ⟦EV_U⟧'] },
  { name: 'evt_cert', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['RAVI KUMAR · YOUR PARTICIPATION CERTIFICATE'] },
  { name: 'evt_video', cat: 'MARKETING', nofoot: true, body: '⟦ORG⟧ ⟦EV_U⟧ 🎬\n\nDear {{1}},\n\nHere is a special video from Team ⟦ORG⟧ ⟦EVS_U⟧. Watch, share and feel the excitement!\n\n#⟦EVS_U⟧ – ⟦TAG_U⟧ · Team ⟦ORG⟧ ⟦EVS_U⟧', ex: ['Ravi Kumar'] },
  { name: 'evt_rsvp', cat: 'UTILITY', nofoot: true, body: '{{1}} · {{2}} · {{3}} · {{4}}', ex: ['RAVI KUMAR & FAMILY', '4 PEOPLE', '⟦ORG⟧ BUS', '⟦SITE⟧/k/x'] },
  { name: 'evt_post', cat: 'UTILITY', nofoot: true, body: '{{1}}', ex: ['RAVI KUMAR & FAMILY · ONLY 13 DAYS TO GO'] },
  { name: 'evt_post_all', cat: 'MARKETING', nofoot: true, body: '{{1}}', ex: ['RAVI KUMAR · ONLY 13 DAYS TO GO'] },
  { name: 'evtx_registration_update', cat: 'UTILITY', nofoot: true,
    body: 'Your ⟦ORG⟧ ⟦EV⟧ registration details are updated.\n\n{{1}}\n\nEvent date: ⟦D:2026-12-26:W, d M Y⟧\nVenue: ⟦VENUE⟧, ⟦CITY⟧\n\nYou are getting this message because your family is registered for this event.',
    ex: ['RAVI KUMAR · Registration confirmed · 4 people · ⟦ORG⟧ Bus · Regular food · Reporting 2:30 PM'] },
  { name: 'evt_invite', cat: 'MARKETING', nofoot: true, btn: { type: 'URL', text: 'REGISTER NOW', url: TPL_SITE + '/' },
    body: '*⟦ORG⟧ ⟦EV_U⟧ · FAMILY REGISTRATION* 📝\n\nNAMASTE *{{1}}*,\n\nYOUR FAMILY IS INVITED TO *⟦ORG⟧ ⟦EV_U⟧*, THE ⟦ZONE_U⟧ FAMILY SOCIAL EVENT.\n\n📅 *⟦D:2026-12-26:UW, d M Y⟧*\n📍 *⟦VENUE_U⟧, ⟦CITY_U⟧*\n🚌 ⟦ORG⟧ BUS FROM YOUR CITY · PERFORMANCES · GAMES · FOOD\n\n*{{2}}*: {{3}} FAMILIES HAVE REGISTERED.\n⏰ LAST DATE: *⟦D:2026-12-15:Ud M Y⟧*\n\n' + TPL_TAG,
    ex: ['RAVI KUMAR', 'ALPHA', '12 OF 30'] },
  { name: 'evt_confirm', cat: 'UTILITY', nofoot: true,
    body: '*REGISTRATION CONFIRMED* ✅\n\nDEAR *{{1}}*, YOUR FAMILY REGISTRATION FOR *⟦ORG⟧ ⟦EV_U⟧* IS CONFIRMED.\n\n👨‍👩‍👧 *{{2}}*\n🚌 *{{3}}* · 🍽️ *{{4}} FOOD*\n🏷️ {{5}}\n\n📅 *⟦D:2026-12-26:UW, d M Y⟧*\n📍 *⟦VENUE_U⟧, ⟦CITY_U⟧*\n\nSEE OR CHANGE YOUR ENTRY TILL *⟦D:2026-12-15:Ud M⟧*:\n' + TPL_SITE + '/k/{{6}}\nTHIS LINK IS ONLY FOR YOU, PLEASE DO NOT FORWARD.\n\n' + TPL_TAG,
    ex: ['RAVI KUMAR', '4 PEOPLE · WITH SPOUSE · 2 KIDS', '⟦ORG⟧ BUS', 'REGULAR', 'ALPHA, ⟦CITY_U⟧', 'r_alpha_ravi-kumar.Ab12Cd34'] },
  { name: 'evt_reminder', cat: 'UTILITY', nofoot: true,
    body: '*⟦ORG⟧ ⟦EV_U⟧ · {{1}} TO GO* 🎉\n\nDEAR *{{2}}*, A REMINDER FOR YOUR FAMILY REGISTRATION.\n\n👨‍👩‍👧 *{{3}}*\n🚌 *{{4}}*\n\n📅 *⟦D:2026-12-26:UW, d M Y⟧* · 🕘 *REPORTING 2:30 PM*\n📍 *⟦VENUE_U⟧*, ⟦CITY_U⟧, ⟦REGION_U⟧\n\n' + TPL_TAG,
    ex: ['7 DAYS', 'RAVI KUMAR', '4 PEOPLE · WITH SPOUSE · 2 KIDS', '⟦ORG⟧ BUS · PICKUP CITY BUS STAND, 11:00 AM'] },
  { name: 'evt_eventday', cat: 'UTILITY', nofoot: true,
    body: '*SEE YOU TOMORROW AT ⟦ORG⟧ ⟦EV_U⟧* 🙏\n\nDEAR *{{1}}*,\n\n👨‍👩‍👧 *{{2}}*\n🚌 *{{3}}*\n🕘 *REPORTING 2:30 PM*\n\n📍 *⟦VENUE_U⟧*, ⟦CITY_U⟧, ⟦REGION_U⟧\nPLEASE SHOW THIS MESSAGE AT THE *REGISTRATION DESK*.\n\n' + TPL_TAG,
    ex: ['RAVI KUMAR', '4 PEOPLE · WITH SPOUSE · 2 KIDS', '⟦ORG⟧ BUS · PICKUP CITY BUS STAND, 11:00 AM'] },
  { name: 'evt_tasks', cat: 'UTILITY', nofoot: true,
    body: '*⟦ORG⟧ ⟦EV_U⟧ · PENDING TASKS* 📋\n\nDEAR *{{1}}*,\n\nTEAM: *{{2}}*\nPENDING: *{{3}}*\n\n{{4}}\n\nPLEASE UPDATE THE STATUS ONCE DONE:\n' + TPL_SITE + '/#tasks\n\n' + TPL_TAG,
    ex: ['RAVI KUMAR', 'TRAVEL', '3 TASKS', '1) BOOK THE BUS · DUE ⟦D:2026-12-10:Ud m⟧ (LATE) 2) CONFIRM PICKUP POINTS · DUE ⟦D:2026-12-20:Ud m⟧ 3) SHARE THE BUS LIST · DUE ⟦D:2026-12-25:Ud m⟧'] },
  { name: 'evt_busleft', cat: 'UTILITY', nofoot: true,
    body: '*⟦ORG⟧ ⟦EV_U⟧ · YOUR BUS LEFT* 🚌\n\nDEAR *{{1}}*,\nYOUR ⟦ORG⟧ BUS LEFT *{{2}}* AT *{{3}}*.\n\nIF YOUR FAMILY IS STILL COMING, PLEASE CALL *{{4}}* NOW, OR COME BY YOUR OWN CAR TO *⟦VENUE_U⟧, ⟦CITY_U⟧, ⟦REGION_U⟧*.\n\n' + TPL_TAG,
    ex: ['RAVI KUMAR', 'CITY BUS STAND', '6:40 AM', 'AMIT SHAH · 98250 00000'] },
  { name: 'evt_stage', cat: 'UTILITY', nofoot: true,
    body: '*⟦ORG⟧ ⟦EV_U⟧ · GET READY* 🎭\n\nDEAR *{{1}}*,\n*{{2}}* GOES ON STAGE AT ABOUT *{{3}}*.\n\nPLEASE COME TO THE *BACKSTAGE* NOW WITH YOUR PROPS AND COSTUME. THE STAGE TEAM IS WAITING FOR YOU. 👏\n\n' + TPL_TAG,
    ex: ['RAVI KUMAR', 'ALPHA CHAPTER · RHYTHM OF THE CITY', '10:15 AM'] },
  { name: 'evt_thankyou', cat: 'UTILITY', nofoot: true, btn: { type: 'URL', text: 'PHOTOS AND FEEDBACK', url: TPL_SITE + '/k/{{1}}', example: [TPL_SITE + '/k/r_alpha_ravi-kumar.Ab12Cd34'] },
    body: '*THANK YOU FROM ⟦ORG⟧ ⟦EV_U⟧* 🙏\n\nDEAR *{{1}}*,\nTHANK YOU FOR COMING TO *⟦ORG⟧ ⟦EV_U⟧* WITH YOUR FAMILY ON ⟦D:2026-12-26:Ud M⟧.\n\n📸 THE EVENT PHOTOS ARE READY.\n⭐ PLEASE TELL US HOW THE DAY WAS. IT TAKES 30 SECONDS.\n\nTAP *PHOTOS AND FEEDBACK*. THE LINK IS ONLY FOR YOUR FAMILY.\n\n' + TPL_TAG,
    ex: ['RAVI KUMAR'] },

  { name: 'evt_perform', cat: 'UTILITY', nofoot: true,
    body: '*⟦ORG⟧ ⟦EV_U⟧ · PERFORMANCE UPDATE* 🎭\n\n*DEAR {{1}},*\n\nતમારું ⟦ORG⟧ ⟦EV_U⟧ નું Registration confirm છે. આશા છે કે તમારી Performance ની તૈયારી પૂરજોશમાં ચાલી રહી હશે! 🎉\n\nPerformance માટે જરૂરી તારીખો:\n🎵 *⟦D:2026-12-25:Ud M⟧* – Final music (pen drive અને WhatsApp પર, વધુમાં વધુ 8 મિનિટ)\n🎬 *⟦D:2026-12-22:Ud M⟧* – Group video અને script\n\n📅 *⟦D:2026-12-26:UW, d M Y⟧*\n📍 *⟦VENUE_U⟧, ⟦CITY_U⟧*\n\nવધુ માહિતી માટે તમારા Chapter Convener નો સંપર્ક કરો.\n\n' + TPL_TAG,
    ex: ['RAVI KUMAR'] },

  { name: 'evt_group', cat: 'UTILITY', nofoot: true,
    body: '*⟦ORG⟧ ⟦EV_U⟧ · YOUR PERFORMANCE GROUP* 🎭\n\nDEAR *{{1}}*,\nYOU ARE IN THE PERFORMANCE *{{2}}*.\n\n⏰ ON STAGE: *{{3}}*\n👤 GROUP LEAD: *{{4}}*\n👥 TOGETHER WITH: {{5}}\n\nPLEASE CONNECT WITH YOUR GROUP LEAD FOR THE PRACTICE. 👏\n\n' + TPL_TAG,
    ex: ['RAVI KUMAR', 'RHYTHM OF THE CITY', 'ABOUT 4:30 PM, ⟦D:2026-12-26:Ud M⟧', 'SURESH MEHTA · 98250 00000', 'NEHA SHAH, ANIL JOSHI'] },

  { name: 'evt_leaders', cat: 'UTILITY', nofoot: true,
    body: '*⟦ORG⟧ ⟦EV_U⟧ · LEADERSHIP TEAM* 🤝\n\n*DEAR {{1}},*\n\n*⟦EVS_U⟧ એટલે માહોલ!* 🎉\nઅને આ માહોલ આપણે બધા સાથે મળીને બનાવીએ છીએ.\n\n👉 *જેટલું જેનું વધારે INVOLVEMENT, એટલી વધારે મજા!*\n\nLeadership Team તરીકે તમારો સાથ સૌથી મહત્વનો છે:\n✅ દરેક Member ની Family નું Registration – *⟦D:2026-12-15:Ud M⟧* સુધી\n✅ Chapter ની Performance ની તૈયારી – Final music *⟦D:2026-12-25:Ud M⟧* સુધી\n✅ Bus અને Travel ની વિગત Chapter Group માં share કરો\n\nતમે આગળ આવશો, તો આખું Chapter આગળ આવશે. 💪\n\n📅 *⟦D:2026-12-26:UW, d M Y⟧*\n📍 *⟦VENUE_U⟧, ⟦CITY_U⟧*\n\n' + TPL_TAG,
    ex: ['PRESIDENT RAVI KUMAR'] },
  { name: 'evtx_registration', cat: 'MARKETING', nofoot: true,
    body: '*⟦ORG_U⟧ ⟦EV_U⟧ · Registration open* 📝\n\nNamaste {{1}},\nYour Family is invited to *⟦EV_U⟧*, the ⟦ORG⟧ ⟦ZONE⟧ Family Social Event.\n\n📅 ⟦D:2026-12-26:W, d M Y⟧\n📍 ⟦VENUE⟧, ⟦CITY⟧\n🚌 ⟦ORG⟧ Bus from your city · performances · games · food\n\nRegister in 1 minute: ' + TPL_SITE + '/\nType your name, who is coming, Save.\n⏰ Last date: *⟦D:2026-12-15:d M Y⟧*\n\n{{2}}: {{3}} of {{4}} families have registered.\n\n*' + TPL_FOOT + '*',
    ex: ['RAVI KUMAR', 'ALPHA', '12', '30'] },
  { name: 'evtx_registration_2', cat: 'MARKETING', nofoot: true,
    body: '*⟦ORG_U⟧ ⟦EV_U⟧ · Registration open* 📝\nNamaste {{1}},\nYour family is invited to ⟦EV_U⟧, the ⟦ORG⟧ ⟦ZONE⟧ Family Social Event, on ⟦D:2026-12-26:W, d M Y⟧ at ⟦VENUE⟧, ⟦CITY⟧.\nRegister in 1 minute before ⟦D:2026-12-15:d M⟧: ' + TPL_SITE + '/\n\n*' + TPL_FOOT + '*',
    ex: ['RAVI KUMAR'] },
  { name: 'evtx_thanks', cat: 'UTILITY', nofoot: true,
    body: '*Thank you, {{1}}!*\nYour Family Registration for ⟦ORG⟧ ⟦EV⟧ is done ✅\n\n👪 {{2}}\n🚌 {{3}} · 🍽️ {{4}} food\n🏷️ {{5}}\n\n📅 ⟦D:2026-12-26:W, d M Y⟧\n' + TPL_VENUE + ', ⟦CITY⟧, ⟦REGION⟧\n\nSee or change your entry until ⟦D:2026-12-15:d M⟧:\n' + TPL_SITE + '/k/{{6}}\nIt is only for you, please do not forward this message.\n\n*' + TPL_FOOT + '*',
    ex: ['RAVI KUMAR', '4 people · with spouse · 2 kids', '⟦ORG⟧ Bus', 'Regular', 'ALPHA, ⟦CITY⟧', 'r_alpha_ravi-kumar.Ab12Cd34'] },
  { name: 'evtx_thanks_2', cat: 'UTILITY', nofoot: true, btn: TPL_ENTRY,
    body: '*Thank you, {{1}}!*\nYour family registration for ⟦ORG⟧ ⟦EV⟧ is confirmed: {{2}}.\n\n📅 ⟦D:2026-12-26:W, d M Y⟧\n📍 ⟦VENUE⟧, ⟦CITY⟧\n\nTap *My entry* to see or change your entry until ⟦D:2026-12-15:d M⟧. It is only for you, please do not forward this message.\n\n*' + TPL_FOOT + '*',
    ex: ['RAVI KUMAR', '4 people · with spouse · 2 kids · ⟦ORG⟧ Bus · Regular food'] },
  { name: 'evtx_reminder', cat: 'MARKETING', img: '/b/wa-invite.jpg', btn: TPL_REG,
    body: '*⟦ORG_U⟧ ⟦EV_U⟧ · Registration open* 📝\n\nNamaste {{1}},\nYour Family is invited to *⟦EV_U⟧*, the ⟦ORG⟧ ⟦ZONE⟧ Family Social Event.\n\n📅 ⟦D:2026-12-26:W, d M Y⟧\n📍 ⟦VENUE⟧, ⟦CITY⟧\n🚌 ⟦ORG⟧ Bus from your city · performances · games · food\n\nRegister in 1 minute: tap *Register*, type your name, who is coming, Save.\n⏰ Last date: *⟦D:2026-12-15:d M Y⟧*\n\n{{2}}: {{3}} of {{4}} families have registered.',
    ex: ['RAVI KUMAR', 'ALPHA', '12', '30'] },
  { name: 'evtx_thank_you', cat: 'UTILITY', img: '/b/wa-thanks.jpg', btn: TPL_ENTRY,
    body: '*Thank you, {{1}}!*\nYour Family Registration for ⟦ORG⟧ ⟦EV⟧ is done ✅\n\n👪 {{2}}\n🚌 {{3}} · 🍽️ {{4}} food\n🏷️ {{5}}\n\n📅 ⟦D:2026-12-26:W, d M Y⟧\n' + TPL_VENUE + ', ⟦CITY⟧, ⟦REGION⟧\n\nTap *My entry* to see or change your entry until ⟦D:2026-12-15:d M⟧. It is only for you, please do not forward this message.',
    ex: ['RAVI KUMAR', '4 people · with spouse · 2 kids', '⟦ORG⟧ Bus', 'Regular', 'ALPHA, ⟦CITY⟧'] },
  { name: 'evtx_not_coming', cat: 'UTILITY', btn: TPL_ENTRY,
    body: '*Thank you, {{1}}!*\nWe noted that you cannot come to ⟦ORG⟧ ⟦EV⟧ this time.\n\nPlans changed? Tap *My entry* to change your entry until ⟦D:2026-12-15:d M⟧. It is only for you, please do not forward this message.',
    ex: ['RAVI KUMAR'] },
  { name: 'evtx_private_link', cat: 'UTILITY', btn: TPL_ENTRY,
    body: '*⟦ORG⟧ ⟦EV⟧* 🔒\nHere is the private link for the ⟦EV⟧ entry of {{1}}.\n\nTap *My entry* to see or change it until ⟦D:2026-12-15:d M⟧. It is only for you, please do not forward this message. Did not ask for it? Ignore this message.',
    ex: ['RAVI KUMAR (ALPHA)'] },
  { name: 'evtx_event_reminder', cat: 'UTILITY', img: '/b/wa-invite.jpg', btn: TPL_ENTRY,
    body: '*⟦ORG⟧ ⟦EV⟧ · Event reminder*\nYour family registration: {{1}} ⏳\n\n👪 {{2}}\n🚌 {{3}}\n\n📅 ⟦D:2026-12-26:W, d M Y⟧\n' + TPL_VENUE + ', ⟦CITY⟧, ⟦REGION⟧\n\nTap *My entry* to see your entry.',
    ex: ['12 days to go', 'RAVI KUMAR · 4 people', '⟦ORG⟧ Bus'] },

  { name: 'evtx_event_day', cat: 'UTILITY', img: '/b/wa-invite.jpg', btns: [TPL_ENTRY, TPL_MAP],
    body: '*⟦ORG⟧ ⟦EV⟧ · Event details for tomorrow* 📅\nDear {{1}},\nYour family registration: {{2}}\n\n📅 ⟦D:2026-12-26:W, d M Y⟧\n🕘 Reporting time: {{3}}\n🚌 {{4}}\n' + TPL_VENUE + ', ⟦CITY⟧, ⟦REGION⟧\n\nTap *Venue map* for the way to the venue and *My entry* to see your entry.',
    ex: ['Ravi', 'RAVI KUMAR · 4 people', '10:00 AM', '⟦ORG⟧ Bus · pickup Town Hall at 7:00 AM'] },
  { name: 'evtx_bus_details', cat: 'UTILITY', btn: TPL_ENTRY,
    body: '*⟦ORG⟧ ⟦EV⟧ · Your bus details* 🚌\nDear {{1}},\nYour family travels on the ⟦ORG⟧ Bus from {{2}} to ⟦EV⟧ on ⟦D:2026-12-26:W, d M Y⟧.\n\n📍 Pickup point: {{3}}\n🕘 Pickup time: {{4}}\n👤 Bus coordinator: {{5}}\n\nPlease reach the pickup point 15 minutes before the time. Tap *My entry* to see your entry.',
    ex: ['Ravi', 'City', 'Town Hall', '7:00 AM', 'AMIT SHAH · 98250 12345'] },
  { name: 'evtx_entry_changed', cat: 'UTILITY', btn: TPL_ENTRY,
    body: '*⟦ORG⟧ ⟦EV⟧ · Entry changed* ✏️\nDear {{1}},\nYour ⟦EV⟧ family registration is changed. It is now:\n\n👪 {{2}}\n🚌 {{3}} · 🍽️ {{4}} food\n\nDid you not change it? Tell your chapter convener. Tap *My entry* to see it. It is only for you, please do not forward this message.',
    ex: ['Ravi', '4 people · with spouse · 2 kids', '⟦ORG⟧ Bus', 'Regular'] },
  { name: 'evtx_checkin', cat: 'UTILITY', btn: null,
    body: '*⟦ORG⟧ ⟦EV⟧ · Check-in done* ✅\nDear {{1}},\nYour family check-in at ⟦EV⟧ is done.\n\n👪 {{2}} checked in\n🍽️ {{3}} food\n\nThank you for coming. Have a good day at ⟦EV⟧.',
    ex: ['Ravi', '4 people · 2 adults, 2 kids', 'Regular'] },
  { name: 'evtx_team_jobs', cat: 'UTILITY', btn: TPL_OPEN,
    body: '*⟦ORG⟧ ⟦EV⟧ · Team jobs* 📋\nDear {{1}},\nStatus of your team {{2}}: {{3}}.\n\nPending: {{4}}\n\nTap *Open ⟦EVS⟧* and mark each job done when it is finished.',
    ex: ['Ravi', 'Food', '3 of 8 jobs done', '1. Book the caterer · 2. Final food count by ⟦D:2026-12-20:d M⟧'] },
  { name: 'evtx_team_login', cat: 'UTILITY', btn: TPL_OPEN,
    body: '*⟦ORG⟧ ⟦EV⟧ · Team login* 🔑\nDear {{1}},\nZA / CA added you to the ⟦EV⟧ team as: {{2}}.\n\nTap *Open ⟦EVS⟧*, then log in with this mobile number and the team PIN. ZA or CA will tell you the team PIN on a call.',
    ex: ['Ravi', 'Operation coordinator'] },
  { name: 'evtx_chapter_card', cat: 'UTILITY', img: '/b/wa-invite.jpg', btn: TPL_OPEN,
    body: '*⟦ORG⟧ ⟦EV⟧ · Chapter registration report* 📊\nDear {{1}},\nRegistration status of your chapter {{2}}: {{3}} of {{4}} members registered ({{5}}), rank {{6}}.\n\nTap *Open ⟦EVS⟧* to see the full list.',
    ex: ['Ravi', 'PINE', '12', '30', '40%', '3 of 12'] },
  { name: 'evtx_notice', cat: 'UTILITY', btn: TPL_OPEN, body: TPL_NOTE, ex: TPL_NOTEX },
  { name: 'evtx_notice_photo', cat: 'UTILITY', img: '/b/wa-invite.jpg', btn: TPL_OPEN, body: TPL_NOTE, ex: TPL_NOTEX },
];
const tplLang = env => env.WA_LANG || 'en';

const TPL_CAT_EVERY = 3600e3;

const AIS_WAIT = 30 * 60e3;
async function aisCampMap(env) { try { return JSON.parse((await getMeta(env, 'ais_camp')) || '{}') || {}; } catch { return {}; } }
async function aisMark(env, camp, st, info) {
  const m = await aisCampMap(env); m[camp] = { st, ts: Date.now(), info: String(info || '').slice(0, 140) };
  try { await setMeta(env, 'ais_camp', JSON.stringify(m)); } catch { }
}
async function aisState(env) {
  const m = await aisCampMap(env), c = {}, s = {}, now = Date.now(), wait = envMs(env, 'AIS_WAIT', AIS_WAIT);
  for (const d of WA_TPL) c[d.name] = d.cat;
  for (const n of WA_NEW) { const x = m[aisCamp(env, n)]; s[n] = x && x.st === 'NOCAMP' && now - x.ts < wait ? 'PENDING' : 'APPROVED'; }
  return { c, s };
}
async function tplState(env) {
  if (waOnb(env)) return onbState(env);
  if (await aisOn(env)) return aisState(env);
  const every = envMs(env, 'TPL_CAT_EVERY', TPL_CAT_EVERY);
  let o = null; try { o = JSON.parse((await getMeta(env, 'wa_tplcat')) || 'null'); } catch { }
  const pend = o && o.s && (Object.keys(TPL_ALT).some(n => [n, TPL_ALT[n]].some(x => o.s[x] && o.s[x] !== 'APPROVED') && ![n, TPL_ALT[n]].some(x => o.s[x] === 'APPROVED'))
    || WA_NEW.some(n => /^(PENDING|IN_APPEAL)$/.test(o.s[n] || '')));
  const ev = pend ? Math.min(every, envMs(env, 'TPL_PEND_EVERY', 5 * 60e3)) : every;
  if (o && o.ts && Date.now() - o.ts < ev) return { c: o.c || {}, s: o.s || {} };
  const l = await tplList(env);
  if (l.ok) return { c: l.cats, s: l.sts };
  const c = (o && o.c) || {}, st = (o && o.s) || {};
  await setMeta(env, 'wa_tplcat', JSON.stringify({ ts: Date.now() - every + Math.min(every, 10 * 60e3), c, s: st }));
  return { c, s: st };
}

async function tplGate(env, name) {
  if (!tplNow(env, name)) return { skip: 1, info: 'not sent: ' + name + ' is not in use now' };
  const d = WA_TPL.find(t => t.name === name) || (name.startsWith(LIB_PRE) ? { cat: 'UTILITY' } : null);
  if (!d) return { skip: 1, info: 'not sent: ' + name + ' is not a Utility template (only Utility messages go)' };
  const o = await tplState(env), cat = o.c[name] || d.cat, st = o.s[name] || '';
  if (cat !== 'UTILITY' && !(d.cat === 'MARKETING' && cat === 'MARKETING')) return { skip: 1, info: 'not sent: Meta has ' + name + ' as ' + cat.toLowerCase() + ' (only Utility messages go)' };
  if (st && st !== 'APPROVED') return { skip: 2, info: 'waits: ' + name + ' is ' + (st === 'MISSING' ? 'not made in Meta yet' : st.toLowerCase().replace(/_/g, ' ') + ' at Meta') };
  return null;
}

const tplGo = (o, n) => { const d = WA_TPL.find(t => t.name === n), c = o.c[n] || (d && d.cat); return !!d && o.s[n] === 'APPROVED' && (c === 'UTILITY' || (d.cat === 'MARKETING' && c === 'MARKETING')); };
function altOf(t, a) {
  const p = t.params || [];
  if (a === 'evtx_thanks_2') return { name: a, params: [p[0], [p[1], p[2], p[3] ? p[3] + ' food' : ''].filter(Boolean).join(' · ')], url: p[5] || t.url, for: t.name };
  if (a === 'evtx_registration_2') return { name: a, params: [p[0] || 'Member'], for: t.name };
  return t;
}

async function newSwap(env, t) {
  if (!t || !t.old) return t;
  const o = await tplState(env), b = t.old.name;
  return !tplGo(o, t.name) && (tplGo(o, b) || tplGo(o, TPL_ALT[b])) ? t.old : t;
}

const sendWaits = async (env, n) => { const o = await tplState(env), L = [n, NEW_OLD[n], TPL_ALT[NEW_OLD[n]]].filter(Boolean); return L.some(x => o.s[x]) && !L.some(x => tplGo(o, x)); };

async function altSwap(env, t) {
  const a = t && TPL_ALT[t.name]; if (!a) return t;
  const o = await tplState(env);
  return !tplGo(o, t.name) && tplGo(o, a) ? altOf(t, a) : t;
}
const tplReady = async (env, name) => { const o = await tplState(env); return o.c[name] === 'UTILITY' && o.s[name] === 'APPROVED'; };
const tplWaits = async (env, name) => { const o = await tplState(env); return !!o.s[name] && o.s[name] !== 'APPROVED'; };

const LIB_LANG = 'en_US', LIB_PRE = 'evtx_ready_';
const LIB_C = { event: '⟦ORG⟧ ⟦EV⟧', date: '⟦D:2026-12-26:W, d M Y⟧', venue: '⟦VENUE⟧, ⟦CITY⟧', org: '⟦ORG⟧ ⟦ZONE⟧' };
const LIB_KEYS = {
  evtx_thank_you: ['fullname', 'family', 'bus', 'food', 'chapter'], evtx_not_coming: ['fullname'], evtx_private_link: ['who'],
  evtx_event_reminder: ['countdown', 'regline', 'bus'], evtx_event_day: ['name', 'regline', 'report', 'bus'],
  evtx_bus_details: ['name', 'city', 'pickup', 'ptime', 'coord'], evtx_entry_changed: ['name', 'family', 'bus', 'food'],
  evtx_checkin: ['name', 'family', 'food'], evtx_team_jobs: ['name', 'team', 'status', 'pending'], evtx_team_login: ['name', 'role'],
  evtx_chapter_card: ['name', 'chapter', 'reg', 'members', 'pct', 'rank'], evtx_notice: ['name', 'from', 'text'], evtx_notice_photo: ['name', 'from', 'text'],
};
const LIB_L = { name: 'First name', fullname: 'Full name', who: 'Name (chapter)', family: 'Family', regline: 'Name · people', bus: 'Travel', food: 'Food',
  chapter: 'Chapter, city', countdown: 'Days to go', report: 'Reporting time', city: 'City', pickup: 'Pickup point', ptime: 'Pickup time', coord: 'Bus coordinator',
  team: 'Team', status: 'Jobs done', pending: 'Pending jobs', role: 'Role', reg: 'Registered', members: 'Members', pct: '% registered', rank: 'Rank',
  from: 'From', text: 'Notice', event: 'Event name', date: 'Event date', venue: 'Venue', org: 'Organiser' };

const LIB_FIND = {
  evtx_thank_you: ['registration', 'event registration', 'confirmation'], evtx_not_coming: ['cancel', 'registration'], evtx_private_link: ['link', 'access'],
  evtx_event_reminder: ['event reminder', 'event', 'reminder'], evtx_event_day: ['event reminder', 'event details', 'event'],
  evtx_bus_details: ['pickup', 'transport', 'travel'], evtx_entry_changed: ['update', 'details updated', 'change'], evtx_checkin: ['check-in', 'check in', 'arrival'],
  evtx_team_jobs: ['task', 'pending', 'reminder'], evtx_team_login: ['account', 'access', 'welcome'], evtx_chapter_card: ['status', 'report', 'update'],
  evtx_notice: ['update', 'notice', 'information'], evtx_notice_photo: ['update', 'notice', 'information'],
};
const libOn = env => env.WA_LIB === '1';
const libGet = async env => { if (!libOn(env)) return {}; try { return JSON.parse((await getMeta(env, 'wa_lib')) || '{}') || {}; } catch { return {}; } };
const libReady = async (env, our) => { const L = (await libGet(env))[our]; return !!L && await tplReady(env, L.name); };
const tplUse = async (env, name) => (await tplReady(env, name)) || (await libReady(env, name));
const libHas = our => { const K = LIB_KEYS[our] || []; return [...new Set([...K, ...(K.some(k => ['fullname', 'regline', 'who'].includes(k)) ? ['name', 'fullname'] : []), ...(K.includes('name') ? ['fullname'] : []), 'report', 'event', 'date', 'venue', 'org'])]; };
async function libVals(env, our, params, sample) {
  const V = { ...LIB_C };
  (LIB_KEYS[our] || []).forEach((k, i) => { if (params && params[i] != null && String(params[i]) !== '') V[k] = String(params[i]); });
  if (V.regline && !V.fullname) V.fullname = V.regline.split(' · ')[0];
  if (V.who && !V.fullname) V.fullname = V.who.replace(/\s*\([^)]*\)\s*$/, '');
  if (V.fullname && !V.name) V.name = firstName(V.fullname) || V.fullname;
  if (V.name && !V.fullname) V.fullname = V.name;
  if (!V.report) V.report = sample ? '2:30 PM' : String((await eventSet(env)).report || '').trim() || '2:30 PM';
  return V;
}

async function libSwap(env, tpl) {
  if (!tpl || !LIB_KEYS[tpl.name] || (await tplReady(env, tpl.name))) return tpl;
  const L = (await libGet(env))[tpl.name];
  if (!L || !(await tplReady(env, L.name))) return tpl;
  const V = await libVals(env, tpl.name, tpl.params);
  return { name: L.name, lang: L.lang, params: L.slots.map(k => V[k] == null || V[k] === '' ? '-' : String(V[k])), names: L.named ? L.toks : null, url: L.btn === 'dyn' ? tpl.url : undefined, for: tpl.name };
}

function libCard(x) {
  const t = v => String(v == null ? '' : v);
  if (!x || typeof x !== 'object') return null;
  const C = Array.isArray(x.components) ? x.components : [];
  const body = t(x.body || (C.find(c => String(c.type).toUpperCase() === 'BODY') || {}).text);
  const hd = x.header != null ? x.header : C.find(c => String(c.type).toUpperCase() === 'HEADER');
  const htext = typeof hd === 'string' ? hd : hd && typeof hd === 'object' ? (String(hd.format || 'TEXT').toUpperCase() === 'TEXT' ? t(hd.text) : null) : '';
  const B = Array.isArray(x.buttons) ? x.buttons : ((C.find(c => String(c.type).toUpperCase() === 'BUTTONS') || {}).buttons || []);
  if (!x.name || !body || htext === null || /\{\{/.test(htext)) return null;
  if (x.category && String(x.category).toUpperCase() !== 'UTILITY') return null;
  if (B.length > 1 || B.some(b => String(b.type).toUpperCase() !== 'URL')) return null;
  const toks = [...new Set([...body.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map(m => m[1]))];
  if (toks.every(k => /^\d+$/.test(k))) toks.sort((a, b) => a - b);
  if (!toks.length || toks.length > 8) return null;
  const ex = Array.isArray(x.body_params) ? x.body_params.map(t) : [], ty = Array.isArray(x.body_param_types) ? x.body_param_types.map(t) : [];
  return { lib: t(x.name).slice(0, 120), lang: t(x.language || LIB_LANG), topic: t(x.topic).slice(0, 80), use: t(x.usecase).slice(0, 80), header: htext.slice(0, 120), body: body.slice(0, 1024), toks, ex, ty,
    btn: B[0] ? { text: t(B[0].text).slice(0, 40), url: t(B[0].url).slice(0, 300) } : null };
}

function libGuess(our, c) {
  const has = libHas(our), own = (LIB_KEYS[our] || []).filter(k => !['fullname', 'who', 'name'].includes(k)), used = new Set();
  return c.toks.map((tk, i) => {
    const ex = String(c.ex[i] || '').toLowerCase(), ty = String(c.ty[i] || '').toLowerCase(), near = c.body.split('{{')[i] || '';
    let k = '';
    if (i === 0 && /\b(hi|hello|dear|hey)\b[^{]*$/i.test(near)) k = 'name';
    else if (/date/.test(ty) || /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b|\d{1,2}\/\d{1,2}|\bdate\b/.test(ex + ' ' + tk)) k = 'date';
    else if (/time/.test(ty + ' ' + tk) || /\d{1,2}:\d{2}|\b[ap]\.?m\.?\b/.test(ex)) k = has.includes('ptime') ? 'ptime' : 'report';
    else if (/address|location|venue|place/.test(ty + ' ' + tk + ' ' + ex + ' ' + near.slice(-24).toLowerCase())) k = has.includes('pickup') ? 'pickup' : 'venue';
    else if (/business|company|organi[sz]/.test(ty + ' ' + tk) || /\b(with|from|for)\s*$/i.test(near)) k = 'event';
    else if (/name/.test(ty + ' ' + tk) && i === 0) k = 'name';
    if (!k || (used.has(k) && !['event', 'date', 'venue'].includes(k))) k = own.find(x => !used.has(x)) || 'event';
    used.add(k); return k;
  });
}
async function libFetch(env, q) {
  let r, j = null;
  try {
    r = await fetchT(tplBase(env) + 'message_template_library?' + q + '&language=' + LIB_LANG + '&limit=40', { headers: { authorization: 'Bearer ' + env.WA_META_TOKEN }, signal: AbortSignal.timeout(15000) });
    j = await r.json().catch(() => null);
  } catch { return { ok: false, error: 'Meta could not be reached. Try again later.' }; }
  if (!r.ok || !j || !Array.isArray(j.data)) return tplErr(env, j, r, 'Meta library not read');
  return { ok: true, data: j.data };
}
async function libFind(env, our) {
  const seen = new Set(), list = []; let bad = null, n = 0;
  for (const w of LIB_FIND[our] || ['update']) {
    const f = await libFetch(env, 'search=' + encodeURIComponent(w));
    if (!f.ok) { bad = f; continue; }
    for (const x of f.data) { n++; const c = libCard(x); if (c && !seen.has(c.lib)) { seen.add(c.lib); list.push({ ...c, guess: libGuess(our, c) }); } }
    if (list.length >= 12) break;
  }
  if (!list.length && bad) return bad;
  const d = WA_TPL.find(t => t.name === our), V = await libVals(env, our, d && d.ex, true);
  return { ok: true, for: our, read: n, keys: libHas(our).map(k => ({ k, l: LIB_L[k] || k, v: V[k] || '' })), list: list.slice(0, 12), now: (await libGet(env))[our] || null };
}
const libHash = v => { let h = 5381; for (const ch of String(v)) h = (h * 33 + ch.charCodeAt(0)) >>> 0; return h.toString(36).slice(0, 4); };
async function libMake(env, b) {
  const our = String(b.for || ''), d = WA_TPL.find(t => t.name === our);
  if (!d || !LIB_KEYS[our]) return { ok: false, status: 400, error: 'Pick one of the website\'s messages.' };
  const all = await libGet(env);
  if (b.off) { delete all[our]; await setMeta(env, 'wa_lib', JSON.stringify(all)); return { ok: true, off: true }; }
  const lib = String(b.lib || '').slice(0, 120);
  if (!/^[a-z0-9_]{2,120}$/.test(lib)) return { ok: false, status: 400, error: 'Pick a ready template.' };
  let f = await libFetch(env, 'name=' + encodeURIComponent(lib));
  let c = f.ok ? f.data.map(libCard).find(x => x && x.lib === lib) : null;
  if (!c) { const g = await libFetch(env, 'search=' + encodeURIComponent(lib)); if (g.ok) c = g.data.map(libCard).find(x => x && x.lib === lib); else if (!f.ok) return g; }
  if (!c) return { ok: false, status: 400, error: 'This ready template cannot be used: it needs a picture, a phone number or other buttons. Pick another one.' };
  const has = libHas(our), slots = Array.isArray(b.slots) ? b.slots.map(String) : [];
  if (slots.length !== c.toks.length || slots.some(k => !has.includes(k))) return { ok: false, status: 400, error: 'Pick a value for every {{ }} of the template.' };
  const B = [d.btn, ...(d.btns || [])].filter(Boolean), dyn = B.some(x => x === TPL_ENTRY);
  const name = LIB_PRE + our.replace(/^evtx_/, '') + '_' + libHash(lib);
  const body = { name, language: LIB_LANG, category: 'UTILITY', library_template_name: lib };
  if (c.btn) body.library_template_button_inputs = [dyn ? { type: 'URL', url: { base_url: TPL_SITE + '/k/{{1}}', url_suffix_example: TPL_ENTRY.example[0] } } : { type: 'URL', url: { base_url: TPL_SITE + '/' } }];
  let r, j = null;
  try {
    r = await fetchT(tplBase(env) + (env.WA_WABA_ID || WA_WABA) + '/message_templates', { method: 'POST', headers: { authorization: 'Bearer ' + env.WA_META_TOKEN, 'content-type': 'application/json' },
      body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
    j = await r.json().catch(() => null);
  } catch { return { ok: false, error: 'Meta could not be reached. Try again later.' }; }
  const there = !(r.ok && j && j.id) && (await tplAll(env)).some(x => x.name === name && x.lang === LIB_LANG);
  if (!(r.ok && j && j.id) && !there) return tplErr(env, j, r, 'Not created');
  all[our] = { name, lib, lang: LIB_LANG, toks: c.toks, named: c.toks.some(k => !/^\d+$/.test(k)), slots, btn: c.btn ? (dyn ? 'dyn' : 'static') : '', ts: Date.now() };
  await setMeta(env, 'wa_lib', JSON.stringify(all));
  const after = await tplList(env);
  return { ok: true, name, st: String((j && j.status) || 'APPROVED').toUpperCase().slice(0, 40), ...(after.ok ? { list: after.list, lib: after.lib, libOn: after.libOn, missing: after.missing, lang: after.lang } : {}) };
}
const tplOr = async (env, t, alt) => (!alt || (await tplUse(env, t.name)) || !(await tplUse(env, alt.name)) ? t : alt);

async function metaText(env, text, name, img, from) {
  const u = metaFromText(text, name, img), t = u.params[0], b = u.params[2];
  const n = { name: img ? 'evtx_notice_photo' : 'evtx_notice', params: [u.params[1], from || 'ZA / CA', t === 'Message' || t === b ? b : t + ': ' + b], img: u.img };
  return tplOr(env, n, u);
}
const UTIL_NOTE = 'Only Utility messages go on WhatsApp: the registration reminder is a Marketing message, so it is not sent. Download the picture and send it to the chapter leaders; they share it in their chapter group.';

async function utilClean(env) {
  if (!waMeta(env) || await getMeta(env, 'util108')) return;
  await env.DB.batch([
    env.DB.prepare("UPDATE outbox SET state = 3, info = 'only Utility messages: the reminder is Marketing' WHERE state = 0 AND batch IN (SELECT id FROM batches WHERE kind = 'remind')"),
    env.DB.prepare("UPDATE outbox SET state = 3, info = 'only Utility messages: not registered' WHERE state = 0 AND reg = 0 AND batch IN (SELECT id FROM batches WHERE kind = 'cd')"),
    env.DB.prepare("INSERT INTO meta (k, v) VALUES ('util108', ?1) ON CONFLICT(k) DO UPDATE SET v = ?1").bind(Date.now()),
  ]);
}
const TPL_HINT = {
  190: 'The WhatsApp key (WA_META_TOKEN) is not valid or has expired. Make a new system-user token and put it in Cloudflare.',
  200: 'The WhatsApp key needs the whatsapp_business_management permission, and the WhatsApp account ⟦ORG⟧ ⟦EV⟧ must be given to the system user.',
  10: 'The WhatsApp key needs the whatsapp_business_management permission, and the WhatsApp account ⟦ORG⟧ ⟦EV⟧ must be given to the system user.',
  100: 'Meta did not accept it. If it says the account does not exist, check WA_WABA_ID (the WhatsApp account id, not the phone number id).',
  80008: 'Too many template changes in a short time. Wait an hour and try again.',
};

function tplErr(env, j, r, what) {
  const e = (j && j.error) || {}, code = +e.code || 0, sub = +e.error_subcode || 0;
  const said = String([e.error_user_title, e.error_user_msg].filter(Boolean).join(': ') || (e.error_data && e.error_data.details) || e.message || (r ? 'HTTP ' + r.status : 'no answer')).replace(/\s+/g, ' ').slice(0, 300);
  return { ok: false, code, error: ((what ? what + ': ' : '') + said + (code ? ' (code ' + code + (sub ? '/' + sub : '') + ')' : '')).split(env.WA_META_TOKEN).join('***'), hint: TPL_HINT[code] || '' };
}
const tplBase = env => env.WA_META_URL || META_API + (env.WA_GRAPH || META_VER) + '/';

const AIS_SAMPLE = /^(cart_drop_wit|order_informa|sample_templ)/;
async function tplAllFull(env, waba) {
  try { const r = await fetchT(tplBase(env) + waba + '/message_templates?fields=name,status,category,language&limit=200', { headers: { authorization: 'Bearer ' + env.WA_META_TOKEN }, signal: AbortSignal.timeout(12000) });
    const j = await r.json().catch(() => null); return (j && j.data || []).map(x => [String(x.name).slice(0, 80), String(x.status || ''), String(x.category || ''), String(x.language || '')]); } catch { return []; }
}
async function wabaScan(env) {
  const T = env.WA_META_TOKEN, base = tplBase(env), hide = x => String(x || '').split(T).join('***').slice(0, 120);
  const g = async u => { const r = await fetchT(base + u, { headers: { authorization: 'Bearer ' + T }, signal: AbortSignal.timeout(12000) }); const j = await r.json().catch(() => null); return { ok: r.ok && j && !j.error, j }; };
  const ids = new Set([WA_WABA, WA_WABA2, env.WA_WABA_ID].filter(Boolean).map(String));
  try {
    const d = await g('debug_token?input_token=' + encodeURIComponent(T));
    const sc = d.ok && d.j.data && d.j.data.granular_scopes || [];
    sc.filter(x => /whatsapp/.test(x.scope)).forEach(x => (x.target_ids || []).forEach(i => ids.add(String(i))));
  } catch { }
  const out = [];
  for (const w of ids) {
    const a = { id: w.slice(-4) };
    try {
      const t = await g(w + '/message_templates?fields=name,status&limit=200');
      if (t.ok) { const L = t.j.data || []; a.templates = L.length; a.aisensy = L.some(x => AIS_SAMPLE.test(x.name)); a.ours = L.filter(x => WA_NEW.includes(x.name)).length; }
      else a.templates = 'no: ' + hide(t.j && t.j.error && t.j.error.message);
      const p = await g(w + '/phone_numbers?fields=id,status,platform_type,code_verification_status,quality_rating,messaging_limit_tier');
      if (p.ok) { const L = p.j.data || []; a.phones = L.length; const m = L.find(x => String(x.id) === String(env.WA_PHONE_ID));
        a.our_phone = m ? { status: m.status || '', platform: m.platform_type || '', quality: m.quality_rating || '', tier: m.messaging_limit_tier || '' } : false; }
      else a.phones = 'no: ' + hide(p.j && p.j.error && p.j.error.message);
    } catch { a.error = 'not read'; }
    out.push(a);
  }
  return out;
}
async function tplPing(env, fresh) {
  let o = null; try { o = JSON.parse((await getMeta(env, 'wa_tplseen3')) || 'null'); } catch { }
  if (!o || !o.ts || Date.now() - o.ts > (fresh ? 2 : 30) * 60e3) {
    const l = await tplList(env);
    o = l.ok ? { ts: Date.now(), read: true, waba: String(l.waba).slice(-4), n: l.all.length, aisensy: l.all.some(x => AIS_SAMPLE.test(x.name)),
        ours: Object.fromEntries(WA_NEW.map(n => [n, l.sts[n] || 'MISSING'])), all: (await tplAllFull(env, l.waba)) }
      : { ts: Date.now(), read: false, error: String(l.error || '').slice(0, 160) };
    if (env.WA_META_TOKEN) { try { o.accounts = await wabaScan(env); } catch (e) { o.accounts = { error: 'not read' }; } }
    try { await setMeta(env, 'wa_tplseen3', JSON.stringify(o)); } catch { }
  }
  const am = await aisCampMap(env), now = Date.now();
  const camps = Object.fromEntries(Object.entries(am).map(([k, v]) => [k, { st: v.st, min_ago: Math.round((now - v.ts) / 60e3) }]));
  let ap = null; try { ap = JSON.parse((await getMeta(env, 'ais_prj')) || 'null'); } catch { }
  const aisensy_project = !aisPrjOn(env) ? { on: false } : ap && ap.ts ? { on: true, ok: !!ap.ok, err: ap.err || '', min_ago: Math.round((now - ap.ts) / 60e3),
    templates: Object.fromEntries(WA_NEW.map(n => [n, ap.t && ap.t[aisTpl(env, n)] ? ap.t[aisTpl(env, n)].st : 'MISSING'])), campaigns: Object.fromEntries(WA_NEW.map(n => [n, ap.c && ap.c[aisCamp(env, n)] ? ap.c[aisCamp(env, n)].st : 'NONE'])) } : { on: true, read: false };
  let mt = null; try { mt = JSON.parse((await getMeta(env, 'ais_mt')) || 'null'); } catch { }
  const aisensy_templates = !mt ? { read: false } : mt.ok ? { min_ago: Math.round((now - mt.ts) / 60e3), ...Object.fromEntries(WA_NEW.map(n => [n, mt.t[aisTpl(env, n)] ? mt.t[aisTpl(env, n)].st : 'MISSING'])) } : { read: false, why: mt.why, min_ago: Math.round((now - mt.ts) / 60e3) };
  return { ok: true, wa: waOnb(env) ? 'onbbits' : (await aisOn(env)) ? 'aisensy' : 'meta', aisensy_campaigns: camps, aisensy_templates, aisensy_project: aisensy_project.on && ap && ap.basic ? { on: true, basic: true } : aisensy_project, ...o, age_min: Math.round((now - o.ts) / 60e3) };
}
async function tplAll(env) { const l = await tplList(env); return l.ok ? l.all : []; }
async function tplList(env, fresh) {
  if (!env.WA_META_TOKEN) return { ok: false, error: 'Meta token is not in Cloudflare: template approval is not read (AiSensy sends anyway).' };
  let waba = env.WA_WABA_ID || WA_WABA; const lang = tplLang(env);
  let r, j = null;
  const get = async w => { r = await fetchT(tplBase(env) + w + '/message_templates?fields=name,language,status,category,rejected_reason,quality_score&limit=200',
    { headers: { authorization: 'Bearer ' + env.WA_META_TOKEN }, signal: AbortSignal.timeout(15000) }); j = await r.json().catch(() => null); };
  try {
    await get(waba);
    if (!env.WA_WABA_ID && !(r.ok && j && Array.isArray(j.data)) && +(j && j.error && j.error.code) === 100) {
      const r0 = r, j0 = j; if (WA_WABA2) await get(WA_WABA2);
      if (r.ok && j && Array.isArray(j.data)) waba = WA_WABA2; else { r = r0; j = j0; }
    }
  } catch { return { ok: false, error: 'Meta could not be reached. Try again later.' }; }
  if (!r.ok || !j || !Array.isArray(j.data)) return tplErr(env, j, r);
  const t = v => String(v == null ? '' : v).slice(0, 200);
  const all = j.data.map(x => ({ name: t(x.name), lang: t(x.language), st: t(x.status).toUpperCase(), cat: t(x.category).toUpperCase(), why: t(x.rejected_reason), q: t(x.quality_score && x.quality_score.score) }));
  const how = d => ({ img: d.img || '', body: d.body, ex: d.ex || [], foot: d.nofoot ? '' : TPL_FOOT, btns: (d.btns || (d.btn ? [d.btn] : [])).map(b => ({ text: b.text, url: b.url, ex: (b.example || [])[0] || '' })) });
  const list = WA_TPL.filter(d => tplNow(env, d.name)).map(d => {
    const m = all.find(x => x.name === d.name && x.lang === lang);
    return m ? { name: d.name, want: d.cat, img: !!d.img, how: how(d), st: m.st, cat: m.cat, why: m.why && m.why !== 'NONE' ? m.why : '', q: m.q }
      : { name: d.name, want: d.cat, img: !!d.img, how: how(d), st: 'MISSING', other: all.filter(x => x.name === d.name).map(x => x.lang).join(', ') };
  });
  const cats = {}, sts = {}, lib = {}, LB = await libGet(env);
  for (const x of list) { if (x.cat) cats[x.name] = x.cat; sts[x.name] = x.st; }
  for (const [our, L] of Object.entries(LB)) {
    const m = all.find(x => x.name === L.name && x.lang === L.lang);
    lib[our] = { name: L.name, lib: L.lib, st: m ? m.st : 'MISSING', cat: m ? m.cat : '', slots: L.slots };
    if (m) { cats[L.name] = m.cat; sts[L.name] = m.st; }
  }
  try { await setMeta(env, 'wa_tplcat', JSON.stringify({ ts: Date.now(), c: cats, s: sts })); } catch { }
  const aisNow = await aisOn(env);
  if (aisNow) { const am = await aisCampMap(env); list.forEach(x => { const a = am[aisCamp(env, x.name)]; x.camp = aisCamp(env, x.name); x.atpl = aisTpl(env, x.name); x.ais = a ? { st: a.st, ago: Math.max(0, Math.round((Date.now() - a.ts) / 60e3)), info: a.info } : null; }); }
  let amt = null;
  if (aisNow) { const o = await aisMtRead(env, !!fresh); amt = { ok: o.ok, why: o.why, ago: Math.round((Date.now() - o.ts) / 60e3) };
    if (o.ok) list.forEach(x => { x.am = o.t[aisTpl(env, x.name)] || { st: 'MISSING' }; }); }
  let prj = { on: false };
  if (aisNow && aisPrjOn(env)) { const o = await aisPrjSync(env, fresh ? true : false); prj = { on: true, ok: !!o.ok, basic: !!o.basic, err: o.err || '', ago: Math.round((Date.now() - (o.ts || 0)) / 60e3), made: o.made || [] };
    if (o.ok) list.forEach(x => { x.prj = { t: o.t[aisTpl(env, x.name)] || null, c: o.c[aisCamp(env, x.name)] || null }; }); }
  return { ok: true, aisOn: aisNow, prj, amt, waba, lang, list, lib, libOn: libOn(env), all: all.map(({ name, lang }) => ({ name, lang })), cats, sts, missing: list.filter(x => x.st === 'MISSING' && WA_NEW.includes(x.name)).length };
}

async function tplUpload(env, origin, file) {
  let a = null, st = [];
  try { a = await env.ASSETS.fetch(new Request(origin + file)); st.push(a.status); } catch (e) { st.push('x'); }
  if (!a || !a.ok) { try { a = await fetchT(origin + file, { signal: AbortSignal.timeout(15000) }); st.push(a.status); } catch (e) { a = null; st.push('x'); } }
  if (!a || !a.ok || !/^image\//.test(a.headers.get('content-type') || 'image/')) return { ok: false, error: 'the picture ' + file + ' was not found on the website (' + st.join(', ') + ')' };
  const bytes = await a.arrayBuffer(), base = tplBase(env), name = file.split('/').pop();
  let r, j = null;
  try {
    r = await fetchT(base + (env.WA_APP_ID || WA_APP) + '/uploads?file_name=' + encodeURIComponent(name) + '&file_length=' + bytes.byteLength + '&file_type=image%2Fjpeg',
      { method: 'POST', headers: { authorization: 'Bearer ' + env.WA_META_TOKEN }, signal: AbortSignal.timeout(15000) });
    j = await r.json().catch(() => null);
  } catch { return { ok: false, error: 'Meta could not be reached for the picture upload.' }; }
  if (!r.ok || !j || !j.id) return tplErr(env, j, r, 'Picture upload not started');
  try {
    r = await fetchT(base + j.id, { method: 'POST', headers: { authorization: 'OAuth ' + env.WA_META_TOKEN, file_offset: '0', 'content-type': 'image/jpeg' }, body: bytes, signal: AbortSignal.timeout(30000) });
    j = await r.json().catch(() => null);
  } catch { return { ok: false, error: 'Meta could not be reached for the picture upload.' }; }
  if (!r.ok || !j || !j.h) return tplErr(env, j, r, 'Picture not uploaded');
  return { ok: true, h: String(j.h) };
}

function tplJson(d, lang, handle) {
  const c = [];
  if (d.img) c.push({ type: 'HEADER', format: 'IMAGE', example: { header_handle: [handle] } });
  c.push({ type: 'BODY', text: d.body, example: { body_text: [d.ex] } });
  if (!d.nofoot) c.push({ type: 'FOOTER', text: TPL_FOOT });
  const B = d.btns || (d.btn ? [d.btn] : []);
  if (B.length) c.push({ type: 'BUTTONS', buttons: B });
  return { name: d.name, language: lang, category: d.cat, components: c };
}

async function tplMake(env, origin) {
  const l = await tplList(env);
  if (!l.ok) return l;
  const lang = l.lang, done = [];
  for (const x of l.list) {
    if (x.st !== 'MISSING' || !WA_NEW.includes(x.name)) continue;
    const d = WA_TPL.find(t => t.name === x.name);
    let h = '';
    if (d.img) { const u = await tplUpload(env, origin, d.img); if (!u.ok) { done.push({ name: d.name, ...u }); continue; } h = u.h; }
    let r, j = null;
    try {
      r = await fetchT(tplBase(env) + l.waba + '/message_templates', { method: 'POST', headers: { authorization: 'Bearer ' + env.WA_META_TOKEN, 'content-type': 'application/json' },
        body: JSON.stringify(tplJson(d, lang, h)), signal: AbortSignal.timeout(20000) });
      j = await r.json().catch(() => null);
    } catch { done.push({ name: d.name, ok: false, error: 'Meta could not be reached. Try again later.' }); continue; }
    if (r.ok && j && j.id) done.push({ name: d.name, ok: true, st: String(j.status || 'PENDING').toUpperCase().slice(0, 40), cat: String(j.category || d.cat).toUpperCase().slice(0, 40) });
    else done.push({ name: d.name, ...tplErr(env, j, r) });
  }
  const after = await tplList(env);
  return { ok: true, made: done.filter(x => x.ok).length, done, ...(after.ok ? { list: after.list, lib: after.lib, libOn: after.libOn, missing: after.missing, lang } : { list: l.list, lib: l.lib, libOn: l.libOn, missing: l.missing, lang }) };
}
const waLevel = h => !h ? 0 : h.q === 'RED' || ['FLAGGED', 'RESTRICTED', 'BANNED'].includes(h.st) ? 2 : h.q === 'YELLOW' ? 1 : 0;
async function waTick(env, origin) {
  if (!waOn(env)) return { idle: 'off' };
  const S = waSafe(env);
  if (S) await safeClean(env);
  const now = Date.now();
  await fpSched(env).catch(e => console.error('fp', String(e && e.message || e).slice(0, 120)));
  await wxSched(env).catch(e => console.error('wx', String(e && e.message || e).slice(0, 120)));
  await certSched(env).catch(e => console.error('cert', String(e && e.message || e).slice(0, 120)));
  await ctSched(env).catch(e => console.error('ct', String(e && e.message || e).slice(0, 120)));
  const nx = await getMeta(env, 'wanext');
  if (nx && nx > now) return { idle: 'wait', next: nx };

  await chCheerAuto(env);
  const rush = ((await getMeta(env, 'wa_rush')) || 0) > now;

  let nightOnly = null;
  if (!env.WA_ALLDAY && !rush) { const m = istMin(); if (m < SEND_FROM || m >= SEND_TO) {
    nightOnly = (await env.DB.prepare("SELECT b.id FROM batches b JOIN outbox o ON o.batch = b.id WHERE b.id LIKE 'chrem_%' AND b.stopped = 0 AND o.state = 0 LIMIT 1").first('id')) || null;
    if (!nightOnly) return { idle: 'night' }; } }
  if (await waHeld(env)) return { idle: 'hold' };
  if ((await sentToday(env)) >= waDayMax(env)) { await setMeta(env, 'wanext', dayStart() + DAY_MS + SEND_FROM * 60e3); return { idle: 'day limit' }; }
  const MM = waMeta(env), gap = rush ? 1000 : env.WA_GAP ? +env.WA_GAP : S ? WA_SAFE.gap + Math.floor(Math.random() * WA_SAFE.jitter) : MM ? WA_META.gap + Math.floor(Math.random() * WA_META.jitter) : WA_GAP + Math.floor(Math.random() * WA_JITTER);

  const c = await env.DB.prepare("INSERT INTO meta (k, v) VALUES ('wanext', ?1) ON CONFLICT(k) DO UPDATE SET v = ?1 WHERE meta.v <= ?2").bind(now + gap, now).run();
  if (!c.meta || !c.meta.changes) return { idle: 'taken' };
  const last = await env.DB.prepare('SELECT MAX(ts) AS t FROM walog').first('t');
  if (last && now - last < Math.min(10e3, gap)) return { idle: 'busy' };
  if (nightOnly) {
    const o = await pickOut(env, 'fam', now, nightOnly);
    if (!o) return { idle: 'night' };
    const x = await sendOut(env, o, origin);
    return { out: o.id, kind: o.kind, ok: !!(x && x.ok), night: 1 };
  }
  await utilClean(env);
  await cdQueue(env);
  await dailyQueue(env).catch(() => null);
  await autoFam(env);
  await stageAuto(env);
  await tjQueue(env);
  const lv = MM ? waLevel(await waHealth(env)) : 0;
  let x = null, what = null, o = lv >= 2 ? null : (MM && await pickOut(env, 'fam', now)) || (await pickOut(env, 'msg', now)) || (await pickTj(env, now, origin)) || (await pickTk(env, now));
  if (!o) {
    const r = MM && await sendWaits(env, 'evt_confirm') ? null : await missedThanks(env, now, envMs(env, 'CATCH_AGE', CATCH_AGE));
    if (r) {
      let rec = null; try { rec = JSON.parse(r.val); } catch {}
      if (rec) { await hit(env, 'thx:' + r.id, DAY_MS); x = await waThanks(env, 'thanks', r.id, rec, origin); what = { thanks: r.id }; }
    } else if (!S && lv < 2) o = (lv ? null : await pickRemind(env, now)) || (lv && cdMarketing(istDay()) ? null : await pickOut(env, 'cd', now, 'cd_' + istDay()));
  }
  if (o) { x = await sendOut(env, o, origin); what = { out: o.id, kind: o.kind }; }
  if (!x) { await setMeta(env, 'wanext', now + envMs(env, 'WA_IDLE', WA_IDLE)); return { idle: 'none' }; }
  if (x.skip) {  }
  else if (!x.ok) {
    const f = ((await getMeta(env, 'wa_fails')) || 0) + 1;
    await setMeta(env, 'wa_fails', f);
    if (f >= WA_HOLD) await setMeta(env, 'wa_hold', Date.now());
    await setMeta(env, 'wanext', Date.now() + (rush ? 60e3 : envMs(env, 'WA_PAUSE', WA_PAUSE)));
  } else {
    await setMeta(env, 'wa_fails', 0);

    const r = ((await getMeta(env, 'wa_run')) || 0) + 1;
    if (!rush && r >= envMs(env, 'WA_RUN', S ? WA_SAFE.run : MM ? WA_META.run : WA_RUN)) {
      await setMeta(env, 'wa_run', 0);
      await setMeta(env, 'wanext', Date.now() + (env.WA_BREAK ? +env.WA_BREAK : S ? WA_SAFE.brk + Math.floor(Math.random() * WA_SAFE.brkJ) : WA_BREAK + Math.floor(Math.random() * WA_BREAK_J)));
    } else await setMeta(env, 'wa_run', r);
  }
  return { ...what, ok: x.ok };
}
const regPeople = r => r.going === false ? 0 : 1 + (r.spouse ? 1 : 0) + (+r.kidsU || 0) + (+r.kidsO || 0);
function waReg(r, origin, link = origin + '/', map = true) {
  const place = r.chapter === 'ZONE' ? '⟦LEAD⟧' : [r.chapter, r.city].filter(Boolean).join(', ');
  if (r.going === false) return [`*⟦ORG⟧ ⟦EV⟧* 🙏`, '', `*Thank you, ${r.name}!*`, `We noted that you cannot come this time.`, `🏷️ ${place}`, '',
    `Plans changed? Your private link to change your entry until ⟦D:2026-12-15:d M⟧ (only for you, please do not forward):`, link, '', TEAM_THANKS].join('\n');
  const n = regPeople(r), kids = (r.kids || []).length;
  const fam = [`${n} ${n === 1 ? 'person' : 'people'}`, r.spouse ? 'with spouse' : '', kids ? `${kids} ${kids === 1 ? 'child' : 'kids'}` : ''].filter(Boolean).join(' · ');
  return [`*⟦ORG⟧ ⟦EV⟧* 🙏`, '', `*Thank you, ${r.name}!*`, `Your Family Registration is done ✅`, '',
    `👪 ${fam}`, `🚌 ${r.bus ? '⟦ORG⟧ Bus' : 'Own car'} · 🍽️ ${foodOf(r)} food`, `🏷️ ${place}`, '',
    `📅 ⟦D:2026-12-26:W, d M Y⟧`, `📍 ⟦VENUE⟧, ⟦CITY⟧, ⟦REGION⟧`, ...(map ? [`🗺️ ${MAP_URL}`] : []), '',
    `Your private link to see or change your entry until ⟦D:2026-12-15:d M⟧ (only for you, please do not forward):`, link, '',
    `આભાર! તમારી નોંધણી થઈ ગઈ છે. ⟦D:2026-12-26:d G⟧ે મળીએ.`, '', TEAM_THANKS].join('\n');
}
function waRemind(name, chapter, n, m, origin) {
  const ch = chapter === 'ZONE' ? '⟦LEAD⟧' : chapter;
  return [`*⟦ORG_U⟧ ⟦EV_U⟧ · Registration open* 📝`, '', name ? `Namaste ${name},` : '', `Your Family is invited to *⟦EV_U⟧*, the ⟦ORG⟧ ⟦ZONE⟧ Family Social Event.`, '',
    `📅 ⟦D:2026-12-26:W, d M Y⟧`, `📍 ⟦VENUE⟧, ⟦CITY⟧`, `🚌 ⟦ORG⟧ Bus from your city · performances · games · food`, '',
    `Register in 1 minute 👇`, origin + '/', `Type your name → who is coming → Save.`, '',
    `⏰ Last date: *⟦D:2026-12-15:d M Y⟧*`, m ? `${ch}: ${n} of ${m} families have registered.` : '', '',
    TEAM_THANKS].filter((x, i, a) => x !== '' || (i > 0 && a[i - 1] !== '')).join('\n').trim();
}
const roleL = (r, TA) => ROLE_L[r] || (isTRole(r) ? tmName(TA && TA[r.slice(2)] ? TA[r.slice(2)].name : '') : r);
async function waTeamSend(env, u, origin) {
  const TA = (u.roles || []).some(isTRole) ? await teamAcc(env) : null;
  u = { ...u, roles: (u.roles || []).map(r => roleL(r, TA)) };
  const text = waTeam(u, origin), roles = u.roles.join(', ');
  const tpl = waMeta(env) ? await tplOr(env, { name: 'evtx_team_login', params: [firstName(u.name) || 'Sir', roles || 'Team'] }, await metaText(env, text, u.name)) : null;
  return waSend(env, 'team', u.name, u.mobile, text, null, origin, tpl);
}
function waTeam(u, origin) {
  const roles = (u.roles || []).map(r => ROLE_L[r] || r).join(', ');
  return [`*⟦ORG⟧ ⟦EV⟧ · Team login*`, '', `Hello ${u.name},`, `ZA / CA added you to the ⟦EV⟧ team as: ${roles}.`, '', `1. Open this link: ${origin}/?team=${u.mobile}`, `2. Log in with your mobile number ${u.mobile} and the team PIN.`, `ZA or CA will tell you the team PIN on a call.`, '', `⟦EV_L⟧ ટીમ લોગિન: લિંક ખોલો, તમારો મોબાઈલ નંબર અને ટીમ PIN નાખો.`].join('\n');
}
const num = (v, max) => Math.max(0, Math.min(max, Math.floor(+v || 0)));
async function regDoc(env, id) {
  const d = await env.DB.prepare("SELECT val FROM docs WHERE col = 'regs' AND id = ?").bind(id).first();
  if (!d) return null;
  try { return JSON.parse(d.val); } catch { return null; }
}
async function waApi(req, env, me, path, M) {
  if (!me || !me.admin) return err('admin_only', 'Only ZA or CA can see WhatsApp.', 403);
  if (!me.owner && path !== 'wa/team' && path !== 'wa/tasks') return err('owner_only', 'Only the site owner opens Media.', 403);
  const origin = new URL(req.url).origin;

  if (path === 'wa/bot') {
    const key = await botKey(env);
    if (M === 'GET') return json({ on: !!key, url: key ? origin + '/api/bot?key=' + key : '', n: +(await getMeta(env, 'bot:' + istDay())) || 0 });
    if (M === 'POST') { const b = (await readJson(req)) || {}; return json({ text: await botText(env, mobileOf(b.mobile), botWord(b.q), origin) }); }
  }
  if (path === 'wa' && M === 'GET') {
    const { results } = await env.DB.prepare('SELECT ts, kind, name, mob, ok, info FROM walog ORDER BY ts DESC LIMIT 40').all();
    const c = await env.DB.prepare('SELECT COUNT(*) AS n, SUM(ok) AS ok FROM walog').first();
    const sent = (await env.DB.prepare('SELECT kind, k FROM wasent').all()).results || [];
    const mob = (await env.DB.prepare('SELECT id, mobile FROM mobiles').all()).results || [];
    const regMob = new Map();
    for (const x of ((await env.DB.prepare("SELECT id, json_extract(val, '$.mobile') AS m FROM docs WHERE col = 'regs'").all()).results || []))
      if (x.m) { if (!regMob.has(x.m)) regMob.set(x.m, []); regMob.get(x.m).push(x.id); }
    const day = istDay() + '|';
    const sample = { name: 'RAVI KUMAR', chapter: 'ALPHA', city: '⟦CITY⟧', going: true, spouse: true, kids: [{ n: 'A', a: 6 }], kidsU: 1, kidsO: 0, bus: true, food: 'reg' };
    const bs = (await env.DB.prepare('SELECT id, kind, title, text, img, byname, ts, total, stopped FROM batches ORDER BY ts DESC LIMIT 12').all()).results || [];
    const bc = bs.length ? ((await env.DB.prepare(`SELECT batch, state, COUNT(*) AS n FROM outbox WHERE batch IN (${bs.map(() => '?').join(',')}) GROUP BY batch, state`).bind(...bs.map(x => x.id)).all()).results || []) : [];
    const pics = ((await env.DB.prepare("SELECT k FROM blobs WHERE k LIKE 'cd-%'").all()).results || []).map(x => x.k.slice(3));
    const cpl = (await env.DB.prepare(`SELECT name, reg FROM (${CD_PEOPLE})`).all()).results || [];
    const cp = { n: cpl.length, r: cpl.filter(p => p.reg > 0).length };
    const skip0 = istMin() >= SEND_TO || ((await cdSkipToday(env)) && !(await env.DB.prepare("SELECT 1 FROM batches WHERE id = ?").bind('cd_' + istDay()).first()));
    const nd = (() => { for (let i = 0; i < 40; i++) { const d = new Date(Date.now() + TZH() * 3600e3 + i * DAY_MS).toISOString().slice(0, 10); if (cdDays(d) != null && !(i === 0 && skip0)) return d; } return null; })();
    const names = [];
    if (nd) {
      const have = new Set(((await env.DB.prepare("SELECT k FROM blobs WHERE k LIKE 'cn-%'").all()).results || []).map(x => x.k));
      let d2 = null;
      for (let i = 1; i < 40 && !d2; i++) { const d = new Date(Date.parse(nd) + i * DAY_MS).toISOString().slice(0, 10); if (cdDays(d) != null) d2 = d; }
      for (const d of [nd, d2].filter(Boolean)) { const wd = [...new Set(cpl.filter(p => cdDays(d) >= CD_JOIN ? !(p.reg > 0) : p.reg > 0).map(p => cdWho(p.name, p.reg)))]; names.push({ day: d, n: cdDays(d), total: wd.length, need: wd.filter(x => !have.has(cdKey(d, x))) }); }
    }
    const own = await regDoc(env, regId(me.chapter || 'ZONE', me.name));
    const meWho = cdWho(me.name, own && own.going !== false ? (own.spouse || (own.kids || []).length || (+own.kidsU || 0) + (+own.kidsO || 0) ? 2 : 1) : 0);
    const outbox = {
      batches: bs.map(x => { const s = {}; bc.filter(y => y.batch === x.id).forEach(y => s[y.state] = y.n); return { ...x, sent: s[1] || 0, failed: s[2] || 0, waiting: s[0] || 0, stoppedN: s[3] || 0 }; }),
      timer: (await getMeta(env, 'timer_at')) || 0, next: (await getMeta(env, 'wanext')) || 0, now: Date.now(), istMin: istMin(), from: SEND_FROM, to: SEND_TO,
      safe: { today: await sentToday(env), max: waDayMax(env), perNum: WA_PERNUM, run: waSafe(env) ? WA_SAFE.run : waMeta(env) ? WA_META.run : WA_RUN, mode: waSafe(env) ? 1 : 0, meta: waMeta(env) ? 1 : 0, util: waMeta(env) ? 1 : 0, people: WA_SAFE.people,
        gap: waSafe(env) ? [WA_SAFE.gap / 1e3, (WA_SAFE.gap + WA_SAFE.jitter) / 1e3] : waMeta(env) ? [WA_META.gap / 1e3, (WA_META.gap + WA_META.jitter) / 1e3] : [WA_GAP / 1e3, (WA_GAP + WA_JITTER) / 1e3], hold: (await waHeld(env)) || 0, off: (await getMeta(env, 'wa_off')) || 0, stop: (await getMeta(env, 'wa_ok80')) ? 0 : 1, fails: (await getMeta(env, 'wa_fails')) || 0 },
      bus: waMeta(env) ? (await busSum(env, sent)).map(({ todo, ...c }) => ({ ...c, todo: todo.length })) : [],
      report: String((await eventSet(env)).report || ''),
      auto: { kids: !(await getMeta(env, 'auto_kids_off')), pass: !(await getMeta(env, 'auto_pass_off')), welcome: !(await getMeta(env, 'auto_welcome_off')), stage: !(await getMeta(env, 'auto_stage_off')), tysent: (await env.DB.prepare("SELECT COUNT(*) AS n FROM wasent WHERE kind = 'ty'").first('n')) || 0, typend: (await env.DB.prepare("SELECT COUNT(*) AS n FROM outbox WHERE batch LIKE 'ty_%' AND state = 0").first('n')) || 0, ssent: (await env.DB.prepare("SELECT COUNT(*) AS n FROM outbox WHERE batch LIKE 'stg_%' AND state = 1").first('n')) || 0,
        wsent: (await env.DB.prepare("SELECT COUNT(*) AS n FROM outbox WHERE batch LIKE 'ci_%' AND state = 1").first('n')) || 0 },
      cd: { on: !!(await getMeta(env, 'cd_on')), pics, people: (cp && cp.n) || 0, reg: (cp && cp.r) || 0, today: istDay(), nextDay: nd, names, meWho,
        preview: nd ? { reg: cdText(cdDays(nd), 'RAVI KUMAR', 1, nd, origin), not: cdText(cdDays(nd), 'RAVI KUMAR', 0, nd, origin) } : null,
        notes: await cdNotes(env), onb: waOnb(env) ? await cdOnbPreview(env) : null },
    };
    return json({
      daily: { on: !(await getMeta(env, 'daily_off')), last: (await getMeta(env, 'daily_last')) || 0 },
      on: waOn(env), meta: waMeta(env), onb: waOnb(env) ? 1 : 0, ais: await aisOn(env), aisKey: waAis(env), aisMeta: metaRead(env), health: await waHealth(env), sent: (c && c.ok) || 0, tried: (c && c.n) || 0, log: results, outbox,
      thanksDone: sent.filter(s => s.kind === 'thanks').map(s => s.k),
      remindToday: sent.filter(s => s.kind === 'remind' && s.k.startsWith(day)).map(s => s.k.slice(day.length)),
      remindSkip: mob.filter(m => (regMob.get(m.mobile) || []).some(id => id !== m.id)).map(x => x.id),
      remindWait: ((await env.DB.prepare("SELECT DISTINCT k.k AS id FROM batches b CROSS JOIN outbox o CROSS JOIN outkey k WHERE b.kind = 'remind' AND b.stopped = 0 AND o.batch = b.id AND o.state = 0 AND k.oid = o.id").all()).results || []).map(x => x.id),
      mobIds: mob.map(x => x.id),
      preview: { thanks: waMeta(env) ? tplNowFill(await altSwap(env, await newSwap(env, metaThanks(sample, 'r_alpha_ravi-kumar.Ab12Cd34')))) : waReg(sample, origin, origin + '/?k=…', !waSafe(env)),
        remind: waMeta(env) ? tplNowFill(await altSwap(env, await newSwap(env, metaRemind('RAVI KUMAR', 'ALPHA', 12, 28)))) : waRemind('RAVI KUMAR', 'ALPHA', 12, 28, origin), group: waRemind('', '', 0, 0, origin) },
    });
  }
  if (path === 'wa/test' && M === 'POST') {
    const b = (await readJson(req)) || {};

    if (waMeta(env) && (b.design === 'rem' || b.design === 'eday')) {
      const own = await regDoc(env, regId(me.chapter || 'ZONE', me.name));
      const r = own && own.going !== false ? own : { name: me.name, chapter: me.chapter || 'ZONE', going: true, spouse: true, kids: [], bus: true, food: 'reg' };
      return json(await waSend(env, 'test', me.name, me.mobile, '', null, origin, await metaEvent(env, b.design === 'rem' ? 7 : 1, r)));
    }
    if (waMeta(env) && b.design === 'tog') return json(await waSend(env, 'test', me.name, me.mobile, '', null, origin, { name: 'evt_perform', params: [UP(me.name)] }));
    if (waMeta(env) && b.design === 'ldr') return json(await waSend(env, 'test', me.name, me.mobile, '', null, origin, { name: 'evt_leaders', params: [[roleLab(b.lab), UP(me.name)].filter(Boolean).join(' ')] }));
    if (waMeta(env) && (b.design === 'kids' || b.design === 'pass')) {
      const id = regId(me.chapter || 'ZONE', me.name), own = await regDoc(env, id);
      const r = own && own.going !== false ? own : { name: me.name, chapter: me.chapter || 'ZONE', going: true, spouse: true, kids: [], kidsU: 2, kidsO: 0, bus: true, food: 'reg' };
      const k = own ? keyOf(await privLink(env, id, origin)) : 'r_sample_sample.Sample1234';
      return json(await waSend(env, 'test', me.name, me.mobile, '', null, origin, b.design === 'kids' ? kidsTpl(r, k) : await passTpl(env, r, k)));
    }
    if (waMeta(env) && (b.design === 'busleft' || b.design === 'busnear')) {
      const id = regId(me.chapter || 'ZONE', me.name), own = await regDoc(env, id), r = own && own.going !== false ? own : { name: me.name, chapter: me.chapter || 'ZONE' };
      const city = busCity(r) || ((CITIES[0] || [''])[0]), t = own ? await famTravel(env, r, id) : await travelOf(env, city), who = [t.who, t.phone].filter(Boolean).join(' · ') || 'YOUR CHAPTER CONVENER';
      const tp = b.design === 'busleft' ? { name: 'evt_busleft', params: [UP(r.name), UP([t.pickup, city].filter(Boolean).join(', ')), hmIST(Date.now()), UP(who)] }
        : { name: 'evt_busnear', params: [UP(r.name), '15'], url: own ? keyOf(await privLink(env, id, origin)) : 'r_sample_sample.Sample1234' };
      return json(await waSend(env, 'test', me.name, me.mobile, '', null, origin, tp));
    }
    if (waMeta(env) && b.design === 'thankyou') {
      const id = regId(me.chapter || 'ZONE', me.name), own = await regDoc(env, id);
      return json(await waSend(env, 'test', me.name, me.mobile, '', null, origin, { name: 'evt_thankyou', params: [UP(me.name)], url: own ? keyOf(await privLink(env, id, origin)) : 'r_sample_sample.Sample1234' }));
    }
    if (waMeta(env) && b.design === 'stage') {
      const ch = me.chapter && me.chapter !== 'ZONE' ? me.chapter : 'PINE';
      return json(await waSend(env, 'test', me.name, me.mobile, '', null, origin, { name: 'evt_stage', params: [UP(me.name), stageWho(ch, 'RHYTHM OF THE CITY'), hmIST(Date.now() + STAGE_LEAD)] }));
    }
    if (waMeta(env) && b.design === 'welcome') {
      const own = await regDoc(env, regId(me.chapter || 'ZONE', me.name));
      const r = own && own.going !== false ? own : { name: me.name, chapter: me.chapter || 'ZONE', going: true, spouse: true, kidsU: 1, kidsO: 0, food: 'reg' };
      return json(await waSend(env, 'test', me.name, me.mobile, '', null, origin, welcomeTpl(r, { a: 1 + (r.spouse ? 1 : 0), ku: +r.kidsU || 0, ko: +r.kidsO || 0 })));
    }
    if (b.design === 'thanks' || (waMeta(env) && !['remind', 'cd', 'msg', 'tasks', 'rsvp', 'daily'].includes(b.design))) {
      const own = await regDoc(env, regId(me.chapter || 'ZONE', me.name));
      const r = own && own.going !== false ? own : { name: me.name, chapter: me.chapter || 'ZONE', going: true, spouse: true, kids: [], bus: true, food: 'reg' };
      const link = own ? await privLink(env, regId(me.chapter || 'ZONE', me.name), origin) : origin + '/';
      return json(await waSend(env, 'test', me.name, me.mobile, waReg(r, origin, link, !waSafe(env)), WA_IMG.thanks, origin, metaThanks(r, keyOf(link))));
    }
    if (b.design === 'remind') return json(await waSend(env, 'test', me.name, me.mobile, waRemind(me.name, me.chapter || 'ZONE', num(b.n, 999), num(b.m, 999), origin), WA_IMG.remind, origin, metaRemind(me.name, me.chapter || 'ZONE', num(b.n, 999), num(b.m, 999))));
    if (b.design === 'cd' && /^\d{4}-\d{2}-\d{2}$/.test(b.day || '') && cdDays(b.day) != null) {
      const own = await regDoc(env, regId(me.chapter || 'ZONE', me.name));
      const nk = cdKey(b.day, cdWho(me.name, own && own.going !== false ? (own.spouse || (own.kids || []).length || (+own.kidsU || 0) + (+own.kidsO || 0) ? 2 : 1) : 0));
      const img = (await hasBlob(env, nk)) ? [`/api/img/${nk}.jpg`, `⟦FILE⟧-${cdDays(b.day)}-days.jpg`] : (await hasBlob(env, 'cd-' + b.day)) ? [`/api/img/cd-${b.day}.jpg`, `⟦FILE⟧-${cdDays(b.day)}-days.jpg`] : null;

      let tpl = await metaCdFor(env, cdDays(b.day), me.name, own && own.going !== false ? 1 : 0, b.day, img && img[0], me.mobile, origin);
      if (waOnb(env) && !ONB_MAP0[tpl.name]) tpl = await metaEvent(env, cdDays(b.day), own && own.going !== false ? own : { name: me.name, spouse: true, kidsU: 1, kidsO: 1, bus: false, going: true });
      return json(await waSend(env, 'test', me.name, me.mobile, cdText(cdDays(b.day), me.name, own && own.going !== false ? 1 : 0, b.day, origin), img, origin, tpl));
    }
    if (b.design === 'daily' && waMeta(env)) {
      const u = await env.DB.prepare('SELECT id, name, mobile, roles, scope FROM users WHERE id = ?').bind(me.id).first();
      if (!u) return json({ ok: false, info: 'Your login was not found.' });
      DDC = null; return json(await waSend(env, 'test', me.name, me.mobile, '', null, origin, { name: 'evt_daily', params: [dailyLine(await dailyData(env), u, istDay())], who: UP(me.name) }));
    }
    if (b.design === 'rsvp' && waMeta(env)) {
      const own = await regByMobile(env, me.mobile), r = own || { name: me.name, spouse: true, kidsU: 1, kidsO: 1, bus: true, going: true }, id = own ? (await env.DB.prepare("SELECT id FROM docs WHERE col = 'regs' AND json_extract(val, '$.mobile') = ? LIMIT 1").bind(mobileOf(me.mobile)).first('id')) : '';
      const link = id ? String(await privLink(env, id, TPL_SITE || origin)).replace('/?k=', '/k/') : (TPL_SITE || origin) + '/k/your-private-link';
      return json(await waSend(env, 'test', me.name, me.mobile, '', null, origin, { name: 'evt_rsvp', params: [UP(r.name) + ' & FAMILY', famUp(r), await busUp(env, r), link] }));
    }
    if (b.design === 'msg') {
      const text = String(b.text || '').trim().slice(0, 3000), img = /^p[0-9a-f]{16}$/.test(b.img || '') ? b.img : '';
      if (text.length < 2) return err('invalid_argument', 'Write the message.', 400);
      if (waOnb(env)) { await onbDyn(env); const t = await postTpl(env, me.mobile, me.name, text.split('{name}').join(firstName(me.name)), img ? `/api/img/${img}.jpg` : null); if (b.as === 'all' && ONB_DYN.evt_post_all) { t.name = 'evt_post_all'; t.params[0] = UP(me.name); } if (b.as === 'reg') { t.name = 'evt_post'; t.params[0] = UP(me.name) + ' & FAMILY'; }
        if (t.name === 'evt_post_all' && !ONB_DYN.evt_post_all) return json({ ok: false, info: 'Your number is not in a registration, and the members template is not set yet.' });
        return json(await waSend(env, 'test', me.name, me.mobile, text, null, origin, t)); }
      return json(await waSend(env, 'test', me.name, me.mobile, text.split('{name}').join(firstName(me.name)), img ? [`/api/img/${img}.jpg`, '⟦FILE⟧.jpg'] : null, origin));
    }
    const r = await waSend(env, 'test', me.name, me.mobile, `*⟦ORG⟧ ⟦EV⟧*\nTest message from the ⟦EVS⟧ website. WhatsApp is connected. ✅\n${origin}/`, null, origin,
      { name: 'evtx_update', params: ['Test', firstName(me.name) || 'Sir', 'Test message from the ⟦EVS⟧ website. WhatsApp is connected ✅'] });
    return json(r);
  }
  if (path === 'wa/send' && M === 'POST') {

    if (!waOn(env)) return json({ ok: false, info: 'WhatsApp is not connected' });
    if (await waHeld(env)) return json({ ok: false, hold: true, info: 'Sending is paused. Check WhatsApp, then tap Resume.' });
    if ((await sentToday(env)) >= waDayMax(env)) return json({ ok: false, hold: true, info: 'Today\'s safe limit is reached. The rest can go tomorrow.' });
    const b = (await readJson(req)) || {}, id = String(b.id || '');
    if (!/^r_[a-z0-9-]{1,60}_[a-z0-9-]{1,60}$/.test(id)) return err('invalid_argument', 'Pick a member.', 400);
    const last = await env.DB.prepare("SELECT MAX(ts) AS t FROM walog WHERE kind IN ('thanks', 'remind')").first();
    if (b.kind === 'remind' && waSafe(env)) return json({ ok: false, hold: true, info: SAFE_NOTE });
    if (b.kind === 'remind' && waLevel(await waHealth(env)) >= 1) return json({ ok: false, hold: true, info: 'The number\'s quality is not Green: reminders wait so WhatsApp does not limit the number.' });
    if (last && last.t && Date.now() - last.t < envMs(env, 'WA_MANUAL_GAP', waSafe(env) ? WA_SAFE.gap : 25e3)) return json({ ok: false, wait: true });
    if (b.kind === 'thanks') {
      const r = await regDoc(env, id);
      if (!r || r.going === false) return json({ ok: false, skip: 'not coming' });
      if (await env.DB.prepare("SELECT 1 FROM wasent WHERE kind = 'thanks' AND k = ?").bind(id).first()) return json({ ok: false, skip: 'already sent' });
      return json(await waThanks(env, 'thanks', id, r, origin));
    }
    if (b.kind === 'remind') {
      if (await regDoc(env, id)) return json({ ok: false, skip: 'registered' });
      if ((await mbrOff(env)).includes(id)) return json({ ok: false, skip: 'on hold' });
      const m = await env.DB.prepare('SELECT chapter, name, mobile FROM mobiles WHERE id = ?').bind(id).first();
      if (!m) return json({ ok: false, skip: 'no mobile number' });
      const k = istDay() + '|' + id;
      if (await env.DB.prepare("SELECT 1 FROM wasent WHERE kind = 'remind' AND k = ?").bind(k).first()) return json({ ok: false, skip: 'already sent today' });
      const x = await waSend(env, 'remind', m.name, m.mobile, waRemind(m.name, m.chapter, num(b.n, 999), num(b.m, 999), origin), WA_IMG.remind, origin, metaRemind(m.name, m.chapter, num(b.n, 999), num(b.m, 999)));
      if (x.ok) await waMark(env, 'remind', k);
      return json(x);
    }
    return err('invalid_argument', 'Unknown message.', 400);
  }
  if (path === 'wa/team') {

    if (M === 'GET') return json({ auto: !(await getMeta(env, 'tj_off')), from: TJ_FIRST, to: TJ_LAST });
    if (M !== 'POST') return err('invalid_argument', 'Unknown request.', 400);
    const b = (await readJson(req, 4096)) || {};
    if (typeof b.auto === 'boolean') {
      if (b.auto) await env.DB.prepare("DELETE FROM meta WHERE k = 'tj_off'").run(); else await setMeta(env, 'tj_off', Date.now());
      return json({ auto: b.auto, from: TJ_FIRST, to: TJ_LAST });
    }
    const x = (await tjTeams(env)).find(y => y.key === String(b.key || ''));
    if (!x) return err('not_found', 'This team is not found. Open Teams again.', 404);
    const text = tjText(x, origin, waMeta(env) ? 850 : 2900), { ok, miss } = await tjTo(env, x.leads);
    const had = new Set(((await env.DB.prepare("SELECT DISTINCT o.mobile FROM batches b CROSS JOIN outbox o WHERE b.kind = 'msg' AND b.text = ?1 AND o.batch = b.id AND o.state IN (0, 1)")
      .bind(text).all()).results || []).map(r => r.mobile));
    const go = ok.filter(o => !had.has(o.m));
    if (b.preview) return json({ text, leads: x.leads.map(m => m.n), n: go.length, again: ok.length - go.length, miss, pend: x.pend.length });
    if (!x.leads.length) return err('invalid_argument', 'Name a team leader first: Edit team › ★ Leader.', 400);
    if (!x.pend.length) return err('invalid_argument', 'Every job of this team is done.', 400);
    if (!ok.length) return err('invalid_argument', 'The team leader has no mobile number yet. Add it with Upload Excel in Media.', 400);
    if (!go.length) return err('invalid_argument', 'The leader already got this same message. Send again after a job changes.', 400);
    const id = 'm_' + Date.now().toString(36) + '_' + newKey(4), now = Date.now();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO batches (id, kind, title, text, img, byname, ts, total) VALUES (?, 'msg', ?, ?, '', ?, ?, ?)")
        .bind(id, ('Team jobs · ' + x.name).slice(0, 120), text, me.name, now, go.length),
      env.DB.prepare('INSERT OR REPLACE INTO batchtpl (batch, name, params) VALUES (?, ?, ?)').bind(id, 'evtx_team_jobs', JSON.stringify(tjTpl(x, '{name}').params)),
      env.DB.prepare("INSERT INTO outbox (batch, mobile, name, reg, ts) SELECT ?1, json_extract(value, '$.m'), json_extract(value, '$.n'), 0, ?2 FROM json_each(?3)").bind(id, now, JSON.stringify(go)),
      env.DB.prepare("INSERT INTO meta (k, v) VALUES ('wanext', 0) ON CONFLICT(k) DO UPDATE SET v = MIN(v, ?1)").bind(now + 5e3),
    ]);
    return json({ ok: true, batch: id, n: go.length, miss });
  }
  if (path === 'wa/msg' && M === 'POST') {

    const b = (await readJson(req, 65536)) || {}, T = Array.isArray(b.to) ? b.to.slice(0, 1500) : [];
    if (!T.length) return err('invalid_argument', 'Pick who gets it.', 400);
    const text = String(b.text || '').trim().slice(0, 3000), img = /^p[0-9a-f]{16}$/.test(b.img || '') ? b.img : '';
    if (!b.preview && text.length < 2) return err('invalid_argument', 'Write the message.', 400);
    if (img && !(await hasBlob(env, img))) return err('invalid_argument', 'The photo did not upload. Add it again.', 400);
    const list = JSON.stringify(T.map(x => [String((x && x[0]) || '').slice(0, 90), cleanName(x && x[1]), roleLab(x && x[2])]));
    const { results } = await env.DB.prepare(`WITH t AS (SELECT json_extract(value, '$[0]') AS id, json_extract(value, '$[1]') AS name, json_extract(value, '$[2]') AS lab FROM json_each(?1))
      SELECT t.id, t.name, t.lab, COALESCE(
        (SELECT u.mobile FROM users u WHERE u.id = t.id),
        (SELECT u.mobile FROM users u WHERE u.name = t.name LIMIT 1),
        (SELECT m.mobile FROM mobiles m WHERE m.id = t.id),
        (SELECT json_extract(d.val, '$.mobile') FROM docs d WHERE d.col = 'regs' AND d.id = t.id AND length(IFNULL(json_extract(d.val, '$.mobile'), '')) = 10)
      ) AS mobile FROM t`).bind(list).all();

    const had = new Set(((await env.DB.prepare("SELECT DISTINCT o.mobile FROM batches b CROSS JOIN outbox o WHERE b.kind = 'msg' AND b.text = ?1 AND o.batch = b.id AND o.state IN (0, 1)")
      .bind(text).all()).results || []).map(r => r.mobile));
    const seen = new Set(), ok = [], miss = [];
    let dup = 0, again = 0;
    for (const r of results || []) {
      const m = mobileOf(r.mobile);
      if (m.length !== 10) { if (!miss.includes(r.name)) miss.push(r.name); continue; }
      if (seen.has(m)) { dup++; continue; }
      seen.add(m);
      if (text && had.has(m)) { again++; continue; }
      ok.push({ m, n: r.lab ? r.lab + ' ' + r.name : r.name });
    }
    const cap = waSafe(env) ? WA_SAFE.people : 0;
    const BT = ['evtx_chapter_card', 'evt_perform', 'evt_leaders'], bt = b.tpl && typeof b.tpl === 'object' && BT.includes(b.tpl.name) && Array.isArray(b.tpl.params) && b.tpl.params.length <= 8
      ? { name: b.tpl.name, params: b.tpl.params.map(v => String(v == null ? '' : v).slice(0, 200)) } : null;
    if (b.preview) {
      let regN = 0; if (waOnb(env)) { await onbDyn(env); for (const x of ok) if (await regByMobile(env, x.m)) regN++; }
      return json({ n: ok.length, miss, dup, again, max: cap, onb: waOnb(env) ? { reg: regN, other: ok.length - regN, all: ONB_DYN.evt_post_all || '' } : null });
    }
    if (!ok.length) return err('invalid_argument', again ? 'Everyone in this list already got this same message.' : 'Nobody in this list has a mobile number yet.', 400);
    if (cap && ok.length > cap) return err('safe_mode', `Safe mode: one message goes to at most ${cap} people (team and leaders); this list has ${ok.length}. For members, send it to the chapter leaders; they share it in their chapter group.`, 403);
    const id = 'm_' + Date.now().toString(36) + '_' + newKey(4), now = Date.now();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO batches (id, kind, title, text, img, byname, ts, total) VALUES (?, 'msg', ?, ?, ?, ?, ?, ?)")
        .bind(id, String(b.title || 'Message').slice(0, 120), text, img, me.name, now, ok.length),
      ...(bt ? [env.DB.prepare('INSERT OR REPLACE INTO batchtpl (batch, name, params) VALUES (?, ?, ?)').bind(id, bt.name, JSON.stringify(bt.params))] : []),
      env.DB.prepare("INSERT INTO outbox (batch, mobile, name, reg, ts) SELECT ?1, json_extract(value, '$.m'), json_extract(value, '$.n'), 0, ?2 FROM json_each(?3)").bind(id, now, JSON.stringify(ok)),
      env.DB.prepare("INSERT INTO meta (k, v) VALUES ('wanext', 0) ON CONFLICT(k) DO UPDATE SET v = MIN(v, ?1)").bind(now + 5e3),
    ]);
    return json({ ok: true, batch: id, n: ok.length, miss, dup, again });
  }
  if (path === 'wa/remind' && M === 'POST') {
    if (waSafe(env)) return err('safe_mode', SAFE_NOTE, 403);

    const b = (await readJson(req, 131072)) || {}, T = Array.isArray(b.to) ? b.to.slice(0, 2000) : [];
    const list = JSON.stringify(T.map(x => Array.isArray(x) ? [String(x[0] || '').slice(0, 130), cleanName(x[1]), String(x[2] || '').slice(0, 20)] : [String(x || '').slice(0, 130), '', '']));
    if (!T.length) return err('invalid_argument', 'Nobody to send.', 400);
    const ch = {};
    if (b.ch && typeof b.ch === 'object') for (const [k, v] of Object.entries(b.ch).slice(0, 100)) if (k.length <= 40 && Array.isArray(v)) ch[k] = [num(v[0], 999), num(v[1], 999)];
    const { results } = await env.DB.prepare(`WITH t AS (SELECT json_extract(value, '$[0]') AS id, json_extract(value, '$[1]') AS name, json_extract(value, '$[2]') AS ch FROM json_each(?1)),
      p AS (SELECT t.id, COALESCE((SELECT m.name FROM mobiles m WHERE m.id = t.id), t.name) AS name, COALESCE((SELECT m.chapter FROM mobiles m WHERE m.id = t.id), t.ch) AS ch,
        COALESCE((SELECT m.mobile FROM mobiles m WHERE m.id = t.id), (SELECT u.mobile FROM users u WHERE t.name != '' AND u.name = t.name LIMIT 1)) AS mobile FROM t)
      SELECT p.id, p.name, p.ch, p.mobile FROM p WHERE p.mobile IS NOT NULL AND p.name != '' AND p.id NOT IN (SELECT value FROM json_each(?3))
      AND NOT EXISTS (SELECT 1 FROM docs d WHERE d.col = 'regs' AND (d.id = p.id OR json_extract(d.val, '$.mobile') = p.mobile))
      AND NOT EXISTS (SELECT 1 FROM wasent w WHERE w.kind = 'remind' AND w.k = ?2 || p.id)
      AND NOT EXISTS (SELECT 1 FROM outbox o JOIN batches x ON x.id = o.batch WHERE x.kind = 'remind' AND x.stopped = 0 AND o.state = 0 AND o.mobile = p.mobile)
      ORDER BY p.ch, p.name`).bind(list, istDay() + '|', JSON.stringify(await mbrOff(env))).all();
    const seen = new Set(), ok = [];
    for (const r of results || []) { const m = mobileOf(r.mobile); if (m.length !== 10 || seen.has(m)) continue; seen.add(m); ok.push({ m, n: r.name, k: r.id, c: r.ch || '' }); }
    if (!ok.length) return err('invalid_argument', 'Nobody left to send: they have registered, got it today or are already waiting.', 400);
    const id = 'm_' + Date.now().toString(36) + '_' + newKey(4), now = Date.now(), J = JSON.stringify(ok);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO batches (id, kind, title, text, img, byname, ts, total) VALUES (?, 'remind', ?, ?, '', ?, ?, ?)")
        .bind(id, `Registration reminder · ${ok.length} not registered`, JSON.stringify(ch), me.name, now, ok.length),
      env.DB.prepare("INSERT INTO outbox (batch, mobile, name, reg, ts) SELECT ?1, json_extract(value, '$.m'), json_extract(value, '$.n'), 0, ?2 FROM json_each(?3)").bind(id, now, J),
      env.DB.prepare("INSERT OR REPLACE INTO outkey (oid, k, ch) SELECT o.id, json_extract(v.value, '$.k'), json_extract(v.value, '$.c') FROM outbox o JOIN json_each(?2) v ON json_extract(v.value, '$.m') = o.mobile WHERE o.batch = ?1").bind(id, J),
      env.DB.prepare("INSERT INTO meta (k, v) VALUES ('wanext', 0) ON CONFLICT(k) DO UPDATE SET v = MIN(v, ?1)").bind(now + 5e3),
    ]);
    return json({ ok: true, batch: id, n: ok.length });
  }
  if (path === 'wa/daily' && M === 'POST') {
    const b = (await readJson(req)) || {};
    if (b.on != null) { await setMeta(env, 'daily_off', b.on ? 0 : Date.now()); return json({ ok: true, on: !!b.on }); }
    if (b.preview) { const U = ((await env.DB.prepare('SELECT id, name, mobile, roles, scope FROM users').all()).results || []).filter(u => { let r = []; try { r = JSON.parse(u.roles); } catch { } return r.some(x => DAILY_ROLES.includes(x)); });
      DDC = null; const D = await dailyData(env); return json({ list: U.map(u => ({ name: u.name, roles: jv(u.roles), mob: mobileOf(u.mobile).length === 10, text: dailyLine(D, u, istDay()) })) }); }
    return err('invalid_argument', 'Nothing to do.', 400);
  }
  if (path === 'wa/video' && M === 'POST') {
    if (!waOnb(env)) return err('unavailable', 'The video goes only on the official WhatsApp (Onbbits).', 409);
    const b = (await readJson(req)) || {};
    const R = ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs'").all()).results || []).map(x => ({ id: x.id, ...jv(x.val) })).filter(r => r.id !== 'r_zone_test-family');
    const L0 = R.map(r => ({ k: r.id, m: r.mobile, n: r.name, ch: r.chapter || '' })).filter(x => mobileOf(x.m).length === 10), seen = new Set(L0.map(x => mobileOf(x.m)));
    const S = [];
    for (const r of R) { const m = mobileOf(r.sm || ''); if (m.length === 10 && /^[6-9]/.test(m) && !seen.has(m) && String(r.sn || '').trim()) { seen.add(m); S.push({ k: r.id + '~s', m, n: r.sn, ch: r.chapter || '' }); } }
    const ok = L0.concat(S);
    const sent = (await env.DB.prepare("SELECT o.state AS st, COUNT(*) AS n FROM outbox o WHERE o.batch LIKE 'vid_%' GROUP BY o.state").all()).results || [];
    const has = /^https:\/\//.test(VID_FILE) || await env.ASSETS.fetch(new Request(origin + VID_FILE, { method: 'HEAD' })).then(r => r.ok && /video/.test(r.headers.get('content-type') || '')).catch(() => false);
    if (!b.count && !has) return err('unavailable', 'The video is not on the site yet.', 409);
    if (b.count) return json({ has, total: R.length, coming: R.filter(r => r.going !== false).length, no: R.filter(r => r.going === false).length, mob: ok.length, fam: L0.length, sp: S.length, file: VID_FILE, sent: Object.fromEntries(sent.map(x => [x.st, x.n])) });
    if (b.sample) {
      const own = await regByMobile(env, me.mobile);
      return json(await waSend(env, 'test', me.name, me.mobile, '', null, origin, { name: 'evt_video', params: [vidName((own && own.name) || me.name)], vid: VID_FILE, who: UP(me.name) }));
    }
    if (!b.go) return err('invalid_argument', 'Nothing to do.', 400);

    await env.DB.prepare("UPDATE outbox SET state = 0, tries = 0, due = ?, info = '' WHERE batch = ? AND state = 3").bind(Date.now(), 'vid_' + istDay()).run();
    const done = new Set((((await env.DB.prepare("SELECT k.k AS k FROM outbox o JOIN outkey k ON k.oid = o.id WHERE o.batch LIKE 'vid_%' AND o.state IN (0, 1)").all()).results) || []).map(x => x.k));
    const left = ok.filter(x => !done.has(x.k));
    if (!left.length) return json({ ok: true, n: 0, nomob: 0 });
    const q = await evQueue(env, 'vid', '⟦EVS⟧ video · all registered families and spouses', left);
    await env.DB.prepare("INSERT INTO meta (k, v) VALUES ('wanext', 0) ON CONFLICT(k) DO UPDATE SET v = MIN(v, ?1)").bind(Date.now() + 5e3).run();
    return json({ ok: true, ...q });
  }
  if (path === 'wa/rsvp' && M === 'POST') {
    if (!waMeta(env)) return err('unavailable', 'This goes only on the official WhatsApp.', 409);
    const R = ((await env.DB.prepare("SELECT d.id, d.val FROM docs d WHERE d.col = 'regs' AND IFNULL(json_extract(d.val, '$.going'), 1) != 0 AND NOT EXISTS (SELECT 1 FROM docs x WHERE x.col = 'rsvp' AND x.id = d.id)").all()).results || []).map(x => ({ id: x.id, ...jv(x.val) }));
    const L = R.filter(r => r.id !== 'r_zone_test-family').map(r => ({ k: r.id, m: r.mobile, n: r.name, ch: r.chapter || '' }));
    if (!L.length) return err('invalid_argument', 'Every family has already answered.', 400);
    const q = await evQueue(env, 'rsvp', 'Still coming?', L);
    await env.DB.prepare("INSERT INTO meta (k, v) VALUES ('wanext', 0) ON CONFLICT(k) DO UPDATE SET v = MIN(v, ?1)").bind(Date.now() + 5e3).run();
    return json({ ok: true, ...q });
  }
  if (path === 'wa/bus' && M === 'POST') {
    if (!waMeta(env)) return err('unavailable', 'The bus details go only on the official WhatsApp (Meta).', 409);
    const b = (await readJson(req)) || {}, only = Array.isArray(b.cities) ? b.cities.map(String) : null;
    const sent = (await env.DB.prepare("SELECT kind, k FROM wasent WHERE kind = 'bus'").all()).results || [];
    const L = (await busSum(env, sent)).filter(c => c.pickup && c.time && (!only || only.includes(c.city)));
    const seen = new Set(), go = [];
    for (const c of L) for (const [id, m, n] of c.todo) if (!seen.has(m)) { seen.add(m); go.push({ k: id, m, n }); }
    if (!go.length) return err('invalid_argument', 'Nobody to send: fill the pickup and time in Travel first, or every family already got these details.', 400);
    const id = 'bus_' + Date.now().toString(36), now = Date.now(), J = JSON.stringify(go);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO batches (id, kind, title, byname, ts, total) VALUES (?, 'fam', ?, ?, ?, ?)").bind(id, `Bus details · ${go.length} ${go.length === 1 ? 'family' : 'families'}`, me.name, now, go.length),
      env.DB.prepare("INSERT INTO outbox (batch, mobile, name, reg, ts) SELECT ?1, json_extract(value, '$.m'), json_extract(value, '$.n'), 0, ?2 FROM json_each(?3)").bind(id, now, J),
      env.DB.prepare("INSERT OR REPLACE INTO outkey (oid, k, ch) SELECT o.id, json_extract(v.value, '$.k'), '' FROM outbox o JOIN json_each(?2) v ON json_extract(v.value, '$.m') = o.mobile WHERE o.batch = ?1").bind(id, J),
      env.DB.prepare("INSERT INTO meta (k, v) VALUES ('wanext', 0) ON CONFLICT(k) DO UPDATE SET v = MIN(v, ?1)").bind(now + 5e3),
    ]);
    return json({ ok: true, batch: id, n: go.length });
  }
  if (path === 'wa/health' && M === 'POST') return json({ ok: true, health: await waHealth(env, true) });
  if (path === 'wa/register' && M === 'POST') {
    if (!waMeta(env)) return err('unavailable', 'Meta WhatsApp is not set up: put WA_PHONE_ID and WA_META_TOKEN in Cloudflare first.', 409);
    const b = (await readJson(req, 200)) || {}, pin = typeof b.pin === 'string' ? b.pin.trim() : '';
    if (!/^\d{6}$/.test(pin)) return err('invalid_argument', 'Type a PIN of 6 digits.', 400);
    const r = await waRegister(env, pin);
    if (!r.ok) return json({ ok: false, code: r.code || 0, error: r.error, hint: r.hint || '' });
    return json({ ok: true, health: await waHealth(env, true) });
  }
  if (path === 'wa/library' && (M === 'GET' || M === 'POST')) {
    if (!libOn(env)) return err('unavailable', 'Only our own templates are used: ready templates from Meta\'s library are off.', 409);
    if (!waMeta(env)) return err('unavailable', 'Meta WhatsApp is not set up: put WA_PHONE_ID and WA_META_TOKEN in Cloudflare first.', 409);
    if (M === 'GET') { const our = new URL(req.url).searchParams.get('for') || ''; if (!LIB_KEYS[our]) return err('invalid_argument', 'Pick one of the website\'s messages.', 400); return json(await libFind(env, our)); }
    const x = await libMake(env, (await readJson(req)) || {});
    return x.status ? err('invalid_argument', x.error, x.status) : json(x);
  }
  if (path === 'wa/templates' && (M === 'GET' || M === 'POST')) {
    if (!waMeta(env)) return err('unavailable', 'Meta WhatsApp is not set up: put WA_PHONE_ID and WA_META_TOKEN in Cloudflare first.', 409);
    return json(M === 'GET' ? await tplList(env, new URL(req.url).searchParams.get('fresh') === '1') : await tplMake(env, origin));
  }
  if (path === 'wa/ais/push' && M === 'POST') {
    if (!aisPrjOn(env)) return err('unavailable', 'Put AISENSY_PROJECT_ID and AISENSY_PROJECT_PWD (AiSensy Custom App) in Cloudflare first.', 409);
    const b = (await readJson(req)) || {}, names = (Array.isArray(b.names) ? b.names : [b.name]).map(String).filter(n => WA_NEW.includes(n)).slice(0, WA_NEW.length);
    if (!names.length) return err('invalid_argument', 'Pick a template.', 400);
    return json(await aisPush(env, names));
  }

  if (path === 'wa/ais/made' && M === 'POST') {
    const b = (await readJson(req)) || {}, n = String(b.name || '');
    if (!WA_NEW.includes(n)) return err('invalid_argument', 'Pick one of the messages.', 400);
    const cn = aisCamp(env, n), m = await aisCampMap(env);
    if (!(m[cn] && m[cn].st === 'LIVE')) { m[cn] = { st: 'MADE', ts: Date.now(), info: '' }; await setMeta(env, 'ais_camp', JSON.stringify(m)); }
    if (n === 'evt_confirm') await env.DB.prepare("DELETE FROM hits WHERE k LIKE 'thx:%'").run();
    await env.DB.prepare("UPDATE outbox SET due = ? WHERE state = 0 AND info LIKE ?").bind(Date.now(), '%AiSensy%' + cn + '%').run();
    await setMeta(env, 'wanext', 0);
    return json({ ok: true, camp: cn });
  }
  if (path === 'wa/ais/camp' && M === 'POST') {
    if (!aisPrjOn(env)) return err('unavailable', 'Put AISENSY_PROJECT_ID and AISENSY_PROJECT_PWD (AiSensy Custom App) in Cloudflare first.', 409);
    const n = String(((await readJson(req)) || {}).name || '');
    if (!WA_NEW.includes(n)) return err('invalid_argument', 'Pick a template.', 400);
    const o = await aisPrjSync(env, true), tn = aisTpl(env, n), cn = aisCamp(env, n);
    if (!o.ok) return err('unavailable', o.err || 'AiSensy could not be read.', 502);
    if (o.c[cn]) return json({ ok: true, had: !(o.made || []).some(x => x.name === n && x.ok), camp: cn, st: o.c[cn].st });
    const t = o.t[tn];
    if (!t) return err('invalid_argument', 'The template ' + tn + ' is not in AiSensy yet: push it first.', 409);
    if (t.st !== 'APPROVED') return err('invalid_argument', 'The template ' + tn + ' is ' + t.st.toLowerCase() + ' in AiSensy. The campaign is made by itself when WhatsApp approves it.', 409);
    const r = await aisPrj(env, 'POST', 'campaign/api', { template_name: tn, campaign_name: cn });
    if (!r.ok) return err('unavailable', 'Not made: ' + r.why, 502);
    const m = await aisCampMap(env); if (m[cn]) { delete m[cn]; try { await setMeta(env, 'ais_camp', JSON.stringify(m)); } catch { } }
    try { await setMeta(env, 'ais_prj', ''); } catch { }
    return json({ ok: true, camp: cn, made: 1 });
  }
  if (path === 'wa/ais/state' && M === 'GET') {
    if (!aisPrjOn(env)) return json({ on: false });
    return json(await aisPrjSync(env, new URL(req.url).searchParams.get('fresh') === '1'));
  }
  if (path === 'wa/ais' && M === 'POST') {
    if (!waAis(env)) return err('unavailable', 'Put AISENSY_KEY in Cloudflare first.', 409);
    const b = (await readJson(req)) || {};
    await setMeta(env, 'ais_on', b.on ? 1 : 0);
    return json({ ok: true, ais: await aisOn(env) });
  }
  if (path === 'wa/resume' && M === 'POST') {
    await setMeta(env, 'wa_off', 0); await setMeta(env, 'wa_hold', 0); await setMeta(env, 'wa_fails', 0); await setMeta(env, 'wanext', 0); await setMeta(env, 'wa_ok80', Date.now());
    return json({ ok: true });
  }
  if (path === 'wa/stop' && M === 'POST') {
    const b = (await readJson(req)) || {}, id = String(b.batch || '');
    if (!/^(m_[A-Za-z0-9_-]{4,40}|(cd|chg|ci)_\d{4}-\d{2}-\d{2}|bus_[a-z0-9]{4,20})$/.test(id)) return err('invalid_argument', 'Pick a message.', 400);
    await env.DB.batch([
      env.DB.prepare('UPDATE batches SET stopped = 1 WHERE id = ?').bind(id),
      env.DB.prepare("UPDATE outbox SET state = 3, info = 'stopped' WHERE batch = ? AND state = 0").bind(id),
    ]);
    return json({ ok: true });
  }
  if (path === 'wa/tasks' && M === 'POST') {
    if (!waOn(env)) return err('unavailable', 'WhatsApp is not connected.', 503);
    const b = (await readJson(req)) || {}, team = String(b.team || '').slice(0, 60), d = await tkData(env);
    const T = d.teams.filter(t => !team || nmU(t.name) === nmU(team));
    if (!T.length) return err('not_found', team ? 'This team is not there any more.' : 'Make a team first: Teams › + New team.', 404);
    const P = [];
    T.forEach(t => t.members.forEach(m => { if (m && m.n && !P.some(p => nmU(p.n) === nmU(m.n))) P.push({ n: String(m.n).replace(/\s+/g, ' ').trim(), h: String(m.h || '') }); }));
    const go = P.filter(p => tkFor(d, p.n, team).L.length), to = await tjTo(env, go), idle = P.length - go.length;
    if (!to.ok.length) return json({ ok: true, n: 0, idle, miss: to.miss });
    const id = 'tk_' + Date.now().toString(36), now = Date.now();
    const st = [env.DB.prepare("INSERT INTO batches (id, kind, title, text, byname, ts) VALUES (?, 'tasks', ?, ?, ?, ?)").bind(id, 'Pending tasks · ' + (team ? T[0].name : 'all teams'), JSON.stringify({ team: team ? T[0].name : '' }), me.name, now)];
    for (const p of to.ok) st.push(env.DB.prepare('INSERT INTO outbox (batch, mobile, name, reg, ts) VALUES (?, ?, ?, 0, ?)').bind(id, p.m, p.n, now));
    st.push(env.DB.prepare('UPDATE batches SET total = (SELECT COUNT(*) FROM outbox WHERE batch = ?1) WHERE id = ?1').bind(id));
    await env.DB.batch(st);
    await setMeta(env, 'wanext', 0);
    return json({ ok: true, n: to.ok.length, idle, miss: to.miss });
  }
  if (path === 'wa/auto' && M === 'POST') {
    const b = (await readJson(req)) || {};
    if (!['kids', 'pass', 'welcome', 'stage'].includes(b.k)) return err('invalid_argument', 'Pick the message.', 400);
    await setMeta(env, 'auto_' + b.k + '_off', b.on ? 0 : Date.now());
    return json({ ok: true });
  }
  if (path === 'wa/onbcamp' && (M === 'GET' || M === 'POST')) {
    if (M === 'POST') { const b = (await readJson(req)) || {}, c = String(b.all || '').trim();
      if (c && !/^[A-Za-z0-9_-]{3,60}$/.test(c)) return err('invalid_argument', 'Write the Onbbits campaign name as it shows there, like cam_evt03.', 400);
      await env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('wacfg', 'onb', ?, ?) ON CONFLICT(col, id) DO UPDATE SET val = excluded.val, ts = excluded.ts").bind(JSON.stringify({ all: c, by: me.name, ts: Date.now() }), Date.now()).run(); }
    const o = await onbDyn(env); return json({ all: o.all || '', by: o.by || '', ts: o.ts || 0 });
  }
  if (path === 'wa/cdnote' && M === 'POST') {
    const b = (await readJson(req)) || {}, o = await cdNotes(env);
    for (const k of ['7', '3', '1']) if (b[k] != null) { if (typeof b[k] !== 'string' || b[k].length > 600) return err('invalid_argument', 'Your line: at most ' + CD_NOTE_MAX + ' letters.', 400); o[k] = cdNoteClean(b[k]); }
    await env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('wacfg', 'cdnote', ?, ?) ON CONFLICT(col, id) DO UPDATE SET val = excluded.val, ts = excluded.ts")
      .bind(JSON.stringify({ 7: o[7], 3: o[3], 1: o[1], by: me.name, ts: Date.now() }), Date.now()).run();
    return json({ ok: true, notes: await cdNotes(env), onb: await cdOnbPreview(env) });
  }
  if (path === 'wa/cd' && M === 'POST') {
    const b = (await readJson(req)) || {};
    if (b.on && waSafe(env)) return err('safe_mode', SAFE_NOTE, 403);
    await setMeta(env, 'cd_on', b.on ? Date.now() : 0);
    if (!b.on) await env.DB.prepare("UPDATE outbox SET state = 3, info = 'countdown off' WHERE state = 0 AND batch LIKE 'cd_%'").run();
    else await setMeta(env, 'wanext', 0);
    return json({ ok: true, on: !!b.on });
  }
  const pm = path.match(/^wa\/img\/(cd-\d{4}-\d{2}-\d{2}|cn-\d{4}-\d{2}-\d{2}-[a-z0-9-]{1,60}|p[0-9a-f]{16})$/);
  if (pm && M === 'PUT') {
    const buf = await req.arrayBuffer(), u = new Uint8Array(buf);
    if (u.length < 2000 || u.length > 1500000 || u[0] !== 0xFF || u[1] !== 0xD8) return err('invalid_argument', 'Send a JPEG picture under 1.5 MB.', 400);
    await env.DB.prepare('INSERT OR REPLACE INTO blobs (k, type, data, ts) VALUES (?, ?, ?, ?)').bind(pm[1], 'image/jpeg', buf, Date.now()).run();
    return json({ ok: true, k: pm[1] });
  }
  if (path === 'wa/mobiles' && M === 'POST') {

    const b = await readJson(req), rows = b && Array.isArray(b.rows) ? b.rows : null;
    if (!rows || rows.length > 1000) return err('invalid_argument', 'Send up to 1000 rows.', 400);
    const stmts = [];
    for (const x of rows) {
      const ch = String(x && x.chapter || ''), name = cleanName(x && x.name), mob = mobileOf(x && x.mobile);
      if (!(CHAPTERS.has(ch) || ch === 'ZONE') || !name || mob.length !== 10) continue;
      stmts.push(env.DB.prepare('INSERT OR REPLACE INTO mobiles (id, chapter, name, mobile, ts) VALUES (?, ?, ?, ?, ?)').bind(regId(ch, name), ch, name, mob, Date.now()));
    }
    for (let i = 0; i < stmts.length; i += 100) await env.DB.batch(stmts.slice(i, i + 100));
    const c = await env.DB.prepare('SELECT COUNT(*) AS n FROM mobiles').first();
    return json({ ok: true, saved: stmts.length, total: (c && c.n) || 0 });
  }
  return err('not_found', 'Not found.', 404);
}

async function saveUser(req, env, me, id, ctx) {
  const b = await readJson(req);
  if (!b) return err('invalid_argument', 'The entry could not be read.', 400);
  const R = Array.isArray(b.roles) ? b.roles : [], tOnly = R.some(isTRole) && R.every(r => r === 'jury' || isTRole(r));
  const u = { name: b.name, mobile: b.mobile, chapter: b.chapter || '', roles: b.roles, scope: R.includes('admin') || tOnly ? '*' : b.scope };
  const bad = checkUser(u);
  if (bad) return err('invalid_argument', bad, 400);
  const mobile = mobileOf(u.mobile), name = cleanName(u.name);
  const other = await env.DB.prepare('SELECT id, name FROM users WHERE mobile = ?').bind(mobile).first();
  if (other && other.id !== id) return err('exists', `This mobile number is already in the team list: ${other.name}.`, 409);
  const stmts = [], isNew = id === 'new';
  if (id === 'new') {
    id = 'u_' + newKey(9);
    stmts.push(env.DB.prepare('INSERT INTO users (id, mobile, name, chapter, roles, scope, ts, byname) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, mobile, name, u.chapter, JSON.stringify(u.roles), JSON.stringify(u.scope), Date.now(), me.name));
  } else {
    const cur = await env.DB.prepare('SELECT id, mobile FROM users WHERE id = ?').bind(id).first();
    if (!cur) return err('not_found', 'This team member was removed.', 404);
    if (id === me.id && !u.roles.includes('admin')) return err('invalid_argument', 'You cannot remove your own admin role. Ask another admin.', 400);
    stmts.push(env.DB.prepare('UPDATE users SET mobile = ?, name = ?, chapter = ?, roles = ?, scope = ?, ts = ?, byname = ? WHERE id = ?')
      .bind(mobile, name, u.chapter, JSON.stringify(u.roles), JSON.stringify(u.scope), Date.now(), me.name, id));
    if (cur.mobile !== mobile) stmts.push(env.DB.prepare('DELETE FROM sessions WHERE uid = ?').bind(id));
  }
  stmts.push(bump(env));
  await env.DB.batch(stmts);

  const wa = !!(isNew && waOn(env) && ctx);
  if (wa) ctx.waitUntil(waTeamSend(env, { name, mobile, roles: u.roles }, new URL(req.url).origin));
  return json({ ok: true, id, wa });
}

async function busCoordApi(req, env, me, M) {
  if (!me || !(me.admin || me.roles.includes('busco'))) return err('not_allowed', 'Only the bus head names the city bus coordinators.', 403);
  const cityOfScope = sc => { let a = []; try { a = JSON.parse(sc); } catch { } const c = CITIES.find(([, L]) => Array.isArray(a) && L.length === a.length && L.every(h => a.includes(h))); return c ? c[0] : ''; };

  const people = async () => {
    const out = [], seen = new Set(), add = (k, n, ch, city, m) => { m = mobileOf(m); n = UP(String(n || '').trim()); if (m.length !== 10 || n.length < 2 || seen.has(n + m)) return; seen.add(n + m); out.push({ k, n, ch: ch || '', city: city || '', m }); };
    for (const x of ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs'").all()).results || [])) {
      if (x.id === TEST_ID) continue; const r = jv(x.val);
      add(x.id, r.name, r.chapter, busCity(r), r.mobile); if (r.sn) add(x.id + '~s', r.sn, r.chapter, busCity(r), r.sm);
    }
    for (const u of ((await env.DB.prepare('SELECT id, name, chapter, mobile FROM users').all()).results || [])) add('u:' + u.id, u.name, u.chapter, CITY_OF[u.chapter] || '', u.mobile);
    return out;
  };
  if (M === 'GET') {
    if (new URL(req.url).searchParams.get('people')) return json({ people: (await people()).map(p => ({ k: p.k, n: p.n, ch: p.ch, city: p.city, mob: p.m.slice(-4) })) }, 200, { 'cache-control': 'no-store' });
    const { results } = await env.DB.prepare("SELECT id, name, mobile, scope, byname, ts FROM users WHERE roles = '[\"buscity\"]' ORDER BY name").all();
    return json({ list: (results || []).map(u => ({ id: u.id, name: u.name, mob: String(u.mobile).slice(-4), city: cityOfScope(u.scope), by: u.byname, ts: u.ts })) });
  }
  const b = (await readJson(req)) || {};
  if (M === 'POST') {
    let name = cleanName(b.name), mobile = mobileOf(b.mobile);
    const city = CITIES.find(c => c[0] === b.city);
    if (b.pick && mobile.length !== 10) { const p = (await people()).find(x => x.k === String(b.pick)); if (!p) return err('invalid_argument', 'Pick the person again from the list.', 400); mobile = p.m; if (name.length < 2) name = cleanName(p.n); }
    if (name.length < 2) return err('invalid_argument', 'Write the coordinator name.', 400);
    if (mobile.length !== 10) return err('invalid_argument', 'Mobile number needs 10 digits.', 400);
    if (!city) return err('invalid_argument', 'Pick the city.', 400);
    const other = await env.DB.prepare('SELECT name FROM users WHERE mobile = ?').bind(mobile).first();
    if (other) return err('exists', 'This mobile number already has a login: ' + other.name + '. Ask ZA or CA.', 409);
    const id = 'u_bus_' + newKey(8).toLowerCase().replace(/[^a-z0-9]/g, 'x');
    await env.DB.batch([env.DB.prepare('INSERT INTO users (id, mobile, name, chapter, roles, scope, ts, byname) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, mobile, name, '', '["buscity"]', JSON.stringify(city[1]), Date.now(), me.name), bump(env)]);
    return json({ ok: true, id });
  }
  if (M === 'DELETE') {
    const id = String(b.id || ''), u = await env.DB.prepare('SELECT roles FROM users WHERE id = ?').bind(id).first();
    if (!u) return json({ ok: true });
    if (u.roles !== '["buscity"]') return err('not_allowed', 'This login is not a city bus coordinator. Ask ZA or CA.', 403);
    return deleteUser(env, me, id);
  }
  return err('invalid_argument', 'Unknown request.', 400);
}
async function deleteUser(env, me, id) {
  if (id === me.id) return err('invalid_argument', 'You cannot remove yourself. Ask another admin.', 400);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM users WHERE id = ?').bind(id),
    env.DB.prepare('DELETE FROM sessions WHERE uid = ?').bind(id),
    bump(env),
  ]);
  return json({ ok: true });
}

function parseKeys(h) {
  const out = {};
  String(h || '').split(',').slice(0, 20).forEach(p => {
    const i = p.indexOf(':');
    if (i > 0) out[p.slice(0, i).trim()] = p.slice(i + 1).trim();
  });
  return out;
}

async function kidsSave(req, env) {
  if (Date.now() > Date.parse(EVT("2026-12-26T23:59:59"))) return err('closed', '⟦EV⟧ is over.', 403);
  const b = await readJson(req), id = String((b && b.id) || '');
  if (!/^r_[a-z0-9-]{1,60}_[a-z0-9-]{1,60}$/.test(id) || !b || !Array.isArray(b.kids) || b.kids.length > 8) return err('invalid_argument', 'The kids could not be read.', 400);
  const cur = await env.DB.prepare("SELECT k.key AS key, d.val AS val FROM docs d JOIN regkeys k ON k.id = d.id WHERE d.col = 'regs' AND d.id = ?").bind(id).first();
  const given = parseKeys(req.headers.get('x-keys'))[id];
  if (!cur || !given || !same(cur.key, given)) return err('not_allowed', 'Open your own private link to add the names.', 403);
  const r = jv(cur.val), K = b.kids.map(k => ({ n: String((k && k.n) || '').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 40), a: Math.round(+(k && k.a)), ...(k && k.b === true ? { b: true } : {}) }));
  if (K.some(k => k.n.length < 2 || !Number.isFinite(k.a) || k.a < 0 || k.a > 40)) return err('invalid_argument', "Write each child's name and age.", 400);
  const u = K.filter(k => k.a < 10).length, o = K.length - u;
  const was = Array.isArray(r.kids) && r.kids.length ? [r.kids.filter(k => +k.a < 10).length, r.kids.filter(k => +k.a >= 10).length] : [+r.kidsU || 0, +r.kidsO || 0];
  if (u !== was[0] || o !== was[1]) return err('invalid_argument', `You registered ${was[0]} ${was[0] === 1 ? 'child' : 'kids'} below 10 and ${was[1]} aged 10 or more. For a change to that, call your city coordinator.`, 400);
  const body = { ...r, kids: K, kidsU: u, kidsO: o };
  await env.DB.batch([env.DB.prepare("UPDATE docs SET val = ?, ts = ? WHERE col = 'regs' AND id = ?").bind(JSON.stringify(body), Date.now(), id), bump(env)]);
  return json({ ok: true });
}
let PUBC = null;

let EV_DAY = EVT("2026-12-26"); DATE_INIT.push(() => { EV_DAY = EVT("2026-12-26"); });

const runItems = list => (list.pub !== false && Array.isArray(list.items) ? list.items : []).map(x => ({ id: x.id, t: x.t, at: x.at, min: x.min, k: x.k, u: x.u }));
let RUNL = { t: 0, v: null };
async function mineDay(env, mine) {
  if (!env.EV_TEST && istDay() < EV_DAY) {
    if (!RUNL.v || Date.now() - RUNL.t > 60e3) RUNL = { t: Date.now(), v: runItems(jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'run' AND id = 'list'").first('val'))) };
    return { items: RUNL.v, cur: '', t0: 0, done: [], now: Date.now(), pre: true };
  }
  const ids = mine.map(r => r.id), q = ids.map(() => '?').join(',');
  const { results } = await env.DB.prepare(`SELECT col, id, val FROM docs WHERE (col IN ('chk', 'fb') AND id IN (${q})) OR (col = 'run' AND id IN ('list', 'live'))`).bind(...ids).all();
  const by = {}; let list = {}, lv = {};
  for (const x of results) { const o = jv(x.val); if (x.col === 'run') { if (x.id === 'list') list = o; else lv = o; } else (by[x.id] = by[x.id] || {})[x.col] = o; }
  for (const r of mine) {
    const c = by[r.id] && by[r.id].chk, f = by[r.id] && by[r.id].fb;
    if (c) r.chk = { a: +c.a || 0, ku: +c.ku || 0, ko: +c.ko || 0, at: +c.at || 0, food: ['jain', 'fast', 'mix'].includes(c.food) ? c.food : 'reg', jn: +c.jn || 0, fn: +c.fn || 0 };
    if (f) r.fb = { s: +f.s || 0, t: String(f.t || ''), ts: +f.ts || 0 };
  }
  const items = runItems(list);
  return { items, cur: String(lv.cur || ''), t0: +lv.t0 || 0, done: lv.done && typeof lv.done === 'object' ? Object.keys(lv.done) : [], now: Date.now() };
}

let RSVP_END = Date.parse(EVT("2026-12-26T10:00:00")); DATE_INIT.push(() => { RSVP_END = Date.parse(EVT("2026-12-26T10:00:00")); });

let DAILY_FROM = 19 * 60 + 30, DAILY_LAST = EVT("2026-12-25"), DAILY_ROLES = ['admin', 'busco', 'buscity', 'leader', 'convener', 'perfco']; DATE_INIT.push(() => { DAILY_FROM = 19 * 60 + 30; DAILY_LAST = EVT("2026-12-25"); DAILY_ROLES = ['admin', 'busco', 'buscity', 'leader', 'convener', 'perfco']; });
let DDC = null;
async function dailyData(env) {
  if (DDC && Date.now() - DDC.t < 60e3) return DDC.d;
  const d = { regs: {}, rsvp: {}, busa: {}, buses: {}, busx: {}, buslist: {}, tasks: {}, pgrp: {} };
  for (const x of ((await env.DB.prepare("SELECT col, id, val FROM docs WHERE col IN ('regs', 'rsvp', 'busa', 'buses', 'busx', 'buslist', 'tasks', 'pgrp')").all()).results || [])) d[x.col][x.id] = jv(x.val);
  delete d.regs['r_zone_test-family'];
  DDC = { t: Date.now(), d }; return d;
}
const inrT = n => 'RS ' + Math.round(+n || 0).toLocaleString('en-IN');
function dailyLine(D, u, day) {
  let roles = [], scope = []; try { roles = JSON.parse(u.roles); } catch { } try { scope = JSON.parse(u.scope); } catch { }
  const all = roles.includes('admin') || scope === '*', chs = all ? Object.values(CITY_CH).flat() : (Array.isArray(scope) ? scope : []);
  const R = Object.entries(D.regs).map(([id, r]) => ({ id, ...r })).filter(r => r.going !== false), P = r => regPeople(r);
  const exp = r => { const v = D.rsvp[r.id] || {}; return v.a === 'no' ? 0 : v.a === 'less' ? +v.n || 0 : P(r); };
  const com = (D.buslist.common || {}).items || [], bx = id => D.busx[id] || {}, items = id => com.length + ((bx(id).items || []).length), done = id => Object.keys(bx(id).done || {}).filter(k => com.some(i => i.id === k) || (bx(id).items || []).some(i => i.id === k)).length;
  const spend = id => (bx(id).exp || []).reduce((n, x) => n + (+x.amt || 0), 0), Bs = Object.entries(D.buses).map(([id, b]) => ({ id, ...b }));
  const left = Math.max(0, Math.ceil((Date.parse(EVT("2026-12-26T00:00:00")) - Date.parse(day + ("T00:00:00" + TZS() + ""))) / DAY_MS));
  const dd = new Date(day + 'T12:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }).toUpperCase();
  const out = [UP(u.name), `📋 DAILY UPDATE ${dd} · ${left} ${left === 1 ? 'DAY' : 'DAYS'} TO GO`];
  const rv = L => { const a = L.filter(r => (D.rsvp[r.id] || {}).a); return `STILL COMING: ${a.length} OF ${L.length} ANSWERED${a.filter(r => D.rsvp[r.id].a === 'no').length ? ' (' + a.filter(r => D.rsvp[r.id].a === 'no').length + ' CANNOT)' : ''}`; };
  const km = L => L.filter(r => kidMiss(r) > 0).length;
  const busCity = c => { const B = Bs.filter(b => b.city === c), F = R.filter(r => r.bus && String(r.city || CITY_OF[r.chapter] || '') === c), al = F.filter(r => D.busa[r.id] && D.buses[D.busa[r.id].bus]), seats = B.reduce((n, b) => n + (+b.seats || 0), 0);
    return { B, F, al, seats, pp: F.reduce((n, r) => n + P(r), 0), ck: B.reduce((a, b) => [a[0] + done(b.id), a[1] + items(b.id)], [0, 0]), sp: B.reduce((n, b) => n + spend(b.id), 0), fin: B.filter(b => bx(b.id).fin).length }; };
  if (roles.includes('admin')) {
    const ppl = R.reduce((n, r) => n + P(r), 0), j = R.reduce((n, r) => n + jainN(r), 0), f = R.reduce((n, r) => n + fastN(r), 0), today = R.filter(r => r.ts && istDayOf(+r.ts) === day).length;
    const BF = R.filter(r => r.bus), al = BF.filter(r => D.busa[r.id]).length, seats = Bs.reduce((n, b) => n + (+b.seats || 0), 0), T = Object.values(D.tasks).filter(t => t && t.st !== 'done'), late = T.filter(t => t.d && t.d < day).length;
    out.push(`🌐 OVERALL: ${R.length} FAMILIES · ${ppl} PEOPLE (+${today} TODAY)`, `🍽️ FOOD: REGULAR ${ppl - j - f} · SWAMINARAYAN ${j} · FASTING ${f}`, `🙏 ${rv(R)} · EXPECTED ${R.reduce((n, r) => n + exp(r), 0)} PEOPLE`,
      `🧒 KIDS NAMES MISSING: ${km(R)} FAMILIES`, `🚌 BUS: ${BF.length} FAMILIES · ${al} ALLOTTED · ${Bs.length} BUSES · ${seats} SEATS · CHECKLISTS ${Bs.reduce((n, b) => n + done(b.id), 0)}/${Bs.reduce((n, b) => n + items(b.id), 0)} · SPEND ${inrT(Bs.reduce((n, b) => n + spend(b.id), 0))}`,
      `✅ TASKS OPEN: ${T.length}${late ? ' (' + late + ' LATE)' : ''}`);
  }
  if (roles.includes('busco') || (roles.includes('admin') && false)) {
    for (const c of Object.keys(CITY_CH)) { const x = busCity(c); if (!x.F.length && !x.B.length) continue;
      if (!x.B.length) { out.push(`🚌 ${UP(c)}: NO BUS ADDED YET · ${x.F.length} FAMILIES · ${x.pp} PEOPLE BY BUS`); continue; }
      out.push(`🚌 ${UP(c)}: ${x.B.length} ${x.B.length === 1 ? 'BUS' : 'BUSES'} · ${x.al.length}/${x.F.length} FAMILIES ALLOTTED · ${x.pp}/${x.seats} SEATS · CHECKLIST ${x.ck[0]}/${x.ck[1]} · SPEND ${inrT(x.sp)}${x.B.length ? ' (' + x.fin + '/' + x.B.length + ' FINAL)' : ''}`); }
  }
  if (roles.includes('buscity')) {
    for (const c of Object.keys(CITY_CH).filter(c => CITY_CH[c].some(h => chs.includes(h)))) { const x = busCity(c);
      out.push(`🚌 ${UP(c)}: ${x.al.length}/${x.F.length} FAMILIES ALLOTTED${x.F.length > x.al.length ? ' · ' + (x.F.length - x.al.length) + ' STILL TO ALLOT' : ''}`);
      for (const b of x.B.sort((a, b) => String(a.label).localeCompare(String(b.label), undefined, { numeric: true }))) { const on = x.al.filter(r => D.busa[r.id].bus === b.id).reduce((n, r) => n + P(r), 0);
        out.push(`${UP(b.label)}${b.plate ? ' (' + UP(b.plate) + ')' : ''}: ${on}/${+b.seats || 0} SEATS · CHECKLIST ${done(b.id)}/${items(b.id)} · SPEND ${inrT(spend(b.id))}${bx(b.id).fin ? ' FINAL' : ''}`); } }
  }
  if (roles.includes('leader') || roles.includes('convener')) {
    for (const h of chs.filter(h => !all || roles.length === 1)) { const L = R.filter(r => r.chapter === h); if (!all || L.length) {
      const BF = L.filter(r => r.bus);
      out.push(`🏷️ ${h}: ${L.length} FAMILIES · ${L.reduce((n, r) => n + P(r), 0)} PEOPLE REGISTERED · ${rv(L)} · KIDS NAMES MISSING ${km(L)}${BF.length ? ` · BUS ALLOTTED ${BF.filter(r => D.busa[r.id]).length}/${BF.length}` : ''}`); } }
  }
  if (roles.includes('perfco')) {
    const G = Object.values(D.pgrp), mem = new Set(G.flatMap(g => g.mem || [])), cons = R.filter(r => r.perf && (r.perf.m || (r.perf.s && r.spouse)));
    const free = cons.filter(r => !(r.perf.m && mem.has(r.id)) && !(r.perf.s && r.spouse && mem.has(r.id + '~s'))).length;
    out.push(`🎭 STAGE GROUPS: ${G.length} · ${mem.size} PERFORMERS · ${G.filter(g => g.slot).length} LINKED TO THE EVENT FLOW · ${free} WHO SAID YES NOT IN A GROUP YET`);
  }
  out.push('OPEN: ' + (TPL_SITE || '') + '/#dashboard');
  return [out[0], ...out.slice(1).map(x => x.replace(/ · /g, ', '))].join(' · ').slice(0, 880);
}
const istDayOf = ts => new Date(ts + TZH() * 3600e3).toISOString().slice(0, 10);
async function dailyQueue(env, force) {
  if (!waMeta(env) || waSafe(env) || (!force && await getMeta(env, 'daily_off'))) return { n: 0, off: 1 };
  const day = istDay();
  if (!force && (day > DAILY_LAST || istMin() < DAILY_FROM || String(await getMeta(env, 'daily_last')) === day.replace(/-/g, ''))) return { n: 0 };
  const U = ((await env.DB.prepare('SELECT id, name, mobile, roles FROM users').all()).results || []).filter(u => { let r = []; try { r = JSON.parse(u.roles); } catch { } return r.some(x => DAILY_ROLES.includes(x)) && mobileOf(u.mobile).length === 10; });
  await setMeta(env, 'daily_last', +day.replace(/-/g, ''));
  return evQueue(env, 'daily', 'Daily update to the team', U.map(u => ({ k: 'u|' + u.id, m: u.mobile, n: u.name })));
}
async function rsvpSave(req, env) {
  const now = Date.now();
  if (!env.EV_TEST && now > RSVP_END) return err('closed', '⟦EV⟧ has started. Call your city coordinator.', 403);
  const b = await readJson(req), id = String((b && b.id) || '');
  if (!/^r_[a-z0-9-]{1,60}_[a-z0-9-]{1,60}$/.test(id) || !b || !['yes', 'less', 'no'].includes(b.a) || (b.note != null && typeof b.note !== 'string')) return err('invalid_argument', 'The answer could not be read.', 400);
  const cur = await env.DB.prepare("SELECT k.key AS key FROM regkeys k JOIN docs d ON d.id = k.id AND d.col = 'regs' WHERE k.id = ?").bind(id).first();
  const given = parseKeys(req.headers.get('x-keys'))[id];
  if (!cur || !given || !same(cur.key, given)) return err('not_allowed', 'Open your own private link to answer.', 403);
  const r = await regDoc(env, id), tot = famSeats(r);
  if (!r || r.going === false) return err('invalid_argument', 'This entry says you cannot come. Call your city coordinator to change it.', 400);
  let n = tot;
  if (b.a === 'less') { n = +b.n; if (!Number.isInteger(n) || n < 1 || n >= tot) return err('invalid_argument', `How many of the ${tot} are coming? 1 to ${tot - 1}.`, 400); }
  if (b.a === 'no') n = 0;
  const v = { a: b.a, n, of: tot, note: String(b.note || '').replace(/\s+/g, ' ').trim().slice(0, 200), ts: now };
  await env.DB.batch([env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('rsvp', ?, ?, ?)").bind(id, JSON.stringify(v), now), bump(env)]);
  return json({ ok: true, rsvp: v });
}

const FAMPLAN = r => ({ going: r.going !== false, bus: !!r.bus, n: famSeats({ ...r, going: true }), sp: !!r.spouse, kU: +r.kidsU || 0, kO: +r.kidsO || 0 });
async function planSave(req, env, ctx, origin) {
  const now = Date.now();
  if (!env.EV_TEST && now > RSVP_END) return err('closed', '⟦EV⟧ has started. Call your city coordinator.', 403);
  const b = await readJson(req, 8192), id = String((b && b.id) || '');
  if (!/^r_[a-z0-9-]{1,60}_[a-z0-9-]{1,60}$/.test(id) || !b) return err('invalid_argument', 'The change could not be read.', 400);
  const cur = await env.DB.prepare("SELECT k.key AS key, d.val AS val FROM docs d JOIN regkeys k ON k.id = d.id WHERE d.col = 'regs' AND d.id = ?").bind(id).first();
  const given = parseKeys(req.headers.get('x-keys'))[id];
  if (!cur || !given || !same(cur.key, given)) return err('not_allowed', 'Open your own private link to change your plan.', 403);
  const ik = 'plan:' + id;
  if (await overLimit(env, ik, 12, DAY_MS)) return err('locked', 'Too many changes today. Call your city coordinator.', 429);
  const r = jv(cur.val), was = FAMPLAN(r), nx = { ...r };
  if (b.going === false) nx.going = false;
  else {
    nx.going = true;
    if (!Array.isArray(b.kids) || b.kids.length > 8) return err('invalid_argument', 'Up to 8 kids in one family.', 400);
    const old = Array.isArray(r.kids) ? r.kids : [];
    const K = b.kids.map(k => { const n = String((k && k.n) || '').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 40), a = Math.round(+(k && k.a)); const o = old.find(x => x && String(x.n || '').toUpperCase() === n); return { n, a, f: (o && o.f) || 'reg', ...(o && o.b ? { b: true } : {}) }; });
    if (K.some(k => k.n.length < 2 || /^\d+$/.test(k.n) || !Number.isFinite(k.a) || k.a < 0 || k.a > 25)) return err('invalid_argument', "Write each child's name (not a number) and age.", 400);
    nx.kids = K; nx.kidsU = K.filter(k => k.a < 10).length; nx.kidsO = K.length - nx.kidsU;
    nx.spouse = b.spouse === true;
    if (nx.spouse) {
      const sn = String(b.sn || r.sn || '').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 60);
      if (sn.length < 2) return err('invalid_argument', "Write the spouse's name.", 400);
      nx.sn = sn; if (!nx.fs) nx.fs = 'reg';
    }
    nx.bus = b.bus === true;

    const P = famSeats(nx);
    if (nx.food === 'mix') { nx.jn = Math.min(+nx.jn || 0, P); nx.fn = Math.min(+nx.fn || 0, P - nx.jn); }
  }
  if (now > BUS_LOCK && busTouch(r, nx)) return err('closed', busLockMsg, 403);
  const now2 = FAMPLAN(nx);
  if (JSON.stringify(was) === JSON.stringify(now2) && JSON.stringify(r.kids || []) === JSON.stringify(nx.kids || []) && String(r.sn || '') === String(nx.sn || '')) return json({ ok: true, same: true, reg: r });
  nx.ts = now; nx.chg = now;
  const cid = id + ':' + now, rv = nx.going === false ? { a: 'no', n: 0, of: was.n, note: 'changed plan', ts: now } : { a: 'yes', n: famSeats(nx), of: famSeats(nx), note: 'changed plan', ts: now };
  const P0 = await busPlan(env), al = P0.A[id], bus = al && P0.B[al.bus];
  const log = { rid: id, name: r.name, ch: r.chapter, city: busCity(r), was, now: now2, kids: (nx.kids || []).length, bus: bus ? { id: al.bus, label: bus.label || '', plate: bus.plate || '', seats: +bus.seats || 0, who: bus.who || '', phone: mobileOf(bus.phone) } : null, ts: now };
  await env.DB.batch([
    env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('regs', ?, ?, ?)").bind(id, JSON.stringify(nx), now),
    env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('regchg', ?, ?, ?)").bind(cid, JSON.stringify(log), now),
    env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('rsvp', ?, ?, ?)").bind(id, JSON.stringify(rv), now), bump(env)]);
  await hit(env, ik, DAY_MS);

  const busy = (was.going && was.bus) || (now2.going && now2.bus);
  const changed = was.bus !== now2.bus || was.going !== now2.going || (now2.bus && was.n !== now2.n);
  let told = 0;
  if (busy && changed && waOn(env)) {
    told = await busTell(env, r.chapter, cid, log);
    if (told && ctx) ctx.waitUntil(evKick(env, origin).catch(() => {}));
  }
  return json({ ok: true, reg: nx, rsvp: rv, told });
}

async function busTell(env, ch, cid, log) {
  const U = ((await env.DB.prepare('SELECT id, name, mobile, roles, scope FROM users').all()).results || []).filter(u => {
    let ro = [], sc = []; try { ro = JSON.parse(u.roles); } catch { } try { sc = JSON.parse(u.scope); } catch { }
    return ro.includes('busco') || (ro.includes('buscity') && (sc === '*' || (Array.isArray(sc) && sc.includes(ch))));
  });
  const L = U.map(u => ({ k: 'tc|' + cid + '|' + u.id, m: u.mobile, n: u.name })), seen = new Set(L.map(x => mobileOf(x.m)));
  if (log.bus && log.bus.phone.length === 10 && !seen.has(log.bus.phone)) L.push({ k: 'tc|' + cid + '|bus', m: log.bus.phone, n: log.bus.who || 'BUS COORDINATOR' });
  return (await evQueue(env, 'trv', 'Travel plan changes', L)).n;
}

async function formChg(env, id, old, nx, origin) {
  const was = FAMPLAN(old), now2 = FAMPLAN(nx), now = Date.now(), cid = id + ':' + now;
  if (JSON.stringify(was) === JSON.stringify(now2)) return 0;
  const P0 = await busPlan(env), al = P0.A[id], bus = al && P0.B[al.bus];
  const log = { rid: id, name: nx.name, ch: nx.chapter, city: busCity(nx), was, now: now2, kids: (nx.kids || []).length, form: 1, bus: bus ? { id: al.bus, label: bus.label || '', plate: bus.plate || '', seats: +bus.seats || 0, who: bus.who || '', phone: mobileOf(bus.phone) } : null, ts: now };
  await env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('regchg', ?, ?, ?)").bind(cid, JSON.stringify(log), now).run();
  const busy = (was.going && was.bus) || (now2.going && now2.bus);
  const changed = was.bus !== now2.bus || was.going !== now2.going || (now2.bus && was.n !== now2.n);
  if (!busy || !changed || !waOn(env)) return 0;
  const n = await busTell(env, nx.chapter, cid, log);
  if (n) await evKick(env, origin);
  return n;
}

async function lateBus(env, id, body, origin) {
  const now = Date.now(), cid = id + ':' + now, r = body;
  const log = { rid: id, name: r.name, ch: r.chapter, city: busCity(r), nw: 1, was: { going: false, bus: false, n: 0, sp: false, kU: 0, kO: 0 }, now: FAMPLAN(r), kids: (r.kids || []).length, bus: null, ts: now };
  await env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('regchg', ?, ?, ?)").bind(cid, JSON.stringify(log), now).run();
  if (r.going === false || !r.bus || !waOn(env)) return 0;
  const n = await busTell(env, r.chapter, cid, log);
  if (n) await evKick(env, origin);
  return n;
}
async function trvMsg(env, k0, origin) {
  const p = String(k0 || '').split('|'), who = p[2] || '';
  const g = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'regchg' AND id = ?").bind(p[1] || '').first('val'));
  if (!g.rid) return { skip: 'the change is not there' };
  let nm = '';
  if (who === 'bus') nm = UP((g.bus && g.bus.who) || 'BUS COORDINATOR');
  else { const u = await env.DB.prepare('SELECT name FROM users WHERE id = ?').bind(who).first('name'); if (!u) return { skip: 'login removed' }; nm = UP(u); }
  const r = await regDoc(env, g.rid), mob = r ? mobileOf(r.mobile) : '', site = String(TPL_SITE || origin).replace(/\/+$/, '');
  const W = g.was, N = g.now, bl = g.bus ? UP(g.bus.label + (g.bus.plate ? ' (' + g.bus.plate + ')' : '')) : '';
  const st = x => !x.going ? 'NOT COMING' : x.bus ? `⟦EVS_U⟧ BUS · ${x.n} ${x.n === 1 ? 'PERSON' : 'PEOPLE'}` : `OWN CAR · ${x.n} ${x.n === 1 ? 'PERSON' : 'PEOPLE'}`;
  const out = g.nw ? [nm, '🆕 NEW MEMBER REGISTERED · ⟦EVS_U⟧ BUS', `${UP(g.name)} & FAMILY · ${UP(g.ch)}${g.city ? ' · ' + UP(g.city) : ''}${mob ? ' · 📱 ' + mob : ''}`,
    `${N.n} ${N.n === 1 ? 'PERSON' : 'PEOPLE'}: MEMBER${N.sp ? ' + SPOUSE' : ''}${N.kU + N.kO ? ` + ${N.kU + N.kO} ${N.kU + N.kO === 1 ? 'KID' : 'KIDS'}` : ''}`]
    : [nm, '🚌 TRAVEL PLAN CHANGED BY THE FAMILY', `${UP(g.name)} & FAMILY · ${UP(g.ch)}${g.city ? ' · ' + UP(g.city) : ''}${mob ? ' · 📱 ' + mob : ''}`,
    'BEFORE: ' + st(W) + (W.going && W.bus && bl ? ' · ' + bl : ''), 'NOW: ' + st(N)];
  const wasOn = W.going && W.bus, isOn = N.going && N.bus;
  if (wasOn && !isOn) out.push(`➖ ${W.n} ${W.n === 1 ? 'SEAT' : 'SEATS'} FREE${bl ? ' ON ' + bl : ''}`);
  else if (!wasOn && isOn) out.push(g.bus ? `➕ ${N.n} ${N.n === 1 ? 'SEAT' : 'SEATS'} NEEDED ON ${bl} · PLEASE CHECK THE SEATS AND PICKUP POINT` : `➕ ${N.n} ${N.n === 1 ? 'SEAT' : 'SEATS'} NEEDED · PLEASE ALLOT A BUS AND PICKUP POINT`);
  else if (isOn) out.push(N.n > W.n ? `➕ ${N.n - W.n} MORE ${N.n - W.n === 1 ? 'SEAT' : 'SEATS'}${bl ? ' ON ' + bl : ''}` : `➖ ${W.n - N.n} ${W.n - N.n === 1 ? 'SEAT' : 'SEATS'} FREE${bl ? ' ON ' + bl : ''}`);
  if (g.bus && g.bus.id) { const f = await busFill(env, g.bus.id); out.push(`${bl}: ${f}/${g.bus.seats || '?'} SEATS FILLED NOW`); }
  out.push(`AT ${hmIST(g.ts)}, ${dmy(istDayOf(g.ts))}`, 'OPEN: ' + site + '/#busplan');
  const text = out.join(' · ').slice(0, 880);
  return { type: 'trv', tpl: { name: 'evt_trv', params: [text], who: nm }, text };
}

let LUNCH_END = Date.parse(EVT("2026-12-21T17:00:00")); DATE_INIT.push(() => { LUNCH_END = Date.parse(EVT("2026-12-21T17:00:00")); });
const lunchFor = r => !!r && r.going !== false && !r.bus && (CFG.lunch || []).includes(busCity(r));
async function lunchSave(req, env) {
  if (!env.EV_TEST && Date.now() > LUNCH_END) return err('closed', 'The lunch list closed at 5 PM on ⟦D:2026-12-21:d M⟧. Call your chapter convener.', 403);
  const b = await readJson(req), id = String((b && b.id) || '');
  if (!/^r_[a-z0-9-]{1,60}_[a-z0-9-]{1,60}$/.test(id) || !b || !['yes', 'no'].includes(b.a)) return err('invalid_argument', 'The answer could not be read.', 400);
  const cur = await env.DB.prepare("SELECT k.key AS key, d.val AS val FROM docs d JOIN regkeys k ON k.id = d.id WHERE d.col = 'regs' AND d.id = ?").bind(id).first();
  const given = parseKeys(req.headers.get('x-keys'))[id];
  if (!cur || !given || !same(cur.key, given)) return err('not_allowed', 'Open your own private link to answer.', 403);
  const r = jv(cur.val), tot = famSeats(r);
  if (!lunchFor(r)) return err('invalid_argument', 'This lunch is only for families coming by own car from the cities the organisers chose.', 400);
  let n = 0;
  if (b.a === 'yes') { n = +b.n; if (!Number.isInteger(n) || n < 1 || n > tot) return err('invalid_argument', `How many of the ${tot} take lunch? 1 to ${tot}.`, 400); }
  const v = { a: b.a, n, of: tot, ts: Date.now() };
  await env.DB.batch([env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('lunch', ?, ?, ?)").bind(id, JSON.stringify(v), v.ts), bump(env)]);
  return json({ ok: true, lunch: v });
}

async function rcfMsg(env, k0, origin) {
  const site = String(TPL_SITE || origin).replace(/\/+$/, '');
  if (String(k0 || '').startsWith('sample|')) {
    const u = await env.DB.prepare('SELECT name FROM users WHERE id = ?').bind(String(k0).slice(7)).first('name');
    if (!u) return { skip: 'login removed' };
    return rcfText({ name: u, going: true, spouse: true, sn: 'SPOUSE NAME', kids: [{ n: 'CHILD NAME', a: 8 }], kidsU: 1, kidsO: 0, bus: true }, site + '/k/r_sample_sample.Sample1234', 'SAMPLE · ');
  }
  const r = await regDoc(env, k0);
  if (!r) return { skip: 'the entry was removed' };
  return rcfText(r, String(await privLink(env, k0, site)).replace('/?k=', '/k/'), '');
}
function rcfText(r, link, pre) {
  const K = Array.isArray(r.kids) ? r.kids : [], go = r.going !== false;
  const out = [pre + '🌟 ⟦EV_U⟧ · PLEASE CHECK YOUR ENTRY', `Dear ${UP(r.name)}, ⟦EV⟧ is on Saturday ⟦D:2026-12-26:dd/nn/Y⟧ at ⟦VENUE⟧, ⟦CITY⟧ (reporting 2:30 PM).`];
  if (go) {
    out.push('YOUR ENTRY: ' + famUp(r) + (r.spouse && r.sn ? ' · SPOUSE: ' + UP(r.sn) : '') + (K.length ? ' · KIDS: ' + K.map(k => UP(k.n || '?') + ' (' + (k.a ?? '?') + ')').join(', ') : '') + ' · TRAVEL: ' + (r.bus ? '⟦EVS_U⟧ BUS' : 'OWN CAR'),
      '✅ All correct? Nothing to do.', '✏️ Any change (who is coming, kids, bus or own car, or cannot come)? Open your link and tap "Change our plan" BY ⟦D:2026-12-24:Ud M⟧: ' + link);
  } else out.push('YOUR ENTRY SAYS: NOT COMING.', '✏️ Plan changed and you can come now? Open your link and tap "We can come now" BY ⟦D:2026-12-24:Ud M⟧: ' + link);
  out.push('🙏 કૃપા કરી તમારી એન્ટ્રી તપાસી લો. કોઈ ફેરફાર હોય તો ⟦D:2026-12-24:d G⟧ સુધીમાં ઉપરની લિંક ખોલી જણાવો.');
  const text = out.join(' · ');
  return { type: 'rcf', tpl: { name: 'evt_rcf', params: [text], who: UP(r.name) }, text };
}

const lunchFoods = r => { const fm = r.fm || 'reg'; return [fm, ...(r.spouse ? [r.fs || fm] : []), ...(Array.isArray(r.kids) ? r.kids.map(k => (k && k.f) || 'reg') : [])]; };
async function lunchData(env) {
  const R = ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs'").all()).results || []).map(x => ({ ...jv(x.val), id: x.id })).filter(lunchFor);
  const A = {}; for (const x of ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'lunch'").all()).results || [])) A[x.id] = jv(x.val);
  const yes = [], no = [], none = [], food = { reg: 0, jain: 0, fast: 0 };
  for (const r of R) {
    const a = A[r.id] || {}, of = famSeats(r), row = { id: r.id, name: UP(r.name), ch: r.chapter, city: busCity(r), of, mob: mobileOf(r.mobile) };
    if (a.a === 'yes') { const n = Math.min(+a.n || 0, of), F = lunchFoods(r).slice(0, n); const f = { reg: 0, jain: 0, fast: 0 }; F.forEach(x => { f[x in f ? x : 'reg']++; food[x in food ? x : 'reg']++; }); yes.push({ ...row, n, f, ts: a.ts }); }
    else if (a.a === 'no') no.push(row); else none.push(row);
  }
  const by = (a, b) => a.ch.localeCompare(b.ch) || a.name.localeCompare(b.name);
  return { end: LUNCH_END, asked: R.length, plates: yes.reduce((t, x) => t + x.n, 0), food, yes: yes.sort(by), no: no.sort(by), none: none.sort(by) };
}
async function lunchList(req, env, me) {
  if (!me || !(me.admin || me.roles.includes('busco'))) return err('not_allowed', 'Only the bus head and admins see the lunch list.', 403);
  return json(await lunchData(env));
}

async function lunchListMsg(env, k0, origin) {
  const u = await env.DB.prepare('SELECT name FROM users WHERE id = ?').bind(String(k0 || '').split('|')[1] || '').first('name');
  if (!u) return { skip: 'login removed' };
  const d = await lunchData(env), site = String(TPL_SITE || origin).replace(/\/+$/, '');
  const fl = f => [f.reg ? f.reg + ' REGULAR' : '', f.jain ? f.jain + ' SWAMINARAYAN' : '', f.fast ? f.fast + ' FASTING' : ''].filter(Boolean).join(', ');
  let L = d.yes.map(x => `${x.name} (${x.ch}) ${x.n}`), list = L.join(', ');
  if (list.length > 380) { let k = L.length; while (k > 0 && L.slice(0, k).join(', ').length > 360) k--; list = L.slice(0, k).join(', ') + ` + ${L.length - k} MORE`; }
  const text = [UP(u), '🍽️ LUNCH ON ⟦D:2026-12-26:dd/nn/Y⟧ · ⟦CITY_U⟧ · 12 TO 1 PM', `OWN-CAR FAMILIES: ${d.plates} PLATES` + (d.plates ? ` (${fl(d.food)})` : ''),
    `${d.yes.length} FAMILIES YES · ${d.no.length} NO · ${d.none.length} DID NOT ANSWER (OF ${d.asked})`, d.yes.length ? 'YES: ' + list : '',
    'BUS FAMILIES ARE NOT IN THIS COUNT.', 'FULL LIST WITH NAMES AND MOBILES: ' + site + '/#busplan'].filter(Boolean).join(' · ');
  return { type: 'lunchl', tpl: { name: 'evt_lunch', params: [text], who: UP(u) }, text };
}
async function lunchMsg(env, k0, origin) {

  if (String(k0 || '').startsWith('sample|')) {
    const u = await env.DB.prepare('SELECT name FROM users WHERE id = ?').bind(String(k0).slice(7)).first('name');
    if (!u) return { skip: 'login removed' };
    return lunchText({ name: u }, String(TPL_SITE || origin).replace(/\/+$/, '') + '/k/r_sample_sample.Sample1234', 'SAMPLE · ');
  }
  const r = await regDoc(env, k0);
  if (!r) return { skip: 'the entry was removed' };
  if (!lunchFor(r)) return { skip: 'not by own car from a lunch city' };
  if (Date.now() > LUNCH_END) return { skip: 'after 5 PM' };
  if (jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'lunch' AND id = ?").bind(k0).first('val')).a) return { skip: 'already answered' };
  const site = String(TPL_SITE || origin).replace(/\/+$/, ''), link = String(await privLink(env, k0, site)).replace('/?k=', '/k/');
  return lunchText(r, link, '');
}
function lunchText(r, link, pre) {
  const text = [pre + '🌟 ⟦EV_U⟧ · LUNCH ON ⟦D:2026-12-26:dd/nn/Y⟧ 🍽️', `Dear ${UP(r.name)}, for families coming by own car, lunch is arranged on the way`,
    '📍 PATEL SAMAJ VADI, ⟦CITY_U⟧', '⏰ 12 TO 1 PM (lunch time 12-1 pm sudhi ma avi javu)', '🍛 Food: Regular / Swaminarayan, as in your entry',
    '👉 Please tell us TODAY BEFORE 5 PM if your family takes lunch, and for how many: ' + link,
    '🙏 પોતાની કાર લઈને આવતા સભ્યોને વિનંતી કે આજે સાંજે 5 વાગ્યા પહેલા લિંક ખોલી લંચ માટે હા / ના જણાવે. તમારા સહકારથી આયોજન વધુ સરળ અને સુવ્યવસ્થિત બનશે 🙏'].join(' · ');
  return { type: 'lunch', tpl: { name: 'evt_lunch', params: [text], who: UP(r.name) }, text };
}

async function helpList(env) { const o = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'wacfg' AND id = 'help'").first('val')); return { list: Array.isArray(o.list) ? o.list : [], by: o.by || '', ts: o.ts || 0 }; }
async function helpApi(req, env, me, M) {
  if (!me || !me.admin) return err('admin_only', 'Only ZA or CA set the help numbers.', 403);
  if (M === 'POST') {
    const b = (await readJson(req)) || {}, L = Array.isArray(b.list) ? b.list : null;
    if (!L || L.length > 8) return err('invalid_argument', 'At most 8 help numbers.', 400);
    const out = [];
    for (const x of L) {
      const l = String((x && x.l) || '').replace(/\s+/g, ' ').trim(), n = String((x && x.n) || '').replace(/\s+/g, ' ').trim().toUpperCase(), ph = mobileOf(x && x.p);
      if (!l && !n && !ph) continue;
      if (l.length < 2 || l.length > 40) return err('invalid_argument', 'Write what each number is for, like Help desk.', 400);
      if (n.length > 40) return err('invalid_argument', 'A name is too long.', 400);
      if (ph.length !== 10) return err('invalid_argument', `The mobile for ${l} needs 10 digits.`, 400);
      out.push({ l, n, p: ph });
    }
    await env.DB.batch([env.DB.prepare("INSERT INTO docs (col, id, val, ts) VALUES ('wacfg', 'help', ?, ?) ON CONFLICT(col, id) DO UPDATE SET val = excluded.val, ts = excluded.ts").bind(JSON.stringify({ list: out, by: me.name, ts: Date.now() }), Date.now()), bump(env)]);
  }
  return json(await helpList(env));
}

async function busLoc(req, env, me) {
  if (!me) return err('session_expired', 'Log in as the team.', 401);
  if (!me.cols.includes('board') || !me.views.includes('pickup')) return err('not_allowed', 'Only the bus team shares the bus location.', 403);
  const b = (await readJson(req)) || {}, id = String(b.bus || ''), bus = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'buses' AND id = ?").bind(id).first('val'));
  if (!bus.city) return err('invalid_argument', 'Pick the bus first.', 400);
  const chs = CITY_CH[bus.city] || [];
  if (!me.all && !chs.some(h => me.scope.includes(h))) return err('not_allowed', 'You can share only your own city\'s bus.', 403);
  if (b.stop) { await env.DB.batch([env.DB.prepare("DELETE FROM docs WHERE col = 'busloc' AND id = ?").bind(id), bump(env)]); return json({ ok: true, stopped: true }); }
  const lat = +b.lat, lng = +b.lng;
  if (!(lat > 6 && lat < 37 && lng > 68 && lng < 98)) return err('invalid_argument', 'The location could not be read.', 400);
  const old = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'busloc' AND id = ?").bind(id).first('val')), now = Date.now();
  if (old.ts && now - old.ts < 40e3 && old.by === me.name) return json({ ok: true, wait: 1 });
  const v = { lat: Math.round(lat * 1e5) / 1e5, lng: Math.round(lng * 1e5) / 1e5, acc: Math.min(9999, Math.round(+b.acc || 0)), spd: Math.max(0, Math.min(200, Math.round((+b.spd || 0) * 3.6))), by: me.name, ts: now };
  await env.DB.batch([env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('busloc', ?, ?, ?)").bind(id, JSON.stringify(v), now), bump(env)]);
  return json({ ok: true });
}
async function fbSave(req, env) {
  const now = Date.now();
  if (!env.EV_TEST && (now < Date.parse(EVT("2026-12-26T19:45:00")) || now > Date.parse(EVT("2027-02-28T23:59:59")))) return err('closed', 'Feedback opens after ⟦EV⟧.', 403);
  const b = await readJson(req), id = String((b && b.id) || '');
  if (!/^r_[a-z0-9-]{1,60}_[a-z0-9-]{1,60}$/.test(id) || !b || !Number.isInteger(b.s) || b.s < 1 || b.s > 5 || (b.t != null && typeof b.t !== 'string')) return err('invalid_argument', 'The feedback could not be read.', 400);
  const t = String(b.t || '').replace(/\s+/g, ' ').trim().slice(0, 300);
  const cur = await env.DB.prepare("SELECT k.key AS key FROM regkeys k JOIN docs d ON d.id = k.id AND d.col = 'regs' WHERE k.id = ?").bind(id).first();
  const given = parseKeys(req.headers.get('x-keys'))[id];
  if (!cur || !given || !same(cur.key, given)) return err('not_allowed', 'Open your own private link to give feedback.', 403);
  await env.DB.batch([env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('fb', ?, ?, ?)").bind(id, JSON.stringify({ s: b.s, t, ts: now }), now), bump(env)]);
  return json({ ok: true });
}

async function myKeys(env, me) {
  const m = mobileOf(me && me.mobile); if (m.length !== 10) return {};
  const R = ((await env.DB.prepare("SELECT id FROM docs WHERE col = 'regs' AND (replace(json_extract(val, '$.mobile'), ' ', '') LIKE ? )").bind('%' + m).all()).results) || [];
  const o = {};
  for (const r of R.slice(0, 3)) o[r.id] = String(await privLink(env, r.id, '')).split('.').pop();
  return o;
}
async function ownRegs(env, keys) {
  const ids = Object.keys(keys).filter(id => /^r_[\w-]{1,130}$/.test(id));
  if (!ids.length) return [];
  const q = ids.map(() => '?').join(',');
  const { results } = await env.DB.prepare(`SELECT d.id, d.val, k.key FROM docs d JOIN regkeys k ON k.id = d.id WHERE d.col = 'regs' AND d.id IN (${q})`).bind(...ids).all();
  return results.filter(r => same(r.key, keys[r.id])).map(r => ({ ...JSON.parse(r.val), id: r.id }));
}

const wdKey = s => String(s || '').toUpperCase().replace(/\([^)]*\)/g, ' ').replace(/[^A-Z0-9]+/g, ' ').trim().split(' ').filter(Boolean).sort().join(' ');
let R0K = null;
const r0Has = (h, n) => { if (!R0K) { R0K = {}; for (const [c, L] of Object.entries(ROSTER0)) R0K[c] = new Set(L.map(wdKey)); } return !!(R0K[h] && R0K[h].has(wdKey(n))); };
const pubReg = o => { const p = {}; PUBLIC_REG_FIELDS.forEach(f => { if (o[f] !== undefined) p[f] = o[f]; }); if (!p.ros && o.name && r0Has(o.chapter, o.name)) p.ros = true; return p; };

let SNAP = null, SNAPP = null;
async function snapRead(env, v) {
  if (SNAP && SNAP.v === v && Date.now() - SNAP.at < 60e3) return SNAP;
  if (SNAPP && SNAPP.v === v) return SNAPP.p;
  const p = (async () => {
    const [d, pr, us, tm] = await env.DB.batch([
      env.DB.prepare('SELECT col, id, val FROM docs'),
      env.DB.prepare('SELECT id, company, cat FROM profiles'),
      env.DB.prepare('SELECT name, chapter, roles FROM users'),
      env.DB.prepare("SELECT val FROM docs WHERE col = 'teams'")]);
    return { v, at: Date.now(), docs: d.results || [], prof: pr.results || [], users: us.results || [], teams: tm.results || [] };
  })();
  SNAPP = { v, p };
  try { SNAP = await p; return SNAP; } finally { if (SNAPP && SNAPP.p === p) SNAPP = null; }
}
async function teamNames(env, sn) {
  const by = new Map();
  const add = (n, h) => {
    n = String(n || '').replace(/\s+/g, ' ').trim().toUpperCase();
    if (n.length < 3 || n.length > 60) return;
    h = CHAPTERS.has(h) ? h : '';
    if (!by.has(n) || (!by.get(n) && h)) by.set(n, h);
  };
  const us = sn ? sn.users : (await env.DB.prepare('SELECT name, chapter FROM users').all()).results;
  us.forEach(u => add(u.name, u.chapter));
  const ts = sn ? sn.teams : (await env.DB.prepare("SELECT val FROM docs WHERE col = 'teams'").all()).results;
  ts.forEach(t => { try { (JSON.parse(t.val).members || []).forEach(m => m && add(m.n, m.h)); } catch { } });
  return [...by].sort((a, b) => a[0].localeCompare(b[0]));
}

async function getData(req, env, me, url) {
  const v = await version(env);
  const role = me ? 'team' : 'public';
  const have = +url.searchParams.get('v');
  if (have === v) return json({ v, role, me, same: true });
  if (!me) {

    const busy = env.PUB_CACHE || (istDay() >= EVT("2026-12-25") && istDay() <= EVT("2026-12-28"));
    let data = PUBC && (PUBC.v === v ? Date.now() - PUBC.at < 60e3 : busy && Date.now() - PUBC.at < 20e3) ? PUBC.data : null;
    if (!data) {
      const { results } = await env.DB.prepare(`SELECT col, id, val FROM docs WHERE col IN ('regs', ${PUBLIC_COLS.map(() => '?').join(',')})`).bind(...PUBLIC_COLS).all();
      data = { regs: {} };
      PUBLIC_COLS.forEach(c => data[c] = {});
      let i = 0;
      for (const r of results) {
        const o = JSON.parse(r.val);
        if (r.col === 'regs') { if (r.id !== TEST_ID) data.regs['x' + (++i)] = pubReg(o); }
        else data[r.col][r.id] = o;
      }
      PUBC = { v, at: Date.now(), data, tn: await teamNames(env) };
    }
    const mine = await ownRegs(env, parseKeys(req.headers.get('x-keys')));
    for (const r of mine) if (r.bus && r.going !== false) {
      const t = await famTravel(env, r, r.id); r.trv = { pickup: String(t.stop || t.pickup || ''), time: String(t.time || ''), who: String(t.who || ''), phone: String(t.phone || ''), addr: t.addr || '', map: t.map || '', bus: t.bus || '', plate: t.plate || '', seat: t.seat || '', halts: t.halts || [], planned: t.planned };
      if (env.EV_TEST || istDay() >= EV_DAY) { const b = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'busst' AND id = ?").bind(busCity(r)).first('val')); if (b.left) r.trv.left = b.left.at; if (b.near) { r.trv.near = b.near.at; r.trv.min = b.near.min; } }
    }
    for (const r of mine) {
      r.rsvp = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'rsvp' AND id = ?").bind(r.id).first('val'));
      if (lunchFor(r)) r.lunch = { ...jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'lunch' AND id = ?").bind(r.id).first('val')), on: 1, end: LUNCH_END };
      if (r.trv && r.trv.planned === 1 && (env.EV_TEST || istDay() >= EV_DAY)) { const a = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'busa' AND id = ?").bind(r.id).first('val')), l = a.bus ? jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'busloc' AND id = ?").bind(a.bus).first('val')) : {};
        if (l.ts && Date.now() - l.ts < 45 * 60e3) r.trv.loc = { lat: l.lat, lng: l.lng, ts: l.ts, spd: l.spd || 0 }; }
    }

    for (const r of mine) { const m = mobileOf(r.mobile); if (m.length === 10 && await env.DB.prepare('SELECT 1 FROM users WHERE mobile = ?').bind(m).first()) r.tm = m; }
    const help = mine.length ? (await helpList(env)).list : [];
    await famStage(env, mine).catch(() => null);
    const live = mine.length ? await maskRun(env, await mineDay(env, mine), mine).catch(() => null) : null;
    return json({ v, role, data, mine, live, help, tn: (PUBC && PUBC.data === data && PUBC.tn) || await teamNames(env), ro: mbrPub(await mbrGetRo(env)) });
  }

  const sn = await snapRead(env, v), results = sn.docs;
  const data = {};
  COLS.forEach(c => data[c] = {});
  const fullRegs = me.cols.includes('regs') || (me.cols.includes('board') && me.views.includes('pickup')) || me.roles.includes('media') || me.roles.includes('desk') || (me.teams.length > 0 && me.views.some(x => x === 'checkin' || x === 'pickup'));
  const own = new Set((await ownRegs(env, parseKeys(req.headers.get('x-keys')))).map(r => r.id));
  let i = 0;
  const fbs = [];
  for (const r of results) {
    if (r.col === 'fb') { if (me.admin) fbs.push(r); continue; }
    if (!data[r.col]) continue;
    if (r.col === 'vendors' && !me.views.includes('vendor')) continue;
    if (r.col === 'stage' && !me.views.includes('perf')) continue;
    if ((r.col === 'busx' || r.col === 'buslist') && !me.views.includes('busplan')) continue;

    if (r.col === 'chk' || r.col === 'board' || r.col === 'rsvp') {
      if (r.col === 'chk' ? !me.views.some(x => x === 'checkin' || x === 'food' || x === 'command') : r.col === 'board' ? !me.views.some(x => x === 'pickup' || x === 'command') : !me.views.some(x => x === 'dashboard' || x === 'registration' || x === 'ganatri' || x === 'command')) continue;
      const ch = regChapter(r.id);
      data[r.col][fullRegs && (me.all || me.scope.includes(ch)) ? r.id : 'c' + (++i)] = JSON.parse(r.val);
      continue;
    }

    if (r.col === 'cash' && !me.views.includes('finance')) { let c = {}; try { c = JSON.parse(r.val) || {}; } catch { } const f = String(c.fid || ''); if (!(f.startsWith('props-') || (f.startsWith('task-') && me.views.includes('tasks')))) continue; }
    if (!me.views.includes('finance') && (r.col === 'budget' || r.col === 'kitty' || ((r.col === 'appr' || r.col === 'paid') && !r.id.startsWith('props-') && !(r.id.startsWith('task-') && me.views.includes('tasks'))))) continue;
    const o = JSON.parse(r.val);
    if (r.col === 'regs') {
      if ((fullRegs && (me.all || me.scope.includes(o.chapter))) || own.has(r.id)) data.regs[r.id] = o;

      else if (me.views.includes('cperf') && o.going !== false && me.scope.includes(o.chapter))
        data.regs[r.id] = { ...pubReg(o), name: o.name, sn: o.spouse ? String(o.sn || '') : '', kids: (Array.isArray(o.kids) ? o.kids : []).map(k => ({ n: String((k && k.n) || ''), a: k && k.a })), perf: { m: !!(o.perf && o.perf.m), s: !!(o.perf && o.perf.s && o.spouse) } };
      else if (me.views.includes('pgroups') && o.going !== false && o.perf && (o.perf.m || (o.perf.s && o.spouse)))
        data.regs[r.id] = { ...pubReg(o), name: o.name, perf: { m: !!o.perf.m, s: !!(o.perf.s && o.spouse) }, sn: o.perf.s && o.spouse ? String(o.sn || '') : '' };
      else data.regs['x' + (++i)] = pubReg(o);
    } else if (r.col === 'jury') {
      if (me.admin || o.judge === me.name) data.jury[r.id] = o;
    } else data[r.col][r.id] = o;
  }

  const prof = {};
  sn.prof.forEach(p => { prof[p.id] = [p.company, p.cat]; });

  const lg = sn.users.map(u => {
    let r = []; try { r = JSON.parse(u.roles).filter(x => ROLES[x]); } catch { }
    return [u.name, u.chapter || '', r];
  });

  let fb;
  if (me.admin) {
    const nm = new Map(fbs.length ? results.filter(x => x.col === 'regs').map(x => { const o = jv(x.val); return [x.id, [String(o.name || ''), String(o.chapter || '')]]; }) : []);
    fb = fbs.map(x => { const o = jv(x.val), n = nm.get(x.id) || ['', '']; return { n: n[0], ch: n[1], s: +o.s || 0, t: String(o.t || ''), ts: +o.ts || 0 }; }).filter(x => x.n && x.s).sort((a, b) => b.ts - a.ts);
  }
  const mk = await myKeys(env, me);
  return json({ v, role, me, data, fb, tn: await teamNames(env, sn), prof, lg, mk, ro: mbrPub(await mbrGetRo(env)) });
}

function checkVendor(id, o) {
  if (typeof o.name !== 'string' || o.name.trim().length < 2 || o.name.length > 60) return 'Write the vendor name.';
  if (id !== 'v-' + slug(o.name)) return 'The vendor does not match its name.';
  const L = { person: 60, phone: 20, phone2: 20, cat: 60, brief: 120, addr: 300, gst: 20, bank: 200, upi: 60, note: 500 };
  for (const k of Object.keys(L)) if (!strOK(o[k], L[k])) return 'A detail is too long.';
  return '';
}

const TASK_ST = ['open', 'doing', 'wait', 'done'];
const CHECK_KEYS = ['overall', 'finance', 'travel', 'culture', 'anchor', 'award', 'venue', 'stage', 'av', 'led', 'photo', 'branding', 'welcome', 'attend', 'games'];
const checkKey = id => { const m = /^c-([a-z]{2,12})-(\d{1,2})$/.exec(id); return m && CHECK_KEYS.includes(m[1]) ? [m[1], m[2]] : null; };
const PLAN_KEYS = ['posts', 'invite', 'reg', 'perf', 'bus', 'agency', 'coord', 'budget', 'anchor', 'kitty', 'games', 'hotel', 'demo', 'setup', 'event', 'feedback', 'photos', 'accounts', 'mbrreport'];
const dayOK = s => s == null || s === '' || (typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s));
const strOK = (s, n) => s == null || (typeof s === 'string' && s.length <= n);

const isLead = async (env, name) => !!(await env.DB.prepare("SELECT 1 FROM docs d, json_each(json_extract(d.val, '$.members')) m WHERE d.col = 'teams' AND json_extract(m.value, '$.n') = ?1 AND json_extract(m.value, '$.lead') = 1 LIMIT 1").bind(name).first())
  || !!(await env.DB.prepare("SELECT 1 FROM docs WHERE col = 'roles' AND json_extract(val, '$.who') = ? LIMIT 1").bind(name).first());
function checkTask(id, o) {
  if (!(/^t-[a-z0-9]{4,30}$/.test(id) || (id.startsWith('p-') && PLAN_KEYS.includes(id.slice(2))) || checkKey(id))) return 'Unknown task.';
  if (typeof o.t !== 'string' || o.t.trim().length < 3 || o.t.length > 140) return 'Write the task (3 to 140 letters).';
  if (!strOK(o.det, 1500)) return 'The details are too long.';
  if (!strOK(o.who, 400) || !strOK(o.team, 80) || !strOK(o.by, 80)) return 'A name is too long.';
  if (!['', ...CITIES.map(c => c[0])].includes(o.area || '')) return 'Pick the city.';
  if (!strOK(o.ch, 30)) return 'Pick the chapter.';
  if (o.amt != null && o.amt !== '' && !(Number.isInteger(o.amt) && o.amt >= 0 && o.amt <= 999999999)) return 'Write the amount in rupees, numbers only.';
  if (!TASK_ST.includes(o.st)) return 'Pick the status.';
  if (!['', 'high'].includes(o.pri || '')) return 'Pick the priority.';
  if (!['', 'pre', 'day', 'post'].includes(o.ph || '')) return 'Pick when: before the event, event day or after the event.';
  if (!dayOK(o.d) || !dayOK(o.nx)) return 'A date is not right.';
  if (o.fu.length > 300) return 'Too many follow-ups on one task.';
  for (const f of o.fu) if (typeof f.t !== 'string' || !f.t.trim() || f.t.length > 600 || typeof f.ts !== 'number' || (f.st != null && !TASK_ST.includes(f.st)) || !dayOK(f.nx)) return 'A follow-up could not be read.';
  return '';
}

const JMAX = { cr: 20, so: 15, ps: 20, en: 15 };
const perfOK = p => typeof p === 'string' && (CHAPTERS.has(p) || (p.startsWith('opt-') && CHAPTERS.has(p.slice(4))));
function checkJury(o) {
  if (typeof o.judge !== 'string' || !o.judge.trim() || o.judge.length > 80) return 'Pick the jury member.';
  if (!perfOK(o.perf)) return 'Pick the performance.';
  if (!o.m || typeof o.m !== 'object' || Array.isArray(o.m)) return 'Give the marks.';
  const ks = Object.keys(o.m);
  if (ks.length !== 4 || ks.some(k => !Object.prototype.hasOwnProperty.call(JMAX, k))) return 'Give marks for all 4 points.';
  for (const k of ks) { const v = o.m[k]; if (typeof v !== 'number' || !(v >= 0 && v <= JMAX[k])) return 'A mark is more than the maximum for that point.'; }
  if (o.note != null && (typeof o.note !== 'string' || o.note.length > 300)) return 'The note is too long.';
  return '';
}

function checkAdj(id, o) {
  if (!perfOK(o.perf) || id !== 'zadj__' + slug(o.perf)) return 'Pick the performance.';
  if (!o.adj || typeof o.adj !== 'object' || Array.isArray(o.adj) || Object.keys(o.adj).some(k => !['ontime', 'over'].includes(k) || typeof o.adj[k] !== 'boolean')) return 'Tick on time or over 8 minutes.';
  if (o.m !== undefined) return 'Marks go in a jury sheet.';
  return '';
}

function checkTeam(id, o) {
  if (!/^t_[\w-]{1,60}$/.test(id)) return 'Unknown team.';
  if (typeof o.name !== 'string' || !o.name.trim() || o.name.length > 60) return 'Write the team name.';
  if (!Array.isArray(o.members) || o.members.length > 150) return 'Up to 150 people in one team.';
  for (const m of o.members) if (!m || typeof m !== 'object' || typeof m.n !== 'string' || !m.n.trim() || m.n.length > 80 || (m.h != null && (typeof m.h !== 'string' || m.h.length > 20))) return 'A member name is not right.';
  for (const k of ['note', 'colour', 'kaam', 'rep', 'base']) if (o[k] != null && (typeof o[k] !== 'string' || o[k].length > (k === 'note' ? 300 : k === 'rep' ? 80 : k === 'base' ? 60 : 20))) return 'Something in the team is too long.';
  return '';
}

function checkReg(id, o, zoneNames = []) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return 'The entry is empty.';
  if (typeof o.name !== 'string' || !o.name.trim() || o.name.length > 80) return 'Write the member name.';
  if (!CHAPTERS.has(o.chapter) && !(o.chapter === 'ZONE' && (ZONE_REG.includes(o.name) || zoneNames.includes(o.name)))) return 'Pick a chapter.';
  if (!/^\d{10}$/.test(String(o.mobile || ''))) return 'Mobile number needs 10 digits.';
  if (regId(o.chapter, o.name) !== id) return 'The entry does not match the name and chapter.';
  if (o.kids && (!Array.isArray(o.kids) || o.kids.length > 8)) return 'Up to 8 kids in one family.';

  if (o.sm != null && o.sm !== '' && !/^\d{10}$/.test(String(o.sm))) return "Spouse's mobile needs 10 digits.";
  if (o.sn != null) o.sn = String(o.sn).replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 60);
  if (o.jn != null && !(Number.isInteger(o.jn) && o.jn >= 0 && o.jn <= 12)) return 'The food count could not be read.';
  if (o.fn != null && !(Number.isInteger(o.fn) && o.fn >= 0 && o.fn <= 12)) return 'The food count could not be read.';
  if (o.food != null && !['', 'reg', 'jain', 'fast', 'mix'].includes(o.food)) return 'Pick the food.';
  for (const k of ['fm', 'fs']) if (o[k] != null && !['', 'reg', 'jain', 'fast'].includes(o[k])) return 'Pick the food.';
  if (o.cel !== undefined) o.cel = o.cel && typeof o.cel === 'object' ? { m: o.cel.m === true, s: o.cel.s === true, a: o.cel.a === true } : undefined;
  return '';
}

const unitChapters = k => CHAPTERS.has(k) ? [k] : (k.startsWith('opt-') && CHAPTERS.has(k.slice(4))) ? [k.slice(4)] : (k.startsWith('city-') && CITY_CH[k.slice(5)]) || ['*'];
function docChapters(col, id) {
  if (col === 'regs' || col === 'chk' || col === 'board') return [regChapter(id) || '*'];
  if (['perf', 'perfm', 'demo', 'props', 'kitty', 'stage'].includes(col)) return unitChapters(id);
  if (col === 'pgrp' && pgCh(id)) return [pgCh(id)];
  if (col === 'travel' || col === 'org') return CITY_CH[id] || ['*'];
  if (col === 'buses') return CITY_CH[id.split('-')[0]] || ['*'];
  if (col === 'busa') return [regChapter(id) || '*'];

  if (col === 'buslist') return ['*'];
  if (col === 'busx') return CITY_CH[id.split('-')[0]] || ['*'];
  return null;
}

function checkStage(id, b) {
  if (!CHAPTERS.has(id.startsWith('opt-') ? id.slice(4) : id)) return 'Pick a chapter.';
  for (const k of ['name', 'needs']) if (b[k] != null && typeof b[k] !== 'string') return 'The entry could not be read.';
  if (String(b.name || '').length > 80) return 'Performance name: at most 80 letters.';
  if (String(b.needs || '').length > 1500) return 'Stage needs: at most 1500 letters.';
  for (const k of ['ppt', 'audio', 'video']) if (!['', 'pending', 'recv', 'ok'].includes(b[k] || '')) return 'Pick Pending, Received or Checked.';
  return '';
}

const cnt = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;
function checkChk(b) {
  if (!cnt(b.a, 20) || !cnt(b.ku, 20) || !cnt(b.ko, 20)) return 'Write how many people came.';
  const n = b.a + b.ku + b.ko;
  if (n < 1 || n > 30) return 'Write how many people came (1 to 30).';
  return '';
}
const RUN_UNIT = u => u === '' || /^g-[a-z0-9]{4,12}$/.test(u) || CHAPTERS.has(u) || (u.startsWith('opt-') && CHAPTERS.has(u.slice(4)));
const RUN_K = new Set(['perf', 'gen', 'host', 'award', 'apprec', 'speech', 'food', 'games', 'break', 'welcome']);
const RUN_HM = /^([01]\d|2[0-3]):[0-5]\d$/;
function checkRunList(b) {
  if (!Array.isArray(b.items) || b.items.length > 100) return 'The flow could not be read (at most 100 lines).';
  if (b.start != null && (typeof b.start !== 'string' || (b.start !== '' && !RUN_HM.test(b.start)))) return 'Write the start time like 08:00.';
  if (b.pub != null && typeof b.pub !== 'boolean') return 'The run sheet could not be read.';
  const seen = new Set();
  for (const x of b.items) {
    if (!x || typeof x !== 'object' || Array.isArray(x)) return 'The run sheet could not be read.';
    if (typeof x.id !== 'string' || !/^[\w-]{1,24}$/.test(x.id) || seen.has(x.id)) return 'The run sheet could not be read.';
    seen.add(x.id);
    if (typeof x.t !== 'string' || x.t.trim().length < 2 || x.t.length > 120) return 'Each line needs its particulars (2 to 120 letters).';
    if (typeof x.at !== 'string' || (x.at !== '' && !RUN_HM.test(x.at))) return 'Write the time like 10:30.';
    if (!Number.isInteger(x.min) || x.min < 1 || x.min > 240) return 'Minutes: 1 to 240.';
    if (!RUN_K.has(x.k)) return 'The run sheet could not be read.';
    if (typeof x.u !== 'string' || !RUN_UNIT(x.u)) return 'Pick a chapter for the performance.';
    if (x.w != null && (typeof x.w !== 'string' || x.w.length > 120)) return 'Who: at most 120 letters.';
    if (x.note != null && (typeof x.note !== 'string' || x.note.length > 200)) return 'A note: at most 200 letters.';
    if (x.ppl != null && (!Array.isArray(x.ppl) || x.ppl.length > 24 || x.ppl.some(r => typeof r !== 'string' || !/^r_[a-z0-9-]{1,60}_[a-z0-9-]{1,60}$/.test(r)))) return 'The run sheet could not be read.';
  }
  return '';
}
function checkBus(b, city) {
  if (typeof b.label !== 'string' || b.label.trim().length < 1 || b.label.length > 30) return 'Write the bus identifier, like BUS 1.';
  if (b.plate != null && (typeof b.plate !== 'string' || b.plate.length > 20)) return 'The bus number is too long.';
  if (b.seats != null && b.seats !== '' && !(Number.isInteger(+b.seats) && +b.seats >= 0 && +b.seats <= 100)) return 'Seats: 0 to 100.';
  if (b.lay != null && !['seat', 'sofa'].includes(b.lay)) return 'Pick Seat or Sofa.';
  if (b.lay === 'sofa' && !(Number.isInteger(+b.sofas) && +b.sofas >= 1 && +b.sofas <= 60)) return 'Number of sofas: 1 to 60.';
  if (b.lay === 'sofa' && !(Number.isInteger(+b.per) && +b.per >= 1 && +b.per <= 6)) return 'People on one sofa: 1 to 6.';
  if (b.who != null && (typeof b.who !== 'string' || b.who.length > 60)) return 'The coordinator name is too long.';
  if (b.phone != null && b.phone !== '' && mobileOf(b.phone).length !== 10) return 'The coordinator mobile needs 10 digits.';
  if (!Array.isArray(b.stops) || b.stops.length > 15) return 'At most 15 boarding points for one bus.';
  const seen = new Set();
  for (const x of b.stops) {
    if (!x || typeof x.id !== 'string' || !/^[a-z0-9]{3,12}$/.test(x.id) || seen.has(x.id)) return 'The boarding points could not be read.';
    seen.add(x.id);
    if (typeof x.name !== 'string' || x.name.trim().length < 2 || x.name.length > 80) return 'Write each boarding point\'s name.';
    if (x.time != null && x.time !== '' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time)) return 'Write each boarding time like 07:30.';
    if (x.addr != null && (typeof x.addr !== 'string' || x.addr.length > 200)) return 'An address is too long.';
    if (x.map != null && x.map !== '' && (typeof x.map !== 'string' || x.map.length > 300 || !/^https:\/\/\S+$/.test(x.map.trim()))) return 'The map link must start with https://';
  }

  if (b.halts != null && (!Array.isArray(b.halts) || b.halts.length > 6)) return 'At most 6 stop points on the way.';
  for (const x of b.halts || []) {
    if (!x || typeof x.id !== 'string' || !/^[a-z0-9]{3,12}$/.test(x.id) || seen.has(x.id)) return 'The stop points could not be read.';
    seen.add(x.id);
    if (typeof x.name !== 'string' || x.name.trim().length < 2 || x.name.length > 80) return 'Write each stop point\'s name.';
    if (x.time != null && x.time !== '' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(x.time)) return 'Write each stop time like 12:15.';
    if (x.min != null && x.min !== '' && !(Number.isInteger(+x.min) && +x.min >= 0 && +x.min <= 120)) return 'Stop minutes: 0 to 120.';
    if (x.addr != null && (typeof x.addr !== 'string' || x.addr.length > 200)) return 'An address is too long.';
    if (x.note != null && (typeof x.note !== 'string' || x.note.length > 100)) return 'A stop note is too long.';
    if (x.map != null && x.map !== '' && (typeof x.map !== 'string' || x.map.length > 300 || !/^https:\/\/\S+$/.test(x.map.trim()))) return 'The map link must start with https://';
  }
  return '';
}

const BX_HEADS = new Set(['hire', 'fuel', 'toll', 'driver', 'water', 'tea', 'med', 'other']);
const chkItems = (a, n) => Array.isArray(a) && a.length <= n && a.every(x => x && typeof x.id === 'string' && /^[a-z0-9]{3,12}$/.test(x.id) && typeof x.t === 'string' && x.t.trim().length >= 2 && x.t.length <= 120) && new Set(a.map(x => x.id)).size === a.length;
function checkBusx(b) {
  if (b.items != null && !chkItems(b.items, 25)) return 'The bus checklist could not be read (at most 25 items, 2 to 120 letters each).';
  if (b.done != null && (!Array.isArray(b.done) || b.done.length > 80 || !b.done.every(x => typeof x === 'string' && /^[a-z0-9]{3,12}$/.test(x)))) return 'The ticks could not be read.';
  if (b.exp != null && (!Array.isArray(b.exp) || b.exp.length > 30)) return 'At most 30 expense lines for one bus.';
  for (const x of b.exp || []) {
    if (!x || typeof x.id !== 'string' || !/^[a-z0-9]{3,12}$/.test(x.id) || !BX_HEADS.has(x.h)) return 'Pick the head of each expense.';
    if (!Number.isInteger(x.amt) || x.amt < 0 || x.amt > 1000000) return 'Each amount: 0 to 10,00,000 rupees.';
    if (x.note != null && (typeof x.note !== 'string' || x.note.length > 100)) return 'An expense note is too long.';
  }
  return '';
}
function checkPgrp(b) {
  if (typeof b.name !== 'string' || b.name.trim().length < 2 || b.name.length > 80) return 'Write the performance name (2 to 80 letters).';
  if (b.slot != null && (typeof b.slot !== 'string' || !/^$|^[\w-]{1,24}$/.test(b.slot))) return 'Pick a line of the event flow.';
  if (b.min != null && b.min !== 0 && !(Number.isInteger(b.min) && b.min >= 1 && b.min <= 30)) return 'Minutes: 1 to 30.';
  if (b.lph != null && b.lph !== '' && mobileOf(b.lph).length !== 10) return 'The lead mobile needs 10 digits.';
  for (const [k, n] of [['lead', 60], ['songs', 400], ['note', 200]]) if (b[k] != null && (typeof b[k] !== 'string' || b[k].length > n)) return 'Something in the group is too long.';
  if (!Array.isArray(b.mem) || b.mem.length > 80 || !b.mem.every(x => typeof x === 'string' && pgKey(x))) return 'The performers could not be read.';
  if (b.reveal != null && typeof b.reveal !== 'boolean') return 'The entry could not be read.';
  return '';
}
function checkRunLive(b) {
  if (typeof b.cur !== 'string' || !/^$|^[\w-]{1,24}$/.test(b.cur)) return 'The run sheet could not be read.';
  if (b.cur && !(Number.isFinite(b.t0) && b.t0 > 0)) return 'The run sheet could not be read.';
  if (!b.done || typeof b.done !== 'object' || Array.isArray(b.done) || Object.keys(b.done).length > 100) return 'The run sheet could not be read.';
  for (const [k, v] of Object.entries(b.done)) if (!/^[\w-]{1,24}$/.test(k) || !Array.isArray(v) || v.length !== 2 || !v.every(Number.isFinite)) return 'The run sheet could not be read.';
  return '';
}

function checkCash(b) {
  if (b.dir !== 'in' && b.dir !== 'out') return 'Cash in or cash out?';
  if (!Number.isInteger(b.amt) || b.amt < 1 || b.amt > 1e9) return 'Write how much, in rupees.';
  if (typeof b.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(b.date) || isNaN(Date.parse(b.date))) return 'Pick the date.';
  if (typeof b.for !== 'string' || b.for.trim().length < 2 || b.for.length > 80) return 'Write for what.';
  for (const [k, n] of [['who', 80], ['mode', 20], ['billno', 40], ['note', 200], ['fid', 160]]) if (b[k] != null && (typeof b[k] !== 'string' || b[k].length > n)) return 'An entry field is too long.';
  if (b.fid && !/^[\w.-]+$/.test(b.fid)) return 'The entry could not be read.';
  return '';
}
async function writeDoc(req, env, me, col, id, method, ctx) {
  const pre = [];
  if (!COLS.has(col) || !/^[\w.-]{1,140}$/.test(id)) return err('invalid_argument', 'Unknown place to save.', 400);
  if (col === 'busst') return err('not_allowed', 'Use the Bus left and Reaching buttons on the Bus page.', 403);
  let body = null, famNote = null;
  if (method === 'PUT') {
    const text = await req.text();
    if (text.length > (['tasks', 'paid', 'kitty', 'run'].includes(col) ? 65536 : MAX_BODY)) return err('quota_exceeded', 'This entry is too long.', 413);
    try { body = JSON.parse(text); } catch { return err('invalid_argument', 'The entry could not be read.', 400); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return err('invalid_argument', 'The entry could not be read.', 400);
  }

  if (me && col === 'regs' && !(me.cols.includes('regs') && (me.all || me.scope.includes(regChapter(id))))) me = null;
  if (!me && col !== 'regs') return err('team_only', 'Team login needed.', 403);
  if (me && !me.cols.includes(col)) return err('not_allowed', 'Your team role cannot change this. Ask ZA or CA.', 403);
  if (me && !me.all && col !== 'jury') {
    const chs = docChapters(col, id);
    if (chs && !chs.every(c => me.scope.includes(c))) return err('not_allowed', 'You can change only your own cities or chapters.', 403);
  }
  if (col === 'jury' && id.startsWith('zadj__')) {
    if (!me.admin) return err('not_allowed', 'Only ZA and CA tick the deadline and the time.', 403);
    if (body) { body.judge = '__adj'; const bad = checkAdj(id, body); if (bad) return err('invalid_argument', bad, 400); }
  } else if (col === 'jury') {
    const mine = slug(me.name) + '__';
    if (!me.admin && !id.startsWith(mine)) return err('not_allowed', 'You can give marks only in your own name.', 403);
    if (body) {
      delete body.adj;
      if (!me.admin) { body.judge = me.name; body.home = me.chapter; }
      const bad = checkJury(body);
      if (bad) return err('invalid_argument', bad, 400);
      if (!me.admin && id !== mine + slug(body.perf)) return err('invalid_argument', 'The marks do not match the performance.', 400);
      if (!me.admin && unitChapters(body.perf).includes(me.chapter)) return err('not_allowed', 'No marks for your own chapter.', 403);
    }
  }

  if (col === 'buses') {
    const city = id.split('-')[0];
    if (!CITY_CH[city] || !/^[A-Za-z]+-[a-z0-9]{4,12}$/.test(id)) return err('invalid_argument', 'Unknown place to save.', 400);
    if (body) { const bad = checkBus(body, city); if (bad) return err('invalid_argument', bad, 400); if (body.lay === 'sofa') body.seats = (+body.sofas) * (+body.per); }
    const keep = new Set(body ? body.stops.map(x => x.id) : []), al = ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'busa'").all()).results || []).map(x => jv(x.val)).filter(a => a.bus === id && !keep.has(a.stop));
    if (al.length) return err('invalid_argument', al.length + (al.length === 1 ? ' family is' : ' families are') + (body ? ' on a boarding point you removed' : ' on this bus') + '. Move them to another bus or point first.', 400);
    if (body && +body.seats > 0) { const n = await busFill(env, id, ''); if (n > +body.seats) return err('invalid_argument', `${n} people are already allotted to this bus. Seats cannot be less than ${n}.`, 400); }
    if (!body) { const x = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'busx' AND id = ?").bind(id).first('val')); if ((x.exp || []).length) return err('invalid_argument', 'This bus has expenses. Remove its expense lines first.', 400); }

    if (body) {
      const old = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'buses' AND id = ?").bind(id).first('val')), nb = { lay: body.lay === 'sofa' ? 'sofa' : 'seat', seats: +body.seats || 0, sofas: +body.sofas || 0, per: +body.per || 2 };
      const typeChg = !!old.label && busLay(old) !== nb.lay, mx = busMax(nb);
      for (const x of ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'busa'").all()).results || [])) {
        const a = jv(x.val); if (a.bus !== id || !Array.isArray(a.sn)) continue;
        const sn = a.sn.map(v => typeChg || v > mx ? 0 : v); if (JSON.stringify(sn) === JSON.stringify(a.sn)) continue;
        pre.push(env.DB.prepare("UPDATE docs SET val = ?, ts = ? WHERE col = 'busa' AND id = ?").bind(JSON.stringify({ ...a, sn }), Date.now(), x.id));
      }
    }
    if (body) body = { city, label: body.label.trim().toUpperCase(), plate: String(body.plate || '').trim().toUpperCase(), seats: +body.seats || 0,
      lay: body.lay === 'sofa' ? 'sofa' : 'seat', ...(body.lay === 'sofa' ? { sofas: +body.sofas, per: +body.per } : {}), who: String(body.who || '').replace(/\s+/g, ' ').trim().toUpperCase(), phone: mobileOf(body.phone),
      stops: body.stops.map(x => ({ id: x.id, name: x.name.trim(), time: x.time || '', addr: String(x.addr || '').trim(), map: String(x.map || '').trim() })),
      halts: (body.halts || []).map(x => ({ id: x.id, name: x.name.trim(), time: x.time || '', min: +x.min || 0, addr: String(x.addr || '').trim(), map: String(x.map || '').trim(), note: String(x.note || '').trim() })), by: me.name, ts: Date.now() };
  }
  if (col === 'buslist' && body) {
    if (id !== 'common') return err('invalid_argument', 'Unknown place to save.', 400);
    if (!chkItems(body.items, 40)) return err('invalid_argument', 'The checklist could not be read (at most 40 items, 2 to 120 letters each).', 400);
    body = { items: body.items.map(x => ({ id: x.id, t: x.t.replace(/\s+/g, ' ').trim() })), by: me.name, ts: Date.now() };
  }
  if (col === 'busx' && body) {
    if (!jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'buses' AND id = ?").bind(id).first('val')).city) return err('invalid_argument', 'Add the bus first.', 400);
    const bad = checkBusx(body); if (bad) return err('invalid_argument', bad, 400);
    const old = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'busx' AND id = ?").bind(id).first('val')), od = old.done || {}, done = {}, now = Date.now();
    for (const k of body.done || []) done[k] = od[k] || { by: me.name, ts: now };
    const exp = (body.exp || []).map(x => ({ id: x.id, h: x.h, amt: x.amt, note: String(x.note || '').replace(/\s+/g, ' ').trim() }));
    const sameExp = JSON.stringify(exp) === JSON.stringify(old.exp || []), fin = !!body.fin;
    body = { items: (body.items || []).map(x => ({ id: x.id, t: x.t.replace(/\s+/g, ' ').trim() })), done, exp, fin, eby: sameExp && fin === !!old.fin ? old.eby || '' : me.name, ets: sameExp && fin === !!old.fin ? old.ets || 0 : now, by: me.name, ts: now };
  }
  if (col === 'busa' && body) {
    const r = await regDoc(env, id), b = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'buses' AND id = ?").bind(String(body.bus || '')).first('val'));
    if (!r || r.going === false || !r.bus) return err('invalid_argument', 'This family does not come by the ⟦ORG⟧ Bus.', 400);
    if (!b.city || b.city !== busCity(r)) return err('invalid_argument', 'Pick a bus of the family\'s city.', 400);
    if (!(b.stops || []).some(x => x.id === body.stop)) return err('invalid_argument', 'Pick a boarding point of this bus.', 400);

    const prev = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'busa' AND id = ?").bind(id).first('val')), P = famPpl(r);
    let sn = null;
    if (Array.isArray(body.sn)) {
      sn = body.sn.map(x => +x || 0);
      const mx = busMax(b), lay = busLay(b);
      if (sn.length !== P.length) return err('invalid_argument', `Pick a ${lay} for each of the ${P.length} people.`, 400);
      const adl = 1 + (r.spouse ? 1 : 0);
      if (sn.some((x, i) => !Number.isInteger(x) || x < -1 || x > mx || (x === -1 && i < adl))) return err('invalid_argument', `${lay === 'sofa' ? 'Sofas' : 'Seats'} on ${b.label} are 1 to ${mx}; only a child can travel on a lap.`, 400);
      const U = await busUsed(env, String(body.bus), id), mine = {}; sn.forEach(x => { if (x) mine[x] = (mine[x] || 0) + 1; });
      for (const [x, c] of Object.entries(mine)) {
        const cap = lay === 'sofa' ? busPer(b) : 1, other = U.get(+x) || 0;
        if (c + other > cap) return err('invalid_argument', lay === 'sofa' ? `Sofa ${x} takes ${cap}; ${other ? other + ' already on it, ' : ''}${c} picked.` : (other ? `Seat ${x} is already taken.` : `Seat ${x} is picked twice.`), 400);
      }
    } else if (prev.bus === String(body.bus) && Array.isArray(prev.sn)) sn = prev.sn;
    if (+b.seats > 0) { const n = await busFill(env, body.bus, id), k = famBusSeats(r, sn); if (n + k > +b.seats) return err('invalid_argument', `${b.label} has ${Math.max(0, +b.seats - n)} of ${b.seats} seats left; this family needs ${k}${lapN(sn) ? ' (' + lapN(sn) + ' on lap)' : ''}. Pick another bus or raise its seats.`, 400); }
    body = { bus: String(body.bus), stop: String(body.stop), ...(sn && sn.some(x => x > 0) ? { sn } : {}), by: me.name, ts: Date.now() };
  }

  let pgRun = null, pgNew = null, pgLinked = '';
  const pgRev = !!(col === 'pgrp' && body && body.reveal === true);
  if (col === 'pgrp') {
    if (!/^g-[a-z0-9]{4,12}$/.test(id)) return err('invalid_argument', 'Unknown place to save.', 400);
    if (body) { const bad = checkPgrp(body); if (bad) return err('invalid_argument', bad, 400); }
    const old = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'pgrp' AND id = ?").bind(id).first('val'));
    const pch = pgCh(id), zone = me.all || me.roles.some(r => ['admin', 'main', 'cultural', 'perfco'].includes(r));
    if (!pch && !zone) return err('not_allowed', 'Only the performance coordinator changes the zone stage groups.', 403);
    if (pch && body) {

      if (!zone) body.slot = old.slot || '';
      const mn = +body.min || 0, other = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'pgrp' AND id = ?").bind(pgIds(pch).find(x => x !== id)).first('val'));
      if (!(mn >= 1 && mn <= PG_ONE)) return err('invalid_argument', 'Minutes: 1 to 14.', 400);
      if (other.name && mn > PG_TWO) return err('invalid_argument', 'With two performances each can be up to 7 minutes (7 + 7).', 400);
      if (other.name && (+other.min || 0) > PG_TWO) return err('invalid_argument', 'Your other performance is ' + other.min + ' minutes. For two performances each can be up to 7: make that one 7 or less first.', 400);
      const R = new Map(((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs' AND json_extract(val, '$.chapter') = ?").bind(pch).all()).results || []).map(x => [x.id, jv(x.val)]));
      for (const k of body.mem) { const p = pgKey(k), r = R.get(p.rid); if (!r || r.going === false || !pgName(r, p)) return err('invalid_argument', 'Pick performers of your own chapter who are coming.', 400); }
    }
    const L = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'run' AND id = 'list'").first('val'));
    const items = Array.isArray(L.items) ? L.items : [];
    if (body) {
      body = { name: body.name.replace(/\s+/g, ' ').trim(), kind: body.kind === 'filler' ? 'filler' : 'perf', slot: String(body.slot || ''), min: body.min || 0,
        lead: String(body.lead || '').replace(/\s+/g, ' ').trim().toUpperCase(), lph: mobileOf(body.lph), songs: String(body.songs || '').trim(), note: String(body.note || '').trim(),
        mem: [...new Set(body.mem)], wa: old.wa || null, t0: old.t0 || '', by: me.name, ts: Date.now() };
      if (pch) {

        const was = new Set(Array.isArray(old.sent) ? old.sent : []);
        pgNew = body.mem.filter(k => !was.has(k));
        Object.assign(body, { ch: pch, reveal: pgRev, sent: body.mem.slice(), hype: old.hype || null, pn: old.pn || 0, pd: Array.isArray(old.pd) ? old.pd : [], kind: 'perf' });
      }
      const rk = pch ? (id.endsWith('2') ? 'opt-' + pch : pch) : '';
      if (rk && !body.slot && (!zone || !old.name)) { const it = items.find(x => x.u === rk); if (it) { body.slot = it.id; body.rs = it.id; pgLinked = pch; } }
      if (old.rs && !body.rs) body.rs = old.rs;
      if (rk) body.rk = rk;
      if (body.slot) {
        const it = items.find(x => x.id === body.slot);
        if (!it) return err('invalid_argument', 'That line is not on the event flow now. Pick another one.', 400);
        if (it.u && it.u !== id && it.u !== rk) return err('invalid_argument', 'That line already has a performance: ' + it.t + '. Pick another one.', 400);
        if (old.slot !== body.slot) body.t0 = it.t;
      } else body.t0 = '';
    }
    let ch = false;
    const next = items.map(x => {
      if (x.u === id && (!body || x.id !== body.slot)) { ch = true; return { ...x, u: old.rs === x.id && old.rk ? old.rk : '', t: (old.slot === x.id && old.t0) || x.t, w: old.lead && x.w === old.lead ? '' : x.w }; }
      if (body && x.id === body.slot) {
        const y = { ...x, u: id, t: body.name.slice(0, 120), min: body.min || x.min, w: body.lead ? body.lead.slice(0, 120) : x.w, note: (body.note || x.note || '').slice(0, 200) };
        if (JSON.stringify(y) !== JSON.stringify(x)) ch = true; return y;
      }
      return x;
    });
    if (ch) { pgRun = { ...L, items: next, by: me.name, ts: Date.now() }; RUNL = { t: 0, v: null }; }
  }

  if (col === 'stage') {
    if (!me.admin) return err('not_allowed', 'Only ZA and CA fill in the performance per chapter.', 403);
    if (!body) return err('not_allowed', 'Clear the fields instead.', 403);
    const bad = checkStage(id, body); if (bad) return err('invalid_argument', bad, 400);
    body = { name: String(body.name || '').trim(), needs: String(body.needs || '').trim(), ppt: body.ppt || 'pending', audio: body.audio || 'pending', video: body.video || 'pending', by: me.name, ts: Date.now() };
  }
  if (col === 'teams' && body) { const bad = checkTeam(id, body); if (bad) return err('invalid_argument', bad, 400); body = { ...body, name: body.name.replace(/\s+/g, ' ').trim().toUpperCase() }; }

  if (col === 'tasks' && body && typeof body.team === 'string') body = { ...body, team: body.team.toUpperCase() };
  if (col === 'teams') {
    const co = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'teams' AND id = ?").bind(id).first('val'));
    if (body) {
      if (me.admin && body.acc != null) body.acc = accOf(body.acc);
      else if (co.acc) body.acc = accOf(co.acc);
      else delete body.acc;
    }
    TACC.t = 0;
  }
  if (col === 'settings' && id === 'photos' && body) {
    const u = String(body.url || '').trim();
    if (u && !/^https:\/\/[^\s<>"'`]{4,300}$/.test(u)) return err('invalid_argument', 'Paste the full photos link, starting with https://', 400);
    body = { url: u, by: me.name, ts: Date.now() };
  }

  if (col === 'chk' || col === 'board') {
    const rv = await env.DB.prepare("SELECT val FROM docs WHERE col = 'regs' AND id = ?").bind(id).first('val');
    let ro = null; try { ro = rv ? JSON.parse(rv) : null; } catch { }
    if (!ro) return err('not_found', 'This family is not in the registrations.', 404);
    if (body) {
      const old = await env.DB.prepare('SELECT val FROM docs WHERE col = ? AND id = ?').bind(col, id).first('val');
      let co = null; try { co = old ? JSON.parse(old) : null; } catch { }
      const now = Date.now(), at = (co && co.at) || now;
      if (col === 'chk' && !co) famNote = ['ci', 'Check-in', ro, now];
      if (col === 'chk') {
        const bad = checkChk(body); if (bad) return err('invalid_argument', bad, 400);
        const food = ro.food === 'mix' ? 'mix' : ro.food === 'fast' ? 'fast' : ro.jain || ro.food === 'jain' ? 'jain' : 'reg';
        body = { a: body.a, ku: body.ku, ko: body.ko, ch: ro.chapter, food, jn: jainN(ro), fn: fastN(ro), by: me.name, at, ts: now };
      } else {
        if (!ro.bus) return err('invalid_argument', 'This family comes by own car, not on the ⟦ORG⟧ Bus.', 400);
        if (!Number.isInteger(body.n) || body.n < 1 || body.n > 30) return err('invalid_argument', 'Write how many got on the bus (1 to 30).', 400);
        body = { n: body.n, ch: ro.chapter, city: String(ro.city || ''), by: me.name, at, ts: now };
      }
    }
  }

  if (col === 'budget' && body && ((body.pdf != null && body.pdf !== '' && !QF_RE.test(String(body.pdf))) || (body.pdfn != null && (typeof body.pdfn !== 'string' || body.pdfn.length > 80)))) return err('invalid_argument', 'The quote file could not be read.', 400);

  if (col === 'run') {
    if (id !== 'list' && id !== 'live') return err('invalid_argument', 'Unknown place to save.', 400);
    if (!body) return err('not_allowed', 'The run sheet stays. Change it instead.', 403);
    if (id === 'list') {
      if (!me.admin) return err('not_allowed', 'Only ZA and CA change the run sheet.', 403);
      const bad = checkRunList(body); if (bad) return err('invalid_argument', bad, 400);
      body = { items: body.items.map(x => ({ id: x.id, t: x.t.trim(), at: x.at, min: x.min, k: x.k, u: x.u, w: String(x.w || '').trim(), note: String(x.note || '').trim(), ...(Array.isArray(x.ppl) && x.ppl.length ? { ppl: [...new Set(x.ppl)] } : {}) })), start: body.start || '', pub: body.pub !== false, by: me.name, ts: Date.now() };
      RUNL = { t: 0, v: null };
    } else {
      const bad = checkRunLive(body); if (bad) return err('invalid_argument', bad, 400);

      const ov = await env.DB.prepare("SELECT val FROM docs WHERE col = 'run' AND id = 'live'").first('val');
      let o = null; try { o = ov ? JSON.parse(ov) : null; } catch { }
      const now = Date.now(), done = { ...body.done };
      if (o && o.cur && o.t0 && o.cur !== body.cur && done[o.cur]) done[o.cur] = [o.t0, now];
      const t0 = !body.cur ? 0 : o && o.cur === body.cur && o.t0 ? o.t0 : now;
      body = { cur: body.cur, t0, done, by: me.name, ts: now };
    }
  }

  if (col === 'cash') {
    if (!me || !me.admin) return err('not_allowed', 'Only ZA and CA write cash in and cash out.', 403);
    if (!body) return err('not_allowed', 'A cash entry stays for the accounts. Remove it instead: it stays in the list as removed.', 403);
    const row = await env.DB.prepare("SELECT val FROM docs WHERE col = 'cash' AND id = ?").bind(id).first('val');
    let co = null; try { co = row ? JSON.parse(row) : null; } catch { }
    if (co && co.void) return err('not_allowed', 'This entry was removed. Write a new entry instead.', 403);
    const bad = checkCash(body); if (bad) return err('invalid_argument', bad, 400);
    const now = Date.now();
    body = { dir: body.dir, amt: body.amt, date: body.date, for: body.for.trim(), who: String(body.who || '').trim(), mode: String(body.mode || ''), bill: body.dir === 'out' && body.bill === true,
      billno: body.dir === 'out' ? String(body.billno || '').trim() : '', note: String(body.note || '').trim(), fid: String(body.fid || ''),
      ent: (co && co.ent) || me.name, at: (co && co.at) || now, ts: now, ...(co ? { ed: me.name } : {}), ...(body.void ? { void: { by: me.name, ts: now } } : {}) };
  }
  if (col === 'vendors' && body && id === 'scopes') {
    const L = body.list;
    if (!Array.isArray(L) || !L.length || L.length > 60 || L.some(x => typeof x !== 'string' || !x.trim() || x.length > 60) || new Set(L.map(x => x.trim().toLowerCase())).size !== L.length) return err('invalid_argument', 'The work scope list is not right: each name once, up to 60 letters.', 400);
    Object.keys(body).forEach(k => { if (k !== 'list') delete body[k]; });
    Object.assign(body, { list: L.map(x => x.replace(/\s+/g, ' ').trim()), ts: Date.now(), up: me.name });
  } else if (col === 'vendors' && body) {
    const bad = checkVendor(id, body); if (bad) return err('invalid_argument', bad, 400);
    const row = await env.DB.prepare("SELECT val FROM docs WHERE col = 'vendors' AND id = ?").bind(id).first('val');
    let co = null; try { co = row ? JSON.parse(row) : null; } catch { }
    Object.assign(body, { by: (co && co.by) || me.name, at: (co && co.at) || Date.now(), ts: Date.now(), up: me.name });
  }

  if (col === 'paid' || col === 'kitty') {
    if (!body) return err('not_allowed', 'Payments stay for the history. Remove one payment instead; it stays as removed.', 403);
    const row = await env.DB.prepare('SELECT val FROM docs WHERE col = ? AND id = ?').bind(col, id).first('val');
    let co = null; try { co = row ? JSON.parse(row) : null; } catch { }
    const old = co && Array.isArray(co.pays) ? co.pays : [], nw = Array.isArray(body.pays) ? body.pays : null;
    if (!nw || nw.length > 400) return err('invalid_argument', 'The payments could not be read.', 400);
    const now = Date.now(), seen = new Set(old.map(p => p && p.ts).filter(Boolean));
    const kept = old.map((p, i) => {
      const n = p && p.ts ? nw.find(x => x && x.ts === p.ts) : nw[i];
      return n && n.void && p && !p.void ? { ...p, void: { by: me.name, ts: now } } : p;
    });
    const add = nw.filter(x => x && typeof x === 'object' && !Array.isArray(x) && x.ts && !seen.has(x.ts) && !x.void).slice(0, 5);
    for (const x of add) if (!(typeof x.amt === 'number' && x.amt > 0 && x.amt <= 1e8) || !dayOK(x.date) || !x.date || !strOK(x.mode, 20) || !strOK(x.note, 200) || !strOK(x.v, 80) || typeof x.ts !== 'number') return err('invalid_argument', 'A payment could not be read: amount, date and mode are needed.', 400);
    body = { pays: kept.concat(add.map(x => ({ amt: x.amt, date: x.date, mode: x.mode || '', note: x.note || '', v: x.v || '', ts: x.ts, by: me.name }))) };
  }

  if ((col === 'budget' || col === 'tasks') && !body) {
    const pr = await env.DB.prepare("SELECT val FROM docs WHERE col = 'paid' AND id = ?").bind(col === 'tasks' ? 'task-' + id : id).first('val');
    let pp = null; try { pp = pr ? JSON.parse(pr) : null; } catch { }
    if (pp && Array.isArray(pp.pays) && pp.pays.length) return err('not_allowed', col === 'tasks' ? 'This task has payments in Finance, so it stays for the payment history.' : 'This quote has payments, so it stays for the payment history.', 403);
  }
  const stmts = [...pre];
  let key = null, newReg = false, lateNew = false, lateChg = null;

  if (col === 'tasks') {
    const row = await env.DB.prepare("SELECT val FROM docs WHERE col = 'tasks' AND id = ?").bind(id).first('val');
    let co = null; try { co = row ? JSON.parse(row) : null; } catch { }
    const plan = id.startsWith('p-'), chk = checkKey(id), boss = me.admin || me.roles.includes('main');
    const by = co && co.by ? co.by : plan ? '⟦EVS⟧ plan' : chk ? 'Team checklist' : me.name;

    if (body && !co && !plan && !chk && !boss) return err('not_allowed', 'Only ZA, CA and the city main coordinator can add a task.', 403);
    const whoIn = w => String(w || '').split(',').map(x => x.trim()).includes(me.name);
    if (!boss && !(chk && me.cols.includes('roles')) && (co || plan || chk) && by !== me.name && !(co && whoIn(co.who))) return err('not_allowed', 'Only the task owner, the person who added it, ZA, CA or the city main coordinator can change this task.', 403);
    if (!body) {
      if (plan || chk) return err('not_allowed', 'Steps of the ⟦EVS⟧ plan and team jobs cannot be deleted. Mark them done instead.', 403);
      if (!boss && by !== me.name) return err('not_allowed', 'Only the person who added it, ZA, CA or the city main coordinator can delete this task.', 403);
    } else {

      const old = co && Array.isArray(co.fu) ? co.fu : [], seen = new Set(old.map(f => f && f.ts));
      const add = (Array.isArray(body.fu) ? body.fu : []).filter(f => f && typeof f === 'object' && !Array.isArray(f) && !seen.has(f.ts)).slice(0, 5).map(f => ({ ...f, by: me.name }));
      Object.assign(body, { by, at: (co && co.at) || Date.now(), ts: Date.now(), fu: old.concat(add) });
      const bad = checkTask(id, body); if (bad) return err('invalid_argument', bad, 400);
      if (plan) stmts.push(env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('plan', ?, ?, ?)").bind(id.slice(2), JSON.stringify({ done: body.st === 'done', ts: Date.now() }), Date.now()));

      if (chk) {
        const rr = await env.DB.prepare("SELECT val FROM docs WHERE col = 'roles' AND id = ?").bind(chk[0]).first('val');
        let ro = {}; try { ro = rr ? JSON.parse(rr) || {} : {}; } catch { }
        const ticks = { ...(ro.ticks && typeof ro.ticks === 'object' ? ro.ticks : {}) };
        if (body.st === 'done') ticks[chk[1]] = true; else delete ticks[chk[1]];
        stmts.push(env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('roles', ?, ?, ?)").bind(chk[0], JSON.stringify({ ...ro, ticks }), Date.now()));
      }
    }
  }
  if (col === 'regs') {
    const deskOK = !!me && me.roles.includes('desklead') && !!body && method !== 'DELETE' && Date.now() <= DESK_END;
    if (!(me && me.admin) && !deskOK && Date.now() > (body && method !== 'DELETE' ? NEWREG_END : REGEND)) return err('closed', 'Registration closed on ⟦D:2026-12-16:d M⟧.', 403);
    if (body) {

      const zoneNames = body.chapter === 'ZONE' && !ZONE_REG.includes(body.name) ? (await teamNames(env)).filter(x => !x[1]).map(x => x[0]) : [];
      const bad = checkReg(id, body, zoneNames); if (bad) return err('invalid_argument', bad, 400);
    }
    const cur = await env.DB.prepare("SELECT k.key AS key, d.id AS id, d.val AS val FROM docs d LEFT JOIN regkeys k ON k.id = d.id WHERE d.col = 'regs' AND d.id = ?").bind(id).first();
    newReg = !cur && !!body;
    if (!me && body && Date.now() > BUS_LOCK && (cur ? busTouch(jv(cur.val), body) : !!body.bus && body.going !== false)) return err('closed', busLockMsg, 403);
    if (Date.now() > REGEND && !(me && me.admin)) {

      if (!newReg && (me || !body || method === 'DELETE')) return err('closed', 'Registration closed on ⟦D:2026-12-16:d M⟧. To change your plan, open your private link and tap "Change our plan".', 403);
      if (newReg && r0Has(body.chapter, body.name)) return err('closed', 'Registration closed on ⟦D:2026-12-16:d M⟧. Please call your chapter convener.', 403);
    }
    if (newReg && Date.now() > REGEND) lateNew = true;
    if (cur && body && !me && Date.now() > REGEND) lateChg = jv(cur.val);
    if (body) { const o0 = cur ? jv(cur.val) : null; body.at0 = (o0 && (+o0.at0 || +o0.ts)) || Date.now(); }
    if (cur && body && body.going !== false) { const o = jv(cur.val); if (o.going !== false && famSig(o) !== famSig(body)) famNote = ['chg', 'Entry changed', body, Date.now() + envMs(env, 'FAM_WAIT', FAM_WAIT)]; }
    if (!me) {
      const given = parseKeys(req.headers.get('x-keys'))[id];
      if (cur) {
        if (!cur.key || !given || !same(cur.key, given)) return err('exists', 'This family is already registered. Tap "Already registered?" to get your private link on WhatsApp.', 409);
        key = cur.key;
      } else if (method === 'DELETE') return json({ ok: true });
    }
    if (body) {
      if (!cur || !cur.key) {
        key = key || newKey();
        stmts.push(env.DB.prepare('INSERT OR REPLACE INTO regkeys (id, key) VALUES (?, ?)').bind(id, key));
      } else key = cur.key;
    } else {
      stmts.push(env.DB.prepare('DELETE FROM regkeys WHERE id = ?').bind(id));
    }
  }
  if (body) stmts.push(env.DB.prepare('INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES (?, ?, ?, ?)').bind(col, id, JSON.stringify(body), Date.now()));
  else stmts.push(env.DB.prepare('DELETE FROM docs WHERE col = ? AND id = ?').bind(col, id));

  if (col === 'regs' && body && body.going !== false) stmts.push(env.DB.prepare("DELETE FROM docs WHERE col = 'rsvp' AND id = ? AND (json_extract(val, '$.a') = 'no' OR IFNULL(json_extract(val, '$.of'), 0) != ?)").bind(id, famSeats(body)));
  if (pgRun) stmts.push(env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, val, ts) VALUES ('run', 'list', ?, ?)").bind(JSON.stringify(pgRun), Date.now()));
  stmts.push(bump(env));
  await env.DB.batch(stmts);
  let pinQ = null;
  if (pgLinked && waMeta(env) && !waSafe(env)) { const q = await pcsQueue(env, pgLinked, 'L' + id).catch(() => null); if (q && q.n && ctx) ctx.waitUntil(evKick(env, new URL(req.url).origin).catch(() => { })); }
  if (pgNew && pgNew.length) { pinQ = await pgPin(env, id, pgNew, new URL(req.url).origin).catch(() => null); if (pinQ && pinQ.n && ctx) ctx.waitUntil(evKick(env, new URL(req.url).origin).catch(() => { })); }

  if (famNote && famNote[0] === 'ci') { if (waMeta(env) && ctx) ctx.waitUntil(welcomeNow(env, id, famNote[2], new URL(req.url).origin).catch(() => { })); }
  else if (famNote && waMeta(env) && ctx && mobileOf(famNote[2].mobile).length === 10)
    ctx.waitUntil(famQueue(env, famNote[0], id, mobileOf(famNote[2].mobile), String(famNote[2].name || ''), famNote[3], famNote[1]).catch(() => { }));
  if (col === 'run' && id === 'live' && ctx && waMeta(env)) { const og = new URL(req.url).origin; ctx.waitUntil(stageAuto(env).then(n => n ? evKick(env, og) : null).catch(() => { })); }
  if (lateNew && body && ctx) ctx.waitUntil(lateBus(env, id, body, new URL(req.url).origin).catch(() => { }));
  if (lateChg && body && ctx) ctx.waitUntil(formChg(env, id, lateChg, body, new URL(req.url).origin).catch(() => { }));
  const wa = !!(newReg && waOn(env) && ctx);
  if (wa) ctx.waitUntil(waRegNow(env).then(go => go ? waThanks(env, 'reg', id, body, new URL(req.url).origin) : null));
  return json(key && body ? { ok: true, key, wa } : pinQ ? { ok: true, pin: pinQ.n || 0 } : { ok: true });
}

const FIND_MAX = 30, FIND_WIN = 60 * 60 * 1000, LINK_MAX = 3;

async function findByMobile(req, env, ctx) {
  let mobile = '';
  try { mobile = mobileOf((await req.json()).mobile); } catch {}
  if (mobile.length !== 10) return err('invalid_argument', 'Mobile number needs 10 digits.', 400);
  const k = 'find:' + ipOf(req);
  if (await overLimit(env, k, FIND_MAX, FIND_WIN)) return err('locked', 'Too many tries. Try again in an hour.', 429);
  await hit(env, k, FIND_WIN);
  if (!waOn(env) || (waMeta(env) && !tplNow(env, 'evt_confirm'))) return json({ ok: false, off: true });
  const mk = 'link:' + mobile;
  if (await overLimit(env, mk, LINK_MAX, FIND_WIN)) return json({ ok: true });
  const { results } = await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs' AND json_extract(val, '$.mobile') = ?").bind(mobile).all();
  if (results.length) {
    await hit(env, mk, FIND_WIN);
    const origin = new URL(req.url).origin;
    const job = (async () => {
      const L = [];
      for (const r of results.slice(0, 6)) { let o = {}; try { o = JSON.parse(r.val); } catch {} L.push({ o, link: await privLink(env, r.id, origin) }); }
      const one = L.length === 1;
      const text = [`*⟦ORG⟧ ⟦EV⟧* 🔒`, '',
        one ? `${L[0].o.name}, here is your private link for your ⟦EV⟧ entry:` : 'Your private links for ⟦EV⟧:',
        ...(one ? [L[0].link] : L.map(x => `${x.o.name} (${x.o.chapter === 'ZONE' ? '⟦LEAD⟧' : x.o.chapter}): ${x.link}`)), '',
        `Tap it to see or change your entry until ⟦D:2026-12-15:d M⟧.`, `It is only for you. Please do not forward it.`, `Did not ask for it? Ignore this message.`, '', TEAM_THANKS].join('\n');

      if (waMeta(env)) { for (const x of L.slice(0, 3)) await waSend(env, 'link', x.o.name, mobile, text, null, origin, metaThanks(x.o, keyOf(x.link))); }
      else await waSend(env, 'link', L[0].o.name, mobile, text);
    })();
    if (ctx) ctx.waitUntil(job); else await job;
  }
  return json({ ok: true });
}

const BOT_W = { bus: 'bus', buses: 'bus', pickup: 'bus', travel: 'bus', map: 'map', maps: 'map', location: 'map', venue: 'map', address: 'map', pass: 'pass', link: 'pass', entry: 'pass', help: 'help', menu: 'help', hi: 'help', hello: 'help' };
const botWord = s => { for (const x of String(s || '').toLowerCase().replace(/[^a-z]+/g, ' ').trim().split(' ')) if (BOT_W[x]) return BOT_W[x]; return 'help'; };
const botKey = async env => env.BOT_KEY ? String(env.BOT_KEY) : (env.TEAM_PIN || env.ADMIN_PIN) ? (await sha('evt-bot:' + (env.ADMIN_PIN || '') + '|' + (env.TEAM_PIN || ''))).slice(0, 32) : '';
const BOT_VENUE = ['📍 *⟦VENUE_U⟧*', '⟦CITY_U⟧, ⟦REGION_U⟧', '📅 *⟦D:2026-12-26:UW, d M Y⟧* · 🕘 *REPORTING 2:30 PM*'];
const BOT_FOOT = ['', 'WRITE *BUS*, *MAP* OR *PASS* ANY TIME.', '', TPL_TAG];
const chUp = o => o.chapter === 'ZONE' ? '⟦LEAD_U⟧' : UP(o.chapter);
async function botText(env, mobile, word, origin) {
  if (word === 'map') return ['*⟦ORG⟧ ⟦EV_U⟧ · VENUE MAP* 🗺️', '', ...BOT_VENUE, '', '🗺️ MAP: ' + MAP_URL, ...BOT_FOOT].join('\n');
  if (word === 'help') return ['*⟦ORG⟧ ⟦EV_U⟧* 🙏', '', 'WRITE ONE WORD:', '🚌 *BUS* · YOUR BUS, PICKUP POINT AND TIME', '📍 *MAP* · THE VENUE MAP', "🎟️ *PASS* · YOUR FAMILY'S PRIVATE LINK", '', TPL_TAG].join('\n');
  const R = mobile.length === 10 ? ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'regs' AND json_extract(val, '$.mobile') = ?").bind(mobile).all()).results || []).map(x => ({ id: x.id, o: jv(x.val) })).filter(x => x.o.name) : [];
  if (!R.length) return ['*⟦ORG⟧ ⟦EV_U⟧*', '', 'WE COULD NOT FIND A FAMILY REGISTRATION FOR THIS WHATSAPP NUMBER.', 'IF YOUR FAMILY REGISTERED WITH ANOTHER NUMBER, PLEASE WRITE FROM THAT NUMBER.',
    Date.now() <= REGEND ? 'TO REGISTER (TILL ⟦D:2026-12-16:Ud M⟧): ' + origin + '/' : 'PLEASE TALK TO YOUR CHAPTER CONVENER.', '', TPL_TAG].join('\n');
  if (word === 'pass') {
    const L = [];
    for (const x of R.slice(0, 3)) L.push({ o: x.o, link: await privLink(env, x.id, origin) });
    const one = L.length === 1;
    return ['*⟦ORG⟧ ⟦EV_U⟧ · YOUR PASS* 🎟️', '', one ? `DEAR *${UP(L[0].o.name)}*, YOUR FAMILY'S PRIVATE LINK:` : 'YOUR PRIVATE LINKS:', ...(one ? [L[0].link] : L.map(x => `*${UP(x.o.name)}* (${chUp(x.o)}): ${x.link}`)),
      '', 'IT HAS YOUR PASS, BUS AND FOOD DETAILS. IT IS ONLY FOR YOU: PLEASE DO NOT FORWARD IT.', ...BOT_FOOT].join('\n');
  }

  const x = R.find(y => y.o.going !== false) || R[0], r = x.o, out = ['*⟦ORG⟧ ⟦EV_U⟧ · YOUR BUS* 🚌', '', `DEAR *${UP(r.name)}*,`];
  if (r.going === false) return [...out, 'YOUR REGISTRATION SAYS YOUR FAMILY IS NOT COMING.', Date.now() <= REGEND ? 'TO CHANGE IT, WRITE *PASS* AND OPEN YOUR LINK (TILL ⟦D:2026-12-16:Ud M⟧).' : 'PLEASE TALK TO YOUR CHAPTER CONVENER.', '', TPL_TAG].join('\n');
  if (!r.bus) return [...out, 'YOUR FAMILY COMES BY *OWN CAR*.', '', ...BOT_VENUE, '🗺️ MAP: ' + MAP_URL, ...BOT_FOOT].join('\n');
  const city = busCity(r), t = await famTravel(env, r, x.id);
  out.push(`🚌 *${UP(city)} BUS${t.bus ? ' · ' + busLab(t) : ''}*`);
  if (t.pickup) { out.push(`📍 PICKUP: *${UP(t.pickup)}*`); if (t.map) out.push('🗺️ ' + t.map); if (t.time) out.push(`🕗 TIME: *${UP(t.time)}*`); }
  else out.push('📍 PICKUP POINT AND TIME: YOUR CITY TEAM WILL SHARE THEM SOON.');
  if (t.who || t.phone) out.push(`👤 BUS COORDINATOR: *${UP(t.who || '')}*${t.phone ? ' · ' + String(t.phone) : ''}`.replace('**', '-'));
  if (env.EV_TEST || istDay() >= EV_DAY) {
    const b = jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'busst' AND id = ?").bind(city).first('val')), today = ms => ms && new Date(+ms + TZH() * 3600e3).toISOString().slice(0, 10) === istDay();
    if (b.near && today(b.near.at)) out.push('', `⏱️ *THE BUS REACHES THE VENUE IN ABOUT ${+b.near.min || 0} MINUTES* (TOLD AT ${hmIST(b.near.at)}).`);
    else if (b.left && today(b.left.at)) out.push('', `✅ *THE BUS LEFT AT ${hmIST(b.left.at)}.*`);
  }
  out.push('', '🕘 *REPORTING 2:30 PM* AT ⟦VENUE_U⟧, ⟦CITY_U⟧.');
  return [...out, ...BOT_FOOT].join('\n');
}
async function botApi(req, env, url) {
  const key = await botKey(env);
  if (!key) return err('unavailable', 'The bot is not set up.', 503);
  let b = {};
  if (req.method === 'POST') {
    const raw = (await req.text()).slice(0, 8192);
    try { b = JSON.parse(raw) || {}; } catch { b = Object.fromEntries(new URLSearchParams(raw)); }
    if (!b || typeof b !== 'object' || Array.isArray(b)) b = {};
  }
  const P = k => { const v = url.searchParams.get(k); return v != null && v !== '' ? v : b[k] != null ? String(b[k]) : ''; };
  const given = P('key') || String(req.headers.get('x-bot-key') || '') || String(req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const ik = 'bot:' + ipOf(req);
  if (!same(given, key)) {
    if (await overLimit(env, ik, 20, LOGIN_WIN)) return err('locked', 'Too many tries.', 429);
    await hit(env, ik, LOGIN_WIN);
    return err('bad_key', 'Wrong bot key.', 401);
  }
  const mobile = mobileOf(['mobile', 'phone', 'number', 'from', 'wa_id', 'waId', 'phone_number', 'destination', 'to'].map(P).find(Boolean));
  const word = botWord(['q', 'word', 'keyword', 'msg', 'message', 'text', 'body'].map(P).find(Boolean));
  const text = await botText(env, mobile, word, url.origin);
  await env.DB.prepare("INSERT INTO meta (k, v) VALUES (?, 1) ON CONFLICT(k) DO UPDATE SET v = v + 1").bind('bot:' + istDay()).run().catch(() => {});
  if (P('fmt') === 'text') return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  return json({ ok: true, word, text, reply: text });
}

async function api(req, env, url, ctx) {
  await init(env);
  if (env.REGQ && ctx && Date.now() - LASTQ > 60e3) { LASTQ = Date.now(); ctx.waitUntil(drainQ(env).catch(e => console.error('regq', String((e && e.message) || e).slice(0, 160)))); }
  if (!seeded) { seeded = true; await fixOnce(env).catch(() => { seeded = false; }); }
  const path = url.pathname.slice(5), M = req.method;
  if (path === 'login' && M === 'POST') return login(req, env);
  if (path === 'vid/plan' && M === 'GET') return vidPlan(req, env);
  if (path === 'vid/chplan' && M === 'GET') return vidChPlan(req, env);
  const vcu = path.match(/^vid\/chup\/([A-Z0-9]{2,16})$/);
  if (vcu && M === 'PUT') return vidChUp(req, env, vcu[1]);
  const vu = path.match(/^vid\/up\/(r_[a-z0-9_-]{1,90})$/);
  if (vu && M === 'PUT') return vidUp(req, env, vu[1]);
  const vg = path.match(/^vid\/([A-Za-z0-9_-]{16})\.mp4$/);
  if (vg && (M === 'GET' || M === 'HEAD')) return vidGet(req, env, vg[1], url);
  if (path === 'setup' && M === 'POST') return setup(req, env);
  if (path.startsWith('kit/')) return kitApi(req, env, url, M, ctx);
  if (path === 'find' && M === 'POST') return findByMobile(req, env, ctx);
  if (path === 'bot' && (M === 'GET' || M === 'POST')) return botApi(req, env, url);

  if (path === 'vote') return err('not_found', 'Audience voting is not used at ⟦EV⟧.', 410);
  if (path === 'kids' && M === 'POST') return kidsSave(req, env);
  if (path === 'fb' && M === 'POST') return fbSave(req, env);
  if (path === 'rsvp' && M === 'POST') return rsvpSave(req, env);
  if (path === 'plan' && M === 'POST') return planSave(req, env, ctx, url.origin);
  if (path === 'lunch' && M === 'POST') return lunchSave(req, env);
  if (path === 'tick' && M === 'POST') {

    if (req.headers.get('x-evt-timer')) await setMeta(env, 'timer_at', Date.now());
    if (env.ASSETS) await teamImport(env, url.origin).catch(e => console.error('team import', e && e.message));
    await mbrDue(env, ctx);
    let x = await waTick(env, url.origin);

    if (req.headers.get('x-evt-timer') && ((await getMeta(env, 'wa_rush')) || 0) > Date.now()) {
      const end = Date.now() + 25e3;
      while (Date.now() < end && x && !['none', 'off', 'hold', 'day limit', 'night', 'taken'].includes(x.idle)) {
        if (x.idle === 'busy') await new Promise(r => setTimeout(r, 1000));
        else if (x.idle === 'wait') { const w = Math.min(+x.next - Date.now(), end - Date.now()); if (w > 0) await new Promise(r => setTimeout(r, w)); }
        x = await waTick(env, url.origin);
      }
    }
    return json(x);
  }
  const im = M === 'GET' && path.match(/^img\/(cd-\d{4}-\d{2}-\d{2}|cn-\d{4}-\d{2}-\d{2}-[a-z0-9-]{1,60}|p[0-9a-f]{16}|w[0-9a-f]{16}t?)\.jpg$/);
  if (im) {

    if (/^w[0-9a-f]{16}$/.test(im[1]) && jv(await env.DB.prepare("SELECT val FROM docs WHERE col = 'wall' AND id = ?").bind(im[1]).first('val')).st === 'hide') return new Response('Not found', { status: 404 });
    const b = await env.DB.prepare('SELECT type, data FROM blobs WHERE k = ?').bind(im[1]).first();
    if (!b) return new Response('Not found', { status: 404 });
    return new Response(new Uint8Array(b.data), { headers: { 'content-type': b.type, 'cache-control': im[1][0] === 'w' ? 'private, max-age=600' : 'public, max-age=3600' } });
  }
  const s = await sessionOf(req, env);
  if (s === 'expired') return err('session_expired', 'Your team login has ended. Log in again.', 401);
  const me = s ? s.me : null;
  if (path === 'qfile' && M === 'POST') { if (!me) return err('session_expired', 'Log in as the team.', 401); return qfPut(req, env, me); }
  { const qm = M === 'GET' && path.match(/^qfile\/([\w]{1,40})$/); if (qm) { if (!me) return err('session_expired', 'Log in as the team.', 401); return qfGet(env, me, qm[1]); } }
  if (path === 'thanks27' && M === 'POST') { if (!me) return err('session_expired', 'Log in as the team.', 401); return tyPost(req, env, me, ctx, url.origin); }
  if (path === 'lunchlist' && M === 'GET') { if (!me) return err('session_expired', 'Log in as the team.', 401); return lunchList(req, env, me); }
  if (path === 'buscoord') { if (!me) return err('session_expired', 'Log in as the team.', 401); return busCoordApi(req, env, me, M); }
  if (path === 'pgrp/hype' && M === 'POST') { if (!me) return err('session_expired', 'Log in as the team.', 401); return pgHype(req, env, me, ctx, url.origin); }
  if (path === 'pgrp/cert' && M === 'POST') { if (!me) return err('session_expired', 'Log in as the team.', 401); return pgCert(req, env, me, ctx, url.origin); }
  if (path === 'pgrp/wa' && M === 'POST') { if (!me) return err('session_expired', 'Log in as the team.', 401); return pgWa(req, env, me, ctx, url.origin); }
  if (path === 'weather' && M === 'GET') return wxGet(env);
  if (path === 'ccert' && M === 'GET') return ccertGet(env, url);
  if (path.startsWith('pq/') && M === 'GET') return passQrGet(env, path);
  if (path === 'buslock' && (M === 'GET' || M === 'POST')) { if (!me) return err('session_expired', 'Log in as the team.', 401); return M === 'GET' ? busLockGet(env, me, url) : busLockPost(req, env, me, ctx, url.origin); }
  if (path === 'slotwa' && M === 'POST') { if (!me) return err('session_expired', 'Log in as the team.', 401); return slotPost(req, env, me, ctx, url.origin); }
  if (path === 'stagecall' && M === 'POST') { if (!me) return err('session_expired', 'Log in as the team.', 401); return stagePost(req, env, me, ctx, url.origin); }
  if (path === 'eval' && (M === 'GET' || M === 'POST')) return evalApi(req, env, url, M, me);
  if (path === 'wall' && M === 'POST') return wallUp(req, env, me);
  if (path === 'wall' && M === 'GET') return wallGet(req, env, me, url);
  if (path === 'photos' && M === 'GET') return photosGet(env, me);
  if (path === 'wall/del' && M === 'POST') return wallDel(req, env, me);
  if (path === 'wall/top' && M === 'POST') return wallTop(req, env);
  if (path === 'wall/set' && M === 'POST') { if (!me) return err('session_expired', 'Log in as the team.', 401); return wallSet(req, env, me); }
  if (path === 'show' && (M === 'GET' || M === 'POST')) { if (!me) return err('session_expired', 'Log in as the team.', 401); return showApi(req, env, me, url, M); }
  if (path === 'help' && (M === 'GET' || M === 'POST')) return helpApi(req, env, me, M);
  if (path === 'busloc' && M === 'POST') return busLoc(req, env, me);
  if (path === 'bus' && M === 'POST') { if (!me) return err('session_expired', 'Log in as the team.', 401); return busStatus(req, env, me, ctx, url.origin); }
  if (path === 'data' && M === 'GET') {
    if (waOn(env) && ctx) ctx.waitUntil(waTick(env, url.origin).catch(() => {}));
    return getData(req, env, me, url);
  }
  if (path === 'logout' && M === 'POST') {
    if (s) await env.DB.prepare('DELETE FROM sessions WHERE th = ?').bind(s.th).run();
    return json({ ok: true });
  }
  if (path === 'mbr/set' && M === 'POST') {
    if (!me || !me.admin) return err('admin_only', 'Only ZA or CA can decide this.', 403);
    const b = (await readJson(req)) || {}, h = String(b.h || ''), n = String(b.n || ''), a = +b.a === 2 ? 2 : b.a ? 1 : 0;
    const ro = await mbrGetRo(env);
    const k = !ro || !CHAPTERS.has(h) ? '' : ['del', 'left'].find(x => ((ro[x] || {})[h] || []).includes(n)) || '';
    if (!k) return err('invalid_argument', 'This name is not on the "Not in ⟦ORG⟧" list any more.', 400);
    if (k === 'left' && !a) return err('invalid_argument', 'Use Remove: it also takes out the registration.', 400);
    const ov = { ...(ro.ov || {}) }, now = Date.now();
    ov[h + '|' + n] = { a, k, by: me.name, at: now };
    const o = { ...ro, ov, ...(k === 'del' ? { v: now } : {}) };
    await env.DB.batch([mbrSetRo(env, o), ...(k === 'del' ? [bump(env)] : [])]);
    return json({ set: !!(env.MBR_ID && env.MBR_PASS), ro: o });
  }
  if (path === 'mbr/drop' && M === 'POST') {
    if (!me || !me.admin) return err('admin_only', 'Only ZA or CA can remove a member.', 403);
    const b = (await readJson(req)) || {}, h = String(b.h || ''), n = String(b.n || '');
    const ro = await mbrGetRo(env);
    if (!ro || !CHAPTERS.has(h) || !(((ro.left || {})[h] || []).includes(n) || ((ro.del || {})[h] || []).includes(n))) return err('invalid_argument', 'This name is not on the "Not in ⟦ORG⟧" list any more.', 400);
    const id = regId(h, n), now = Date.now(), stmts = [
      env.DB.prepare("DELETE FROM docs WHERE col = 'regs' AND id = ?").bind(id),
      env.DB.prepare('DELETE FROM regkeys WHERE id = ?').bind(id),
    ];

    for (const r of ((await env.DB.prepare("SELECT id, val FROM docs WHERE col = 'perfm' AND id IN (?1, ?2)").bind(h, 'opt-' + h).all()).results || [])) {
      let o; try { o = JSON.parse(r.val); } catch { continue; }
      if (Array.isArray(o.names) && o.names.includes(n)) stmts.push(env.DB.prepare("UPDATE docs SET val = ?1, ts = ?2 WHERE col = 'perfm' AND id = ?3").bind(JSON.stringify({ ...o, names: o.names.filter(x => x !== n), ts: now }), now, r.id));
    }
    const left = { ...ro.left }, add = { ...ro.add }, del = { ...ro.del };
    if (left[h]) { left[h] = left[h].filter(x => x !== n); if (!left[h].length) delete left[h]; }
    if ((add[h] || []).includes(n)) { add[h] = add[h].filter(x => x !== n); if (!add[h].length) delete add[h]; }
    const ov = { ...(ro.ov || {}) }; delete ov[h + '|' + n];
    if ((ROSTER0[h] || []).includes(n)) { del[h] = [...new Set([...(del[h] || []), n])].sort(); ov[h + '|' + n] = { a: 0, k: 'del', by: me.name, at: now }; }
    const o = { ...ro, v: now, add, del, left, ov, dropped: [...(ro.dropped || []), { n, h, by: me.name, at: now }].slice(-50) };
    stmts.push(mbrSetRo(env, o), bump(env));
    await env.DB.batch(stmts);
    return json({ set: !!(env.MBR_ID && env.MBR_PASS), ro: o });
  }
  if (path === 'mbr' || path === 'mbr/sync') {
    if (!me || !me.owner) return err('owner_only', 'Only the site owner sees the ⟦ORG⟧ member list.', 403);
    const set = !!(env.MBR_ID && env.MBR_PASS);
    if (path === 'mbr' && M === 'GET') return json({ set, ro: await mbrGetRo(env) });
    if (path === 'mbr/sync' && M === 'POST') {
      if (!set) return err('invalid_argument', 'The ⟦ORG⟧ login is not in Cloudflare yet (MBR_ID and MBR_PASS).', 400);
      await setMeta(env, 'mbr_at', Date.now());
      return json({ set, ro: await mbrSync(env) });
    }
  }
  if (path === 'users' || path.startsWith('users/')) {
    if (!me || !me.owner) return err('owner_only', 'Only the site owner manages the team list.', 403);
    OWNC.t = 0;
    if (path === 'users' && M === 'GET') return listUsers(env);
    const m = path.match(/^users\/(new|u_[\w-]{1,30})$/);
    if (m && M === 'PUT') return saveUser(req, env, me, m[1], ctx);
    if (m && m[1] !== 'new' && M === 'DELETE') return deleteUser(env, me, m[1]);
    const l = path.match(/^users\/(u_[\w-]{1,30})\/link$/);
    if (l && M === 'POST') {
      const u = await env.DB.prepare('SELECT name, mobile, roles FROM users WHERE id = ?').bind(l[1]).first();
      if (!u) return err('not_found', 'This team member was removed.', 404);
      if (!waOn(env)) return err('unavailable', 'WhatsApp is not connected.', 503);
      let roles = []; try { roles = JSON.parse(u.roles) || []; } catch { }
      const r = await waTeamSend(env, { name: u.name, mobile: u.mobile, roles }, new URL(req.url).origin);
      if (!r || !r.ok) return err('unavailable', 'WhatsApp did not take it: ' + ((r && r.info) || 'no answer') + '. Try again later.', 502);
      return json({ ok: true });
    }
    return err('not_found', 'Not found.', 404);
  }
  if (path === 'wa' || path.startsWith('wa/')) return waApi(req, env, me, path, M);
  const m = path.match(/^doc\/([a-z]+)\/(.+)$/);
  if (m && (M === 'PUT' || M === 'DELETE')) return writeDoc(req, env, me, m[1], decodeURIComponent(m[2]), M, ctx);
  return err('not_found', 'Not found.', 404);
}

function downDB() {
  const boom = async () => { throw new Error("D1_ERROR: Your account has exceeded D1's free tier daily row read limit (test)"); };
  const st = { bind: () => st, all: boom, run: boom, first: boom, raw: boom };
  return { prepare: () => st, batch: boom, exec: boom };
}

function meterDB(db, acc) {
  const real = new WeakMap(), add = (r, q) => { const k = (r && r.meta && r.meta.rows_read) || 0; acc.n += k; if (acc.log && k > 50) acc.log.push(k + ' ' + String(q).replace(/\s+/g, ' ').slice(0, 90)); return r; };
  const st = (s, q) => {
    const p = { bind: (...a) => st(s.bind(...a), q), all: async () => add(await s.all(), q), run: async () => add(await s.run(), q), raw: (...a) => s.raw(...a),
      first: async col => { const r = add(await s.all(), q), row = (r.results || [])[0]; return row == null ? null : col == null ? row : row[col]; } };
    real.set(p, s); return p;
  };
  return { prepare: q => st(db.prepare(q), q), batch: async L => { const rs = await db.batch(L.map(x => real.get(x) || x)); rs.forEach(r => add(r, 'batch')); return rs; }, exec: q => db.exec(q) };
}

function privRedirect(url) {
  const m = /^\/k\/(r_[a-z0-9-]{1,60}_[a-z0-9-]{1,60}\.[A-Za-z0-9_-]{8,40})$/.exec(url.pathname);
  return m ? Response.redirect(url.origin + '/?k=' + m[1], 302) : null;
}
let SITE_SEEN = false;
const app = {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    await loadCfg(env);
    if (url.origin.startsWith('https:')) CFG.site = url.origin;

    if (!SITE_SEEN && env.REGQ && ctx && /^https:/.test(url.origin) && !req.headers.get('x-evt-timer')) { SITE_SEEN = true; ctx.waitUntil(env.REGQ.get('site').then(v => v === url.origin ? 0 : env.REGQ.put('site', url.origin)).catch(() => {})); }
    if (url.pathname.startsWith('/api/')) {

      if (url.pathname === '/api/ping/tpl' && req.method === 'GET') return fillResp(json(await tplPing(env, url.searchParams.get('fresh') === '1')));
      if (url.pathname === '/api/ping' && req.method === 'GET') return json({ ok: true, queue: !!env.REGQ, wa: (await aisOn(env)) ? 'aisensy' : waMeta(env) ? 'meta' : waGw(env) ? 'gateway' : 'off', ais: waAis(env), meta: { phone: !!env.WA_PHONE_ID, token: !!env.WA_META_TOKEN, phoneOk: /^\d{10,20}$/.test(String(env.WA_PHONE_ID || '')), tokenOk: /^EA[A-Za-z0-9]{40,}$/.test(String(env.WA_META_TOKEN || '')) } });
      let acc = null;
      if (env.ROWS_METER) { acc = { n: 0, log: [] }; env = { ...env, DB: meterDB(env.DB, acc) }; }
      if (env.D1_DOWN) env = { ...env, DB: downDB() };
      const qreq = env.REGQ && req.method === 'PUT' && url.pathname.startsWith('/api/doc/regs/') ? req.clone() : null;
      try {
        const r = await fillResp(await api(req, env, url, ctx));
        if (!acc) return r;
        const h = new Headers(r.headers); h.set('x-rows-read', String(acc.n)); h.set('x-rows-log', encodeURIComponent(acc.log.join(' | ').slice(0, 3000)));
        return new Response(r.body, { status: r.status, headers: h });
      }
      catch (e) {

        const d = String((e && e.message) || e).replace(/\s+/g, ' ').slice(0, 160);
        console.error('api', url.pathname, d);
        if (qreq && dbDown(e)) {
          try { return await queueReg(qreq, env, decodeURIComponent(url.pathname.slice('/api/doc/regs/'.length))); }
          catch (e2) { console.error('regq', String((e2 && e2.message) || e2).slice(0, 160)); }
        }

        if (/free tier daily|daily row read limit|exceeded D1/i.test(d))
          return json({ error: { code: 'unavailable', message: 'Team pages are closed until 5:30 AM India time (the free plan\'s daily database limit). Member registration still works on the main page.', detail: d } }, 503);
        return json({ error: { code: 'unavailable', message: 'The server had a problem. Try again.', detail: d } }, 503);
      }
    }
    const kr = privRedirect(url);
    if (kr) return kr;
    const mv = url.pathname.match(/^\/m\/([A-Za-z0-9_-]{16})\/?$/);
    if (mv) return fillResp(await vidPage(env, mv[1]));
    const mc = url.pathname.match(/^\/c\/([A-Za-z0-9_-]{16})\/?$/);
    if (mc) return fillResp(await chPage(env, mc[1]));
    if (url.pathname === '/w' || url.pathname === '/w/') return fillResp(wxPage());

    return servePage(req, env, url);
  },
};

app.scheduled = async (event, env, ctx) => {
  const site = String(env.SITE || (env.REGQ && await env.REGQ.get('site')) || '').replace(/\/$/, '');
  if (!site) { console.error('timer: open the site once, or set SITE in wrangler.toml'); return; }

  const tick = () => fetchT(site + '/api/tick', { method: 'POST', headers: { 'x-evt-timer': '1', 'content-type': 'application/json' }, body: '{}' }).catch(e => console.error('timer', e && e.message));
  ctx.waitUntil((async () => { await tick(); await new Promise(r => setTimeout(r, 30e3)); await tick(); })());
};
export default app;
