// Tử Vi Đẩu Số: an sao và các tầng hạn. Không chấm điểm.
import { D01, D03, D07, D08, D16, CAN, CHI, m12, byGroup, pillar, napAm, slug, item, loadJson } from './util.js';
import { solarToLunar, lunarText, isoDate } from './time.js';

const D09 = loadJson('data/09_do_sang_sao.json');
const AUX = D03.key_auxiliary_stars;
export const HOA = { loc: 'Hóa Lộc', quyen: 'Hóa Quyền', khoa: 'Hóa Khoa', ky: 'Hóa Kỵ' };
const TRANG_SINH = ['Tràng Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng'];
const BAC_SI = ['Bác Sĩ', 'Lực Sĩ', 'Thanh Long', 'Tiểu Hao', 'Tướng Quân', 'Tấu Thư', 'Phi Liêm', 'Hỷ Thần', 'Bệnh Phù', 'Đại Hao', 'Phục Binh', 'Quan Phủ'];
const THAI_TUE = ['Thái Tuế', 'Thiếu Dương', 'Tang Môn', 'Thiếu Âm', 'Quan Phù', 'Tử Phù', 'Tuế Phá', 'Long Đức', 'Bạch Hổ', 'Phúc Đức', 'Điếu Khách', 'Trực Phù'];
const MENH_CHU = ['Tham Lang', 'Cự Môn', 'Lộc Tồn', 'Văn Khúc', 'Liêm Trinh', 'Vũ Khúc', 'Phá Quân', 'Vũ Khúc', 'Liêm Trinh', 'Văn Khúc', 'Lộc Tồn', 'Cự Môn'];
const THAN_CHU = ['Hỏa Tinh', 'Thiên Tướng', 'Thiên Lương', 'Thiên Đồng', 'Văn Xương', 'Thiên Cơ', 'Hỏa Tinh', 'Thiên Tướng', 'Thiên Lương', 'Thiên Đồng', 'Văn Xương', 'Thiên Cơ'];
export const CUNG = D03.palaces_clockwise_from_menh;
export const starRef = (n) => 'sao.' + slug(n);
export const CHINH_TINH = [...D03.major_stars_14.tu_vi_group_counterclockwise, ...D03.major_stars_14.thien_phu_group_clockwise].map((s) => s.name_vi);

/** Tháng dùng để an sao khi sinh tháng nhuận. */
export function effectiveMonth(l, policy = 'split_day_15') {
  if (!l.leap || policy === 'keep_current') return l.month;
  if (policy === 'use_next') return (l.month % 12) + 1;
  return l.day > 15 ? (l.month % 12) + 1 : l.month;
}
export const sihuaOf = (can, custom) => custom || D03.four_transformations_sihua.nam_phai_toan_thu[can];

const at4 = (b, a0, a1, a2, a3) => (([8, 0, 4].includes(b)) ? a0 : [2, 6, 10].includes(b) ? a1 : [5, 9, 1].includes(b) ? a2 : a3);

export const SCHOOLS = { vn: 'Phái Việt Nam (theo Tân Biên)', thongdung: 'Bản thông dụng (theo Toàn Thư)' };
const META = D09.star_meta;
/** Hành và nhóm truyền thống của sao, dùng để tô màu và xếp cột. */
export const starMeta = (n) => META[n] || { hanh: null, nhom: 'cat' };
/** Độ sáng theo phái. Bảng Việt Nam trống thì không ghi gì. */
export const brightOf = (n, b, school) => (school === 'vn' ? D09.table_vn[n]?.[b] : D09.table[n]?.[b]) || null;

/** lunar: {year, month, day, leap}; h: chi giờ 0..11. opt.school: 'vn' (mặc định) hoặc 'thongdung'. */
export function calcTuVi({ lunar, h, gender }, opt = {}) {
  const M = effectiveMonth(lunar, opt.leapPolicy), D = lunar.day, yc = (lunar.year + 6) % 10, yb = (lunar.year + 8) % 12;
  const menh = m12(2 + M - 1 - h), than = m12(2 + M - 1 + h);
  const palaceStem = (b) => (((yc % 5) * 2 + 2) + m12(b - 2)) % 10;
  const na = napAm(pillar(palaceStem(menh), menh)), cuc = D03.core_formulas.bureau_from_menh_nayin_element[na.element];
  const X = (cuc - (D % cuc)) % cuc, Q = (D + X) / cuc, P0 = m12(2 + Q - 1);
  const tv = X === 0 ? P0 : X % 2 ? m12(P0 - X) : m12(P0 + X), tp = m12(4 - tv);
  const school = opt.school || 'vn', vn = school === 'vn', known = !!gender, fwd = known && (yc % 2 === 0) === (gender === 'male');
  const pos = {}, kind = {};
  const put = (n, b, k) => { pos[n] = m12(b); kind[n] = k; };
  for (const s of D03.major_stars_14.tu_vi_group_counterclockwise) put(s.name_vi, tv + s.offset_from_tuvi, 'chinh');
  for (const s of D03.major_stars_14.thien_phu_group_clockwise) put(s.name_vi, tp + s.offset_from_thienphu, 'chinh');
  // Lục cát, lục sát, Lộc Mã
  const ta = 4 + M - 1, huu = 10 - (M - 1), xuong = 10 - h, khuc = 4 + h, loc = AUX.loc_ton_by_year_stem[yc], kv = opt.khoiViet || AUX.thien_khoi_viet_by_year_stem_toan_thu[yc];
  put('Tả Phụ', ta, 'cat'); put('Hữu Bật', huu, 'cat'); put('Văn Xương', xuong, 'cat'); put('Văn Khúc', khuc, 'cat');
  put('Thiên Khôi', kv.khoi, 'cat'); put('Thiên Việt', kv.viet, 'cat'); put('Lộc Tồn', loc, 'cat'); put('Thiên Mã', byGroup(AUX.thien_ma_by_year_branch_group, yb), 'cat');
  put('Kình Dương', loc + 1, 'sat'); put('Đà La', loc - 1, 'sat'); put('Địa Kiếp', 11 + h, 'sat'); put('Địa Không', 11 - h, 'sat');
  // Phái Việt: dương nam âm nữ thì Hỏa thuận, Linh nghịch; âm nam dương nữ thì ngược lại. Chưa biết giới tính thì theo bản thông dụng.
  const hoaDir = vn && known && !fwd ? -1 : 1, linhDir = vn && known && fwd ? -1 : 1;
  put('Hỏa Tinh', at4(yb, 2, 1, 3, 9) + hoaDir * h, 'sat'); put('Linh Tinh', at4(yb, 10, 3, 10, 10) + linhDir * h, 'sat');
  // Sao theo năm, tháng, ngày, giờ
  const dao = at4(yb, 9, 3, 6, 0), group3 = Math.floor(m12(yb - 2) / 3); // Dần Mão Thìn = 0 ... Hợi Tý Sửu = 3
  put('Đào Hoa', dao, 'phu'); put('Hồng Loan', 3 - yb, 'phu'); put('Thiên Hỷ', 9 - yb, 'phu');
  put('Cô Thần', [5, 8, 11, 2][group3], 'phu'); put('Quả Tú', [1, 4, 7, 10][group3], 'phu');
  put('Long Trì', 4 + yb, 'phu'); put('Phượng Các', 10 - yb, 'phu'); put('Giải Thần', 10 - yb, 'phu');
  put('Thiên Khốc', 6 - yb, 'phu'); put('Thiên Hư', 6 + yb, 'phu'); put('Thiên Đức', 9 + yb, 'phu'); put('Nguyệt Đức', 5 + yb, 'phu');
  put('Thiên Không', yb + 1, 'phu'); put('Hoa Cái', at4(yb, 4, 10, 1, 7), 'phu'); put('Kiếp Sát', at4(yb, 5, 11, 2, 8), 'phu');
  put('Phá Toái', [5, 1, 9][yb % 3], 'phu');
  put('Thiên Hình', 9 + M - 1, 'phu'); put('Thiên Riêu', 1 + M - 1, 'phu'); put('Thiên Y', 1 + M - 1, 'phu');
  put('Tam Thai', ta + D - 1, 'phu'); put('Bát Tọa', huu - (D - 1), 'phu'); put('Ân Quang', xuong + D - 2, 'phu'); put('Thiên Quý', vn ? khuc - D + 2 : khuc + D - 2, 'phu');
  put('Thai Phụ', 6 + h, 'phu'); put('Phong Cáo', 2 + h, 'phu');
  put('Quốc Ấn', loc + 8, 'phu'); put('Đường Phù', loc + 5, 'phu');
  put('Thiên Quan', [7, 4, 5, 2, 3, 9, 11, 9, 10, 6][yc], 'phu'); put('Thiên Phúc', [9, 8, 0, 11, 3, 2, 6, 5, 6, 5][yc], 'phu');
  put('Thiên Tài', menh + yb, 'phu'); put('Thiên Thọ', than + yb, 'phu'); put('Thiên Thương', menh + 5, 'phu'); put('Thiên Sứ', menh + 7, 'phu');
  put('Thiên La', 4, 'phu'); put('Địa Võng', 10, 'phu');
  put('Lưu Hà', [9, 10, 7, 4, 5, 6, 8, 3, 11, 2][yc], 'phu'); put('Thiên Trù', [5, 6, 0, 5, 6, 8, 2, 6, 9, 10][yc], 'phu'); put('Lưu Niên Văn Tinh', loc + 3, 'phu');
  put('Thiên Giải', 8 + M - 1, 'phu'); put('Địa Giải', ta + 3, 'phu'); put('Đẩu Quân', yb - (M - 1) + h, 'phu');
  // Tuần, Triệt
  const tuan = (() => { const j = m12(yb - yc); return [m12(j - 2), m12(j - 1)]; })(), triet = [[8, 9], [6, 7], [4, 5], [2, 3], [0, 1]][yc % 5];
  // Tứ Hóa
  const sh = sihuaOf(yc, opt.sihua), hoa = {}; for (const k of Object.keys(HOA)) hoa[sh[k]] = HOA[k];
  // Các vòng
  const forward = gender ? (yc % 2 === 0) === (gender === 'male') : null, dir = forward ? 1 : -1, tsStart = { 2: 8, 3: 11, 4: 5, 5: 8, 6: 2 }[cuc];
  const brightness = (n, b) => brightOf(n, b, school);

  const palaces = CUNG.map((c) => {
    const b = m12(menh + c.offset_from_menh), k = c.offset_from_menh;
    const stars = Object.keys(pos).filter((n) => pos[n] === b).map((n) => ({ name: n, kind: kind[n], bright: brightness(n, b), hoa: hoa[n] || null, ...starMeta(n), ref: starRef(n) }));
    const out = { id: c.id, name: c.name_vi, chi: CHI[b], b, can: CAN[palaceStem(b)], stars, isThan: b === than, tuan: tuan.includes(b), triet: triet.includes(b), thaiTue: THAI_TUE[m12(b - yb)] };
    if (forward !== null) {
      out.trangSinh = TRANG_SINH[m12((b - tsStart) * dir)]; out.bacSi = BAC_SI[m12((b - loc) * dir)];
      const step = m12(k * dir); out.daiHan = [cuc + 10 * step, cuc + 10 * step + 9];
    }
    return out;
  });
  const byB = Object.fromEntries(palaces.map((p) => [p.b, p]));
  const chart = { school, lunar, monthUsed: M, h, gender, yc, yb, menh, than, cuc, cucName: `${na.element} ${{ 2: 'Nhị', 3: 'Tam', 4: 'Tứ', 5: 'Ngũ', 6: 'Lục' }[cuc]} Cục`, forward, menhChu: MENH_CHU[menh], thanChu: THAN_CHU[yb], pos, palaces, byB, sihua: sh, tuan, triet, menhNayin: na.nayin_vi };
  chart.patterns = findPatterns(chart);
  chart.sections = sectionsOf(chart);
  return chart;
}

// ---------- Cách cục: 12 tổ hợp trong data/07 và 37 tổ hợp trong data/16 ----------
const GOOD = ['Miếu', 'Vượng', 'Đắc'], SAT6 = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Kiếp', 'Địa Không'];
// Khi hai cách trùng ý thì giữ cách chặt hơn.
// loc_hop_uyen_uong không cần che song_loc_trieu_vien: điều kiện !loc.every((b) => b === me) đã tự loại trừ.
const COVER = { quan_than_khanh_hoi: ['ta_huu_giap_menh', 'ta_huu_dong_cung'], tu_phu_dong_cung: ['tu_phu_trieu_vien'], minh_chau_xuat_hai: ['nhat_nguyet_tinh_minh'] };
// Cách hiếm (theo đúng phái) đứng trước.
function findPatterns(c) {
  const got = matchRawPatterns(c), hide = new Set(got.flatMap((x) => COVER[x.id] || []));
  return got.filter((x) => !hide.has(x.id)).map((x) => ({ ...x, rate: D16.tan_suat[c.school]?.[x.id] ?? null })).sort((x, y) => (x.rate ?? 99) - (y.rate ?? 99));
}
/** Mọi cách khớp điều kiện, chưa ẩn cách trùng ý. Dùng để đo tần suất. */
export function matchRawPatterns(c) {
  const p = c.pos, me = c.menh, tri = [me, m12(me + 4), m12(me + 8)], quad = [...tri, m12(me + 6)];
  const inn = (set, ...a) => a.every((n) => set.includes(p[n])), br = (n) => brightOf(n, p[n], c.school), good = (n) => GOOD.includes(br(n));
  const voided = c.byB[me].tuan || c.byB[me].triet, hoaAt = (b) => c.byB[b].stars.filter((s) => s.hoa && s.hoa !== 'Hóa Kỵ').length > 0;
  const rules = {
    tu_phu_trieu_vien: [inn(tri, 'Tử Vi', 'Thiên Phủ') && good('Tử Vi') && good('Thiên Phủ'), 'Tử Vi, Thiên Phủ cùng nằm trong tam hợp Mệnh và đều từ Đắc trở lên'],
    co_nguyet_dong_luong: [inn(quad, 'Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'), 'Đủ bốn sao Cơ, Âm, Đồng, Lương trong tam phương tứ chính của Mệnh'],
    sat_pha_tham: [inn(tri, 'Thất Sát', 'Phá Quân', 'Tham Lang'), 'Đủ Thất Sát, Phá Quân, Tham Lang trong tam hợp Mệnh'],
    phu_tuong_trieu_vien: [inn(tri, 'Thiên Phủ', 'Thiên Tướng') && good('Thiên Phủ') && good('Thiên Tướng'), 'Phủ và Tướng cùng trong tam hợp Mệnh, đều từ Đắc trở lên'],
    nhat_nguyet_tinh_minh: [inn(quad, 'Thái Dương', 'Thái Âm') && ['Miếu', 'Vượng'].includes(br('Thái Dương')) && ['Miếu', 'Vượng'].includes(br('Thái Âm')), 'Nhật và Nguyệt cùng chiếu Mệnh, cả hai Miếu hoặc Vượng'],
    cu_nhat_dong_cung: [p['Cự Môn'] === p['Thái Dương'] && quad.includes(p['Cự Môn']), 'Cự Môn đồng cung Thái Dương (Dần hoặc Thân) trong tam phương tứ chính'],
    duong_luong_xuong_loc: [inn(quad, 'Thái Dương', 'Thiên Lương', 'Văn Xương') && (quad.includes(p['Lộc Tồn']) || quad.some((b) => c.byB[b].stars.some((s) => s.hoa === 'Hóa Lộc'))), 'Dương, Lương, Xương và một Lộc cùng hội về Mệnh'],
    minh_chau_xuat_hai: [me === 7 && !CHINH_TINH.some((n) => p[n] === 7) && p['Thái Dương'] === 3 && p['Thái Âm'] === 11, 'Mệnh ở Mùi không có chính tinh, Nhật ở Mão, Nguyệt ở Hợi'],
    co_cu_dong_lam: [p['Thiên Cơ'] === p['Cự Môn'] && quad.includes(p['Cự Môn']), 'Thiên Cơ đồng cung Cự Môn (Mão hoặc Dậu) trong tam phương tứ chính'],
    thach_trung_an_ngoc: [p['Cự Môn'] === me && [0, 6].includes(me) && (hoaAt(me) || p['Lộc Tồn'] === me), 'Cự Môn thủ Mệnh ở Tý hoặc Ngọ, có Hóa Lộc, Quyền, Khoa hoặc Lộc Tồn'],
    ma_dau_doi_kiem: [me === 6 && p['Kình Dương'] === 6, 'Mệnh ở Ngọ có Kình Dương'],
    hinh_tu_giap_an: [p['Liêm Trinh'] === p['Thiên Tướng'] && p['Kình Dương'] === p['Thiên Tướng'] && quad.includes(p['Thiên Tướng']), 'Liêm Trinh, Thiên Tướng, Kình Dương cùng một cung trong tam phương tứ chính của Mệnh'],
  };
  // 37 cách bổ sung trong data/16. Điều kiện viết theo Toàn Thư, xem cột trigger của file đó.
  const L = m12(me - 1), R = m12(me + 1), at = (n, b) => p[n] === b, here = (...a) => a.every((n) => p[n] === me), giap = (a, b) => (at(a, L) && at(b, R)) || (at(a, R) && at(b, L)), H = (k) => p[c.sihua[k]], loc = [p['Lộc Tồn'], H('loc')], dien = m12(me + 3), hop = m12(1 - me), blank = (b) => c.byB[b].tuan || c.byB[b].triet, sat4 = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh'].some((n) => p[n] === me), dim = (n) => ['Hãm', 'Bất đắc'].includes(br(n)), ma = p['Thiên Mã'], khoi = p['Thiên Khôi'], viet = p['Thiên Việt'];
  Object.assign(rules, {
    tam_ky_gia_hoi: ['loc', 'quyen', 'khoa'].every((k) => quad.includes(H(k))), van_que_van_hoa: here('Văn Xương', 'Văn Khúc'), ta_huu_dong_cung: here('Tả Phụ', 'Hữu Bật'),
    ta_huu_giap_menh: giap('Tả Phụ', 'Hữu Bật'), xuong_khuc_giap_menh: giap('Văn Xương', 'Văn Khúc'), khoi_viet_giap_menh: giap('Thiên Khôi', 'Thiên Việt'), nhat_nguyet_giap_menh: giap('Thái Dương', 'Thái Âm') && !voided,
    tu_phu_dong_cung: here('Tử Vi', 'Thiên Phủ'), quan_than_khanh_hoi: here('Tử Vi') && (inn(quad, 'Tả Phụ', 'Hữu Bật') || giap('Tả Phụ', 'Hữu Bật')), cuc_huong_ly_minh: here('Tử Vi') && me === 6 && !sat4,
    nhat_xuat_phu_tang: here('Thái Dương') && me === 3, kim_xan_quang_huy: here('Thái Dương') && me === 6, nguyet_lang_thien_mon: here('Thái Âm') && me === 11, nguyet_sinh_thuong_hai: dien === 0 && at('Thái Âm', 0),
    nhat_nguyet_dong_lam: here('Thái Dương', 'Thái Âm'), nhat_nguyet_chieu_bich: at('Thái Dương', dien) && at('Thái Âm', dien), nhat_nguyet_phan_boi: inn(quad, 'Thái Dương', 'Thái Âm') && dim('Thái Dương') && dim('Thái Âm'),
    tho_tinh_nhap_mieu: here('Thiên Lương') && me === 6, anh_tinh_nhap_mieu: here('Phá Quân') && [0, 6].includes(me), that_sat_trieu_dau: here('Thất Sát') && [0, 6, 2, 8].includes(me), hung_tu_trieu_nguyen: here('Liêm Trinh') && [7, 8].includes(me) && !sat4,
    tham_hoa_tuong_phung: here('Tham Lang', 'Hỏa Tinh') && !dim('Tham Lang'), tham_linh_tuong_phung: here('Tham Lang', 'Linh Tinh') && !dim('Tham Lang'), tham_vu_dong_hanh: here('Tham Lang', 'Vũ Khúc'), vu_khuc_thu_vien: here('Vũ Khúc') && me === 3,
    khoi_viet_cung_menh: (khoi === me && quad.includes(viet)) || (viet === me && quad.includes(khoi)), song_loc_trieu_vien: loc.every((b) => quad.includes(b)) && !loc.every((b) => b === me), loc_hop_uyen_uong: loc.every((b) => b === me), minh_loc_am_loc: loc.includes(me) && loc.includes(hop) && hop !== me,
    loc_ma_giao_tri: quad.includes(ma) && loc.includes(ma) && !blank(ma), co_luong_gia_hoi: here('Thiên Cơ', 'Thiên Lương'), khong_kiep_thu_menh: here('Địa Không') || here('Địa Kiếp'), khong_kiep_giap_menh: giap('Địa Không', 'Địa Kiếp'), hoa_linh_giap_menh: giap('Hỏa Tinh', 'Linh Tinh'),
    kinh_da_giap_ky: H('ky') === me && giap('Kình Dương', 'Đà La'), ma_lac_khong_vong: quad.includes(ma) && blank(ma), cu_hoa_kinh: here('Cự Môn') && inn(quad, 'Hỏa Tinh', 'Kình Dương'),
  });
  // Sát tinh và Tuần, Triệt xét theo cung mà cách nói tới: hai cách của Điền Trạch nhìn vào Điền, còn lại nhìn vào Mệnh.
  const FOCUS = { nguyet_sinh_thuong_hai: dien, nhat_nguyet_chieu_bich: dien };
  const focusOf = (b) => { const set = [b, m12(b + 4), m12(b + 8), m12(b + 6)], P = c.byB[b]; return { id: P.id, name: P.name, sat: SAT6.filter((n) => set.includes(p[n])), voided: !!(P.tuan || P.triet) }; };
  const withFocus = (x) => { const focus = focusOf(FOCUS[x.id] ?? me); return { ...x, focus, notes: [focus.sat.length ? `Có sát tinh hội về: ${focus.sat.join(', ')}` : `Không có sát tinh hội về ${focus.name}`, focus.voided ? `Cung ${focus.name} gặp Tuần hoặc Triệt` : null].filter(Boolean) }; };
  return [...D07.tu_vi_toan_thu_12_classic_patterns.filter((x) => rules[x.id][0]).map((x) => ({ id: x.id, name: x.name_vi, why: rules[x.id][1], summary: x.summary })), ...D16.patterns.filter((x) => rules[x.id]).map((x) => ({ id: x.id, name: x.name_vi, hanzi: x.hanzi, tone: x.tone, why: x.trigger, summary: x.trigger }))].map(withFocus);
}

const starText = (s) => s.name + (s.bright ? ` (${s.bright})` : '') + (s.hoa ? ` ${s.hoa}` : '');
function sectionsOf(c) {
  const pal = (p) => {
    const main = p.stars.filter((s) => s.kind === 'chinh'), rest = p.stars.filter((s) => s.kind !== 'chinh'), opp = c.byB[m12(p.b + 6)];
    const tags = [p.isThan && 'Thân cư', p.tuan && 'Tuần', p.triet && 'Triệt'].filter(Boolean);
    return item(`${p.name} (${p.can} ${p.chi})`, (main.length ? main.map(starText).join(', ') : `Vô chính diệu, xét cung đối: ${opp.stars.filter((s) => s.kind === 'chinh').map(starText).join(', ')}`) + (tags.length ? ` · ${tags.join(', ')}` : ''),
      `Cung thứ ${CUNG.findIndex((x) => x.id === p.id) + 1} tính thuận từ Mệnh. Sao khác: ${rest.map(starText).join(', ') || 'không có'}${p.daiHan ? `. Đại hạn ${p.daiHan.join('–')} tuổi mụ` : ''}. Các vòng: ${[p.trangSinh, p.bacSi, p.thaiTue].filter(Boolean).join(', ')}`,
      ['cung.' + p.id, ...main.map((s) => s.ref), ...rest.filter((s) => s.kind !== 'phu' || s.hoa).map((s) => s.ref), ...p.stars.filter((s) => s.hoa).map((s) => 'hoa.' + slug(s.hoa.slice(4))), p.tuan && 'sao.tuan', p.triet && 'sao.triet', !main.length && 'tv.vo_chinh_dieu'].filter(Boolean));
  };
  const where = (n) => c.byB[c.pos[n]];
  return [
    { id: 'tv_tong', title: 'Thông tin nền', note: '', items: [
      item('Ngày âm lịch', lunarText(c.lunar), c.lunar.leap ? `Sinh tháng nhuận, dùng tháng ${c.monthUsed} để an sao` : 'Quy đổi theo lịch đang dùng tại nơi sinh', 'lich.am_lich'),
      item('Cung Mệnh', `${CHI[c.menh]}`, `Từ Dần đếm thuận tới tháng ${c.monthUsed}, rồi đếm nghịch tới giờ ${CHI[c.h]}`, 'cung.menh'),
      item('Cung Thân', `${CHI[c.than]} (Thân cư ${c.byB[c.than].name})`, `Từ Dần đếm thuận tới tháng ${c.monthUsed}, rồi đếm thuận tới giờ ${CHI[c.h]}`, 'cung.than'),
      item('Cục', c.cucName, `Nạp âm của cung Mệnh ${CAN[(((c.yc % 5) * 2 + 2) + m12(c.menh - 2)) % 10]} ${CHI[c.menh]} là ${c.menhNayin}`, 'tv.cuc'),
      item('Mệnh chủ, Thân chủ', `${c.menhChu}, ${c.thanChu}`, 'Mệnh chủ tra theo chi cung Mệnh, Thân chủ tra theo chi năm sinh', ['tv.menh_chu', starRef(c.menhChu), starRef(c.thanChu)]),
    ] },
    { id: 'tv_cung', title: '12 cung', note: 'Đọc một cung cùng cung đối và hai cung tam hợp của nó.', items: c.palaces.map(pal) },
    { id: 'tv_hoa', title: 'Tứ Hóa năm sinh', note: '', items: Object.keys(HOA).map((k) => item(HOA[k], `${c.sihua[k]} tại cung ${where(c.sihua[k]).name}`, `Can năm ${CAN[c.yc]}: bốn sao biến hóa là ${Object.values(c.sihua).filter((x) => typeof x === 'string').join(', ')}`, ['hoa.' + k, starRef(c.sihua[k]), 'cung.' + where(c.sihua[k]).id])) },
    { id: 'tv_phihoa', title: 'Phi hóa từ mỗi cung', note: 'Can của từng cung cũng làm bốn sao biến hóa. Kỹ thuật này cho thấy cung nào ảnh hưởng tới cung nào.', items: c.palaces.map((p) => { const t = sihuaOf(CAN.indexOf(p.can)); return item(`${p.name} (can ${p.can})`, Object.keys(HOA).map((k) => `${HOA[k].slice(4)} → ${where(t[k]).name.replace(' (Giao Hữu)', '')}`).join(', '), `Can ${p.can}: ${Object.keys(HOA).map((k) => `${t[k]} ${HOA[k]}`).join(', ')}`, ['tv.phi_hoa', 'cung.' + p.id]); }) },
    { id: 'tv_cach', title: 'Tổ hợp sao khớp với sách', note: `Kiểm tra ${D07.tu_vi_toan_thu_12_classic_patterns.length + D16.patterns.length} tổ hợp. Tên gọi cổ thường nói mạnh, nên đọc kèm phần điều kiện.`, items: c.patterns.map((p) => item(p.name, p.summary, `${p.why}. ${p.notes.join('. ')}${p.rate != null ? `. Khoảng ${String(p.rate).replace('.', ',')} trong 100 lá số có tổ hợp này` : ''}`, 'tvcach.' + p.id)) },
  ];
}

const tieuHanAt = (c, age) => (c.gender && age > 0 ? m12(byGroup(D03.forecast_cycles.tieu_han_start_age_1, c.yb) + (c.gender === 'male' ? 1 : -1) * (age - 1)) : null);
const daiHanOf = (c, age) => c.palaces.find((p) => p.daiHan && age >= p.daiHan[0] && age <= p.daiHan[1]) || null;
/** Lưu niên đại hạn (phái Việt): năm 1 ở cung đại hạn, năm 2 sang cung đối, năm 3 lùi một cung, năm 4 về cung đối, rồi đi tiếp theo chiều của đại hạn. */
export function luuNienDaiHan(c, age) {
  const p = daiHanOf(c, age); if (!p) return null; const k = age - p.daiHan[0], dir = c.forward ? 1 : -1;
  return k === 0 ? p.b : m12(p.b + 6 + dir * (k === 1 ? 0 : k === 2 ? -1 : k - 3));
}
/** Cung làm gốc để tính tháng: phái Việt lấy tiểu hạn, bản thông dụng lấy cung có chi của năm. */
const monthBase = (c, age, tb) => (c.school === 'vn' ? tieuHanAt(c, age) ?? tb : tb);

/** Bàn lá số cho một năm xem: cung lưu niên, cung đại vận, tháng lưu nguyệt và các sao lưu. */
export function yearOverlay(c, year) {
  const tb = (year + 8) % 12, tc = (year + 6) % 10, age = year - c.lunar.year + 1, loc = AUX.loc_ton_by_year_stem[tc], kv = AUX.thien_khoi_viet_by_year_stem_toan_thu[tc], sh = sihuaOf(tc), stars = {};
  const put = (n, b, ref) => { (stars[m12(b)] ??= []).push({ name: 'L.' + n, ...starMeta(n), ref: ref || starRef(n) }); };
  put('Thái Tuế', tb, 'tv.vong_thai_tue'); put('Tang Môn', tb + 2, 'tv.vong_thai_tue'); put('Bạch Hổ', tb + 8, 'tv.vong_thai_tue');
  put('Lộc Tồn', loc); put('Kình Dương', loc + 1); put('Đà La', loc - 1); put('Thiên Mã', byGroup(AUX.thien_ma_by_year_branch_group, tb)); put('Thiên Khôi', kv.khoi); put('Thiên Việt', kv.viet);
  put('Văn Xương', [5, 6, 8, 9, 8, 9, 11, 0, 2, 3][tc]); put('Văn Khúc', [9, 8, 6, 5, 6, 5, 3, 2, 0, 11][tc]); put('Thiên Khốc', 6 - tb); put('Thiên Hư', 6 + tb); put('Đào Hoa', at4(tb, 9, 3, 6, 0)); put('Hồng Loan', 3 - tb); put('Kiếp Sát', at4(tb, 5, 11, 2, 8));
  for (const k of Object.keys(HOA)) put(HOA[k], c.pos[sh[k]], 'hoa.' + k);
  const dv = daiHanOf(c, age), ln = c.school === 'vn' ? luuNienDaiHan(c, age) ?? tb : tb, SHORT = { menh: 'Mệnh', phu_mau: 'Phụ', phuc_duc: 'Phúc', dien_trach: 'Điền', quan_loc: 'Quan', no_boc: 'Nô', thien_di: 'Di', tat_ach: 'Tật', tai_bach: 'Tài', tu_tuc: 'Tử', phu_the: 'Phối', huynh_de: 'Huynh' }, at = (start, b) => SHORT[CUNG[m12(b - start)].id];
  const thOf = {}; for (let m = 1; m <= 12; m++) thOf[m12(monthBase(c, age, tb) - (c.monthUsed - 1) + c.h + (m - 1))] = m;
  const tieuHan = tieuHanAt(c, age);
  return { year, age, pillar: `${CAN[tc]} ${CHI[tb]}`, palaces: Object.fromEntries(c.palaces.map((p) => [p.b, { luu: 'LN.' + at(ln, p.b), dai: dv ? 'ĐV.' + at(dv.b, p.b) : null, month: thOf[p.b], stars: stars[p.b] || [], isDaiVan: dv?.b === p.b, isLuuNien: ln === p.b, isThaiTue: tb === p.b, isTieuHan: tieuHan === p.b }])) };
}

/** Các tầng hạn tại một ngày dương lịch. */
export function tuviTiming(c, date, calendarTz = 7) {
  const L = solarToLunar(date, calendarTz), tb = (L.year + 8) % 12, tc = (L.year + 6) % 10, age = L.year - c.lunar.year + 1, items = [];
  const show = (label, b, how, ref) => { const p = c.byB[m12(b)], q = p.stars.filter((s) => s.kind !== 'phu' || s.hoa); items.push(item(label, `cung ${p.name} (${p.chi}): ${q.filter((s) => s.kind === 'chinh').map(starText).join(', ') || 'vô chính diệu'}`, `${how}. Sao khác: ${q.filter((s) => s.kind !== 'chinh').map(starText).join(', ') || 'không có'}`, [ref, 'cung.' + p.id, ...q.map((s) => s.ref)])); };
  const dh = daiHanOf(c, age), lnd = luuNienDaiHan(c, age);
  if (dh) show('Đại hạn', dh.b, `Tuổi mụ ${age}, nằm trong hạn ${dh.daiHan.join('–')}`, 'tv.dai_han');
  if (c.gender) { const st = byGroup(D03.forecast_cycles.tieu_han_start_age_1, c.yb); show('Tiểu hạn', st + (c.gender === 'male' ? 1 : -1) * (age - 1), `Khởi từ ${CHI[st]} lúc 1 tuổi, ${c.gender === 'male' ? 'nam đi thuận' : 'nữ đi nghịch'}`, 'tv.tieu_han'); }
  if (c.school === 'vn' && lnd != null) show('Lưu niên đại hạn', lnd, `Năm thứ ${age - dh.daiHan[0] + 1} của đại hạn, đi từ cung đại hạn theo quy tắc phái Việt`, 'tv.luu_nien_dai_han');
  show('Lưu niên', tb, `Năm ${CAN[tc]} ${CHI[tb]}, lấy cung ${CHI[tb]}`, 'tv.luu_nien');
  const lm = m12(monthBase(c, age, tb) - (c.monthUsed - 1) + c.h + (L.month - 1));
  show('Lưu nguyệt', lm, `Tháng ${L.month}${L.leap ? ' nhuận' : ''} âm lịch, tính từ ${c.school === 'vn' && c.gender ? 'cung tiểu hạn' : 'cung lưu niên'}, lùi tới tháng sinh rồi tiến tới giờ sinh`, 'tv.luu_nguyet');
  show('Lưu nhật', lm + L.day - 1, `Ngày ${L.day} âm lịch, đếm thuận từ cung lưu nguyệt`, 'tv.luu_nhat');
  const sh = sihuaOf(tc);
  for (const k of Object.keys(HOA)) { const p = c.byB[c.pos[sh[k]]]; items.push(item(`Lưu ${HOA[k]}`, `${sh[k]} tại cung ${p.name}`, `Can năm ${CAN[tc]}`, ['hoa.' + k, starRef(sh[k]), 'cung.' + p.id])); }
  return { id: 'tv_han', title: `Tử Vi tại ngày ${isoDate(date)} (${lunarText(L)})`, note: '', items, lunar: L, age };
}
