// So engine với iztro và lunar-javascript, cộng các ca khó cố định.
import test from 'node:test';
import assert from 'node:assert/strict';
import iz from 'iztro';
import lj from 'lunar-javascript';
import * as T from '../src/core/time.js';
import { calcBazi, tenGod, lifeStage, voidBranches, dayPillarOf, cachCucOf } from '../src/core/bazi.js';
import { calcTuVi, tuviTiming, yearOverlay } from '../src/core/tuvi.js';
import { dayInfo } from '../src/core/trachnhat.js';
import { D10, palaceOf, maiHoaByNumbers, lucHao } from '../src/core/kinhdich.js';
import { calcWestern, houseCusps, longitude, transits } from '../src/core/western.js';
import { lifePaths, pinnacles, nameNumbers } from '../src/core/numerology.js';
import { buildReport, buildTiming, makeBirth, InputError } from '../src/core/report.js';
import { CAN, CHI, pillarName } from '../src/core/util.js';

const { astro } = iz, { Solar, LunarUtil } = lj;
const G = '甲乙丙丁戊己庚辛壬癸', Z = '子丑寅卯辰巳午未申酉戌亥';
// Bộ sinh số cố định để lần chạy nào cũng giống nhau
let seed = 20261227; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648), ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const hz = (p) => G[p.can] + Z[p.chi];

test('âm lịch UTC+8 khớp lunar-javascript, 1930-2050', () => {
  for (let i = 0; i < 4000; i++) { const d = T.fromJdn(ri(T.jdn(1930, 1, 1), T.jdn(2050, 12, 31))), a = T.solarToLunar(d, 8), b = Solar.fromYmd(d.y, d.m, d.d).getLunar(); assert.deepEqual([a.year, a.leap ? -a.month : a.month, a.day], [b.getYear(), b.getMonth(), b.getDay()], T.isoDate(d)); }
});
test('đổi âm sang dương rồi ngược lại không đổi', () => { for (let i = 0; i < 1500; i++) { const d = T.fromJdn(ri(T.jdn(1905, 1, 1), T.jdn(2095, 12, 31))); assert.deepEqual(T.lunarToSolar(T.solarToLunar(d)), d); } });

test('bốn trụ, Thập Thần, Trường Sinh, đại vận khớp lunar-javascript', () => {
  const god = { 比肩: 'Tỷ Kiên', 劫财: 'Kiếp Tài', 食神: 'Thực Thần', 伤官: 'Thương Quan', 偏财: 'Thiên Tài', 正财: 'Chính Tài', 七杀: 'Thất Sát', 正官: 'Chính Quan', 偏印: 'Thiên Ấn', 正印: 'Chính Ấn' };
  const stage = { 长生: 'Trường Sinh', 沐浴: 'Mộc Dục', 冠带: 'Quan Đới', 临官: 'Lâm Quan', 帝旺: 'Đế Vượng', 衰: 'Suy', 病: 'Bệnh', 死: 'Tử', 墓: 'Mộ', 绝: 'Tuyệt', 胎: 'Thai', 养: 'Dưỡng' };
  for (let i = 0; i < 1500; i++) {
    const c = { y: ri(1930, 2040), m: ri(1, 12), d: ri(1, 28), h: ri(0, 23), mi: ri(0, 59) }, g = i % 2 ? 'male' : 'female';
    const b = calcBazi({ utc: Date.UTC(c.y, c.m - 1, c.d, c.h, c.mi) - 480 * 6e4, clock: c, solarClock: null, hourKnown: true, gender: g });
    const e = Solar.fromYmdHms(c.y, c.m, c.d, c.h, c.mi, 0).getLunar().getEightChar(); e.setSect(1); const tag = JSON.stringify(c);
    assert.equal([b.P.year, b.P.month, b.P.day, b.P.hour].map(hz).join(' '), [e.getYear(), e.getMonth(), e.getDay(), e.getTime()].join(' '), tag);
    assert.equal(b.pillars[0].god, god[e.getYearShiShenGan()]); assert.equal(b.pillars[3].god, god[e.getTimeShiShenGan()]);
    assert.equal(b.pillars[1].stage, stage[e.getMonthDiShi()]); assert.equal(voidBranches(b.P.day).map((x) => Z[x]).join(''), e.getDayXunKong());
    const yun = e.getYun(g === 'male' ? 1 : 0, 2); assert.equal(hz(b.luck.list[0].p), yun.getDaYun()[1].getGanZhi(), tag); assert.equal(b.luck.forward, yun.isForward());
    assert.ok(Math.abs(b.luck.startAge - (yun.getStartYear() + yun.getStartMonth() / 12 + yun.getStartDay() / 365)) < 0.06, tag);
  }
});

const VN = { 紫微: 'Tử Vi', 天机: 'Thiên Cơ', 太阳: 'Thái Dương', 武曲: 'Vũ Khúc', 天同: 'Thiên Đồng', 廉贞: 'Liêm Trinh', 天府: 'Thiên Phủ', 太阴: 'Thái Âm', 贪狼: 'Tham Lang', 巨门: 'Cự Môn', 天相: 'Thiên Tướng', 天梁: 'Thiên Lương', 七杀: 'Thất Sát', 破军: 'Phá Quân', 左辅: 'Tả Phụ', 右弼: 'Hữu Bật', 文昌: 'Văn Xương', 文曲: 'Văn Khúc', 天魁: 'Thiên Khôi', 天钺: 'Thiên Việt', 禄存: 'Lộc Tồn', 天马: 'Thiên Mã', 擎羊: 'Kình Dương', 陀罗: 'Đà La', 火星: 'Hỏa Tinh', 铃星: 'Linh Tinh', 地劫: 'Địa Kiếp', 地空: 'Địa Không', 封诰: 'Phong Cáo', 孤辰: 'Cô Thần', 龙池: 'Long Trì', 红鸾: 'Hồng Loan', 月德: 'Nguyệt Đức', 天福: 'Thiên Phúc', 天虚: 'Thiên Hư', 天伤: 'Thiên Thương', 三台: 'Tam Thai', 台辅: 'Thai Phụ', 天官: 'Thiên Quan', 天贵: 'Thiên Quý', 华盖: 'Hoa Cái', 天刑: 'Thiên Hình', 天哭: 'Thiên Khốc', 天使: 'Thiên Sứ', 八座: 'Bát Tọa', 天德: 'Thiên Đức', 破碎: 'Phá Toái', 天喜: 'Thiên Hỷ', 寡宿: 'Quả Tú', 天姚: 'Thiên Riêu', 凤阁: 'Phượng Các', 天才: 'Thiên Tài', 天寿: 'Thiên Thọ', 年解: 'Giải Thần', 咸池: 'Đào Hoa', 天空: 'Thiên Không', 恩光: 'Ân Quang' };
const BR = { 庙: 'Miếu', 旺: 'Vượng', 得: 'Đắc', 利: 'Lợi', 平: 'Bình', 不: 'Bất đắc', 陷: 'Hãm' }, HO = { 禄: 'Hóa Lộc', 权: 'Hóa Quyền', 科: 'Hóa Khoa', 忌: 'Hóa Kỵ' };
const TS = { 长生: 'Tràng Sinh', 沐浴: 'Mộc Dục', 冠带: 'Quan Đới', 临官: 'Lâm Quan', 帝旺: 'Đế Vượng', 衰: 'Suy', 病: 'Bệnh', 死: 'Tử', 墓: 'Mộ', 绝: 'Tuyệt', 胎: 'Thai', 养: 'Dưỡng' };
const BS = { 博士: 'Bác Sĩ', 力士: 'Lực Sĩ', 青龙: 'Thanh Long', 小耗: 'Tiểu Hao', 将军: 'Tướng Quân', 奏书: 'Tấu Thư', 飞廉: 'Phi Liêm', 喜神: 'Hỷ Thần', 病符: 'Bệnh Phù', 大耗: 'Đại Hao', 伏兵: 'Phục Binh', 官府: 'Quan Phủ' };
test('Tử Vi khớp iztro: sao, độ sáng, Tứ Hóa, các vòng, đại hạn, lưu hạn', () => {
  const bad = {}; const note = (k, x) => { (bad[k] ??= []).push(x); };
  for (let i = 0; i < 160; i++) {
    const d = { y: ri(1930, 2030), m: ri(1, 12), d: ri(1, 28) }, h = ri(0, 11), g = i % 2 ? 'male' : 'female', a = astro.bySolar(T.isoDate(d), h, g === 'male' ? '男' : '女', true, 'zh-CN');
    const c = calcTuVi({ lunar: T.solarToLunar(d, 8), h, gender: g }, { school: 'thongdung' });
    for (const p of a.palaces) {
      const b = Z.indexOf(p.earthlyBranch), q = c.byB[b];
      for (const s of [...p.majorStars, ...p.minorStars, ...p.adjectiveStars]) { const n = VN[s.name]; if (!n) continue; const x = q.stars.find((y) => y.name === n); if (!x) { note(n, [T.isoDate(d), h, g, CHI[b], CHI[c.pos[n]]]); continue; } if (s.brightness && x.bright !== BR[s.brightness]) note('độ sáng ' + n, [CHI[b], x.bright, s.brightness]); if ((HO[s.mutagen] || null) !== x.hoa) note('hóa', n); }
      if (q.trangSinh !== TS[p.changsheng12]) note('tràng sinh', g); if (q.bacSi !== BS[p.boshi12]) note('bác sĩ', g); if (q.daiHan[0] !== p.decadal.range[0]) note('đại hạn', g); if (q.can !== undefined && G.indexOf(p.heavenlyStem) !== ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'].indexOf(q.can)) note('can cung', b);
      if (q.isThan !== !!p.isBodyPalace) note('thân', b); if (p.adjectiveStars.some((s) => s.name === '旬空') && !q.tuan) note('tuần', b); if (p.adjectiveStars.some((s) => ['截路', '空亡'].includes(s.name)) !== q.triet) note('triệt', b);
    }
    if (VN[a.soul] !== c.menhChu) note('mệnh chủ', [CHI[c.menh], a.soul, c.menhChu]); if (VN[a.body] !== c.thanChu) note('thân chủ', [CHI[c.yb], a.body, c.thanChu]);
    const t = tuviTiming(c, { y: 2027, m: 6, d: 15 }, 8).items, hzn = a.horoscope('2027-6-15', 0), at = (l) => t.find((x) => x.label === l).value.match(/\((\S+)\)/)[1], bi = (k) => CHI[Z.indexOf(a.palaces[k].earthlyBranch)];
    if (at('Lưu niên') !== bi(hzn.yearly.index) || at('Lưu nguyệt') !== bi(hzn.monthly.index) || at('Lưu nhật') !== bi(hzn.daily.index)) note('lưu hạn', T.isoDate(d));
  }
  assert.deepEqual(Object.fromEntries(Object.entries(bad).map(([k, v]) => [k, [v.length, v[0]]])), {});
});

test('Tử Vi phái Việt khớp lá số ví dụ công khai của saoduyen.vn (nữ, 12/6/1998, giờ Mão, xem năm 2026)', () => {
  const L = T.solarToLunar({ y: 1998, m: 6, d: 12 }), c = calcTuVi({ lunar: L, h: 3, gender: 'female' }), o = yearOverlay(c, 2026), at = (n) => CHI[c.pos[n]]; assert.equal(T.lunarText(L), '18/5/1998 âm lịch'); assert.equal(c.cucName, 'Thủy Nhị Cục'); assert.equal(c.menhChu, 'Văn Khúc'); assert.equal(c.thanChu, 'Thiên Lương');
  const want = { Tỵ: 'Thiên Đồng,Lộc Tồn,Lưu Hà,Cô Thần,Thiên Y,Phong Cáo,Thiên Riêu,Thiên Tài', Ngọ: 'Vũ Khúc,Thiên Phủ,Thiên Trù,Hữu Bật,Long Trì,Linh Tinh,Kình Dương', Mùi: 'Thái Dương,Thái Âm,Thiên Việt,Văn Xương,Văn Khúc,Nguyệt Đức,Thiên Hỷ', Thân: 'Tham Lang,Lưu Niên Văn Tinh,Thiên Mã,Tả Phụ,Phượng Các,Giải Thần,Thiên Thương,Địa Không,Thiên Hư', Thìn: 'Phá Quân,Thiên La,Đà La,Thiên Khốc', Dậu: 'Thiên Cơ,Cự Môn,Phá Toái,Thai Phụ', Mão: 'Thiên Quan,Thiên Phúc,Đào Hoa,Thiên Quý,Thiên Không', Tuất: 'Tử Vi,Thiên Tướng,Hoa Cái,Đường Phù,Thiên Sứ,Địa Võng,Hỏa Tinh', Dần: 'Liêm Trinh,Địa Kiếp', Sửu: 'Thiên Khôi,Quả Tú,Tam Thai,Bát Tọa,Quốc Ấn,Thiên Hình,Hồng Loan,Đẩu Quân', Tý: 'Thất Sát,Thiên Giải', Hợi: 'Thiên Lương,Kiếp Sát,Thiên Đức,Ân Quang,Địa Giải,Thiên Thọ' };
  let n = 0; for (const [b, list] of Object.entries(want)) for (const s of list.split(',')) { assert.equal(at(s), b, s); n++; } assert.equal(n, Object.keys(c.pos).length);
  const br = { 'Thiên Đồng': 'Đắc', 'Vũ Khúc': 'Vượng', 'Thiên Phủ': 'Miếu', 'Thái Dương': 'Đắc', 'Thái Âm': 'Đắc', 'Tham Lang': 'Đắc', 'Phá Quân': 'Đắc', 'Thiên Cơ': 'Miếu', 'Cự Môn': 'Miếu', 'Tử Vi': 'Vượng', 'Thiên Tướng': 'Vượng', 'Liêm Trinh': 'Vượng', 'Thất Sát': 'Miếu', 'Thiên Lương': 'Hãm' }; for (const [s, v] of Object.entries(br)) assert.equal(c.byB[c.pos[s]].stars.find((x) => x.name === s).bright, v, s);
  const L26 = { Tỵ: 'Lộc Tồn,Hóa Lộc', Ngọ: 'Thái Tuế,Văn Khúc,Kình Dương', Mùi: 'Hóa Khoa', Thân: 'Thiên Mã,Văn Xương,Tang Môn', Thìn: 'Đà La', Dậu: 'Hóa Quyền,Thiên Việt,Hồng Loan', Mão: 'Đào Hoa', Tuất: '', Dần: 'Bạch Hổ,Hóa Kỵ', Sửu: '', Tý: 'Thiên Khốc,Thiên Hư', Hợi: 'Thiên Khôi,Kiếp Sát' };
  for (const [b, list] of Object.entries(L26)) assert.deepEqual(o.palaces[CHI.indexOf(b)].stars.map((s) => s.name).sort(), list.split(',').filter(Boolean).map((x) => 'L.' + x).sort(), 'sao lưu ' + b);
  const foot = { Tỵ: ['Lâm Quan', 7, 'ĐV.Quan', 'LN.Phúc'], Ngọ: ['Quan Đới', 8, 'ĐV.Nô', 'LN.Điền'], Mão: ['Suy', 5, 'ĐV.Phúc', 'LN.Mệnh'], Sửu: ['Tử', 3, 'ĐV.Mệnh', 'LN.Phối'], Tý: ['Mộ', 2, 'ĐV.Huynh', 'LN.Tử'] };
  const diff = []; for (const [b, [ts, th, dv, ln]] of Object.entries(foot)) { const p = c.byB[CHI.indexOf(b)], q = o.palaces[CHI.indexOf(b)]; for (const [k, x, y] of [['tràng sinh', p.trangSinh, ts], ['tháng', q.month, th], ['đại vận', q.dai, dv], ['lưu niên', q.luu, ln]]) if (x !== y) diff.push([b, k, x, y]); } assert.deepEqual(diff, []);
});

test('Trực, thần của ngày, giờ Hoàng Đạo khớp lunar-javascript', () => {
  const O = '建除满平定执破危成收开闭', TH = ['青龙', '明堂', '天刑', '朱雀', '金匮', '天德', '白虎', '玉堂', '天牢', '玄武', '司命', '勾陈'];
  for (let i = 0; i < 1500; i++) {
    const d = T.fromJdn(ri(T.jdn(1990, 1, 1), T.jdn(2045, 1, 1))), info = dayInfo(d, 8), L = Solar.fromYmdHms(d.y, d.m, d.d, 12, 0, 0).getLunar();
    assert.equal(hz(info.day), L.getDayInGanZhi()); assert.equal(O[info.truc.index], L.getZhiXing(), T.isoDate(d)); assert.equal(TH[info.than.index], L.getDayTianShen());
    const lib = L.getTimes().slice(0, 12).filter((t) => t.getTianShenType() === '黄道').map((t) => t.getZhi()).sort().join(''); assert.equal(info.hours.map((h) => Z[CHI.indexOf(h.chi)]).sort().join(''), lib);
  }
});

test('Kinh Dịch: 64 quẻ đủ, 8 cung mỗi cung 8 quẻ, ví dụ cố định', () => {
  const cnt = {}; for (const h of D10.hexagrams) { const b = D10.trigrams[h.lower - 1].lines + D10.trigrams[h.upper - 1].lines, p = palaceOf(b).palace.name_vi; cnt[p] = (cnt[p] || 0) + 1; }
  assert.deepEqual(Object.values(cnt), Array(8).fill(8));
  const m = maiHoaByNumbers(1, 1, 1); assert.equal(m.main.name_vi, 'Thuần Càn'); assert.equal(m.changed.name_vi, 'Thiên Phong Cấu'); assert.equal(m.mutual.name_vi, 'Thuần Càn');
  // Ví dụ kinh điển của Thiệu Ung: năm Thìn, tháng 12, ngày 17, giờ Thân, quẻ Trạch Hỏa Cách biến Trạch Sơn Hàm, hỗ Thiên Phong Cấu
  const q = maiHoaByNumbers(5 + 12 + 17, 5 + 12 + 17 + 9, 5 + 12 + 17 + 9); assert.deepEqual([q.main.name_vi, q.changed.name_vi, q.mutual.name_vi, q.moving], ['Trạch Hỏa Cách', 'Trạch Sơn Hàm', 'Thiên Phong Cấu', 1]);
  const l = lucHao([7, 7, 7, 7, 7, 7], { y: 2026, m: 12, d: 27 }); assert.deepEqual(l.lines.map((x) => x.chi), ['Tý', 'Dần', 'Thìn', 'Ngọ', 'Thân', 'Tuất']); assert.deepEqual(l.lines.map((x) => x.lucThan), ['Tử Tôn', 'Thê Tài', 'Phụ Mẫu', 'Quan Quỷ', 'Huynh Đệ', 'Phụ Mẫu']); assert.equal(l.palace.the, 6);
});

test('Chiêm tinh: Placidus đúng định nghĩa, điểm phân, góc chiếu đúng độ', () => {
  const eq = T.solarTermTime(0, 2026); assert.ok(Math.abs(((longitude('Sun', eq) + 180) % 360) - 180) < 1e-4);
  for (let i = 0; i < 200; i++) {
    const lat = ri(-55, 55), c = calcWestern({ utc: Date.UTC(ri(1950, 2030), ri(0, 11), ri(1, 28), ri(0, 23)), hourKnown: true, lat, lng: ri(-179, 179), clock: { y: 2000, m: 1, d: 1 } }), cu = houseCusps(c.angles, lat, 'placidus');
    let sum = 0; for (let k = 0; k < 12; k++) { const w = (cu[(k + 1) % 12] - cu[k] + 360) % 360; assert.ok(w > 5 && w < 80, `nhà ${k + 1} rộng ${w}`); sum += w; } assert.ok(Math.abs(sum - 360) < 1e-6);
    const sun = c.points.find((p) => p.id === 'Sun'); assert.equal(c.sect === 'day', sun.lon !== c.angles.asc && houseCusps(c.angles, lat, 'equal') && ((sun.lon - c.angles.asc + 360) % 360) >= 180);
  }
  const c = calcWestern({ utc: Date.UTC(1995, 10, 5, 1, 35), hourKnown: true, lat: 13.78, lng: 109.22, clock: { y: 1995, m: 11, d: 5 } }), tr = transits(c, Date.UTC(2026, 0, 1), Date.UTC(2027, 0, 1)); assert.ok(tr.length > 20);
  for (const t of tr) { const n = t.natal === 'asc' ? c.angles.asc : t.natal === 'mc' ? c.angles.mc : c.points.find((p) => p.id === t.natal).lon, d = Math.abs(((longitude(t.transit, t.at) - n + 540) % 360) - 180); assert.ok(Math.abs(d - t.aspect.angle) < 1e-3, JSON.stringify([t.transit, t.natal, d])); }
});

test('Thần số học: các ví dụ trong docs/07 và bảng tên', () => {
  const lp = (y, m, d) => { const x = lifePaths({ y, m, d }); return [x.component, x.straight]; };
  assert.deepEqual(lp(1989, 11, 29), [4, 4]); assert.deepEqual(lp(1990, 10, 19), [3, 3]); assert.deepEqual(lp(1989, 2, 11), [22, 4]); assert.deepEqual(lp(1981, 9, 29), [3, 3]);
  assert.equal(lifePaths({ y: 1990, m: 8, d: 1 }).phillips, '10'); assert.equal(lifePaths({ y: 1982, m: 1, d: 1 }).phillips, '22/4');
  const p = pinnacles({ y: 1990, m: 8, d: 1 }); assert.equal(p[0].to, 36 - 1); assert.equal(p[3].to, null);
  assert.deepEqual(nameNumbers('Đỗ Mỹ').words, ['DO', 'MY']);
});

test('ca đặc biệt chỉ hiện khi kết quả khác nhau', () => {
  const ids = (i) => buildReport(i).cases.map((c) => c.id), HN = { lat: 21.03, lng: 105.85 }, SG = { lat: 10.78, lng: 106.7 };
  assert.deepEqual(ids({ date: '1993-06-20', time: '10:00', gender: 'male', ...HN }), []);
  assert.ok(ids({ date: '1995-11-05', time: '08:35', lat: 13.78, lng: 109.22 }).includes('gio_mat_troi'));
  assert.ok(ids({ date: '1970-03-10', time: '09:20', ...SG }).includes('gio_lich_su')); assert.ok(!ids({ date: '1970-03-10', time: '09:20', ...HN }).includes('gio_lich_su'));
  assert.ok(ids({ date: '1985-02-10', time: '07:30', ...HN }).includes('lich_viet_trung')); assert.ok(ids({ date: '1985-04-10', time: '07:30', ...HN }).includes('thang_nhuan'));
  assert.ok(ids({ date: '1990-08-01', time: '23:30', ...HN }).includes('gio_ty_muon')); assert.ok(ids({ date: '1999-02-04' }).includes('ngay_giao_tiet'));
  assert.ok(ids({ date: '1950-07-01', time: '09:30', ...HN }).includes('mui_gio')); assert.ok(ids({ date: '1970-05-05', time: '10:10', ...HN }).includes('tu_hoa'));
  for (const c of buildReport({ date: '1985-02-10', time: '23:30', ...SG }).cases) { assert.equal(c.options.filter((o) => o.used).length, 1, c.id); assert.ok(new Set(c.options.map((o) => o.result)).size > 1, c.id); }
});
test('Tết hai miền năm 1968 và Lập Xuân 2027 theo giờ Việt Nam', () => {
  assert.equal(T.lunarText(buildReport({ date: '1968-01-29', lat: 21, lng: 105.8 }).birth.lunar), '1/1/1968 âm lịch'); assert.equal(T.lunarText(buildReport({ date: '1968-01-30', lat: 10.8, lng: 106.7 }).birth.lunar), '1/1/1968 âm lịch');
  const y = (t) => pillarName(buildReport({ date: '2027-02-04', time: t }).east.systems[0].data.P.year); assert.equal(y('08:30'), 'Bính Ngọ'); assert.equal(y('09:00'), 'Đinh Mùi');
});
test('hai trường phái tách riêng, không có điểm tổng', () => {
  const r = buildReport({ date: '1995-11-05', time: '08:35', gender: 'female', lat: 13.78, lng: 109.22, name: 'Nguyễn An' }), t = buildTiming(r, '2026-12-27');
  assert.deepEqual(r.east.systems.map((s) => s.id), ['bazi', 'tuvi']); assert.deepEqual(r.west.systems.map((s) => s.id), ['western', 'numerology']);
  const all = JSON.stringify([r.east.systems.map((s) => s.sections), r.west.systems.map((s) => s.sections), t]); assert.ok(!/opportunity|volatility|score/i.test(all));
  for (const s of [...r.east.systems, ...r.west.systems].flatMap((x) => x.sections)) for (const i of s.items) { assert.ok(i.how, `${s.id} ${i.label} thiếu cách tính`); assert.ok(!/undefined|NaN|null/.test(i.value + i.how), JSON.stringify(i)); }
});
test('từ chối dữ liệu sai', () => { for (const i of [{ date: '1995-02-30' }, { date: '1800-01-01' }, { date: '1995-01-01', time: '25:00' }, { date: 'abc' }, { date: '1995-01-01', gender: 'x' }, { date: '1995-01-01', lat: 200, lng: 1 }]) assert.throws(() => buildReport(i), InputError); });
void tenGod; void lifeStage; void dayPillarOf; void LunarUtil;

test('sinh ở nơi dùng lịch Trung Quốc thì âm lịch tính theo UTC+8, ở Việt Nam thì UTC+7', () => {
  const f = (timezone) => makeBirth({ date: '1985-02-15', time: '12:00', timezone }).lunar; assert.deepEqual([f('Asia/Hong_Kong').month, f('Asia/Ho_Chi_Minh').month], [12, 1]); // Tết 1985: Việt Nam 21/1, Trung Quốc 20/2
});

test('giờ mặt trời rơi sang canh khác thì báo rõ cả Bát Tự lẫn Tử Vi', () => {
  const r = buildReport({ date: '1995-11-05', time: '08:50', gender: 'female', lat: 21.03, lng: 105.85 }, {}), c = r.cases.find((x) => x.ref === 'case.gio_mat_troi'); assert.ok(c); assert.deepEqual(c.affects, ['bazi', 'tuvi']); assert.equal(c.options.length, 4); assert.notEqual(c.options[2].result, c.options[3].result);
});

// ---------- T1-4: cách cục một nguồn ----------
// [ca, ngày giờ, tứ trụ, id, can, lo, bien]
const CACH_CA = [
  ['1a', '1990-06-12 16:00', 'Canh Ngọ, Nhâm Ngọ, Mậu Thân, Canh Thân', 'duong_nhan_cach', 'Kỷ', false, false],
  ['1b', '1990-06-12 08:00', 'Canh Ngọ, Nhâm Ngọ, Mậu Thân, Bính Thìn', 'thien_an_cach', 'Bính', true, false],
  ['1c', '1990-06-12 10:00', 'Canh Ngọ, Nhâm Ngọ, Mậu Thân, Đinh Tỵ', 'chinh_an_cach', 'Đinh', true, false],
  ['1d', '1998-06-10 20:00', 'Mậu Dần, Mậu Ngọ, Mậu Tý, Nhâm Tuất', 'chinh_an_cach', 'Đinh', false, false],
  ['2a', '1990-01-13 12:00', 'Kỷ Tỵ, Đinh Sửu, Mậu Dần, Mậu Ngọ', 'nguyet_kiep_cach', 'Kỷ', true, false],
  ['2b', '1990-01-13 18:00', 'Kỷ Tỵ, Đinh Sửu, Mậu Dần, Tân Dậu', 'thuong_quan_cach', 'Tân', true, true],
  ['2c', '1990-01-13 22:00', 'Kỷ Tỵ, Đinh Sửu, Mậu Dần, Quý Hợi', 'chinh_tai_cach', 'Quý', true, false],
  ['3a', '1990-02-09 08:00', 'Canh Ngọ, Mậu Dần, Ất Tỵ, Canh Thìn', 'nguyet_kiep_cach', 'Giáp', false, false],
  ['3b', '1990-02-09 20:00', 'Canh Ngọ, Mậu Dần, Ất Tỵ, Bính Tuất', 'nguyet_kiep_cach', 'Giáp', false, true],
  ['4a', '1995-04-13 12:00', 'Ất Hợi, Canh Thìn, Giáp Tuất, Canh Ngọ', 'thien_tai_cach', 'Mậu', false, false],
  ['4b', '1995-04-13 18:00', 'Ất Hợi, Canh Thìn, Giáp Tuất, Quý Dậu', 'chinh_an_cach', 'Quý', true, false],
  ['4c', '1995-04-13 08:00', 'Ất Hợi, Canh Thìn, Giáp Tuất, Mậu Thìn', 'thien_tai_cach', 'Mậu', true, false],
  ['5', '1992-04-18 12:00', 'Nhâm Thân, Giáp Thìn, Giáp Tý, Canh Ngọ', 'thien_tai_cach', 'Mậu', false, true],
  ['6', '1990-02-08 12:00', 'Canh Ngọ, Mậu Dần, Giáp Thìn, Canh Ngọ', 'kien_loc_cach', 'Giáp', false, false],
];

test('cách cục: ca mẫu tính tay, Góc 1 đọc cùng một object', () => {
  for (const [ca, when, tru, id, can, lo, bien] of CACH_CA) {
    const [date, time] = when.split(' '), bz = buildReport({ date, time, gender: 'male' }).east.systems[0].data, c = bz.cachCuc;
    assert.equal(['year', 'month', 'day', 'hour'].map((n) => pillarName(bz.P[n])).join(', '), tru, ca);
    assert.deepEqual([c.id, CAN[c.can], c.lo, c.bien], [id, can, lo, bien], ca);
    assert.equal(c.godId, tenGod(bz.P.day.can, c.can).id, ca);
    assert.ok(c.reason, ca);
    assert.deepEqual(bz.views.items[0].refs, ['goc.cach_cuc', 'cachcuc.' + id], ca);
  }
});

test('cách cục: ca biên Mậu–Thìn, Thổ sinh Tỵ Ngọ, thiếu giờ', () => {
  const tru = (s) => { const [can, chi] = s.split(' '); return { can: CAN.indexOf(can), chi: CHI.indexOf(chi) }; };
  const of = (y, m, d, h) => { const c = cachCucOf({ year: tru(y), month: tru(m), day: tru(d), hour: tru(h) }, ['year', 'month', 'day', 'hour']); return [c.id, CAN[c.can], c.lo]; };
  assert.deepEqual(of('Ất Hợi', 'Canh Thìn', 'Mậu Tý', 'Canh Thân'), ['chinh_quan_cach', 'Ất', true]);
  assert.deepEqual(of('Quý Hợi', 'Canh Thìn', 'Mậu Tý', 'Canh Thân'), ['chinh_tai_cach', 'Quý', true]);
  assert.deepEqual(of('Canh Thân', 'Canh Thìn', 'Mậu Tý', 'Canh Thân'), ['nguyet_kiep_cach', 'Mậu', false]);
  assert.deepEqual(of('Canh Thân', 'Tân Tỵ', 'Mậu Tý', 'Canh Thân'), ['kien_loc_cach', 'Mậu', false]);
  assert.deepEqual(of('Canh Thân', 'Nhâm Ngọ', 'Kỷ Sửu', 'Canh Ngọ'), ['kien_loc_cach', 'Kỷ', false]);
  assert.deepEqual(of('Bính Thân', 'Giáp Ngọ', 'Kỷ Sửu', 'Canh Ngọ'), ['chinh_an_cach', 'Bính', true]);
  // Mậu–Tỵ ở bước 1: Ấn lộ, hoặc đủ hỏa cục thì lấy bản khí Bính
  assert.deepEqual(of('Đinh Mão', 'Ất Tỵ', 'Mậu Tý', 'Canh Thân'), ['chinh_an_cach', 'Đinh', true]);
  assert.deepEqual(of('Bính Tý', 'Quý Tỵ', 'Mậu Tý', 'Canh Thân'), ['thien_an_cach', 'Bính', true]);
  assert.deepEqual(of('Canh Dần', 'Tân Tỵ', 'Mậu Ngọ', 'Nhâm Tuất'), ['thien_an_cach', 'Bính', false]);
  // Lộ cả Bính lẫn Đinh thì ưu tiên Đinh
  assert.deepEqual(of('Bính Thân', 'Giáp Ngọ', 'Mậu Tý', 'Đinh Tỵ'), ['chinh_an_cach', 'Đinh', true]);
  const bz = buildReport({ date: '1990-06-12', gender: 'male' }).east.systems[0].data;
  assert.equal(bz.P.hour, null);
  assert.deepEqual([bz.cachCuc.id, CAN[bz.cachCuc.can], bz.cachCuc.lo], ['duong_nhan_cach', 'Kỷ', false]);
});
