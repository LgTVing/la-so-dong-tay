// Ca đặc biệt: tính cả hai cách, chỉ trả về ca nào làm KẾT QUẢ thay đổi.
import { D08, CAN, CHI, pillarName, samePillar, pad, slug } from './util.js';
import { solarToLunar, lunarText, wall, trueSolarShift, isoDate, solarMonth } from './time.js';
import { calcBazi, yearMonthPillars, dayHourPillars } from './bazi.js';
import { calcTuVi } from './tuvi.js';
import { lifePaths } from './numerology.js';

const HM = (c) => `${pad(c.h)}:${pad(c.mi)}`;
const bzText = (b) => ['year', 'month', 'day', 'hour'].filter((n) => b.P[n]).map((n) => pillarName(b.P[n])).join(' | ');
const tvText = (t) => `Mệnh ${CHI[t.menh]}, ${t.cucName}, Tử Vi ở ${CHI[t.pos['Tử Vi']]}, năm ${CAN[t.yc]} ${CHI[t.yb]}`;
// 'fact': dữ kiện đầu vào làm đổi lá số. 'school': dữ kiện giống nhau, chỉ khác quy ước của phái.
const SCHOOL = new Set(['tu_hoa', 'khoi_viet', 'duong_doi', 'thang_nhuan', 'dieu_hau']);
const mk = (id, title, affects, reason, options) => ({ id, kind: SCHOOL.has(id) ? 'school' : 'fact', title, affects, reason, options, ref: 'case.' + id });

/**
 * ctx: { birth, bazi, tuvi, buildBirth(overrides) }. Mỗi option: {label, result, used}.
 */
export function detectCases({ birth, bazi, tuvi, buildBirth }) {
  const out = [], known = birth.hourKnown, H = known ? HM(birth.clock) : '';
  const tvInput = (b) => ({ lunar: b.lunar, h: b.hourBranch, gender: b.gender });

  // 1. Múi giờ lịch sử không chắc chắn, hoặc khác UTC+7 mà người dùng quen
  if (known && birth.tz.altOffsetMin != null && birth.tz.altOffsetMin !== birth.tz.offsetMin) {
    const alt = buildBirth({ offsetMin: birth.tz.altOffsetMin }), b2 = calcBazi(alt), t2 = calcTuVi(tvInput(alt));
    if (bzText(b2) !== bzText(bazi) || tvText(t2) !== tvText(tuvi)) out.push(mk('mui_gio', 'Chưa chắc đồng hồ nơi sinh chạy theo múi giờ nào', ['bazi', 'tuvi', 'western'], birth.tz.note, [
      { label: `UTC+${birth.tz.offsetMin / 60}`, result: bzText(bazi), used: true }, { label: `UTC+${birth.tz.altOffsetMin / 60}`, result: bzText(b2) }]));
  }
  if (known && birth.isVN && birth.tz.certain && birth.tz.offsetMin !== 420) {
    const alt = buildBirth({ offsetMin: 420 }), b2 = calcBazi(alt);
    if (bzText(b2) !== bzText(bazi)) out.push(mk('gio_lich_su', `Nơi sinh khi đó dùng UTC+${birth.tz.offsetMin / 60}, không phải UTC+7`, ['bazi', 'western'], `${birth.tz.note}. Nhiều app mặc định UTC+7 nên ra lá số khác`, [
      { label: `UTC+${birth.tz.offsetMin / 60} (đúng lịch sử)`, result: bzText(bazi), used: true }, { label: 'UTC+7 (app khác thường dùng)', result: bzText(b2) }]));
  }
  // 2. Giờ mặt trời và giờ đồng hồ cho hai canh khác nhau
  if (known && birth.solarClock) {
    const b2 = calcBazi(birth, { useSolar: false }), hs = Math.floor(((birth.solarClock.h + 1) % 24) / 2), t3 = hs !== birth.hourBranch && calcTuVi({ ...tvInput(birth), h: hs });
    if (!samePillar(b2.P.hour, bazi.P.hour) || !samePillar(b2.P.day, bazi.P.day)) out.push(mk('gio_mat_troi', `Giờ mặt trời thật là ${HM(birth.solarClock)}, đồng hồ là ${H}`, t3 ? ['bazi', 'tuvi'] : ['bazi'], `Nơi sinh lệch kinh tuyến múi giờ và phương trình thời gian cộng lại ${birth.solarShift.toFixed(0)} phút${t3 ? '. Bát Tự trong app theo giờ mặt trời, còn Tử Vi theo giờ đồng hồ như phần lớn app, nên hai môn đang dùng hai canh giờ khác nhau' : ''}`, [
      { label: `Giờ mặt trời ${HM(birth.solarClock)}`, result: bzText(bazi), used: true }, { label: `Giờ đồng hồ ${H}`, result: bzText(b2) }, ...(t3 ? [{ label: `Tử Vi theo giờ đồng hồ ${H}`, result: tvText(tuvi), used: true }, { label: `Tử Vi theo giờ mặt trời ${HM(birth.solarClock)}`, result: tvText(t3) }] : [])]));
  }
  // 3. Sinh 23:00-23:59
  if (known) {
    const clk = birth.solarClock || birth.clock;
    if (clk.h === 23 || birth.clock.h === 23) {
      const b2 = calcBazi(birth, { ziAt23: false }), alt = buildBirth({ ziAt23: false }), t2 = calcTuVi(tvInput(alt)), opts = [{ label: 'Đổi ngày lúc 23:00', result: `${bzText(bazi)} · ${tvText(tuvi)}`, used: true }, { label: 'Đổi ngày lúc 00:00', result: `${bzText(b2)} · ${tvText(t2)}` }];
      if (opts[0].result !== opts[1].result) out.push(mk('gio_ty_muon', 'Sinh trong giờ Tý muộn (23:00–23:59)', ['bazi', 'tuvi'], 'Có phái coi 23:00 đã sang ngày mới, có phái chờ tới 00:00', opts));
    }
  }
  // 4. Ngày giao tiết mà thiếu giờ sinh
  if (!known) {
    const a = yearMonthPillars(birth.dayStart), b = yearMonthPillars(birth.dayEnd);
    if (!samePillar(a.month, b.month)) out.push(mk('ngay_giao_tiet', `Ngày sinh trùng ngày giao tiết ${b.solar.prev.name}`, ['bazi'], `Tiết bắt đầu lúc ${HM(wall(b.solar.prev.at, birth.tz.offsetMin))}. Cần giờ sinh để biết thuộc tháng nào`, [
      { label: 'Sinh trước giờ giao tiết', result: `${pillarName(a.year)} | ${pillarName(a.month)}`, used: samePillar(a.month, bazi.P.month) }, { label: 'Sinh sau giờ giao tiết', result: `${pillarName(b.year)} | ${pillarName(b.month)}`, used: samePillar(b.month, bazi.P.month) }]));
  } else {
    const s = solarMonth(birth.utc), near = [s.prev, s.next].find((t) => Math.abs(t.at - birth.utc) < 30 * 6e4);
    if (near) { const before = yearMonthPillars(near.at - 6e4), after = yearMonthPillars(near.at + 6e4), isAfter = birth.utc >= near.at; out.push(mk('sat_giao_tiet', `Sinh cách giờ giao tiết ${near.name} chưa tới 30 phút`, ['bazi'], `Tiết bắt đầu lúc ${HM(wall(near.at, birth.tz.offsetMin))}, giờ sinh ghi lệch vài phút là đổi trụ`, [
      { label: 'Trước giờ giao tiết', result: `${pillarName(before.year)} | ${pillarName(before.month)}`, used: !isAfter }, { label: 'Sau giờ giao tiết', result: `${pillarName(after.year)} | ${pillarName(after.month)}`, used: isAfter }])); }
  }
  // 5. Âm lịch Việt Nam và Trung Quốc khác nhau
  const other = birth.calendarTz === 7 ? 8 : 7, l2 = solarToLunar(birth.lunarDate, other), l1 = birth.lunar;
  if (l1.day !== l2.day || l1.month !== l2.month || l1.leap !== l2.leap || l1.year !== l2.year) {
    const r = (l) => lunarText(l) + (tuvi ? ` · ${tvText(calcTuVi({ lunar: l, h: birth.hourBranch, gender: birth.gender }))}` : ''), name = (z) => (z === 7 ? 'Lịch tính theo UTC+7' : 'Lịch tính theo UTC+8');
    if (r(l1) !== r(l2)) out.push(mk('lich_viet_trung', 'Âm lịch Việt Nam và Trung Quốc cho hai ngày khác nhau', ['tuvi'], birth.calendarTz === 7 ? 'Việt Nam tính theo UTC+7, Trung Quốc theo UTC+8. Nhiều app dùng lịch Trung Quốc' : 'Lịch lưu hành khi đó tính theo UTC+8. Lịch Việt Nam hiện nay tính lại theo UTC+7', [
      { label: name(birth.calendarTz) + ' (đang lưu hành khi sinh)', result: r(l1), used: true }, { label: name(other), result: r(l2) }]));
  }
  if (tuvi) {
    // 6. Tháng nhuận
    if (birth.lunar.leap) {
      const names = { split_day_15: 'Ngày 1–15 theo tháng trước, 16–30 theo tháng sau', keep_current: 'Tính trọn là tháng gốc', use_next: 'Tính sang tháng sau (theo nguyên văn Toàn Thư)' };
      const o = Object.entries(names).map(([p, label]) => ({ label, result: tvText(calcTuVi(tvInput(birth), { leapPolicy: p })), used: p === 'split_day_15' }));
      if (new Set(o.map((x) => x.result)).size > 1) out.push(mk('thang_nhuan', `Sinh tháng ${birth.lunar.month} nhuận`, ['tuvi'], 'Ba cách xử lý tháng nhuận cho lá số khác nhau', o));
    }
    // 7. Tứ Hóa, Khôi Việt theo can năm
    const v = D08.sihua_variants[tuvi.yc]; if (v) {
      const t = (s) => ['Lộc', 'Quyền', 'Khoa', 'Kỵ'].map((k, i) => `${s[i]} ${k}`).join(', '), d = tuvi.sihua;
      out.push(mk('tu_hoa', `Sinh năm can ${CAN[tuvi.yc]}: các phái an Tứ Hóa khác nhau`, ['tuvi'], 'Chỉ ba can Mậu, Canh, Nhâm có tranh luận này', [{ label: 'Bảng thông dụng', result: t([d.loc, d.quyen, d.khoa, d.ky]), used: true }, ...v.map((x) => ({ label: x.school, result: t(x.stars) }))]));
    }
    const kv = D08.khoi_viet_variants[tuvi.yc]; if (kv) out.push(mk('khoi_viet', `Sinh năm can ${CAN[tuvi.yc]}: Khôi Việt có hai cách an`, ['tuvi'], 'Tân Biên xếp can Canh cùng can Tân', [{ label: 'Bảng thông dụng', result: `Khôi ở ${CHI[tuvi.pos['Thiên Khôi']]}, Việt ở ${CHI[tuvi.pos['Thiên Việt']]}`, used: true }, ...kv.map((x) => ({ label: x.school, result: `Khôi ở ${CHI[x.khoi]}, Việt ở ${CHI[x.viet]}` }))]));
  }
  // 8. Điều hầu: bảng mùa trong data/07 thiếu can mà sách nhắc đầu tiên cho tháng này
  const { monthly, seasonal } = bazi.views;
  if (monthly && !seasonal.includes(monthly[0])) out.push(mk('dieu_hau', `Can ${bazi.dayMaster} sinh tháng ${CHI[bazi.P.month.chi]}: bảng theo mùa khác nguyên văn`, ['bazi'], 'Gộp ba tháng thành một mùa làm mất can được sách nhắc đầu tiên', [{ label: 'Theo từng tháng', result: monthly.join(', '), used: true }, { label: 'Theo mùa (data/07)', result: seasonal.join(', ') }]));
  // 9. Số đường đời
  const lp = lifePaths(birth.clock); if (lp.component !== lp.straight) out.push(mk('duong_doi', 'Hai cách tính số đường đời ra hai số', ['numerology'], 'Rút gọn từng phần giữ được số bậc thầy, cộng thẳng thì không, hoặc ngược lại', [{ label: 'Rút gọn từng phần', result: String(lp.component), used: true }, { label: 'Cộng thẳng mọi chữ số', result: String(lp.straight) }]));
  return out;
}
