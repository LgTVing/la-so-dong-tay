// Bộ luận: không dùng từ khẳng định mạnh, câu nào cũng có mã chú giải thật, mức nghiêng cân đối, thiếu dữ kiện vẫn chạy.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReport, buildTiming } from '../src/core/report.js';
import { interpret, luanText, measure } from '../src/luan/index.js';
import { interpretDay } from '../src/luan/ngay.js';
import { strengthLevel, tuviEssay } from '../src/luan/tuvan.js';
import { matchPair, pairEast, pairWest } from '../src/luan/duyen.js';
import { westEssay } from '../src/luan/tay.js';
import { D07, D16, D17 } from '../src/core/util.js';
import { calcTuVi, matchRawPatterns } from '../src/core/tuvi.js';
import { STRONG, LIEN_CUNG, CACH, MUA, SAO_MENH, VAN_CUNG, TV, TAY, DUYEN, SAO, BO, HOA_CUNG, CUNG_VAN, NOI, BT, PHU, BO_PHU } from '../src/luan/content.js';
import { analyzeTuVi, readPalace, yearTuVi, rankPalaces, starNote, cachPara, mainsOf, isHeavy, thaiTueGroupOf, auxPairsOf } from '../src/luan/tuvi.js';
import { commander, analyzeBazi, evaluateStructure, baziLinks } from '../src/luan/batu.js';
import { buildGraph } from '../src/rag/graph.js';
import { calcBazi } from '../src/core/bazi.js';
import { makeBirth, InputError } from '../src/core/report.js';
import { compareHours, HOUR_SLOTS } from '../src/luan/so-sanh-gio.js';

let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647), int = (a, b) => a + Math.floor(rnd() * (b - a + 1)), pad = (n) => String(n).padStart(2, '0');
const person = (y0 = 1940, y1 = 2024) => ({ date: `${int(y0, y1)}-${pad(int(1, 12))}-${pad(int(1, 28))}`, time: `${pad(int(0, 23))}:${pad(int(0, 59))}`, gender: rnd() < 0.5 ? 'male' : 'female' });
const strings = (o, out = []) => { if (typeof o === 'string') out.push(o); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (k !== 'refs') strings(v, out); return out; };
const refsOf = (o, out = new Set()) => { if (o && typeof o === 'object') { if (Array.isArray(o.refs)) o.refs.forEach((r) => out.add(r)); Object.values(o).forEach((v) => refsOf(v, out)); } return out; };

test('kho lời luận đủ ô', () => {
  assert.equal(Object.keys(SAO).length, 14); for (const [n, x] of Object.entries(SAO)) for (const k of ['loi', 'sang', 'mo', 'van_thuan', 'van_kho', 'nen', 'giu', ...Object.keys(CUNG_VAN)]) assert.ok(x[k]?.length > 5, `${n}.${k}`);
  assert.equal(Object.keys(BO).length, 24); assert.equal(Object.keys(HOA_CUNG).length, 48); assert.equal(Object.keys(NOI.menh_than).length, 15); assert.equal(Object.keys(BT.than_van).length, 10);
  for (const s of strings([SAO, BO, HOA_CUNG, CUNG_VAN, NOI, BT, PHU, BO_PHU])) assert.doesNotMatch(s, STRONG);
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

const NOW = { y: 2026, m: 12, d: 27 }, BAD = /undefined|NaN|\[object|\bnull\b|\{\w+\}|\.\.| ,|\. \.|của người kia kia/, paraTexts = (o, out = []) => { if (o && typeof o === 'object') { if (typeof o.text === 'string' && o.why) out.push(o.text); Object.values(o).forEach((v) => paraTexts(v, out)); } return out; };
test('kho lời tư vấn đủ ô cho mọi dạng', () => {
  for (const [id, c] of Object.entries(TV.cung)) for (const k of ['thuan', 'song', 'lang', 'nang']) assert.equal(c[k].length, 2, `${id}.${k}`); assert.equal(Object.keys(TV.cung).length, 12); for (const c of Object.values(TV.cung)) for (const k of ['hanh', 'vung', 'nghi', 'cho', 'can', 'hoi']) assert.ok(c[k]?.[0], k);
  assert.equal(Object.keys(TV.lv).length, 7); for (const [id, d] of Object.entries(TV.lv)) { for (const b of [0, 1, 2]) for (const t of [0, 1, 2]) assert.ok(d[`b${b}t${t}`]?.[0], `${id} b${b}t${t}`); for (const g of ['ty', 'thuc', 'tai', 'quan', 'an']) assert.ok(d['n_' + g]); for (const x of ['s0', 's1', 's2']) assert.equal(d[x].length, 3, id + x); }
  assert.equal(Object.keys(TV.chung.truc).length, 24); assert.equal(Object.keys(TV.bt.can_tru).length, 30); assert.equal(Object.keys(TV.bt.dong_chay).length, 15); assert.equal(Object.keys(DUYEN.dang).length, 12); assert.equal(Object.keys(DUYEN.tay).length, 27); assert.equal(Object.keys(DUYEN.dang_tay).length, 12); assert.equal(Object.keys(TAY.mat_troi).length, 12);
  for (const s of strings([TV, TAY, DUYEN])) assert.doesNotMatch(s, STRONG);
});
test('lời tư vấn: không từ mạnh, ít lặp trong một bài, hai người khác nhau ra bài khác nhau', () => {
  const ids = new Set(buildGraph().nodes.map((n) => n.id)), sets = []; let dup = 0, words = 0;
  for (let i = 0; i < 250; i++) {
    const p = person(1945, 2006); if (i % 6 === 0) delete p.time; if (i % 9 === 0) delete p.gender; if (i % 2) Object.assign(p, { lat: 21.03, lng: 105.85, name: 'Trần Văn An' }); const rep = buildReport(p, {}), L = interpret(rep, NOW), W = westEssay(rep, NOW), tag = JSON.stringify(p);
    for (const s of strings([L.letter, L.tuvi, L.bazi, W, L.domains, L.years, L.decades])) { assert.doesNotMatch(s, STRONG, tag + s); assert.doesNotMatch(s, BAD, tag + s); } for (const r of refsOf([L.letter, L.tuvi, L.bazi, W])) assert.ok(ids.has(r), 'mã lạ ' + r);
    assert.ok(L.letter.length >= 4, tag); for (const k of ['bt_tru', 'bt_hanh', 'bt_goc', 'bt_quanhe', 'bt_thansat']) assert.ok(L.bazi[k]?.length, k); assert.ok(W.cn_sao.length === 3 && W.ts_goc);
    if (L.tuvi) { assert.equal(L.tuvi.palaces.length, 12); assert.equal(L.tuvi.axes.length, 6); const S = paraTexts(L.tuvi.palaces).flatMap((t) => t.split(/(?<=\.) /)).filter((t) => t.length > 45), u = new Set(S); dup += S.length - u.size; words += S.join(' ').split(' ').length; sets.push(u); }
  }
  assert.ok(words / sets.length > 2000, 'quá ngắn'); assert.ok(dup / sets.length < 10, 'lặp nhiều'); let share = 0; for (let i = 1; i < sets.length; i++) share += [...sets[i]].filter((x) => sets[i - 1].has(x)).length / sets[i].size; assert.ok(share / (sets.length - 1) < 0.5, 'các bài quá giống nhau');
});
test('trẻ em không nhận lời tư vấn về nghề, tiền, đôi lứa', () => { for (let i = 0; i < 60; i++) { const L = interpret(buildReport(person(2012, 2022), {}), NOW); assert.equal(L.letter.length, 0); for (const d of L.domains) assert.ok(!d.sau && !d.buoc); const t = paraTexts(L.tuvi).join(' '); for (const c of Object.values(TV.cung)) for (const k of ['thuan', 'song', 'lang', 'nang']) assert.ok(!t.includes(c[k][0])); } });
test('xem duyên: hai bên tách riêng, có lý do, không phán nên hay không nên', () => {
  const school = new Map(buildGraph().nodes.map((n) => [n.id, n.school])), names = new Set(), lv = { hut: [0, 0, 0, 0, 0], song: [0, 0, 0, 0, 0] };
  for (let i = 0; i < 250; i++) {
    const y = int(1960, 2000), a = person(y, y), b = person(Math.max(1950, y - 8), Math.min(2006, y + 8)); if (i % 7 === 0) delete b.time; const type = ['tinh', 'ban', 'viec'][i % 3], M = matchPair(buildReport(a, {}), buildReport(b, {}), { type, name: i % 4 ? '' : 'Minh', today: NOW });
    for (const s of strings(M)) { assert.doesNotMatch(s, STRONG, s); assert.doesNotMatch(s, BAD, s); assert.doesNotMatch(s, /nên cưới|nên chia tay|không hợp nhau|khắc nhau|phần trăm/i, s); } for (const k of ['east', 'west']) for (const r of refsOf(M[k])) assert.ok([k, 'both'].includes(school.get(r)), `${k} ${r}`);
    assert.equal(M.type, type); assert.equal(M.east.mat.length, type === 'tinh' ? 4 : 3); if (type !== 'tinh') assert.doesNotMatch(strings(M).join(' '), /Phu Thê|tình cảm đôi lứa|lãng mạn/); else { names.add(M.east.ten); lv.hut[M.east.mat[0].level]++; lv.song[M.east.mat[2].level]++; }
  }
  assert.ok(names.size >= 8, String(names.size)); for (const l of Object.values(lv)) assert.ok(Math.max(...l) / l.reduce((x, y) => x + y) < 0.65);
  const A = buildReport({ date: '1995-11-05', time: '08:30', gender: 'female' }, {}), kid = buildReport({ date: '2012-03-04', time: '08:30', gender: 'male' }, {}), k = matchPair(A, kid, { type: 'tinh', today: NOW }); assert.equal(k.type, 'ban'); assert.match(k.note, /18 tuổi/); assert.ok(!k.east.mat.some((m) => m.id === 'hut') && !k.west.mat.some((m) => m.id === 'hut'));
});

test('cách cục, Thần Sát, Nhật Chủ theo mùa, sao ở Mệnh, vận qua cung: đủ lời và không từ mạnh', () => {
  const all = [...D07.tu_vi_toan_thu_12_classic_patterns, ...D16.patterns]; assert.equal(new Set(all.map((p) => p.id)).size, 49); for (const p of all) { assert.equal(CACH[p.id]?.length, 3, p.id); for (const school of ['vn', 'thongdung']) assert.ok(D16.tan_suat[school][p.id] > 0, `${school} ${p.id} chưa bao giờ khớp`); }
  assert.deepEqual(Object.keys(D16.tan_suat), ['vn', 'thongdung']); for (const v of Object.values(D16.tan_suat)) assert.equal(Object.keys(v).length, 49);
  assert.equal(Object.keys(MUA.mua).length, 40); assert.equal(Object.keys(MUA.tho).length, 10); assert.equal(Object.keys(SAO_MENH).length, 14); for (const v of Object.values(SAO_MENH)) assert.equal(v.length, 4); assert.equal(Object.keys(VAN_CUNG).length, 12); for (const v of Object.values(VAN_CUNG)) assert.equal(v.length, 3); assert.equal(Object.keys(LIEN_CUNG).length, 21); for (const x of D17.items) assert.ok(TV.bt.than_sat[x.id]?.[0], x.id);
  for (const s of strings([CACH, MUA, SAO_MENH, VAN_CUNG, LIEN_CUNG])) assert.doesNotMatch(s, STRONG);
});
test('cách cục khớp đúng điều kiện của sách', () => {
  let n = 0; for (let i = 0; i < 3000; i++) {
    const c = calcTuVi({ lunar: { year: int(1940, 2024), month: int(1, 12), day: int(1, 30), leap: false }, h: int(0, 11), gender: 'male' }), p = c.pos, me = c.menh, has = (id) => c.patterns.some((x) => x.id === id), side = [(me + 11) % 12, (me + 1) % 12];
    assert.equal(has('tu_phu_dong_cung'), p['Tử Vi'] === me && p['Thiên Phủ'] === me); if (has('tu_phu_dong_cung')) { assert.ok([2, 8].includes(me)); n++; }
    if (has('minh_chau_xuat_hai')) { assert.equal(c.byB[3].id, 'tai_bach'); assert.equal(c.byB[11].id, 'quan_loc'); } if (has('nguyet_sinh_thuong_hai')) assert.equal(c.byB[p['Thái Âm']].id, 'dien_trach');
    if (has('kinh_da_giap_ky')) assert.equal(p['Lộc Tồn'], me); if (has('khong_kiep_giap_menh')) assert.deepEqual([p['Địa Không'], p['Địa Kiếp']].sort(), [...side].sort()); assert.ok(!(has('loc_hop_uyen_uong') && has('song_loc_trieu_vien')));
  } assert.ok(n > 5);
});
const SCH = ['vn', 'thongdung'], tv = (year, month, day, h, school) => calcTuVi({ lunar: { year, month, day, leap: false }, h, gender: 'male' }, { school });
const pat = (c, id) => c.patterns.find((x) => x.id === id), rawIds = (c) => matchRawPatterns(c).map((x) => x.id);
test('cách cục xét sát tinh, Tuần Triệt theo đúng cung: Điền Trạch không nhắc sát tinh ở Mệnh và ngược lại', () => {
  for (const school of SCH) {
    const a = tv(1990, 2, 8, 6, school), b = tv(1985, 5, 8, 9, school), d = tv(1975, 5, 8, 9, school), dien = 'nguyet_sinh_thuong_hai', menh = 'sat_pha_tham', focus = (c, id) => pat(c, id).focus, say = (c, id) => cachPara(null, pat(c, id)).text;
    assert.deepEqual(focus(a, dien), { id: 'dien_trach', name: 'Điền Trạch', sat: [], voided: false });
    assert.deepEqual(focus(a, menh), { id: 'menh', name: 'Mệnh', sat: ['Kình Dương', 'Linh Tinh', 'Địa Kiếp', 'Địa Không'], voided: false });
    assert.deepEqual(pat(a, dien).notes, ['Không có sát tinh hội về Điền Trạch']);
    assert.match(say(a, dien), /nhìn vào cung Điền Trạch/); assert.doesNotMatch(say(a, dien), /Kình Dương|Linh Tinh|Địa Kiếp|Địa Không|Mệnh/);
    assert.deepEqual(focus(b, dien).sat, ['Kình Dương', 'Hỏa Tinh', 'Địa Kiếp']); assert.equal(focus(b, dien).voided, false); assert.deepEqual(focus(b, menh).sat, []); assert.equal(focus(b, menh).voided, false);
    assert.match(say(b, dien), /cũng nhìn vào cung Điền Trạch/); assert.match(say(b, menh), /Không có sát tinh nào nhìn vào Mệnh/);
    assert.deepEqual(focus(d, dien).sat, ['Kình Dương', 'Hỏa Tinh', 'Địa Kiếp']); assert.equal(focus(d, dien).voided, true); assert.equal(focus(d, menh).voided, false);
    assert.ok(pat(d, dien).notes.includes('Cung Điền Trạch gặp Tuần hoặc Triệt')); assert.match(say(d, dien), /Cung Điền Trạch có Tuần hoặc Triệt/); assert.doesNotMatch(say(d, menh), /Tuần/);
  }
});
test('hinh_tu_giap_an chỉ tính khi nằm trong tam phương tứ chính của Mệnh', () => {
  for (const school of SCH) {
    const a = tv(1998, 1, 2, 4, school), b = tv(1998, 1, 2, 3, school);
    for (const c of [a, b]) assert.deepEqual([c.pos['Tử Vi'], c.pos['Liêm Trinh'], c.pos['Thiên Tướng'], c.pos['Kình Dương']], [2, 6, 6, 6]);
    assert.equal(a.menh, 10); assert.deepEqual(pat(a, 'hinh_tu_giap_an').focus.sat, ['Kình Dương', 'Đà La']);
    assert.equal(b.menh, 11); assert.ok(!rawIds(b).includes('hinh_tu_giap_an') && !pat(b, 'hinh_tu_giap_an'));
  }
});
test('ba nhóm cách trùng ý chỉ hiện cách chặt hơn', () => {
  for (const school of SCH) for (const [args, keep, hide] of [[[1998, 1, 2, 0], 'tu_phu_dong_cung', 'tu_phu_trieu_vien'], [[1997, 8, 10, 2], 'minh_chau_xuat_hai', 'nhat_nguyet_tinh_minh'], [[1997, 4, 12, 10], 'quan_than_khanh_hoi', 'ta_huu_dong_cung'], [[1997, 3, 12, 9], 'quan_than_khanh_hoi', 'ta_huu_giap_menh']]) {
    const c = tv(...args, school), raw = rawIds(c); assert.ok(raw.includes(keep) && raw.includes(hide), hide); assert.ok(pat(c, keep) && !pat(c, hide), hide);
  }
  for (const school of SCH) assert.deepEqual(pat(tv(1997, 8, 10, 2, school), 'minh_chau_xuat_hai').focus.sat, school === 'vn' ? ['Kình Dương', 'Hỏa Tinh', 'Địa Kiếp'] : ['Kình Dương', 'Địa Kiếp']);
});
test('điều kiện ghi trong data/07 không còn vế mà code không xét', () => {
  for (const school of SCH) {
    const c = tv(1998, 2, 2, 1, school); assert.deepEqual([c.menh, c.pos['Thiên Phủ'], c.pos['Thiên Tướng'], c.pos['Địa Không']], [2, 2, 6, 10]);
    assert.deepEqual(pat(c, 'phu_tuong_trieu_vien').focus.sat, school === 'vn' ? ['Kình Dương', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không'] : ['Kình Dương', 'Hỏa Tinh', 'Địa Không']);
  }
  const t = Object.fromEntries(D07.tu_vi_toan_thu_12_classic_patterns.map((p) => [p.id, p.trigger]));
  assert.doesNotMatch(t.tu_phu_trieu_vien + t.phu_tuong_trieu_vien + t.nhat_nguyet_tinh_minh + t.hinh_tu_giap_an, /Tuần|Triệt|Sát tinh|Địa Không|Địa Kiếp|Dần–Ngọ|Thân–Tý|giáp kẹp/);
});
test('Thần Sát bổ sung tra đúng', () => {
  const f = (date, time = '12:00') => buildReport({ date, time, gender: 'male' }).east.systems[0].sections.find((s) => s.id === 'bt_thansat').items.map((i) => `${i.refs[0].split('.')[1]}@${i.value.split('có ở ')[1] || ''}`);
  const L = f('1995-11-05', '08:35'); assert.ok(L.includes('thien_duc@trụ tháng') && L.includes('nguyet_duc@trụ tháng') && L.includes('hong_loan@trụ giờ')); // tháng Tuất: Thiên Đức và Nguyệt Đức đều là Bính; năm Hợi: Hồng Loan ở Thìn
});
test('người dưới 18 tuổi không nhận lời cách cục, tình cảm hay vận nghề nghiệp', () => { for (let i = 0; i < 60; i++) { const L = interpret(buildReport(person(2012, 2022), {}), NOW), s = strings(L).join(' '); assert.equal(L.tuvi.cach.length, 0); for (const v of Object.values(CACH)) assert.ok(!s.includes(v[1])); for (const v of Object.values(SAO_MENH)) assert.ok(!s.includes(v[2]) && !s.includes(v[3])); assert.ok(!/bạn đời|dễ rung động/.test(L.bazi.bt_thansat.flatMap((b) => b.paras).map((p) => p.text).join())); } });

test('cung khỏe phải có chính tinh, cung có sao sáng nhất luôn được nhắc, Phụ Mẫu xét Nhật Nguyệt', () => {
  let note = 0, dark = 0; for (let i = 0; i < 300; i++) {
    const rep = buildReport(person(1950, 2005), {}), L = interpret(rep, NOW), c = rep.east.systems[1].data, t = analyzeTuVi(c), K = rankPalaces(t), n = starNote(t, 3); assert.equal(L.strong.length, 3); for (const p of K.hi) assert.ok(p.stars.some((s) => s.kind === 'chinh'));
    assert.ok(K.hi.slice(0, 3).includes(K.star) || n); if (n) { note++; assert.ok(L.overview.some((x) => x.text === n.text)); }
    const g = (x) => c.byB[c.pos[x]].stars.find((s) => s.name === x).bright, d = ['Hãm', 'Bất đắc'], pm = L.tuvi.palaces.find((p) => p.id === 'phu_mau').paras.map((p) => p.text).join(' '); if (d.includes(g('Thái Dương')) && d.includes(g('Thái Âm'))) { dark++; assert.match(pm, /cả hai sao đều mờ/); } assert.doesNotMatch(pm, /mất cha|mất mẹ|đoản/);
  } assert.ok(note > 20 && dark > 10, `${note} ${dark}`);
});

test('không tự mâu thuẫn: bảng khớp lời, mức chung nằm giữa hai môn, gợi ý không chọi nhau', () => {
  const chi = /Tý|Sửu|Dần|Mão|Thìn|Tỵ|Ngọ|Mùi|Thân|Dậu|Tuất|Hợi/g; for (let i = 0; i < 300; i++) {
    const p = person(1945, 2005), rep = buildReport(p, {}), L = interpret(rep, NOW), { a, t, bz } = measure(rep), tag = JSON.stringify(p); for (const h in a.E) assert.ok(Math.abs(a.E[h] - bz.strength.score[h]) < 1e-9, tag);
    const b = bz.strength.support, lv = strengthLevel(a); assert.equal(b < 38 ? -1 : b >= 48 ? 1 : 0, Math.sign(lv - 2), tag); // góc Phù ức và lời về sức cùng một mốc
    for (const x of [...L.years, ...L.decades, ...L.domains]) { const q = [x.parts.bazi?.level, x.parts.tuvi?.level].filter((n) => n != null); assert.ok(x.lean.level >= Math.min(...q) && x.lean.level <= Math.max(...q), tag); assert.ok(!x.nen.some((n) => x.giu.includes('tránh ' + n)), tag); }
    const [ok, no] = L.advice.nguoi.text.split('. Với tuổi '); assert.ok(!(ok.match(chi) || []).some((c) => no.split(',')[0].includes(c)), tag); assert.ok(!L.advice.giu.some((g) => g.text.startsWith(`Khi ${a.use.top} `)), tag); assert.equal(L.decades.filter((d) => d.now).length, 1, tag);
    const K = rankPalaces(t), e = (q) => L.tuvi.palaces.find((x) => x.id === q.id).form, ax = (q, w) => L.tuvi.axes.some((x) => x.why[0].includes(`${q.name.replace(' (Giao Hữu)', '')} ${w}`)); for (const q of K.hi.slice(0, 2)) assert.ok(e(q) !== 'cần tự gỡ' && !ax(q, 'mỏng'), tag + q.name); for (const q of K.lo) assert.ok(L.palaces.find((x) => x.id === q.id).lean.level < 3 && !ax(q, 'khỏe'), tag + q.name); // "mỏng" là so trong chính lá số, nên lá số rất khỏe vẫn có thể ở dạng thuận
  }
});
test('xem duyên đổi chỗ hai người thì số đo không đổi', () => { const f = (o) => Object.values(o).map((x) => x.toFixed(6)).join(); for (let i = 0; i < 60; i++) { const [a, b] = [person(1960, 2000), person(1960, 2000)].map((p) => buildReport(p, {})); assert.equal(f(pairEast(a, b).v), f(pairEast(b, a).v)); assert.equal(f(pairWest(a, b).v), f(pairWest(b, a).v)); } });

const THU_TU = ['trụ năm', 'trụ tháng', 'trụ ngày', 'trụ giờ'], thanSat = (rep) => rep.east.systems[0].sections.find((s) => s.id === 'bt_thansat').items;
test('Thần Sát: không lặp chi, trụ xếp năm, tháng, ngày, giờ', () => {
  const x = thanSat(buildReport({ date: '1970-10-15', time: '09:30', gender: 'male' })).find((i) => i.label.startsWith('Thái Cực'));
  assert.equal(x.value, 'Tuất, Thìn → có ở trụ năm, trụ tháng, trụ ngày'); assert.deepEqual(x.pillars, ['year', 'month', 'day']);
  let namGio = 0, baTru = 0;
  for (let i = 0; i < 300; i++) {
    const p = person(1945, 2000); if (i % 5 === 0) p.time = null;
    const rep = buildReport(p, {}), at = {};
    for (const it of thanSat(rep)) { const [what, where] = it.value.split(' → có ở '); if (!where) continue; if (it.pillars) { const c = what.split(', '); assert.equal(new Set(c).size, c.length, it.value); } at[it.refs[0]] ||= new Set(); for (const q of where.split(', ')) at[it.refs[0]].add(q); }
    for (const g of interpret(rep, NOW).bazi.bt_thansat) for (const para of g.paras) {
      if (!at[para.refs[0]]) continue;
      const want = THU_TU.filter((q) => at[para.refs[0]].has(q)), head = para.text.split(':')[0], found = want.slice(1).map((q) => head.indexOf(q));
      assert.ok(g.title.toLowerCase().startsWith(want[0]), `${g.title} ${head}`); assert.ok(found.every((n, k) => n >= 0 && (!k || n > found[k - 1])), head);
      if (want.includes('trụ năm') && want.includes('trụ giờ')) namGio++; if (!p.time) { baTru++; assert.ok(!want.includes('trụ giờ')); }
    }
  }
  assert.ok(namGio > 0 && baTru > 0, `${namGio} ${baTru}`);
});

test('Mệnh Vô chính diệu: câu mượn sao chỉ mở một lần, hai sao và một sao', () => {
  const menh = (paras) => { const l = paras.map((x) => x.text); assert.equal(l.join(' ').split('từ cung đối diện, nên').length - 1, 1, l.join(' | ')); return l; };
  let two = 0, one = 0;
  for (let i = 0; i < 600 && (two < 5 || !one); i++) {
    const p = person(1950, 2000), rep = buildReport(p, {}), c = rep.east.systems[1].data, t = analyzeTuVi(c), { list, from } = mainsOf(t, t.P.menh.b); if (!from) continue;
    assert.equal(list.length, 2); two++; // lá thật: cung đối diện của Mệnh trống luôn có hai chính tinh
    const [a, b] = list.map((s) => s.name), l = menh(interpret(rep, NOW).tuvi.palaces.find((x) => x.id === 'menh').paras), at = l.findIndex((s) => s.startsWith(`Mệnh mượn ${a}`));
    assert.ok(l[at].startsWith(`Mệnh mượn ${a} và ${b} từ cung đối diện, nên những nét này thường hiện rõ khi bạn ra ngoài. Phần ${a} trong bạn: `), l[at]); assert.ok(l[at + 1].startsWith(`Phần ${b} trong bạn: `), l[at + 1]);
    const gone = list.find((q) => !['Thái Dương', 'Thái Âm'].includes(q.name)); if (!gone) continue; // Phụ Mẫu luôn cần Nhật Nguyệt
    const keep = list.find((q) => q !== gone).name; from.stars.splice(from.stars.indexOf(gone), 1); one++; // lá dựng: chỉ còn một sao để mượn
    const m = menh(tuviEssay(t, Object.fromEntries(c.palaces.map((q) => [q.id, 2])), 'x', false).palaces.find((x) => x.id === 'menh').paras), s = m.find((x) => x.startsWith(`Mệnh mượn ${keep}`));
    assert.ok(s.startsWith(`Mệnh mượn ${keep} từ cung đối diện, nên nét này thường hiện rõ khi bạn ra ngoài. `) && !s.includes('trong bạn: '), s);
  }
  assert.ok(two && one, `${two} ${one}`);
});

test('Mạch nối ẩn đúng cách cục đã lên thư, giữ cách nặng', () => {
  let n = 0;
  for (let i = 0; i < 600 && n < 10; i++) {
    const rep = buildReport(person(1950, 2000), {}), c = rep.east.systems[1].data, first = c.patterns.slice(0, 4), light = c.patterns.find((x) => !isHeavy(x)), heavy = first.find(isHeavy);
    if (!heavy || !first.includes(light)) continue; n++;
    const L = interpret(rep, NOW), cach = L.links.tuvi.filter((x) => x.cach), shown = cach.filter((x) => !x.inLetter).map((x) => x.cachId);
    assert.deepEqual(cach.map((x) => x.cachId), first.map((x) => x.id)); assert.deepEqual(cach.filter((x) => x.inLetter).map((x) => x.cachId), [light.id]);
    assert.ok(L.letter.some((s) => s.title.endsWith(CACH[light.id][0]))); assert.ok(shown.includes(heavy.id) && !shown.includes(light.id));
  }
  assert.ok(n > 0);
  for (let i = 0; i < 30; i++) { const L = interpret(buildReport(person(2012, 2022), {}), NOW); assert.equal(L.letter.length, 0); assert.ok(!L.links.tuvi.some((x) => x.inLetter)); }
});

test('cách cục Bát Tự: phiếu bầu và Góc 1 cùng đọc cachCucOf', () => {
  const of = (date, time) => { const rep = buildReport({ date, time, gender: 'male' }), bz = rep.east.systems[0].data, a = analyzeBazi(bz, rep.birth); return { bz, a, vote: a.use.views.find((v) => v.name === 'Cách cục') }; };
  const b = of('1990-06-12', '08:00');
  assert.ok(b.bz.views.items[0].refs.includes('cachcuc.thien_an_cach')); assert.ok(b.vote.refs.includes('cachcuc.thien_an_cach'));
  for (const c of [of('1990-01-13', '12:00'), of('1990-02-09', '08:00')]) assert.ok(!refsOf([c.bz.views, c.a.use]).has('cachcuc.duong_nhan_cach'));
  const d = of('1995-04-13', '12:00');
  assert.equal(d.vote.weight, 0.6); assert.doesNotMatch(d.vote.text, /cầm lệnh|lộ ra/);
  assert.equal(of('1995-04-13', '18:00').vote.weight, 0.8);
  // Nguyệt Kiếp dùng bộ trọng số của Tỷ Kiên
  assert.match(of('1990-02-09', '08:00').vote.text, /hướng về Quan Sát, Tài( và |, )Thực Thương/);
  const ids = new Set(buildGraph().nodes.map((n) => n.id));
  for (const s of D07.tu_binh_chan_thuyen_ten_structures) assert.ok(ids.has('cachcuc.' + s.id), s.id);
  let special = 0;
  for (let i = 0; i < 3000; i++) {
    const p = person(), rep = buildReport(p), bz = rep.east.systems[0].data;
    for (const s of [bz.cachCuc.reason, bz.views.items[0].value]) { assert.doesNotMatch(s, STRONG, s); assert.doesNotMatch(s, /undefined|NaN|\[object|null/, s); }
    const u = analyzeBazi(bz, rep.birth).use, vote = u.views.find((v) => v.name === 'Cách cục');
    assert.ok(bz.views.items[0].refs.includes('cachcuc.' + bz.cachCuc.id));
    if (!u.special) { assert.ok(vote.refs.includes('cachcuc.' + bz.cachCuc.id), JSON.stringify(p)); assert.equal(vote.weight, bz.cachCuc.lo ? 0.8 : 0.6, JSON.stringify(p)); continue; }
    special++; assert.equal(vote, undefined);
  }
  assert.ok(special > 0);
});

test('các trường trong cach-cuc.txt không kết thúc bằng dấu chấm', () => { for (const [id, v] of Object.entries(CACH)) for (const s of v) assert.ok(!s.endsWith('.'), `${id}: ${s}`); });

test('can Điều Hầu: năm bậc trạng thái theo năm ca tính tay', () => {
  const of = (date, time) => { const rep = buildReport({ date, time, gender: 'male' }), a = analyzeBazi(rep.east.systems[0].data, rep.birth); return { dh: a.dieuHau, para: () => interpret(rep, { y: 2026 }).bazi.bt_goc[0].paras.at(-1) }; };
  const T = (s) => { const [tru, cap] = s.split(':'); return { tru, cap }; }, x = (can, muc, lo = [], tang = [], flags = {}) => ({ can, lo, ...flags, tang: tang.map(T), muc });

  const c1 = of('1994-06-05', '18:00'); // Nhâm trùng Nhật Chủ, chỉ có ở trụ ngày (bị loại)
  assert.deepEqual(c1.dh, [x('Nhâm', 'vang'), x('Tân', 'tang_ban', [], ['year:trung_du', 'day:trung_du', 'hour:ban_khi']), x('Canh', 'tang_phu', [], ['month:trung_du'])]);
  assert.match(c1.para().text, /ngoài chính bạn \(Nhật Chủ\) ra thì chưa thấy thêm Nhâm; Tân /); assert.doesNotMatch(c1.para().text, /Canh/); assert.match(c1.para().why.join(), /Canh: ẩn ở chi trụ tháng/);

  const c2 = of('1981-08-18', '22:00'); // Bính hợp can khác, Quý hợp Nhật Chủ
  assert.deepEqual(c2.dh, [x('Bính', 'lo_vuong', ['month'], [], { hop: true }), x('Quý', 'lo_sach', ['hour'], ['day:trung_du'], { hopDm: true }), x('Giáp', 'tang_phu', [], ['hour:trung_du'])]);
  assert.match(c2.para().text, /Bính có lộ nhưng đang vướng; Quý lộ ra và gắn với bạn/); assert.doesNotMatch(c2.para().text, /hợp mất/);

  const c3 = of('1973-07-12', '16:00'); // Quý bị Kỷ trụ tháng khắc
  assert.deepEqual(c3.dh.slice(0, 2), [x('Quý', 'lo_vuong', ['year'], ['year:trung_du'], { khac: true }), x('Bính', 'vang')]);

  const c4 = of('1984-09-11', '22:00'); // Nhật Chủ Mậu kề Quý nhưng không tính là khắc
  assert.deepEqual(c4.dh.slice(0, 2), [x('Bính', 'vang'), x('Quý', 'lo_sach', ['month', 'hour'], ['year:ban_khi'], { hopDm: true })]);
  assert.match(c4.para().text, /Quý lộ ra và gắn với bạn/);

  const c5 = of('1960-12-18'); // thiếu giờ
  assert.deepEqual(c5.dh, [x('Đinh', 'vang'), x('Giáp', 'vang'), x('Bính', 'vang')]);
  assert.match(c5.para().text, /trong ba trụ đã biết: Đinh .*; Giáp /); assert.doesNotMatch(c5.para().text, /Bính/);
});

test('câu can Điều Hầu chỉ hiện ở bt_goc, ẩn với trẻ em và cách đặc biệt', () => {
  let kid = 0, special = 0, shown = 0;
  for (let i = 0; i < 400; i++) {
    const p = person(1945, 2024), rep = buildReport(p, {}), a = analyzeBazi(rep.east.systems[0].data, rep.birth), L = interpret(rep, { y: 2026 }), n = strings(L.bazi.bt_goc).filter((s) => /can Điều Hầu/.test(s)).length, age = 2026 - +p.date.slice(0, 4);
    assert.ok(a.dieuHau.length, JSON.stringify(p));
    if (age < 17 || a.use.special) { assert.equal(n, 0, JSON.stringify(p)); age < 17 ? kid++ : special++; } else if (age > 18) { assert.equal(n, 1, JSON.stringify(p)); shown++; }
  }
  assert.ok(kid && special && shown, [kid, special, shown].join());
});

const baziOf = (date, time) => { const rep = buildReport({ date, time, gender: 'male' }); return analyzeBazi(rep.east.systems[0].data, rep.birth); };
const toHop = (links) => links.filter((x) => x.refs.some((r) => r.startsWith('luan.tohop.'))).map((x) => x.refs.find((r) => r.startsWith('luan.tohop.')).slice('luan.tohop.'.length));

test('cách cục thành, phá, cứu: mười hai ca tính tay', () => {
  const CASES = [
    ['1989-07-11', '10:00', 'chinh_quan', 34.0, 'tron_nho_cuu'], ['1957-02-26', '12:00', 'chinh_quan', 38.7, 'chua_tron'],
    ['1983-04-21', '02:00', 'that_sat', 45.1, 'chua_tron'], ['1962-09-24', '16:00', 'that_sat', 34.0, 'tron_nho_cuu'],
    ['1993-12-25', '02:00', 'thuong_quan', 29.4, 'tron'], ['1969-01-23', '18:00', 'thuong_quan', 45.7, 'chua_tron'],
    ['1969-06-10', '20:00', 'duong_nhan', 36.4, 'chua_tron'], ['2006-01-23', '10:00', 'chinh_quan', 43.9, 'chua_dinh'],
    ['1989-05-10', '12:00', 'that_sat', 47.2, 'tron'], ['2006-01-14', '16:00', 'that_sat', 48.6, 'chua_tron'],
    ['2001-06-16', undefined, 'chinh_quan', 50.0, 'tron'], ['2007-03-18', '12:00', 'thien_tai', 9.0, 'chua_dinh'],
  ];
  const ids = new Set(buildGraph().nodes.map((n) => n.id));
  for (const [i, [date, time, cach, support, state]] of CASES.entries()) {
    const a = baziOf(date, time), e = evaluateStructure(a), tag = `ca ${i + 1}`;
    assert.deepEqual([e.cachId, a.support.toFixed(1), e.state], [cach + '_cach', support.toFixed(1), state], tag);
    assert.deepEqual(baziLinks(a)[0], e, tag);
    assert.ok(!baziLinks(a, true).some((x) => x.cachId), tag);
    for (const s of strings([e.title, e.text, e.why])) { assert.doesNotMatch(s, STRONG, tag + s); assert.doesNotMatch(s, /undefined|NaN|\[object|null|\.\.| ,|\bbại\b/, tag + s); }
    for (const r of e.refs) assert.ok(ids.has(r), tag + r);
    if (state === 'chua_dinh') assert.deepEqual(e.cited, [], tag);
  }
  assert.equal(baziOf('2006-01-23', '10:00').cach.bien, true);
  assert.equal(baziOf('2007-03-18', '12:00').use.special.type, 'tong');
  // Ca 2: Ấn lộ nhưng đang bị hợp nên không được tính là cứu. Ca 5: Kim sinh tháng Tý dùng Quan không tính phá.
  assert.ok(!evaluateStructure(baziOf('1957-02-26', '12:00')).cited.includes('thien_an'));
  assert.ok(!evaluateStructure(baziOf('1993-12-25', '02:00')).cited.includes('chinh_quan'));
  assert.deepEqual(evaluateStructure(baziOf('1989-07-11', '10:00')).cited.sort(), ['chinh_an', 'chinh_quan', 'thuong_quan']);
  // Trẻ < 18 tuổi: interpret truyền kid=true nên ẩn kết luận cách cục ở cả links.bazi lẫn bt_quanhe.
  const adultL = interpret(buildReport({ date: '1989-07-11', time: '10:00', gender: 'male' }), { y: 2026 });
  assert.ok(adultL.links.bazi[0]?.cachId);
  assert.ok(adultL.bazi.bt_quanhe.some((s) => s.title === adultL.links.bazi[0].title));
  const kidL = interpret(buildReport({ date: '2015-07-11', time: '10:00', gender: 'male' }), { y: 2026 });
  assert.ok(!kidL.links.bazi.some((x) => x.cachId));
  assert.ok(!kidL.bazi.bt_quanhe.some((s) => /^Cách /.test(s.title)));
});

test('tổ hợp trùng ý với kết luận cách cục bị ẩn ngay trong baziLinks', () => {
  const CAP = { thuc_che_sat: ['thuc_than', 'that_sat'], an_hoa_sat: ['that_sat', 'an'], quan_an: ['chinh_quan', 'chinh_an'], thuc_sinh_tai: ['thuc', 'tai'], tai_sinh_quan: ['tai', 'chinh_quan'], thuong_quan_kien_quan: ['thuong_quan', 'chinh_quan'], tai_pha_an: ['tai', 'an'], ty_doat_tai: ['ty', 'tai'], kieu_doat_thuc: ['thien_an', 'thuc_than'] };
  const NHOM = { ty: ['ty_kien', 'kiep_tai'], thuc: ['thuc_than', 'thuong_quan'], tai: ['chinh_tai', 'thien_tai'], an: ['chinh_an', 'thien_an'] };
  let hidden = 0;
  for (let i = 0; i < 2000; i++) {
    const p = person(), rep = buildReport(p), a = analyzeBazi(rep.east.systems[0].data, rep.birth), { cited } = evaluateStructure(a);
    const all = toHop(baziLinks(a, true)), shown = toHop(baziLinks(a)), trung = (k) => CAP[k].every((m) => (NHOM[m] || [m]).some((g) => cited.includes(g)));
    assert.deepEqual(shown, all.filter((k) => !trung(k)), JSON.stringify(p));
    hidden += all.length - shown.length;
  }
  assert.ok(hidden > 0);
});

test('vòng Thái Tuế và bộ trung tinh phái Việt: sáu ca tính tay và ca biên', () => {
  const ids = new Set(buildGraph().nodes.map((n) => n.id)), run = (date, time, tuviSchool = 'vn') => { const r = buildReport({ date, time, gender: 'male', tz: 'Asia/Ho_Chi_Minh' }, { tuviSchool }), c = r.east.systems[1].data; return { c, g: thaiTueGroupOf(c), pairs: auxPairsOf(c), menh: interpret(r).tuvi.palaces.find((p) => p.id === 'menh').paras }; };
  const vong = (x) => x.menh.filter((q) => q.refs.includes('tv.vong_thai_tue')), bo = (x) => x.menh.filter((q) => q.refs.includes('tv.phai') && !q.refs.includes('tv.vong_thai_tue'));
  const at = (c, ...n) => n.map((s) => c.pos[s]), ho = (c) => c.palaces.find((p) => p.thaiTue === 'Bạch Hổ').b;
  const check = (x, id, tuLinh, pairs) => {
    assert.equal(x.g.id, id); assert.equal(x.g.tuLinh, tuLinh); assert.deepEqual(x.pairs.map((q) => [q.id, q.mode]), pairs);
    assert.equal(vong(x).length, 1); assert.equal(vong(x)[0].text.split('Tứ Linh').length - 1, tuLinh ? 1 : 0); assert.equal(bo(x).length, pairs.length ? 1 : 0);
    for (const q of [...vong(x), ...bo(x)]) { assert.doesNotMatch(q.text, STRONG); for (const ref of q.refs) assert.ok(ids.has(ref), ref); assert.ok(!q.refs.includes('sao.thai_tue') && !q.refs.includes('sao.bach_ho')); }
  };
  // Ca 1: đủ Tứ Linh, Long Phượng chỉ tam hợp
  const a = run('1985-05-01', '06:30');
  assert.equal(a.c.menh, 1); assert.equal(a.g.starAtMenh, 'Thái Tuế'); assert.equal(a.g.label, 'Thái Tuế – Quan Phù – Bạch Hổ'); assert.deepEqual([...at(a.c, 'Long Trì', 'Phượng Các'), ho(a.c), ...at(a.c, 'Hoa Cái')], [5, 9, 9, 1]);
  check(a, 'thai_tue', true, []);
  // Ca 2: phái thông dụng
  const b = run('1985-05-01', '06:30', 'thongdung');
  assert.equal(b.c.menh, a.c.menh); assert.equal(b.g, null); assert.deepEqual(b.pairs, []); assert.equal(vong(b).length + bo(b).length, 0); assert.ok(b.menh.every((q) => !q.text.includes('Tứ Linh')));
  assert.ok(b.c.palaces.some((p) => p.stars.some((s) => s.name === 'Long Trì')));
  // Ca 3: Quang Quý đồng cung
  const d = run('1985-05-28', '08:30');
  assert.equal(d.c.menh, 1); assert.deepEqual(at(d.c, 'Ân Quang', 'Thiên Quý'), [1, 1]); check(d, 'thai_tue', true, [['quang_quy', 'dong_cung']]);
  assert.deepEqual([d.pairs[0].label, d.pairs[0].stars], ['Ân Quang – Thiên Quý', ['Ân Quang', 'Thiên Quý']]);
  // Ca 4: Quang Quý giáp Mệnh, Tả Hữu đã nói ở cách cục
  const e = run('1985-05-10', '18:30');
  assert.equal(e.c.menh, 7); assert.equal(e.g.starAtMenh, 'Tuế Phá'); assert.equal(e.g.label, 'Tang Môn – Tuế Phá – Điếu Khách'); assert.deepEqual(at(e.c, 'Thiên Quý', 'Ân Quang'), [6, 8]); check(e, 'tang_mon', false, [['quang_quy', 'giap']]);
  assert.deepEqual(at(e.c, 'Tả Phụ', 'Hữu Bật').sort((x, y) => x - y), [6, 8]); assert.ok(bo(e).every((q) => !/Tả Phụ|Hữu Bật/.test(q.text) && !q.refs.includes('sao.ta_phu')));
  // Ca 5: hụt Tứ Linh, Phượng Các ngoài tam hợp
  const f = run('1986-02-10', '08:30');
  assert.equal(f.c.menh, 10); assert.equal(f.g.starAtMenh, 'Bạch Hổ'); assert.deepEqual(at(f.c, 'Long Trì', 'Hoa Cái', 'Phượng Các'), [6, 10, 8]); check(f, 'thai_tue', false, []);
  // Ca 6: khớp thô ba bộ giáp, chỉ hiện hai
  const h = run('1986-02-13', '14:30');
  assert.equal(h.c.menh, 7); assert.equal(h.g.starAtMenh, 'Tử Phù'); assert.equal(h.g.label, 'Thiếu Dương – Tử Phù – Phúc Đức'); assert.deepEqual(at(h.c, 'Ân Quang', 'Bát Tọa', 'Long Trì', 'Thiên Quý', 'Tam Thai', 'Phượng Các'), [6, 6, 6, 8, 8, 8]);
  check(h, 'thieu_duong', false, [['thai_toa', 'giap'], ['quang_quy', 'giap']]);
  // Thiếu giờ sinh, trẻ em
  for (const c of [null, undefined]) { assert.equal(thaiTueGroupOf(c), null); assert.deepEqual(auxPairsOf(c), []); }
  const kid = run('2015-05-28', '08:30'); assert.ok(kid.g); assert.equal(vong(kid).length + bo(kid).length, 0);
});

test('vòng Thái Tuế, Tứ Linh, bộ trung tinh: tần suất trên 20.000 lá số phái Việt', (t) => {
  const CAP = [['quan_phuc', 'Thiên Quan', 'Thiên Phúc'], ['thai_toa', 'Tam Thai', 'Bát Tọa'], ['quang_quy', 'Ân Quang', 'Thiên Quý'], ['long_phuong', 'Long Trì', 'Phượng Các'], ['khoc_hu', 'Thiên Khốc', 'Thiên Hư']];
  const N = 20000, n = {}, inc = (k) => (n[k] = (n[k] || 0) + 1); let trung = 0;
  for (let i = 0; i < N; i++) {
    const c = calcTuVi({ lunar: { year: int(1940, 2024), month: int(1, 12), day: int(1, 30), leap: false }, h: int(0, 11), gender: rnd() < 0.5 ? 'male' : 'female' }), g = thaiTueGroupOf(c), p = c.pos, me = c.menh, l = (me + 11) % 12, r = (me + 1) % 12;
    inc(g.id); if (g.tuLinh) inc('tu_linh');
    for (const [id, x, y] of CAP) if ((p[x] === me && p[y] === me) || (p[x] === l && p[y] === r) || (p[x] === r && p[y] === l)) inc(id);
    // Đủ Tứ Linh mà Long Phượng cùng ở Mệnh thì không nhắc Long Phượng nữa
    if (g.tuLinh && p['Long Trì'] === me && p['Phượng Các'] === me) { trung++; assert.ok(!auxPairsOf(c).some((q) => q.id === 'long_phuong')); }
  }
  assert.ok(trung > 0);
  const pct = (k) => (100 * n[k]) / N, gan = (k, v, d) => assert.ok(Math.abs(pct(k) - v) <= d, `${k} ${pct(k)}`);
  for (const k of ['thai_tue', 'thieu_duong', 'tang_mon', 'thieu_am']) gan(k, 25, 2);
  gan('tu_linh', 12.5, 1.5); gan('quan_phuc', 1.7, 0.7); gan('thai_toa', 4, 1); gan('quang_quy', 4.1, 1); gan('long_phuong', 4.2, 1); gan('khoc_hu', 4.4, 1);
  t.diagnostic(Object.keys(n).sort().map((k) => `${k}=${pct(k).toFixed(1)}`).join(' '));
});

// ---------- T2-2: so sánh giờ sinh ----------
const soGio = (date, hours, extra = {}, today = { y: 2026, m: 12, d: 28 }) => compareHours({ date, gender: 'male', ...extra }, hours, { tuviSchool: 'vn', today });
const gon = (v) => [v.minuteRange.from, v.minuteRange.to, v.pillars.hour, v.menh, v.menhMains.join(', '), v.luckStartRange?.from, v.luckStartRange?.to];

test('so giờ: 13 khung phủ kín ngày, khung nào cũng chạy', () => {
  assert.equal(HOUR_SLOTS.length, 13);
  assert.deepEqual(HOUR_SLOTS.map((s) => s.id), ['ty_som', 'suu', 'dan', 'mao', 'thin', 'ty', 'ngo', 'mui', 'than', 'dau', 'tuat', 'hoi', 'ty_muon']);
  let next = 0; for (const s of HOUR_SLOTS) { assert.equal(s.from, next, s.id); next = s.to + 1; }
  assert.equal(next, 1440);
  for (const s of HOUR_SLOTS) assert.ok(soGio('1990-05-15', [s.id]).variants.length >= 1, s.id);
});

test('so giờ: ca 1, ba canh sáng ngày thường', () => {
  const r = soGio('1990-05-15', ['mao', 'thin', 'ty']);
  assert.deepEqual([r.same.year, r.same.month, r.same.day, r.same.dayMaster, r.same.useTop, r.same.luckDir], ['Canh Ngọ', 'Tân Tỵ', 'Canh Thìn', 'Canh', 'Thủy', 'thuận']);
  assert.deepEqual([r.same.lunar.day, r.same.lunar.month, r.same.lunar.year], [21, 4, 1990]);
  assert.deepEqual(r.variants.map(gon), [
    ['05:00', '06:59', 'Kỷ Mão', 'Dần', 'Liêm Trinh', '1997-09-07', '1997-09-17'],
    ['07:00', '08:59', 'Canh Thìn', 'Sửu', 'Thiên Cơ', '1997-08-28', '1997-09-07'],
    ['09:00', '10:59', 'Tân Tỵ', 'Tý', 'Phá Quân', '1997-08-18', '1997-08-28'],
  ]);
});

test('so giờ: ca 2, sát Lập Xuân tách 2 biến thể trong cùng 1 canh', () => {
  const r = soGio('1987-02-04', ['than']);
  assert.deepEqual([r.same.day, r.same.hour, r.same.dayMaster], ['Giáp Thân', 'Nhâm Thân', 'Giáp']);
  assert.deepEqual([r.same.lunar.day, r.same.lunar.month, r.same.lunar.year, r.same.menh, r.same.menhMains], [7, 1, 1987, 'Ngọ', ['Thất Sát']]);
  assert.deepEqual(r.variants.map((v) => [v.slot, v.minuteRange.from, v.minuteRange.to, v.pillars.year, v.pillars.month, v.useTop, v.luckDir, v.firstLuck, v.luckStartRange.from, v.luckStartRange.to]), [
    ['than', '15:00', '15:51', 'Bính Dần', 'Tân Sửu', 'Thủy', 'thuận', 'Nhâm Dần', '1987-02-04', '1987-02-08'],
    ['than', '15:52', '16:59', 'Đinh Mão', 'Nhâm Dần', 'Hỏa', 'nghịch', 'Tân Sửu', '1987-02-04', '1987-02-10'],
  ]);
});

test('so giờ: ca 3, Tý sớm và Tý muộn không gộp', () => {
  const r = soGio('1990-05-15', ['ty_som', 'ty_muon']);
  assert.deepEqual([r.same.year, r.same.month, r.same.menh, r.same.useTop], ['Canh Ngọ', 'Tân Tỵ', 'Tỵ', 'Thủy']);
  for (const k of ['day', 'dayMaster', 'hour', 'menhMains']) assert.ok(!(k in r.same) && r.diffKeys.includes(k), k);
  assert.deepEqual(r.variants.map((v) => [v.minuteRange.from, v.minuteRange.to, v.pillars.day, v.pillars.hour, v.lunar.day, v.lunar.month, v.menhMains.join(', '), v.luckStartRange.from, v.luckStartRange.to]), [
    ['00:00', '00:59', 'Canh Thìn', 'Bính Tý', 21, 4, 'Thiên Lương', '1997-10-07', '1997-10-12'],
    ['23:00', '23:59', 'Tân Tỵ', 'Mậu Tý', 22, 4, 'Vũ Khúc, Phá Quân', '1997-06-14', '1997-06-19'],
  ]);
});

test('so giờ: ca 4, giờ mặt trời thật lệch canh đồng hồ', () => {
  const r = soGio('1990-11-03', ['thin'], { lat: 21.03, lng: 105.85 });
  assert.deepEqual([r.same.year, r.same.month, r.same.day, r.same.useTop, r.same.menh, r.same.menhMains], ['Canh Ngọ', 'Bính Tuất', 'Nhâm Thân', 'Kim', 'Ngọ', ['Tử Vi']]);
  assert.deepEqual(r.variants.map((v) => [v.minuteRange.from, v.minuteRange.to, v.solarRange.from, v.solarRange.to, v.pillars.hour, v.luckStartRange.from, v.luckStartRange.to]), [
    ['07:00', '08:40', '07:19', '08:59', 'Giáp Thìn', '1992-05-18', '1992-05-26'],
    ['08:41', '08:59', '09:00', '09:18', 'Ất Tỵ', '1992-05-16', '1992-05-17'],
  ]);
});

test('so giờ: ca 5, đầu vào biên và thiếu giới tính', () => {
  for (const hours of [['ty_som', 'suu', 'dan', 'mao', 'thin'], [], ['khong_co'], undefined]) assert.throws(() => soGio('1990-05-15', hours), InputError);
  assert.equal(soGio('1990-05-15', ['mao', 'mao', 'thin', 'ty', 'dan']).variants.length, 4);
  const r = soGio('1990-05-15', ['mao', 'thin', 'ty'], { gender: undefined });
  assert.deepEqual(r.variants.map((v) => [v.pillars.hour, v.menh, v.menhMains.join(', ')]), [['Kỷ Mão', 'Dần', 'Liêm Trinh'], ['Canh Thìn', 'Sửu', 'Thiên Cơ'], ['Tân Tỵ', 'Tý', 'Phá Quân']]);
  for (const v of r.variants) assert.deepEqual([v.luckDir, v.firstLuck, v.luckStartRange], [null, null, null]);
  for (const k of ['luckDir', 'firstLuck']) assert.ok(!(k in r.same) && !r.diffKeys.includes(k), k);
});

test('so giờ: dưới 18 ẩn cách cục; same và diffKeys so trên field, không so văn bản', () => {
  const hours = ['mao', 'thin', 'ty', 'ngo'], young = soGio('2015-05-15', hours), grown = soGio('2015-05-15', hours, {}, { y: 2040, m: 1, d: 1 });
  assert.ok(young.variants.every((v) => v.cach === null) && !('cach' in young.same) && !young.diffKeys.includes('cach'));
  assert.ok(grown.variants.some((v) => v.cach?.id && v.cach.name));
  for (const r of [young, grown, soGio('1987-02-04', ['than'], { gender: undefined })]) {
    const at = (v, k) => (k in v.pillars ? v.pillars[k] : v[k]);
    for (const [k, x] of Object.entries(r.same)) for (const v of r.variants) assert.deepEqual(at(v, k), x, k);
    for (const k of r.diffKeys) assert.ok(new Set(r.variants.map((v) => JSON.stringify(at(v, k)))).size > 1, k);
    for (const t of [...r.notes, ...HOUR_SLOTS.map((s) => s.label)]) assert.ok(!STRONG.test(t), t);
  }
});

// T3-2. Ngày dương dưới đây ứng với âm lịch 3/1/1984 (lá A) và 3/3/1984 (lá B, C).
const T32 = { A: ['1984-02-04', '06:00', 'female', 3, 1], B: ['1984-04-03', '18:00', 'male', 3, 3], C: ['1984-04-03', '12:00', 'male', 3, 3] };
const t32 = (k, over = {}) => {
  const [date, time, gender, day, month] = T32[k], rep = buildReport({ date, time, gender, ...over }, { tuviSchool: 'vn' }), a = analyzeTuVi(rep.east.systems[1].data);
  assert.deepEqual([rep.birth.lunar.day, rep.birth.lunar.month, rep.birth.lunar.year], [day, month, 1984]);
  const year = (y) => interpret(rep, NOW, { from: y, count: 1 }).years[0], text = (y) => { const s = year(y).paras.map((p) => p.text).join(' '); assert.doesNotMatch(s, STRONG, s); assert.doesNotMatch(s, BAD, s); return s; };
  return { a, v: (y) => yearTuVi(a, y), text };
};
const san = (b, id, name, stars) => ({ b, id, name, stars }), LL = /Lộc của năm gặp Lộc/, TWIN = /Kỵ của năm trùng chỗ/, FACE = /Kỵ của năm đối diện/;
/** Điểm năm dựng lại chỉ từ các thành phần cũ, để chắc tripleHoa không cộng điểm. */
const scoreOf = (a, v) => v.spots.reduce((s, [b, w]) => s + (w / v.spots.reduce((x, q) => x + q[1], 0)) * a.T[b], 0) + v.ev.reduce((s, e) => s + { loc: 0.7, quyen: 0.45, khoa: 0.45, ky: -0.75 }[e.k] * e.n, 0) - (v.twin ? 0.25 : v.face ? 0.12 : 0) + (v.ll ? 0.2 : 0) - 0.12 * v.satHit.length;

test('T3-2: Tứ Hóa chồng ba tầng trong năm xem, ca 1 đến 7', () => {
  const A = t32('A'), B = t32('B'), C = t32('C'), liem = ['Liêm Trinh', 'Liêm Trinh', 'Liêm Trinh'];
  // 1. Tam Lộc: thay câu gặp Lộc, vẫn giữ câu trùng Kỵ
  let v = A.v(2014), s = A.text(2014);
  assert.equal(v.o.age, 31); assert.deepEqual(v.tripleHoa, { loc: san(3, 'quan_loc', 'Quan Lộc', ['Liêm Trinh', 'Phá Quân', 'Liêm Trinh']), ky: null });
  assert.match(s, /\(Tam Lộc\)/); assert.doesNotMatch(s, /Tam Kỵ/); assert.doesNotMatch(s, LL); assert.match(s, TWIN); assert.ok(Math.abs(v.v - scoreOf(A.a, v)) < 1e-9);
  // 2. Tam Kỵ: thay câu trùng Kỵ
  v = B.v(2029); s = B.text(2029);
  assert.equal(v.o.age, 46); assert.deepEqual(v.tripleHoa, { loc: null, ky: san(1, 'thien_di', 'Thiên Di', ['Thái Dương', 'Thái Âm', 'Văn Khúc']) });
  assert.match(s, /\(Tam Kỵ\)/); assert.doesNotMatch(s, /Tam Lộc/); assert.doesNotMatch(s, TWIN); assert.doesNotMatch(s, FACE); assert.ok(Math.abs(v.v - scoreOf(B.a, v)) < 1e-9);
  // 3. Cả hai cùng năm
  v = A.v(2004); s = A.text(2004);
  assert.equal(v.o.age, 21); assert.deepEqual(v.tripleHoa, { loc: san(3, 'quan_loc', 'Quan Lộc', liem), ky: san(8, 'tu_tuc', 'Tử Tức', ['Thái Dương', 'Thái Dương', 'Thái Dương']) });
  assert.match(s, /Quan Lộc \(Tam Lộc\)/); assert.match(s, /Tử Tức \(Tam Kỵ\)/); for (const re of [LL, TWIN, FACE]) assert.doesNotMatch(s, re);
  // 4. Lộc, Lộc, Kỵ cùng cung: không bật
  assert.equal(A.v(2016).tripleHoa, null); assert.doesNotMatch(A.text(2016), /Tam (Lộc|Kỵ)/);
  // 5. Thiếu giới tính: giữ câu cũ
  const N = t32('A', { gender: undefined }); s = N.text(2014);
  assert.equal(N.v(2014).tripleHoa, null); assert.doesNotMatch(s, /Tam (Lộc|Kỵ)/); assert.match(s, LL); assert.match(s, TWIN);
  // 6. Dưới 18 tuổi: có dữ liệu, không có lời
  v = C.v(1993); s = C.text(1993);
  assert.equal(v.o.age, 10); assert.deepEqual(v.tripleHoa, { loc: san(3, 'no_boc', 'Nô Bộc', ['Liêm Trinh', 'Liêm Trinh', 'Phá Quân']), ky: null });
  assert.doesNotMatch(s, /Tam (Lộc|Kỵ)/); assert.doesNotMatch(s.replace('Trong nghề, chỗ hai cách xem', ''), /nghề|tiền bạc|đôi lứa|cách cục/i); // "Trong nghề" là thành ngữ trong câu đối chiếu hai môn
  // 7. Trước khi sinh
  assert.equal(A.v(1983).o.age, 0); assert.equal(A.v(1983).tripleHoa, null);
});

test('T3-2: tự hóa hướng tâm trong câu phi hóa, ca 8 và 9', () => {
  const phi = (k, id) => { const r = readPalace(t32(k).a, id), q = r.paras.filter((p) => p.refs.includes('tv.phi_hoa')); assert.equal(q.length, 1); assert.doesNotMatch(q[0].text, STRONG); assert.doesNotMatch(q[0].text, BAD); return { c: r.centripetal, s: q[0].text }; };
  const ky = phi('B', 'menh'); // Tân Mùi: Văn Xương hóa Kỵ ở Sửu
  assert.deepEqual(ky.c, { loc: false, ky: true }); assert.match(ky.s, /Hóa Kỵ bật thẳng sang cung đối là Thiên Di \(tự hóa hướng tâm\)/); assert.equal(ky.s.split('tự hóa hướng tâm').length, 2);
  const loc = phi('A', 'phu_the'); // Quý Dậu: Phá Quân hóa Lộc ở Mão
  assert.deepEqual(loc.c, { loc: true, ky: false }); assert.match(loc.s, /Hóa Lộc bật thẳng sang cung đối là Quan Lộc \(tự hóa hướng tâm\)/); assert.equal(loc.s.split('tự hóa hướng tâm').length, 2);
});

test('T3-2: tần suất chồng ba tầng trên 20.000 lá số không quá 5%/năm', (t) => {
  let s = 11; const R = () => ((s = (s * 48271) % 2147483647) / 2147483647), I = (a, b) => a + Math.floor(R() * (b - a + 1)), N = 20000, n = { loc: 0, ky: 0, any: 0 };
  for (let i = 0; i < N; i++) {
    const year = I(1940, 2024), c = calcTuVi({ lunar: { year, month: I(1, 12), day: I(1, 30), leap: false }, h: I(0, 11), gender: R() < 0.5 ? 'male' : 'female' }, { school: 'vn' });
    const first = c.palaces.find((p) => p.id === 'menh').daiHan[0], x = yearTuVi(analyzeTuVi(c), year + I(first, first + 89) - 1).tripleHoa; // một năm trong 9 đại hạn đầu
    if (x) { n.any++; if (x.loc) n.loc++; if (x.ky) n.ky++; }
  }
  const pct = (k) => +((100 * n[k]) / N).toFixed(2); t.diagnostic(`Tam Lộc ${pct('loc')}%, Tam Kỵ ${pct('ky')}%, một trong hai ${pct('any')}%`);
  assert.ok(pct('any') <= 5 && pct('loc') > 1 && pct('ky') > 1);
});
