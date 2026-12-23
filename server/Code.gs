/**
 * Black Knight: сервер комнат на Google Apps Script.
 *
 * Он хранит список текущих игр и знакомит браузеры игроков друг с другом.
 * Сам бой идёт напрямую между игроками, поэтому здесь нет задержек боя.
 * Данные живут в кэше и сами исчезают, когда игра закончилась.
 */

// Адрес игры на GitHub Pages. Страница сервера ведёт игроков туда.
var SITE = 'https://dev-geniy.github.io/The-Black-Knight/';

var ALIVE = 45;          // сколько секунд комната видна без сигнала от главы рода
var KEEP = 21600;        // сколько секунд живут записи в кэше (6 часов, это предел)
var MAX_ROOMS = 60;      // больше комнат одновременно не принимаем
var MAX_WRONG = 25;      // неверных паролей на комнату за 10 минут

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.a === 'list') return out_({ ok: 1, rooms: list_() });
  if (p.a === 'ping') return out_({ ok: 1, t: Date.now() });
  var t = HtmlService.createTemplateFromFile('index');
  t.rooms = list_();
  t.site = SITE;
  return t.evaluate().setTitle('Black Knight: сервер').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function doPost(e) {
  var q;
  try { q = JSON.parse(e.postData.contents); } catch (err) { return out_({ err: 'bad' }); }
  try {
    switch (q.a) {
      case 'list': return out_({ ok: 1, rooms: list_() });
      case 'host': return out_(host_(q));
      case 'join': return out_(join_(q));
      case 'poll': return out_(poll_(q));
      case 'answer': return out_(answer_(q));
      case 'close': return out_(close_(q));
    }
    return out_({ err: 'bad' });
  } catch (err) {
    return out_({ err: 'busy' });
  }
}

// Глава рода создаёт комнату и потом тем же запросом каждые несколько секунд
// сообщает, что она жива, и забирает новых гостей.
function host_(q) {
  var c = CacheService.getScriptCache(), id = clean_(q.id, 12), r = id ? read_(c, 'r_' + id) : null;
  if (r && r.token !== q.token) return { err: 'token' };
  if (!r) {
    var again = id && /^[a-z0-9]{6}$/.test(id) && String(q.token || '').length === 24;
    if (!again) { id = word_(6); q.token = word_(24); }
    r = { id: id, token: q.token, salt: word_(8), born: Date.now() };
    var full = lock_(function () {
      var ids = prune_(c);
      if (ids.length >= MAX_ROOMS) return true;
      if (ids.indexOf(id) < 0) ids.push(id);
      c.put('ids', JSON.stringify(ids), KEEP);
      return false;
    });
    if (full) return { err: 'crowded' };
  }
  var i = q.info || {};
  r.clan = clean_(i.clan, 24) || 'Безымянный род';
  r.chief = clean_(i.chief, 16) || 'Король';
  r.crest = int_(i.crest, 0, 11);
  r.color = int_(i.color, 0, 7);
  r.map = int_(i.map, 0, 30);
  r.diff = int_(i.diff, 0, 3);
  r.wave = int_(i.wave, 0, 9999);
  r.max = int_(i.max, 2, 4);
  r.players = int_(i.players, 1, 4);
  r.ver = int_(i.ver, 0, 99999);
  if (typeof q.pass === 'string') r.hash = q.pass ? hash_(r.salt + q.pass) : '';
  r.seen = Date.now();
  c.put('r_' + id, JSON.stringify(r), KEEP);
  var joins = read_(c, 'j_' + id) || [];
  if (joins.length) lock_(function () { joins = read_(c, 'j_' + id) || []; c.remove('j_' + id); });
  return { ok: 1, id: id, token: r.token, joins: joins };
}

// Гость стучится: пароль, имя и его сетевое предложение.
function join_(q) {
  var c = CacheService.getScriptCache(), id = clean_(q.id, 12), r = read_(c, 'r_' + id);
  if (!r || Date.now() - r.seen > ALIVE * 1000) return { err: 'gone' };
  if (r.players >= r.max) return { err: 'full' };
  if (r.ver !== int_(q.ver, 0, 99999)) return { err: 'ver' };
  if (r.hash) {
    var w = Number(c.get('w_' + id) || 0);
    if (w >= MAX_WRONG) return { err: 'wait' };
    if (hash_(r.salt + String(q.pass || '')) !== r.hash) { c.put('w_' + id, String(w + 1), 600); return { err: 'pass' }; }
  }
  if (typeof q.offer !== 'string' || q.offer.length > 12000) return { err: 'bad' };
  var jid = word_(10);
  var full = lock_(function () {
    var joins = read_(c, 'j_' + id) || [];
    if (joins.length > 5) return true;
    joins.push({ jid: jid, name: clean_(q.name, 16) || 'Гость', color: int_(q.color, 0, 7), offer: q.offer });
    c.put('j_' + id, JSON.stringify(joins), 60);
    return false;
  });
  return full ? { err: 'busy' } : { ok: 1, jid: jid };
}

function poll_(q) {
  var a = CacheService.getScriptCache().get('a_' + clean_(q.id, 12) + '_' + clean_(q.jid, 12));
  return a ? { ok: 1, answer: a } : { ok: 1 };
}

function answer_(q) {
  var c = CacheService.getScriptCache(), r = read_(c, 'r_' + clean_(q.id, 12));
  if (!r || r.token !== q.token) return { err: 'token' };
  if (typeof q.answer !== 'string' || q.answer.length > 12000) return { err: 'bad' };
  c.put('a_' + r.id + '_' + clean_(q.jid, 12), q.answer, 90);
  return { ok: 1 };
}

function close_(q) {
  var c = CacheService.getScriptCache(), id = clean_(q.id, 12), r = read_(c, 'r_' + id);
  if (!r || r.token !== q.token) return { err: 'token' };
  c.removeAll(['r_' + id, 'j_' + id, 'w_' + id]);
  lock_(function () { prune_(c, true); });
  return { ok: 1 };
}

// То, что видят все: без паролей и ключей.
function list_() {
  var c = CacheService.getScriptCache(), ids = read_(c, 'ids') || [], now = Date.now(), res = [];
  if (!ids.length) return res;
  var all = c.getAll(ids.map(function (i) { return 'r_' + i; }));
  ids.forEach(function (i) {
    var r = all['r_' + i];
    if (!r) return;
    r = JSON.parse(r);
    if (now - r.seen > ALIVE * 1000) return;
    res.push({ id: r.id, clan: r.clan, chief: r.chief, crest: r.crest, color: r.color, map: r.map, diff: r.diff, wave: r.wave, players: r.players, max: r.max, locked: r.hash ? 1 : 0, ver: r.ver, age: Math.round((now - r.born) / 1000) });
  });
  return res.sort(function (a, b) { return (a.players >= a.max) - (b.players >= b.max) || a.age - b.age; });
}

function prune_(c, write) {
  var ids = read_(c, 'ids') || [], now = Date.now();
  if (!ids.length) return ids;
  var all = c.getAll(ids.map(function (i) { return 'r_' + i; }));
  ids = ids.filter(function (i) { var r = all['r_' + i]; return r && now - JSON.parse(r).seen < ALIVE * 4000; });
  if (write) c.put('ids', JSON.stringify(ids), KEEP);
  return ids;
}

function read_(c, k) { var v = c.get(k); return v ? JSON.parse(v) : null; }
function lock_(fn) { var l = LockService.getScriptLock(); l.waitLock(8000); try { return fn(); } finally { l.releaseLock(); } }
function int_(v, a, b) { v = Math.floor(Number(v)); return isFinite(v) ? Math.max(a, Math.min(b, v)) : a; }
function clean_(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f<>&"'`\\]/g, '').trim().slice(0, n); }
function word_(n) { var s = '', a = 'abcdefghijkmnpqrstuvwxyz23456789'; while (s.length < n) { var h = Utilities.getUuid().replace(/-/g, ''); for (var i = 0; i + 1 < h.length && s.length < n; i += 2) s += a.charAt(parseInt(h.substr(i, 2), 16) % a.length); } return s; }
function hash_(t) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t, Utilities.Charset.UTF_8)); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
