// Bói Kiều, Chu Dịch, Tarot: dữ liệu đủ, mỗi kết quả đều có chú giải, từ chối dữ liệu sai.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { D11, PAIRS, openKieu, SCENES } from '../src/core/kieu.js';
import { D10, D12, lucHao, hexFromLines } from '../src/core/kinhdich.js';
import { D13, SPREADS } from '../src/core/tarot.js';
import { readingOf } from '../src/core/readings.js';
import { InputError } from '../src/core/report.js';
import { buildGraph } from '../src/rag/graph.js';
import lj from 'lunar-javascript';
import { TU28, tuOf, tuSays } from '../src/core/trachnhat.js';
import { loadJson } from '../src/core/util.js';
import { weigh, CHU_DE } from '../src/luan/luc-hao.js';
import { VIEC } from '../src/luan/ky-mon.js';
import { STRONG, LUC } from '../src/luan/content.js';

const CA = loadJson('data/18_luc_hao_ca_mau.json');

const ids = new Set(buildGraph().nodes.map((n) => n.id)), date = { y: 2026, m: 12, d: 27 };
const check = (r) => { for (const s of r.sections) for (const i of s.items) { assert.ok(i.how); assert.ok(!/undefined|NaN|null/.test(i.value + i.how), JSON.stringify(i)); for (const x of i.refs) assert.ok(ids.has(x), x); } };
test('Truyện Kiều đủ 3.254 câu, đúng thể lục bát, cảnh phủ kín không chồng', () => {
  assert.equal(D11.lines.length, 3254); assert.equal(PAIRS, 1627); D11.lines.forEach((l, i) => { assert.equal(l, l.normalize('NFC')); assert.equal(l.replace(/[.,;:!?'"“”…-]/g, ' ').trim().split(/\s+/).length, i % 2 ? 8 : 6, `câu ${i + 1}: ${l}`); });
  let next = 1; for (const s of SCENES) { assert.equal(s.from, next); assert.ok(s.from % 2 === 1 && s.to > s.from); next = s.to + 1; } assert.equal(next, 3255);
  for (let p = 0; p < PAIRS; p++) check({ sections: [openKieu(p).section] });
});
test('Chu Dịch đủ 64 quẻ, 384 hào, chữ Cửu hay Lục khớp hình quẻ', () => { assert.equal(D12.hexagrams.length, 64); for (const h of D12.hexagrams) { const q = D10.hexagrams[h.number - 1], b = D10.trigrams[q.lower - 1].lines + D10.trigrams[q.upper - 1].lines; assert.ok(h.text && h.gist); assert.equal(h.lines.length, 6); h.lines.forEach((l, i) => { assert.ok(l.gist); assert.ok(l.text.slice(0, 2).includes(b[i] === '1' ? '九' : '六'), `${q.name_vi} hào ${i + 1}`); }); } });
test('cách chọn lời đọc theo số hào động', () => {
  const f = (t) => lucHao(t, date).reading.items.map((i) => i.label);
  assert.deepEqual(f([7, 7, 7, 7, 7, 7]), ['Thuần Càn, lời quẻ']); assert.deepEqual(f([7, 9, 7, 7, 7, 7]), ['Thuần Càn, hào 2']); assert.deepEqual(f([9, 9, 7, 7, 7, 7]), ['Thuần Càn, hào 2', 'Thuần Càn, hào 1']); assert.equal(f([9, 9, 9, 7, 7, 7]).length, 2);
  assert.deepEqual(f([9, 9, 9, 9, 7, 7]).map((x) => x.split(', ')[1]), ['hào 5', 'hào 6']); assert.deepEqual(f([9, 9, 9, 9, 9, 7]).map((x) => x.split(', ')[1]), ['hào 6']); assert.deepEqual(f([9, 9, 9, 9, 9, 9]), ['Thuần Khôn, lời quẻ']); assert.equal(hexFromLines('111111').name_vi, 'Thuần Càn');
  for (let i = 0; i < 4096; i++) { const t = [0, 1, 2, 3, 4, 5].map((k) => 6 + ((i >> (2 * k)) & 3)); check(readingOf({ kind: 'coins', tosses: t, date })); }
});
test('Tarot đủ 78 lá và có ảnh, mọi cách trải đều đọc được', () => {
  assert.equal(new Set(D13.cards.map((c) => c.id)).size, 78); for (const c of D13.cards) assert.ok(fs.statSync(new URL('../web/' + c.image, import.meta.url)).size > 5000, c.id);
  for (const [k, s] of Object.entries(SPREADS)) check(readingOf({ kind: 'tarot', spread: k, draws: D13.cards.slice(0, s.positions.length).map((c, i) => ({ id: c.id, reversed: i % 2 === 1 })) }));
});
test('từ chối lần gieo sai', () => { for (const s of [null, { kind: 'x' }, { kind: 'kieu', pair: 1627 }, { kind: 'kieu', pair: 1.5 }, { kind: 'coins', tosses: [7, 7], date }, { kind: 'coins', tosses: [1, 7, 7, 7, 7, 7], date }, { kind: 'coins', tosses: [7, 7, 7, 7, 7, 7], date: { y: 2026, m: 2, d: 30 } }, { kind: 'tarot', spread: 'day', draws: [{ id: 'zz' }] }, { kind: 'tarot', spread: 'three', draws: [{ id: 'm01' }, { id: 'm01' }, { id: 'm02' }] }, { kind: 'numbers', a: 0, b: 2 }]) assert.throws(() => readingOf(s), InputError, JSON.stringify(s)); });

const BAD = /undefined|NaN|\[object|\bnull\b|\{\w+\}|\.\.| ,|\. \./, texts = (o, out = []) => { if (typeof o === 'string') out.push(o); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (k !== 'refs') texts(v, out); return out; }, refsIn = (o, out = new Set()) => { if (o && typeof o === 'object') { if (Array.isArray(o.refs)) o.refs.forEach((r) => out.add(r)); Object.values(o).forEach((v) => refsIn(v, out)); } return out; };
test('Nhị Thập Bát Tú: khớp lunar-javascript 2000 đến 2029, lời đủ 28 sao', () => {
  const HAN = '角亢氐房心尾箕斗牛女虚危室壁奎娄胃昴毕觜参井鬼柳星张翼轸'; assert.equal(TU28.length, 28); for (const t of TU28) { assert.equal(Object.values(t.sign).filter((x) => '+-0'.includes(x)).length, 4, t.name); assert.ok(t.tip && ids.has(t.ref)); assert.doesNotMatch(t.tip, STRONG); }
  for (let t = Date.UTC(2000, 0, 1); t < Date.UTC(2030, 0, 1); t += 3 * 864e5) { const D = new Date(t), d = { y: D.getUTCFullYear(), m: D.getUTCMonth() + 1, d: D.getUTCDate() }; assert.equal(HAN[tuOf(d).index], lj.Solar.fromYmd(d.y, d.m, d.d).getLunar().getXiu()); }
  assert.equal(tuSays(TU28[0], 'Cưới hỏi'), 'khen'); assert.equal(tuSays(TU28[8], 'Khai trương'), 'kiêng'); assert.equal(tuSays(TU28[0], 'Học tập'), null);
});
test('Lục Hào: hướng đọc khớp phần lớn ca mẫu trong Bốc Phệ Chính Tông', () => {
  let ok = 0; for (const c of CA.ca) { const r = lucHao(c.tung, date, { day: { can: c.ngay[0], chi: c.ngay[1] }, month: { can: 0, chi: c.thang } }); if (Math.sign(weigh(r, c.than).v) === c.huong) ok++; } assert.equal(CA.ca.length, 90); assert.ok(ok >= 68, `${ok}/90`);
});
test('Lục Hào có luận: đủ chủ đề, không từ mạnh, mã có thật, mức cân đối', () => {
  for (const t of CHU_DE) for (const k of 'tpn') assert.equal(LUC.ket[`${t.group}.${k}`]?.length, 3, t.id + k); const c = [0, 0, 0, 0, 0]; let n = 0;
  for (let i = 0; i < 4096; i++) { const tosses = [0, 1, 2, 3, 4, 5].map((k) => 6 + ((i >> (2 * k)) & 3)), t = CHU_DE[i % CHU_DE.length], r = readingOf({ kind: 'coins', tosses, date: { y: 2026, m: 1 + (i % 12), d: 1 + (i % 28) }, topic: t.id }); for (const s of texts([r.luan, r.sections])) { assert.doesNotMatch(s, STRONG, s); assert.doesNotMatch(s, BAD, s); } for (const x of refsIn([r.luan, r.sections])) assert.ok(ids.has(x), x); check(r); c[r.luan.lean.level]++; n++; }
  for (const x of c) assert.ok(x / n > 0.06 && x / n < 0.4, c.join()); assert.equal(readingOf({ kind: 'coins', tosses: [7, 7, 7, 7, 7, 7], date, topic: 'la' }).luan, null);
});
test('Kỳ Môn: gợi ý giờ và hướng đọc được, không từ mạnh, mã có thật', () => {
  let none = 0; for (let k = 0; k < 160; k++) {
    const d = { y: 2025 + (k % 4), m: 1 + (k % 12), d: 1 + ((k * 7) % 28) }, r = readingOf({ kind: 'kymon', date: d, purpose: VIEC[k % VIEC.length].id, ...(k % 3 ? {} : { chi: k % 12 }) }); check(r); for (const s of texts([r.view, r.sections])) { assert.doesNotMatch(s, STRONG, s); assert.doesNotMatch(s, BAD, s); } for (const x of refsIn([r.view, r.sections])) assert.ok(ids.has(x), x);
    assert.equal(r.view.hours.length, 12); assert.equal(r.view.open.cells.length, 8); if (!r.view.picks.length) { none++; assert.ok(r.view.picksText); } for (const p of r.view.picks) { const h = r.view.hours[p.chi]; assert.ok(!h.off && !h.night && h.best.fit); }
  } assert.ok(none < 60, String(none)); const now = readingOf({ kind: 'kymon', date, purpose: 'gap_go', now: { iso: '2026-12-27', h: 23 } }); assert.equal(now.view.picks.length, 0); assert.match(now.view.picksText, /đã qua/);
  for (const s of [{ kind: 'kymon', date, purpose: 'x' }, { kind: 'kymon', date, purpose: 'gap_go', chi: 12 }]) assert.throws(() => readingOf(s), InputError);
});
