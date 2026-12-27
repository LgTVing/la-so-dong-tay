// Luận Lục Hào theo chuyện muốn hỏi. Cách chọn Dụng Thần và xét sinh khắc theo Bốc Phệ Chính Tông (Vương Hồng Tự, đời Thanh).
// Trọng số từng dấu hiệu do app tự đặt, sách không cho con số.
import { CHI, HANH, chiHanh, mod, m12, slug, chiRef } from '../core/util.js';
import { dayPillarOf } from '../core/bazi.js';
import { jdn, fromJdn } from '../core/time.js';
import { LUC, LEAN, say, join, low, cap } from './content.js';

export const CHU_DE = Object.entries(LUC.chu_de).map(([id, [name, than, group, mean]]) => ({ id, name, than, group, mean }));
const TOPIC = Object.fromEntries(CHU_DE.map((t) => [t.id, t]));
/** Hành y so với hành x: 0 cùng, 1 x sinh y, 2 x khắc y, 3 y khắc x, 4 y sinh x. */
const rel = (x, y) => mod(HANH.indexOf(y) - HANH.indexOf(x), 5), ci = (c) => CHI.indexOf(c), clash = (a, b) => m12(a - b) === 6, meet = (a, b) => m12(a + b) === 1;
const TIEN = { 11: 0, 1: 4, 2: 3, 4: 7, 5: 6, 7: 10, 8: 9, 10: 1 }, LUI = Object.fromEntries(Object.entries(TIEN).map(([a, b]) => [b, +a]));

/** Sức của một chi trước tháng và ngày hỏi. */
export function seasonOf(chi, r) {
  const c = ci(chi), h = chiHanh(c), mo = r.month.chi, d = r.day.chi, mh = chiHanh(mo), dh = chiHanh(d), out = { m: 0, d: 0, notes: [] }, add = (k, v, t) => { out[k] += v; if (t) out.notes.push(t); };
  const M = rel(h, mh); if (c === mo) add('m', 3, 'lam_nguyet'); else if (clash(c, mo)) add('m', -2.5, 'nguyet_pha'); else { add('m', [2, -1, -1, -2, 2][M], ['vuong', 'huu', 'tu', 'thang_khac', 'thang_sinh'][M]); if (meet(c, mo)) add('m', 1, 'thang_hop'); }
  const D = rel(h, dh); if (c === d) add('d', 3, 'lam_nhat'); else { if (clash(c, d)) add('d', D === 3 ? -2 : -0.5, 'ngay_xung'); else add('d', [2, -0.5, -0.5, -2, 2][D], ['ngay_giup', null, null, 'ngay_khac', 'ngay_sinh'][D]); if (meet(c, d)) add('d', 1, 'ngay_hop'); }
  return { ...out, base: out.m + out.d };
}
/** Hào tĩnh mà vượng, gặp ngày xung thì ngầm động. Hào tĩnh mà yếu gặp ngày xung thì tan. */
const stirred = (l, s, r) => !l.moving && clash(ci(l.chi), r.day.chi) && (s.m > 0 || l.void);
const acting = (r) => r.lines.map((l) => ({ l, s: seasonOf(l.chi, r) })).filter(({ l, s }) => l.moving || stirred(l, s, r));
/** Tác động của phần hóa ra lên chính hào động. */
function turnOf(l) {
  if (!l.to) return { v: 0, k: null }; const a = ci(l.chi), b = ci(l.to.chi), R = rel(l.hanh, l.to.hanh);
  if (a === b) return { v: -0.8, k: 'phuc_ngam' }; if (TIEN[a] === b) return { v: 1.2, k: 'tien' }; if (LUI[a] === b) return { v: -1, k: 'thoai' };
  if (clash(a, b)) return { v: R === 3 ? -3 : -1.2, k: R === 3 ? 'hoi_khac' : 'hoa_xung' }; if (meet(a, b)) return { v: R === 4 ? 2 : R === 3 ? -0.5 : 0.8, k: 'hoa_hop' };
  return { v: [0.3, -0.5, 0, -3, 2][R], k: ['dong_hanh', 'hao', null, 'hoi_khac', 'hoi_sinh'][R] };
}
/** Tìm hào đại diện cho chuyện muốn hỏi. */
export function findUse(r, than) {
  const all = r.lines.map((l) => ({ ...l, s: seasonOf(l.chi, r) }));
  if (than === 'Thế' || than === 'Ứng') return { kind: 'hien', line: all.find((l) => (than === 'Thế' ? l.the : l.ung)), more: 0 };
  const L = all.filter((l) => l.lucThan === than); if (L.length) { const w = (l) => (l.moving ? 4 : 0) + (l.the ? 3 : 0) + (stirred(l, l.s, r) ? 2 : 0) + (l.ung ? 0.5 : 0) + l.s.base / 4; return { kind: 'hien', line: L.sort((a, b) => w(b) - w(a))[0], more: L.length - 1 }; }
  const ch = r.lines.filter((l) => l.to?.lucThan === than); if (ch.length) { const l = ch[0]; return { kind: 'bien', line: { line: l.line, chi: l.to.chi, hanh: l.to.hanh, lucThan: than, moving: false, the: false, ung: false, void: r.voids.includes(ci(l.to.chi)), s: seasonOf(l.to.chi, r) }, host: l, more: 0 }; }
  const f = r.hidden.filter((l) => l.lucThan === than).map((l) => ({ ...l, s: seasonOf(l.chi, r), moving: false, the: false, ung: false })).sort((a, b) => b.s.base - a.s.base)[0]; return { kind: 'phuc', line: f, host: r.lines[f.line - 1], more: 0 };
}
/** Cân mọi dấu hiệu quanh Dụng Thần. */
export function weigh(r, than) {
  const use = findUse(r, than), u = use.line, S = u.s, act = acting(r).filter(({ l }) => !(use.kind === 'hien' && l.line === u.line)), who = (k) => act.filter(({ l }) => rel(u.hanh, l.hanh) === k), ups = [], downs = [];
  const str = ({ l, s }) => Math.max(0.3, (l.moving ? 1 : 0.6) * (s.base > 1 ? 1.3 : s.base < -1.5 ? 0.6 : 1) * (['hoi_khac', 'phuc_ngam'].includes(turnOf(l).k) ? 0.4 : turnOf(l).k === 'thoai' ? 0.7 : 1) * (l.void && !l.moving ? 0.5 : 1));
  // Nguyên Thần bị hồi đầu khắc, hóa thoái, hóa phá, hóa không, hoặc bị tháng phá thì sách nói không đủ sức sinh cho Dụng Thần
  const able = ({ l, s }) => !(['hoi_khac', 'thoai', 'phuc_ngam'].includes(turnOf(l).k) || s.notes.includes('nguyet_pha') || (l.to && (clash(ci(l.to.chi), r.month.chi) || r.voids.includes(ci(l.to.chi)))));
  let v = 0.55 * S.m + 0.75 * S.d; const nguyen = who(4).filter(able), weak = who(4).filter((x) => !able(x)), ky = who(3), same = who(0), sum = (l, k) => l.reduce((x, q) => x + k * str(q), 0);
  if (nguyen.length) { v += sum(nguyen, 1.9); ups.push({ k: 'nguyen_dong', l: nguyen[0].l }); } if (ky.length) { if (nguyen.length) { v -= sum(ky, 0.3); ups.push({ k: 'tham_sinh', l: ky[0].l }); } else { v -= sum(ky, 2); downs.push({ k: 'ky_dong', l: ky[0].l }); } } if (same.length) v += sum(same, 0.5);
  const turn = use.kind === 'hien' && u.moving ? turnOf(u) : { v: 0, k: null }; v += turn.v; if (turn.k) (turn.v > 0 ? ups : downs).push({ k: turn.k, l: u });
  const day = u.moving ? null : stirred(u, S, r) ? 'am_dong' : clash(ci(u.chi), r.day.chi) ? 'nhat_pha' : null; if (day === 'am_dong') v += 0.6; if (day === 'nhat_pha') v -= 0.6;
  // Tuần Không: có sức hoặc đang động thì chỉ là chậm, yếu và đứng yên thì mới là trống
  const empty = u.void && !u.moving && !stirred(u, S, r) ? (S.base >= 1 || nguyen.length ? 'cho' : 'trong') : u.void ? 'cho' : null; if (empty === 'cho') v -= 0.3; if (empty === 'trong') v -= 1.2;
  if (use.kind === 'phuc') { const R = rel(u.hanh, use.host.hanh); v += [0.2, -0.6, -0.2, -1.2, 0.8][R] - 0.6; use.cover = R; } if (use.kind === 'bien') v -= 0.2;
  // Lục xung thành lục hợp: tan rồi lại hợp. Lục hợp thành lục xung: hợp rồi lại tan. Xung nối xung: khó yên
  const from = hexKind(r.lines), into = r.changed && hexKind(r.changedChi.map((chi) => ({ chi }))), form = into ? `${from || ''}_${into}` : from; v += { xung_hop: 1.6, hop_xung: -1.6, xung_xung: -1.2 }[form] || 0;
  // Thế và Ứng
  const the = r.lines.find((l) => l.the), ung = r.lines.find((l) => l.ung), tu = than === 'Thế' ? null : rel(the.hanh, u.hanh), own = use.kind === 'hien' && u.the; if (own && than !== 'Thế') v += 0.6; else if (tu === 4) v += 0.4; else if (tu === 3) v += u.moving ? -0.5 : -0.1;
  return { use, u, S, v, weak, from, into, ups, downs, turn, day, empty, nguyen, ky, act, the, ung, own, tu, than };
}
const CUTS = [-2.6, -0.8, 0.8, 2.6];
export const levelOf = (v) => CUTS.filter((c) => v >= c).length;
/** Ngày gần nhất có chi cho trước, tính từ sau ngày hỏi. */
const nextDay = (date, chi) => { const j = jdn(date.y, date.m, date.d); for (let k = 1; k <= 12; k++) { const d = fromJdn(j + k); if (dayPillarOf(d).chi === chi) return `${d.d}/${d.m}`; } return ''; };
const hexKind = (bits) => { const c = (h, f) => [0, 1, 2].every((i) => f(ci(h[i].chi), ci(h[i + 3].chi))); return c(bits, clash) ? 'xung' : c(bits, meet) ? 'hop' : null; };

/** Bài luận cho một quẻ và một chủ đề. */
export function readLucHao(r, date, topicId) {
  const T = TOPIC[topicId] || TOPIC.khac, w = weigh(r, T.than), { use, u, S } = w, lv = levelOf(w.v), nm = (l) => `hào ${l.line}, ${l.lucThan} ${l.chi}`, ref = (l) => ['lh.' + slug(l.lucThan), chiRef(ci(l.chi))], D = LUC.dau, notes = [...S.notes], P = [], G = LUC.ket[`${T.group}.${lv >= 3 ? 't' : lv <= 1 ? 'n' : 'p'}`];
  // 1. Nhìn vào hào nào
  const where = use.kind === 'hien' ? `Trong quẻ này đó là ${nm(u)}${u.the && T.than !== 'Thế' ? ', cũng là hào của chính bạn' : u.ung && T.than !== 'Ứng' ? ', nằm ở phía bên kia' : ''}.${use.more ? ` Quẻ có ${use.more + 1} hào cùng loại, tôi lấy hào ${u.moving ? 'đang động' : u.the ? 'gắn với bạn' : 'rõ hơn cả'}.` : ''}` : use.kind === 'bien' ? `Sáu hào gốc không có hào này. Nó hiện ra khi hào ${use.host.line} đổi, nên chuyện bạn hỏi có thể tới sau một thay đổi khác.` : `Quẻ này không có hào đó. Theo sách, nó nằm khuất dưới hào ${use.host.line}, ${use.host.lucThan} ${use.host.chi}. ${LUC.phuc[use.cover][0]}.`;
  P.push({ title: 'Nhìn vào hào nào', paras: [say(`Hỏi về ${T.name.toLowerCase()} thì sách nhìn vào ${T.than === 'Thế' ? 'hào Thế' : T.than === 'Ứng' ? 'hào Ứng' : `hào ${T.than}`}, vì hào ấy ${T.mean}. ${where}`, ['Cách chọn theo Bốc Phệ Chính Tông, phần phân loại Dụng Thần'], ['lh.dung_than', ...(T.than === 'Thế' ? ['lh.the'] : T.than === 'Ứng' ? ['lh.ung'] : []), ...ref(u), ...(use.kind === 'phuc' ? ['lh.phuc_than'] : [])])] });
  // 2. Mạnh hay yếu
  const mk = notes.find((n) => ['lam_nguyet', 'nguyet_pha', 'vuong', 'huu', 'tu', 'thang_khac', 'thang_sinh'].includes(n)), dk = notes.find((n) => ['lam_nhat', 'ngay_giup', 'ngay_khac', 'ngay_sinh', 'ngay_hop'].includes(n)), sk = [mk && D[mk][0], w.day ? D[w.day][0] : dk && D[dk][0], w.empty && D['khong_' + w.empty][0], w.turn.k && D[w.turn.k][0]].filter(Boolean);
  P.push({ title: 'Hào ấy mạnh hay yếu', paras: [say(`${sk.map((x) => cap(x)).join('. ')}.`, [`Hỏi ngày ${CHI[r.day.chi]}, tháng ${CHI[r.month.chi]}. Hào ${u.chi} thuộc ${u.hanh}`, u.moving && `Hào động, hóa ${u.to.lucThan} ${u.to.chi}`, `Sức theo cách cộng của app: ${S.base.toFixed(1)}`], ['lh.vuong_suy', ...(u.void ? ['lh.tuan_khong'] : []), ...(notes.includes('nguyet_pha') ? ['lh.nguyet_pha'] : []), ...(w.turn.k ? ['lh.hao_hoa'] : []), chiRef(r.month.chi), chiRef(r.day.chi)])] });
  // 3. Đỡ và cản
  const sp = LUC.than, about = (l) => `${nm(l)} (${sp[slug(l.lucThan)][0]})`, act = [];
  if (w.nguyen.length) act.push(say(`Bên đỡ: ${about(w.nguyen[0].l)} ${w.nguyen[0].l.moving ? 'đang động' : 'được ngày gọi dậy'} và sinh cho hào chính. ${w.ky.length ? `Có cả ${about(w.ky[0].l)} vốn hay cản, nhưng sức của nó chảy sang bên đỡ trước, sách gọi là tham sinh quên khắc.` : 'Có người hoặc có điều kiện đang giúp, bạn nên nhận ra và dùng tới.'}`, ['Hào sinh cho Dụng Thần gọi là Nguyên Thần'], ['lh.nguyen_than', ...ref(w.nguyen[0].l), ...(w.ky.length ? ['lh.ky_than'] : [])]));
  else if (w.ky.length) act.push(say(`Bên cản: ${about(w.ky[0].l)} ${w.ky[0].l.moving ? 'đang động' : 'được ngày gọi dậy'} và khắc hào chính. Đây là chỗ nên xử lý trước, vì gỡ được nó thì phần còn lại nhẹ hẳn.`, ['Hào khắc Dụng Thần gọi là Kỵ Thần'], ['lh.ky_than', ...ref(w.ky[0].l)]));
  else act.push(say(r.moving.length ? 'Các hào đang động không đụng trực tiếp tới hào chính. Xung quanh có chuyện chạy, nhưng chuyện bạn hỏi vẫn đi theo sức của chính nó.' : 'Cả sáu hào đều yên, không ai đỡ thêm cũng không ai cản. Việc này lúc hỏi chưa chuyển động, nên kết quả nằm nhiều ở bước bạn chọn đi trước.', [r.moving.length ? `Hào động: ${r.moving.join(', ')}` : 'Không có hào động'], ['mh.hao_dong']));
  const thu = use.kind === 'hien' && u.lucThu; if (thu) act.push(say(`Hào chính đi cùng ${thu}, gợi ${LUC.thu[slug(thu)][0]}.`, ['Lục Thú chỉ thêm màu sắc, không đổi hướng đọc'], ['lh.' + slug(thu)]));
  P.push({ title: 'Ai đỡ, ai cản', paras: act });
  // 4. Bạn và phía bên kia
  const tuk = rel(w.the.hanh, w.ung.hanh), hop = meet(ci(w.the.chi), ci(w.ung.chi)), xung = clash(ci(w.the.chi), ci(w.ung.chi)), k = hop ? 'hop' : xung ? 'xung' : String(tuk), both = [say(`${LUC.the_ung[k][0]}.${w.the.void ? ' Hào của bạn rơi vào Tuần Không, thường gặp khi người hỏi còn phân vân hoặc chưa thật sự muốn.' : w.ung.void ? ' Hào bên kia rơi vào Tuần Không, thường gặp khi phía ấy chưa quyết hoặc chưa nói hết.' : ''}`, [`Hào Thế ${w.the.chi} ${w.the.hanh}, hào Ứng ${w.ung.chi} ${w.ung.hanh}`], ['lh.the', 'lh.ung', ...(w.the.void || w.ung.void ? ['lh.tuan_khong'] : [])])];
  P.push({ title: 'Bạn và phía bên kia', paras: both });
  // 5. Quẻ đi về đâu
  const k1 = w.from, k2 = w.into, kk = k2 && k1 && k1 !== k2 ? `${k1}_${k2}` : k1 || (k2 ? 'ra_' + k2 : null), dir = []; dir.push(say(r.changed ? `Quẻ ${r.main.name_vi} đổi thành ${r.changed.name_vi}. Ý của quẻ đầu là ${low(r.main.idea)}, ý của quẻ sau là ${low(r.changed.idea)}. ${kk ? LUC.que[kk][0] + '.' : ''}` : `Quẻ ${r.main.name_vi} không đổi. Ý của quẻ là ${low(r.main.idea)}. ${kk ? LUC.que[kk][0] + '.' : ''}`, [r.changed ? `Hào động: ${r.moving.join(', ')}` : 'Sáu hào đều tĩnh'], [r.main.ref, r.changed?.ref, kk && 'lh.xung_hop']));
  P.push({ title: 'Quẻ đi về đâu', paras: dir });
  // 6. Khi nào rõ hơn
  const c = ci(u.chi), pick = w.empty ? ['cho_khong', c] : notes.includes('nguyet_pha') ? ['cho_pha', c] : (u.moving && meet(c, r.day.chi)) || notes.includes('ngay_hop') ? ['cho_mo', m12(c + 6)] : u.moving ? ['cho_hop', m12(1 - c)] : ['cho_dong', m12(c + 6)];
  P.push({ title: 'Khi nào dễ thấy rõ hơn', paras: [say(`${LUC.ung_ky[pick[0]][0]}, tức là các ngày ${CHI[pick[1]]}. Ngày ${CHI[pick[1]]} gần nhất là ${nextDay(date, pick[1])}. Việc dài hơi thì sách tính theo tháng ${CHI[pick[1]]} thay cho ngày. Coi đây là dịp để nhìn lại, không phải hạn chót.`, ['Phép đoán thời điểm trong sách có nhiều cách, app chỉ dùng cách phổ biến nhất'], ['lh.ung_ky', chiRef(pick[1])])] });
  // Tổng lại
  const sure = Math.abs(w.v) >= 3.4 && !(w.nguyen.length && w.ky.length) ? 'khá' : Math.abs(w.v) < 1 ? 'thấp' : 'vừa', head = say(`${G[0]}.`, [`Tổng các dấu hiệu theo cách cộng của app: ${w.v.toFixed(1)}`], ['lh.dung_than']);
  return { topic: { id: T.id, name: T.name }, lean: { level: lv, text: LEAN[lv] }, sure, use: { line: u.line, kind: use.kind }, head, sections: P, buoc: G.slice(1), note: `Độ chắc: ${sure}. Đây là cách người xưa đọc quẻ, bạn dùng để soi lại chuyện của mình.${T.id === 'khac' || T.id === 'ban_than' ? ' Chuyện sức khỏe, pháp lý hay tiền lớn thì hỏi người có chuyên môn.' : ''}` };
}
