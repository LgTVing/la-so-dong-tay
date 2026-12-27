// Luận Tử Vi: đánh giá từng cung theo tam phương tứ chính, đọc 12 cung, mạch nối giữa các cung, đại hạn, từng năm.
import { CAN, m12, slug } from '../core/util.js';
import { CUNG, starRef, sihuaOf, yearOverlay, HOA, luuNienDaiHan } from '../core/tuvi.js';
import { CACH, SAO, BO, HOA_CUNG, PHU, CUNG_NGAN, D08B, say, join, low, cap } from './content.js';

const K = D08B.tuvi_deep_logic, PW = K.palace_evaluation_weights, BR = Object.fromEntries(Object.entries({ Miếu: 'M', Vượng: 'V', Đắc: 'D', Bình: 'B', Lợi: 'B', 'Bất đắc': 'H', Hãm: 'H' }).map(([a, b]) => [a, K.brightness_multipliers[b].multiplier]));
const VOID = K.tuan_and_triet_voids.effect_rules.bright_star_hit_by_void_multiplier, SAT = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp'], CAT = ['Tả Phụ', 'Hữu Bật', 'Thiên Khôi', 'Thiên Việt', 'Văn Xương', 'Văn Khúc'];
const bright = (s) => ['Miếu', 'Vượng', 'Đắc'].includes(s.bright), dark = (s) => ['Hãm', 'Bất đắc'].includes(s.bright), HK = { 'Hóa Lộc': 'loc', 'Hóa Quyền': 'quyen', 'Hóa Khoa': 'khoa', 'Hóa Kỵ': 'ky' };
export const nameOf = (p) => p.name.replace(' (Giao Hữu)', ''); const cungRef = (p) => 'cung.' + p.id;
const NICE = { menh: 1, phuc_duc: 1, phu_the: 1 };

/** Lực của riêng một cung, chưa tính cung chiếu. Trả về giá trị và các yếu tố tạo ra nó. */
function selfPower(c, b) {
  const p = c.byB[b], F = [], main = p.stars.filter((s) => s.kind === 'chinh'), v0 = p.tuan || p.triet; let pos = 0, neg = 0;
  const add = (d, t, ref) => { if (d > 0) pos += d; else neg += d; F.push({ d, t, ref }); }, star = (s, k = 1, from = '') => add((2 * (BR[s.bright] ?? 0.75) - 1) * k, `${s.name}${s.bright ? ` (${s.bright})` : ''}${from}`, s.ref);
  if (main.length) main.forEach((s) => star(s)); else { const o = c.byB[m12(b + 6)]; o.stars.filter((s) => s.kind === 'chinh').forEach((s) => star(s, PW.empty_palace_borrow_opposite_ratio, `, mượn từ cung ${nameOf(o)}`)); }
  for (const s of p.stars) {
    if (CAT.includes(s.name)) add(dark(s) ? 0.2 : 0.6, s.name + (dark(s) ? ' (Hãm)' : ''), s.ref); else if (s.name === 'Lộc Tồn') add(0.8, s.name, s.ref); else if (s.name === 'Thiên Mã') add(0.3, s.name, s.ref);
    else if (SAT.includes(s.name)) add(bright(s) ? -0.2 : -0.8, s.name + (s.bright ? ` (${s.bright})` : ''), s.ref); else if (['Hồng Loan', 'Thiên Hỷ', 'Đào Hoa'].includes(s.name) && NICE[p.id]) add(0.3, s.name, s.ref); else if (['Cô Thần', 'Quả Tú'].includes(s.name) && ['phu_the', 'phuc_duc'].includes(p.id)) add(-0.3, s.name, s.ref); else if (s.name === 'Thiên Hình') add(-0.2, s.name, s.ref);
    if (s.hoa) { const k = HK[s.hoa], mild = k === 'ky' && [1, 4, 7, 10].includes(b); add({ loc: 1, quyen: 0.7, khoa: 0.7, ky: mild ? -0.5 : -1 }[k], `${s.name} ${s.hoa}`, 'hoa.' + k); }
  }
  let v = pos + neg; if (v0) { v = pos * VOID + neg * 0.5; F.push({ d: v - pos - neg, t: `${[p.tuan && 'Tuần', p.triet && 'Triệt'].filter(Boolean).join(', ')}: sao thuận bớt thuận, sao khó bớt khó`, ref: p.tuan ? 'sao.tuan' : 'sao.triet' }); }
  return { v, F };
}
export function analyzeTuVi(c) {
  const S = {}, T = {}; for (let b = 0; b < 12; b++) S[b] = selfPower(c, b);
  for (let b = 0; b < 12; b++) T[b] = PW.self_palace * S[b].v + PW.opposite_palace_plus_6 * S[m12(b + 6)].v + PW.trine_palace_plus_4 * S[m12(b + 4)].v + PW.trine_palace_plus_8 * S[m12(b + 8)].v + (PW.flanking_palaces_minus1_plus1 * (S[m12(b - 1)].v + S[m12(b + 1)].v)) / 2;
  return { c, S, T, P: Object.fromEntries(c.palaces.map((p) => [p.id, p])), kyB: c.pos[c.sihua.ky], locB: c.pos[c.sihua.loc] };
}
export const whyPalace = (a, b) => { const f = [...a.S[b].F].sort((x, y) => Math.abs(y.d) - Math.abs(x.d)), up = f.filter((x) => x.d > 0.25).slice(0, 5).map((x) => x.t), dn = f.filter((x) => x.d < -0.15).slice(0, 5).map((x) => x.t), o = a.c.byB[m12(b + 6)]; return [up.length ? `Nâng: ${up.join(', ')}` : null, dn.length ? `Làm nặng: ${dn.join(', ')}` : null, `Cung đối ${nameOf(o)} ${a.S[m12(b + 6)].v > 0.6 ? 'chiếu về thuận' : a.S[m12(b + 6)].v < -0.2 ? 'chiếu về nặng' : 'chiếu về vừa phải'}`].filter(Boolean); };

const mainsOf = (a, b) => { const p = a.c.byB[b], m = p.stars.filter((s) => s.kind === 'chinh'); return m.length ? { list: m, from: null } : { list: a.c.byB[m12(b + 6)].stars.filter((s) => s.kind === 'chinh'), from: a.c.byB[m12(b + 6)] }; };
const comboOf = (l) => (l.length === 2 ? BO[l.map((s) => s.name).sort().join('+')] : null);
/** Phụ tinh đi cùng, gộp thành một hai câu. */
function companions(p) {
  const ok = [], no = []; for (const s of p.stars) { const t = PHU[s.name]; if (!t) continue; if (SAT.includes(s.name) || ['Cô Thần', 'Quả Tú', 'Thiên Hình', 'Thiên Riêu'].includes(s.name)) { if (['Cô Thần', 'Quả Tú'].includes(s.name) && !['menh', 'phu_the', 'phuc_duc'].includes(p.id)) continue; if (s.name === 'Thiên Riêu' && !['menh', 'phu_the'].includes(p.id)) continue; (bright(s) ? ok : no).push([s, bright(s) ? t[0] : t[1] || t[0]]); } else if (dark(s) && t[1]) no.push([s, t[1]]); else if (['Đào Hoa', 'Hồng Loan', 'Thiên Hỷ'].includes(s.name) && !NICE[p.id]) continue; else ok.push([s, t[0]]); }
  const f = (l) => join(l.map(([s, t]) => `${s.name} (${t})`)); return { ok, no, text: [ok.length && `Đi cùng có ${f(ok)}`, no.length && `${ok.length ? 'Bên cạnh đó' : 'Đi cùng'} có ${f(no)}, nên cần để ý mặt này`].filter(Boolean).join('. '), refs: [...ok, ...no].map(([s]) => s.ref) };
}
const spark = (s) => (bright(s) ? SAO[s.name].sang : dark(s) ? SAO[s.name].mo : `${s.name} ở mức bình, nên nghiêng về đâu còn tùy sao đi cùng và cách bạn dùng`);

export function readPalace(a, id) {
  const p = a.P[id], b = p.b, { list, from } = mainsOf(a, b), out = [], R = (l) => l.map((s) => s.ref), o = a.c.byB[m12(b + 6)], om = mainsOf(a, o.b).list, combo = comboOf(list), cp = companions(p);
  out.push(say(`${from ? `Cung này không có chính tinh nên mượn ${join(list.map((s) => s.name))} từ cung ${nameOf(from)}, tính chất vì vậy dễ theo môi trường hơn. ` : ''}${list.map((s) => SAO[s.name][id]).join('. ')}.`, [`${from ? 'Vô chính diệu, xét cung đối: ' : 'Chính tinh: '}${list.map((s) => `${s.name}${s.bright ? ` (${s.bright})` : ''}`).join(', ')}`], [cungRef(p), ...R(list), from && 'tv.vo_chinh_dieu', ...list.map((s) => `luan.${slug(s.name)}.${id}`)]));
  out.push(say(`${combo ? combo + '. ' : ''}${list.map(spark).join('. ')}.`, list.map((s) => `${s.name}: ${s.bright || 'không xét độ sáng'}`).join(', '), [...R(list), 'tv.do_sang']));
  for (const s of p.stars.filter((x) => x.hoa)) out.push(say(`${HOA_CUNG[HK[s.hoa] + '.' + id]}. Ở đây do ${s.name} hóa ra, nên màu sắc của sao này (${SAO[s.name]?.loi || PHU[s.name]?.[0] || 'phụ trợ'}) càng rõ.`, [`Can năm ${CAN[a.c.yc]} làm ${s.name} thành ${s.hoa}`], ['hoa.' + HK[s.hoa], s.ref, 'tv.tu_hoa']));
  if (cp.text) out.push(say(cp.text + '.', [], cp.refs));
  if (p.tuan || p.triet) { const n = [p.tuan && 'Tuần', p.triet && 'Triệt'].filter(Boolean).join(' và '); out.push(say(`${n} đóng ở đây. ${from ? 'Với cung không có chính tinh, sách thường coi là giúp yên hơn, bớt bị khuấy động' : list.every(dark) ? 'Sao đang tối mà gặp Tuần Triệt thì sách hay đọc là bớt khó, có khi lại chuyển thành nét riêng' : 'Phần thuận vì vậy thường đến chậm hoặc phải đi vòng một chút'}${p.triet ? ', rõ hơn ở nửa đầu đời' : ''}.`, [], [p.tuan && 'sao.tuan', p.triet && 'sao.triet'])); }
  if (!from) out.push(say(`Đứng đối diện là cung ${nameOf(o)} với ${join(om.map((s) => s.name))}. Hai cung này soi nhau: ${CUNG_NGAN[o.id]} ${a.S[o.b].v > 0.6 ? 'thuận thì chuyện ở đây cũng được đỡ' : a.S[o.b].v < -0.2 ? 'mà rối thì chuyện ở đây cũng dễ bị kéo theo' : 'ổn hay không cũng ảnh hưởng tới chuyện ở đây'}.`, whyPalace(a, b), [cungRef(o), 'tv.tam_phuong']));
  const fly = sihuaOf(CAN.indexOf(p.can)), to = (k) => a.c.byB[a.c.pos[fly[k]]], L = to('loc'), Q = to('ky');
  out.push(say(`${L.b === b ? 'Can của cung đưa Hóa Lộc về chính nó, gợi khả năng tự tìm được nguồn vui ở đây' : `Can của cung đưa Hóa Lộc sang ${nameOf(L)}, nên phần ${CUNG_NGAN[id]} thường mở lối cho phần ${CUNG_NGAN[L.id]}`}. ${Q.b === b ? 'Hóa Kỵ cũng quay về chính nó, nên dễ nghĩ nhiều quanh chuyện này' : `Hóa Kỵ sang ${nameOf(Q)}, nên khi lo chuyện ${CUNG_NGAN[id]} thì dễ bận lòng tới ${CUNG_NGAN[Q.id]}`}.`, [`Can ${p.can}: ${fly.loc} hóa Lộc, ${fly.ky} hóa Kỵ`], ['tv.phi_hoa', cungRef(L), cungRef(Q)]));
  return { id, name: nameOf(p), b, v: a.T[b], paras: out, nen: [...new Set(list.map((s) => SAO[s.name].nen))], giu: [...new Set(list.map((s) => SAO[s.name].giu))], mains: list.map((s) => s.name) };
}

/** Cách mà sách xưa nói nặng lời. */
export const isHeavy = (x) => x.tone === 'nang_ganh' || ['hinh_tu_giap_an', 'ma_dau_doi_kiem'].includes(x.id);
/** Lời cho một cách cục: nghĩa đời thường, mặt cần để ý, độ hiếm. */
export function cachPara(a, x, end = true) {
  const [name, life, mind] = CACH[x.id], bad = isHeavy(x), sat = x.notes[0].startsWith('Có'), v = a.c.byB[a.c.menh];
  return { title: name, ...say(`${life}. ${mind}. ${!end ? '' : bad ? 'Sách xưa nói cách này bằng lời khá nặng. Tôi chỉ giữ phần giúp bạn hiểu mình.' : sat ? `Trong lá số của bạn, ${join(x.notes[0].replace('Có sát tinh hội về: ', '').split(', '))} cũng nhìn vào Mệnh, nên nét này cần thời gian và va chạm mới rõ.` : 'Không có sát tinh nào nhìn vào Mệnh, nên nét này khá thuần.'}${end && !bad && (v.tuan || v.triet) ? ' Mệnh có Tuần hoặc Triệt, nên thường thấy rõ hơn ở nửa sau của đời.' : ''}`, [`Điều kiện: ${x.why}`, ...x.notes, x.rate != null && `Khoảng ${String(x.rate).replace('.', ',')} trong 100 lá số có cách này`], ['tvcach.' + x.id]) };
}
/** Những mạch nối đáng nói trong cả lá số. */
export function tuviLinks(a, kid = false) {
  const { c, P } = a, out = [], than = c.byB[c.than], menh = P.menh, link = (title, text, why, refs) => out.push({ title, ...say(text, why, refs) }), mm = mainsOf(a, menh.b).list;
  link('Mệnh và Thân', than.b === menh.b ? 'Thân nằm cùng cung Mệnh, nên con người bên trong và cách sống bên ngoài khá thống nhất, đã theo hướng nào thì theo lâu.' : `Thân cư ${nameOf(than)}, nên càng về sau tâm sức càng nghiêng về ${CUNG_NGAN[than.id]}. Lấy ${join(mm.map((s) => s.name))} của Mệnh làm gốc mà nhìn, bạn thường dùng nét ${SAO[mm[0].name].loi} để lo cho phần này.`, [`Cung Thân ở ${than.chi}, trùng cung ${nameOf(than)}`], ['cung.than', cungRef(than), ...mm.map((s) => s.ref)]);
  const tri = [menh, c.byB[m12(menh.b + 4)], c.byB[m12(menh.b + 8)]], best = tri.slice(1).sort((x, y) => a.S[y.b].v - a.S[x.b].v), hold = best[0], weak = best[1];
  link('Kiềng ba chân Mệnh, Tài, Quan', `Ba cung này đỡ nhau. Ở bạn, ${nameOf(hold)} (${join(mainsOf(a, hold.b).list.map((s) => s.name))}) là chân đỡ khỏe hơn, còn ${nameOf(weak)} cần chăm hơn. Cách đi thường hợp là dùng ${CUNG_NGAN[hold.id]} để kéo ${CUNG_NGAN[weak.id]} lên.`, [`So lực hai cung tam hợp với Mệnh: ${nameOf(hold)} hơn ${nameOf(weak)}`], [cungRef(hold), cungRef(weak), 'tv.tam_phuong']);
  const L = c.byB[a.locB], Q = c.byB[a.kyB], K2 = c.byB[m12(a.kyB + 6)];
  link('Dòng chảy từ Lộc tới Kỵ', L.b === Q.b ? `Hóa Lộc và Hóa Kỵ cùng ở ${nameOf(L)}, vừa là chỗ được vừa là chỗ bận tâm. Chuyện ${CUNG_NGAN[L.id]} vì vậy hay lên xuống, được rồi lại lo.` : `Hóa Lộc ở ${nameOf(L)}, Hóa Kỵ ở ${nameOf(Q)}. Có thể đọc là điều thuận thường đến qua ${CUNG_NGAN[L.id]}, còn tâm sức lại dồn nhiều vào ${CUNG_NGAN[Q.id]}. Kỵ chiếu sang ${nameOf(K2)}, nên phần ấy cũng dễ bị ảnh hưởng.`, [`${c.sihua.loc} hóa Lộc, ${c.sihua.ky} hóa Kỵ theo can năm ${CAN[c.yc]}`], ['hoa.loc', 'hoa.ky', cungRef(L), cungRef(Q)]);
  const fk = c.byB[c.pos[sihuaOf(CAN.indexOf(menh.can)).ky]]; if (fk.b !== menh.b) link('Điều hay để tâm', `Can của cung Mệnh đưa Hóa Kỵ sang ${nameOf(fk)}. Theo cách đọc phi hóa, ${CUNG_NGAN[fk.id]} là chuyện bạn dễ nghĩ tới nhiều nhất, dù có nói ra hay không.${fk.b === a.kyB ? ' Kỵ của năm sinh cũng ở đây, nên nét này càng đậm.' : ''}`, [`Can ${menh.can} làm ${sihuaOf(CAN.indexOf(menh.can)).ky} hóa Kỵ`], ['tv.phi_hoa', 'hoa.ky', cungRef(fk)]);
  if (!kid) c.patterns.slice(0, 4).forEach((x, i) => out.push({ ...cachPara(a, x, !i), cach: true }));
  const pairs = c.palaces.filter((p) => p.stars.filter((s) => SAT.includes(s.name)).length >= 2); if (pairs[0]) link(`Nhiều sát tinh ở ${nameOf(pairs[0])}`, `${join(pairs[0].stars.filter((s) => SAT.includes(s.name)).map((s) => s.name))} cùng tụ ở ${nameOf(pairs[0])}. Chuyện ${CUNG_NGAN[pairs[0].id]} vì vậy thường nhiều biến động hơn các mặt khác. Gặp lúc này, chậm một nhịp và hỏi thêm người ngoài cuộc thường có ích.`, [], [cungRef(pairs[0]), ...pairs[0].stars.filter((s) => SAT.includes(s.name)).map((s) => s.ref)]);
  return out;
}

// ---------- Vận ----------
const near = (b, t) => (b === t ? 1 : m12(b + 6) === t ? 0.5 : [4, 8].includes(m12(t - b)) ? 0.35 : 0), HV = { loc: 0.7, quyen: 0.45, khoa: 0.45, ky: -0.75 };
export function daiHanReading(a, p) {
  const fly = sihuaOf(CAN.indexOf(p.can)), ev = []; let v = a.T[p.b];
  for (const k of Object.keys(HV)) { const t = a.c.byB[a.c.pos[fly[k]]], n = near(p.b, t.b); v += HV[k] * n; ev.push({ k, star: fly[k], p: t, n }); }
  return { v, ev, p };
}
export function yearTuVi(a, y) {
  const c = a.c, o = yearOverlay(c, y), tb = (y + 8) % 12, ln = o.age > 0 ? luuNienDaiHan(c, o.age) : null, th = Object.entries(o.palaces).find(([, x]) => x.isTieuHan)?.[0], spots = [ln != null && [ln, 0.4, 'lưu niên đại hạn'], th != null && [+th, 0.3, 'tiểu hạn'], [tb, 0.3, 'cung có chi của năm']].filter(Boolean), tw = spots.reduce((s, x) => s + x[1], 0), sh = sihuaOf((y + 6) % 10), ev = []; let v = spots.reduce((s, [b, w]) => s + (w / tw) * a.T[b], 0);
  for (const k of Object.keys(HV)) { const t = c.pos[sh[k]], n = spots.reduce((s, [b, w]) => s + (w / tw) * near(b, t), 0) + 0.25 * near(c.menh, t); v += HV[k] * n; ev.push({ k, star: sh[k], p: c.byB[t], n }); }
  const kd = c.pos[sh.ky], twin = kd === a.kyB, face = m12(kd + 6) === a.kyB, ll = c.pos[sh.loc] === a.locB || c.pos[sh.loc] === c.pos['Lộc Tồn']; if (twin) v -= 0.25; else if (face) v -= 0.12; if (ll) v += 0.2;
  const satHit = spots.filter(([b]) => (o.palaces[b].stars || []).some((s) => ['L.Kình Dương', 'L.Đà La'].includes(s.name))); v -= 0.12 * satHit.length;
  return { v, o, spots, ev, twin, face, ll, satHit, main: c.byB[spots[0][0]] };
}
export { SAO, HK, mainsOf, cungRef, cap, HOA };
void CUNG; void starRef;
