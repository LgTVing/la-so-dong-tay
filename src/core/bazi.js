// Bát Tự (Tứ Trụ). Chỉ tính và trình bày, không kết luận tốt xấu.
import { D01, D02, D07, D08, D17, CAN, CHI, HANH, canHanh, chiHanh, mod, m12, pillar, pillarName, napAm, byGroup, slug, item, loadJson, pad, canRef, chiRef, chiKey } from './util.js';
import { jdn, solarMonth, solarTermTime, wall, isoDate } from './time.js';

const TRU = ['Năm', 'Tháng', 'Ngày', 'Giờ'];
const AN_MONTHS = ['Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi', 'Tý', 'Sửu'];
const YANG = (c) => c % 2 === 0;

// ---------- Trụ ----------
export function yearMonthPillars(ms) {
  const sm = solarMonth(ms), y0 = wall(ms, 420).y;
  const y = ms < solarTermTime(315, y0) ? y0 - 1 : y0;
  const yp = pillar(y + 6, y + 8);
  const mp = pillar((yp.can % 5) * 2 + 2 + sm.month - 1, sm.month + 1);
  return { baziYear: y, year: yp, month: mp, solar: sm };
}
/** clock: giờ dùng để chia ngày và canh (đồng hồ hoặc mặt trời). */
export function dayHourPillars(clock, ziAt23 = true) {
  const late = clock.h >= 23, j = jdn(clock.y, clock.m, clock.d);
  const jDay = j + (late && ziAt23 ? 1 : 0), jHour = j + (late ? 1 : 0);
  const day = pillar(jDay + 9, jDay + 1), hb = Math.floor(((clock.h + 1) % 24) / 2);
  const hour = pillar((mod(jHour + 9, 10) % 5) * 2 + hb, hb);
  return { day, hour, jdn: jDay };
}
export const dayPillarOf = (date) => { const j = jdn(date.y, date.m, date.d); return pillar(j + 9, j + 1); };

// ---------- Thập Thần, Trường Sinh ----------
export function tenGod(dm, c) {
  const a = HANH.indexOf(canHanh(dm)), b = HANH.indexOf(canHanh(c)), same = YANG(dm) === YANG(c);
  const rel = ['same_element', 'dm_generates', 'dm_controls', 'controls_dm', 'generates_dm'][mod(b - a, 5)];
  return D02.ten_gods.find((g) => g.relation === rel && g.same_polarity === same);
}
export function lifeStage(can, chi) {
  const { order, classical_start_branch_by_stem: s } = D02.twelve_life_stages, r = s[can];
  return order[m12((chi - r.branch) * r.direction)];
}
const godRef = (g) => 'than.' + g.id;

// ---------- Quan hệ giữa các trụ ----------
const sameSet = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
export function stemRelation(a, b) {
  const h = D01.stem_interactions.combinations.find((x) => sameSet(x.stems, [a, b]));
  if (h) return [{ id: 'ngu_hop', name: `Ngũ hợp (hướng ${h.transforms_to})` }];
  if (D01.stem_interactions.clashes.some((x) => sameSet(x, [a, b]))) return [{ id: 'can_xung', name: 'Can xung' }];
  return [];
}
export function branchRelations(a, b) {
  const R = D01.branch_interactions, out = [], pair = (l) => l.some((x) => sameSet(x, [a, b]));
  if (pair(R.six_clashes)) out.push({ id: 'luc_xung', name: 'Lục xung' });
  const h = R.six_harmonies.find((x) => sameSet(x.branches, [a, b]));
  if (h) out.push({ id: 'luc_hop', name: `Lục hợp (hướng ${h.transforms_to})` });
  const t = R.three_harmonies.find((x) => a !== b && x.branches.includes(a) && x.branches.includes(b));
  if (t) { const mid = t.branches[1]; out.push({ id: 'tam_hop', name: a === mid || b === mid ? `Bán tam hợp ${t.element}` : `Củng hợp ${t.element} (thiếu ${CHI[mid]})` }); }
  const P = R.punishments, tri = [P.ungrateful_triple, P.bullying_triple].some((x) => a !== b && x.includes(a) && x.includes(b));
  if (tri || sameSet(P.rude_pair, [a, b]) || (a === b && P.self_punishments.includes(a))) out.push({ id: 'tuong_hinh', name: a === b ? 'Tự hình' : 'Tương hình' });
  if (pair(R.six_harms)) out.push({ id: 'luc_hai', name: 'Lục hại' });
  if (pair(R.six_destructions)) out.push({ id: 'luc_pha', name: 'Lục phá' });
  return out;
}
function relationsAmong(list) {
  const out = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const [A, B] = [list[i], list[j]];
    for (const r of stemRelation(A.p.can, B.p.can)) out.push(item(`${A.name} – ${B.name}`, `${CAN[A.p.can]}–${CAN[B.p.can]}: ${r.name}`, 'So hai Thiên Can theo bảng hợp, xung', 'quanhe.' + r.id));
    for (const r of branchRelations(A.p.chi, B.p.chi)) out.push(item(`${A.name} – ${B.name}`, `${CHI[A.p.chi]}–${CHI[B.p.chi]}: ${r.name}`, 'So hai Địa Chi theo bảng hợp, xung, hình, hại, phá', 'quanhe.' + r.id));
  }
  const chis = new Set(list.map((x) => x.p.chi));
  for (const [arr, id, nm] of [[D01.branch_interactions.three_harmonies, 'tam_hop', 'Tam hợp cục'], [D01.branch_interactions.three_meetings, 'tam_hoi', 'Tam hội phương']])
    for (const t of arr) if (t.branches.every((b) => chis.has(b))) out.push(item('Cả lá số', `${t.names.join('–')}: ${nm} ${t.element}`, 'Đủ ba chi trong cùng một bộ', 'quanhe.' + id));
  return out;
}

// ---------- Thần Sát ----------
export function voidBranches(p) { const j = m12(p.chi - p.can); return [m12(j - 2), m12(j - 1)]; }
function shenSha(P, names) {
  const S = D07.tam_menh_thong_hoi_core_8_shen_sha, out = [], dm = P.day.can;
  const where = (chis) => names.filter((n) => [].concat(chis).includes(P[n].chi)).map((n) => 'trụ ' + { year: 'năm', month: 'tháng', day: 'ngày', hour: 'giờ' }[n]);
  const add = (id, name, chis, how) => { const w = where(chis); out.push(item(name, w.length ? `${[].concat(chis).map((c) => CHI[c]).join(', ')} → có ở ${w.join(', ')}` : `${[].concat(chis).map((c) => CHI[c]).join(', ')} → không có trong lá số`, how, 'thansat.' + id)); };
  const by = `Tra theo can ngày ${CAN[dm]}`;
  add('thien_at', 'Thiên Ất Quý Nhân', S.thien_at_quy_nhan_by_stem[dm], by);
  add('van_xuong', 'Văn Xương Quý Nhân', S.van_xuong_by_stem[dm], by);
  add('loc_than', 'Lộc Thần', S.loc_than_by_stem[dm], by);
  if (S.duong_nhan_by_yang_stem[dm] != null) add('duong_nhan', 'Dương Nhận', S.duong_nhan_by_yang_stem[dm], by + ' (chỉ lập cho can dương)');
  for (const [id, name, key] of [['dich_ma', 'Dịch Mã', 'dich_ma_by_branch_group'], ['dao_hoa', 'Đào Hoa', 'dao_hoa_by_branch_group'], ['hoa_cai', 'Hoa Cái', 'hoa_cai_by_branch_group']]) {
    const a = byGroup(S[key], P.day.chi), b = byGroup(S[key], P.year.chi);
    add(id, name + (a === b ? '' : ' (tra chi ngày)'), a, `Tra theo chi ngày ${CHI[P.day.chi]}`);
    if (a !== b) add(id, name + ' (tra chi năm)', b, `Tra theo chi năm ${CHI[P.year.chi]}. Hai cách tra cùng tồn tại trong sách`);
  }
  add('khong_vong', 'Không Vong', voidBranches(P.day), `Hai chi bị khuyết trong tuần của trụ ngày ${pillarName(P.day)}`);
  // Thần Sát bổ sung trong data/17, chỉ ghi khi có trong lá số
  const VI = { year: 'năm', month: 'tháng', day: 'ngày', hour: 'giờ' }, tru = (l) => l.map((n) => 'trụ ' + VI[n]).join(', '), mb = P.month?.chi, dp = [P.day.can, P.day.chi], same = (q) => q && q[0] === dp[0] && q[1] === dp[1], byChi = (chis, skip) => names.filter((n) => n !== skip && [].concat(chis).includes(P[n].chi));
  for (const x of D17.items) {
    const T = x.table; let hit = [], what = '';
    if (x.by === 'month') { if (mb == null) continue; const [k, i] = T[mb].split(':'); hit = names.filter((n) => P[n][k] === +i); what = k === 'can' ? CAN[+i] : CHI[+i]; }
    else if (x.by === 'day_stem') { hit = byChi(T[dm]); what = [...new Set(hit.map((n) => CHI[P[n].chi]))].join(', '); }
    else if (x.by === 'day_branch') { hit = byChi(T[P.day.chi], 'day'); what = CHI[T[P.day.chi]]; }
    else if (x.by === 'year_branch') { if (!P.year) continue; hit = byChi(T[P.year.chi], 'year'); what = CHI[T[P.year.chi]]; }
    else if (x.by === 'day_pillar' ? T.some(same) : mb != null && same(T[Math.floor(m12(mb - 2) / 3)])) { hit = ['day']; what = pillarName(P.day); }
    if (hit.length) out.push({ ...item(x.name_vi.replace(' (Bát Tự)', ''), `${what} → có ở ${tru(hit)}`, x.rule, 'thansat.' + x.id), pillars: hit });
  }
  return out;
}

// ---------- Vượng suy và ba góc nhìn Dụng Thần ----------
const DEEP = loadJson('data/08_bazi_tuvi_deep_classical_tables.json').bazi_deep_logic, HOA_KHI = Object.fromEntries(D01.stem_interactions.combinations.map((x) => [x.stems.join(), x.transforms_to]));
/** Can đang cầm lệnh vào ngày sinh, theo Nhân Nguyên Tư Lệnh. */
export function commander(bz, utc) {
  const days = (utc - bz.solar.prev.at) / 864e5, L = DEEP.nhan_nguyen_tu_lenh_30_days.months_by_branch_index[bz.P.month.chi]; let acc = 0;
  for (const x of L) { acc += x.days; if (days < acc) return { can: CAN.indexOf(x.stem), days }; }
  return { can: CAN.indexOf(L.at(-1).stem), days };
}
/** Sức của năm hành và mười thần: trọng số vị trí, cộng 20% cho can cầm lệnh, can hợp mà không hóa còn 60%. Bảng hiển thị và phần luận cùng dùng số này. */
export function elementPower(P, names, cmd) {
  const W = D02.strength_scoring_model.position_weights_total_100, dm = P.day.can, el = {}, mul = Object.fromEntries(names.map((n) => [n, 1])), binds = [], E = Object.fromEntries(HANH.map((h) => [h, 0])), gods = {}; let total = 0;
  names.forEach((n) => { el[n] = canHanh(P[n].can); });
  // Hợp can liền kề: đủ điều kiện thì hóa, không đủ thì trói, giảm lực
  for (let i = 0; i + 1 < names.length; i++) {
    const [a, b] = [names[i], names[i + 1]], hoa = HOA_KHI[[P[a].can, P[b].can].sort((x, y) => x - y).join()]; if (!hoa) continue;
    const mb = chiHanh(P.month.chi), support = mb === hoa || HANH[mod(HANH.indexOf(mb) + 1, 5)] === hoa, foe = HANH[mod(HANH.indexOf(hoa) - 2, 5)], blocked = [names[i - 1], names[i + 2]].some((n) => n && canHanh(P[n].can) === foe), withDm = a === 'day' || b === 'day', done = support && !blocked && !withDm;
    if (done) el[a] = el[b] = hoa; else { const m = DEEP.transformation_vs_binding_rules.binding_effect_if_not_transformed.effective_power_multiplier; if (a !== 'day') mul[a] = m; if (b !== 'day') mul[b] = m; } binds.push({ a, b, hoa, support, withDm, done });
  }
  const add = (h, w, can) => { E[h] += w; total += w; if (can != null) { const g = tenGod(dm, can).id; gods[g] = (gods[g] || 0) + w; } };
  for (const n of names) { add(el[n], W[n + '_stem'] * mul[n], n === 'day' ? null : P[n].can); const hid = D01.earthly_branches[P[n].chi].hidden_stems.map((h) => ({ c: h.stem_index, w: h.weight * (n === 'month' && h.stem_index === cmd.can ? 1.2 : 1) })), t = hid.reduce((x, h) => x + h.w, 0); for (const h of hid) add(canHanh(h.c), (W[n + '_branch'] * h.w) / t, h.c); }
  for (const h of HANH) E[h] *= 100 / total; for (const g in gods) gods[g] *= 100 / total; return { E, gods, binds };
}
function strength(P, names, cmd) {
  const { E: score } = elementPower(P, names, cmd), me = canHanh(P.day.can), i = HANH.indexOf(me), mother = HANH[mod(i - 1, 5)];
  return { score, support: score[me] + score[mother], me, mother, output: HANH[mod(i + 1, 5)], wealth: HANH[mod(i + 2, 5)], officer: HANH[mod(i + 3, 5)] };
}
// ---------- Cách cục: nguồn duy nhất ----------
const PEERS = ['ty_kien', 'kiep_tai'], TOMBS = [1, 4, 7, 10];
/** Cách cục Bát Tự, dừng ở bước khớp đầu tiên. threeViews, resolveUse và các lớp luận sau chỉ đọc object này. "Lộ" xét can năm, tháng, giờ. */
export function cachCucOf(P, names) {
  const S = D07.tam_menh_thong_hoi_core_8_shen_sha, dm = P.day.can, mb = P.month.chi, chis = new Set(names.map((n) => P[n].chi));
  const hidden = D01.earthly_branches[mb].hidden_stems, main = hidden[0].stem_index;
  const lo = (c) => names.some((n) => n !== 'day' && P[n].can === c), godId = (c) => tenGod(dm, c).id, peer = (c) => PEERS.includes(godId(c));
  const heaviest = (list) => list.reduce((x, h) => (!x || h.weight > x.weight ? h : x), null)?.stem_index;
  // Biến cách: chi tháng thuộc tam hợp đủ ba chi mà hành cục khác hành bản khí. Chỉ gắn cờ.
  const bien = D01.branch_interactions.three_harmonies.some((t) => t.branches.includes(mb) && t.branches.every((b) => chis.has(b)) && t.element !== canHanh(main));
  const out = (can, reason, id = godId(can) + '_cach') => ({ id, godId: godId(can), can, lo: lo(can), bien, reason });
  // 1. Nhật Chủ Thổ sinh Tỵ, Ngọ có Ấn lộ hoặc đủ hỏa cục (quy ước app; Mậu–Ngọ theo Tử Bình Chân Thuyên chương 43)
  if ((dm === 4 && (mb === 5 || mb === 6)) || (dm === 5 && mb === 6)) {
    const an = [3, 2].find(lo) ?? ([2, 6, 10].every((b) => chis.has(b)) ? main : undefined);
    if (an !== undefined) return out(an, `${CAN[dm]} sinh tháng ${CHI[mb]} ${lo(an) ? `có ${CAN[an]} lộ ở thiên can` : 'có địa chi đủ Dần, Ngọ, Tuất'}, lấy Ấn làm cách (quy ước của app)`);
  }
  // 2. Bốn tháng Mộ có bản khí Tỷ Kiếp: can tàng khác lộ ra thì lấy làm cách (chương 16)
  if (peer(main) && TOMBS.includes(mb)) {
    const c = heaviest(hidden.filter((h) => !peer(h.stem_index) && lo(h.stem_index)));
    if (c !== undefined) return out(c, `Bản khí tháng ${CHI[mb]} cùng hành với Nhật Chủ, ${CAN[c]} tàng trong chi tháng lộ ra thiên can nên lấy làm cách`);
  }
  // 3–5. Dương Nhận, Kiến Lộc, Nguyệt Kiếp
  const same = heaviest(hidden.filter((h) => peer(h.stem_index)));
  if (S.duong_nhan_by_yang_stem[dm] === mb) return out(same, `Tháng ${CHI[mb]} là đất Dương Nhận của can ${CAN[dm]}`, 'duong_nhan_cach');
  if (S.loc_than_by_stem[dm] === mb) return out(same, `Tháng ${CHI[mb]} là đất Lộc của can ${CAN[dm]}`, 'kien_loc_cach');
  if (peer(main)) return out(same, `Bản khí tháng ${CHI[mb]} là ${CAN[main]}, cùng hành với Nhật Chủ`, 'nguyet_kiep_cach');
  // 6. Tháng thường: bản khí lộ, rồi đến can tàng lộ nặng nhất không phải Tỷ Kiếp, rồi bản khí
  if (lo(main)) return out(main, `Bản khí tháng ${CHI[mb]} là ${CAN[main]} lộ ra thiên can`);
  const c = heaviest(hidden.filter((h) => !peer(h.stem_index) && lo(h.stem_index)));
  if (c !== undefined) return out(c, `${CAN[c]} tàng trong chi tháng ${CHI[mb]} lộ ra thiên can nên lấy làm cách`);
  return out(main, `Không can tàng phù hợp nào lộ ra, lấy bản khí tháng ${CHI[mb]} là ${CAN[main]}`);
}

function threeViews(P, st, names, cc) {
  const dm = P.day.can, mb = P.month.chi, hidden = D01.earthly_branches[mb].hidden_stems, out = [];
  // 1. Cách cục theo nguyệt lệnh
  const main = tenGod(dm, cc.can);
  const shown = hidden.filter((h) => names.some((n) => n !== 'day' && P[n].can === h.stem_index));
  const struct = D07.tu_binh_chan_thuyen_ten_structures.find((x) => x.id === cc.id);
  out.push(item('Góc 1: Cách cục (Tử Bình Chân Thuyên)', `${cc.reason} → ${main.name_vi}. ${struct.rule}`,
    `Lấy can tàng trong chi tháng so với can ngày ${CAN[dm]}. ` + (shown.length ? `Can tàng lộ ra thiên can: ${shown.map((h) => `${CAN[h.stem_index]} (${tenGod(dm, h.stem_index).name_vi})`).join(', ')}.` : 'Không can tàng nào lộ ra thiên can.'),
    ['goc.cach_cuc', 'cachcuc.' + cc.id]));
  // 2. Phù ức
  const s = st.support, b = s < 38 ? 'thiên về nhược' : s > 48 ? 'thiên về vượng' : 'gần cân bằng';
  const dataBand = s < 42 ? 'nhược' : s > 58 ? 'vượng' : 'trung hòa';
  out.push(item('Góc 2: Phù ức (Trích Thiên Tủy)', `Trợ lực ${s.toFixed(1)}% → ${b}. ` + (s < 38 ? `Hướng đọc truyền thống: xét hành trợ giúp là ${st.mother}, ${st.me}` : s > 48 ? `Hướng đọc truyền thống: xét hành tiết, hao, chế là ${st.output}, ${st.wealth}, ${st.officer}` : 'Hướng đọc truyền thống: chưa đủ rõ để chọn theo phù ức'),
    `Cộng trọng số vị trí của hai hành ${st.me} (cùng hành) và ${st.mother} (sinh ra). Mốc 38 và 48 lấy từ phân bố 40.000 lá số. Theo mốc 42 và 58 trong data/02 thì gọi là "${dataBand}"`, ['goc.phu_uc', 'hanh.' + slug(st.me)]));
  // 3. Điều hầu theo tháng
  const season = ['spring', 'summer', 'autumn', 'winter'][Math.floor(m12(mb - 2) / 3)];
  const seasonal = D07.cung_thong_bao_giam_seasonal_climate_matrix.by_day_master_and_season[dm][season];
  const monthly = D08.dieu_hau_by_month?.table?.[CAN[dm]]?.[CHI[mb]];
  const list = monthly || seasonal;
  out.push(item('Góc 3: Điều hầu (Cùng Thông Bảo Giám)', `${CAN[dm]} sinh tháng ${CHI[mb]}: ${list.join(', ')}`,
    monthly ? 'Tra bảng theo từng tháng, đối chiếu nguyên văn. Can đứng trước được sách nhắc trước' : 'Tra bảng theo mùa trong data/07', ['goc.dieu_hau', `dieuhau.${slug(CAN[dm])}.${chiKey(mb)}`]));
  return { items: out, monthly, seasonal, names: { structure: main.name_vi } };
}

// ---------- Đại vận ----------
function luckCycles(P, birth, solar) {
  if (!birth.gender) return null;
  const forward = YANG(P.year.can) === (birth.gender === 'male');
  const span = forward ? solar.next.at - birth.utc : birth.utc - solar.prev.at;
  const years = span / 36e5 / 72, start = birth.utc + years * 365.2425 * 864e5, list = [];
  for (let k = 1; k <= 9; k++) {
    const p = pillar(P.month.can + (forward ? k : -k), P.month.chi + (forward ? k : -k));
    const from = start + (k - 1) * 10 * 365.2425 * 864e5;
    list.push({ index: k, pillar: pillarName(p), p, from: isoDate(wall(from, 420)), to: isoDate(wall(from + 3652.425 * 864e5, 420)), ageFrom: +(years + (k - 1) * 10).toFixed(1), stemGod: tenGod(P.day.can, p.can).name_vi, stage: lifeStage(P.day.can, p.chi), refs: [godRef(tenGod(P.day.can, p.can)), canRef(p.can), chiRef(p.chi)] });
  }
  return { forward, startAge: years, anchor: forward ? solar.next.name : solar.prev.name, list };
}

export function calcBazi(birth, opt = {}) {
  const ym = yearMonthPillars(birth.utc), known = birth.hourKnown;
  const clock = opt.useSolar === false || !birth.solarClock ? birth.clock : birth.solarClock;
  const dh = dayHourPillars(known ? clock : { ...birth.clock, h: 12 }, opt.ziAt23 !== false);
  const P = { year: ym.year, month: ym.month, day: dh.day, hour: known ? dh.hour : null };
  const names = known ? ['year', 'month', 'day', 'hour'] : ['year', 'month', 'day'], dm = P.day.can;
  const usedSolar = known && clock === birth.solarClock;

  const how = {
    year: `Năm Bát Tự đổi ở Lập Xuân, ở đây là năm ${ym.baziYear}. Can = (${ym.baziYear}+6) mod 10, Chi = (${ym.baziYear}+8) mod 12`,
    month: `Mặt Trời ở ${ym.solar.lon.toFixed(2)}°, sau tiết ${ym.solar.prev.name}, trước tiết ${ym.solar.next.name} → tháng ${AN_MONTHS[ym.solar.month - 1]}. Can tháng theo Ngũ Hổ Độn từ can năm ${CAN[P.year.can]}`,
    day: `Số ngày Julius ${dh.jdn}. Can = (${dh.jdn}+9) mod 10, Chi = (${dh.jdn}+1) mod 12`,
    hour: known ? `${usedSolar ? 'Giờ mặt trời thật' : 'Giờ đồng hồ'} ${pad(clock.h)}:${pad(clock.mi)} → canh ${CHI[P.hour.chi]}. Can giờ theo Ngũ Thử Độn từ can ngày` : '',
  };
  const pillars = names.map((n, i) => {
    const p = P[n], g = n === 'day' ? null : tenGod(dm, p.can), na = napAm(p);
    return {
      key: n, name: 'Trụ ' + TRU[i].toLowerCase(), pillar: pillarName(p), can: CAN[p.can], chi: CHI[p.chi], canHanh: canHanh(p.can), chiHanh: chiHanh(p.chi),
      hanziCan: D01.heavenly_stems[p.can].hanzi, hanziChi: D01.earthly_branches[p.chi].hanzi,
      god: g ? g.name_vi : 'Nhật Chủ', hidden: D01.earthly_branches[p.chi].hidden_stems.map((h) => ({ can: h.name_vi, hanh: canHanh(h.stem_index), weight: h.weight, god: tenGod(dm, h.stem_index).name_vi, ref: godRef(tenGod(dm, h.stem_index)) })),
      stage: lifeStage(dm, p.chi), nayin: na.nayin_vi, how: how[n],
      refs: ['tru.' + n, canRef(p.can), chiRef(p.chi), g ? godRef(g) : 'bt.nhat_chu', 'truongsinh.' + slug(lifeStage(dm, p.chi)), 'napam.' + slug(na.nayin_vi)],
    };
  });
  const st = strength(P, names, commander({ P, solar: ym.solar }, birth.utc)), cachCuc = cachCucOf(P, names), views = threeViews(P, st, names, cachCuc), luck = luckCycles(P, birth, ym.solar);
  const list = names.map((n, i) => ({ name: TRU[i], p: P[n] }));

  const sections = [
    { id: 'bt_tru', title: 'Bốn trụ', note: known ? '' : 'Chưa có giờ sinh nên chỉ lập được ba trụ.', items: pillars.map((x) => item(x.name, `${x.pillar} · ${x.god} · ${x.stage} · ${x.nayin}`, x.how, x.refs)) },
    { id: 'bt_hanh', title: 'Phân bố năm hành', note: 'Tỷ lệ phần trăm theo trọng số vị trí, có tính can cầm lệnh của tháng và can hợp nhau. Không phải điểm tốt xấu.', items: HANH.map((h) => item(h, st.score[h].toFixed(1) + '%', 'Cộng trọng số Thiên Can và Tàng Can của mỗi trụ. Can cầm lệnh được thêm 20%, can hợp mà không hóa còn 60%', 'hanh.' + slug(h))) },
    { id: 'bt_goc', title: 'Ba góc nhìn Dụng Thần', note: 'Ba phương pháp cổ điển đặt cạnh nhau. Chúng có thể khác nhau, app không chọn thay bạn.', items: views.items },
    { id: 'bt_quanhe', title: 'Quan hệ giữa các trụ', note: '', items: relationsAmong(list) },
    { id: 'bt_thansat', title: 'Thần Sát', note: 'Nhãn phụ để tham khảo. Tám nhãn đầu luôn hiện, các nhãn bổ sung chỉ hiện khi có trong lá số.', items: shenSha(P, names) },
  ];
  if (luck) sections.push({ id: 'bt_daivan', title: 'Đại vận', note: `Đi ${luck.forward ? 'thuận' : 'nghịch'} từ trụ tháng, khởi khoảng ${luck.startAge.toFixed(1)} tuổi.`, items: luck.list.map((l) => item(`${l.from.slice(0, 4)}–${l.to.slice(0, 4)}`, `${l.pillar} · ${l.stemGod} · ${l.stage}`, `Từ ${l.from}. Khoảng cách tới tiết ${luck.anchor} quy đổi 3 ngày = 1 năm`, ['bt.dai_van', ...l.refs])) });
  return { P, pillars, strength: st, luck, cachCuc, views, sections, solar: ym.solar, usedSolar, dayMaster: CAN[dm] };
}

/** Lưu niên, lưu nguyệt, lưu nhật tại một ngày, đặt cạnh lá gốc. */
export function baziTiming(bz, birth, date) {
  const noon = Date.UTC(date.y, date.m - 1, date.d, 5), ym = yearMonthPillars(noon), dm = bz.P.day.can, iso = isoDate(date);
  const dv = bz.luck?.list.find((l) => iso >= l.from && iso < l.to);
  const layers = [dv && ['Đại vận', dv.p, 'bt.dai_van'], ['Lưu niên', ym.year, 'bt.luu_nien'], ['Lưu nguyệt', ym.month, 'bt.luu_nguyet'], ['Lưu nhật', dayPillarOf(date), 'bt.luu_nhat']].filter(Boolean);
  const natal = Object.entries(bz.P).filter(([, p]) => p).map(([n, p]) => ({ name: 'Trụ ' + { year: 'năm', month: 'tháng', day: 'ngày', hour: 'giờ' }[n], p }));
  const items = [];
  for (const [name, p, ref] of layers) {
    const g = tenGod(dm, p.can), rel = [], refs = [ref, godRef(g), canRef(p.can), chiRef(p.chi)];
    for (const n of natal) { for (const r of [...stemRelation(p.can, n.p.can), ...branchRelations(p.chi, n.p.chi)]) { rel.push(`${r.name} với ${n.name.toLowerCase()} (${pillarName(n.p)})`); refs.push('quanhe.' + r.id); } }
    items.push(item(name, `${pillarName(p)} · ${g.name_vi} · ${lifeStage(dm, p.chi)}`, rel.length ? 'Chạm lá gốc: ' + rel.join('; ') : 'Không có quan hệ hợp, xung, hình, hại, phá với lá gốc', [...new Set(refs)]));
  }
  return { id: 'bt_han', title: `Bát Tự tại ngày ${iso}`, note: '', items };
}
