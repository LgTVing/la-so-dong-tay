// Bộ luận: không dùng từ khẳng định mạnh, câu nào cũng có mã chú giải thật, mức nghiêng cân đối, thiếu dữ kiện vẫn chạy.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReport, buildTiming } from '../src/core/report.js';
import { interpret, luanText } from '../src/luan/index.js';
import { interpretDay } from '../src/luan/ngay.js';
import { STRONG, SAO, BO, HOA_CUNG, CUNG_VAN, NOI, BT, PHU } from '../src/luan/content.js';
import { commander } from '../src/luan/batu.js';
import { buildGraph } from '../src/rag/graph.js';
import { calcBazi } from '../src/core/bazi.js';
import { makeBirth } from '../src/core/report.js';

let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647), int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pad = (n) => String(n).padStart(2, '0');
const person = (y0 = 1940, y1 = 2024) => ({ date: `${int(y0, y1)}-${pad(int(1, 12))}-${pad(int(1, 28))}`, time: `${pad(int(0, 23))}:${pad(int(0, 59))}`, gender: rnd() < 0.5 ? 'male' : 'female' });
const strings = (o, out = []) => { if (typeof o === 'string') out.push(o); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (k !== 'refs') strings(v, out); return out; };
const refsOf = (o, out = new Set()) => { if (o && typeof o === 'object') { if (Array.isArray(o.refs)) o.refs.forEach((r) => out.add(r)); Object.values(o).forEach((v) => refsOf(v, out)); } return out; };

test('kho lời luận đủ ô', () => {
  assert.equal(Object.keys(SAO).length, 14); for (const [n, x] of Object.entries(SAO)) for (const k of ['loi', 'sang', 'mo', 'van_thuan', 'van_kho', 'nen', 'giu', ...Object.keys(CUNG_VAN)]) assert.ok(x[k]?.length > 5, `${n}.${k}`);
  assert.equal(Object.keys(BO).length, 24); assert.equal(Object.keys(HOA_CUNG).length, 48); assert.equal(Object.keys(NOI.menh_than).length, 15); assert.equal(Object.keys(BT.than_van).length, 10);
  for (const s of strings([SAO, BO, HOA_CUNG, CUNG_VAN, NOI, BT, PHU])) assert.doesNotMatch(s, STRONG);
});
test('600 người: không từ mạnh, không chỗ trống, mã chú giải có thật', () => {
  const { nodes, problems } = buildGraph(), ids = new Set(nodes.map((n) => n.id)); assert.deepEqual(problems, { dup: [], missing: [] });
  for (let i = 0; i < 600; i++) {
    const p = person(); if (i % 5 === 0) delete p.time; if (i % 7 === 0) delete p.gender; const L = interpret(buildReport(p, { tuviSchool: i % 2 ? 'vn' : 'thongdung' }), { y: 2026 });
    for (const s of strings(L)) { assert.doesNotMatch(s, STRONG, JSON.stringify(p) + s); assert.doesNotMatch(s, /undefined|NaN|\[object|null|\{hanh\}|\.\.| ,|Nên.*không nên/, JSON.stringify(p) + s); }
    for (const r of refsOf(L)) assert.ok(ids.has(r), 'mã lạ ' + r);
    assert.ok(L.overview.length && L.domains.length >= (p.time ? 7 : 6)); assert.equal(L.palaces.length, p.time ? 12 : 0); assert.equal(L.decades.length > 0, !!p.gender);
  }
});
test('mức nghiêng cân đối, không nhóm người nào bị nói toàn khó', () => {
  const c = [0, 0, 0, 0, 0]; let worst = 0, n = 0; for (let i = 0; i < 400; i++) { const L = interpret(buildReport(person(1950, 2005)), { y: 2026 }); L.years.forEach((y) => c[y.lean.level]++); worst = Math.max(worst, L.years.filter((y) => y.lean.level === 0).length / L.years.length); n += L.years.length; }
  const s = c.map((x) => x / n); [0.1, 0.2, 0.38, 0.2, 0.12].forEach((q, i) => assert.ok(Math.abs(s[i] - q) < 0.06, `mức ${i}: ${s[i].toFixed(2)}`)); assert.ok(worst < 0.8, String(worst));
});
test('cùng ngày sinh ra cùng bài luận, khác ngày sinh ra bài khác', () => { const f = (d) => JSON.stringify(interpret(buildReport({ date: d, time: '08:35', gender: 'female' }), { y: 2026 })); assert.equal(f('1995-11-05'), f('1995-11-05')); assert.notEqual(f('1995-11-05'), f('1995-11-06')); });
test('can cầm lệnh theo số ngày sau tiết', () => { const f = (d) => { const b = makeBirth({ date: d, time: '12:00' }); return commander(calcBazi(b), b.utc); }; assert.equal(f('1995-10-10').can, 7); assert.equal(f('1995-11-05').can, 4); });
test('trẻ em không được luận chuyện tiền bạc, hôn nhân của người lớn', () => { for (let i = 0; i < 80; i++) { const L = interpret(buildReport(person(2015, 2024)), { y: 2026 }); for (const y of L.years.filter((x) => x.age < 17)) { assert.equal(y.giu.length, 0); assert.doesNotMatch(y.nen.join(), /góp vốn|cho vay|ngân sách/); } } });
test('bản rút gọn cho chatbot đủ phần và vừa cỡ', () => { const s = luanText(interpret(buildReport({ date: '1995-11-05', time: '08:35', gender: 'female' }), { y: 2026 })); assert.ok(s.length > 4000 && s.length < 20000, String(s.length)); assert.match(s, /Vận 2027 đến 2036/); });
test('giải nghĩa từng ngày: đủ hai bên, không từ mạnh, mã có thật, mức cân đối', () => {
  const ids = new Set(buildGraph().nodes.map((n) => n.id)), c = [0, 0, 0, 0, 0]; let n = 0;
  for (let i = 0; i < 400; i++) {
    const p = person(1940, 2020); if (i % 5 === 0) delete p.time; if (i % 7 === 0) delete p.gender; if (i % 2) Object.assign(p, { lat: 21.03, lng: 105.85 });
    const rep = buildReport(p, { tuviSchool: i % 3 ? 'vn' : 'thongdung' }), d = { y: int(2021, 2060), m: int(1, 12), d: int(1, 28) }, t = buildTiming(rep, `${d.y}-${pad(d.m)}-${pad(d.d)}`, 1), L = interpretDay(rep, d, t), tag = JSON.stringify([p, d]);
    assert.equal(L.east.cols.length, p.time ? 2 : 1, tag); assert.equal(L.west.cols.length, 2);
    for (const s of strings(L)) { assert.doesNotMatch(s, STRONG, tag + s); assert.doesNotMatch(s, /undefined|NaN|\[object|null|\{hanh\}|\.\.| ,|của vận|chuyện việc|chuyện chuyện/, tag + s); assert.equal(s.trim(), s); }
    for (const r of refsOf(L)) assert.ok(ids.has(r), 'mã lạ ' + r);
    if (d.y - +p.date.slice(0, 4) < 17) { assert.equal(L.east.giu.length, 0); assert.doesNotMatch(L.east.nen.join(), /sổ sách|chi trong ngày/); }
    c[L.east.cols.at(-1).lean.level]++; n++;
  }
  [0.1, 0.2, 0.4, 0.2, 0.1].forEach((q, i) => assert.ok(Math.abs(c[i] / n - q) < 0.08, `mức ${i}: ${(c[i] / n).toFixed(2)}`));
});
test('giải nghĩa ngày: ngày trước khi sinh thì không luận, mỗi bên chỉ dùng mã của mình', () => {
  const rep = buildReport({ date: '1995-11-05', time: '08:30', gender: 'female', lat: 21.03, lng: 105.85 }), f = (y, m, d) => interpretDay(rep, { y, m, d }, buildTiming(rep, `${y}-${pad(m)}-${pad(d)}`, 1)), school = new Map(buildGraph().nodes.map((n) => [n.id, n.school]));
  assert.equal(f(1995, 11, 4), null); const L = f(2026, 12, 27); assert.equal(L.east.title, 'Ất Hợi'); for (const k of ['east', 'west']) for (const r of refsOf(L[k])) assert.ok([k, 'both'].includes(school.get(r)), k + ' ' + r);
  assert.match(L.west.title, /Sư Tử/); assert.match(strings(L.west).join(' '), /Ngày cá nhân số 2/); assert.notDeepEqual(f(2026, 12, 28).east.first, L.east.first);
});
