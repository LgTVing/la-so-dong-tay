// Luận Kỳ Môn: chọn giờ và hướng cho một việc. Điểm của từng dấu hiệu do app tự đặt, sách không cho con số.
import { CAN, CHI, slug } from '../core/util.js';
import { isoDate, jdn, fromJdn } from '../core/time.js';
import { board, kyMon, hourRange } from '../core/kymon.js';
import { KM, LEAN, leanOf, say, join, cap } from './content.js';

export const VIEC = Object.entries(KM.viec).map(([id, [name, main, side, gods, need]]) => ({ id, name, main, side: side.split(','), gods: gods.split(','), need }));
const PUR = Object.fromEntries(VIEC.map((v) => [v.id, v])), GOD = { 'Trực Phù': 1, 'Thái Âm': 0.6, 'Lục Hợp': 0.8, 'Cửu Thiên': 0.6, 'Cửu Địa': 0.3, 'Đằng Xà': -0.6, 'Câu Trần': -0.7, 'Bạch Hổ': -0.8, 'Chu Tước': -0.5, 'Huyền Vũ': -0.5 }, DOOR = { Hưu: 0.6, Sinh: 0.6, Khai: 0.6, Cảnh: 0, Đỗ: -0.8, Thương: -1.2, Kinh: -1.2, Tử: -2 };
const MO = { 1: 6, 2: 6, 3: 8 }, HINH = { 4: 3, 5: 2, 6: 8, 7: 9, 8: 4, 9: 4 }, KY = [1, 2, 3]; // chỗ nhập mộ của Ất, Bính, Đinh; chỗ kích hình của sáu nghi
const C = (c) => slug(CAN[c]);

/** Các dấu hiệu của một hướng và điểm nghiêng cho việc định làm. */
export function weighCell(c, p) {
  let v = c.door === p.main ? 3 : p.side.includes(c.door) ? 2 : DOOR[c.door]; const ky = c.thien.filter((x) => KY.includes(x)), kho = ky.filter((x) => MO[x] === c.n), ok = ky.filter((x) => MO[x] !== c.n), cach = [];
  v += ok.length + 0.3 * kho.length; v += GOD[c.god] + (p.gods.includes(c.god) ? 0.5 : 0);
  for (const a of c.thien) for (const b of c.dia) if (KM.cach[`${C(a)}_${C(b)}`]) cach.push(`${C(a)}_${C(b)}`);
  if (c.door === 'Sinh' && c.thien.includes(2) && c.dia.includes(3)) cach.push('thien_don'); if (c.door === 'Khai' && c.thien.includes(1) && c.dia.includes(5)) cach.push('dia_don'); if (c.door === 'Hưu' && c.thien.includes(3) && c.god === 'Thái Âm') cach.push('nhan_don');
  for (const k of cach) v += +KM.cach[k][2]; const hinh = c.thien.some((x) => HINH[x] === c.n); if (hinh) v -= 0.5; if (c.void) v -= 1.5; if (c.ep) v -= 0.8; if (c.ma && p.id === 'di_xa') v += 0.8;
  return { v, ok, kho, cach, hinh, fit: c.door === p.main ? 2 : p.side.includes(c.door) ? 1 : 0 };
}
const hourCost = (k, p) => (k.off ? 1.5 : 0) + (k.still && p.id !== 'tap_trung' ? 1 : 0);
const cutsMemo = {}, at = (l) => [0.12, 0.35, 0.68, 0.9].map((q) => l[Math.floor(q * l.length)]);
/** Mốc năm mức, tính trên cả 1.080 bàn có thể có cho cùng một việc: cell so một hướng với mọi hướng, hour so một giờ với mọi giờ (lấy hướng hợp nhất). */
export const cutsOf = (p) => (cutsMemo[p.id] ||= (() => { const all = [], tops = []; for (const yang of [true, false]) for (let cuc = 1; cuc <= 9; cuc++) for (let i = 0; i < 60; i++) { const b = board({ yang, cuc }, { can: i % 10, chi: i % 12 }), l = b.cells.map((c) => weighCell(c, p).v); all.push(...l); tops.push(Math.max(...l) - hourCost({ still: b.cells.every((c) => c.home) }, p)); } const up = (l) => l.sort((a, b) => a - b); return { cell: at(up(all)), hour: at(up(tops)) }; })());
const scan = (k, p) => { const cuts = cutsOf(p).cell, cost = hourCost(k, p); return k.cells.map((c) => { const w = weighCell(c, p); return { c, ...w, v: w.v - cost, level: leanOf(w.v - cost, cuts) }; }); };

function cellText(x, p) {
  const { c } = x, M = KM.mon[c.door], bits = [], refs = ['km.mon_' + slug(c.door), 'km.than_' + slug(c.god)], add = (t, r) => { bits.push(t); if (r) refs.push(r); };
  add(`Hướng này có cửa ${c.door}, ${M[0]}. ${M[1]}.${x.fit === 2 ? ' Cửa này đúng với việc bạn định làm.' : x.fit === 1 ? ' Cửa này dùng được cho việc bạn định làm.' : ''} Đi cùng ${c.god}: ${KM.than[c.god][0]}`);
  for (const k of x.ok) add(KM.ky[CAN[k]][0], 'km.tam_ky'); if (x.kho.length) add(KM.ky.mo[0], 'km.nhap_mo'); for (const k of x.cach) add(`Có cách ${KM.cach[k][0]}: ${KM.cach[k][1]}`, 'km.cach');
  if (c.void) add(KM.chung.kong[0], 'km.tuan_khong'); if (c.ep) add(KM.chung.ep[0], 'km.mon_buc'); if (x.hinh) add(KM.chung.hinh[0], 'km.kich_hinh'); if (c.ma) add(KM.chung.ma[0], 'km.thien_ma'); add(`Nên nhớ: ${M[2]}`);
  return say(bits.map(cap).join('. ') + '.', [`Cung ${c.n} ${c.quai}, hành ${c.hanh}`, `Can trời ${join(c.thien.map((k) => CAN[k]))}, can đất ${join(c.dia.map((k) => CAN[k]))}`, `Sao ${c.star}: ${KM.sao[c.star.split(',')[0]][0]}`], refs);
}
/** Cả một ngày cho một việc. now: {iso, h} để bỏ các giờ đã qua. chi: canh giờ đang mở. */
export function readKyMon(date, purpose, { chi = null, now = null } = {}) {
  const p = PUR[purpose] || VIEC[0], iso = isoDate(date), hours = CHI.map((name, i) => {
    const k = kyMon(date, i * 2), S = scan(k, p).sort((a, b) => b.v - a.v), gone = now?.iso === iso && now.h >= i * 2 + 1; return { chi: i, name, range: hourRange(i), pillar: `${CAN[k.hour.can]} ${name}`, off: k.off, still: k.still, gone, night: i < 3, level: leanOf(S[0].v, cutsOf(p).hour), best: { n: S[0].c.n, dir: S[0].c.dir, door: S[0].c.door, level: S[0].level, v: S[0].v, fit: S[0].fit }, k, S };
  });
  const live = hours.filter((h) => !h.gone && !h.night), picks = [...live].filter((h) => h.best.level >= 3 && h.level >= 2 && h.best.fit && !h.off && (!h.still || p.id === 'tap_trung')).sort((a, b) => b.best.v - a.best.v).slice(0, 3).sort((a, b) => a.chi - b.chi), open = hours[chi ?? (picks[0] || live[0] || hours[6]).chi], { k, S } = open, T = k.truc, top = S[0], low1 = S.at(-1);
  const eve = fromJdn(jdn(date.y, date.m, date.d) - 1), lines = [say(`Giờ ${open.pillar}, ${open.range}.${open.chi === 0 ? ` Canh Tý mở đầu ngày mới, nên bắt đầu từ 23 giờ đêm ${eve.d}/${eve.m}.` : ''} Bàn này thuộc ${k.cucName}, tiết ${k.term}, ${k.yuan} nguyên. Trực phù là sao ${T.phu}, cho không khí chung ${KM.sao[T.phu][0]}. Trực sử là cửa ${T.su}, ${KM.mon[T.su][0]}, chỉ kiểu việc hợp nhịp của cả canh giờ.`, [`Ngày ${CAN[k.day.can]} ${CHI[k.day.chi]}, giờ thuộc tuần ${T.tuan}`], ['km.dinh_cuc', 'km.truc_phu', 'km.truc_su']),
    say(`${p.name} cần ${p.need}, nên tôi tìm cửa ${p.main} trước, rồi tới ${join(p.side)}. ${top.fit ? `Trong giờ này, hướng ${top.c.dir} hợp nhất.` : `Trong giờ này các cửa hợp với việc ấy đều kém thế, hướng ${top.c.dir} đỡ hơn cả nhưng chưa thật đúng việc.`} Hướng ${low1.c.dir} thì nên tránh hẹn nếu có thể chọn.`, S.slice(0, 3).map((x) => `${x.c.dir}: cửa ${x.c.door}, ${LEAN[x.level].toLowerCase()}`), ['km.mon_' + slug(p.main), 'method.ky_mon'])];
  if (k.off) lines.push(say(KM.chung.off[0] + '.', [`Can giờ ${CAN[k.hour.can]} khắc can ngày ${CAN[k.day.can]}`], ['km.ngu_bat_ngo'])); if (k.still) lines.push(say(KM.chung.still[0] + '.', ['Sao và can trời trùng với chỗ gốc'], ['km.phuc_ngam']));
  if (k.alt) lines.push(say(`Các phái định cục khác nhau ở ngày này. App theo tiết khí thật nên ra ${k.cucName}. Cách đặt nhuận coi ngày này thuộc tiết ${k.alt.term}, ra ${k.alt.name}, khi đó các hướng sẽ khác.`, ['Hai cách cùng tồn tại trong sách'], ['km.dinh_cuc']));
  const picksText = picks.length ? null : live.length ? 'Trong ngày này chưa có giờ nào nổi trội cho việc bạn chọn. Bạn có thể xem ngày khác, hoặc cứ chọn giờ tiện nhất cho mình.' : 'Các giờ ban ngày của hôm nay đã qua. Bạn có thể xem ngày mai.';
  return { date: iso, purpose: { id: p.id, name: p.name }, hours: hours.map(({ k: _k, S: _s, ...h }) => ({ ...h, lean: { level: h.level, text: LEAN[h.level] } })), over: !live.length, picks: picks.map((h) => ({ chi: h.chi, name: h.name, range: h.range, dir: h.best.dir, door: h.best.door, lean: { level: h.best.level, text: LEAN[h.best.level] }, why: `Cửa ${h.best.door}, ${KM.mon[h.best.door][0]}${h.S[0].ok.length ? `, có ${join(h.S[0].ok.map((x) => CAN[x]))} kỳ` : ''}, đi cùng ${h.S[0].c.god}` })), picksText,
    open: { chi: open.chi, name: open.name, range: open.range, pillar: open.pillar, cuc: k.cucName, phu: T.phu, su: T.su, paras: lines, cells: S.map((x) => ({ n: x.c.n, dir: x.c.dir, quai: x.c.quai, door: x.c.door, god: x.c.god, star: x.c.star, thien: x.c.thien.map((q) => CAN[q]), dia: x.c.dia.map((q) => CAN[q]), void: x.c.void, ma: x.c.ma, lean: { level: x.level, text: LEAN[x.level] }, best: x === top, para: cellText(x, p) })) },
    note: 'Hướng tính từ chỗ bạn đang ở, bản đồ có phương Bắc ở trên. Kỳ Môn có nhiều phái, app dùng bàn quay theo giờ. Việc gấp, việc sức khỏe hay an toàn thì cứ làm ngay, không cần chờ giờ.' };
}
