// ============================================================================================
// setup.js — the first-run setup wizard (page /setup, API /api/kit/...).
//
// Order of the wizard: 1 owner login · 2 event · 3 chapters · 4 member list · 5 outside members and
// leaders · 6 designations and logins · 7 special rights · 8 look · 9 WhatsApp · 10 finish.
// Only the site owner (the first team login) can change anything here. Member mobile numbers are
// kept on the server only (table mobiles); the page never gets them back.
// ============================================================================================

// default designations; slot = where the name shows in the leaders' data of the app, role = suggested app login
const DESIG_DEF = [
  { t: 'ZA', slot: 'za', role: 'admin' }, { t: 'Past ZA', slot: 'pastza', role: '' }, { t: 'CA', slot: 'ca', role: 'admin' },
  { t: 'Past CA', slot: 'pastca', role: '' }, { t: 'LT President', slot: '', role: 'leader' }, { t: 'President', slot: 'president', role: 'leader' },
  { t: 'Vice President', slot: 'vp', role: 'leader' }, { t: 'Secretary', slot: 'secretary', role: 'leader' }, { t: 'LVH', slot: 'lvh', role: 'leader' },
  { t: 'CC', slot: 'convener', role: 'convener' }, { t: 'Convener', slot: 'convener', role: 'convener' }, { t: 'Coordinator', slot: '', role: 'team' },
  { t: 'Volunteer', slot: '', role: '' },
];
const KIT_KEYS = ['event', 'short', 'org', 'orgFull', 'zone', 'lead', 'tag', 'venue', 'city', 'region', 'eventL', 'shortL', 'venueL', 'cityL', 'regionL', 'mapUrl',
  'date', 'report', 'tz', 'tzName', 'tzId', 'cc', 'theme', 'groups', 'special', 'drawSkip', 'signs', 'lat', 'lon', 'lunch', 'live', 'mapNote', 'wa', 'desig'];

async function kitApi(req, env, url, M, ctx) {
  await loadCfg(env, true);
  const p = url.pathname.slice('/api/kit/'.length);
  const s = await sessionOf(req, env);
  const me = s && s !== 'expired' ? s.me : null;
  const users = await env.DB.prepare('SELECT COUNT(*) AS n FROM users').first('n');
  if (p === 'state' && M === 'GET') return kitState(env, me, users);
  if (p === 'template.csv' && M === 'GET') return new Response('Chapter,Member name,Mobile,Designation\nALPHA,RAVI KUMAR,9800000001,President\nALPHA,NEHA SHAH,9800000002,\nBETA,AMIT JOSHI,9800000003,Secretary\n',
    { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="members-template.csv"' } });
  if (!me) return err('session_expired', users ? 'Log in as the site owner first.' : 'Make the owner login first (step 1).', 401);
  if (!me.owner) return err('owner_only', 'Only the site owner can change the setup.', 403);
  if (p === 'event' && M === 'PUT') return kitEvent(req, env);
  if (p === 'roster' && M === 'PUT') return kitRoster(req, env);
  if (p === 'members' && M === 'GET') return json({ roster: KIT.roster || {} });
  if (p === 'people' && M === 'GET') return json(await kitPeopleOut(env));
  if (p === 'people' && M === 'PUT') return kitPeople(req, env);
  if (p === 'logins' && M === 'POST') return kitLogins(req, env, me);
  if (p === 'logins' && M === 'GET') return json({ users: ((await env.DB.prepare('SELECT id, name, chapter, roles FROM users ORDER BY name').all()).results || []).map(u => ({ id: u.id, name: u.name, chapter: u.chapter, roles: jv(u.roles) })) });
  const b = p.match(/^brand\/([a-z0-9-]{2,30}\.(png|jpg))$/);
  if (b && BRAND[b[1]] && M === 'PUT') return kitBrandPut(req, env, b[1]);
  if (b && BRAND[b[1]] && M === 'DELETE') { await env.DB.prepare('DELETE FROM blobs WHERE k = ?').bind('brand:' + b[1]).run(); await cfgSave(env, {}); return json({ ok: true }); }
  if (p === 'finish' && M === 'POST') { const c = await cfgSave(env, { ready: true }); return json({ ok: true, ready: c.ready }); }
  if (p === 'reopen' && M === 'POST') { const c = await cfgSave(env, { ready: false }); return json({ ok: true, ready: c.ready }); }
  return err('not_found', 'Unknown setup request.', 404);
}

async function kitState(env, me, users) {
  const own = !!(me && me.owner), first = !users;
  const out = {
    ready: CFG.ready, users, owner: own, first, me: me ? { name: me.name, owner: own } : null,
    themes: Object.entries(THEMES).map(([k, v]) => ({ id: k, name: v.name, p: v.p, a: v.a })),
    roles: Object.keys(ROLES).map(k => ({ id: k, name: ROLE_L[k] || k })),
    brand: Object.entries(BRAND).map(([k, v]) => ({ id: k, about: v })),
  };
  // what is connected in Cloudflare: only names, never values; shown before the first login and to the owner
  if (own || first) out.env = {
    db: !!env.DB, pin: !!env.TEAM_PIN, kv: !!env.REGQ, r2: !!env.VIDS,
    meta: !!(env.WA_META_TOKEN && env.WA_PHONE_ID), aisensy: !!env.AISENSY_KEY, onbbits: !!env.ONBBITS_TOKEN,
    leadPin: !!env.LEADER_PIN,
  };
  if (own) {
    const up = new Set(((await env.DB.prepare("SELECT k FROM blobs WHERE k LIKE 'brand:%'").all()).results || []).map(r => r.k.slice(6)));
    out.cfg = { ...CFG, desig: CFG.desig || DESIG_DEF };
    out.brandUp = [...up];
    out.counts = {
      groups: CFG.groups.length, members: Object.values(KIT.roster || {}).reduce((a, l) => a + l.length, 0),
      mobiles: await env.DB.prepare('SELECT COUNT(*) AS n FROM mobiles').first('n'), people: KIT.people.length,
      logins: users, regs: await env.DB.prepare("SELECT COUNT(*) AS n FROM docs WHERE col = 'regs'").first('n'),
    };
  } else {
    const { owner, special, drawSkip, ...pub } = CFG; out.cfg = pub;
  }
  return json(out);
}

async function kitEvent(req, env) {
  const b = await readJson(req, 65536);
  if (!b || typeof b !== 'object') return err('invalid_argument', 'The settings could not be read.', 400);
  const patch = {};
  for (const k of KIT_KEYS) if (k in b) patch[k] = b[k];
  if (patch.desig) patch.desig = (Array.isArray(patch.desig) ? patch.desig : []).map(d => ({ t: cleanTxt(d.t, 40), slot: ['', 'za', 'pastza', 'ca', 'pastca', 'president', 'vp', 'secretary', 'lvh', 'convener'].includes(d.slot) ? d.slot : '', role: ROLES[d.role] ? d.role : '' })).filter(d => d.t).slice(0, 40);
  const c = await cfgSave(env, patch);
  await rebuildLeaders(env);
  return json({ ok: true, cfg: c });
}

// the member list: chapter, name, mobile (and an optional designation). Replaces the list; registrations stay.
async function kitRoster(req, env) {
  const b = await readJson(req, 1500000);
  const rows = b && Array.isArray(b.rows) ? b.rows : null;
  if (!rows) return err('invalid_argument', 'No rows were sent.', 400);
  const G = new Set(CFG.groups.map(g => g.id)), roster = {}, bad = [], mob = [], des = [];
  rows.slice(0, 5000).forEach((r, i) => {
    const ch = String(r.ch || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), name = cleanName(cleanTxt(r.name, 80)), m = mobileOf(r.mobile);
    if (!G.has(ch)) return bad.push({ row: i + 1, why: 'chapter "' + (r.ch || '') + '" is not in step 3' });
    if (name.length < 3) return bad.push({ row: i + 1, why: 'name is missing' });
    (roster[ch] = roster[ch] || []).push(name);
    if (m.length === 10) mob.push([regId(ch, name), ch, name, m]);
    if (r.title) des.push({ ch, name, title: cleanTxt(r.title, 40) });
  });
  for (const k of Object.keys(roster)) roster[k] = [...new Set(roster[k])].sort();
  if (!Object.keys(roster).length) return err('invalid_argument', 'No usable row: check the chapter codes and names.', 400);
  const now = Date.now(), stmts = [env.DB.prepare('DELETE FROM mobiles')];
  for (const [id, ch, name, m] of mob) stmts.push(env.DB.prepare('INSERT OR REPLACE INTO mobiles (id, chapter, name, mobile, ts) VALUES (?, ?, ?, ?, ?)').bind(id, ch, name, m, now));
  for (let i = 0; i < stmts.length; i += 90) await env.DB.batch(stmts.slice(i, i + 90));
  await kitPut(env, 'roster', roster);
  // designations from the file go into the people list (the wizard's step 6 can change them)
  if (des.length) {
    const P = KIT.people.filter(x => !(x.ch && des.some(d => d.ch === x.ch && d.name === x.name)));
    des.forEach(d => P.push(personOf({ name: d.name, ch: d.ch, title: d.title, roles: suggestRoles(d.title) })));
    await kitPut(env, 'people', P);
  }
  await cfgSave(env, {});
  await rebuildLeaders(env);
  return json({ ok: true, chapters: Object.keys(roster).length, members: Object.values(roster).reduce((a, l) => a + l.length, 0), mobiles: mob.length, designations: des.length, bad: bad.slice(0, 50), badCount: bad.length });
}

const desigList = () => (Array.isArray(CFG.desig) && CFG.desig.length ? CFG.desig : DESIG_DEF);
const suggestRoles = t => { const d = desigList().find(x => x.t.toUpperCase() === String(t || '').toUpperCase()); return d && d.role ? [d.role] : []; };
function personOf(x) {
  const d = desigList().find(k => k.t.toUpperCase() === String(x.title || '').toUpperCase());
  const ch = String(x.ch || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return {
    id: x.id && /^p_[\w-]{4,30}$/.test(x.id) ? x.id : 'p_' + newKey(8), name: cleanName(cleanTxt(x.name, 80)), ch: CHAPTERS.has(ch) ? ch : '',
    city: cleanTxt(x.city, 40), from: cleanTxt(x.from, 60), title: d ? d.t : cleanTxt(x.title, 40), slot: d ? d.slot : '',
    zone: x.zone === undefined ? !CHAPTERS.has(ch) : !!x.zone, mobile: mobileOf(x.mobile),
    roles: (Array.isArray(x.roles) ? x.roles : []).filter(r => ROLES[r]).slice(0, 8), scope: x.scope === 'all' ? 'all' : 'own',
  };
}
async function kitPeopleOut(env) {
  return { people: KIT.people.map(({ mobile, ...x }) => ({ ...x, hasMobile: !!mobile, m4: mobile ? mobile.slice(-4) : '' })), desig: desigList() };
}
async function kitPeople(req, env) {
  const b = await readJson(req, 400000);
  if (!b || !Array.isArray(b.people)) return err('invalid_argument', 'No people were sent.', 400);
  const old = new Map(KIT.people.map(x => [x.id, x])), out = [];
  for (const x of b.people.slice(0, 1000)) {
    const p = personOf(x);
    if (p.name.length < 3) continue;
    // a member's mobile number comes from the member list; an outside person's from this form (or as before)
    if (!p.mobile && p.ch) p.mobile = mobileOf(await env.DB.prepare('SELECT mobile FROM mobiles WHERE id = ?').bind(regId(p.ch, p.name)).first('mobile'));
    if (!p.mobile && old.has(p.id)) p.mobile = old.get(p.id).mobile || '';
    out.push(p);
  }
  await kitPut(env, 'people', out);
  await cfgSave(env, {});
  await rebuildLeaders(env);
  return json({ ok: true, people: out.length, noMobile: out.filter(x => !x.mobile).map(x => x.name).slice(0, 50) });
}
// the leaders' data the app shows (Team behind the event, chapter sheet, certificates) is made from the people list
async function rebuildLeaders(env) {
  await loadCfg(env, true);
  const P = KIT.people, one = s => (P.find(x => x.slot === s) || {}).name || '', many = s => P.filter(x => x.slot === s).map(x => x.name);
  const L = { top: { ZA: one('za'), past_ZA: one('pastza'), past_CA: many('pastca'), areas: [] }, chapters: {}, coffee_tables: {} };
  for (const [city, chs] of cityList()) {
    const ca = P.find(x => x.slot === 'ca' && (x.city === city || (x.ch && chs.includes(x.ch))));
    L.top.areas.push({ area: city, CA: ca ? ca.name : '', CA_home: ca ? (ca.city || city) : '', city_main: '', chapters: chs });
  }
  for (const g of CFG.groups) {
    const of = s => P.filter(x => x.ch === g.id && x.slot === s).map(x => x.name);
    L.chapters[g.id] = { conveners: of('convener'), president: of('president')[0] || '', vp: of('vp')[0] || '', secretary: of('secretary')[0] || '', lvh: of('lvh')[0] || '' };
  }
  await kitPut(env, 'leaders', L);
  await cfgSave(env, {});
}
// logins for the people who have app roles (new ones are added, existing ones get the roles of this list)
async function kitLogins(req, env, me) {
  await loadCfg(env, true);
  const made = [], upd = [], skip = [], now = Date.now(), stmts = [];
  for (const p of KIT.people) {
    if (!p.roles.length) continue;
    if (!p.mobile) { skip.push(p.name + ' (no mobile number)'); continue; }
    const roles = p.roles, scope = roles.includes('admin') || p.scope === 'all' || !p.ch ? '*' : [p.ch];
    const bad = checkUser({ name: p.name, mobile: p.mobile, chapter: p.ch, roles, scope });
    if (bad) { skip.push(p.name + ' (' + bad + ')'); continue; }
    const cur = await env.DB.prepare('SELECT id, roles FROM users WHERE mobile = ?').bind(p.mobile).first();
    if (cur) {
      if (cur.id === me.id && !roles.includes('admin')) { skip.push(p.name + ' (your own login keeps admin)'); continue; }
      stmts.push(env.DB.prepare('UPDATE users SET name = ?, chapter = ?, roles = ?, scope = ?, ts = ?, byname = ? WHERE id = ?').bind(p.name, p.ch, JSON.stringify(roles), JSON.stringify(scope), now, me.name, cur.id));
      upd.push(p.name);
    } else {
      stmts.push(env.DB.prepare('INSERT INTO users (id, mobile, name, chapter, roles, scope, ts, byname) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind('u_' + newKey(9), p.mobile, p.name, p.ch, JSON.stringify(roles), JSON.stringify(scope), now, me.name));
      made.push(p.name);
    }
  }
  if (stmts.length) { stmts.push(bump(env)); for (let i = 0; i < stmts.length; i += 90) await env.DB.batch(stmts.slice(i, i + 90)); }
  OWNC.t = 0;
  return json({ ok: true, made, updated: upd, skipped: skip });
}
async function kitBrandPut(req, env, name) {
  const ct = (req.headers.get('content-type') || '').split(';')[0];
  if (!/^image\/(png|jpeg)$/.test(ct)) return err('invalid_argument', 'Send a PNG or JPG picture.', 400);
  const buf = new Uint8Array(await req.arrayBuffer());
  if (buf.length < 100 || buf.length > 1800000) return err('invalid_argument', 'The picture must be smaller than 1.8 MB.', 400);
  await env.DB.prepare('INSERT OR REPLACE INTO blobs (k, type, data, ts) VALUES (?, ?, ?, ?)').bind('brand:' + name, ct, buf, Date.now()).run();
  await cfgSave(env, {});
  return json({ ok: true });
}
