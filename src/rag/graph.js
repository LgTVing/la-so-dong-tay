// Dựng đồ thị tri thức: nút lấy từ knowledge/*.md và data/*.json, cạnh lấy từ quan hệ có cấu trúc.
import fs from 'node:fs';
import { ROOT, D01, D02, D03, D04, D07, D08, D16, D17, CAN, CHI, HANH, slug, canRef, chiRef, chiKey, quaiRef, pad, m12, loadJson } from '../core/util.js';
import { CHINH_TINH, starRef } from '../core/tuvi.js';
import { TU28 } from '../core/trachnhat.js';
import { D10, D12, hexFromLines } from '../core/kinhdich.js';
import { SCENES, sceneRef, D11 } from '../core/kieu.js';
import { D13 } from '../core/tarot.js';
import { SAO, BO, HOA_CUNG, BT as LBT, TV, CACH, MUA, SAO_MENH, KM } from '../luan/content.js';

/** Trọng số khi đi qua cạnh. Cạnh nhóm rất yếu để không kéo mọi thứ về một nút trung tâm. */
export const REL = {
  thuoc_hanh: ['thuộc hành', 0.6], sinh: ['sinh', 0.8], khac: ['khắc', 0.8], hop: ['hợp với', 1], xung: ['xung với', 1], hai: ['hại', 0.6], pha: ['phá', 0.5], hinh: ['hình', 0.7], tang_can: ['chứa can', 0.7],
  tam_hop: ['tam hợp với', 0.8], xung_chieu: ['đối cung với', 0.9], cap_doi: ['đi cặp với', 1], hoa_thanh: ['làm biến hóa sao', 0.7], gom_sao: ['gồm sao', 0.9],
  tra_theo: ['tra theo', 0.9], theo_goc_nhin: ['thuộc góc nhìn', 0.8], ghi_trong: ['ghi trong sách', 0.6], gom_quai: ['gồm quái', 0.6], que_ho: ['quẻ hỗ là', 0.4], cai_quan: ['cai quản', 1], pham_gia: ['có phẩm giá', 0.7], doi_dien: ['đối diện', 0.7], tu_nhien: ['tương ứng tự nhiên', 0.6],
  ve_linh_vuc: ['nói về lĩnh vực', 1], de_nham: ['dễ nhầm với', 1], anh_huong: ['ảnh hưởng tới', 0.7], canh_ke: ['cảnh tiếp theo', 0.4], lien_quan: ['liên quan', 0.8], thuoc_nhom: ['thuộc', 0.15],
};

export function parseKnowledge(text, file) {
  const out = []; let def = { school: 'both', system: 'chung' }, cur = null, justHeading = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(), h = /^## (\S+) \| ([^|]+?)(?:\s*\|\s*(.*))?$/.exec(line), d = /^@(school|system) (\w+)$/.exec(line);
    if (h) { cur = { id: h[1], title: h[2].trim(), aliases: (h[3] || '').split(',').map((x) => x.trim()).filter(Boolean), ...def, what: [], read: [], note: [], source: file }; out.push(cur); justHeading = true; continue; }
    if (d) { if (justHeading) cur[d[1]] = d[2]; else def = { ...def, [d[1]]: d[2] }; continue; }
    if (line.startsWith('## ')) throw new Error(`${file}: tiêu đề sai định dạng: ${line}`);
    if (!line) continue; justHeading = false; if (!cur) throw new Error(`${file}: nội dung nằm ngoài mục: ${line}`);
    if (line.startsWith('Nguyên văn:')) cur.quote = line.slice(11).trim(); else if (line.startsWith('Nguồn:')) cur.source = line.slice(6).trim(); else if (line.startsWith('Đọc:')) cur.read.push(line.slice(4).trim()); else if (line.startsWith('Lưu ý:')) cur.note.push(line.slice(6).trim()); else cur.what.push(line);
  }
  return out;
}
const SYSTEM_VI = { chung: 'Chung', bazi: 'Bát Tự', tuvi: 'Tử Vi', trachnhat: 'Trạch Nhật', kinhdich: 'Kinh Dịch', kieu: 'Truyện Kiều', western: 'Chiêm tinh', numerology: 'Thần số học', tarot: 'Tarot', kymon: 'Kỳ Môn' };
export { SYSTEM_VI };

export function buildGraph() {
  const nodes = new Map(), edges = [], dup = [];
  const add = (n) => { const x = { aliases: [], school: 'both', system: 'chung', what: [], read: [], note: [], source: '', ...n }; for (const k of ['what', 'read', 'note']) x[k] = [].concat(x[k]).filter(Boolean); if (nodes.has(x.id)) dup.push(x.id); nodes.set(x.id, x); };
  const link = (a, rel, b) => { if (a && b && a !== b) edges.push([a, rel, b]); };
  for (const f of fs.readdirSync(ROOT + 'knowledge').filter((x) => x.endsWith('.md')).sort()) for (const n of parseKnowledge(fs.readFileSync(ROOT + 'knowledge/' + f, 'utf8'), 'knowledge/' + f)) add(n);
  // Người hỏi về Điều hầu thường nói theo mùa sinh chứ không gọi tên thuật ngữ
  nodes.get('goc.dieu_hau').aliases.push('sinh mùa đông', 'mùa đông sinh', 'sinh mùa hè', 'mùa hè sinh');

  // ----- Nút sinh từ dữ liệu -----
  const E = { school: 'east' };
  for (const p of D01.sexagenary_nayin_pairs) add({ ...E, id: 'napam.' + slug(p.nayin_vi), system: 'bazi', title: p.nayin_vi, aliases: ['nạp âm', 'mệnh ' + p.nayin_vi, ...p.pillars], what: `Nạp âm của hai trụ ${p.pillars.join(' và ')}, thuộc hành ${p.element}. Dân gian hay gọi là "mệnh" theo năm sinh.`, note: 'Hành nạp âm khác hành của Can và Chi. Bát Tự hiện đại ít dùng để xét vượng suy, Tử Vi dùng để tính Cục.', source: 'data/01' });
  for (const t of D01.solar_terms_24) add({ ...E, id: 'tiet.' + slug(t.name_vi), system: 'bazi', title: 'Tiết ' + t.name_vi, aliases: [t.name_vi], what: `Mốc Mặt Trời ở ${t.sun_longitude_deg} độ hoàng đạo. ${t.type === 'Jie' ? `Mở đầu tháng ${CHI[t.bazi_month_branch_index]} của Bát Tự.` : `Nằm giữa tháng ${CHI[t.bazi_month_branch_index]} của Bát Tự.`}${t.name_vi === 'Lập Xuân' ? ' Đây cũng là lúc Bát Tự đổi năm.' : ''}`, source: 'data/01' });
  for (const s of D07.tu_binh_chan_thuyen_ten_structures) add({ ...E, id: 'cachcuc.' + s.id, system: 'bazi', title: `Cách ${s.ten_god}`, aliases: ['cách cục ' + s.ten_god], what: `Cách cục khi tháng sinh ứng với ${s.ten_god}. ${s.rule}`, note: 'Từ "kỵ", "phá cách" là thuật ngữ về cấu trúc lá số, không phải lời đoán.', source: 'data/07, Tử Bình Chân Thuyên' });
  for (const p of D07.tu_vi_toan_thu_12_classic_patterns) add({ ...E, id: 'tvcach.' + p.id, system: 'tuvi', title: p.name_vi, aliases: ['cách ' + p.name_vi], what: `Tổ hợp sao trong Tử Vi. Điều kiện: ${p.trigger}`, read: p.summary, note: 'Sách xưa mô tả bằng lời mạnh. Nên xét thêm sát tinh, Tuần, Triệt và độ sáng của sao.', source: 'data/07' });
  const pct = (n) => String(n).replace('.', ','), share = (id) => { const x = D16.tan_suat.vn[id], y = D16.tan_suat.thongdung[id]; return x === y ? pct(x) : `${pct(x)} (phái Việt Nam) hoặc ${pct(y)} (bản thông dụng)`; };
  for (const p of D16.patterns) add({ ...E, id: 'tvcach.' + p.id, system: 'tuvi', title: p.name_vi, aliases: ['cách ' + p.name_vi, p.hanzi], what: `Tổ hợp sao trong Tử Vi. Điều kiện: ${p.trigger}. Khoảng ${share(p.id)} trong 100 lá số có cách này.`, read: `${CACH[p.id][1]}. ${CACH[p.id][2]}.`, note: p.note ? p.note + '.' : '', source: 'data/16, ' + p.sources.join(' và ') });
  for (const x of D17.items) add({ ...E, id: 'thansat.' + x.id, system: 'bazi', title: x.name_vi, aliases: [x.hanzi], what: `Nhãn phụ trong Bát Tự. ${x.rule}.`, read: `Người có nhãn này thường được đọc là ${TV.bt.than_sat[x.id][0]}.`, note: 'Thần Sát chỉ tô thêm màu, không đổi kết luận từ ngũ hành và Thập Thần.', source: 'data/17' });
  for (const t of D07.hiep_ky_bien_phuong_thu_trach_nhat.twelve_officers_kien_tru.list) add({ ...E, id: 'truc.' + slug(t.name_vi), system: 'trachnhat', title: 'Trực ' + t.name_vi, aliases: ['ngày ' + t.name_vi], what: `Trực thứ ${t.index + 1} trong 12 Trực, là ngày có chi đứng sau chi tháng ${t.index} bậc.`, read: `Tục lệ hay dùng cho: ${t.good_for.join(', ').toLowerCase()}. Hay tránh: ${t.avoid.join(', ').toLowerCase()}.`, source: 'data/07, Hiệp Kỷ Biện Phương Thư' });
  for (const t of TU28) add({ ...E, id: t.ref, system: 'trachnhat', title: `Sao ${t.full}`, aliases: [`sao ${t.name} 28 tú`, `ngày sao ${t.name}`], what: `Sao thứ ${t.index + 1} trong Nhị Thập Bát Tú, hình ${t.animal}, phương ${t.quadrant}. ${t.good.length ? `Sách khen cho ${t.good.join(', ')}. ` : ''}${t.bad.length ? `Sách kiêng ${t.bad.join(', ')}.` : ''}`, read: `Ngày này hợp để ${t.tip}.`, source: 'data/09' });
  for (const [n, [nick, use, mind]] of Object.entries(KM.mon)) add({ ...E, id: 'km.mon_' + slug(n), system: 'kymon', title: `Cửa ${n}`, aliases: [n + ' môn', nick], what: `Một trong tám cửa của Kỳ Môn, còn gọi là ${nick}.`, read: `${use}. Nên nhớ: ${mind}.`, source: 'knowledge/luan/ky-mon.txt' });
  for (const [n, [t]] of Object.entries(KM.than)) add({ ...E, id: 'km.than_' + slug(n), system: 'kymon', title: `${n} (thần Kỳ Môn)`, aliases: [`${n} kỳ môn`], what: `Một trong tám thần của Kỳ Môn. Gợi ${t}.`, source: 'knowledge/luan/ky-mon.txt' });
  for (const h of D10.hexagrams) add({ ...E, id: 'que.' + pad(h.number), system: 'kinhdich', title: 'Quẻ ' + h.name_vi, aliases: [h.name_vi, h.hanzi, 'quẻ số ' + h.number], what: `Quẻ số ${h.number}, gồm ${D10.trigrams[h.upper - 1].name_vi} trên và ${D10.trigrams[h.lower - 1].name_vi} dưới. Tượng: ${h.image.toLowerCase()}.`, read: `Ý chính: ${h.idea}. Lời quẻ: ${D12.hexagrams[h.number - 1].gist}.`, quote: D12.hexagrams[h.number - 1].text, source: 'https://zh.wikisource.org/wiki/周易' });
  for (const s of SCENES) add({ ...E, id: sceneRef(s), system: 'kieu', title: `Kiều: ${s.title}`, aliases: [s.title], what: `Truyện Kiều câu ${s.from} đến ${s.to}. ${s.scene}`, read: `Gợi suy ngẫm: ${s.reflect}`, source: 'https://vi.wikisource.org/wiki/Truy%E1%BB%87n_Ki%E1%BB%81u' });
  for (const c of D13.cards) add({ id: 'tarot.' + c.id, school: 'west', system: 'tarot', title: `${c.name_vi} (${c.name_en})`, aliases: ['lá ' + c.name_vi, c.name_en, 'tarot ' + c.name_vi], what: `Lá Tarot, ${c.group}. Chiều xuôi: ${c.upright}`, read: `Chiều ngược: ${c.reversed} Việc nhỏ gợi ý: ${c.action}`, source: 'data/13' });
  const dh = D08.dieu_hau_by_month;
  for (let c = 0; c < 10; c++) for (let b = 0; b < 12; b++) { const q = dh.quote[CAN[c]][CHI[b]]; add({ ...E, id: `dieuhau.${slug(CAN[c])}.${chiKey(b)}`, system: 'bazi', title: `Điều hầu: ${CAN[c]} sinh tháng ${CHI[b]}`, aliases: [`${CAN[c]} sinh tháng ${CHI[b]}`, `${CAN[c]} tháng ${CHI[b]}`], what: `Cùng Thông Bảo Giám nhắc các can theo thứ tự: ${dh.table[CAN[c]][CHI[b]].join(', ')}.`, note: q.monthSpecific ? '' : 'Sách không có câu riêng cho tháng này, trích đoạn nói chung cả mùa.', quote: q.text, source: dh.source }); }
  const T0 = loadJson('data/00_schema_and_unified_taxonomy.json'), ALIAS = { career: 'công việc, nghề nghiệp, sự nghiệp, thăng tiến, đổi việc, làm ăn, công danh', finance: 'tiền bạc, tài chính, thu nhập, đầu tư, tài lộc, tiền, giàu', love_relationships: 'tình yêu, tình cảm, hôn nhân, người yêu, kết hôn, vợ chồng, duyên, bạn đời', health_energy: 'sức khỏe, thể chất, năng lượng, bệnh', family_home: 'gia đình, nhà cửa, cha mẹ, con cái, gia đạo', learning_growth: 'học hành, học tập, thi cử, phát triển bản thân, tính cách, con người', change_travel: 'du lịch, đi xa, chuyển nhà, thay đổi, du học, bạn bè' };
  for (const d of T0.unified_life_domains) add({ id: 'linhvuc.' + d.id, title: d.name_vi, aliases: ALIAS[d.id].split(', '), what: `Lĩnh vực đời sống. Mỗi trường phái nhìn lĩnh vực này qua các dữ kiện khác nhau, nên đọc riêng từng bên.`, source: 'data/00' });
  for (const w of D07.classical_masters_catalog) add({ ...E, id: 'book.' + w.id, system: { bazi: 'bazi', tuvi: 'tuvi', trach_nhat: 'trachnhat', mai_hoa: 'kinhdich', luc_hao: 'kinhdich' }[w.system] || 'chung', title: 'Sách ' + w.work_vi, aliases: [w.work_vi, w.work_hanzi], what: `${w.work_vi} (${w.work_hanzi}), ${w.dynasty}. Gắn với: ${w.master}${w.id === 'thai_at_than_kinh' ? ' (tương truyền)' : ''}. ${w.core_contribution}`, source: 'data/07' });

  // Lời luận: sao ở từng cung, bộ sao, Tứ Hóa ở từng cung, tổ hợp Thập Thần
  const PN = Object.fromEntries(D03.palaces_clockwise_from_menh.map((p) => [p.id, p.name_vi])), HN = { loc: 'Hóa Lộc', quyen: 'Hóa Quyền', khoa: 'Hóa Khoa', ky: 'Hóa Kỵ' }, luan = [];
  const addL = (n, to) => { add({ ...E, source: 'knowledge/luan', ...n }); luan.push([n.id, to]); };
  for (const [sao, x] of Object.entries(SAO)) for (const c in PN) addL({ id: `luan.${slug(sao)}.${c}`, system: 'tuvi', title: `${sao} ở cung ${PN[c]}`, aliases: [`${sao} cư ${PN[c]}`, `${sao} tại ${PN[c]}`], what: x[c] + '.', read: `${x.sang}. ${x.mo}.` }, [starRef(sao), 'cung.' + c]);
  for (const [k, v] of Object.entries(BO)) { const [a, b] = k.split('+'); addL({ id: `luan.bo.${slug(a)}_${slug(b)}`, system: 'tuvi', title: `${a} đồng cung ${b}`, aliases: [`${a} ${b}`, `${b} ${a}`], what: v + '.' }, [starRef(a), starRef(b)]); }
  for (const [k, v] of Object.entries(HOA_CUNG)) { const [h, c] = k.split('.'); addL({ id: `luan.hoa_${h}.${c}`, system: 'tuvi', title: `${HN[h]} ở cung ${PN[c]}`, aliases: [`${HN[h]} nhập ${PN[c]}`], what: v + '.' }, ['hoa.' + h, 'cung.' + c]); }
  for (const [k, [t, v]] of Object.entries(LBT.to_hop)) addL({ id: 'luan.' + 'tohop.' + k, system: 'bazi', title: t, aliases: [t.toLowerCase()], what: v + '.' }, ['bt.thap_than']);

  for (const c of CAN) for (const [m, v] of Object.entries({ x: 'xuân', h: 'hạ', t: 'thu', d: 'đông' })) addL({ id: `luan.mua.${slug(c)}_${m}`, system: 'bazi', title: `Can ngày ${c} sinh mùa ${v}`, aliases: [`${c} sinh mùa ${v}`, `người ${c} mùa ${v}`], what: MUA.mua[`${slug(c)}.${m}`][0] + '.' }, [canRef(CAN.indexOf(c)), 'goc.dieu_hau']);
  for (const [s, v] of Object.entries(SAO_MENH)) addL({ id: `luan.chandung.${slug(s)}`, system: 'tuvi', title: `Người có ${s} thủ Mệnh`, aliases: [`mệnh ${s}`, `tính cách ${s}`], what: v.slice(0, 2).join('. ') + '.', read: v.slice(2).join('. ') + '.' }, [starRef(s), 'cung.menh']);
  for (const c of CAN) { const n = nodes.get(canRef(CAN.indexOf(c))), [han, y] = MUA.tho[slug(c)]; if (!n.quote) { n.quote = han + '。'; n.read.push(`Trích Thiên Tủy tả can này: ${y}.`); } }

  // ----- Cạnh -----
  for (const [id, to] of luan) for (const x of to) link(id, 'lien_quan', x);
  const pairs = (list, rel, ref) => list.forEach(([a, b]) => link(ref(a), rel, ref(b)));
  HANH.forEach((h, i) => { link('hanh.' + slug(h), 'sinh', 'hanh.' + slug(HANH[(i + 1) % 5])); link('hanh.' + slug(h), 'khac', 'hanh.' + slug(HANH[(i + 2) % 5])); });
  D01.heavenly_stems.forEach((s) => link(canRef(s.index), 'thuoc_hanh', 'hanh.' + slug(s.element)));
  D01.earthly_branches.forEach((b) => { link(chiRef(b.index), 'thuoc_hanh', 'hanh.' + slug(b.element)); b.hidden_stems.forEach((h) => link(chiRef(b.index), 'tang_can', canRef(h.stem_index))); });
  const SI = D01.stem_interactions, BI = D01.branch_interactions;
  pairs(SI.combinations.map((x) => x.stems), 'hop', canRef); pairs(SI.clashes, 'xung', canRef); pairs(BI.six_harmonies.map((x) => x.branches), 'hop', chiRef); pairs(BI.six_clashes, 'xung', chiRef); pairs(BI.six_harms, 'hai', chiRef); pairs(BI.six_destructions, 'pha', chiRef);
  BI.three_harmonies.forEach(({ branches: [a, b, c] }) => pairs([[a, b], [b, c], [a, c]], 'tam_hop', chiRef)); [BI.punishments.ungrateful_triple, BI.punishments.bullying_triple].forEach(([a, b, c]) => pairs([[a, b], [b, c], [a, c]], 'hinh', chiRef)); link(chiRef(0), 'hinh', chiRef(3));
  for (const [g, ids] of Object.entries({ 'bt.nhat_chu': ['bt.thap_than', 'tru.day', 'goc.phu_uc'], 'tru.month': ['goc.cach_cuc', 'goc.dieu_hau', 'lich.tiet_khi'], 'bt.dung_than': ['goc.cach_cuc', 'goc.phu_uc', 'goc.dieu_hau'], 'bt.dai_van': ['bt.luu_nien', 'tru.month'], 'bt.luu_nien': ['bt.luu_nguyet'], 'bt.luu_nguyet': ['bt.luu_nhat'], 'tru.hour': ['lich.gio_mat_troi'], 'tru.year': ['tiet.lap_xuan'], 'tv.la_so': ['cung.menh', 'cung.than', 'tv.cuc', 'tv.tam_phuong', 'tv.do_sang'], 'tv.dai_han': ['tv.cuc', 'tv.tieu_han'], 'tv.luu_nien': ['tv.tieu_han', 'tv.luu_nguyet', 'tv.tu_hoa'], 'tv.luu_nguyet': ['tv.luu_nhat'], 'tn.hoang_dao': ['tn.hac_dao', 'tn.gio_hoang_dao'], 'mh.the_dung': ['mh.dung_sinh_the', 'mh.ty_hoa', 'mh.the_khac_dung', 'mh.the_sinh_dung', 'mh.dung_khac_the', 'mh.hao_dong'], 'mh.que_chu': ['mh.que_ho', 'mh.que_bien'], 'lh.the': ['lh.ung'], 'west.natal': ['west.asc', 'west.mc', 'planet.sun', 'planet.moon', 'west.house_systems', 'west.tropical'], 'west.asc': ['west.chart_ruler', 'house.1'], 'west.mc': ['house.10'], 'west.transit': ['west.retrograde', 'west.orb'], 'west.profection': ['west.solar_return'], 'numidx.life_path': ['numidx.phillips', 'numidx.pinnacle'], 'numidx.pinnacle': ['numidx.challenge'], 'numidx.personal_year': ['numidx.personal_month'], 'numidx.personal_month': ['numidx.personal_day'], 'numidx.grid': ['numidx.arrows'], 'lich.am_lich': ['lich.thang_nhuan', 'lich.mui_gio'], 'lich.mui_gio': ['lich.gio_mat_troi'], 'app.hai_truong_phai': ['app.khi_khac_nhau', 'app.nguyen_tac'] })) for (const x of ids) link(g, 'lien_quan', x);
  // Nhóm
  const GROUP = { than: 'bt.thap_than', truongsinh: 'bt.truong_sinh', thansat: 'method.bat_tu', quanhe: 'method.bat_tu', tru: 'method.bat_tu', goc: 'bt.dung_than', bt: 'method.bat_tu', napam: 'method.bat_tu', tiet: 'lich.tiet_khi', cung: 'tv.la_so', tv: 'method.tu_vi', tvcach: 'method.tu_vi', hoa: 'tv.tu_hoa', truc: 'method.trach_nhat', tn: 'method.trach_nhat', mh: 'method.mai_hoa', lh: 'method.luc_hao', km: 'method.ky_mon', tu: 'tn.nhi_thap_bat_tu', que: 'method.mai_hoa', quai: 'method.mai_hoa', kieu: 'method.boi_kieu', tarot: 'method.tarot', west: 'method.chiem_tinh', sign: 'method.chiem_tinh', planet: 'method.chiem_tinh', house: 'west.house_systems', aspect: 'west.orb', dignity: 'method.chiem_tinh', num: 'method.than_so_hoc', numidx: 'method.than_so_hoc', case: 'app.nguyen_tac' };
  for (const id of nodes.keys()) { const g = GROUP[id.split('.')[0]]; if (g) link(id, 'thuoc_nhom', g); if (id.startsWith('sao.')) link(id, 'thuoc_nhom', 'method.tu_vi'); }
  D07.hiep_ky_bien_phuong_thu_trach_nhat.twelve_yellow_black_path_gods.list.forEach((g) => link('hdao.' + slug(g.name_vi), 'lien_quan', g.type === 'hoang_dao' ? 'tn.hoang_dao' : 'tn.hac_dao'));
  // Bát Tự
  for (const p of D01.sexagenary_nayin_pairs) link('napam.' + slug(p.nayin_vi), 'thuoc_hanh', 'hanh.' + slug(p.element));
  for (const s of D07.tu_binh_chan_thuyen_ten_structures) { const g = D02.ten_gods.find((x) => s.ten_god.startsWith(x.name_vi)); link('cachcuc.' + s.id, 'tra_theo', 'than.' + g.id); link('cachcuc.' + s.id, 'theo_goc_nhin', 'goc.cach_cuc'); }
  for (let c = 0; c < 10; c++) for (let b = 0; b < 12; b++) { const id = `dieuhau.${slug(CAN[c])}.${chiKey(b)}`; link(id, 'tra_theo', canRef(c)); link(id, 'theo_goc_nhin', 'goc.dieu_hau'); }
  link('goc.dieu_hau', 'ghi_trong', 'book.cung_thong_bao_giam'); link('goc.phu_uc', 'ghi_trong', 'book.trich_thien_tuy'); link('goc.cach_cuc', 'ghi_trong', 'book.tu_binh_chan_thuyen'); link('bt.thap_than', 'ghi_trong', 'book.uyen_hai_tu_binh'); for (const x of Object.keys(D07.tam_menh_thong_hoi_core_8_shen_sha)) void x; for (const id of nodes.keys()) if (id.startsWith('thansat.')) link(id, 'ghi_trong', 'book.tam_menh_thong_hoi');
  link('tv.la_so', 'ghi_trong', 'book.tu_vi_dau_so_toan_thu'); link('method.trach_nhat', 'ghi_trong', 'book.hiep_ky_bien_phuong_thu'); link('method.mai_hoa', 'ghi_trong', 'book.mai_hoa_dich_so'); link('method.luc_hao', 'ghi_trong', 'book.tang_san_boc_dich');
  // Cổ thư: đoạn trích nối về nút sách
  const BOOK = { ttt: 'trich_thien_tuy', uhtb: 'uyen_hai_tu_binh', tmth: 'tam_menh_thong_hoi', tvdstt: 'tu_vi_dau_so_toan_thu', mhds: 'mai_hoa_dich_so' };
  for (const id of nodes.keys()) { const [k, b] = id.split('.'); if (k === 'cothu' && nodes.has('book.' + BOOK[b])) link(id, 'ghi_trong', 'book.' + BOOK[b]); }
  // Tử Vi
  for (const s of [...D03.major_stars_14.tu_vi_group_counterclockwise, ...D03.major_stars_14.thien_phu_group_clockwise]) for (const h of s.element.split('/')) link(starRef(s.name_vi), 'thuoc_hanh', 'hanh.' + slug(h));
  for (const [a, b] of [['Tả Phụ', 'Hữu Bật'], ['Văn Xương', 'Văn Khúc'], ['Thiên Khôi', 'Thiên Việt'], ['Kình Dương', 'Đà La'], ['Hỏa Tinh', 'Linh Tinh'], ['Địa Kiếp', 'Địa Không'], ['Lộc Tồn', 'Kình Dương'], ['Lộc Tồn', 'Thiên Mã'], ['Hồng Loan', 'Thiên Hỷ'], ['Hồng Loan', 'Đào Hoa'], ['Cô Thần', 'Quả Tú'], ['Long Trì', 'Phượng Các'], ['Tam Thai', 'Bát Tọa'], ['Ân Quang', 'Thiên Quý'], ['Thai Phụ', 'Phong Cáo'], ['Thiên Khốc', 'Thiên Hư'], ['Thiên Đức', 'Nguyệt Đức'], ['Thiên La', 'Địa Võng'], ['Tuần', 'Triệt'], ['Thái Dương', 'Thái Âm'], ['Tử Vi', 'Thiên Phủ'], ['Thiên Hình', 'Thiên Riêu'], ['Thiên Tài', 'Thiên Thọ'], ['Thiên Thương', 'Thiên Sứ'], ['Quốc Ấn', 'Đường Phù'], ['Thiên Quan', 'Thiên Phúc']]) link(starRef(a), 'cap_doi', starRef(b));
  const PAL = D03.palaces_clockwise_from_menh; PAL.forEach((p, i) => { if (i < 6) link('cung.' + p.id, 'xung_chieu', 'cung.' + PAL[i + 6].id); link('cung.' + p.id, 'tam_hop', 'cung.' + PAL[(i + 4) % 12].id); });
  Object.entries(D03.four_transformations_sihua.nam_phai_toan_thu).forEach(([c, t]) => { for (const k of ['loc', 'quyen', 'khoa', 'ky']) link(canRef(+c), 'hoa_thanh', starRef(t[k])); });
  for (const p of D07.tu_vi_toan_thu_12_classic_patterns) for (const n of [...CHINH_TINH, 'Kình Dương', 'Văn Xương', 'Lộc Tồn']) if ((p.trigger + p.name_vi).includes(n)) link('tvcach.' + p.id, 'gom_sao', starRef(n));
  for (const p of D16.patterns) for (const n of [...CHINH_TINH, 'Tả Phụ', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Thiên Khôi', 'Thiên Việt', 'Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp', 'Lộc Tồn', 'Thiên Mã']) if (p.trigger.includes(n)) link('tvcach.' + p.id, 'gom_sao', starRef(n));
  // Kinh Dịch
  for (const t of D10.trigrams) link(quaiRef(t.name_vi), 'thuoc_hanh', 'hanh.' + slug(t.element));
  for (const h of D10.hexagrams) { const id = 'que.' + pad(h.number), U = D10.trigrams[h.upper - 1], L = D10.trigrams[h.lower - 1], b = L.lines + U.lines; link(id, 'gom_quai', quaiRef(U.name_vi)); link(id, 'gom_quai', quaiRef(L.name_vi)); link(id, 'que_ho', hexFromLines(b.slice(1, 4) + b.slice(2, 5)).ref); }
  SCENES.slice(1).forEach((s, i) => link(sceneRef(SCENES[i]), 'canh_ke', sceneRef(s)));
  // Phương Tây
  for (const [a, b] of [['m06', 'c02'], ['m10', 'm21'], ['m13', 's10'], ['m15', 'm06'], ['m16', 's10'], ['m17', 'm18'], ['m18', 'm19'], ['m09', 's04'], ['m03', 'm04'], ['m02', 'm05'], ['p10', 'c10']]) link('tarot.' + a, 'lien_quan', 'tarot.' + b);
  const EX = { Sun: 0, Moon: 1, Mercury: 5, Venus: 11, Mars: 9, Jupiter: 3, Saturn: 6 }; D04.zodiac_signs.forEach((s, i) => { link('planet.' + s.classical_ruler.toLowerCase(), 'cai_quan', 'sign.' + s.id); if (s.modern_ruler !== s.classical_ruler) link('planet.' + s.modern_ruler.toLowerCase(), 'cai_quan', 'sign.' + s.id); link('sign.' + s.id, 'tu_nhien', 'house.' + (i + 1)); if (i < 6) { link('sign.' + s.id, 'doi_dien', 'sign.' + D04.zodiac_signs[i + 6].id); link('house.' + (i + 1), 'doi_dien', 'house.' + (i + 7)); } });
  for (const [p, i] of Object.entries(EX)) link('planet.' + p.toLowerCase(), 'pham_gia', 'sign.' + D04.zodiac_signs[i].id);
  link('num.11', 'lien_quan', 'num.2'); link('num.22', 'lien_quan', 'num.4'); link('num.33', 'lien_quan', 'num.6');
  // Ca đặc biệt, dễ nhầm
  for (const [c, l] of Object.entries({ mui_gio: ['lich.mui_gio'], gio_lich_su: ['lich.mui_gio'], gio_mat_troi: ['lich.gio_mat_troi', 'tru.hour'], gio_ty_muon: ['chi.ty', 'tru.day'], ngay_giao_tiet: ['lich.tiet_khi', 'tru.month'], sat_giao_tiet: ['lich.tiet_khi', 'tru.month'], lich_viet_trung: ['lich.am_lich', 'method.tu_vi'], thang_nhuan: ['lich.thang_nhuan', 'method.tu_vi'], tu_hoa: ['tv.tu_hoa', 'can.mau', 'can.canh', 'can.nham'], khoi_viet: ['sao.thien_khoi', 'sao.thien_viet', 'can.canh'], dieu_hau: ['goc.dieu_hau'], duong_doi: ['numidx.life_path', 'num.11', 'num.22', 'num.33'] })) l.forEach((x) => link('case.' + c, 'anh_huong', x));
  for (const [n, l] of Object.entries({ tam_hop: ['quanhe.tam_hop', 'aspect.trine'], luc_hop: ['quanhe.luc_hop', 'aspect.sextile'], that_sat: ['than.that_sat', 'sao.that_sat'], sao_hoa: ['sao.hoa_tinh', 'planet.mars'], nhat_nguyet: ['sao.thai_duong', 'sao.thai_am', 'planet.sun', 'planet.moon'], thien_tai: ['than.thien_tai', 'sao.thien_tai'], ngu_hanh_nguyen_to: ['hanh.moc', 'hanh.hoa', 'hanh.tho', 'hanh.kim', 'hanh.thuy', 'method.chiem_tinh'] })) l.forEach((x) => link('nham.' + n, 'de_nham', x));
  // Lĩnh vực: nối tới dữ kiện của từng trường phái theo bảng trong data/00
  const byName = Object.fromEntries(D02.ten_gods.map((g) => [g.name_vi, 'than.' + g.id])), EXTRA = { 'Tài tinh (Nam)': ['than.chinh_tai', 'than.thien_tai'], 'Quan/Sát (Nữ)': ['than.chinh_quan', 'than.that_sat'], 'Thực/Thương': ['than.thuc_than', 'than.thuong_quan'], 'Trụ Tháng': ['tru.month'], 'Trụ Năm': ['tru.year'], 'Trụ Giờ': ['tru.hour'], 'Chi Ngày (Cung Phu Thê)': ['tru.day'], 'Dịch Mã': ['thansat.dich_ma'], 'Lục Xung': ['quanhe.luc_xung'], 'Văn Xương Quý Nhân': ['thansat.van_xuong'], MC: ['west.mc'], IC: ['house.4'] };
  for (const d of T0.unified_life_domains) { const id = 'linhvuc.' + d.id, to = (x) => link(x, 've_linh_vuc', id);
    for (const s of d.bazi_signals) (EXTRA[s] || [byName[s] || (s === 'Đào Hoa' ? 'thansat.dao_hoa' : null)]).forEach((x) => x && to(x));
    for (const s of d.tuvi_signals) to(s.startsWith('Cung ') ? 'cung.' + PAL.find((p) => p.name_vi.startsWith(s.slice(5))).id : s.startsWith('Hóa ') ? 'hoa.' + slug(s.slice(4)) : nodes.has(starRef(s)) ? starRef(s) : null);
    for (const s of d.astrology_signals) (EXTRA[s] || [s.startsWith('House ') ? 'house.' + s.slice(6) : nodes.has('planet.' + s.toLowerCase()) ? 'planet.' + s.toLowerCase() : nodes.has('sign.' + s.toLowerCase()) ? 'sign.' + s.toLowerCase() : null]).forEach((x) => x && to(x));
    for (const s of d.numerology_signals) to('num.' + s); }
  const missing = [...new Set(edges.flatMap(([a, , b]) => [a, b]).filter((x) => !nodes.has(x)))];
  return { nodes: [...nodes.values()], edges, problems: { dup, missing } };
}
export const nodeBody = (n) => [...n.what, ...n.read.map((x) => 'Cách đọc: ' + x), ...n.note.map((x) => 'Lưu ý: ' + x), n.quote ? 'Nguyên văn: ' + n.quote : ''].filter(Boolean).join(' ');
void m12; void D11;
