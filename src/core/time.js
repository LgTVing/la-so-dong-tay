// Tầng thời gian: JDN, múi giờ lịch sử, giờ mặt trời, tiết khí, âm lịch.
import * as Astro from 'astronomy-engine';
import { D01, D08, mod, pad } from './util.js';

const DAY = 864e5, HOUR = 36e5, MIN = 6e4;

export function jdn(y, m, d) {
  const a = Math.floor((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3;
  return d + Math.floor((153 * M + 2) / 5) + 365 * Y + Math.floor(Y / 4) - Math.floor(Y / 100) + Math.floor(Y / 400) - 32045;
}
export function fromJdn(j) {
  const t = new Date((j - 2440588) * DAY);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
export const isoDate = ({ y, m, d }) => `${y}-${pad(m)}-${pad(d)}`;
/** Các trường giờ đồng hồ của một thời điểm UTC tại độ lệch offsetMin. */
export function wall(ms, offsetMin) {
  const t = new Date(ms + offsetMin * MIN);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), h: t.getUTCHours(), mi: t.getUTCMinutes() };
}
const dayAt = (ms, tzH) => Math.floor((ms + tzH * HOUR) / DAY) + 2440588;

/** Độ lệch UTC (phút) của một múi giờ IANA tại giờ địa phương cho trước. */
function ianaOffset(zone, { y, m, d, h = 12, mi = 0 }) {
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const at = (ms) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(ms)).map((x) => [x.type, +x.value]));
    return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - ms) / MIN);
  };
  const o1 = at(guess);
  return at(guess - o1 * MIN);
}

export const regionOf = (lat) => (lat != null && lat < D08.region_split_latitude ? 'south' : 'north');

/** Múi giờ đang có hiệu lực tại nơi và ngày sinh. */
export function resolveOffset(date, place) {
  if (place?.timezone && !/Ho_Chi_Minh|Saigon|Hanoi/.test(place.timezone)) {
    return { offsetMin: ianaOffset(place.timezone, date), certain: true, note: place.timezone };
  }
  const iso = isoDate(date), known = place?.lat != null, region = regionOf(place?.lat);
  const pick = (r) => D08.timezone_history_vietnam.find((x) => iso <= x.to && (x.region === 'all' || x.region === r));
  const row = pick(region), other = pick(region === 'south' ? 'north' : 'south');
  const out = { offsetMin: row.offset_min, altOffsetMin: row.alt_offset_min, certain: row.certain, note: row.note };
  // Không biết nơi sinh mà hai miền khác giờ: phải nói ra.
  if (!known && other.offset_min !== row.offset_min) Object.assign(out, { altOffsetMin: other.offset_min, certain: false, note: 'Hai miền dùng giờ khác nhau, cần biết nơi sinh' });
  return out;
}

export const sunLongitude = (ms) => Astro.SunPosition(new Date(ms)).elon;

const lonCache = new Map();
/** Thời điểm (ms UTC) Mặt Trời đạt kinh độ lon trong năm dương y. */
export function solarTermTime(lon, y) {
  const k = lon + '|' + y;
  if (!lonCache.has(k)) lonCache.set(k, Astro.SearchSunLongitude(lon, new Date(Date.UTC(y, 0, 1)), 370).date.getTime());
  return lonCache.get(k);
}

/** Tháng tiết khí 1..12 (1 = Dần) và hai Tiết bao quanh thời điểm. */
export function solarMonth(ms) {
  const lon = sunLongitude(ms);
  const idx = Math.floor(mod(lon - 315, 360) / 30); // 0 = Dần
  const startLon = mod(315 + 30 * idx, 360), nextLon = mod(startLon + 30, 360);
  const y = new Date(ms).getUTCFullYear();
  const near = (l, dir) => [y - 1, y, y + 1].map((yy) => solarTermTime(l, yy)).filter((t) => (dir < 0 ? t <= ms : t > ms)).sort((a, b) => (dir < 0 ? b - a : a - b))[0];
  const nameOf = (l) => D01.solar_terms_24.find((t) => t.sun_longitude_deg === l).name_vi;
  return { month: idx + 1, lon, prev: { name: nameOf(startLon), at: near(startLon, -1) }, next: { name: nameOf(nextLon), at: near(nextLon, 1) } };
}
export function solarTermOf(ms) {
  const i = Math.floor(mod(sunLongitude(ms) - 315, 360) / 15);
  return D01.solar_terms_24[i];
}

/** Chênh lệch (phút) giữa giờ mặt trời thật và giờ đồng hồ. */
export function trueSolarShift(ms, offsetMin, lng) {
  const eot = equationOfTime(ms);
  return 4 * (lng - offsetMin / 4) + eot;
}
export function equationOfTime(ms) {
  const ha = Astro.HourAngle(Astro.Body.Sun, new Date(ms), new Astro.Observer(0, 0, 0));
  const utcMin = (ms % DAY + DAY) % DAY / MIN;
  let e = mod(ha + 12, 24) * 60 - utcMin;
  if (e > 720) e -= 1440; if (e < -720) e += 1440;
  return e;
}

// ---------- Âm lịch ----------
const nmCache = new Map(), suiCache = new Map();
function newMoons(y) {
  if (nmCache.has(y)) return nmCache.get(y);
  const out = [], end = Date.UTC(y + 1, 1, 1);
  let t = Astro.SearchMoonPhase(0, new Date(Date.UTC(y - 1, 9, 15)), 40);
  while (t.date.getTime() < end) { out.push(t.date.getTime()); t = Astro.SearchMoonPhase(0, new Date(t.date.getTime() + 25 * DAY), 40); }
  nmCache.set(y, out); return out;
}
/** Các tháng âm từ tháng 11 năm y-1 tới trước tháng 11 năm y. */
function lunarYearMonths(y, tzH) {
  const key = y + '|' + tzH;
  if (suiCache.has(key)) return suiCache.get(key);
  const s0 = dayAt(solarTermTime(270, y - 1), tzH), s1 = dayAt(solarTermTime(270, y), tzH);
  const starts = [...new Set([...newMoons(y - 1), ...newMoons(y)].map((t) => dayAt(t, tzH)))].sort((a, b) => a - b);
  const i0 = starts.filter((x) => x <= s0).length - 1, i1 = starts.filter((x) => x <= s1).length - 1;
  const ms = starts.slice(i0, i1 + 1), hasLeap = ms.length === 14, out = [];
  const zhong = (j) => Math.floor(sunLongitude((j - 2440588) * DAY - tzH * HOUR) / 30);
  let num = 11, used = false;
  for (let i = 0; i < ms.length - 1; i++) {
    const leap = hasLeap && !used && i > 0 && zhong(ms[i]) === zhong(ms[i + 1]);
    if (leap) used = true; else if (i > 0) num = (num % 12) + 1;
    out.push({ start: ms[i], end: ms[i + 1], month: num, leap, year: num >= 11 && i < 3 ? y - 1 : y });
  }
  suiCache.set(key, out); return out;
}
export function solarToLunar({ y, m, d }, tzH = 7) {
  const j = jdn(y, m, d);
  for (const yy of [y, y + 1]) for (const o of lunarYearMonths(yy, tzH))
    if (j >= o.start && j < o.end) return { year: o.year, month: o.month, day: j - o.start + 1, leap: o.leap };
  throw new Error('Ngoài phạm vi âm lịch');
}
export function lunarToSolar({ year, month, day, leap = false }, tzH = 7) {
  for (const yy of [year, year + 1]) for (const o of lunarYearMonths(yy, tzH))
    if (o.year === year && o.month === month && o.leap === leap && day >= 1 && day <= o.end - o.start) return fromJdn(o.start + day - 1);
  return null;
}
export const lunarText = (l) => `${l.day}/${l.month}${l.leap ? ' nhuận' : ''}/${l.year} âm lịch`;

/** Lịch âm đang lưu hành tại nơi và ngày sinh: +7 hoặc +8. */
export function calendarInUse(date, place) {
  const from = D08.lunar_calendar_vietnam.utc7_from[regionOf(place?.lat)];
  return isoDate(date) >= from ? 7 : 8;
}
export { Astro };
