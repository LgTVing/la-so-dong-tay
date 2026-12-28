// Máy chủ nội bộ: tính lá số, chú giải, chatbot. Không lưu dữ liệu người dùng.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './core/util.js';
import { buildReport, buildTiming, searchDays, tuviBoard, InputError } from './core/report.js';
import { readingOf } from './core/readings.js';
import { interpret } from './luan/index.js';
import { interpretDay } from './luan/ngay.js';
import { compareHours, HOUR_SLOTS } from './luan/so-sanh-gio.js';
import { westEssay } from './luan/tay.js';
import { matchPair, TYPES as KINDS } from './luan/duyen.js';
import { PAIRS } from './core/kieu.js';
import { CARDS, SPREADS } from './core/tarot.js';
import { VIEC } from './luan/ky-mon.js';
import { CHU_DE } from './luan/luc-hao.js';
import { PURPOSES } from './core/trachnhat.js';
import { KnowledgeBase } from './rag/search.js';
import { SYSTEM_VI } from './rag/graph.js';

if (fs.existsSync(ROOT + '.env')) process.loadEnvFile(ROOT + '.env');
const { answer } = await import('./chat/chat.js');
const PORT = +process.env.PORT || 4173, HOST = process.env.HOST || (process.env.RENDER || process.env.PORT ? '0.0.0.0' : '127.0.0.1'), WEB = path.join(ROOT, 'web'), kb = new KnowledgeBase();
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
const optionsOf = (b) => ({ houseSystem: b.houseSystem, tuviSchool: b.tuviSchool === 'thongdung' ? 'thongdung' : 'vn' });
const send = (res, code, body) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
const nowVN = () => { const t = new Date(Date.now() + 7 * 36e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), h: t.getUTCHours(), mi: t.getUTCMinutes() }; };
async function body(req) { let s = ''; for await (const c of req) { s += c; if (s.length > 1e5) throw new InputError('Dữ liệu gửi lên quá lớn'); } try { return s ? JSON.parse(s) : {}; } catch { throw new InputError('Dữ liệu gửi lên không đúng định dạng'); } }

/** Phần cần cho giao diện, bỏ các cấu trúc nội bộ. */
function view(rep) {
  const [bz] = rep.east.systems.map((s) => s.data), [we, nu] = rep.west.systems.map((s) => s.data), slim = (side) => ({ id: side.id, title: side.title, systems: side.systems.map(({ id, title, sections }) => ({ id, title, sections })) });
  return { base: rep.base, cases: rep.cases, missing: rep.missing, east: slim(rep.east), west: slim(rep.west), draw: {
    pillars: bz.pillars, elements: bz.strength.score, tuvi: tuviBoard(rep, nowVN().y),
    wheel: { points: we.points, angles: we.angles, cusps: we.cusps, aspects: we.aspects.map(({ a, b, id, orb }) => ({ a, b, id, orb })) }, grid: nu.grid.count } };
}
const nodeView = (n) => ({ id: n.id, title: n.title, aliases: n.aliases, school: n.school, system: SYSTEM_VI[n.system], what: n.what, reading: n.reading, note: n.note, quote: n.quote, source: n.source, related: kb.neighbors(n.id).slice(0, 14) });

const routes = {
  'POST /api/chart': async (b) => view(buildReport(b.input || {}, optionsOf(b))),
  'POST /api/tuvi': async (b) => tuviBoard(buildReport(b.input || {}, optionsOf(b)), b.year),
  'POST /api/luan': async (b) => { const y = Math.trunc(+b.year); if (b.year != null && !(y >= 1900 && y <= 2100)) throw new InputError('Năm xem từ 1900 đến 2100'); const rep = buildReport(b.input || {}, optionsOf(b)); return interpret(rep, nowVN(), b.year == null ? {} : { from: y, count: 1 }); },
  'POST /api/tuvan': async (b) => { const rep = buildReport(b.input || {}, optionsOf(b)), L = interpret(rep, nowVN()); return { bazi: L.bazi, tuvi: L.tuvi, links: L.links.tuvi, west: westEssay(rep, nowVN()) }; },
  'POST /api/duyen': async (b) => { const type = b.type || 'tinh'; if (!KINDS[type]) throw new InputError('Loại quan hệ không hợp lệ'); return matchPair(buildReport(b.a || {}, optionsOf(b)), buildReport(b.b || {}, optionsOf(b)), { type, name: String(b.name || '').trim().slice(0, 30), today: nowVN() }); },
  'POST /api/reading': async (b) => readingOf(b.kind === 'time' && !b.clock ? { kind: 'time', clock: nowVN() } : b.kind === 'coins' && !b.date ? { ...b, date: nowVN() } : b.kind === 'kymon' ? { ...b, now: (({ y, m, d, h }) => ({ iso: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`, h }))(nowVN()) } : b),
  'POST /api/timing': async (b) => { const rep = buildReport(b.input || {}, optionsOf(b)), t = buildTiming(rep, b.date, b.days), [y, m, d] = b.date.split('-').map(Number); return { ...t, luan: interpretDay(rep, { y, m, d }, t) }; },
  'POST /api/compare-hours': async (b) => compareHours(b.input || {}, b.hours, { tuviSchool: optionsOf(b).tuviSchool, today: nowVN() }),
  'POST /api/days': async (b) => ({ days: searchDays(buildReport(b.input || {}), b.query || {}) }),
  'GET /api/options': async () => ({ purposes: PURPOSES, topics: CHU_DE.map(({ id, name }) => ({ id, name })), kymon: VIEC.map(({ id, name }) => ({ id, name })), kieuPairs: PAIRS, hourSlots: HOUR_SLOTS.map(({ id, label }) => ({ id, label })), tarot: { cards: [...CARDS.keys()], spreads: SPREADS }, today: nowVN(), nodes: kb.nodes.size, edges: +kb.db.prepare('SELECT count(*) n FROM edges').get().n }),
  'POST /api/search': async (b) => { const q = String(b.q || '').slice(0, 300).trim(); if (!q) return { east: [], west: [], both: [] }; const r = await kb.search(q, { k: 10 }), f = (l) => l.map((n) => ({ id: n.id, title: n.title, system: SYSTEM_VI[n.system], what: n.what })); return { east: f(r.east), west: f(r.west), both: f(r.both) }; },
};
async function chat(req, res) {
  const b = await body(req), question = String(b.question || '').trim().slice(0, 2000); if (!question) throw new InputError('Hãy nhập câu hỏi'); if (b.input) buildReport(b.input); if (b.reading) readingOf(b.reading);
  const ac = new AbortController(); res.on('close', () => ac.abort()); res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
  try { for await (const e of answer({ kb, input: b.input || null, question, history: Array.isArray(b.history) ? b.history : [], today: nowVN(), options: optionsOf(b), reading: b.reading || null, useAi: b.useAi !== false, signal: ac.signal })) res.write(`data: ${JSON.stringify(e)}\n\n`); }
  catch (e) { console.error(e); res.write(`data: ${JSON.stringify({ type: 'error', message: 'Có lỗi khi trả lời. Xem cửa sổ chạy server để biết chi tiết.' })}\n\n`); }
  res.end();
}
export const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x'), key = `${req.method} ${url.pathname}`;
    // Chỉ nhận yêu cầu từ chính trang này, tránh trang web khác gọi vào máy chủ nội bộ.
    if (req.method === 'POST' && req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) return send(res, 403, { error: 'Nguồn yêu cầu không hợp lệ' });
    if (key === 'POST /api/chat') return await chat(req, res);
    if (req.method === 'GET' && url.pathname.startsWith('/api/node/')) { const n = kb.nodes.get(decodeURIComponent(url.pathname.slice(10))); return n ? send(res, 200, nodeView(n)) : send(res, 404, { error: 'Không có chú giải này' }); }
    if (routes[key]) return send(res, 200, await routes[key](req.method === 'POST' ? await body(req) : {}));
    if (req.method !== 'GET') return send(res, 404, { error: 'Không có địa chỉ này' });
    const file = path.normalize(path.join(WEB, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname))); if (!file.startsWith(WEB + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return send(res, 404, { error: 'Không tìm thấy trang' });
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(file).pipe(res);
  } catch (e) { const bad = e instanceof InputError || e instanceof URIError; if (!bad) console.error(e); if (!res.headersSent) send(res, bad ? 400 : 500, { error: bad ? e.message : 'Máy chủ gặp lỗi' }); else res.end(); }
});
server.listen(PORT, HOST, () => console.log(`Mở http://localhost:${PORT}  (${kb.nodes.size} chú giải)`));
