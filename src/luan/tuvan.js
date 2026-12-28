// Lời tư vấn. Xếp lá số vào từng dạng rồi suy ra: sức đến từ đâu, tắc ở đâu, trong đời sống trông thế nào, nên dùng ra sao.
import { CAN, CHI, HANH, canHanh, chiHanh, mod, pillarName, canRef, chiRef, D01 } from '../core/util.js';
import { tenGod, yearMonthPillars } from '../core/bazi.js';
import { pillarEffect, godLine, goodWord, baziLinks, baziPortrait, GROUP, GREF, hr } from './batu.js';
import { rankPalaces, starNote, readPalace, whyPalace, mainsOf, nameOf, cungRef, thaiTueGroupOf, auxPairsOf } from './tuvi.js';
import { slug } from '../core/util.js';
import { starRef } from '../core/tuvi.js';
import { TV, LIEN_CUNG, MUA, muaOf, SAO_MENH, VAN_CUNG, SAO, CUNG_NGAN, CUNG_VAN, NOI, BT, BO_PHU, vary, once, say, join, low, cap } from './content.js';

export const STAR_KIND = { 'Thất Sát': 'hanh', 'Phá Quân': 'hanh', 'Tham Lang': 'hanh', 'Vũ Khúc': 'hanh', 'Liêm Trinh': 'hanh', 'Tử Vi': 'vung', 'Thiên Phủ': 'vung', 'Thiên Tướng': 'vung', 'Thiên Lương': 'vung', 'Thái Dương': 'vung', 'Thiên Cơ': 'nghi', 'Thái Âm': 'nghi', 'Cự Môn': 'nghi', 'Thiên Đồng': 'nghi' };
const KIND_VI = { hanh: 'thích hành động', vung: 'cần sự vững vàng', nghi: 'thiên về suy nghĩ' }, FORM_VI = { thuan: 'thuận', song: 'vừa được vừa hao', lang: 'lặng', nang: 'cần tự gỡ' };
const SAT = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp'], CAT = ['Tả Phụ', 'Hữu Bật', 'Thiên Khôi', 'Thiên Việt', 'Văn Xương', 'Văn Khúc', 'Lộc Tồn'];
const bright = (s) => ['Miếu', 'Vượng', 'Đắc'].includes(s.bright), dark = (s) => ['Hãm', 'Bất đắc'].includes(s.bright), cls = (n) => (n <= 1 ? 0 : n === 2 ? 1 : 2), fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
/** Mốc giữa của phần nâng và phần làm nặng trong một cung, lấy từ 4.000 lá số ngẫu nhiên (tools/hieu-chinh-tu-van.js). */
const MID = { pos: 1.8, neg: 0.7, self: 1.19, out: 0.58 };
export function parts(t, b) { const F = t.S[b].F.filter((x) => !/^sao\.(tuan|triet)$/.test(x.ref)), pos = F.reduce((s, x) => s + Math.max(0, x.d), 0), neg = -F.reduce((s, x) => s + Math.min(0, x.d), 0); return { pos, neg, self: t.S[b].v, out: t.T[b] - 0.5 * t.S[b].v }; }

/** Bốn dạng của một cung và nguồn sức của nó. */
export function formOf(t, b, level) {
  const x = parts(t, b), P = x.pos >= MID.pos, N = x.neg >= MID.neg; let f = P && N ? 'song' : P ? 'thuan' : N ? 'nang' : 'lang';
  if (f === 'nang' && level >= 3) f = 'song'; if (f === 'thuan' && level <= 1) f = 'lang'; if (f === 'lang' && level === 0) f = 'nang'; if (f === 'lang' && level === 4) f = 'thuan';
  const s = x.self >= MID.self, o = x.out >= MID.out; return { form: f, source: s && o ? 'dong_long' : s ? 'tu_than' : o ? 'nho_ngoai' : 'don_doc', ...x };
}
const sentence = (t) => (!t || /[.?!]$/.test(t) ? t : t + '.');

/** Đoạn riêng của phái Việt ở cung Mệnh: nhóm vòng Thái Tuế (kèm Tứ Linh) và các bộ trung tinh. */
function phaiVietParas(c) {
  const g = thaiTueGroupOf(c), pairs = auxPairsOf(c), out = [], refs = ['tv.phai', 'cung.menh'], giap = (x) => x.mode === 'giap';
  if (g) out.push(say(`Theo cách đọc của phái Việt, Mệnh của bạn thuộc nhóm ${g.label} trên vòng Thái Tuế. Đây là nền khí chất chung, cứ bốn lá số thì chừng một lá cùng nhóm, nên không phải nét hiếm. ${BO_PHU[g.id][0]}.${g.tuLinh ? ` ${BO_PHU.tu_linh[0]}.` : ''}`, [`${g.starAtMenh} đóng ở cung Mệnh`], ['tv.vong_thai_tue', ...refs, ...(g.tuLinh ? ['Long Trì', 'Phượng Các', 'Hoa Cái'].map(starRef) : [])]));
  if (pairs.length) out.push(say(pairs.map((x) => `Bộ ${x.label} ${giap(x) ? 'đứng hai bên, giáp cung Mệnh' : 'cùng đóng ở cung Mệnh'}: ${BO_PHU[x.id][0]}.`).join(' '), pairs.map((x) => `${join(x.stars)} ${giap(x) ? 'giáp Mệnh' : 'đồng cung Mệnh'}`), [...refs, ...pairs.flatMap((x) => x.stars.map(starRef))]));
  return out;
}

/** Bài tư vấn cho một cung: nhận định, sao nói gì, suy ra từ đâu, nên dùng ra sao, câu hỏi tự soi. */
function palaceEssay(t, id, forms, V, kid) {
  const p = t.P[id], b = p.b, F = forms[id], C = TV.cung[id], G = TV.chung, { list, from } = mainsOf(t, b), old = readPalace(t, id).paras, kinds = [...new Set(list.map((s) => STAR_KIND[s.name]))], lead = list[0], n = nameOf(p), sat = p.stars.filter((s) => SAT.includes(s.name)), cat = p.stars.filter((s) => CAT.includes(s.name) && !dark(s)), pick = (k, sub, o = {}) => { const x = V(G[k][sub], id + k); return x && fill(x, { cung: n, ...o }); }, refs = [cungRef(p), ...list.map((s) => s.ref)], why = whyPalace(t, b);
  const open = pick('mo_bai', F.level >= 3 ? 'manh' : F.level <= 1 ? 'yeu' : 'giua'), out = [];
  if (!kid) out.push(say(`${open ? open + '.' : ''} ${sentence(C[F.form][0])}`, [`Dạng ${FORM_VI[F.form]}: phần nâng ${F.pos.toFixed(1)}, phần làm nặng ${F.neg.toFixed(1)}`, ...why], refs));
  const merge = (l) => { const x = l.filter(Boolean); return x.length ? [say(x.map((q) => q.text).join(' '), x.flatMap((q) => q.why), x.flatMap((q) => q.refs))] : []; };
  out.push(...merge([old[0], old[1]]));
  // Chuỗi suy luận
  const r = [pick('nguon', F.source)], main = `${lead.name}`; if (!from) { if (bright(lead) && sat.length) r.push(pick('sang_toi', 'sang_sat', { sao: main })); else if (dark(lead) && sat.length) r.push(pick('sang_toi', 'toi_sat', { sao: main })); else if (dark(lead) && cat.length) r.push(pick('sang_toi', 'toi_cat', { sao: main })); else if (bright(lead) && cat.length) r.push(pick('sang_toi', 'sang_cat', { sao: main })); } else r.push(pick('khong', 'vo_sang', { doi: nameOf(from) }));
  if (list.length === 2) r.push(kinds.length === 2 ? pick('hai_giong', 'khac', { a: `${list[0].name} ${KIND_VI[STAR_KIND[list[0].name]]}`, b: `${list[1].name} ${KIND_VI[STAR_KIND[list[1].name]]}` }) : pick('hai_giong', 'cung'));
  if (p.tuan || p.triet) r.push(pick('khong', 'tuan_triet')); if (!kid) r.push(C[STAR_KIND[lead.name]][0]); if (t.c.than === b && id !== 'menh') r.push(pick('hoa', 'than'));
  out.push(say(r.filter(Boolean).map(sentence).join(' '), [...why, ...sat.map((s) => `${s.name} đóng ở đây`), ...cat.map((s) => `${s.name} đi cùng`)], [...refs, 'tv.tam_phuong', ...sat.map((s) => s.ref), ...cat.map((s) => s.ref), from && 'tv.vo_chinh_dieu', p.tuan && 'sao.tuan', p.triet && 'sao.triet']));
  out.push(...merge(old.slice(2).filter((x) => /^(hoa|sao)\./.test(x.refs[0] || '') && !/^sao\.(tuan|triet)/.test(x.refs[0])))); // Tứ Hóa và sao đi cùng
  if (id === 'menh') for (const [i, s] of list.entries()) { const m = SAO_MENH[s.name], two = list.length > 1, muon = !from || i ? '' : `Mệnh mượn ${join(list.map((x) => x.name))} từ cung đối diện, nên ${two ? 'những ' : ''}nét này thường hiện rõ khi bạn ra ngoài. `; out.push(say(`${muon}${two ? `Phần ${s.name} trong bạn: ` : ''}${sentence(two ? low(m[0]) : m[0])} ${kid ? '' : m.slice(1).map(sentence).join(' ')}`, [`${s.name} ${from ? 'ở cung đối diện' : 'thủ Mệnh'}${s.bright ? `, độ sáng ${s.bright}` : ''}`], [s.ref, cungRef(p)])); }
  if (id === 'menh' && !kid) out.push(...phaiVietParas(t.c));
  if (kid) { out.push(say(`${CUNG_VAN[id][3]}.`, [], [cungRef(p)])); return { id, name: n, form: null, paras: out, hoi: null }; }
  // Nối với cung trong tam phương tứ chính: chỗ khỏe đỡ chỗ yếu
  const near = [4, 8, 6].map((d) => t.c.byB[(b + d) % 12]), best = [...near].sort((x, y) => t.S[y.b].v - t.S[x.b].v)[0], worst = [...near].sort((x, y) => t.S[x.b].v - t.S[y.b].v)[0], L = (q) => forms[q.id].level;
  const link = F.level <= 1 && L(best) >= 2 ? `Chỗ đỡ được cho phần này là cung ${nameOf(best)}, vì nó cho bạn ${TV.cung[best.id].cho[0]}` : F.level >= 3 && L(worst) <= 1 ? `Phần này đang đủ sức để đỡ cho cung ${nameOf(worst)}, nơi bạn cần ${TV.cung[worst.id].can[0]}` : `Phần này cho bạn ${C.cho[0]}, đổi lại nó cần ${C.can[0]}`;
  out.push(say(`${sentence(C[F.form][1])} ${link}.`, [`So lực với ${join(near.map(nameOf))}`], [cungRef(p), cungRef(F.level >= 3 ? worst : best)]));
  return { id, name: n, form: FORM_VI[F.form], level: F.level, paras: out, hoi: C.hoi[0] };
}
/** Bài đọc riêng cho lá số Tử Vi. levels: mức nghiêng của từng cung. */
export function tuviEssay(t, levels, seed, kid) {
  const V = once(seed), forms = Object.fromEntries(t.c.palaces.map((p) => [p.id, { ...formOf(t, p.b, levels[p.id]), level: levels[p.id] }])), RK = rankPalaces(t), rank = RK.by, cnt = {}; for (const f of Object.values(forms)) cnt[f.form] = (cnt[f.form] || 0) + 1;
  const top = Object.entries(cnt).sort((x, y) => y[1] - x[1])[0], shape = top[1] >= 5 ? top[0] : 'hop', hi = RK.hi.slice(0, 2), lo = RK.lo, extra = starNote(t, 2), nm = (l) => join(l.map(nameOf)), Lc = t.c.byB[t.locB], Ky = t.c.byB[t.kyB];
  const all = [say(TV.chung.la_so[shape][0] + '.', [Object.entries(cnt).map(([k, n]) => `${n} cung ${FORM_VI[k]}`).join(', ')], ['tv.tam_phuong']),
    ...(kid ? [say('Người này còn nhỏ, nên bài chỉ nói về tính nết, việc học và gia đình. Phần nghề nghiệp, tiền bạc và đôi lứa để dành khi trưởng thành hãy đọc.')] : [say(`Trong mười hai cung của chính bạn, hai chỗ khỏe hơn cả là ${nm(hi)}. ${nameOf(hi[0])} cho bạn ${TV.cung[hi[0].id].cho[0]}. ${nameOf(hi[1])} cho bạn ${TV.cung[hi[1].id].cho[0]}. Hai chỗ mỏng hơn là ${nm(lo)}: ở ${nameOf(lo[0])}, điều bạn cần là ${TV.cung[lo[0].id].can[0]}; ở ${nameOf(lo[1])} là ${TV.cung[lo[1].id].can[0]}. Nếu chỉ nhớ một điều, tôi mong bạn nhớ điều này: khi lo chuyện ${CUNG_NGAN[lo[0].id]}, hãy bắt đầu từ chỗ bạn đang có nhiều nhất, là ${TV.cung[hi[0].id].cho[0]}.${hi.some((p) => p.id === 'tat_ach') ? ' Tật Ách khỏe nghĩa là nền sức và khả năng gỡ rối tốt, không phải nhiều bệnh.' : ''}`, rank.map((p) => nameOf(p)).join(', '), [...hi, ...lo].map(cungRef)),
    ...(extra ? [extra] : []),
    ...(Lc.b === Ky.b ? [] : [say(fill(V(TV.chung.hoa.loc_ky, 'lk'), { a: nameOf(Lc), b: nameOf(Ky) }) + '.', [`Hóa Lộc ở ${nameOf(Lc)}, Hóa Kỵ ở ${nameOf(Ky)}`], ['hoa.loc', 'hoa.ky', cungRef(Lc), cungRef(Ky)])])])];
  const up = (id) => { const F = forms[id]; if (hi.some((p) => p.id === id)) return true; if (lo.some((p) => p.id === id)) return false; return F.level >= 3 || (F.level === 2 && t.T[t.P[id].b] >= rank.reduce((s, p) => s + t.T[p.b], 0) / 12); };
  const axes = kid ? [] : [['menh', 'thien_di'], ['phu_the', 'quan_loc'], ['tai_bach', 'phuc_duc'], ['dien_trach', 'tu_tuc'], ['phu_mau', 'tat_ach'], ['huynh_de', 'no_boc']].map(([x, y]) => ({ title: `${nameOf(t.P[x])} và ${nameOf(t.P[y])}`, ...say(TV.chung.truc[`${x}_${y}.${up(x) ? 'm' : 'y'}${up(y) ? 'm' : 'y'}`][0] + '.', [`${nameOf(t.P[x])} ${up(x) ? 'khỏe' : 'mỏng'} hơn, ${nameOf(t.P[y])} ${up(y) ? 'khỏe' : 'mỏng'} hơn, so với mặt bằng của chính bạn`], [cungRef(t.P[x]), cungRef(t.P[y]), 'tv.tam_phuong']) }));
  return { all, axes, forms, hi, lo, palaces: t.c.palaces.map((p) => palaceEssay(t, p.id, forms, V, kid)) };
}

// ---------- Bát Tự ----------
const RING = ['an', 'ty', 'thuc', 'tai', 'quan'], TRU_VI = { year: 'năm', month: 'tháng', day: 'ngày', hour: 'giờ' }, NHOM_VI = { an: 'Ấn', ty: 'Tỷ Kiếp', thuc: 'Thực Thương', tai: 'Tài', quan: 'Quan Sát' };
export const strengthLevel = (a) => [22, 38, 48, 65].filter((x) => a.support >= x).length;
/** Dòng chảy năm nhóm: tìm chỗ tắc nhất và chỗ thông nhất. */
export function flowOf(a) {
  const s = a.share, L = RING.map((g, i) => { const n = RING[(i + 1) % 5], x = s[g], y = s[n]; return { g, n, x, y, k: x >= 24 && y <= 11 ? 'nghen' : x <= 11 && y >= 24 ? 'hut' : x >= 14 && y >= 14 ? 'thong' : null }; });
  return { stuck: L.filter((x) => ['nghen', 'hut'].includes(x.k)).sort((p, q) => Math.abs(q.x - q.y) - Math.abs(p.x - p.y))[0] || null, open: L.filter((x) => x.k === 'thong').sort((p, q) => Math.min(q.x, q.y) - Math.min(p.x, p.y))[0] || null };
}
const rel = (can, chi) => ['dong', 'sinh_xuong', 'khac_xuong', 'khac_len', 'sinh_len'][mod(HANH.indexOf(chiHanh(chi)) - HANH.indexOf(canHanh(can)), 5)];
const MUA_VI = { x: 'mùa xuân', h: 'mùa hạ', t: 'mùa thu', d: 'mùa đông' };
/** Nhật Chủ đặt vào mùa sinh, và câu Trích Thiên Tủy về can đó. */
// Cố ý không gắn luan.mua.* và luan.chandung.* vào refs: panel (i) sẽ lặp nguyên văn, chip liên quan ở openNotes (khi < 3 refs) sẽ mất chỗ, và trẻ em có thể thấy nội dung người lớn.
export const seasonPara = (a) => { const m = muaOf(a.P.month.chi); return say(`${CAN[a.dm]} sinh ${MUA_VI[m]}. ${sentence(MUA.mua[`${slug(CAN[a.dm])}.${m}`][0])}`, [`Can ngày ${CAN[a.dm]}, tháng ${CHI[a.P.month.chi]} thuộc ${MUA_VI[m]}`], [canRef(a.dm), 'tru.month', 'goc.dieu_hau']); };
export const versePara = (a) => { const [han, y] = MUA.tho[slug(CAN[a.dm])]; return say(`Sách Trích Thiên Tủy viết về can ${CAN[a.dm]}: “${han}。” Ý là: ${low(sentence(y))}`, ['Nguyên văn cổ, thuộc phạm vi công cộng. Bản dịch ý do app viết'], [canRef(a.dm), 'book.trich_thien_tuy']); };
export function baziEssay(a, bz, seed, kid, ageAt, leanOf) {
  const B = TV.bt, V = once(seed), out = {}, FIT = (v) => (v > 0.35 ? 'thuộc hành đang cần, nên đây là chỗ dựa được' : v > 0.1 ? 'có phần giúp, nên chuyện ở trụ này thường nhẹ hơn' : v < -0.35 ? 'thuộc hành đã nhiều, nên chuyện ở trụ này dễ chiếm hết tâm sức' : v < -0.1 ? 'hơi ngược với điều lá số cần, nên chuyện ở trụ này tốn sức hơn' : 'không thêm cũng không bớt, nên phần này tùy cách bạn sống'), hid = (c) => D01.earthly_branches[c].hidden_stems, u = a.use;
  out.bt_tru = a.names.map((n) => {
    const p = a.P[n], paras = [], main = tenGod(a.dm, hid(p.chi)[0].stem_index), mg = a.groupOf(canHanh(hid(p.chi)[0].stem_index)), r = rel(p.can, p.chi), rest = [...new Set(hid(p.chi).slice(1).map((h) => tenGod(a.dm, h.stem_index).name_vi))];
    if (n === 'day') paras.push(say(`Đây là trụ của chính bạn. ${sentence(BT.nhat_chu[Object.keys(BT.nhat_chu)[a.dm]][0])} ${sentence(B.chi_ngay[mg][0])}`, [`Can ngày ${CAN[p.can]}, chi ngày ${CHI[p.chi]} mang ${main.name_vi}`], ['bt.nhat_chu', canRef(p.can), chiRef(p.chi), 'than.' + main.id]), seasonPara(a, kid), versePara(a));
    else { const g = tenGod(a.dm, p.can); paras.push(say(`Trụ này nói về ${BT.tru[n][0]}. ${kid && n !== 'year' ? `Can mang ${g.name_vi}, ở tuổi nhỏ thường đọc thành ${NOI.nhom_tre[a.groupOf(canHanh(p.can))][0]}.` : sentence(B.can_tru[`${g.id}.${n[0]}`][0])}`, [`Can ${CAN[p.can]} so với Nhật Chủ ${CAN[a.dm]} là ${g.name_vi}`], ['tru.' + n, 'than.' + g.id, canRef(p.can)])); }
    paras.push(say(`${sentence(V(B.trong_tru[r], n) || '')} Chi ${CHI[p.chi]} mang ${main.name_vi}${rest.length ? `, bên trong còn giấu ${join(rest)}` : ', khá thuần'}. Với riêng lá số này, chi ấy ${FIT(pillarEffect(a, p).branchGood)}.`, [`${CAN[p.can]} ${canHanh(p.can)}, ${CHI[p.chi]} ${chiHanh(p.chi)}`], ['tru.' + n, chiRef(p.chi), 'than.' + main.id, hr(chiHanh(p.chi))]));
    return { title: `Trụ ${TRU_VI[n]}, ${pillarName(p)}`, paras };
  });
  const fl = flowOf(a), pct = (g) => `${NHOM_VI[g]} ${a.share[g].toFixed(0)}%`, flow = [];
  if (fl.stuck) flow.push(say(`Năm hành nuôi nhau thành vòng, nên tôi nhìn xem sức chảy tới đâu thì dừng. Ở bạn, chỗ lệch nhất nằm giữa ${NHOM_VI[fl.stuck.g]} và ${NHOM_VI[fl.stuck.n]}. ${sentence(B.dong_chay[`${fl.stuck.g}.${fl.stuck.k}`][0])}`, [`${pct(fl.stuck.g)}, ${pct(fl.stuck.n)}`], [...GREF[fl.stuck.g], ...GREF[fl.stuck.n], hr(a.el[fl.stuck.g]), hr(a.el[fl.stuck.n])]));
  if (fl.open) flow.push(say(`${fl.stuck ? 'Bù lại, có một đoạn chảy tốt' : 'Đoạn chảy tốt nhất'}: từ ${NHOM_VI[fl.open.g]} sang ${NHOM_VI[fl.open.n]}. ${sentence(B.dong_chay[fl.open.g + '.thong'][0])}`, [`${pct(fl.open.g)}, ${pct(fl.open.n)}`], [...GREF[fl.open.g], ...GREF[fl.open.n]])); if (!flow.length) flow.push(say(B.deu[0][0] + '.', [RING.map(pct).join(', ')], ['bt.dung_than']));
  out.bt_hanh = [{ title: 'Dòng chảy trong lá số', paras: [baziPortrait(a, bz)[1], ...flow] }];
  const lvl = strengthLevel(a), g1 = Object.entries(a.gods).sort((x, y) => y[1] - x[1])[0][0], need = a.groupOf(u.top), nb = say(`Thần đậm nhất là ${tenGodName(g1)}. ${sentence(B.noi_bat[g1][0])}`, [`${tenGodName(g1)} chiếm ${a.gods[g1].toFixed(0)}% lá số`], ['than.' + g1]), sc = say(`${sentence(B.suc[lvl][0])} ${sentence(B.suc[lvl][1])}`, [`Trợ lực gồm Tỷ Kiếp và Ấn là ${a.support.toFixed(0)}%`], ['bt.nhat_chu', 'goc.phu_uc']), much = RING.filter((g) => g !== need && a.share[g] >= 24 && u.val[a.el[g]] < 0).sort((x, y) => a.share[y] - a.share[x])[0], bo = say(`${sentence(B.boi[need][0])}${much ? ` Ngược lại, ${NHOM_VI[much]} đã dày, nên những việc thuộc nhóm này thêm vào chỉ làm bạn mệt hơn.` : ''}`, [`Hướng Dụng Thần nghiêng về ${u.top}, độ chắc ${u.conf}`], ['bt.dung_than', hr(u.top), ...GREF[need]]);
  out.bt_goc = [{ title: 'Sức của bạn và cách bồi', paras: kid ? [sc] : [nb, sc, bo, ...(u.special ? [] : [dieuHauPara(a)])] }];
  const links = baziLinks(a, kid); out.bt_quanhe = links.length ? links.map((x) => ({ title: x.title, paras: [say(x.text, x.why, x.refs)] })) : [{ title: 'Các trụ khá độc lập', paras: [say('Các chi trong lá số không hợp, không xung nhau rõ. Các mảng đời của bạn vì vậy ít kéo nhau: chuyện nhà không mấy khi ảnh hưởng việc làm, và ngược lại.', [], ['tru.day'])] }];
  const sao = {}; for (const i of (bz.sections.find((s) => s.id === 'bt_thansat')?.items || [])) { const m = /có ở (.*)$/.exec(i.value), id = i.refs[0].split('.')[1]; if (m) (sao[id] ||= { name: i.label.replace(/ \(.*/, ''), at: new Set() }).at.add(...[m[1]]); }
  const TR = { 'trụ năm': 'gốc gác', 'trụ tháng': 'công việc và người trên', 'trụ ngày': 'bản thân và đời sống riêng', 'trụ giờ': 'dự định về sau' }, groups = {};
  for (const [id, x] of Object.entries(sao)) { if (kid && ['hong_loan', 'thien_hy', 'kim_du', 'co_than', 'qua_tu', 'dao_hoa'].includes(id)) continue; const at = [...new Set([...x.at].flatMap((q) => q.split(', ')))].sort((p, q) => Object.keys(TR).indexOf(p) - Object.keys(TR).indexOf(q)); (groups[at[0]] ||= []).push(say(`${x.name}${at.length > 1 ? `, có cả ở ${join(at.slice(1))}` : ''}: ${B.than_sat[id][0]}.`, ['Nhãn phụ, chỉ để tô đậm thêm'], ['thansat.' + id])); }
  const gs = Object.keys(TR).filter((q) => groups[q]).map((q) => ({ title: `${cap(q)}: ${TR[q]}`, paras: groups[q] }));
  out.bt_thansat = gs.length ? gs : [{ title: 'Các nhãn có mặt trong lá số', paras: [say('Lá số không mang nhãn nào trong nhóm chính. Điều này không xấu, chỉ là phần luận nên dựa vào các trụ nhiều hơn.', [], ['thansat.thien_at'])] }];
  if (bz.luck) out.bt_daivan = bz.luck.list.filter((l) => +l.to.slice(0, 4) <= bz.luck.list[0].from.slice(0, 4) * 1 + 90).map((l, i, all) => { const e = pillarEffect(a, l.p), n = leanOf('bzLuck', e.v), age = Math.round(ageAt(+l.from.slice(0, 4)) + 5), prev = i ? leanOf('bzLuck', pillarEffect(a, all[i - 1].p).v) : null; return { title: `${l.from.slice(0, 4)} đến ${l.to.slice(0, 4)}, ${l.pillar}`, level: n, paras: [say(age < 18 ? `Quãng tuổi nhỏ, thường đọc thành ${NOI.nhom_tre[a.groupOf(canHanh(l.p.can))][0]}. Hợp với ${NOI.nhom_tre[a.groupOf(canHanh(l.p.can))][1]}.` : `${cap(godLine(e.stem, e.stemGood).text)}. ${sentence(decadeWord(age, n))} ${prev == null || prev === n ? '' : sentence(V(TV.bt.chuyen[n > prev ? 'len' : 'xuong'], 'bl' + i) || '')}`, [`Can ${goodWord(e.stemGood)}, chi ${goodWord(e.branchGood)}`], ['bt.dai_van', 'than.' + e.stem.id, canRef(l.p.can), chiRef(l.p.chi)])] }; });
  return { sections: out, nb, sc, bo, flow, lvl };
}
/** Một câu về tối đa hai can Điều Hầu đứng đầu; các can còn lại và trụ chứa nằm ở why. */
function dieuHauPara(a) {
  const D = TV.bt.dieu_hau, TEN = { year: 'năm', month: 'tháng', day: 'ngày', hour: 'giờ' }, CAP = { ban_khi: 'khí chính', trung_du: 'khí phụ' };
  const key = (x) => (x.muc === 'vang' && x.can === CAN[a.dm] ? 'nhat_chu' : x.hopDm ? (x.muc === 'lo_sach' ? 'gan' : 'gan_vuong') : x.muc), line = (x) => D[key(x)][0].replace('{can}', x.can);
  const where = (x) => {
    const done = a.binds.find((b) => b.done && (x.lo.includes(b.a) || x.lo.includes(b.b)));
    const lo = x.lo.length ? [`lộ ở ${join(x.lo.map((n) => 'trụ ' + TEN[n]))}`, x.hopDm && 'hợp với Nhật Chủ nên gắn với bạn', x.hop && 'có chỗ hợp với can khác', done && `hợp hóa sang ${done.hoa}`, x.khac && 'có chỗ bị can liền kề khắc'] : [];
    const tang = x.tang.map((t) => `ẩn ở chi trụ ${TEN[t.tru]} (${CAP[t.cap]})`);
    return `${x.can}: ${[...lo, ...tang].filter(Boolean).join(', ') || D.khong[0]}`;
  };
  const head = a.dieuHau.slice(0, 2);
  return say(`Về can Điều Hầu của tháng sinh${a.names.length === 3 ? ', trong ba trụ đã biết' : ''}: ${head.map(line).join('; ')}.`, a.dieuHau.map(where), ['goc.dieu_hau', ...head.map((x) => canRef(CAN.indexOf(x.can)))]);
}
const tenGodName = (id) => ({ ty_kien: 'Tỷ Kiên', kiep_tai: 'Kiếp Tài', thuc_than: 'Thực Thần', thuong_quan: 'Thương Quan', chinh_tai: 'Chính Tài', thien_tai: 'Thiên Tài', chinh_quan: 'Chính Quan', that_sat: 'Thất Sát', chinh_an: 'Chính Ấn', thien_an: 'Thiên Ấn' })[id];
export const decadeWord = (age, level) => TV.bt.doan_doi[`${age < 30 ? 1 : age < 45 ? 2 : age < 60 ? 3 : 4}.${cls(level)}`][0];

// ---------- Lĩnh vực, vận, năm ----------
/** Mỗi lĩnh vực nhìn ở nhiều cung. Cách đối chiếu ủng hộ và nói ngược học từ tu-vi-dau-so-research (MIT). */
const LIEN = { career: ['quan_loc', 'menh', 'tai_bach', 'thien_di'], finance: ['tai_bach', 'quan_loc', 'dien_trach'], love: ['phu_the', 'menh', 'phuc_duc'], family: ['phu_mau', 'phuc_duc', 'dien_trach'], friends: ['no_boc', 'huynh_de', 'quan_loc'], travel: ['thien_di', 'menh', 'dien_trach'], health: ['tat_ach', 'menh', 'phuc_duc'] };
export function crossEssay(d, t, levels) {
  const ids = LIEN[d.id], L = ids.map((i) => levels[i]), min = Math.min(...L), max = Math.max(...L), avg = (l) => l.reduce((x, y) => x + y, 0) / l.length, all = avg(L), side = avg(L.slice(1)), lean = d.lean.level, P = (l) => l.map((i) => nameOf(t.P[i])), main = nameOf(t.P[ids[0]]), T = (k) => sentence(LIEN_CUNG[`${d.id}.${k}`][0]);
  const text = L[0] <= 1 && side >= 2.6 ? `Cung chính là ${main} còn mỏng, nhưng các cung quanh nó khỏe. Phần này thường được đỡ từ bên ngoài, nên nhờ đúng người sẽ nhanh hơn cố một mình.`
    : L[0] >= 3 && side <= 1.4 ? `Cung chính là ${main} khỏe mà các cung quanh nó mỏng. Bạn có sức nhưng thiếu chỗ đỡ, nên đừng ôm hết vào mình.`
      : min >= 2 && all >= 2.6 ? (lean >= 3 ? T('t') : `Nhìn riêng thì phần này ở mức vừa, nhưng các cung liên quan khỏe hơn nó. Như vậy là còn chỗ để lên, chưa phải đã tới trần.`)
        : max <= 2 && all <= 1.4 ? (lean <= 1 ? T('n') : L[0] >= 2 ? 'Phần này đang ổn nhờ chính nó, còn các cung liên quan khá mỏng. Nên giữ cho chắc điều đang có trước khi mở thêm.' : 'Các cung liên quan đều mỏng, nên phần dễ thở ở đây đến từ sức bên trong của bạn nhiều hơn từ hoàn cảnh.')
          : max - min >= 2 ? T('p') : `Các cung ${join(P(ids))} chênh nhau không nhiều, chưa cung nào kéo hẳn cả nhóm lên hay xuống.`;
  // Lộc, Kỵ đã tính trong lực của cung, nên chỉ nêu riêng khi cung đó chưa được kể ra cùng phía
  const loc = t.c.byB[t.locB].id, ky = t.c.byB[t.kyB].id, hi = ids.filter((i) => levels[i] >= 3), lo = ids.filter((i) => levels[i] <= 1), b = d.parts.bazi?.level, addLoc = ids.includes(loc) && !hi.includes(loc), addKy = ids.includes(ky) && !lo.includes(ky), C = (l) => (l.length ? [`cung ${join(P(l))}`] : []);
  const up = [...C(hi), ...(addLoc ? [`Hóa Lộc ở ${nameOf(t.P[loc])}`] : []), ...(b >= 3 ? ['Bát Tự'] : [])], dn = [...C(lo), ...(addKy ? [`Hóa Kỵ ở ${nameOf(t.P[ky])}`] : []), ...(b <= 1 ? ['Bát Tự'] : [])], nu = hi.length + addLoc + (b >= 3), nd = lo.length + addKy + (b <= 1), n = nu + nd, big = Math.max(nu, nd);
  const conf = n < 2 ? 'thấp, vì ít dấu hiệu rõ' : big / n >= 0.75 && big >= 3 ? 'khá, vì các dấu hiệu cùng hướng' : big / n >= 0.6 ? 'vừa' : 'thấp, vì hai phía gần ngang nhau';
  return say(`${text} ${up.length ? `Phía nâng đỡ có ${up.join(', thêm ')}. ` : ''}${dn.length ? `Phía cần để ý có ${dn.join(', thêm ')}. ` : ''}Độ chắc: ${conf}.`, [`Đối chiếu ${join(P(ids))}`, `${nu} dấu hiệu nâng đỡ, ${nd} dấu hiệu cần để ý. Độ chắc cao khi có từ ba dấu hiệu trở lên và phần lớn cùng một phía`], [...ids.map((i) => 'cung.' + i), 'tv.tam_phuong', ...(ids.includes(loc) ? ['hoa.loc'] : []), ...(ids.includes(ky) ? ['hoa.ky'] : [])]);
}
/** Đại hạn đi qua một cung. Sau 65 tuổi chỉ giữ các cung còn hợp để nói. */
export const vanCung = (id, level, age) => (age >= 65 && !['menh', 'phuc_duc', 'dien_trach', 'tat_ach', 'phu_the'].includes(id) ? null : sentence(VAN_CUNG[id][cls(level)]));
export function domainEssay(d, a, top, V) {
  const T = TV.lv[d.id], b = d.parts.bazi?.level, t = d.parts.tuvi?.level, k = b != null && t != null ? `b${cls(b)}t${cls(t)}` : null, lvl = cls(d.lean.level);
  return { sau: [...(k ? [say(sentence(T[k][0]), [`Sức bên trong theo Bát Tự: ${low(d.parts.bazi.text)}. Hoàn cảnh theo Tử Vi: ${low(d.parts.tuvi.text)}`], d.paras[0].refs)] : []), say(sentence(T['n_' + top][0]), [`Nhóm dày nhất trong lá số là ${NHOM_VI[top]}, ${a.share[top].toFixed(0)}%`], GREF[top])], buoc: T['s' + lvl] };
}
/** Các tháng nhẹ và các tháng nên chậm trong một năm, xếp theo chính người đó. */
export function monthsOf(a, y) {
  const M = Array.from({ length: 12 }, (_, i) => { const d = new Date(Date.UTC(y, 1 + i, 20)); return { m: d.getUTCMonth() + 1, y: d.getUTCFullYear(), v: pillarEffect(a, yearMonthPillars(d.getTime()).month, true).v, i }; }), s = [...M].sort((p, q) => q.v - p.v), f = (l) => join(l.sort((p, q) => p.i - q.i).map((x) => `${x.m}${x.y > y ? `/${x.y}` : ''}`));
  return { up: f(s.slice(0, 3)), down: f(s.slice(-3)) };
}
export { cls, FORM_VI, NHOM_VI, sentence, SAO };
void GROUP;
