// Luận Bát Tự: vượng suy có xét lệnh tháng và hợp trói, hướng Dụng Thần, tổ hợp Thập Thần, đại vận, từng năm.
import { D01, D07, CAN, CHI, HANH, canHanh, chiHanh, mod, slug, pillarName, canRef, chiRef, chiKey } from '../core/util.js';
import { tenGod, branchRelations, stemRelation, yearMonthPillars, commander, elementPower } from '../core/bazi.js';
import { BT, D08B, say, join, low, leanOf } from './content.js';

const DEEP = D08B.bazi_deep_logic;
const TRU = { year: 'năm', month: 'tháng', day: 'ngày', hour: 'giờ' }, ORDER = ['year', 'month', 'day', 'hour'];
const GROUP = { ty: 'Tỷ Kiếp', thuc: 'Thực Thương', tai: 'Tài', quan: 'Quan Sát', an: 'Ấn' };
const GREF = { ty: ['than.ty_kien', 'than.kiep_tai'], thuc: ['than.thuc_than', 'than.thuong_quan'], tai: ['than.chinh_tai', 'than.thien_tai'], quan: ['than.chinh_quan', 'than.that_sat'], an: ['than.chinh_an', 'than.thien_an'] };
const hr = (h) => 'hanh.' + slug(h);

export function analyzeBazi(bz, birth) {
  const P = bz.P, names = ORDER.filter((n) => P[n]), dm = P.day.can, me = canHanh(dm), i0 = HANH.indexOf(me), at = (k) => HANH[mod(i0 + k, 5)], el = { ty: me, thuc: at(1), tai: at(2), quan: at(3), an: at(4) }, groupOf = (h) => Object.keys(el).find((g) => el[g] === h);
  const cmd = commander(bz, birth.utc), { E, gods: god, binds } = elementPower(P, names, cmd);
  const notes = binds.map(({ a, b, hoa, support, withDm, done }) => (done ? say(`${CAN[P[a].can]} ở trụ ${TRU[a]} hợp ${CAN[P[b].can]} ở trụ ${TRU[b]} và gặp tháng nâng đỡ, nên nghiêng về hóa thành ${hoa}`, ['Hai can liền kề, tháng sinh thuộc hoặc sinh cho hành hóa, không có can bên cạnh khắc'], ['quanhe.ngu_hop', hr(hoa)])
    : say(`${CAN[P[a].can]} ở trụ ${TRU[a]} và ${CAN[P[b].can]} ở trụ ${TRU[b]} hợp nhau mà chưa hóa, giống hai người mải giữ nhau nên mỗi bên bớt phần sức`, [`Hợp mà ${withDm ? 'có Nhật Chủ tham gia' : support ? 'có can bên cạnh cản' : 'tháng sinh không nâng hành hóa'}, tính còn 60% lực`], ['quanhe.ngu_hop'])));
  const share = Object.fromEntries(Object.entries(el).map(([g, h]) => [g, E[h]])), support = share.ty + share.an, G = (id) => god[id] || 0;
  const root = names.some((n) => D01.earthly_branches[P[n].chi].hidden_stems.some((h) => canHanh(h.stem_index) === me)), monthRel = mod(HANH.indexOf(chiHanh(P.month.chi)) - i0, 5);
  const a = { P, names, dm, me, el, groupOf, E, share, god: G, gods: god, support, root, monthRel, cmd, notes, binds, birth, cach: bz.cachCuc };
  a.dieuHau = dieuHauOf(a, bz.views.monthly || bz.views.seasonal); a.use = resolveUse(a, bz); return a;
}

/** Can Điều Hầu nằm đâu trong lá số: lộ (không tính trụ ngày), bị hợp hay bị kề khắc, tàng, và bậc trạng thái. */
function dieuHauOf({ P, names, binds }, list) {
  return list.map((can) => {
    const c = CAN.indexOf(can), lo = names.filter((n) => n !== 'day' && P[n].can === c);
    const at = lo.map((n) => {
      const mates = binds.filter((b) => b.a === n || b.b === n).map((b) => (b.a === n ? b.b : b.a)), i = ORDER.indexOf(n);
      const khac = [ORDER[i - 1], ORDER[i + 1]].some((m) => m && m !== 'day' && P[m] && !mates.includes(m) && HANH[mod(HANH.indexOf(canHanh(P[m].can)) + 2, 5)] === canHanh(c));
      return { hop: mates.some((m) => m !== 'day'), hopDm: mates.includes('day'), khac };
    });
    const tang = names.flatMap((n) => D01.earthly_branches[P[n].chi].hidden_stems.flatMap((h, i) => (h.stem_index === c ? [{ tru: n, cap: i ? 'trung_du' : 'ban_khi' }] : [])));
    const muc = lo.length ? (at.some((x) => !x.hop && !x.khac) ? 'lo_sach' : 'lo_vuong') : tang.some((x) => x.cap === 'ban_khi') ? 'tang_ban' : tang.length ? 'tang_phu' : 'vang';
    const flags = Object.fromEntries(['hop', 'hopDm', 'khac'].filter((k) => at.some((x) => x[k])).map((k) => [k, true]));
    return { can, lo, ...flags, tang, muc };
  });
}

/** Hướng Dụng Thần: ba góc nhìn cùng bỏ phiếu cho năm hành, kèm độ đồng thuận. */
function resolveUse(a, bz) {
  const { el, share, support: s, P } = a, V = Object.fromEntries(HANH.map((h) => [h, 0])), views = [], vote = (name, w, obj, text, refs) => { const v = Object.fromEntries(HANH.map((h) => [h, 0])); for (const [g, x] of Object.entries(obj)) v[el[g] || g] += x; for (const h of HANH) V[h] += w * v[h]; const top = HANH.reduce((x, y) => (v[y] > v[x] ? y : x)); views.push({ name, weight: w, top, text, refs }); };
  let special = null; const strongest = Object.entries(share).filter(([g]) => !['ty', 'an'].includes(g)).sort((x, y) => y[1] - x[1])[0];
  if (s <= 12 && !a.root) special = { type: 'tong', name: `Tòng ${GROUP[strongest[0]]}`, votes: { [strongest[0]]: 1, [Object.keys(el)[(Object.keys(el).indexOf(strongest[0]) + 4) % 5]]: 0.5, ty: -1, an: -0.8 }, text: `Nhật Chủ gần như không có gốc (trợ lực ${s.toFixed(0)}%), nên có nét của cách ${`Tòng ${GROUP[strongest[0]]}`}: thuận theo thế mạnh nhất thay vì chống lại` };
  else if (s >= 80 && share.quan < 6) special = { type: 'vuong', name: { Mộc: 'Khúc Trực', Hỏa: 'Viêm Thượng', Thổ: 'Gia Sắc', Kim: 'Tòng Cách', Thủy: 'Nhuận Hạ' }[a.me], votes: { ty: 1, an: 0.6, thuc: 0.6, quan: -1, tai: -0.5 }, text: `Một hành chiếm gần hết lá số (trợ lực ${s.toFixed(0)}%), nên có nét của cách chuyên vượng: thuận theo sức đó và cho nó lối ra` };
  if (special) { vote('Cách đặc biệt', 1, special.votes, special.text, ['goc.phu_uc']); }
  else {
    const m = Math.min(1, Math.abs(s - 43) / 18), weak = s < 43, opp = strongest[0], v = weak ? { an: 1, ty: 0.8, thuc: -0.5, tai: -0.7, quan: -0.7 } : { thuc: 0.8, quan: 0.7, tai: 0.7, ty: -0.9, an: -0.7 };
    let how; if (weak) { if (opp === 'tai') { v.ty += 0.4; how = 'gánh nhiều Tài nên cần người cùng vai là Tỷ Kiếp'; } else { v.an += 0.3; how = `đối diện nhiều ${GROUP[opp]} nên cần Ấn nâng đỡ`; } } else if (share.an > share.ty) { v.tai += 0.5; v.quan -= 0.4; how = 'mạnh lên nhờ Ấn, nên Tài giúp cân lại'; } else if (share.quan >= 10) { v.quan += 0.3; how = 'mạnh lên nhờ Tỷ Kiếp và có sẵn Quan Sát để giữ khuôn'; } else { v.thuc += 0.3; how = 'mạnh lên nhờ Tỷ Kiếp, nên Thực Thương cho sức ấy có lối ra'; }
    const mild = s >= 38 && s <= 48; vote('Phù ức', mild ? 0.35 : 0.5 + 0.6 * m, v, mild ? `Trợ lực ${s.toFixed(0)}%, gần mức cân bằng nên góc này chỉ nói nhẹ` : `Trợ lực ${s.toFixed(0)}%, thiên về ${weak ? 'nhược' : 'vượng'}, ${how}`, ['goc.phu_uc']);
    // Điều hầu
    const mb = P.month.chi, cold = [11, 0, 1].includes(mb), hot = [5, 6, 7].includes(mb), list = bz.views.monthly || bz.views.seasonal, dh = {}; list.forEach((c, i) => { const h = canHanh(CAN.indexOf(c)); dh[h] = Math.max(dh[h] || 0, [1, 0.6, 0.35][i] || 0.2); }); const need = cold ? 'Hỏa' : hot ? 'Thủy' : null, lack = need && a.E[need] < 15; if (lack) dh[need] = (dh[need] || 0) + 0.5;
    vote('Điều hầu', cold || hot ? (lack ? 1.1 : 0.7) : 0.45, dh, `Can ${CAN[a.dm]} sinh tháng ${CHI[mb]}, Cùng Thông Bảo Giám nhắc ${join(list)}${lack ? `. Tháng ${cold ? 'lạnh' : 'nóng'} mà ${need} mỏng nên góc này nặng hơn` : ''}`, ['goc.dieu_hau', `dieuhau.${slug(CAN[a.dm])}.${chiKey(mb)}`]);
    // Cách cục: đọc cachCucOf ở core, cùng nguồn với Góc 1
    const cc = bz.cachCuc, g = tenGod(a.dm, cc.can), M = { chinh_quan: { tai: 0.8, an: 0.9 }, chinh_tai: { thuc: 0.9, quan: 0.6 }, thien_tai: { thuc: 0.9, quan: 0.6 }, chinh_an: { quan: 0.9, ty: 0.3 }, thuc_than: { tai: 1 }, that_sat: weak ? { an: 1, thuc: 0.3 } : { thuc: 1, an: 0.3 }, thuong_quan: weak ? { an: 1 } : { tai: 1 }, thien_an: { tai: 0.9, quan: 0.3 }, ty_kien: { quan: 0.8, tai: 0.6, thuc: 0.6 }, kiep_tai: { quan: 1, thuc: 0.5 } }[cc.id === 'nguyet_kiep_cach' ? 'ty_kien' : cc.godId];
    vote('Cách cục', cc.lo ? 0.8 : 0.6, M, `Cách theo lệnh tháng ứng với ${g.name_vi}${cc.lo ? ', can làm cách lộ ra thiên can nên rõ hơn' : ''}. Tử Bình Chân Thuyên hướng về ${join(Object.keys(M).map((k) => GROUP[k]))}`, ['goc.cach_cuc', 'cachcuc.' + cc.id, 'than.' + cc.godId]);
  }
  const mx = Math.max(...Object.values(V).map(Math.abs), 1e-9), val = Object.fromEntries(HANH.map((h) => [h, V[h] / mx])), rank = [...HANH].sort((x, y) => val[y] - val[x]), top = rank[0], agree = views.filter((v) => v.top === top).length;
  return { val, top, second: val[rank[1]] > 0.25 ? rank[1] : null, avoid: rank.slice(3).reverse().filter((h) => val[h] < -0.15), views, agree, special, conf: special ? 'thấp' : agree >= 2 ? 'khá' : 'vừa' };
}

const branchVal = (a, b) => D01.earthly_branches[b].hidden_stems.reduce((s, h) => s + h.weight * a.use.val[canHanh(h.stem_index)], 0);
/** Giá trị của một trụ vận hoặc năm khi đặt cạnh lá gốc, kèm các sự kiện. */
export function pillarEffect(a, p, isYear = false) {
  const ev = [], dist = DEEP.transformation_vs_binding_rules; let v = 0.4 * a.use.val[canHanh(p.can)] + 0.6 * branchVal(a, p.chi);
  const push = (id, d, text, refs) => { v += d; if (!isYear) text = text.replace(/của năm/g, 'của vận').replace('là năm nhiều', 'là quãng nhiều'); ev.push({ id, d, text, refs }); };
  for (const n of a.names) {
    const q = a.P[n], imp = { day: 1, month: 0.9, hour: 0.6, year: 0.6 }[n], good = branchVal(a, q.chi), rel = branchRelations(p.chi, q.chi), has = (x) => rel.some((r) => r.id === x), T = `trụ ${TRU[n]} (${pillarName(q)}), phần nói về ${BT.tru[n][0]}`, stemClash = stemRelation(p.can, q.can).some((r) => r.id === 'can_xung');
    if (p.can === q.can && p.chi === q.chi) push('phuc_ngam', -0.08 * imp, `${BT.nam_dac_biet.phuc_ngam[0]}: ${T}`, ['tru.' + n]);
    else if (has('luc_xung')) { const soften = a.names.some((m) => m !== n && branchRelations(q.chi, a.P[m].chi).some((r) => r.id === 'luc_hop')) ? dist.clash_relieved_by_harmony_multiplier : 1, d = (good > 0.1 ? -0.22 : good < -0.1 ? 0.06 : -0.08) * imp * soften; if (stemClash) push('thien_khac_dia_xung', d - 0.1 * imp, `${BT.nam_dac_biet.thien_khac_dia_xung[0]}: ${T}`, ['quanhe.luc_xung', 'quanhe.can_xung', 'tru.' + n]); else push('xung_' + n, d, `Chi ${CHI[p.chi]} xung chi ${CHI[q.chi]} ở ${T}, gợi sự ${BT.quan_he.luc_xung[0]}${soften < 1 ? '. Chi này đang có hợp nên xung nhẹ bớt' : ''}`, ['quanhe.luc_xung', 'tru.' + n]); }
    else if (has('luc_hop')) push('hop_' + n, 0.08 * imp * Math.sign(good || 1), `Chi ${CHI[p.chi]} hợp chi ${CHI[q.chi]} ở ${T}, gợi sự ${BT.quan_he.luc_hop[0]}`, ['quanhe.luc_hop', 'tru.' + n]);
    else if (has('tuong_hinh') && n !== 'year') push('hinh_' + n, -0.08 * imp, `Chi ${CHI[p.chi]} hình chi ${CHI[q.chi]} ở ${T}, dễ có lúc ${BT.quan_he.tuong_hinh[0]}`, ['quanhe.tuong_hinh', 'tru.' + n]);
    else if (has('luc_hai') && n === 'day') push('hai_day', -0.05, `Chi ${CHI[p.chi]} hại chi ${CHI[q.chi]} ở ${T}, dễ có ${BT.quan_he.luc_hai[0]}`, ['quanhe.luc_hai']);
  }
  for (const t of D01.branch_interactions.three_harmonies) { const natal = new Set(a.names.map((n) => a.P[n].chi)); if (t.branches.includes(p.chi) && !natal.has(p.chi) && t.branches.filter((b) => natal.has(b)).length === 2) push('hop_cuc', 0.3 * a.use.val[t.element], `${BT.nam_dac_biet.hop_cuc[0].replace('{hanh}', t.element)} (${t.names.join(', ')})`, ['quanhe.tam_hop', hr(t.element)]); }
  if (isYear) { const y = a.P.year.chi; if (p.chi === y) push('truc_thai_tue', -0.06, BT.nam_dac_biet.truc_thai_tue[0], ['tv.vong_thai_tue', chiRef(y)]); }
  const stem = tenGod(a.dm, p.can), main = tenGod(a.dm, D01.earthly_branches[p.chi].hidden_stems[0].stem_index), u = (h) => a.use.val[h];
  return { v, events: ev.sort((x, y) => Math.abs(y.d) - Math.abs(x.d)), stem, main, stemGood: u(canHanh(p.can)), branchGood: branchVal(a, p.chi), moving: ev.some((e) => /xung|thien_khac/.test(e.id)) };
}
export const yearPillarOf = (y) => yearMonthPillars(Date.UTC(y, 5, 30, 5)).year;
export const luckAt = (bz, y) => bz.luck?.list.find((l) => `${y}-06-30` >= l.from && `${y}-06-30` < l.to) || null;
export function baziYear(a, bz, y) { const p = yearPillarOf(y), e = pillarEffect(a, p, true), l = luckAt(bz, y), le = l && pillarEffect(a, l.p); return { p, e, luck: l, le, v: le ? 0.65 * e.v + 0.35 * le.v : e.v }; }

// ---------- Lời ----------
const goodWord = (v) => (v > 0.35 ? 'là hành lá số đang cần' : v > 0.1 ? 'có phần giúp cho lá số' : v < -0.35 ? 'là hành lá số đã nhiều' : v < -0.1 ? 'không hẳn hợp với lá số' : 'ở mức trung tính với lá số');
/** Lời cho một thần đi vào vận hoặc năm, nghiêng theo việc hành đó giúp hay làm nặng lá số. */
export function godLine(g, v) { const [ok, no, nen, giu] = BT.than_van[g.id]; return { text: v > 0.12 ? `${ok}. Mặt cần để ý là ${no}` : v < -0.12 ? `${no}. Mặt được là ${ok}` : `${ok}, đi kèm ${no}`, nen, giu }; }
export { commander, goodWord, GROUP, GREF, TRU, hr };

export function baziPortrait(a, bz) {
  const out = [], u = a.use, H = [...HANH].sort((x, y) => a.E[y] - a.E[x]), pct = (h) => `${h} ${a.E[h].toFixed(0)}%`;
  out.push(say(`${BT.nhat_chu[slug(CAN[a.dm])][0]}. ${BT.mua[a.monthRel][0]}.`, [`Can ngày là ${CAN[a.dm]}, sinh tháng ${CHI[a.P.month.chi]} thuộc ${chiHanh(a.P.month.chi)}`, `Sinh sau tiết ${bz.solar.prev.name} ${Math.floor(a.cmd.days)} ngày, can cầm lệnh là ${CAN[a.cmd.can]}`], ['bt.nhat_chu', canRef(a.dm), 'tru.month']));
  const thua = H.filter((h) => a.E[h] >= 32), thieu = H.filter((h) => a.E[h] < 7);
  out.push(say(`Trong năm hành, ${pct(H[0])} dày nhất, ${pct(H[4])} mỏng nhất. ${[...thua.map((h) => BT.hanh_thua[h][0]), ...thieu.map((h) => BT.hanh_thieu[h][0])].join('. ') || 'Các hành khá đều, nên tính cách ít cực đoan và dễ thích nghi'}.`, [`Tính theo vị trí từng trụ, có cộng thêm cho can cầm lệnh: ${H.map(pct).join(', ')}`], H.filter((h) => thua.includes(h) || thieu.includes(h)).map(hr)));
  const gs = Object.entries(a.share).sort((x, y) => y[1] - x[1]), hi = gs.filter(([, v]) => v >= 28).slice(0, 2), lo = gs.filter(([, v]) => v < 5).slice(0, 2);
  if (hi.length || lo.length) out.push(say(`${[...hi.map(([g]) => BT.nhom_manh[g][0]), ...lo.map(([g]) => BT.nhom_vang[g][0])].join('. ')}.`, gs.map(([g, v]) => `${GROUP[g]} (${a.el[g]}) ${v.toFixed(0)}%`).join(', '), [...hi, ...lo].flatMap(([g]) => GREF[g])));
  out.push(say(`${u.special ? `${u.special.text}. Đây là trường hợp ít gặp và dễ tranh luận, nên xem như một hướng để tham khảo` : u.agree >= 2 ? `Ba góc nhìn cổ điển khá gần nhau và cùng nghiêng về hành ${u.top}` : `Ba góc nhìn cổ điển chưa trùng nhau. Cộng lại thì nghiêng về hành ${u.top}, nhưng độ chắc chỉ ở mức vừa`}. Hành ${u.top} ứng với nhóm ${GROUP[a.groupOf(u.top)]} của bạn${u.second ? `, kế đó là ${u.second} (${GROUP[a.groupOf(u.second)]})` : ''}${u.avoid.length ? `. Hành nên bớt thêm vào là ${join(u.avoid)}` : ''}.`, u.views.map((v) => `${v.name}: ${v.text}`), ['bt.dung_than', hr(u.top), ...u.views.flatMap((v) => v.refs)]));
  return out;
}
// Thành, Phá, Cứu Ứng của cách cục Nguyệt Lệnh (Tử Bình Chân Thuyên chương 9 và 39). Dày, mỏng theo mốc 24/11 như flowOf; thân vượng là trợ lực trên 48.
const NHOM = { ty: ['ty_kien', 'kiep_tai'], thuc: ['thuc_than', 'thuong_quan'], tai: ['chinh_tai', 'thien_tai'], quan: ['chinh_quan', 'that_sat'], an: ['chinh_an', 'thien_an'] };
const TEN_CACH = { duong_nhan_cach: 'Dương Nhận', kien_loc_cach: 'Kiến Lộc', nguyet_kiep_cach: 'Nguyệt Kiếp' };
/** Trả danh sách Thành đã khớp và từng Phá kèm Cứu tương ứng. Chỉ xét can lộ (năm, tháng, giờ). */
function thanhPhaOf(a) {
  const { P, share: s, support, cach } = a, lo = a.names.filter((n) => n !== 'day').map((n) => ({ n, id: tenGod(a.dm, P[n].can).id, bound: a.binds.some((b) => b.a === n || b.b === n) }));
  const of = (k) => lo.filter((x) => (NHOM[k] || [k]).includes(x.id)), has = (k) => of(k).length > 0, free = (k) => of(k).some((x) => !x.bound), tied = (k) => has(k) && !free(k);
  // Cặp can lộ kề nhau duy nhất là năm và tháng.
  const ke = (x, y) => of(x).flatMap((p) => of(y).filter((q) => [p.n, q.n].sort().join() === 'month,year').map((q) => [p, q]))[0];
  const ids = (...k) => k.flatMap((x) => of(x).map((y) => y.id)), thanh = [], pha = [];
  const T = (ok, label, ...k) => ok && thanh.push({ label, gods: ids(...k) });
  /** cuu: danh sách [khớp, lời, ...nhóm thần]; chỉ giải đúng Phá này. */
  const X = (ok, label, k, ...cuu) => { if (!ok) return; const c = cuu.find((x) => x[0]); pha.push({ label, gods: ids(...k), cuu: c ? { label: c[1], gods: ids(...c.slice(2)) } : null }); };
  const vuong = support > 48, mb = P.month.chi, id = cach.id.replace(/_cach$/, '');
  if (id === 'chinh_quan') {
    const xung = a.names.filter((n) => n !== 'month' && branchRelations(mb, P[n].chi).some((r) => r.id === 'luc_xung'));
    const giai = ['month', ...xung].some((t) => a.names.some((n) => n !== t && branchRelations(P[t].chi, P[n].chi).some((r) => ['luc_hop', 'tam_hop'].includes(r.id))));
    T((has('tai') || has('an')) && !xung.length, 'Tài hoặc Ấn lộ, chi tháng không bị xung', 'tai', 'an');
    X(has('thuong_quan'), 'Thương Quan lộ', ['thuong_quan'], [free('an'), 'Ấn lộ', 'an']);
    X(xung.length, 'chi tháng bị xung', [], [giai, 'có hợp giải xung']);
    X(of('chinh_quan').some((x) => x.bound), 'Chính Quan lộ bị hợp', ['chinh_quan']);
  } else if (NHOM.tai.includes(id)) {
    T(has('chinh_quan'), 'Chính Quan lộ', 'chinh_quan');
    T(has('thuc') && vuong, 'Thực Thương lộ khi thân vượng', 'thuc');
    T(has('an') && !ke('tai', 'an'), 'Ấn lộ không kề Tài', 'an');
    X(has('ty') && s.tai <= 11, 'Tỷ Kiếp lộ khi Tài mỏng', ['ty'], [free('thuc') || free('chinh_quan'), 'Thực Thương hoặc Chính Quan lộ', 'thuc', 'chinh_quan']);
    X(has('that_sat'), 'Thất Sát lộ', ['that_sat'], [free('thuc_than'), 'Thực Thần lộ', 'thuc_than'], [tied('that_sat'), 'Thất Sát bị hợp', 'that_sat']);
  } else if (NHOM.an.includes(id)) {
    T(has('quan') && s.an < 24, 'Quan Sát lộ khi Ấn không dày', 'quan');
    T(has('thuc') && vuong, 'Thực Thương lộ khi thân vượng', 'thuc');
    X(has('tai') && s.an <= 11, 'Tài lộ khi Ấn mỏng', ['tai'], [free('ty'), 'Tỷ Kiếp lộ', 'ty'], [tied('tai'), 'Tài bị hợp', 'tai']);
    X(has('that_sat') && vuong && s.an >= 24, 'Thất Sát lộ khi thân vượng và Ấn dày', ['that_sat']);
  } else if (id === 'thuc_than') {
    T(has('tai'), 'Tài lộ', 'tai');
    T(has('that_sat') && has('an') && !has('tai'), 'Thất Sát và Ấn cùng lộ', 'that_sat', 'an');
    X(has('thien_an'), 'Thiên Ấn lộ', ['thien_an'], [free('that_sat') || free('tai'), 'Thất Sát hoặc Tài lộ', 'that_sat', 'tai']);
    X(has('tai') && has('that_sat'), 'Tài và Thất Sát cùng lộ', ['tai', 'that_sat'], [tied('that_sat'), 'Thất Sát bị hợp', 'that_sat']);
  } else if (id === 'that_sat' && support < 48 && has('an')) { // Nhánh Ấn (chương 39, mốc 48 do app đặt)
    const k = ke('tai', 'an');
    T(!k, 'Ấn lộ không bị Tài lộ kề bên', 'an');
    X(k, 'Tài lộ kề Ấn', ['tai', 'an'], [free('ty'), 'Tỷ Kiếp lộ', 'ty'], [k?.[0].bound, 'Tài bị hợp', 'tai']);
  } else if (id === 'that_sat') { // Nhánh Thực
    T(has('thuc_than') && support >= 48, 'Thực Thần lộ, Nhật Chủ đủ sức', 'thuc_than');
    X(has('tai') && !has('thuc_than'), 'Tài lộ mà không có Thực Thần lộ', ['tai']);
    X(has('thuc_than') && has('an'), 'Thực Thần và Ấn cùng lộ', ['thuc_than', 'an'], [free('tai'), 'Tài lộ chế Ấn', 'tai']);
  } else if (id === 'thuong_quan') {
    const goc = a.names.some((n) => D01.earthly_branches[P[n].chi].hidden_stems.some((h) => canHanh(h.stem_index) === a.el.an));
    const mong = has('an') && s.thuc <= 11 && vuong, muaDong = a.me === 'Kim' && (mb === 11 || mb === 0); // Kim sinh tháng Hợi, Tý được dùng Quan
    T(has('tai') && !has('that_sat'), 'Tài lộ, không có Thất Sát lộ', 'tai');
    T(has('an') && goc && s.thuc >= 24, 'Ấn lộ có gốc khi Thương Quan dày', 'an');
    T(has('that_sat') && !has('tai'), 'Thất Sát lộ, không có Tài lộ', 'that_sat');
    X(has('chinh_quan') && !muaDong, 'Chính Quan lộ', ['chinh_quan'], [free('tai') && !ke('thuong_quan', 'chinh_quan'), 'Tài lộ làm cầu nối', 'tai'], [free('an') && !mong, 'Ấn lộ chế Thương Quan', 'an']);
    X(has('tai') && has('that_sat'), 'Tài và Thất Sát cùng lộ', ['tai', 'that_sat'], [tied('that_sat'), 'Thất Sát bị hợp', 'that_sat']);
    X(mong, 'Ấn lộ khi Thương Quan mỏng và thân vượng', ['an']);
  } else if (id === 'duong_nhan') {
    T(has('quan') && (has('tai') || has('an')) && !has('thuong_quan'), 'Quan Sát lộ đi cùng Tài hoặc Ấn, không có Thương Quan lộ', 'quan', 'tai', 'an');
    X(!has('quan'), 'không có Quan Sát lộ', []);
    X(has('quan') && has('thuc'), 'Quan Sát lộ gặp Thực Thương lộ', ['quan', 'thuc'], [free('an') && s.an >= 24, 'Ấn lộ và dày', 'an']);
  } else if (id === 'kien_loc' || id === 'nguyet_kiep') {
    T(has('chinh_quan') && (has('tai') || has('an')), 'Chính Quan đi cùng Tài hoặc Ấn', 'chinh_quan', 'tai', 'an');
    T(has('tai') && has('thuc'), 'Tài đi cùng Thực Thương', 'tai', 'thuc');
    T(has('that_sat') && has('thuc_than'), 'Thất Sát đi cùng Thực Thần', 'that_sat', 'thuc_than');
    X(!has('tai') && !has('chinh_quan') && has('that_sat') && has('an'), 'không có Tài, Chính Quan lộ mà lộ Thất Sát và Ấn', ['that_sat', 'an']);
    X(has('chinh_quan') && has('thuong_quan'), 'Chính Quan lộ gặp Thương Quan lộ', ['chinh_quan', 'thuong_quan'], [tied('thuong_quan'), 'Thương Quan bị hợp', 'thuong_quan']);
    X(has('tai') && has('that_sat'), 'Tài lộ gặp Thất Sát lộ', ['tai', 'that_sat'], [tied('that_sat'), 'Thất Sát bị hợp', 'that_sat']);
  }
  return { thanh, pha };
}
/** Cách cục thành, phá hay được cứu. cited là các Thập Thần đã nêu trong kết luận. */
export function evaluateStructure(a) {
  const c = a.cach, skip = a.use.special ? 'Lá số có nét cách đặc biệt, bảng thành phá thông thường không áp dụng' : c.bien ? 'Chi tháng nằm trong một cục đủ ba chi khác hành bản khí, cách dễ đổi nên chưa xét' : null;
  const { thanh, pha } = skip ? { thanh: [], pha: [] } : thanhPhaOf(a);
  const state = pha.length ? (pha.every((p) => p.cuu) ? 'tron_nho_cuu' : 'chua_tron') : thanh.length ? 'tron' : 'chua_dinh';
  const used = pha.length ? pha.flatMap((p) => [...p.gods, ...(p.cuu?.gods || [])]) : thanh.flatMap((t) => t.gods);
  const cited = [...new Set(state === 'chua_dinh' ? [] : [...(TEN_CACH[c.id] ? [] : [c.godId]), ...used])];
  const ten = TEN_CACH[c.id] || tenGod(a.dm, c.can).name_vi, [nhan, loi] = BT.thanh_pha[state];
  const why = skip ? [skip] : pha.length ? pha.map((p) => `Chỗ vướng: ${p.label}. ${p.cuu ? `Được gỡ: ${p.cuu.label}` : 'Chưa thấy can lộ nào gỡ được'}`) : thanh.length ? thanh.map((t) => `Điểm thành: ${t.label}`) : ['Thiên can lộ không khớp điều kiện thành hay phá nào trong bảng'];
  const chiTiet = pha.length || thanh.length ? ` ${why.join('. ')}.` : '';
  return { cachId: c.id, state, cited, title: `Cách ${ten}: ${nhan}`, ...say(`${loi}.${chiTiet}`, why, ['cachcuc.' + c.id, ...cited.map((g) => 'than.' + g)]) };
}
/** Hai thành viên của từng tổ hợp: mã Thập Thần hoặc mã nhóm. Cả hai đã được cách cục nhắc tới thì ẩn tổ hợp. */
const CAP = { thuc_che_sat: ['thuc_than', 'that_sat'], an_hoa_sat: ['that_sat', 'an'], quan_an: ['chinh_quan', 'chinh_an'], thuc_sinh_tai: ['thuc', 'tai'], tai_sinh_quan: ['tai', 'chinh_quan'], thuong_quan_kien_quan: ['thuong_quan', 'chinh_quan'], tai_pha_an: ['tai', 'an'], ty_doat_tai: ['ty', 'tai'], kieu_doat_thuc: ['thien_an', 'thuc_than'] };
/** Các mạch nối giữa Thập Thần và giữa các trụ. Kết luận cách cục đứng đầu; kid thì ẩn nó và giữ nguyên tổ hợp. */
export function baziLinks(a, kid = false) {
  const cach = kid ? null : evaluateStructure(a), da = (k) => !!cach && (NHOM[k] || [k]).some((x) => cach.cited.includes(x));
  const g = a.god, s = a.share, out = cach ? [cach] : [], C = BT.to_hop, T = (id, ok, refs, why) => ok && !CAP[id].every(da) && out.push({ title: C[id][0], ...say(C[id][1] + '.', why, [...refs, 'luan.tohop.' + id]) }), pc = (n, v) => `${n} ${v.toFixed(0)}%`;
  T('thuc_che_sat', g('that_sat') >= 8 && g('thuc_than') >= 8, ['than.thuc_than', 'than.that_sat'], [`${pc('Thực Thần', g('thuc_than'))}, ${pc('Thất Sát', g('that_sat'))}`]);
  T('an_hoa_sat', g('that_sat') >= 8 && s.an >= 10, ['than.that_sat', 'than.chinh_an'], [`${pc('Thất Sát', g('that_sat'))}, ${pc('Ấn', s.an)}`]);
  T('quan_an', g('chinh_quan') >= 8 && g('chinh_an') >= 8, ['than.chinh_quan', 'than.chinh_an'], [`${pc('Chính Quan', g('chinh_quan'))}, ${pc('Chính Ấn', g('chinh_an'))}`]);
  T('thuc_sinh_tai', s.thuc >= 14 && s.tai >= 14, ['than.thuc_than', 'than.chinh_tai'], [`${pc('Thực Thương', s.thuc)}, ${pc('Tài', s.tai)}`]);
  T('tai_sinh_quan', s.tai >= 14 && g('chinh_quan') >= 8, ['than.chinh_tai', 'than.chinh_quan'], [`${pc('Tài', s.tai)}, ${pc('Chính Quan', g('chinh_quan'))}`]);
  T('thuong_quan_kien_quan', g('thuong_quan') >= 10 && g('chinh_quan') >= 6, ['than.thuong_quan', 'than.chinh_quan'], [`${pc('Thương Quan', g('thuong_quan'))}, ${pc('Chính Quan', g('chinh_quan'))}`]);
  T('tai_pha_an', s.tai >= 20 && s.an >= 4 && s.an <= 15, ['than.chinh_tai', 'than.chinh_an'], [`${pc('Tài', s.tai)}, ${pc('Ấn', s.an)}`]);
  T('ty_doat_tai', s.ty >= 30 && s.tai >= 4 && s.tai <= 18, ['than.kiep_tai', 'than.chinh_tai'], [`${pc('Tỷ Kiếp', s.ty)}, ${pc('Tài', s.tai)}`]);
  T('kieu_doat_thuc', g('thien_an') >= 10 && g('thuc_than') >= 6, ['than.thien_an', 'than.thuc_than'], [`${pc('Thiên Ấn', g('thien_an'))}, ${pc('Thực Thần', g('thuc_than'))}`]);
  const seen = new Set(); for (let i = 0; i < a.names.length; i++) for (let j = i + 1; j < a.names.length; j++) {
    const [m, n] = [a.names[i], a.names[j]], gap = j - i - 1, near = gap === 0 ? '' : gap === 1 ? ', hai trụ cách nhau nên nhẹ hơn' : ', hai trụ ở xa nhau nên khá nhẹ', rel = branchRelations(a.P[m].chi, a.P[n].chi).filter((r) => BT.quan_he[r.id])[0]; if (!rel) continue; const [x, y] = BT.quan_he[rel.id], key = m + n; if (seen.has(key)) continue; seen.add(key);
    out.push({ title: `Trụ ${TRU[m]} và trụ ${TRU[n]}: ${rel.name.replace(/ \(.*/, '')}`, ...say(`Phần ${BT.tru[m][1]} và phần ${BT.tru[n][1]} có sự ${x}${near}. ${y.charAt(0).toUpperCase() + y.slice(1)}.`, [`${CHI[a.P[m].chi]} và ${CHI[a.P[n].chi]}: ${rel.name}`], ['quanhe.' + rel.id, 'tru.' + m, 'tru.' + n]) });
  }
  a.notes.forEach((x) => out.push({ title: 'Can hợp trong lá số', ...x })); return out;
}
/** Nhận định theo lĩnh vực, dựa vào nhóm thần đứng cho lĩnh vực đó. */
export function baziDomain(a, id) {
  const male = a.birth.gender === 'male', female = a.birth.gender === 'female', map = { career: ['quan', 'an'], finance: ['tai', 'thuc'], love: male ? ['tai'] : female ? ['quan'] : [], family: ['an'], study: ['an', 'thuc'], health: [], friends: ['ty'] }[id] || [], out = [], used = [];
  for (const g of map) { const h = a.el[g], v = a.use.val[h], s = a.share[g], nm = `${GROUP[g]} (${h}, ${s.toFixed(0)}%)`; let t; if (s < 5) t = v > 0.2 ? `Nhóm ${nm} đang thiếu mà lại là phần lá số cần, nên đây là chỗ đáng bồi đắp dần` : `Nhóm ${nm} mỏng, nên lĩnh vực này thường không phải trọng tâm tự nhiên, cần chủ động hơn người khác một chút`; else if (v > 0.2 && used.some((x) => x > 0.2)) t = `Nhóm ${nm} cũng ${goodWord(v)}, hai nhóm này đỡ nhau nên phần này có thêm chỗ dựa`; else if (v > 0.2) t = `Nhóm ${nm} vừa có mặt vừa ${goodWord(v)}, nên thường là chỗ dễ có kết quả khi đầu tư công sức`; else if (v < -0.2 && s >= 18) t = `Nhóm ${nm} đã dày sẵn, nên chuyện này dễ chiếm nhiều tâm sức. Chia nhịp cho vừa thường đỡ mệt`; else t = `Nhóm ${nm} ở mức vừa phải, nên kết quả tùy nhiều vào từng giai đoạn`; out.push(say(t + '.', [`Hành ${h} ${goodWord(v)}`], GREF[g])); used.push(s < 5 ? v * 0.5 : v); }
  if (id === 'love') {
    const g = tenGod(a.dm, D01.earthly_branches[a.P.day.chi].hidden_stems[0].stem_index), kind = { ty: 'người có cá tính ngang mình, thân như bạn', thuc: 'người vui tính, biết thể hiện hoặc cần mình chăm', tai: 'người thực tế, biết lo toan', quan: 'người có khuôn phép, trách nhiệm', an: 'người biết chăm sóc, có học hoặc lớn hơn về suy nghĩ' }[a.groupOf(canHanh(D01.earthly_branches[a.P.day.chi].hidden_stems[0].stem_index))];
    out.push(say(`Chi ngày là chỗ sách xưa xem chuyện đôi lứa. Ở đây là ${CHI[a.P.day.chi]}, ứng với ${g.name_vi}, gợi bạn dễ hợp hoặc dễ gặp ${kind}.`, [`Bản khí của ${CHI[a.P.day.chi]} so với Nhật Chủ ${CAN[a.dm]} là ${g.name_vi}`], ['tru.day', 'than.' + g.id])); used.push(branchVal(a, a.P.day.chi) * 0.6);
    const hit = a.names.filter((n) => n !== 'day').flatMap((n) => branchRelations(a.P.day.chi, a.P[n].chi).filter((r) => ['luc_xung', 'luc_hop', 'tuong_hinh'].includes(r.id)).map((r) => [n, r])); for (const [n, r] of hit.slice(0, 2)) { out.push(say(`Chi ngày ${r.name.replace(/ \(.*/, '').toLowerCase()} với chi ${TRU[n]}, nên phần ${BT.tru[n][1]} có ảnh hưởng tới đời sống đôi lứa: ${BT.quan_he[r.id][0]}. ${BT.quan_he[r.id][1].charAt(0).toUpperCase() + BT.quan_he[r.id][1].slice(1)}.`, [`${CHI[a.P.day.chi]} và ${CHI[a.P[n].chi]}`], ['quanhe.' + r.id])); used.push(r.id === 'luc_hop' ? 0.3 : -0.35); }
    if (!map.length) out.push(say('Chưa có giới tính nên chưa xét được sao chỉ người phối ngẫu theo cách cổ điển.', [], ['tru.day']));
  }
  if (id === 'travel') { const ma = a.names.filter((n) => [2, 5, 8, 11].includes(a.P[n].chi)), hit = a.names.flatMap((n, i) => a.names.slice(i + 1).filter((m) => branchRelations(a.P[n].chi, a.P[m].chi).some((r) => r.id === 'luc_xung')).map((m) => [n, m])); out.push(say(`${ma.length >= 2 ? 'Bát Tự có nhiều chi thuộc nhóm Dần, Thân, Tỵ, Hợi, vốn được gắn với đi lại, nên bạn dễ hợp với sự dịch chuyển' : ma.length ? 'Bát Tự có một chi thuộc nhóm Dần, Thân, Tỵ, Hợi, gắn với đi lại ở mức vừa' : 'Bát Tự không có chi nào thuộc nhóm Dần, Thân, Tỵ, Hợi, nên thường hợp ở nơi quen hơn là đổi chỗ liên tục'}${hit.length ? `. Trụ ${TRU[hit[0][0]]} và trụ ${TRU[hit[0][1]]} xung nhau, cũng là nét hay có thay đổi chỗ ở hoặc môi trường` : ''}.`, a.names.map((n) => `Trụ ${TRU[n]}: ${CHI[a.P[n].chi]}`).join(', '), ['thansat.dich_ma', hit.length && 'quanhe.luc_xung'])); used.push(ma.length * 0.2 - 0.25 * hit.length); }
  if (id === 'health') { const H = [...HANH].sort((x, y) => a.E[y] - a.E[x]), gap = a.E[H[0]] - a.E[H[4]]; out.push(say(`${gap > 35 ? `Năm hành khá lệch: ${H[0]} dày, ${H[4]} mỏng. Người xưa hay khuyên giữ nếp sống đều để bù lại` : 'Năm hành không quá lệch, nên nhịp sống đều đặn thường là đủ'}.${a.use.val[H[0]] > 0.1 ? '' : ` Chỗ nên bớt: ${low(BT.hanh_giu[H[0]][0])}.`}`, [`Chênh lệch giữa hành dày nhất và mỏng nhất là ${gap.toFixed(0)} điểm phần trăm`], [hr(H[0]), hr(H[4])])); used.push(gap > 45 ? -0.5 : gap > 35 ? -0.2 : 0.15); }
  return { paras: out, v: used.length ? used.reduce((x, y) => x + y, 0) / used.length : 0 };
}
export function baziAdvice(a) {
  const u = a.use, [viec, mau, huong, mua] = BT.hanh_nen[u.top], xung = CHI.filter((_, b) => branchRelations(a.P.year.chi, b).some((r) => r.id === 'luc_xung')), hop = CHI.filter((_, b) => branchRelations(a.P.day.chi, b).some((r) => r.id === 'luc_hop') || branchRelations(a.P.year.chi, b).some((r) => ['luc_hop', 'tam_hop'].includes(r.id) && b !== a.P.year.chi)).filter((c) => !xung.includes(c));
  return { nen: [say(`Hành ${u.top} được xem là hợp để bồi thêm, nên có thể nghiêng về ${viec}.`, [`Hướng Dụng Thần nghiêng về ${u.top}, độ chắc ${u.conf}`], [hr(u.top), 'bt.dung_than']), say(`Theo tục lệ, hành ${u.top} gắn với ${mau}, ${huong}, ${mua}. Đây là gợi ý nhỏ cho không khí chung, không phải điều kiện để thành việc.`, [], [hr(u.top)])], giu: (u.avoid.length ? u.avoid : HANH.filter((h) => u.val[h] <= 0.1).sort((x, y) => a.E[y] - a.E[x]).slice(0, 1)).slice(0, 2).map((h) => say(`Khi ${h} dày thêm, dễ sinh ra chuyện ${low(BT.hanh_giu[h][0])}. Nên để ý những lúc này.`, [`${h} chiếm ${a.E[h].toFixed(0)}% và không phải phần lá số cần thêm`], [hr(h)])), nguoi: say(`Theo quan hệ địa chi, bạn dễ bắt nhịp với người tuổi ${join(hop)}. Với tuổi ${join(xung)}, hai bên thường khác nhịp, nói rõ từ đầu thì vẫn cộng tác tốt.`, [`Xét chi năm ${CHI[a.P.year.chi]} và chi ngày ${CHI[a.P.day.chi]}`], ['quanhe.tam_hop', 'quanhe.luc_hop', 'quanhe.luc_xung']) };
}
void D07; void leanOf;
