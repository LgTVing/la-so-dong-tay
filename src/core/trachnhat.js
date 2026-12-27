// Trạch Nhật: thông tin của từng ngày và lọc ngày theo điều kiện người dùng chọn.
import fs from 'node:fs';
import { D07, D09B, mod, pad, CAN, CHI, m12, slug, item, pillarName, canRef, chiRef } from './util.js';
import { yearMonthPillars, dayPillarOf, branchRelations } from './bazi.js';
import { solarToLunar, lunarText, isoDate, jdn, fromJdn, solarTermOf } from './time.js';

const HK = D07.hiep_ky_bien_phuong_thu_trach_nhat;
const godsFrom = (start, chi) => HK.twelve_yellow_black_path_gods.list[m12(chi - start)];

/** Hai mươi tám sao, mỗi ngày một sao, vòng 28 ngày. Công thức trong data/09, lời trong knowledge/luan/nhi-thap-bat-tu.txt. */
export const TU_VIEC = { xay: 'xây sửa', cuoi: 'cưới hỏi', mo: 'mở việc', mo_phan: 'việc mộ phần' };
export const TU28 = fs.readFileSync(new URL('../../knowledge/luan/nhi-thap-bat-tu.txt', import.meta.url), 'utf8').split(/\r?\n/).filter((l) => /^\d/.test(l)).map((l) => { const [i, name, animal, mark, tip] = l.split('|'), d = D09B.twenty_eight_mansions.list_0_to_27[+i], sign = Object.fromEntries(Object.keys(TU_VIEC).map((k, j) => [k, mark[j]])), of = (c) => Object.keys(TU_VIEC).filter((k) => sign[k] === c).map((k) => TU_VIEC[k]); return { index: +i, name, full: d.name_vi, animal, quadrant: d.quadrant.replace(' - ', ', '), sign, good: of('+'), bad: of('-'), tip, ref: 'tu.' + pad(+i + 1) }; });
export const tuOf = (date) => TU28[mod(jdn(date.y, date.m, date.d) + 11, 28)];
/** Việc định làm thuộc cột nào của bài ca hai mươi tám sao. Việc không thuộc cột nào thì bài ca không nói tới. */
const TU_CUA_VIEC = { 'Xây dựng': 'xay', 'Sửa chữa': 'xay', 'Bảo trì': 'xay', 'Phá dỡ cái cũ': 'xay', 'Cưới hỏi': 'cuoi', 'Khai trương': 'mo', 'Khởi sự': 'mo', 'Bắt đầu dự án': 'mo', 'Ký kết': 'mo', 'Ký hợp đồng': 'mo' };
export const tuSays = (tu, purpose) => ({ '+': 'khen', '-': 'kiêng' })[tu.sign[TU_CUA_VIEC[purpose]]] || null;

export function dayInfo(date, tzH = 7) {
  // Ngày giao tiết: lấy tháng tiết khí đang có hiệu lực vào cuối ngày, giống lịch in.
  const ms = Date.UTC(date.y, date.m - 1, date.d, 23, 59) - tzH * 36e5, ym = yearMonthPillars(ms), day = dayPillarOf(date);
  const truc = HK.twelve_officers_kien_tru.list[m12(day.chi - ym.month.chi)];
  const than = godsFrom(((ym.solar.month - 1) % 6) * 2, day.chi), hourStart = (m12(day.chi - 2) % 6) * 2;
  const hours = CHI.map((c, i) => ({ chi: c, god: godsFrom(hourStart, i) })).filter((x) => x.god.type === 'hoang_dao');
  return { date, tu: tuOf(date), day, month: ym.month, year: ym.year, truc, than, hoangDao: than.type === 'hoang_dao', hours, lunar: solarToLunar(date, tzH), term: solarTermOf(ms).name_vi };
}
/** Quan hệ giữa ngày và chi năm, chi ngày sinh. */
export function dayVsBirth(info, bz) {
  const out = [];
  for (const [n, label] of [['year', 'chi năm sinh'], ['day', 'chi ngày sinh']]) for (const r of branchRelations(info.day.chi, bz.P[n].chi)) out.push({ ...r, with: `${label} ${CHI[bz.P[n].chi]}` });
  return out;
}
export function daySection(date, bz) {
  const i = dayInfo(date), rel = dayVsBirth(i, bz);
  return { id: 'tn_ngay', title: `Ngày ${isoDate(date)}`, note: 'Trực và Hoàng Đạo giống nhau cho mọi người. Chỉ dòng cuối gắn với ngày sinh của bạn.', items: [
    item('Can Chi ngày', pillarName(i.day), `${lunarText(i.lunar)}, tiết ${i.term}`, [canRef(i.day.can), chiRef(i.day.chi)]),
    item('Trực', i.truc.name_vi, `Chi ngày ${CHI[i.day.chi]} trừ chi tháng ${CHI[i.month.chi]}. Sách thường gắn với: ${i.truc.good_for.join(', ').toLowerCase()}. Thường tránh: ${i.truc.avoid.join(', ').toLowerCase()}`, 'truc.' + slug(i.truc.name_vi)),
    item('Thần của ngày', `${i.than.name_vi} (${i.hoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'})`, `Khởi Thanh Long theo tháng tiết khí, đếm tới chi ngày`, ['hdao.' + slug(i.than.name_vi), i.hoangDao ? 'tn.hoang_dao' : 'tn.hac_dao']),
    item('Sao của ngày (28 Tú)', `${i.tu.full}`, `Vòng 28 ngày, thuộc ${i.tu.quadrant}. ${i.tu.good.length ? `Sách khen: ${i.tu.good.join(', ')}. ` : ''}${i.tu.bad.length ? `Sách kiêng: ${i.tu.bad.join(', ')}` : ''}`.replace(/\. $/, ''), [i.tu.ref, 'tn.nhi_thap_bat_tu']),
    item('Giờ Hoàng Đạo', i.hours.map((h) => h.chi).join(', '), 'Khởi Thanh Long theo chi ngày, đếm tới chi giờ', 'tn.gio_hoang_dao'),
    item('So với ngày sinh của bạn', rel.length ? rel.map((r) => `${r.name} với ${r.with}`).join('; ') : 'Không có quan hệ hợp, xung, hình, hại, phá', 'So chi ngày với chi năm và chi ngày sinh', rel.map((r) => 'quanhe.' + r.id)),
  ] };
}
export const PURPOSES = [...new Set(HK.twelve_officers_kien_tru.list.flatMap((t) => t.good_for))].sort((a, b) => a.localeCompare(b, 'vi'));
/** Liệt kê các ngày thỏa điều kiện, không xếp hạng. */
export function findDays({ from, days = 30, purpose, onlyHoangDao = true, avoidClash = true, avoidTu = false }, bz) {
  const j = jdn(from.y, from.m, from.d), out = [];
  for (let k = 0; k < Math.min(days, 120); k++) {
    const i = dayInfo(fromJdn(j + k)), rel = dayVsBirth(i, bz);
    if (purpose && !i.truc.good_for.includes(purpose)) continue;
    if (onlyHoangDao && !i.hoangDao) continue;
    if (avoidClash && rel.some((r) => r.id === 'luc_xung')) continue;
    const says = purpose ? tuSays(i.tu, purpose) : null; if (avoidTu && says === 'kiêng') continue;
    out.push({ tu: { name: i.tu.full, says, tip: i.tu.tip, ref: i.tu.ref }, date: isoDate(i.date), pillar: pillarName(i.day), truc: i.truc.name_vi, than: i.than.name_vi, lunar: lunarText(i.lunar), relations: rel.map((r) => `${r.name} với ${r.with}`), hours: i.hours.map((h) => h.chi) });
  }
  return out;
}
