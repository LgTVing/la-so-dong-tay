// Đo chất lượng truy hồi. Mỗi câu hỏi có vài nút đúng, viết tay trước khi chỉnh tham số.
import { KnowledgeBase } from '../src/rag/search.js';

export const CASES = [
  ['Nhật Chủ là gì', ['bt.nhat_chu']], ['nhat chu la gi', ['bt.nhat_chu']], ['Hóa Kỵ có phải lúc nào cũng xấu không', ['hoa.ky']], ['sao Phá Quân nói lên điều gì', ['sao.pha_quan']],
  ['Thất Sát nghĩa là gì', ['than.that_sat', 'sao.that_sat', 'nham.that_sat']], ['cung mệnh không có sao chính thì sao', ['tv.vo_chinh_dieu']], ['tại sao app khác ra trụ giờ khác', ['case.gio_mat_troi', 'case.gio_lich_su', 'lich.gio_mat_troi']],
  ['tôi sinh lúc 11 giờ rưỡi đêm thì tính ngày nào', ['case.gio_ty_muon']], ['sinh ở Sài Gòn năm 1968 có bị lệch giờ không', ['case.gio_lich_su', 'lich.mui_gio']], ['âm lịch Việt Nam với Trung Quốc có giống nhau không', ['case.lich_viet_trung', 'lich.am_lich']],
  ['tam hợp 120 độ khác tam hợp tuổi thế nào', ['nham.tam_hop', 'aspect.trine', 'quanhe.tam_hop']], ['góc vuông trong bản đồ sao', ['aspect.square']], ['rising sign là gì', ['west.asc']], ['sao thủy nghịch hành', ['west.retrograde', 'planet.mercury']],
  ['năm cá nhân số 7 nghĩa là gì', ['num.7', 'numidx.personal_year']], ['số đường đời tính như thế nào', ['numidx.life_path']], ['vì sao có chỗ ghi số 22 chỗ ghi số 4', ['num.22', 'case.duong_doi', 'numidx.phillips', 'numidx.life_path']], ['biểu đồ ngày sinh thiếu số', ['numidx.grid']],
  ['ngày hoàng đạo là gì', ['tn.hoang_dao']], ['ngày nào nên khai trương', ['truc.khai', 'truc.thanh', 'method.trach_nhat', 'truc.man', 'tn.hoang_dao']], ['trực phá có nên cưới không', ['truc.pha']], ['gieo quẻ bằng đồng xu', ['lh.gieo_xu', 'method.luc_hao']],
  ['quẻ Thủy Lôi Truân', ['que.03']], ['thể khắc dụng', ['mh.the_khac_dung', 'mh.the_dung']], ['đại vận mười năm tính ra sao', ['bt.dai_van', 'tv.dai_han']], ['Dụng Thần chọn theo cách nào', ['bt.dung_than', 'goc.cach_cuc', 'goc.phu_uc', 'goc.dieu_hau']],
  ['mùa đông sinh ra có cần hỏa không', ['goc.dieu_hau']], ['Giáp sinh tháng Tý', ['dieuhau.giap.ty']], ['chuyện công việc xem ở đâu', ['linhvuc.career', 'cung.quan_loc', 'house.10']], ['đường tình duyên', ['linhvuc.love_relationships', 'cung.phu_the', 'house.7', 'sao.hong_loan']],
  ['xem tiền bạc', ['linhvuc.finance', 'cung.tai_bach', 'house.2', 'than.chinh_tai']], ['app này có chính xác không', ['app.nguyen_tac']], ['sao không gộp đông với tây lại', ['app.hai_truong_phai']], ['hai bên nói trái nhau thì tin ai', ['app.khi_khac_nhau']],
  ['Kình Dương ở mệnh', ['sao.kinh_duong']], ['tuần triệt có tác dụng gì', ['sao.tuan', 'sao.triet']], ['độ sáng miếu hãm', ['tv.do_sang']], ['Saturn return', ['planet.saturn']], ['mặt trăng ở bọ cạp', ['planet.moon', 'sign.scorpio']], ['nhà 8 trong chiêm tinh', ['house.8']],
  ['người mệnh Đại Lâm Mộc', ['napam.dai_lam_moc']], ['Tý Ngọ xung nhau', ['quanhe.luc_xung', 'chi.ty', 'chi.ngo']], ['dich ma nghia la gi', ['thansat.dich_ma']], ['cung tat ach', ['cung.tat_ach']], ['tháng nhuận an sao tử vi sao', ['case.thang_nhuan', 'lich.thang_nhuan']], ['hay đi xa và đổi chỗ ở', ['linhvuc.change_travel', 'thansat.dich_ma', 'sao.thien_ma', 'cung.thien_di', 'house.9']],
];
// Hạng nền của 46 câu trên, đo trước khi nạp cổ thư (2026-12-28). Câu không ghi ở đây có hạng nền 1.
export const BASE_RANK = { 'tại sao app khác ra trụ giờ khác': 2, 'tôi sinh lúc 11 giờ rưỡi đêm thì tính ngày nào': 2, 'góc vuông trong bản đồ sao': 2, 'hai bên nói trái nhau thì tin ai': 2, 'cung mệnh không có sao chính thì sao': 5 };
// Câu hỏi cổ thư (A1–A9 của ticket T3-1), viết trước khi nạp.
export const CO_THU = [
  ['nguyên văn Trích Thiên Tủy nói gì về trung hòa', ['cothu.ttt.trung_hoa']], ['Trích Thiên Tủy bàn về suy vượng câu gốc là gì', ['cothu.ttt.suy_vuong']], ['nguyên văn Trích Thiên Tủy về nguyệt lệnh đề cương', ['cothu.ttt.nguyet_lenh']],
  ['Trích Thiên Tủy nói gì về hàn noãn', ['cothu.ttt.han_noan']], ['Uyên Hải Tử Bình lấy ngày làm chủ câu gốc là gì', ['cothu.uhtb.nhat_vi_chu']], ['Tam Mệnh Thông Hội kể nguồn gốc nạp âm thế nào', ['cothu.tmth.nap_am']],
  ['Tử Vi Đẩu Số Toàn Thư nguyên văn về mệnh thân hạn', ['cothu.tvdstt.menh_than_han']], ['nguyên văn Mai Hoa Dịch Số về thể dụng', ['cothu.mhds.the_dung']], ['能識中和之正理', ['cothu.ttt.trung_hoa']],
];
const CONFIG ={ 'Chỉ vector': { vector: true }, 'Chỉ từ khóa': { keyword: true }, 'Vector + từ khóa': { vector: true, keyword: true }, '+ nhận diện thuật ngữ': { vector: true, keyword: true, entity: true }, '+ đồ thị (bản dùng thật)': { vector: true, keyword: true, entity: true, graph: true } };
if (process.argv[1]?.endsWith('rag-eval.js')) {
const kb = new KnowledgeBase(), rows = [];
for (const [label, set] of [['câu hỏi', CASES], ['câu cổ thư', CO_THU]]) {
rows.length = 0;
for (const [name, use] of Object.entries(CONFIG)) {
  let h1 = 0, h5 = 0, mrr = 0, cover = 0; const miss = [], t0 = performance.now();
  for (const [q, want] of set) { const r = (await kb.search(q, { use })).all.map((x) => x.id), i = r.findIndex((x) => want.includes(x)); if (i === 0) h1++; if (i >= 0 && i < 5) h5++; else miss.push(q); if (i >= 0) mrr += 1 / (i + 1); cover += want.filter((w) => r.slice(0, 12).includes(w)).length / want.length; }
  const n = set.length; rows.push({ 'Cách tìm': name, 'Đúng ở hạng 1': (100 * h1 / n).toFixed(0) + '%', 'Đúng trong 5': (100 * h5 / n).toFixed(0) + '%', MRR: (mrr / n).toFixed(2), 'Đủ ý trong 12': (100 * cover / n).toFixed(0) + '%', 'ms/câu': ((performance.now() - t0) / n).toFixed(0) }); if (process.argv.includes('-v')) console.log(name, 'trượt:', miss);
}
console.log(`${set.length} ${label}`); console.table(rows);
}
}
