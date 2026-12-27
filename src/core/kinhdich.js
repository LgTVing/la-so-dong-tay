// Mai Hoa Dịch Số (lập quẻ theo thời gian hoặc theo số) và Lục Hào nạp giáp (gieo xu).
import { D01, HANH, CAN, CHI, mod, m12, loadJson, item, slug, pad, canHanh, chiHanh, quaiRef } from './util.js';
import { solarToLunar, lunarText } from './time.js';
import { dayPillarOf, yearMonthPillars, voidBranches } from './bazi.js';

const D10 = loadJson('data/10_kinh_dich_64_que.json'), D12 = loadJson('data/12_loi_que_loi_hao.json');
const quai = (n) => D10.trigrams[mod(n - 1, 8)];
const byLines = (s) => D10.trigrams.find((t) => t.lines === s);
/** bits: 6 ký tự 0/1 từ hào 1 lên hào 6. */
export function hexFromLines(bits) {
  const lower = byLines(bits.slice(0, 3)), upper = byLines(bits.slice(3)), h = D10.hexagrams.find((x) => x.upper === upper.number && x.lower === lower.number);
  return { ...h, bits, upperT: upper, lowerT: lower, ref: 'que.' + pad(h.number) };
}
const flip = (bits, i) => bits.slice(0, i) + (bits[i] === '1' ? '0' : '1') + bits.slice(i + 1);
const REL = ['Thể và Dụng cùng hành (tỷ hòa)', 'Thể sinh Dụng', 'Thể khắc Dụng', 'Dụng khắc Thể', 'Dụng sinh Thể'];
const relOf = (the, dung) => { const i = mod(HANH.indexOf(dung) - HANH.indexOf(the), 5); return { id: ['ty_hoa', 'the_sinh_dung', 'the_khac_dung', 'dung_khac_the', 'dung_sinh_the'][i], name: REL[i] }; };

export function maiHoa(upperN, lowerN, moving, how) {
  const bits = quai(lowerN).lines + quai(upperN).lines, mv = mod(moving - 1, 6), main = hexFromLines(bits), changed = hexFromLines(flip(bits, mv));
  // Càn và Khôn thuần không có quẻ hỗ riêng, lấy hỗ của quẻ biến.
  const pure = [1, 2].includes(main.number), src = pure ? changed.bits : bits, mutual = hexFromLines(src.slice(1, 4) + src.slice(2, 5));
  const dungLow = mv < 3, the = dungLow ? main.upperT : main.lowerT, dung = dungLow ? main.lowerT : main.upperT, dungAfter = dungLow ? changed.lowerT : changed.upperT;
  const r1 = relOf(the.element, dung.element), r2 = relOf(the.element, dungAfter.element), theSide = dungLow ? 'trên' : 'dưới';
  return { main, mutual, changed, moving: mv + 1, the, dung, section: { id: 'mh_que', title: 'Quẻ Mai Hoa', note: 'Quẻ dùng để suy ngẫm về câu hỏi, không phải câu trả lời có hoặc không.', items: [
    item('Quẻ chủ', `${main.name_vi} ${main.hanzi}`, `${how}. Tượng: ${main.image.toLowerCase()}. Ý chính: ${main.idea}`, [main.ref, 'mh.que_chu']),
    item('Hào động', `Hào ${mv + 1}`, 'Tổng số chia 6 lấy dư', 'mh.hao_dong'),
    item('Quẻ hỗ', `${mutual.name_vi} ${mutual.hanzi}`, (pure ? 'Quẻ chủ là Càn hoặc Khôn thuần nên lấy hỗ từ quẻ biến' : 'Ghép hào 2-3-4 làm quẻ dưới, hào 3-4-5 làm quẻ trên') + `. Ý chính: ${mutual.idea}`, [mutual.ref, 'mh.que_ho']),
    item('Quẻ biến', `${changed.name_vi} ${changed.hanzi}`, `Đổi hào ${mv + 1} của quẻ chủ. Ý chính: ${changed.idea}`, [changed.ref, 'mh.que_bien']),
    item('Thể và Dụng', `Thể ${the.name_vi} (${the.element}), Dụng ${dung.name_vi} (${dung.element}): ${r1.name}`, `Quái không chứa hào động là Thể, ở đây là quẻ ${theSide}`, ['mh.the_dung', 'mh.' + r1.id, quaiRef(the.name_vi), quaiRef(dung.name_vi)]),
    item('Thể với quẻ biến', `Dụng đổi thành ${dungAfter.name_vi} (${dungAfter.element}): ${r2.name}`, 'So hành của Thể với quái mới ở vị trí Dụng', ['mh.' + r2.id, quaiRef(dungAfter.name_vi)]),
  ] } };
}
/** Lập quẻ theo năm, tháng, ngày, giờ âm lịch. clock: {y,m,d,h,mi}. */
export function maiHoaByTime(clock) {
  const l = solarToLunar(clock, 7), yb = m12(l.year + 8) + 1, hb = Math.floor(((clock.h + 1) % 24) / 2) + 1, s = yb + l.month + l.day, t = s + hb;
  return maiHoa(mod(s - 1, 8) + 1, mod(t - 1, 8) + 1, mod(t - 1, 6) + 1, `Giờ ${CHI[hb - 1]} ngày ${lunarText(l)}: số trên ${yb}+${l.month}+${l.day}=${s}, số dưới thêm giờ ${hb} thành ${t}`);
}
/** Lập quẻ theo hai hoặc ba số người dùng nghĩ ra. */
export function maiHoaByNumbers(a, b, c) {
  const mv = c ?? a + b;
  return maiHoa(mod(a - 1, 8) + 1, mod(b - 1, 8) + 1, mod(mv - 1, 6) + 1, `Số trên ${a}, số dưới ${b}, hào động từ ${mv}`);
}

// ---------- Lục Hào ----------
const NAP = { Càn: [[0, [0, 2, 4]], [8, [6, 8, 10]]], Khôn: [[1, [7, 5, 3]], [9, [1, 11, 9]]], Chấn: [[6, [0, 2, 4]], [6, [6, 8, 10]]], Tốn: [[7, [1, 11, 9]], [7, [7, 5, 3]]], Khảm: [[4, [2, 4, 6]], [4, [8, 10, 0]]], Ly: [[5, [3, 1, 11]], [5, [9, 7, 5]]], Cấn: [[2, [4, 6, 8]], [2, [10, 0, 2]]], Đoài: [[3, [5, 3, 1]], [3, [11, 9, 7]]] };
const LUC_THU = ['Thanh Long', 'Chu Tước', 'Câu Trần', 'Đằng Xà', 'Bạch Hổ', 'Huyền Vũ'];
const LUC_THAN = ['Huynh Đệ', 'Tử Tôn', 'Thê Tài', 'Quan Quỷ', 'Phụ Mẫu'];
const PALACE = (() => { // 8 cung, mỗi cung 8 quẻ
  const map = {};
  for (const t of D10.trigrams) {
    let b = t.lines + t.lines; const set = (bits, the, kind) => { map[bits] = { palace: t, the, kind }; };
    set(b, 6, 'Bát thuần');
    for (let i = 0; i < 5; i++) { b = flip(b, i); set(b, i + 1, `${['Nhất', 'Nhị', 'Tam', 'Tứ', 'Ngũ'][i]} thế`); }
    b = flip(b, 3); set(b, 4, 'Du hồn');
    b = t.lines + b.slice(3); set(b, 3, 'Quy hồn');
  }
  return map;
})();
export const palaceOf = (bits) => PALACE[bits];
const naJia = (h, i) => { const inner = i < 3, t = inner ? h.lowerT : h.upperT, [can, chis] = NAP[t.name_vi][inner ? 0 : 1]; return { can, chi: chis[i % 3] }; };
/** tosses: 6 số 6|7|8|9 từ hào 1. 6 lão âm, 7 thiếu dương, 8 thiếu âm, 9 lão dương. */
export function lucHao(tosses, date, at = null) { // at: {day, month} để dựng lại quẻ trong sách, vốn chỉ ghi can chi
  if (tosses.length !== 6 || tosses.some((x) => ![6, 7, 8, 9].includes(x))) throw new Error('Cần đủ 6 lần gieo, mỗi lần là 6, 7, 8 hoặc 9');
  const bits = tosses.map((x) => (x % 2 ? '1' : '0')).join(''), main = hexFromLines(bits), moving = tosses.flatMap((x, i) => (x === 6 || x === 9 ? [i] : []));
  const changed = moving.length ? hexFromLines(moving.reduce(flip, bits)) : null, info = PALACE[bits], ung = info.the > 3 ? info.the - 3 : info.the + 3;
  const day = at?.day || dayPillarOf(date), month = at?.month || yearMonthPillars(Date.UTC(date.y, date.m - 1, date.d, 5)).month, start = [0, 0, 1, 1, 2, 3, 4, 4, 5, 5][day.can], voids = voidBranches(day);
  const kin = (chi) => LUC_THAN[mod(HANH.indexOf(chiHanh(chi)) - HANH.indexOf(info.palace.element), 5)];
  const lines = tosses.map((x, i) => { const n = naJia(main, i), c = changed && moving.includes(i) ? naJia(changed, i) : null; return { line: i + 1, yang: x % 2 === 1, moving: moving.includes(i), can: CAN[n.can], chi: CHI[n.chi], hanh: chiHanh(n.chi), lucThan: kin(n.chi), lucThu: LUC_THU[(start + i) % 6], the: info.the === i + 1, ung: ung === i + 1, void: voids.includes(n.chi), to: c && { chi: CHI[c.chi], hanh: chiHanh(c.chi), lucThan: kin(c.chi) } }; });
  // Phục Thần: lục thân vắng mặt thì tìm ở quẻ thuần đứng đầu cung, cùng vị trí hào
  const pure = hexFromLines(info.palace.lines + info.palace.lines), hidden = tosses.map((_, i) => { const n = naJia(pure, i); return { line: i + 1, chi: CHI[n.chi], hanh: chiHanh(n.chi), lucThan: kin(n.chi), void: voids.includes(n.chi) }; });
  const judge = (h) => D12.hexagrams[h.number - 1], yao = (h, i) => judge(h).lines[i], n = moving.length;
  // Cách chọn lời để đọc theo số hào động (Chu Hy, Dịch học khải mông)
  const focus = n === 0 ? [[main, null]] : n === 1 ? [[main, moving[0]]] : n === 2 ? [[main, moving[1]], [main, moving[0]]] : n === 3 ? [[main, null], [changed, null]] : n === 4 ? [0, 1, 2, 3, 4, 5].filter((i) => !moving.includes(i)).slice(0, 2).map((i) => [changed, i]) : n === 5 ? [[changed, [0, 1, 2, 3, 4, 5].find((i) => !moving.includes(i))]] : [[changed, null]];
  const reading = { id: 'lh_loi', title: 'Lời để đọc', note: `Quẻ có ${n} hào động. ${['Không hào nào động thì đọc lời quẻ chủ.', 'Một hào động thì đọc hào ấy.', 'Hai hào động thì đọc cả hai, lấy hào trên làm chính.', 'Ba hào động thì đọc lời quẻ chủ và quẻ biến.', 'Bốn hào động thì đọc hai hào tĩnh của quẻ biến, lấy hào dưới làm chính.', 'Năm hào động thì đọc hào tĩnh còn lại của quẻ biến.', 'Sáu hào động thì đọc lời quẻ biến.'][n]} Theo Chu Hy.`, items: focus.map(([h, i]) => item(i == null ? `${h.name_vi}, lời quẻ` : `${h.name_vi}, hào ${i + 1}`, i == null ? judge(h).gist : yao(h, i).gist, `Nguyên văn: ${i == null ? judge(h).text : yao(h, i).text}`, [h.ref, 'lh.cach_doc'])) };
  return { main, changed, moving: moving.map((i) => i + 1), palace: info, day, month, lines, hidden, voids, changedChi: changed && tosses.map((_, i) => CHI[naJia(changed, i).chi]), reading, section: { id: 'lh_que', title: 'Bảng Lục Hào', note: `Ngày ${CAN[day.can]} ${CHI[day.chi]}, tháng ${CHI[month.chi]}. Dành cho người muốn tự đọc từng hào.`, items: [
    item('Quẻ chủ', `${main.name_vi} ${main.hanzi}`, `Thuộc cung ${info.palace.name_vi} (${info.palace.element}), quẻ ${info.kind}`, [main.ref, 'lh.cung_que']),
    item('Quẻ biến', changed ? `${changed.name_vi} ${changed.hanzi}` : 'Không có hào động', changed ? `Đổi các hào ${moving.map((i) => i + 1).join(', ')}` : 'Cả sáu hào đều tĩnh', [changed?.ref, 'mh.que_bien'].filter(Boolean)),
    ...lines.slice().reverse().map((l) => item(`Hào ${l.line}`, `${l.yang ? '⚊' : '⚋'} ${l.lucThan} ${l.chi} ${l.hanh} · ${l.lucThu}${l.the ? ' · Thế' : ''}${l.ung ? ' · Ứng' : ''}${l.moving ? ` · động, hóa ${l.to.lucThan} ${l.to.chi}` : ''}${l.void ? ' · Tuần Không' : ''}`, `Nạp giáp ${l.can} ${l.chi}, so hành với cung ${info.palace.name_vi} ra ${l.lucThan}`, ['lh.' + slug(l.lucThan), 'lh.' + slug(l.lucThu), l.the && 'lh.the', l.ung && 'lh.ung'].filter(Boolean))),
  ] } };
}
/** Một lần tung ba đồng xu: mặt chữ 2, mặt trơn 3. */
export const tossOnce = (rnd = Math.random) => [0, 0, 0].map(() => (rnd() < 0.5 ? 2 : 3));
export const tossCoins = (rnd = Math.random) => Array.from({ length: 6 }, () => tossOnce(rnd).reduce((a, b) => a + b, 0));
export { D10, D12 };
