// Thần số học: hệ Pythagoras (hai cách tính đường đời), cách của Phillips, và Chaldean cho tên.
import { D05, item } from './util.js';
import { isoDate } from './time.js';

const digits = (n) => String(n).split('').reduce((s, c) => s + +c, 0);
export function reduce(n, keep = true) { while (n > 9 && !(keep && D05.master_numbers.includes(n))) n = digits(n); return n; }
const ref = (n) => 'num.' + n;
const PYTH = D05.letter_mapping_pythagorean;
const CHAL = { A: 1, I: 1, J: 1, Q: 1, Y: 1, B: 2, K: 2, R: 2, C: 3, G: 3, L: 3, S: 3, D: 4, M: 4, T: 4, E: 5, H: 5, N: 5, X: 5, U: 6, V: 6, W: 6, O: 7, Z: 7, F: 8, P: 8 };
export const plainName = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'D').toUpperCase().replace(/[^A-Z ]/g, ' ').trim().split(/\s+/).filter(Boolean);
/** Theo docs/06: trong tên tiếng Việt, Y luôn tính là nguyên âm. */
export const isVowel = (w, i) => 'AEIOUY'.includes(w[i]);

export function lifePaths({ y, m, d }) {
  const comp = reduce(reduce(m) + reduce(d) + reduce(y)), raw = digits(y) + digits(m) + digits(d), straight = reduce(raw);
  let ph = raw; while (ph > 11 && ph !== 22) ph = digits(ph);
  return { component: comp, straight, raw, phillips: ph === 22 ? '22/4' : String(ph) };
}
export function pinnacles({ y, m, d }) {
  const M = reduce(m, false), D = reduce(d, false), Y = reduce(y, false), lp = reduce(lifePaths({ y, m, d }).component, false), p1 = reduce(M + D), p2 = reduce(D + Y), a = 36 - lp, c1 = Math.abs(M - D), c2 = Math.abs(D - Y);
  const val = [p1, p2, reduce(p1 + p2), reduce(M + Y)], ch = [c1, c2, Math.abs(c1 - c2), Math.abs(M - Y)], to = [a, a + 9, a + 18, null], from = [0, a + 1, a + 10, a + 19];
  return val.map((v, i) => ({ index: i + 1, value: v, challenge: ch[i], from: from[i], to: to[i] }));
}
export const personalYear = (b, year) => reduce(reduce(b.m, false) + reduce(b.d, false) + reduce(year, false), false);
export const personalMonth = (b, year, month) => reduce(personalYear(b, year) + month, false);
export const personalDay = (b, date) => reduce(personalMonth(b, date.y, date.m) + date.d, false);

export function nameNumbers(fullName) {
  const words = plainName(fullName), sum = (f, map) => reduce(words.reduce((s, w) => s + reduce([...w].reduce((t, c, i) => t + (f(w, i) ? map[c] : 0), 0)), 0));
  return { words, expression: sum(() => true, PYTH), soul: sum(isVowel, PYTH), personality: sum((w, i) => !isVowel(w, i), PYTH), chaldean: reduce(words.reduce((s, w) => s + [...w].reduce((t, c) => t + CHAL[c], 0), 0)) };
}
const LINES = [['1-2-3', 'cột trái'], ['4-5-6', 'cột giữa'], ['7-8-9', 'cột phải'], ['1-4-7', 'hàng dưới'], ['2-5-8', 'hàng giữa'], ['3-6-9', 'hàng trên'], ['1-5-9', 'đường chéo'], ['3-5-7', 'đường chéo']];
export function birthGrid({ y, m, d }) {
  const count = Array(10).fill(0); for (const c of `${d}${m}${y}`) count[+c]++;
  return { count, full: LINES.filter(([l]) => l.split('-').every((x) => count[+x])), empty: LINES.filter(([l]) => l.split('-').every((x) => !count[+x])) };
}

export function calcNumerology(b, fullName) {
  const lp = lifePaths(b), pin = pinnacles(b), grid = birthGrid(b), nm = fullName ? nameNumbers(fullName) : null, dm = `${b.d}/${b.m}/${b.y}`;
  const core = [
    item('Đường đời', String(lp.component), `Rút gọn riêng ngày ${reduce(b.d)}, tháng ${reduce(b.m)}, năm ${reduce(b.y)} rồi cộng, giữ 11, 22, 33`, ['numidx.life_path', ref(lp.component)]),
    item('Đường đời, cộng thẳng', String(lp.straight), `Cộng mọi chữ số của ${dm} được ${lp.raw}${lp.straight !== lp.component ? '. Hai cách ra số khác nhau, xem mục Ca đặc biệt' : ''}`, ['numidx.life_path', ref(lp.straight)]),
    item('Con số chủ đạo kiểu Phillips', lp.phillips, `Tổng ${lp.raw}, rút gọn về 2 đến 11 hoặc 22/4. Cách này giữ số 10`, ['numidx.phillips', ref(lp.phillips === '22/4' ? 22 : +lp.phillips === 10 ? 1 : +lp.phillips)]),
    item('Số ngày sinh', String(reduce(b.d)), `Rút gọn ngày ${b.d}`, ['numidx.birthday', ref(reduce(b.d))]),
    item('Số thái độ', String(reduce(b.d + b.m, false)), `Ngày ${b.d} cộng tháng ${b.m}`, ['numidx.attitude', ref(reduce(b.d + b.m, false))]),
  ];
  const secs = [{ id: 'ts_goc', title: 'Các chỉ số từ ngày sinh', note: '', items: core }];
  if (nm) secs.push({ id: 'ts_ten', title: 'Các chỉ số từ tên', note: `Tên không dấu: ${nm.words.join(' ')}. Chữ Y tính là nguyên âm.`, items: [
    item('Sứ mệnh', String(nm.expression), 'Tổng mọi chữ cái theo bảng Pythagoras, rút gọn từng từ trước', ['numidx.expression', ref(nm.expression)]),
    item('Linh hồn', String(nm.soul), 'Chỉ cộng nguyên âm', ['numidx.soul', ref(nm.soul)]),
    item('Nhân cách', String(nm.personality), 'Chỉ cộng phụ âm', ['numidx.personality', ref(nm.personality)]),
    item('Trưởng thành', String(reduce(lp.component + nm.expression)), 'Đường đời cộng Sứ mệnh', ['numidx.maturity', ref(reduce(lp.component + nm.expression))]),
    item('Tên theo Chaldean', String(nm.chaldean), 'Bảng chữ cái Chaldean dùng số 1 đến 8', ['numidx.chaldean', ref(nm.chaldean)]),
  ] });
  secs.push({ id: 'ts_bieudo', title: 'Biểu đồ ngày sinh', note: 'Đếm số lần mỗi chữ số xuất hiện trong ngày sinh.', items: [
    item('Số có mặt', [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((i) => grid.count[i]).map((i) => `${i}×${grid.count[i]}`).join(', '), `Lấy từ ${dm}, bỏ số 0`, 'numidx.grid'),
    item('Số vắng mặt', [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((i) => !grid.count[i]).join(', ') || 'không có', 'Các chữ số không xuất hiện', 'numidx.grid'),
    item('Mũi tên đủ ba số', grid.full.map((l) => `${l[0]} (${l[1]})`).join(', ') || 'không có', 'Ba ô thẳng hàng đều có số', 'numidx.arrows'),
    item('Mũi tên trống', grid.empty.map((l) => `${l[0]} (${l[1]})`).join(', ') || 'không có', 'Ba ô thẳng hàng đều trống', 'numidx.arrows'),
  ] });
  secs.push({ id: 'ts_dinh', title: 'Bốn đỉnh cao và thử thách', note: '', items: pin.map((p) => item(`Đỉnh ${p.index} (${p.to ? `${p.from}–${p.to}` : `từ ${p.from}`} tuổi)`, `Đỉnh ${p.value}, thử thách ${p.challenge}`, p.index === 1 ? 'Kết thúc ở tuổi 36 trừ số đường đời' : 'Mỗi đỉnh giữa dài 9 năm', ['numidx.pinnacle', ref(p.value), 'numidx.challenge'])) });
  return { lifePath: lp, pinnacles: pin, grid, name: nm, sections: secs };
}
export function numerologyTiming(b, date) {
  const py = personalYear(b, date.y), pm = personalMonth(b, date.y, date.m), pd = personalDay(b, date), before = date.m < b.m || (date.m === b.m && date.d < b.d);
  const items = [item(`Năm cá nhân ${date.y}`, String(py), `Ngày sinh + tháng sinh + năm ${date.y}, rút gọn. Đổi vào 01/01`, ['numidx.personal_year', ref(py)])];
  if (before) items.push(item('Năm cá nhân, tính từ sinh nhật', String(personalYear(b, date.y - 1)), `Phái đổi số vào sinh nhật thì hiện vẫn dùng năm ${date.y - 1}`, ['numidx.personal_year', ref(personalYear(b, date.y - 1))]));
  items.push(item(`Tháng cá nhân ${date.m}`, String(pm), `Năm cá nhân ${py} + tháng ${date.m}`, ['numidx.personal_month', ref(pm)]), item('Ngày cá nhân', String(pd), `Tháng cá nhân ${pm} + ngày ${date.d}`, ['numidx.personal_day', ref(pd)]));
  return { id: 'ts_han', title: `Thần số học tại ngày ${isoDate(date)}`, note: '', items };
}
