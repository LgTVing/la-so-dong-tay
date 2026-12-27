# 16. Đánh giá bộ dữ liệu trong `data/external`

Đã xem 20 nguồn, 10.394 file, 165 MB. Kết quả: 6 nguồn đã đưa vào app hoặc dùng để kiểm tính, 4 nguồn đáng để dành, 10 nguồn trùng hoặc không nên dùng.

App **không đọc trực tiếp** `data/external`. Phần chọn dùng đã được viết lại vào `data/16`, `data/17` và `knowledge/luan/`, nên xóa thư mục này app vẫn chạy.

## 1. Đã dùng

| Nguồn | Dùng cho | Không lấy |
|---|---|---|
| `github/tuvi-mcp` (Apache-2.0) | Danh sách cách cục Tử Vi và điều kiện, sau khi so với Toàn Thư | Phần `binh_chu`: lời bình của tác giả hiện đại |
| `wikisource` (phạm vi công cộng) | Đối chiếu điều kiện cách cục trong Tử Vi Đẩu Số Toàn Thư, thơ mười can của Trích Thiên Tủy | |
| `hf/yeji-bazi-rules` (MIT) | 12 Thần Sát bổ sung | Các nhãn gây sợ như Huyết Nhận, Cô Loan, Tang Môn |
| `github/tu-vi-dau-so-research` (MIT) | Cách đọc nhiều cung cho một chuyện, nêu cả dấu hiệu nói ngược và độ chắc | |
| `github/bazi-qa` (MIT) | Chỉ để kiểm phần tính | Câu hỏi về đời thật của người có thật |
| `hf/cardmove…` (CC BY 4.0) | Chỉ để kiểm tiết khí và giờ mặt trời | 64 quẻ, vì app đã có |

### Kết quả kiểm tính

Chạy lại bằng `node tools/doi-chieu-ngoai.js`.

| Phần | Khớp |
|---|---|
| Bốn trụ, đại vận, cung Mệnh, 14 chính tinh (116 lá số) | 116/116 ở cả bốn phần |
| 24 tiết khí năm 2027 | 24/24 |
| Bốn trụ theo giờ mặt trời thật | 19/22 |

Ba ca lệch: một ca nằm sát ranh giới canh giờ, lệch 1 phút; một ca do quy ước đổi ngày lúc 23 giờ; một ca rơi vào giờ lặp lại khi hết giờ mùa hè.

**Lỗi tìm ra nhờ bộ này:** người sinh ở Hồng Kông, Đài Loan, Trung Quốc, Singapore, Malaysia trước đây bị tính theo âm lịch Việt Nam. Hai lịch lệch nhau ở vài năm, ví dụ Tết 1985. Đã sửa.

## 2. Để dành, có triển vọng

| Nguồn | Giá trị |
|---|---|
| `youngzs-xuanxue` (3.128 file) | Kho cổ thư lớn nhất. Đã dùng Bốc Phệ Chính Tông cho Lục Hào và các sách Kỳ Môn để kiểm bàn. Trong kho không có file giấy phép. Có Bốc Phệ Chính Tông, Tăng San Bốc Dịch, Dịch Ẩn, Kỳ Môn, Lục Nhâm. **Có lẫn sách hiện đại** như Thiên Lý Mệnh Cảo và nhiều sách y học, nên phải chọn từng cuốn |
| `kanripo-sanming-tonghui` | Tam Mệnh Thông Hội bản học thuật, tốt để trích nguyên văn |
| `renhuai-ziwei-doushu`, riêng `lib/ziwei/patterns*.ts` (MIT) | Luật cách cục viết chặt, dùng để kiểm chéo |
| `github/bazi-open-data` (CC BY 4.0) | Bảng tra nhỏ, dùng để kiểm chéo |

## 3. Không nên dùng

| Nguồn | Lý do |
|---|---|
| `hf/yeji-jami-consultation` | Ghi là hội thoại tư vấn, thật ra là bài đăng trên diễn đàn Hàn Quốc, có lời xúc phạm và chuyện riêng tư. **Đã chốt xóa** |
| `renhuai-ziwei-doushu`, phần Nghê Hải Hạ | Ghi chép bài giảng có bản quyền, lời đoán nặng và gây sợ. Chiếm phần lớn 92 MB. **Đã chốt xóa** |
| `for-bazi` (MIT) | Chỉ có 23–27 mục tóm tắt hiện đại. Trường `原文` là lời diễn lại, không có Thành/Bại/Cứu Ứng và không có 60 Nhật Trụ. **Không trích như cổ văn** |
| `renhuai…/lib/classics` | Ghi là nguyên văn Cốt Tủy Phú và Toàn Thư. Tôi không tìm thấy câu nào khớp với bản Wikisource, nên đừng trích như cổ văn |
| `hf/bazi-reasoning-100`, `hf/fortune-telling` | Do AI viết ra, nhiều câu khẳng định như "khắc vợ" |
| `github/starnum-research` | Trộn Đông với Tây, ngược với hướng tách hai trường phái |
| `hf/yeji-iching`, `github/bazi-reference-dataset`, `github/bazi-ziwei-calculator` | Trùng với phần app đã có |
| `hf/yeji-logic-docs`, `hf/arvestcv…` | Gần như không có dữ liệu |

## 4. Hướng nên phát triển

Xếp theo lợi ích so với công sức. **Đã làm: mục 1, 2 và 5**, xem [docs/17](17_nhi_thap_bat_tu_luc_hao_ky_mon.md). Còn lại: mục 3 và 4.

1. **Nhị Thập Bát Tú cho Xem theo ngày và Chọn ngày.** Nhỏ nhất. Dữ liệu nằm sẵn trong `data/09` nhưng app chưa dùng. Tôi đã so công thức với `lunar-javascript` từ 2000 đến 2029: khớp 10.958/10.958 ngày.
2. **Lục Hào có luận giải.** Lớn nhất về giá trị. App đã lập bảng Lục Hào, nhưng người xem phải tự chọn Dụng Thần. Có thể thêm: chọn chuyện muốn hỏi, app chỉ ra hào nào là Dụng Thần, hào nào đỡ, hào nào cản. Nguồn: Bốc Phệ Chính Tông, Tăng San Bốc Dịch.
3. **Trích nguyên văn cổ thư trong chatbot.** Nạp Trích Thiên Tủy, Toàn Thư, Tam Mệnh Thông Hội vào kho tra cứu, kèm bản dịch ý. Cần dịch và lọc câu nặng lời trước.
4. **So sánh các giờ sinh** cho người không nhớ giờ: đặt các canh giờ cạnh nhau để người xem tự đối chiếu, không chốt một giờ. *(Đổi hướng từ "gợi ý giờ sinh bằng mốc sự kiện", xem ticket T2-2.)*
5. **Kỳ Môn chọn giờ và hướng.** Để sau cùng. Nhiều phái tính khác nhau, và chưa có bộ kiểm độc lập trong dữ liệu này.

**Không nên làm:** dùng 555 câu hỏi của BaziQA để "luyện" app đoán đời người. Bộ đó có người thật, và chưa có gì cho thấy app đoán được sự kiện.

## 5. Đã thêm vào app

| Phần | Trước | Nay |
|---|---|---|
| Cách cục Tử Vi | 12 | 49, có ghi độ hiếm đo trên 20.000 lá số ngẫu nhiên |
| Thần Sát | 8 | 20, xếp theo trụ |
| Nhật Chủ theo mùa sinh | Không có | 40 đoạn, thêm mười bài thơ Trích Thiên Tủy có dịch ý |
| Chân dung sao ở Mệnh | Một nét chung | 14 sao: lúc thuận, lúc áp lực, khi gần gũi, khi làm việc |
| Vận đi qua từng cung | Một câu chung | 12 cung × 3 mức |
| Lĩnh vực | Hai môn đặt cạnh nhau | Thêm đối chiếu 3 đến 4 cung, phía nâng đỡ, phía cần để ý, độ chắc |

Lời văn đều do app tự viết. Ghi công nằm trong [README](../README.md).

### Chỗ các nguồn không khớp nhau

- Tử Phủ Đồng Cung: TuViMCP mô tả là ở Sửu hoặc Mùi. Theo cách an sao, hai sao này chỉ gặp nhau ở Dần hoặc Thân. App theo cách an sao.
- Nguyệt Sinh Thương Hải: TuViMCP xét cung Mệnh, Toàn Thư xét cung Điền Trạch. App theo Toàn Thư.
- Tham Hỏa, Văn Quế Văn Hoa: TuViMCP nhận cả khi sao chỉ chiếu về. App chỉ nhận khi các sao cùng ngồi ở Mệnh, nên ít lá số có hơn.
- Độ chắc và cách đếm dấu hiệu ở phần lĩnh vực là do app tự đặt, sách không cho con số.
