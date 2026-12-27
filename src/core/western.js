// Chiêm tinh phương Tây (hoàng đạo nhiệt đới): bản đồ sao gốc, profection, transit, solar return.
import * as A from 'astronomy-engine';
import { D04, mod, pad, item } from './util.js';
import { isoDate, wall } from './time.js';

const RAD = Math.PI / 180, DAY = 864e5, SIGNS = D04.zodiac_signs, PLANETS = [...D04.planets].sort((a, b) => (b.id === 'Sun') - (a.id === 'Sun')); // Mặt Trời đứng đầu
const deg = (x) => mod(x, 360);
export const signOf = (lon) => SIGNS[Math.floor(deg(lon) / 30)];
export const fmt = (lon) => { const l = deg(lon) % 30, d = Math.floor(l), m = Math.floor((l - d) * 60); return `${d}°${pad(m)}′ ${signOf(lon).name_vi}`; };
const EXALT = { Sun: 0, Moon: 1, Mercury: 5, Venus: 11, Mars: 9, Jupiter: 3, Saturn: 6 };
const lower = (s) => s.toLowerCase();
const pRef = (id) => 'planet.' + lower(id);
const nameOf = (id) => ({ asc: 'Cung Mọc', mc: 'Thiên Đỉnh', node: 'La Hầu (Nút Bắc)' }[id] || PLANETS.find((p) => p.id === id).name_vi);
const refOf = (id) => ({ asc: 'west.asc', mc: 'west.mc', node: 'west.node' }[id] || pRef(id));

export function longitude(id, ms) {
  const t = new Date(ms);
  if (id === 'Sun') return A.SunPosition(t).elon;
  if (id === 'Moon') return A.EclipticGeoMoon(t).lon;
  return A.Ecliptic(A.GeoVector(A.Body[id], t, true)).elon;
}
/** Nút Bắc trung bình (Meeus 47.7). */
export function meanNode(ms) { const T = (ms / DAY + 2440587.5 - 2451545) / 36525; return deg(125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + T * T * T / 467441); }
const diff = (a, b) => mod(a - b + 180, 360) - 180;
const speed = (id, ms) => diff(longitude(id, ms + DAY / 2), longitude(id, ms - DAY / 2));

export function angles(ms, lat, lng) {
  const t = A.MakeTime(new Date(ms)), th = deg(A.SiderealTime(t) * 15 + lng) * RAD, e = A.e_tilt(t).tobl * RAD, f = lat * RAD;
  return {
    asc: deg(Math.atan2(Math.cos(th), -(Math.sin(th) * Math.cos(e) + Math.tan(f) * Math.sin(e))) / RAD),
    mc: deg(Math.atan2(Math.sin(th), Math.cos(th) * Math.cos(e)) / RAD), ramc: th / RAD, eps: e / RAD,
  };
}
/** Đỉnh 12 nhà. Placidus trả về null ở vĩ độ mà phép tính không xác định. */
export function houseCusps(ang, lat, system = 'whole_sign') {
  if (system === 'whole_sign') return Array.from({ length: 12 }, (_, i) => deg(Math.floor(ang.asc / 30) * 30 + 30 * i));
  if (system === 'equal') return Array.from({ length: 12 }, (_, i) => deg(ang.asc + 30 * i));
  const e = ang.eps * RAD, f = lat * RAD, out = Array(12);
  const cusp = (H, frac) => { // H: góc cộng vào RAMC, frac: phần cung bán nhật
    let ra = deg(ang.ramc + H);
    for (let i = 0; i < 60; i++) {
      const lon = Math.atan2(Math.sin(ra * RAD), Math.cos(ra * RAD) * Math.cos(e)), dec = Math.asin(Math.sin(e) * Math.sin(lon)), x = Math.tan(f) * Math.tan(dec);
      if (Math.abs(x) > 1) return null;
      const ad = Math.asin(x) / RAD, next = H < 90 ? ang.ramc + frac * (90 + ad) : ang.ramc + 180 - frac * (90 - ad);
      if (Math.abs(diff(next, ra)) < 1e-9) { ra = deg(next); break; }
      ra = deg(next);
    }
    return deg(Math.atan2(Math.sin(ra * RAD), Math.cos(ra * RAD) * Math.cos(e)) / RAD);
  };
  const c11 = cusp(30, 1 / 3), c12 = cusp(60, 2 / 3), c2 = cusp(120, 2 / 3), c3 = cusp(150, 1 / 3);
  if ([c11, c12, c2, c3].includes(null)) return null;
  Object.assign(out, { 0: ang.asc, 1: c2, 2: c3, 3: deg(ang.mc + 180), 4: deg(c11 + 180), 5: deg(c12 + 180), 6: deg(ang.asc + 180), 7: deg(c2 + 180), 8: deg(c3 + 180), 9: ang.mc, 10: c11, 11: c12 });
  return out;
}
export const houseOf = (lon, cusps) => { for (let i = 0; i < 12; i++) if (mod(lon - cusps[i], 360) < mod(cusps[(i + 1) % 12] - cusps[i], 360)) return i + 1; return 12; };

export function dignity(id, lon) {
  const s = signOf(lon).index, own = SIGNS.filter((x) => x.classical_ruler === id).map((x) => x.index), out = [];
  if (own.includes(s)) out.push(['domicile', 'Tại gia']); if (EXALT[id] === s) out.push(['exaltation', 'Vượng địa']);
  if (own.includes((s + 6) % 12)) out.push(['detriment', 'Tại thù']); if (EXALT[id] != null && (EXALT[id] + 6) % 12 === s) out.push(['fall', 'Tại tử']);
  return out;
}
function aspectBetween(a, b, key) {
  const d = Math.abs(diff(a, b));
  for (const x of D04.major_aspects) if (Math.abs(d - x.angle) <= x[key]) return { ...x, orb: Math.abs(d - x.angle) };
  return null;
}
const PHASES = ['Trăng non', 'Lưỡi liềm đầu tháng', 'Thượng huyền', 'Trăng gần tròn', 'Trăng tròn', 'Trăng bắt đầu khuyết', 'Hạ huyền', 'Lưỡi liềm cuối tháng'];
export const moonPhase = (ms) => PHASES[Math.floor(deg(A.MoonPhase(new Date(ms)) + 22.5) / 45)];

export function calcWestern(birth, opt = {}) {
  const ms = birth.utc, full = birth.hourKnown && birth.lat != null;
  const pts = PLANETS.map((p) => { const lon = longitude(p.id, ms); return { id: p.id, name: p.name_vi, lon, retro: !['Sun', 'Moon'].includes(p.id) && speed(p.id, ms) < 0, dignity: dignity(p.id, lon) }; });
  pts.push({ id: 'node', name: nameOf('node'), lon: meanNode(ms), retro: false, dignity: [] });
  const sys = opt.houseSystem || 'whole_sign';
  let ang = null, cusps = null, sect = null;
  if (full) {
    ang = angles(ms, birth.lat, birth.lng); cusps = houseCusps(ang, birth.lat, sys) || houseCusps(ang, birth.lat);
    for (const p of pts) p.house = houseOf(p.lon, cusps);
    sect = mod(pts.find((p) => p.id === 'Sun').lon - ang.asc, 360) >= 180 ? 'day' : 'night';
  }
  const moonSigns = birth.hourKnown ? null : [...new Set([birth.dayStart, birth.dayEnd].map((t) => signOf(longitude('Moon', t)).name_vi))];
  const list = [...pts.filter((p) => p.id !== 'node'), ...(full ? [{ id: 'asc', name: nameOf('asc'), lon: ang.asc }, { id: 'mc', name: nameOf('mc'), lon: ang.mc }] : [])];
  const aspects = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    if (['asc', 'mc'].includes(list[i].id)) continue;
    if (!birth.hourKnown && (list[i].id === 'Moon' || list[j].id === 'Moon')) continue;
    const x = aspectBetween(list[i].lon, list[j].lon, 'orb_natal'); if (x) aspects.push({ a: list[i].id, b: list[j].id, ...x });
  }
  aspects.sort((a, b) => a.orb - b.orb);
  const c = { birth, points: pts, angles: ang, cusps, houseSystem: sys, sect, aspects, moonSigns, phase: moonPhase(ms) };
  c.sections = sectionsOf(c); return c;
}
function sectionsOf(c) {
  const how = 'Kinh độ hoàng đạo tại thời điểm sinh, tính bằng astronomy-engine', secs = [];
  const pItem = (p) => {
    const s = signOf(p.lon), amb = p.id === 'Moon' && c.moonSigns?.length > 1;
    return item(p.name, amb ? `${c.moonSigns.join(' hoặc ')} (trong ngày Mặt Trăng đổi cung)` : fmt(p.lon) + (p.house ? `, nhà ${p.house}` : '') + (p.retro ? ', nghịch hành' : '') + (p.dignity.length ? ` · ${p.dignity.map((d) => d[1]).join(', ')}` : ''), `Kinh độ ${p.lon.toFixed(2)}°. ${how}`,
      [refOf(p.id), 'sign.' + s.id, p.house && 'house.' + p.house, p.retro && 'west.retrograde', ...p.dignity.map((d) => 'dignity.' + d[0])].filter(Boolean));
  };
  if (c.angles) {
    const s = signOf(c.angles.asc), ru = c.points.find((p) => p.id === s.classical_ruler);
    secs.push({ id: 'cn_truc', title: 'Các trục', note: '', items: [
      item('Cung Mọc', fmt(c.angles.asc), 'Độ hoàng đạo đang mọc ở chân trời Đông tại nơi sinh', ['west.asc', 'sign.' + s.id]),
      item('Thiên Đỉnh', fmt(c.angles.mc), 'Độ hoàng đạo trên kinh tuyến nơi sinh', ['west.mc', 'sign.' + signOf(c.angles.mc).id]),
      item('Chủ tinh Cung Mọc', `${ru.name} ở ${fmt(ru.lon)}, nhà ${ru.house}`, `Chủ tinh cổ điển của ${s.name_vi}`, ['west.chart_ruler', refOf(ru.id), 'house.' + ru.house]),
      item('Sinh ban ngày hay ban đêm', c.sect === 'day' ? 'Ban ngày' : 'Ban đêm', 'Mặt Trời ở trên hay dưới chân trời', 'west.sect'),
    ] });
  }
  secs.push({ id: 'cn_sao', title: 'Hành tinh', note: c.angles ? `Hệ nhà: ${{ whole_sign: 'Whole Sign', equal: 'Equal', placidus: 'Placidus' }[c.houseSystem]}.` : 'Chưa đủ giờ và nơi sinh nên chưa có Cung Mọc và 12 nhà.', items: [...c.points.map(pItem), item('Pha Mặt Trăng', c.phase, 'Góc giữa Mặt Trăng và Mặt Trời', 'west.moon_phase')] });
  secs.push({ id: 'cn_goc', title: 'Góc chiếu', note: 'Sắp theo độ lệch, càng nhỏ càng chặt.', items: c.aspects.slice(0, 18).map((a) => item(`${nameOf(a.a)} – ${nameOf(a.b)}`, `${a.name_vi} (${a.angle}°), lệch ${a.orb.toFixed(1)}°`, `Khoảng cách góc nằm trong dung sai ${a.orb_natal}°`, ['aspect.' + a.id, refOf(a.a), refOf(a.b)])) });
  return secs;
}

// ---------- Theo thời gian ----------
export function ageAt(birthDate, d) { return d.y - birthDate.y - (d.m < birthDate.m || (d.m === birthDate.m && d.d < birthDate.d) ? 1 : 0); }
export function profection(c, date) {
  if (!c.angles) return null;
  const age = ageAt(c.birth.clock, date), house = (age % 12) + 1, sign = SIGNS[(signOf(c.angles.asc).index + house - 1) % 12], lord = c.points.find((p) => p.id === sign.classical_ruler);
  return { age, house, sign, lord };
}
/** Thời điểm chính xác một hành tinh đang đi tạo góc chiếu với điểm gốc trong khoảng [from, to]. */
export function transits(c, from, to, ids = ['Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']) {
  const targets = [...c.points.filter((p) => p.id !== 'node' && !(p.id === 'Moon' && !c.birth.hourKnown)), ...(c.angles ? [{ id: 'asc', lon: c.angles.asc }, { id: 'mc', lon: c.angles.mc }] : [])], out = [];
  for (const id of ids) {
    const step = id === 'Moon' ? DAY / 8 : DAY, T = [], L = [];
    for (let t = from - step; t <= to + step; t += step) { T.push(t); L.push(longitude(id, t)); }
    for (const n of targets) for (const a of D04.major_aspects) for (const side of a.angle % 180 === 0 ? [1] : [1, -1]) {
      const goal = deg(n.lon + side * a.angle), f = (t) => diff(longitude(id, t), goal);
      for (let i = 1; i < T.length; i++) {
        const f0 = diff(L[i - 1], goal), f1 = diff(L[i], goal);
        if (f0 * f1 > 0 || Math.abs(f0) > 90 || Math.abs(f1) > 90) continue;
        let lo = T[i - 1], hi = T[i], flo = f0; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2, v = f(m); if (flo * v <= 0) hi = m; else { lo = m; flo = v; } }
        if (hi >= from && hi <= to) out.push({ at: hi, transit: id, natal: n.id, aspect: a, retro: L[i] !== L[i - 1] && diff(L[i], L[i - 1]) < 0 });
      }
    }
  }
  return out.sort((a, b) => a.at - b.at);
}
export function lunations(c, from, to) {
  const out = []; for (const [ph, name] of [[0, 'Trăng non'], [180, 'Trăng tròn']]) { let t = A.SearchMoonPhase(ph, new Date(from), 40); while (t && t.date.getTime() <= to) { const at = t.date.getTime(), lon = longitude('Moon', at); out.push({ at, name, lon, house: c.cusps ? houseOf(lon, c.cusps) : null }); t = A.SearchMoonPhase(ph, new Date(at + 20 * DAY), 40); } }
  return out.sort((a, b) => a.at - b.at);
}
export function solarReturn(c, year) {
  const t = A.SearchSunLongitude(c.points.find((p) => p.id === 'Sun').lon, new Date(Date.UTC(year, c.birth.clock.m - 1, c.birth.clock.d) - 5 * DAY), 12).date.getTime();
  return { at: t, asc: c.birth.lat != null ? angles(t, c.birth.lat, c.birth.lng).asc : null };
}
export function westernTiming(c, date, days = 30) {
  const from = Date.UTC(date.y, date.m - 1, date.d) - 7 * 36e5, to = from + days * DAY, items = [], when = (ms) => isoDate(wall(ms, 420)), pr = profection(c, date);
  const end = wall(to, 420), later = pr && profection(c, end);
  for (const [x, label] of pr ? [[pr, 'Profection'], ...(later.age > pr.age ? [[later, 'Profection từ sinh nhật tới']] : [])] : []) items.push(item(label, `${x.age} tuổi → nhà ${x.house}, cung ${x.sign.name_vi}. Chủ tinh năm: ${x.lord.name}`, `Lấy tuổi tròn chia 12 dư ${x.age % 12}, đếm từ nhà 1. Đổi vào ngày sinh nhật`, ['west.profection', 'house.' + x.house, 'sign.' + x.sign.id, refOf(x.lord.id)]));
  const mn = longitude('Moon', from + DAY / 2), mh = c.cusps ? houseOf(mn, c.cusps) : null; items.push(item('Mặt Trăng trong ngày', `${fmt(mn)}${mh ? `, nhà ${mh}` : ''}, ${lower(moonPhase(from + DAY / 2))}`, 'Vị trí lúc 12 giờ trưa Việt Nam. Mặt Trăng đi khoảng 13 độ mỗi ngày', ['planet.moon', 'sign.' + signOf(mn).id, mh && 'house.' + mh, 'west.moon_phase'].filter(Boolean)));
  const sr = solarReturn(c, date.y); items.push(item(`Solar Return ${date.y}`, `${when(sr.at)}${sr.asc != null && c.birth.hourKnown ? `, Cung Mọc ${fmt(sr.asc)}` : ''}`, 'Lúc Mặt Trời về đúng kinh độ khi sinh. Cung Mọc tính tại nơi sinh', 'west.solar_return'));
  for (const l of lunations(c, from, to)) items.push(item(l.name, `${when(l.at)} ở ${fmt(l.lon)}${l.house ? `, nhà ${l.house}` : ''}`, 'Mặt Trăng và Mặt Trời thẳng hàng hoặc đối nhau', ['west.moon_phase', 'sign.' + signOf(l.lon).id, l.house && 'house.' + l.house].filter(Boolean)));
  for (const t of transits(c, from, to)) items.push(item(`${nameOf(t.transit)} đang đi`, `${t.aspect.name_vi} ${nameOf(t.natal)} gốc, đúng góc ngày ${when(t.at)}${t.retro ? ' (nghịch hành)' : ''}`, `Góc ${t.aspect.angle}° giữa vị trí hiện tại và vị trí lúc sinh`, ['west.transit', refOf(t.transit), 'aspect.' + t.aspect.id, refOf(t.natal)]));
  return { id: 'cn_han', title: `Chiêm tinh ${days} ngày từ ${isoDate(date)}`, note: 'Chỉ liệt kê góc chiếu chạm đúng độ trong khoảng này, từ Sao Hỏa trở ra.', items, profection: pr, phase: deg(A.MoonPhase(new Date(from + DAY / 2))) / 360 };
}
