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
