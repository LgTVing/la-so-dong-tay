// Ghép toàn bộ: hồ sơ sinh → hai trường phái tách biệt. Không có điểm tổng, không trộn Đông và Tây.
import { CAN, CHI, HANH, item, pad, pillar, pillarName, napAm, mod } from './util.js';
import * as T from './time.js';
import { calcBazi, baziTiming, dayHourPillars } from './bazi.js';
import { calcTuVi, tuviTiming, yearOverlay, SCHOOLS } from './tuvi.js';
import { daySection, findDays } from './trachnhat.js';
import { calcWestern, westernTiming } from './western.js';
import { calcNumerology, numerologyTiming } from './numerology.js';
import { detectCases } from './special-cases.js';

export class InputError extends Error {}
const parseDate = (s, name) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) throw new InputError(`${name} cần có dạng YYYY-MM-DD`);
  const d = { y: +m[1], m: +m[2], d: +m[3] }; if (T.isoDate(T.fromJdn(T.jdn(d.y, d.m, d.d))) !== s) throw new InputError(`${name} không tồn tại`);
  return d;
};

/** Nơi dùng nông lịch Trung Quốc, tính theo UTC+8. Khác lịch Việt Nam ở vài năm, ví dụ Tết 1985. */
const SINO = /^Asia\/(Shanghai|Chongqing|Harbin|Urumqi|Hong_Kong|Macau|Macao|Taipei|Singapore|Kuala_Lumpur|Kuching)$/;
/** input: {date:'YYYY-MM-DD', time?:'HH:mm', gender?, lat?, lng?, timezone?, name?} */
export function makeBirth(input) {
  const date = parseDate(input.date, 'Ngày sinh'); if (date.y < 1900 || date.y > 2100) throw new InputError('Chỉ hỗ trợ năm 1900 đến 2100');
  const tm = input.time ? /^(\d{1,2}):(\d{2})$/.exec(input.time) : null; if (input.time && (!tm || +tm[1] > 23 || +tm[2] > 59)) throw new InputError('Giờ sinh cần có dạng HH:mm');
  if (input.gender && !['male', 'female'].includes(input.gender)) throw new InputError('Giới tính chỉ nhận male hoặc female');
  const num = (v, lim, n) => { if (v == null || v === '') return null; const x = +v; if (!Number.isFinite(x) || Math.abs(x) > lim) throw new InputError(`${n} không hợp lệ`); return x; };
  const lat = num(input.lat, 90, 'Vĩ độ'), lng = num(input.lng, 180, 'Kinh độ'), hasPlace = lat != null && lng != null;
  const place = { lat: hasPlace ? lat : null, timezone: input.timezone }, known = !!tm, isVN = !input.timezone || /Ho_Chi_Minh|Saigon|Hanoi/.test(input.timezone);
  const clock = { ...date, h: known ? +tm[1] : 12, mi: known ? +tm[2] : 0 };
  const build = (o = {}) => {
    const tz = T.resolveOffset(clock, place), off = o.offsetMin ?? tz.offsetMin, utc = Date.UTC(date.y, date.m - 1, date.d, clock.h, clock.mi) - off * 6e4;
    const zi = o.ziAt23 !== false, lunarDate = known && clock.h === 23 && zi ? T.fromJdn(T.jdn(date.y, date.m, date.d) + 1) : date, calendarTz = isVN ? T.calendarInUse(date, place) : SINO.test(input.timezone) ? 8 : 7;
    const shift = known && hasPlace ? T.trueSolarShift(utc, off, lng) : null;
    return {
      input, clock, hourKnown: known, utc, lat: hasPlace ? lat : null, lng: hasPlace ? lng : null, gender: input.gender || null, isVN, tz: { ...tz, offsetMin: off },
      solarShift: shift, solarClock: shift == null ? null : T.wall(utc, off + shift), dayStart: Date.UTC(date.y, date.m - 1, date.d) - off * 6e4, dayEnd: Date.UTC(date.y, date.m - 1, date.d, 23, 59) - off * 6e4,
      lunarDate, calendarTz, lunar: T.solarToLunar(lunarDate, calendarTz), hourBranch: known ? Math.floor(((clock.h + 1) % 24) / 2) : null,
    };
  };
  return { ...build(), build };
}

export function buildReport(input, opt = {}) {
  const birth = makeBirth(input), bazi = calcBazi(birth), tuvi = birth.hourKnown ? calcTuVi({ lunar: birth.lunar, h: birth.hourBranch, gender: birth.gender }, { school: opt.tuviSchool }) : null;
  const western = calcWestern(birth, { houseSystem: opt.houseSystem }), numerology = calcNumerology(birth.clock, input.name);
  const cases = detectCases({ birth, bazi, tuvi, buildBirth: birth.build }), c = birth.clock;
  const missing = [];
  if (!birth.hourKnown) missing.push({ need: 'Giờ sinh', unlocks: 'trụ giờ, toàn bộ Tử Vi, Cung Mọc và 12 nhà' });
  if (birth.lat == null) missing.push({ need: 'Nơi sinh', unlocks: 'giờ mặt trời thật, Cung Mọc và 12 nhà, đúng múi giờ lịch sử' });
  if (!birth.gender) missing.push({ need: 'Giới tính', unlocks: 'đại vận Bát Tự, đại hạn và tiểu hạn Tử Vi' });
  if (!input.name) missing.push({ need: 'Họ tên', unlocks: 'các chỉ số tên trong Thần số học' });
  const base = { id: 'nen_thoi_gian', title: 'Thời gian dùng để tính', note: '', items: [
    item('Dương lịch', `${pad(c.d)}/${pad(c.m)}/${c.y}${birth.hourKnown ? `, ${pad(c.h)}:${pad(c.mi)}` : ''}`, 'Theo thông tin bạn nhập', 'lich.duong_lich'),
    item('Âm lịch', T.lunarText(birth.lunar), `Lịch tính theo UTC+${birth.calendarTz}, là lịch lưu hành tại nơi và thời điểm sinh`, 'lich.am_lich'),
    item('Múi giờ khi sinh', `UTC+${+(birth.tz.offsetMin / 60).toFixed(2)}`, birth.tz.note || 'Giờ chính thức của Việt Nam', 'lich.mui_gio'),
    ...(birth.solarClock ? [item('Giờ mặt trời thật', `${pad(birth.solarClock.h)}:${pad(birth.solarClock.mi)}`, `Lệch ${birth.solarShift.toFixed(0)} phút so với đồng hồ, do kinh độ nơi sinh và phương trình thời gian`, 'lich.gio_mat_troi')] : []),
  ] };
  return {
    birth, cases, missing, base,
    east: { id: 'east', title: 'Phương Đông', systems: [{ id: 'bazi', title: 'Bát Tự', data: bazi, sections: bazi.sections }, ...(tuvi ? [{ id: 'tuvi', title: 'Tử Vi', data: tuvi, sections: tuvi.sections }] : [])] },
    west: { id: 'west', title: 'Phương Tây', systems: [{ id: 'western', title: 'Chiêm tinh', data: western, sections: western.sections }, { id: 'numerology', title: 'Thần số học', data: numerology, sections: numerology.sections }] },
  };
}

/** Các tầng thời gian tại một ngày, vẫn tách hai trường phái. */
export function buildTiming(rep, dateStr, days = 30) {
  const d = parseDate(dateStr, 'Ngày xem'); if (d.y < 1900 || d.y > 2100) throw new InputError('Chỉ hỗ trợ năm 1900 đến 2100');
  const [bz, tv] = rep.east.systems.map((s) => s.data), [we] = rep.west.systems.map((s) => s.data);
  return {
    date: dateStr,
    east: [baziTiming(bz, rep.birth, d), ...(tv ? [tuviTiming(tv, d)] : []), daySection(d, bz)],
    west: [westernTiming(we, d, Math.min(Math.max(+days || 30, 1), 370)), numerologyTiming(rep.birth.clock, d)],
  };
}
/** Dữ liệu vẽ bàn Tử Vi cho một năm xem. */
export function tuviBoard(rep, year) {
  const sys = rep.east.systems.find((s) => s.id === 'tuvi'); if (!sys) return null; const c = sys.data, b = rep.birth, y = Math.trunc(+year) || c.lunar.year; if (y < 1900 || y > 2100) throw new InputError('Năm xem từ 1900 đến 2100');
  const yp = pillar(c.lunar.year + 6, c.lunar.year + 8), mp = pillar((yp.can % 5) * 2 + 2 + c.lunar.month - 1, c.lunar.month + 1), dh = dayHourPillars(b.clock), na = napAm(yp), cucHanh = c.cucName.split(' ')[0], yang = yp.can % 2 === 0;
  const rel = ['Mệnh và Cục cùng hành', 'Mệnh sinh Cục', 'Mệnh khắc Cục', 'Cục khắc Mệnh', 'Cục sinh Mệnh'][mod(HANH.indexOf(cucHanh) - HANH.indexOf(na.element), 5)];
  return {
    school: c.school, schools: SCHOOLS, palaces: c.palaces, overlay: yearOverlay(c, y), menh: c.menh, than: c.than,
    info: { pillars: [['Năm', pillarName(yp), `${c.lunar.year} âm lịch`], ['Tháng', pillarName(mp), `tháng ${c.lunar.month}${c.lunar.leap ? ' nhuận' : ''}`], ['Ngày', pillarName(dh.day), `ngày ${c.lunar.day}`], ['Giờ', pillarName(dh.hour), `canh ${CHI[dh.hour.chi]}`]], amDuong: c.gender ? `${yang ? 'Dương' : 'Âm'} ${c.gender === 'male' ? 'Nam' : 'Nữ'}` : `Năm ${yang ? 'dương' : 'âm'}`, thuanLy: yang === (c.menh % 2 === 0) ? 'Âm dương thuận lý' : 'Âm dương nghịch lý', menh: na.nayin_vi, cuc: c.cucName, relation: rel, menhChu: c.menhChu, thanChu: c.thanChu, can: CAN[yp.can] },
  };
}
export const searchDays = (rep, q) => findDays({ ...q, from: parseDate(q.from, 'Ngày bắt đầu') }, rep.east.systems[0].data);
export { CHI };
