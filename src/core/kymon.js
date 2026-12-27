// Kỳ Môn Độn Giáp theo giờ, cách bàn quay (chuyển bàn). Định cục theo tiết khí thật (sách bổ), kèm cách đặt nhuận để đối chiếu.
// Bảng cục lấy từ data/09. Quy tắc trực phù, trực sử đã so với ví dụ trong Kỳ Môn Pháp Khiếu, Kỳ Môn Độn Giáp Thống Tông, Nguyên Linh Kinh (tests/kymon.test.js).
import { D01, D09B, CAN, CHI, HANH, mod, m12, chiHanh, canHanh, pillarName, pillar60 } from './util.js';
import { dayPillarOf, voidBranches } from './bazi.js';
import { jdn, fromJdn, solarTermOf, solarTermTime } from './time.js';

const T9 = D09B.ky_mon_don_giap, YANG = T9.yang_yin_dun_cycle_rules.yang_dun_solar_terms, YIN = T9.yang_yin_dun_cycle_rules.yin_dun_solar_terms;
export const CUNG9 = Object.fromEntries(T9.luoshu_palaces_9.map((p) => [p.palace, { n: p.palace, quai: p.trigram, dir: p.direction, hanh: p.element }]));
/** Tám cung theo chiều kim đồng hồ, bắt đầu từ phương Bắc. Cung 5 ở giữa gửi nhờ cung 2. */
export const RING = [1, 8, 3, 4, 9, 2, 7, 6];
const CHI_CUNG = [1, 8, 8, 3, 4, 4, 9, 2, 2, 7, 6, 6], NGHI = [4, 5, 6, 7, 8, 9, 3, 2, 1]; // Mậu Kỷ Canh Tân Nhâm Quý Đinh Bính Ất
export const SAO9 = { 1: 'Thiên Bồng', 8: 'Thiên Nhậm', 3: 'Thiên Xung', 4: 'Thiên Phụ', 9: 'Thiên Anh', 2: 'Thiên Nhuế', 7: 'Thiên Trụ', 6: 'Thiên Tâm', 5: 'Thiên Cầm' };
export const MON8 = { 1: 'Hưu', 8: 'Sinh', 3: 'Thương', 4: 'Đỗ', 9: 'Cảnh', 2: 'Tử', 7: 'Kinh', 6: 'Khai' };
const MON_HANH = { Hưu: 'Thủy', Sinh: 'Thổ', Thương: 'Mộc', Đỗ: 'Mộc', Cảnh: 'Hỏa', Tử: 'Thổ', Kinh: 'Kim', Khai: 'Kim' };
const THAN = { yang: ['Trực Phù', 'Đằng Xà', 'Thái Âm', 'Lục Hợp', 'Câu Trần', 'Chu Tước', 'Cửu Địa', 'Cửu Thiên'], yin: ['Trực Phù', 'Đằng Xà', 'Thái Âm', 'Lục Hợp', 'Bạch Hổ', 'Huyền Vũ', 'Cửu Địa', 'Cửu Thiên'] };
const TERMS = [...Object.keys(YANG), ...Object.keys(YIN)], cucOf = (term, yuan) => (YANG[term] ? { yang: true, cuc: YANG[term][yuan] } : { yang: false, cuc: YIN[term][yuan] });
const khac = (a, b) => mod(HANH.indexOf(b) - HANH.indexOf(a), 5) === 2;

/** Bàn từ số cục và giờ can chi. Tách riêng để kiểm với ví dụ trong sách. */
export function board({ yang, cuc }, hour) {
  const step = yang ? 1 : -1, at = (k) => mod(cuc - 1 + step * k, 9) + 1, dia = {}, where = {}; NGHI.forEach((c, k) => { dia[at(k)] = c; where[c] = at(k); });
  const home = (n) => (n === 5 ? 2 : n), i60 = pillar60(hour), xun = Math.floor(i60 / 10), head = NGHI[xun], h0 = where[head], star = SAO9[h0], door = MON8[home(h0)]; // tuần giáp của giờ ẩn dưới một trong sáu nghi
  const rawTo = hour.can === 0 ? h0 : where[hour.can], phuAt = home(rawTo), suRaw = mod(h0 - 1 + step * (i60 % 10), 9) + 1, suAt = home(suRaw);
  const turnS = RING.indexOf(phuAt) - RING.indexOf(home(h0)), turnD = RING.indexOf(suAt) - RING.indexOf(home(h0)), voids = voidBranches(hour), kong = new Set(voids.map((c) => CHI_CUNG[c])), ma = CHI_CUNG[{ 0: 2, 1: 11, 2: 8, 3: 5 }[hour.chi % 4]];
  const cells = RING.map((n, k) => {
    const from = RING[mod(k - turnS, 8)], d = RING[mod(k - turnD, 8)], g = (yang ? THAN.yang : THAN.yin)[mod((k - RING.indexOf(phuAt)) * step, 8)], thien = [dia[from], ...(from === 2 ? [dia[5]] : [])];
    return { ...CUNG9[n], dia: [dia[n], ...(n === 2 ? [dia[5]] : [])], thien, star: SAO9[from] + (from === 2 ? ', Thiên Cầm' : ''), door: MON8[d], god: g, void: kong.has(n), ma: ma === n, ep: khac(MON_HANH[MON8[d]], CUNG9[n].hanh), home: from === n, doorHome: d === n };
  });
  return { yang, cuc, dia, cells, truc: { phu: star, su: door, tuan: `${CAN[0]} ${CHI[m12(xun * 10)]}`, phuAt, phuRaw: rawTo, suAt, suRaw }, voids };
}

/** Nguyên theo phù đầu: năm ngày một nguyên, bắt đầu từ ngày can Giáp hoặc Kỷ. */
const yuanOf = (i) => Math.floor(i / 5) % 3, VN = 7;
/** Cách đặt nhuận: khối 15 ngày từ ngày Giáp Tý, Kỷ Mão, Giáp Ngọ, Kỷ Dậu gắn lần lượt với từng tiết. Khối vượt quá 9 ngày ở Mang Chủng, Đại Tuyết thì lặp lại tiết ấy. */
function termByLeap(j, i60) {
  const S = j - (i60 % 15), dayOf = (ms) => Math.floor((ms + VN * 36e5) / 864e5) + 2440588; let best = null;
  const y = fromJdn(j).y; for (const yy of [y - 1, y, y + 1]) for (const [lon, base] of [[270, 0], [90, 12]]) { const t = dayOf(solarTermTime(lon, yy)); let s = t - 9; while (mod(s - S, 15)) s++; if (s <= S && (!best || s > best.s)) best = { s, base }; } // khối của Đông Chí hoặc Hạ Chí: phù đầu từ 9 ngày trước tới 5 ngày sau
  return TERMS[best.base + Math.min(11, Math.round((S - best.s) / 15))];
}
/** Can chi của một canh giờ. Giờ Tý từ 23 giờ tính sang ngày sau. */
export function hourPillar(date, h) { const day = dayPillarOf(h === 23 ? fromJdn(jdn(date.y, date.m, date.d) + 1) : date), chi = Math.floor(((h + 1) % 24) / 2); return { day, hour: { can: ((day.can % 5) * 2 + chi) % 10, chi } }; }

/** date: ngày dương lịch ở Việt Nam, h: giờ bất kỳ trong canh giờ muốn xem. */
export function kyMon(date, h) {
  const { day, hour } = hourPillar(date, h), i = pillar60(day), yuan = yuanOf(i), ms = Date.UTC(date.y, date.m - 1, date.d, h, 0) - VN * 36e5, term = solarTermOf(ms).name_vi, main = cucOf(term, yuan);
  const jd = jdn(date.y, date.m, date.d) + (h === 23 ? 1 : 0), term2 = termByLeap(jd, i), alt = cucOf(term2, yuan), b = board(main, hour), name = (c) => `${c.yang ? 'Dương' : 'Âm'} độn ${c.cuc} cục`;
  // Ngũ bất ngộ thời: can giờ khắc can ngày, cùng tính âm dương
  const off = khac(canHanh(hour.can), canHanh(day.can)) && hour.can % 2 === day.can % 2;
  return { ...b, date, h, day, hour, term, yuan: ['thượng', 'trung', 'hạ'][yuan], cucName: name(main), alt: alt.cuc === main.cuc && alt.yang === main.yang ? null : { name: name(alt), term: term2 }, off, still: b.cells.every((c) => c.home) };
}
export const hourRange = (chi) => { const a = (chi * 2 + 23) % 24; return `${a} đến ${(a + 2) % 24} giờ`; };
export { chiHanh, pillarName, D01 };
