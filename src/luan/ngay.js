// Giải nghĩa một ngày. Phương Đông và Phương Tây là hai bài riêng, không gộp. Lời ở cỡ một ngày, lấy từ knowledge/luan/ngay.txt.
import { CAN, CHI, canHanh, slug, pillarName, canRef, chiRef } from '../core/util.js';
import { dayPillarOf, lifeStage, yearMonthPillars, branchRelations } from '../core/bazi.js';
import { dayInfo } from '../core/trachnhat.js';
import { lunarText, wall, isoDate } from '../core/time.js';
import { longitude, signOf, houseOf, moonPhase, transits, ageAt } from '../core/western.js';
import { personalYear, personalMonth, personalDay } from '../core/numerology.js';
import { measure, leanValue, TOUCH } from './index.js';
import { pillarEffect, goodWord, yearPillarOf } from './batu.js';
import { mainsOf, nameOf, whyPalace, cungRef } from './tuvi.js';
import { NGAY, SAO, NOI, CUNG_VAN, CUNG_NGAN, LEAN, leanOf, join, low, say } from './content.js';

/** Tên phần việc của từng cung khi nói về một ngày. */
const NGAN = { ...CUNG_NGAN, menh: 'việc riêng của bạn' };
const DAY = 864e5, lv = (n) => ({ level: n, text: LEAN[n] }), hm = (t) => `${t.h} giờ${t.mi ? ` ${t.mi}` : ''}`;
/** Sáu mươi ngày can chi chiếu vào cùng một lá số, để biết ngày này đứng ở đâu so với chính người đó. */
function rankDay(a, p) { const all = Array.from({ length: 60 }, (_, i) => pillarEffect(a, { can: i % 10, chi: i % 12 }).v), v = pillarEffect(a, p).v, below = all.filter((x) => x < v - 1e-9).length, same = all.filter((x) => Math.abs(x - v) <= 1e-9).length, q = (below + same / 2) / 60; return { level: leanOf(q, [0.1, 0.3, 0.7, 0.9]), place: 60 - below - same + 1 }; }
const hoursOf = (c) => { const h = (CHI.indexOf(c) * 2 + 23) % 24; return `${c} (${h} đến ${(h + 2) % 24} giờ)`; };
const SICK = /bệnh|thuốc|phẫu/i, listOf = (l) => low(l.filter((x) => !SICK.test(x)).join(', ').toLowerCase());

function east(rep, date, timing) {
  const m = measure(rep), { a, bz, t } = m, p = dayPillarOf(date), e = pillarEffect(a, p), rank = rankDay(a, p), kid = ageAt(rep.birth.clock, date) < 18, g = NGAY.than[e.stem.id], grp = a.groupOf(canHanh(p.can)), tre = NOI.nhom_tre[grp], info = dayInfo(date), ts = slug(lifeStage(a.dm, p.chi)), bt = [], tv = [], noi = [];
  // Bát Tự
  const face = e.stemGood > 0.12 ? `Mặt dễ thấy là ${g[1]}. Mặt cần để ý là ${g[2]}` : e.stemGood < -0.12 ? `Mặt cần để ý trước là ${g[2]}. Mặt được là ${g[1]}` : `Có lúc ${g[1]}, cũng có lúc ${g[2]}`;
  bt.push(say(`Can ${CAN[p.can]} là ${e.stem.name_vi} của bạn, gắn với ${kid ? tre[0] : g[0]}. ${kid ? '' : face + '.'}`, [`Nhật Chủ ${CAN[a.dm]} gặp can ngày ${CAN[p.can]} thành ${e.stem.name_vi}`, `${canHanh(p.can)} ${goodWord(e.stemGood)}`], ['bt.luu_nhat', 'than.' + e.stem.id, canRef(p.can)]));
  bt.push(say(`Về sức, chi ${CHI[p.chi]} đặt Nhật Chủ vào chặng ${lifeStage(a.dm, p.chi)}: ${NGAY.truong_sinh[ts][0]}.`, [`Chi ${CHI[p.chi]} ${goodWord(e.branchGood)}`], ['truongsinh.' + ts, chiRef(p.chi)]));
  for (const x of e.events.filter((x) => Math.abs(x.d) >= 0.03).slice(0, 2)) bt.push(say(x.text.replace(/của vận/g, 'của ngày').replace('là quãng nhiều', 'là lúc nhiều') + '.', [], x.refs));
  bt.push(say(`So với sáu mươi ngày can chi khi đặt vào lá số của bạn, ngày ${pillarName(p)} ở mức ${low(LEAN[rank.level])}.`, [`Đứng thứ ${rank.place} trên 60, tính từ ngày hợp nhất với lá số`, 'Can 40%, chi 60%, cộng tác động hợp và xung với từng trụ'], ['bt.luu_nhat', 'bt.dung_than']));
  // Tử Vi: cung lưu nhật
  const row = (label) => timing.east.find((s) => s.id === 'tv_han')?.items.find((i) => i.label === label), palaceOf = (label) => { const r = row(label)?.refs.find((x) => x.startsWith('cung.')); return r && t.P[r.slice(5)]; }, q = t && palaceOf('Lưu nhật'), qm = t && palaceOf('Lưu nguyệt'); let nt = null, ky = null;
  if (q) {
    nt = leanValue(m, 'palace', t.T[q.b]); const { list, from } = mainsOf(t, q.b), C = NGAY.cung[q.id];
    tv.push(say(`Ngày này đi vào cung ${nameOf(q)}, gắn với ${kid ? 'nếp sống hằng ngày' : C[0]}. ${kid ? CUNG_VAN[q.id][3] + '.' : ''} ${from ? 'Cung này mượn' : 'Ở đây có'} ${join(list.map((s) => s.name))}${kid ? '' : `, nét nổi là ${low(SAO[list[0].name].loi)}`}.`, [row('Lưu nhật').how.split('. ')[0], ...whyPalace(t, q.b)], ['tv.luu_nhat', cungRef(q), ...list.map((s) => s.ref)]));
    for (const [k, w] of [['loc', 'dễ có dịp thuận'], ['ky', 'cần thong thả hơn']]) { const y = palaceOf(`Lưu ${k === 'loc' ? 'Hóa Lộc' : 'Hóa Kỵ'}`), same = y.b === q.b, opp = (y.b + 6) % 12 === q.b; if (!same && !opp) continue; if (k === 'ky') ky = y; tv.push(say(`${k === 'loc' ? 'Hóa Lộc' : 'Hóa Kỵ'} của năm ${same ? 'đang ở chính cung này' : `ở cung ${nameOf(y)}, chiếu thẳng sang`}, nên phần ${NGAN[q.id]} ${w}.`, [row(`Lưu ${k === 'loc' ? 'Hóa Lộc' : 'Hóa Kỵ'}`).how], ['hoa.' + k, cungRef(y)])); }
    if (qm) tv.push(say(qm.b === q.b ? `Cung của tháng cũng là ${nameOf(q)}, nên chuyện này có thể rõ hơn những ngày khác trong tháng.` : `Cả tháng đi qua cung ${nameOf(qm)}, nên ${qm.id === 'menh' ? '' : 'chuyện '}${NGAN[qm.id]} là nền phía sau ngày này.`, [row('Lưu nguyệt').how.split('. ')[0]], ['tv.luu_nguyet', cungRef(qm)]));
    if (TOUCH(grp, rep.birth.gender).includes(q.id)) noi.push(say(`Bát Tự và Tử Vi cùng chạm vào ${q.id === 'menh' ? '' : 'chuyện '}${NGAN[q.id]}, nên phần đó đáng để ý trước.`, [`${e.stem.name_vi} ứng với cung ${nameOf(q)}`], [cungRef(q), 'than.' + e.stem.id]));
    else noi.push(say(rank.level >= 3 && nt >= 3 ? 'Hai môn cùng thấy ngày này khá dễ thở.' : rank.level <= 1 && nt <= 1 ? 'Hai môn cùng nhắc đi chậm một chút trong ngày này.' : Math.abs(rank.level - nt) < 2 ? 'Hai môn không lệch nhau nhiều về ngày này.' : `Hai môn nhìn hơi khác nhau: Bát Tự ở mức ${low(LEAN[rank.level])}, cung Tử Vi ở mức ${low(LEAN[nt])}. Bạn có thể xem phần nào gần với việc mình đang lo hơn.`, [`Bát Tự: ${LEAN[rank.level]}. Tử Vi: ${LEAN[nt]}`], ['bt.luu_nhat', 'tv.luu_nhat']));
  }
  // Đặt ngày vào trong năm. Năm Bát Tự đổi ở Lập Xuân
  const yp = yearMonthPillars(Date.UTC(date.y, date.m - 1, date.d, 5)).year, y = yearPillarOf(date.y).can === yp.can ? date.y : date.y - 1;
  if (y > rep.birth.clock.y) { const ny = leanValue(m, 'bzYear', m.yearOf(y).b.v), w = (n) => (n >= 3 ? 'thuan' : n <= 1 ? 'cham' : null), k = w(rank.level) && w(ny) ? `${w(rank.level)}+${w(ny)}` : 'giua'; noi.push(say((k === 'giua' && rank.level !== 2 ? `Ngày ở mức ${low(LEAN[rank.level])}, còn năm ${pillarName(yp)} thì pha trộn, nên xem ngày này là chuyện ngắn hạn` : NGAY.nen_ngay[k][0]) + '.', [`Ngày ${pillarName(p)}: ${LEAN[rank.level]}. Năm ${pillarName(yp)}: ${LEAN[ny]}`], ['bt.luu_nien', 'bt.luu_nhat'])); }
  // Lịch chung
  const truc = slug(info.truc.name_vi), than = slug(info.than.name_vi), sick = [...info.truc.good_for, ...info.truc.avoid].some((x) => SICK.test(x)), good = listOf(info.truc.good_for), bad = listOf(info.truc.avoid), clash = branchRelations(p.chi, bz.P.year.chi).some((r) => r.id === 'luc_xung'), day = info.hours.map((x) => x.chi).filter((c) => !['Tý', 'Sửu', 'Dần'].includes(c));
  const lich = [
    say(`Trực ${info.truc.name_vi} gắn với việc ${NGAY.truc[truc][0]}. ${good ? `Sách hay dùng ngày này cho: ${good}. ` : ''}${bad ? `Hay tránh: ${bad}. ` : ''}${sick ? 'Chuyện sức khỏe thì theo lời bác sĩ, không cần chờ ngày.' : ''}`, [`Chi ngày ${CHI[p.chi]}, tháng ${CHI[info.month.chi]}`], ['truc.' + truc]),
    say(`Thần của ngày là ${info.than.name_vi}, thuộc ${info.hoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}: tục lệ ${/^(tránh|cẩn thận|giữ|việc dễ)/.test(NGAY.than_ngay[than][0]) ? 'nhắc' : 'gắn với'} ${NGAY.than_ngay[than][0]}. ${info.hoangDao ? '' : 'Người xưa chỉ kiêng cho việc lớn, việc thường ngày vẫn làm bình thường.'}`, ['Giống nhau cho mọi người'], ['hdao.' + than, info.hoangDao ? 'tn.hoang_dao' : 'tn.hac_dao']),
    say(`Trong vòng hai mươi tám sao, ngày này gặp sao ${info.tu.full}, hình ${info.tu.animal}. Hợp để ${info.tu.tip}. ${info.tu.good.length ? `Bài ca xưa khen ngày này cho ${join(info.tu.good)}` : ''}${info.tu.good.length && info.tu.bad.length ? ', nhưng ' : info.tu.bad.length ? 'Bài ca xưa ' : ''}${info.tu.bad.length ? `kiêng ${join(info.tu.bad)}` : ''}.`, ['Vòng 28 ngày, giống nhau cho mọi người'], [info.tu.ref, 'tn.nhi_thap_bat_tu']),
    say(`Cần chọn giờ cho một việc thì có thể nghĩ tới ${join(day.map(hoursOf))}.`, ['Các giờ Hoàng Đạo trong khoảng 5 giờ sáng tới khuya'], ['tn.gio_hoang_dao']),
    ...(clash ? [say(`Chi ngày ${CHI[p.chi]} xung chi năm sinh ${CHI[bz.P.year.chi]} của bạn. Tục lệ thường dời việc lớn sang ngày khác, còn việc quen thì cứ thong thả mà làm.`, ['Lục xung với tuổi'], ['quanhe.luc_xung'])] : []),
  ];
  const first = `Với bạn, ngày ${pillarName(p)} nghiêng về ${kid ? tre[0] : g[0]}${q && !kid ? `, đi cùng ${q.id === 'menh' ? '' : 'chuyện '}${NGAN[q.id]}` : ''}. Theo lịch chung, ngày này hợp với việc ${NGAY.truc[truc][0]}.`;
  return { title: pillarName(p), sub: `${lunarText(info.lunar)}, tiết ${info.term}`, first, cols: [...(q ? [{ title: 'Tử Vi', lean: lv(nt), paras: tv }] : []), { title: 'Bát Tự', lean: lv(rank.level), paras: bt }], noi, lich, nen: kid ? [tre[1]] : [g[3], ...(q ? [NGAY.cung[q.id][1]] : [])], giu: kid ? [] : [`tránh ${g[4]}`, ...(ky ? [`tránh quyết vội ở phần ${NGAN[q.id]}`] : [])] };
}

function west(rep, date) {
  const c = rep.west.systems[0].data, b = rep.birth, kid = ageAt(b.clock, date) < 18, from = Date.UTC(date.y, date.m - 1, date.d) - 7 * 36e5, noon = from + DAY / 2, lon = longitude('Moon', noon), s = signOf(lon), s0 = signOf(longitude('Moon', from)), s1 = signOf(longitude('Moon', from + DAY)), M = NGAY.trang_cung[s.id], house = c.cusps && !kid ? houseOf(lon, c.cusps) : null, ph = moonPhase(noon), sao = [];
  let change = ''; if (s0.id !== s1.id) { let lo = from, hi = from + DAY; for (let k = 0; k < 20; k++) { const mid = (lo + hi) / 2; if (signOf(longitude('Moon', mid)).id === s0.id) lo = mid; else hi = mid; } change = `Khoảng ${hm({ h: wall(hi, 420).h })} Mặt Trăng chuyển từ ${s0.name_vi} sang ${s1.name_vi}, nên đầu ngày và cuối ngày có thể khác nhau.`; }
  sao.push(say(`Mặt Trăng ở ${s.name_vi}: không khí thường ${M[0]}. ${house ? `Trong lá số của bạn, Mặt Trăng đang qua nhà ${house}, nên tâm trí dễ hướng về ${NGAY.nha[house][0]}.` : ''} ${change}`, ['Vị trí Mặt Trăng lúc 12 giờ trưa Việt Nam'], ['planet.moon', 'sign.' + s.id, house && 'house.' + house]));
  sao.push(say(`Pha trăng là ${low(ph)}, ${NGAY.pha[ph][0]}.`, ['Góc giữa Mặt Trăng và Mặt Trời lúc trưa'], ['west.moon_phase']));
  const seen = new Set(), line = (x, slow) => { const [, tail] = NGAY.goc[x.aspect.id], verb = NGAY.goc[x.aspect.id][0], id = (k) => (k === 'asc' || k === 'mc' ? 'west.' + k : 'planet.' + k.toLowerCase()), nm = (k) => (k === 'asc' ? 'Cung Mọc' : k === 'mc' ? 'Thiên Đỉnh' : c.points.find((o) => o.id === k).name), w = wall(x.at, 420); return say(`${slow ? `${nm(x.transit)} (${NGAY.sao[x.transit][0]})` : `Khoảng ${w.h} giờ, Mặt Trăng`} ${verb} ${nm(x.natal)} lúc sinh (${NGAY.sao[x.natal][0]}), ${tail}.${slow ? ` Nét này rõ nhất quanh ngày ${isoDate(w).split('-').reverse().join('/')}.` : ''}`, [`${x.aspect.name_vi}, góc ${x.aspect.angle} độ`], ['west.transit', id(x.transit), 'aspect.' + x.aspect.id, id(x.natal)]); };
  const W = { Sun: 5, Moon: 5, asc: 4, Venus: 3, Mars: 3, Mercury: 3, mc: 2, Jupiter: 2, Saturn: 2 };
  for (const x of transits(c, from, from + DAY, ['Moon']).sort((x, y) => (W[y.natal] || 0) - (W[x.natal] || 0)).slice(0, 1)) sao.push(line(x, false));
  for (const x of transits(c, from - 4 * DAY, from + 5 * DAY).sort((x, y) => Math.abs(x.at - noon) - Math.abs(y.at - noon))) { if (seen.has(x.transit) || seen.size >= 2) continue; seen.add(x.transit); sao.push(line(x, true)); }
  const py = personalYear(b.clock, date.y), pm = personalMonth(b.clock, date.y, date.m), pd = personalDay(b.clock, date), N = NGAY.so, so = [
    say(`Ngày cá nhân số ${pd}: nhịp ${N[pd][0]}. ${pd === pm && pd === py ? 'Ngày, tháng và năm cùng một số nên nét này khá rõ.' : pd === pm ? 'Tháng cũng mang số này nên nét ấy rõ hơn.' : pd === py ? 'Năm cũng mang số này nên nét ấy rõ hơn.' : ''}`, [`Tháng cá nhân ${pm} cộng ngày ${date.d}, rút gọn`], ['numidx.personal_day', 'num.' + pd]),
    say(`Ngày này nằm trong tháng số ${pm} (${N[pm][0]}) của một năm số ${py} (${N[py][0]}). ${pd === 9 || pm === 9 ? 'Số 9 đứng cuối vòng, nên hợp dọn cho gọn trước khi mở việc mới.' : 'Số của năm là nền dài, số của ngày chỉ là nhịp ngắn bên trên.'}`, [`Năm cá nhân ${py}, tháng cá nhân ${pm}, đổi năm vào 01/01`], ['numidx.personal_month', 'num.' + pm, 'numidx.personal_year', 'num.' + py])];
  return { title: `Mặt Trăng ở ${s.name_vi}`, sub: `${ph}, ngày cá nhân số ${pd}`, first: `Không khí ngày này thường ${M[0]}. Với riêng bạn, nhịp của ngày là ${N[pd][0]}.`, cols: [{ title: 'Chiêm tinh', paras: sao }, { title: 'Thần số học', paras: so }], noi: [], lich: [], nen: [M[1], ...(kid && pd === 8 ? [] : [N[pd][1]])], giu: [`tránh ${M[2]}`, `những lúc ${N[pd][2]}`] };
}

/** timing là kết quả buildTiming của đúng ngày đó. Ngày trước khi sinh thì không luận. */
export function interpretDay(rep, date, timing) {
  const c = rep.birth.clock; if (Date.UTC(date.y, date.m - 1, date.d) < Date.UTC(c.y, c.m - 1, c.d)) return null;
  return { east: east(rep, date, timing), west: west(rep, date) };
}

