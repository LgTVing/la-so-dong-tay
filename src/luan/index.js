// Bộ luận giải Phương Đông. Mỗi câu đều kèm căn cứ và mã chú giải. Không quyết định thay người xem.
import { CAN, CHI, HANH, slug, canHanh, chiHanh, pillarName, loadJson, canRef, chiRef } from '../core/util.js';
import { analyzeBazi, baziPortrait, baziLinks, baziDomain, baziAdvice, baziYear, pillarEffect, godLine, goodWord, luckAt, GROUP, GREF, hr } from './batu.js';
import { analyzeTuVi, readPalace, tuviLinks, daiHanReading, yearTuVi, whyPalace, nameOf, cungRef, mainsOf, HK } from './tuvi.js';
import { BT, NOI, SAO, HOA_CUNG, CUNG_VAN, CUNG_NGAN, LEAN, leanOf, join, low, cap, say } from './content.js';

let CUTS; try { CUTS = loadJson('data/14_nguong_luan.json').metrics; } catch { CUTS = null; }
const raw = { cuts: [-1, -0.3, 0.3, 1], mean: 0, sd: 1 }, M = (k) => CUTS?.[k] || raw;
const leanBy = (m) => (k, v) => leanOf(m.adj(k, v), M(k).cuts), zBy = (m) => (k, x) => { const v = m.adj(k, x); return (v - M(k).mean) / M(k).sd; };
const STAR_KIND = { 'Thất Sát': 'hanh_dong', 'Phá Quân': 'hanh_dong', 'Tham Lang': 'hanh_dong', 'Vũ Khúc': 'hanh_dong', 'Liêm Trinh': 'hanh_dong', 'Tử Vi': 'vung', 'Thiên Phủ': 'vung', 'Thiên Tướng': 'vung', 'Thiên Lương': 'vung', 'Thái Dương': 'vung', 'Thiên Cơ': 'nghi', 'Thái Âm': 'nghi', 'Cự Môn': 'nghi', 'Thiên Đồng': 'nghi' };
/** Cung Tử Vi ứng với nhóm Thập Thần, để tìm chỗ hai môn cùng nói một chuyện. */
export const TOUCH = (g, gender) => ({ ty: ['huynh_de', 'no_boc'], thuc: ['tu_tuc'], tai: ['tai_bach', ...(gender === 'male' ? ['phu_the'] : [])], quan: ['quan_loc', ...(gender === 'female' ? ['phu_the'] : [])], an: ['phu_mau', 'phuc_duc'] })[g];
const lv = (n) => ({ level: n, text: LEAN[n] }), vn = (d) => d.split('-').reverse().join('/');
const agree = (b, t) => (b >= 3 && t >= 3 ? 'thuan' : b <= 1 && t <= 1 ? 'nang' : b >= 3 && b >= t + 2 ? 'bt_hon' : t >= 3 && t >= b + 2 ? 'tv_hon' : b === 2 && t === 2 ? 'giua' : null);
const agreeText = (b, t) => { const k = agree(b, t); return k ? NOI.dong_thuan[k][0] : `Hai môn ${Math.abs(b - t) > 1 ? 'nhìn hơi khác nhau' : 'không lệch nhau nhiều'}: Bát Tự ở mức ${low(LEAN[b])}, Tử Vi ở mức ${low(LEAN[t])}`; };

/** Toàn bộ số đo của một lá số, dùng chung cho luận và cho việc hiệu chỉnh ngưỡng. */
export function measure(rep) {
  const [bs, ts] = rep.east.systems, bz = bs.data, a = analyzeBazi(bz, rep.birth), t = ts ? analyzeTuVi(ts.data) : null;
  const yearOf = (y) => { const b = baziYear(a, bz, y), v = t && t.c.lunar.year <= y ? yearTuVi(t, y) : null; return { b, t: v }; };
  // Mức nghiêng so một phần với mặt bằng chung, một phần với chính người đó, để không ai bị nói toàn khó hay toàn thuận.
  const avg = (l) => (l.length ? l.reduce((x, y) => x + y, 0) / l.length : 0), ys = [], y0 = rep.birth.clock.y; for (let y = y0 + 1; y <= Math.min(y0 + 60, 2100); y++) ys.push(yearOf(y));
  const own = { bzYear: avg(ys.map((e) => e.b.v)), tvYear: avg(ys.filter((e) => e.t).map((e) => e.t.v)), palace: t ? avg(Object.values(t.T)) : 0, tvDecade: t ? avg(t.c.palaces.map((p) => daiHanReading(t, p).v)) : 0, bzLuck: bz.luck ? avg(bz.luck.list.slice(0, 8).map((l) => pillarEffect(a, l.p).v)) : 0 };
  return { bz, a, t, yearOf, adj: (k, v) => v - SELF * (own[k] ?? 0) };
}
const SELF = 0.6;
/** Mức nghiêng của một số đo, dùng cho phần luận ngày. */
export const leanValue = (m, k, v) => leanBy(m)(k, v);
export function interpret(rep, today = { y: new Date().getFullYear() }, opt = {}) {
  const m = measure(rep), { bz, a, t } = m, lean = leanBy(m), z = zBy(m), birth = rep.birth, born = a.P.year ? birth.lunar.year : birth.clock.y, ageAt = (y) => y - birth.clock.y, now = Math.max(today.y, birth.clock.y), gender = birth.gender;
  const top = Object.entries(a.share).sort((x, y) => y[1] - x[1])[0][0], palace = t ? Object.fromEntries(t.c.palaces.map((p) => { const r = readPalace(t, p.id); return [p.id, { ...r, lean: lv(lean('palace', r.v)) }]; })) : null;

  // Nét chung
  const portrait = [{ title: 'Theo Bát Tự', paras: baziPortrait(a, bz) }];
  if (t) {
    const mm = mainsOf(t, t.P.menh.b).list, kind = STAR_KIND[mm[0].name]; portrait.push({ title: 'Theo Tử Vi', paras: palace.menh.paras.slice(0, 5) });
    const eStar = [...new Set(mm.flatMap((s) => (s.hanh || '').split('/')).filter((h) => HANH.includes(h)))], v = eStar.map((h) => a.use.val[h]);
    portrait.push({ title: 'Đặt hai môn cạnh nhau', paras: [say(NOI.menh_than[`${kind}+${top}`][0] + '.', [`Mệnh có ${join(mm.map((s) => s.name))}`, `${GROUP[top]} dày nhất trong Bát Tự, ${a.share[top].toFixed(0)}%`], [cungRef(t.P.menh), ...mm.map((s) => s.ref), ...GREF[top]]),
      ...(eStar.length ? [say(`Sao ở Mệnh thuộc hành ${join(eStar)}, còn Bát Tự nghiêng về cần ${a.use.top}. ${v.some((x) => x > 0.25) ? 'Hai điều này đi cùng hướng, nên sống theo nét của sao ở Mệnh thường cũng giúp lá số cân hơn' : v.every((x) => x < -0.25) ? 'Hai điều này hơi ngược nhau, nên nét mạnh nhất của bạn cũng có thể là nét nên dùng vừa phải' : 'Hai điều này không cản nhau, bạn có thể dùng cả hai tùy lúc'}.`, eStar.map((h) => `${h} ${goodWord(a.use.val[h])}`), eStar.map(hr))] : [])] });
  }

  // Đại vận và đại hạn
  const luckRow = (l) => { const e = pillarEffect(a, l.p), n = lean('bzLuck', e.v); return { e, n, l }; }, decades = [];
  const isKid = (l) => ageAt(+l.to.slice(0, 4)) < 18, luckText = ({ e, l }) => say(`Bát Tự ở vận ${l.pillar}, từ ${vn(l.from)}. Can vận là ${e.stem.name_vi}: ${isKid(l) ? `ở tuổi này thường đọc thành ${NOI.nhom_tre[a.groupOf(canHanh(l.p.can))][0]}` : godLine(e.stem, e.stemGood).text}. Chi vận mang ${e.main.name_vi}, ${goodWord(e.branchGood)}, thường thấy rõ hơn ở nửa sau của vận.`, [`Can ${CAN[l.p.can]} (${canHanh(l.p.can)}) ${goodWord(e.stemGood)}`, `Chi ${CHI[l.p.chi]} (${chiHanh(l.p.chi)}) ${goodWord(e.branchGood)}`], ['bt.dai_van', 'than.' + e.stem.id, 'than.' + e.main.id, canRef(l.p.can), chiRef(l.p.chi)]), evs = (e, k = 2) => e.events.filter((x) => Math.abs(x.d) >= 0.03).slice(0, k).map((x) => say(x.text + '.', [], x.refs));
  if (t && gender) for (const p of [...t.c.palaces].filter((x) => x.daiHan).sort((x, y) => x.daiHan[0] - y.daiHan[0]).slice(0, 9)) {
    const [f, to] = p.daiHan, y0 = born + f - 1, y1 = born + to - 1, r = daiHanReading(t, p), n = lean('tvDecade', r.v), mains = mainsOf(t, p.b), mid = luckAt(bz, y0 + 5) || luckAt(bz, y1), lk = mid && luckRow(mid), y18 = to < 18, V = CUNG_VAN[p.id], good = n >= 2;
    const comb = lk ? lean('decade', (z('tvDecade', r.v) + z('bzLuck', lk.e.v)) / 2) : n, hits = r.ev.filter((x) => x.n >= 0.35), paras = [
      say(`Tử Vi vào cung ${nameOf(p)}: ${V[0]}. ${y18 ? V[3] : V[1]}. ${mains.from ? 'Cung này mượn' : 'Ở đây có'} ${join(mains.list.map((s) => s.name))}, gợi quãng ${join(mains.list.map((s) => SAO[s.name][good ? 'van_thuan' : 'van_kho']))}.`, whyPalace(t, p.b), ['tv.dai_han', cungRef(p), ...mains.list.map((s) => s.ref)]),
      ...hits.map((x) => say(`${x.k === 'ky' ? `Hóa Kỵ của vận rơi vào ${nameOf(x.p)}, nên phần ${CUNG_NGAN[x.p.id]} dễ bận lòng hơn` : `${cap({ loc: 'Hóa Lộc', quyen: 'Hóa Quyền', khoa: 'Hóa Khoa' }[x.k])} của vận rơi vào ${nameOf(x.p)}, ${{ loc: 'thường mở thêm dịp thuận ở phần', quyen: 'thường cho thêm quyền chủ động ở phần', khoa: 'thường cho thêm tiếng tốt, người giúp ở phần' }[x.k]} ${CUNG_NGAN[x.p.id]}`}.`, [`Can cung ${p.can} làm ${x.star} hóa ${{ loc: 'Lộc', quyen: 'Quyền', khoa: 'Khoa', ky: 'Kỵ' }[x.k]}`], ['hoa.' + x.k, cungRef(x.p), 'tv.dai_han'])),
      ...(lk ? [luckText(lk), ...evs(lk.e), say(agreeText(lk.n, n) + '.', [`Bát Tự: ${LEAN[lk.n]}. Tử Vi: ${LEAN[n]}`], ['bt.dai_van', 'tv.dai_han'])] : [])];
    const g = lk && godLine(lk.e.stem, lk.e.stemGood);
    decades.push({ from: y0, to: y1, age: `${f} đến ${to} tuổi âm`, title: `Cung ${nameOf(p)}`, now: now >= y0 && now <= y1, past: y1 < now, lean: lv(comb), parts: { bazi: lk ? lv(lk.n) : null, tuvi: lv(n) }, theme: V[0], paras, nen: y18 ? [] : [...new Set([...mains.list.map((s) => SAO[s.name].nen), g?.nen].filter(Boolean))].slice(0, 3), giu: y18 ? [] : [...new Set([...mains.list.map((s) => SAO[s.name].giu), g && 'tránh ' + g.giu].filter(Boolean))].slice(0, 3) });
  } else if (bz.luck) for (const l of bz.luck.list.slice(0, 9)) { const r = luckRow(l), g = godLine(r.e.stem, r.e.stemGood), y0 = +l.from.slice(0, 4), y1 = +l.to.slice(0, 4) - 1, kid = isKid(l); decades.push({ from: y0, to: y1, age: `từ ${Math.floor(l.ageFrom)} tuổi`, title: `Vận ${l.pillar}`, now: now >= y0 && now <= y1, past: y1 < now, lean: lv(r.n), parts: { bazi: lv(r.n), tuvi: null }, theme: kid ? NOI.nhom_tre[a.groupOf(canHanh(l.p.can))][0] : `${r.e.stem.name_vi}, gợi ${low(BT.than_van[r.e.stem.id][0])}`, paras: [luckText(r), ...evs(r.e, 3)], nen: kid ? [] : [g.nen], giu: kid ? [] : ['tránh ' + g.giu] }); }

  // Từng năm
  const from = Math.max(opt.from ?? now - 2, birth.clock.y + 1), to = Math.min(from + (opt.count ?? 12) - 1, 2100), years = []; for (let y = from; y <= to; y++) years.push(yearLuan(y));
  function yearLuan(y) {
    const { b, t: v } = m.yearOf(y), nb = lean('bzYear', b.v), nt = v ? lean('tvYear', v.v) : null, score = v ? (z('bzYear', b.v) + z('tvYear', v.v)) / 2 : z('bzYear', b.v), n = v ? lean('year', score) : nb, kid = ageAt(y) < 18, g = godLine(b.e.stem, b.e.stemGood), grp = a.groupOf(canHanh(b.p.can)), paras = [], touch = new Map(), mark = (id, w) => touch.set(id, [...(touch.get(id) || []), w]);
    paras.push(say(`Năm ${pillarName(b.p)}. Với Nhật Chủ ${CAN[a.dm]}, can năm là ${b.e.stem.name_vi}: ${kid ? `ở tuổi này thường đọc thành ${NOI.nhom_tre[grp][0]}` : g.text}. Chi năm mang ${b.e.main.name_vi}, ${goodWord(b.e.branchGood)}${b.luck ? `. Năm này nằm trong vận ${b.luck.pillar}` : ''}.`, [`${canHanh(b.p.can)} ${goodWord(b.e.stemGood)}`, `${CHI[b.p.chi]}: ${goodWord(b.e.branchGood)}`], ['bt.luu_nien', 'than.' + b.e.stem.id, 'than.' + b.e.main.id])); for (const id of TOUCH(grp, gender)) mark(id, `can năm là ${b.e.stem.name_vi}`);
    paras.push(...evs(b.e, 3));
    if (v) {
      const p = v.main, ml = mainsOf(t, p.b).list; paras.push(say(`${v.spots.length > 1 ? `Bên Tử Vi, năm này đi qua ${join([...new Set(v.spots.map(([q]) => q))].map((q) => `${nameOf(t.c.byB[q])} (${join(v.spots.filter((s) => s[0] === q).map((s) => s[2]))})`))}` : `Bên Tử Vi, năm này rơi vào cung ${nameOf(p)}`}. Chuyện nổi lên trước thường là ${CUNG_VAN[p.id][0]}, theo hướng ${join(ml.map((s) => SAO[s.name][nt >= 2 ? 'van_thuan' : 'van_kho']))}.${kid ? ` ${CUNG_VAN[p.id][3]}.` : ''}`, whyPalace(t, p.b), ['tv.luu_nien', 'tv.tieu_han', cungRef(p), ...ml.map((s) => s.ref)])); mark(p.id, `Tử Vi đi vào cung ${nameOf(p)}`);
      const L = v.ev.find((x) => x.k === 'loc'), Q = v.ev.find((x) => x.k === 'ky'); mark(L.p.id, 'Hóa Lộc của năm'); mark(Q.p.id, 'Hóa Kỵ của năm');
      paras.push(say(L.p.id === Q.p.id ? `Lộc và Kỵ của năm cùng vào ${nameOf(L.p)}. Phần ${CUNG_NGAN[L.p.id]} vì vậy vừa có dịp thuận vừa có chuyện phải lo.` : `Hóa Lộc của năm vào ${nameOf(L.p)}, nên phần ${CUNG_NGAN[L.p.id]} dễ có dịp thuận. Hóa Kỵ vào ${nameOf(Q.p)}, nên phần ${CUNG_NGAN[Q.p.id]} cần để tâm hơn.${v.twin ? ' Kỵ của năm trùng chỗ với Kỵ lúc sinh, chuyện cũ ở đây dễ được nhắc lại.' : v.face ? ' Kỵ của năm đối diện với Kỵ lúc sinh, nên hai phần này dễ kéo nhau.' : ''}${v.ll ? ' Lộc của năm gặp Lộc có sẵn trong lá số, sách coi là nét thuận.' : ''}`, [`${L.star} hóa Lộc, ${Q.star} hóa Kỵ`], ['hoa.loc', 'hoa.ky', cungRef(L.p), cungRef(Q.p), 'tv.luu_nien']));
      if (v.satHit.length) paras.push(say(`Kình Dương hoặc Đà La của năm rơi vào ${join([...new Set(v.satHit.map(([q]) => nameOf(t.c.byB[q])))])}, nên việc ở đó dễ vướng hoặc phải làm lại. Chừa thêm thời gian thường đỡ căng.`, [], ['sao.kinh_duong', 'sao.da_la']));
      const both = [...touch].filter(([, w]) => w.some((x) => x.startsWith('can năm')) && w.length > 1); if (both.length) paras.push(say(`Bát Tự và Tử Vi cùng chạm vào chuyện ${join(both.map(([id]) => CUNG_NGAN[id]))} trong năm này, nên phần đó có thể rõ hơn các phần khác.`, both.flatMap(([, w]) => w.map(cap)), both.map(([id]) => 'cung.' + id)));
      paras.push(say(agreeText(nb, nt) + '.', [`Bát Tự: ${LEAN[nb]}. Tử Vi: ${LEAN[nt]}`], ['bt.luu_nien', 'tv.luu_nien']));
    }
    const Q = v?.ev.find((x) => x.k === 'ky');
    return { year: y, pillar: pillarName(b.p), age: y - born + 1, past: y < now, now: y === now, lean: lv(n), parts: { bazi: lv(nb), tuvi: nt == null ? null : lv(nt) }, theme: v ? CUNG_NGAN[v.main.id] : b.e.stem.name_vi, touch: [...touch.keys()], score, moving: b.e.moving, paras, nen: kid ? [NOI.nhom_tre[grp][1]] : [g.nen, ...(v ? [SAO[mainsOf(t, v.main.b).list[0].name].nen] : [])], giu: kid ? [] : ['tránh ' + g.giu, ...(Q ? [`tránh quyết vội ở phần ${CUNG_NGAN[Q.p.id]}`] : [])] };
  }
  const ahead = years.filter((y) => !y.past), byScore = [...ahead].sort((x, y) => y.score - x.score), good = byScore.filter((y) => y.lean.level >= 3).slice(0, 3).sort((x, y) => x.year - y.year), slow = byScore.filter((y) => y.lean.level <= 1).slice(-3).sort((x, y) => x.year - y.year);

  // Theo lĩnh vực
  const domains = Object.entries(NOI.linh_vuc).map(([id, [title, ps, hi, mid, lo]]) => {
    const B = baziDomain(a, id), hasB = B.paras.length > 0, nb = hasB ? lean('domain', B.v) : null, ids = ps.split(','), nt = t ? lean('palace', ids.reduce((s, i, k) => s + palace[i].v * (k ? 0.5 : 1), 0) / (1 + 0.5 * (ids.length - 1))) : null, n = nt == null ? nb : nb == null ? nt : Math.round((nt * 1.2 + nb) / 2.2), paras = []; if (n == null) return null;
    if (t) for (const [k, i] of ids.entries()) { const P = palace[i], hoa = t.P[i].stars.filter((s) => s.hoa).map((s) => HOA_CUNG[`${HK[s.hoa]}.${i}`]); paras.push(say(`Tử Vi xem ở cung ${P.name}. ${P.paras[0].text} ${k ? '' : P.paras[1].text} ${hoa.length ? hoa.join('. ') + '.' : ''}`, whyPalace(t, P.b), P.paras[0].refs)); }
    paras.push(...B.paras); if (nb != null && nt != null) paras.push(say(agreeText(nb, nt) + '.', [`Bát Tự: ${LEAN[nb]}. Tử Vi: ${LEAN[nt]}`], ids.map((i) => 'cung.' + i)));
    const hit = ahead.filter((y) => y.touch.some((x) => ids.includes(x))), up = hit.filter((y) => y.lean.level >= 3).slice(0, 3), dn = hit.filter((y) => y.lean.level <= 1).slice(0, 3); if (up.length || dn.length) paras.push(say(`${up.length ? `Trong những năm tới, phần này được nhắc cùng lúc năm nghiêng thuận ở ${join(up.map((y) => String(y.year)))}` : ''}${up.length && dn.length ? '. Còn' : dn.length ? 'Trong những năm tới,' : ''}${dn.length ? ` ${join(dn.map((y) => String(y.year)))} thì nên đi chậm hơn ở phần này` : ''}.`, [...up, ...dn].map((y) => `${y.year}: ${y.lean.text}`), ['tv.luu_nien', 'bt.luu_nien'].slice(t ? 0 : 1)));
    paras.push(say(`Gợi ý để cân nhắc: ${low([lo, lo, mid, hi, hi][n])}.`)); return { id, title, lean: lv(n), parts: { bazi: nb == null ? null : lv(nb), tuvi: nt == null ? null : lv(nt) }, paras, nen: t ? palace[ids[0]].nen : [], giu: t ? palace[ids[0]].giu : [] };
  }).filter(Boolean);

  const cur = decades.find((d) => d.now), sorted = palace ? Object.values(palace).sort((x, y) => y.v - x.v) : [], adv = baziAdvice(a), bestD = decades.filter((d) => !d.past && !d.now && d.lean.level >= 3 && ageAt(d.from) < 80)[0];
  const overview = [say(`${BT.nhat_chu[slug(CAN[a.dm])][0]}.${t ? ` Cung Mệnh có ${join(mainsOf(t, t.P.menh.b).list.map((s) => s.name))}, gợi người ${SAO[mainsOf(t, t.P.menh.b).list[0].name].loi}.` : ''}`, [], ['bt.nhat_chu', t && 'cung.menh']),
    ...(sorted.length ? [say(`Trong mười hai cung, ${join(sorted.slice(0, 3).map((p) => p.name))} đang được nâng đỡ nhiều nhất. ${join(sorted.slice(-2).map((p) => p.name))} là nơi cần chăm hơn.`, ['So lực các cung theo tam phương tứ chính'], [...sorted.slice(0, 3), ...sorted.slice(-2)].map((p) => 'cung.' + p.id))] : []),
    ...(cur ? [say(`Hiện bạn ở quãng ${cur.from} đến ${cur.to}, chủ đề là ${cur.theme}. So với các quãng khác của bạn và mặt bằng chung, đây là ${NOI.sac_thai[cur.lean.level][0]}.${bestD ? ` Về sau, quãng ${bestD.from} đến ${bestD.to} có nhiều nét thuận.` : ''}`, cur.paras[0].why, ['tv.dai_han', 'bt.dai_van'].slice(t ? 0 : 1))] : []),
    ...(good.length || slow.length ? [say(`${good.length ? `Trong khoảng ${ahead[0].year} đến ${ahead.at(-1).year}, các năm nghiêng thuận hơn là ${join(good.map((y) => String(y.year)))}` : `Trong khoảng ${ahead[0].year} đến ${ahead.at(-1).year}, chưa có năm nào nghiêng hẳn về phía thuận`}${slow.length ? `. Các năm nên giữ nhịp là ${join(slow.map((y) => String(y.year)))}` : ''}.`, [...good, ...slow].map((y) => `${y.year}: ${y.lean.text}`), ['bt.luu_nien', t && 'tv.luu_nien'])] : [])];
  const missing = [!t && 'Chưa có giờ sinh nên phần luận chỉ dựa vào Bát Tự ba trụ, chưa có Tử Vi.', !gender && 'Chưa có giới tính nên chưa luận được đại vận.'].filter(Boolean);
  return { overview, portrait, links: { tuvi: t ? tuviLinks(t) : [], bazi: baziLinks(a) }, domains, palaces: palace ? t.c.palaces.map((p) => palace[p.id]) : [], decades, years, highlights: { good: good.map((y) => y.year), slow: slow.map((y) => y.year) }, advice: adv, missing };
}
/** Bản rút gọn dạng chữ cho chatbot. */
export function luanText(L, w) {
  const P = (l) => l.map((p) => p.text).join(' '), yr = w ? L.years.filter((y) => y.year === w) : [], out = [`Tổng quan: ${P(L.overview)}`, ...L.links.tuvi.map((x) => `${x.title}: ${x.text}`), ...L.links.bazi.slice(0, 6).map((x) => `${x.title}: ${x.text}`), ...L.domains.map((d) => `${d.title} (${d.lean.text}): ${P(d.paras)}`), ...L.decades.filter((d) => !d.past).slice(0, 4).map((d) => `Vận ${d.from} đến ${d.to}${d.now ? ' (hiện tại)' : ''} (${d.lean.text}): ${P(d.paras)}`), `Các năm: ${L.years.map((y) => `${y.year} ${y.lean.text}`).join('; ')}`, `Nên gần: ${P(L.advice.nen)} Nên để ý: ${P(L.advice.giu)} ${L.advice.nguoi.text}`];
  void yr; return out.join('\n');
}
