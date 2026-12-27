# 17. Nhị Thập Bát Tú, Lục Hào, Kỳ Môn

Ba phần này thuộc Phương Đông. Lục Hào và Kỳ Môn dùng được mà không cần ngày sinh.

## 1. Nhị Thập Bát Tú

- **Ở đâu:** Xem theo ngày (một đoạn trong phần lịch chung) và Chọn ngày (tên sao, sách khen hay kiêng việc đang chọn, thêm ô lọc).
- **Cách tính:** `(JDN + 11) mod 28`, công thức có sẵn trong `data/09`. Khớp `lunar-javascript` cả 10.958 ngày từ 2000 đến 2029.
- **Khen hay kiêng:** rút từ bài ca hai mươi tám sao trong sách chọn ngày. Bốn nhóm việc: xây sửa, cưới hỏi, mở việc, mộ phần. Việc nằm ngoài bốn nhóm thì app không nói gì.
- **Bỏ đi:** các câu dọa trong nguyên văn.

## 2. Lục Hào có luận giải

Người xem chọn một trong 15 chuyện, tung xu, rồi nhận bài luận.

| Bước | App làm gì |
|---|---|
| Chọn hào chính (Dụng Thần) | Theo Bốc Phệ Chính Tông: việc làm xem Quan Quỷ, tiền xem Thê Tài, giấy tờ xem Phụ Mẫu, chính mình xem hào Thế |
| Không có hào ấy | Tìm ở hào hóa ra, rồi tới Phục Thần |
| Mạnh hay yếu | Tháng và ngày hỏi: sinh, khắc, xung, hợp, Nguyệt Phá, Tuần Không, ám động |
| Đỡ và cản | Nguyên Thần, Kỵ Thần, tham sinh quên khắc, hồi đầu sinh hoặc khắc, tiến, thoái |
| Quẻ | Thế và Ứng, lục xung, lục hợp |
| Khi nào rõ | Ngày gần nhất theo phép ứng kỳ phổ biến |

**Kiểm chứng:** 124 quẻ trong thiên Thập bát vấn đáp được dựng lại. 113 quẻ khớp từng hào, 11 quẻ còn lại lệch một, hai chữ ở bản chép hoặc do dòng ghi Phục Thần. Với 90 ca có lời đoán rõ hướng, app đọc cùng hướng ở **70 ca (78%)**.

Con số này chỉ cho biết app đọc giống sách tới đâu. Tôi đã chỉnh cách cộng điểm một lần sau khi nhìn chính 90 ca đó, và nhãn hướng do app gán từ lời sách, nên với ca mới tỷ lệ có thể thấp hơn. Nó **không** nói gì về việc quẻ có đúng ngoài đời hay không.

Ca mẫu nằm ở `data/18_luc_hao_ca_mau.json`.

## 3. Kỳ Môn chọn giờ và hướng

Người xem chọn một trong 8 việc và một ngày. App lập bàn cho 12 canh giờ, gợi ý tối đa ba giờ, và giải nghĩa từng hướng.

- **Phái:** bàn quay theo giờ (thời gia, chuyển bàn). Cung giữa gửi ở cung Khôn.
- **Định cục:** theo tiết khí thật và phù đầu (sách bổ). Ngày nào cách đặt nhuận cho cục khác thì app nói rõ.
- **Giờ Tý** từ 23 giờ tính sang ngày sau.
- **Không xét** ngày sinh, và không dùng phần binh trận trong sách.

**Kiểm chứng:** 13 ví dụ về trực phù, trực sử trong Kỳ Môn Pháp Khiếu, Thống Tông, Nguyên Linh Kinh khớp cả 13. Bốn ví dụ định cục có ghi ngày cũng khớp. Chưa có bộ kiểm cho **cả bàn** theo phái bàn quay: vị trí các cửa, sao và thần còn lại suy ra từ quy tắc xoay đều.

**Mức nghiêng:** mỗi hướng so với mọi hướng của 1.080 bàn, mỗi giờ so với mọi giờ. Điểm của từng cửa, thần, cách cục do app tự đặt.

## 4. Sửa ở đâu

| Phần | Phép tính | Lời |
|---|---|---|
| 28 Tú | `src/core/trachnhat.js` | `knowledge/luan/nhi-thap-bat-tu.txt` |
| Lục Hào | `src/core/kinhdich.js`, `src/luan/luc-hao.js` | `knowledge/luan/luc-hao.txt` |
| Kỳ Môn | `src/core/kymon.js`, `src/luan/ky-mon.js` | `knowledge/luan/ky-mon.txt` |

Chú giải cho chatbot: `knowledge/dong-chon-ngay-dich.md`, `knowledge/dong-ky-mon.md`. Sửa xong chạy `npm run build:kb`.
