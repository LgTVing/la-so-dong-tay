# 10. Báo cáo kiểm tra dữ liệu

Ngày kiểm tra: 27/12/2026. Phạm vi: 8 file trong `data/` và tài liệu 01–09 trong `docs/`, gồm cả phần cổ thư phương Đông mới thêm (`data/07`). Dữ liệu 00–07 được giữ nguyên. Các chỗ lệch được xử lý thành ca đặc biệt trong `data/08_special_cases.json`, chỉ bật với người mà kết quả thật sự khác.

## 1. Kết luận

**Phần công thức tính toán đúng.** Các bảng Can Chi và công thức an sao có trong file đều khớp thư viện đối chiếu.

**Phần chưa ổn nằm ở năm chỗ:** giờ và lịch của người Việt sinh trước 1975, một ô sai trong bảng Tứ Hóa, bảng Điều Hầu bị rút gọn quá mức, mô hình chấm điểm bị lệch, và các bảng được nhắc tới nhưng chưa có dữ liệu.

## 2. Những phần đã xác nhận đúng

| Nội dung | Cách kiểm tra | Kết quả |
|---|---|---|
| 60 Hoa Giáp Nạp Âm, Tàng Can | So toàn bộ với `lunar-javascript` 1.8.1 | 0 sai lệch |
| 4 trụ Bát Tự (Ngũ Hổ Độn, Ngũ Thử Độn, ngày theo JDN) | 20.000 ngày giờ ngẫu nhiên, 1930–2040 | 0 sai lệch |
| Tử Vi: 12 cung, Cục, 14 chính tinh, 12 phụ tinh, Tứ Hóa mặc định, đại hạn, tiểu hạn, lưu niên, lưu nguyệt, lưu nhật | 3.000 lá số ngẫu nhiên, so với `iztro` 2.7.1 | 0 sai lệch |
| Công thức Cung Mọc (ASC) | 2.000 thời điểm và địa điểm, tính lại độ cao trên đường chân trời | Luôn nằm đúng chân trời Đông |
| Phương trình thời gian (EoT) | So với `astronomy-engine` 2.1.19 | Sai tối đa 0,98 phút |
| 12 Trực và 12 thần Hoàng Đạo, Hắc Đạo (`data/07`) | So 7.305 ngày, 2015–2034, với `lunar-javascript` | 0 sai lệch |
| Tuần Không (`data/07`) | Đủ 60 Hoa Giáp | 0 sai lệch |
| Tổng trọng số các môn, cả hai preset | Cộng lại | Đều bằng 1 |

Đối chiếu này chứng minh dữ liệu **khớp cách tính phổ biến**, không chứng minh lời dự báo là đúng. Các bảng xung, hợp, hình, hại, phá, vòng Trường Sinh và 7 bảng Thần Sát còn lại tôi rà bằng mắt, không chạy máy.

## 3. Lỗi cần sửa trước khi viết code

### 3.1. Tứ Hóa can Canh trong bảng `bac_phai_trung_chau` bị sai

- **Hiện tại:** `data/03`, can 6: Khoa = Thiên Phủ, **Kỵ = Thái Âm**.
- **Vấn đề:** bảng này ghép nửa của phái này với nửa của phái khác. Cả ba nguồn tôi đọc đều ghi Trung Châu (Vương Đình Chi) là Dương – Vũ – Phủ – **Đồng**. Không nguồn nào ghép Phủ Khoa với Âm Kỵ.
- **Sửa:** đổi `ky` thành `Thiên Đồng`.

Tên bảng cũng cần đổi, vì "Bắc phái" và "Trung Châu" là hai bảng khác nhau:

| Nguồn | Mậu (Khoa/Kỵ) | Canh (Khoa/Kỵ) | Nhâm (Khoa/Kỵ) |
|---|---|---|---|
| Bản thông dụng (**đang là mặc định của bạn**) | Hữu Bật / Cơ | Thái Âm / Đồng | Tả Phụ / Vũ |
| Toàn Thư 全書, nguyên văn trên Wikisource | Hữu Bật / Cơ | Thái Âm / Đồng | Thiên Phủ / Vũ |
| Một số bản khắc và Mân phái (theo blog) | Hữu Bật / Cơ | Đồng / Thái Âm | Thiên Phủ / Vũ |
| Trung Châu (Vương Đình Chi) | Thái Dương / Cơ | Thiên Phủ / Đồng | Thiên Phủ / Vũ |
| Bắc phái | Hữu Bật / Cơ | Đồng / Thiên Tướng | Tả Phụ / Vũ |

**Đính chính:** bản đầu của báo cáo này nói bảng mặc định của bạn không phải Toàn Thư, dựa theo ba blog. Sau đó tôi đọc nguyên văn: câu cho can Canh là 日武陰同, **đúng như bảng của bạn**. Chỉ can Nhâm khác ở Hóa Khoa (nguyên văn lấy Thiên Phủ, bảng của bạn lấy Tả Phụ).

Cách an Khôi Việt, Hỏa Tinh, Linh Tinh, Triệt trong nguyên văn cũng khớp với engine. Riêng tháng nhuận, nguyên văn tính sang tháng sau, còn app mặc định chia ở ngày 15.

### 3.2. Mặc định UTC+7 sai với nhiều người sinh trước 13/06/1975

`docs/07` mục 2 và `data/00` coi Việt Nam luôn là UTC+7. Thực tế:

| Thời gian | Khu vực | Giờ chính thức |
|---|---|---|
| 31/12/1942 – 13/03/1945 | Đông Dương | UTC+8 |
| 14/03/1945 – 01/09/1945 | Đông Dương | UTC+9 |
| 1947 – 1954 | Tùy vùng kiểm soát | UTC+7 hoặc UTC+8, không chắc chắn |
| 01/07/1955 – 31/12/1959 | Miền Nam | UTC+7 (báo Tiền Phong ghi khác) |
| **01/01/1960 – 12/06/1975** | **Miền Nam** | **UTC+8** |

**Ví dụ:** sinh 09:20 ngày 10/03/1970 tại Sài Gòn. Tính đúng UTC+8 thì trụ giờ là **Mậu Thìn**, tính nhầm UTC+7 thì ra **Kỷ Tỵ**.

**Sửa:**
- Chọn múi giờ theo **nơi sinh và ngày sinh**, không dùng hằng số 7.
- `Asia/Ho_Chi_Minh` của IANA đã có lịch sử miền Nam. Miền Bắc trước 1975 cần bảng riêng, vì IANA không tách Hà Nội trong bộ dữ liệu chuẩn.
- Giai đoạn 1945–1955: hỏi người dùng và hiện cả hai kết quả.

### 3.3. Âm lịch Việt Nam và Trung Quốc lệch nhiều hơn tài liệu mô tả

`docs/01` và `docs/07` ghi "lệch 1 ngày, ví dụ 1985". Tôi dựng lại cả hai lịch cho 1950–2039:

- 4,06% số ngày có ngày âm khác nhau (1.334 trên 32.872 ngày).
- 245 ngày **khác hẳn tháng âm**, tập trung ở cuối 1984 – đầu 1985 (149 ngày) và 1987 (59 ngày).
- Tết 1985 lệch **một tháng**: Việt Nam 21/01, Trung Quốc 20/02. Việt Nam nhuận tháng 2 năm 1985, Trung Quốc nhuận tháng 10 năm 1984.
- Năm 1987: Việt Nam nhuận tháng 7, Trung Quốc nhuận tháng 6.

**Ví dụ:** sinh 10/02/1985 thì theo lịch Việt Nam là 21 tháng Giêng năm **Ất Sửu**, theo lịch Trung Quốc là 21 tháng Chạp năm **Giáp Tý**. Hai lá số Tử Vi khác nhau hoàn toàn.

**Còn phải quyết định:** lịch UTC+7 được miền Bắc áp dụng từ 1968. Tết Mậu Thân 1968 miền Bắc ăn ngày 29/01, miền Nam ngày 30/01. Vì vậy câu "bắt buộc UTC+7" trong C10 chưa đúng với người sinh miền Nam trước 1975 hoặc sinh trước 1968. Tôi đề xuất: mặc định theo lịch đang dùng tại nơi và thời điểm sinh, kèm nút xem theo lịch còn lại.

### 3.4. Dùng thẳng thư viện sẽ ra sai cho người Việt

`docs/08` khuyên dùng trực tiếp. Tôi đã thử:

| Thư viện | Lỗi khi dùng thẳng |
|---|---|
| `lunar-javascript` | Giờ tiết khí tính theo Bắc Kinh. Sinh sau Lập Xuân 2027 30 phút (giờ Việt Nam) vẫn bị trả về **Bính Ngọ** thay vì Đinh Mùi. |
| `iztro` (`bySolar`) | Dùng âm lịch Trung Quốc, nên ngày 10/02/1985 ra năm Giáp Tý. |
| `iztro` (`byLunar`) | Khai tháng 2 nhuận 1985 của Việt Nam thì **không báo lỗi**, âm thầm trả về tháng 2 thường. |

**Sửa:** tự viết engine từ công thức trong `data/` (đã kiểm chứng ở mục 2), chỉ dùng hai thư viện này để đối chiếu khi chạy test.

### 3.5. Nhãn dự báo che mất đúng trường hợp cần cảnh báo

Trong `data/00`, phần `interpretation_quadrants`:

- **Mất thông tin:** nhãn "Cân Bằng & Chuyển Tiếp" không xét biến động. Khi các môn trái chiều mạnh, điểm trung bình thường bị kéo về gần 0 và rơi vào nhãn này. Đây là điều `docs/07` mục 12 yêu cầu phải tránh.
- **Hở một giá trị:** điểm đúng bằng −20 không thuộc nhãn nào.
- **Ngưỡng không khớp:** `data/00` dùng 45, còn `data/06` (C12) và `docs/07` dùng 55.
- **Gộp hai ý khác nhau:** `volatility_index` trộn "cuộc sống có nhiều biến động" với "các môn không đồng ý với nhau". Ý thứ hai là **độ tin cậy**, phải tách riêng.

Công thức thay thế nằm ở [11_thiet_ke_app.md](11_thiet_ke_app.md) mục 6.

### 3.6. `docs/03` mục 2.3 còn sót công thức sai

Đoạn đầu ghi an 12 cung theo `menh_idx - k` rồi liệt kê Phụ Mẫu, Phúc Đức… Công thức này **ngược chiều**. Phía dưới có đoạn tự sửa ("Khoan! Kiểm tra lại chiều!") thành `menh_idx + k`, và `data/03` cũng đúng. Người đọc lướt sẽ chép nhầm bản sai. Nên xóa đoạn nháp ở mục 2.2 và 2.3.

### 3.7. Bảng Điều Hầu gộp theo mùa làm sai nội dung sách

`data/07` rút Cùng Thông Bảo Giám từ 12 tháng xuống 4 mùa. Tôi đối chiếu ba can Giáp, Đinh, Nhâm với nguyên văn trên Wikisource. Trong cùng một mùa, sách khuyên khác nhau theo từng tháng:

| Can ngày, mùa | `data/07` | Nguyên văn |
|---|---|---|
| Giáp, xuân | Bính, Quý | Chỉ đúng tháng Giêng. Tháng 2 và 3 lấy **Canh** đứng đầu, bảng không có Canh |
| Giáp, đông | Bính, Đinh, Mậu | Cả ba tháng dùng **Canh và Đinh** là chính, bảng thiếu Canh |
| Nhâm, xuân | Canh, Bính, Mậu | Tháng 2 dùng Mậu, Tân, và nói rõ **không dùng Bính** |
| Nhâm, hạ | Nhâm, Canh, Quý | Tháng 6 dùng Tân, Giáp |

**Đã làm:** lập lại bảng đủ 10 can × 12 tháng từ nguyên văn, kèm câu gốc cho từng ô, đặt trong `data/08`. So với bảng theo mùa: 39 trên 120 ô bị thiếu ít nhất một can, trong đó 12 ô thiếu hẳn can được sách nhắc đầu tiên.

`docs/09` còn ghi mùa đông "luôn cộng điểm ưu tiên cho Hỏa". Câu này trái với chính bảng của bạn: Đinh sinh mùa đông dùng Giáp, Canh.

### 3.8. Trạch Nhật không nên có trọng số trong dự báo tháng

- **Không mang thông tin:** điểm từng ngày dao động mạnh (độ lệch chuẩn 16,1), nhưng trung bình cả tháng gần như không đổi (độ lệch chuẩn 0,9). Trọng số 10–15% trong `next_month` chỉ làm loãng kết quả.
- **Giống nhau cho mọi người:** Trực và Hoàng Đạo không phụ thuộc ngày sinh.
- **Đếm trùng:** ngày Phá chính là ngày xung chi tháng, thứ Bát Tự đã tính ở lưu nhật.
- **Tự mâu thuẫn:** `data/07` giới hạn tối đa 15%, nhưng `data/00` cho 20% khi thiếu giờ sinh.

**Sửa:** chỉ dùng Trạch Nhật để **xếp hạng ngày** (tuần tới, chọn ngày tốt), không cộng vào điểm lĩnh vực.

## 4. Mô hình chấm điểm bị lệch

Các con số dưới đây làm app "nói tốt" hoặc "nói xấu" một cách hệ thống, dù từng công thức riêng lẻ không sai.

| Chỗ lệch | Số đo được | Hậu quả |
|---|---|---|
| Thần số học `opportunity_bias` | Trung bình số 1–9 là **+17,8**, thấp nhất chỉ −10 | Không bao giờ chạm mức −20 để báo xấu |
| Tứ Hóa `score_delta` | Cộng cả bốn được **+35** | Lá số nào cũng được cộng điểm sẵn |
| Trạch Nhật (Trực + Hoàng Đạo) | Trung bình **+5,3**, thang chỉ ±30 | Lệch nhẹ về tốt và khác thang với các môn ±100 |
| Ngưỡng vượng suy Bát Tự | 40.000 lá số: 48% dưới 42, chỉ 21% trên 58. Trung bình 43,5 | Người "thân nhược" nhiều hơn gấp đôi "thân vượng" |
| Trọng số Thần số học khi thiếu giờ | 35%, **ngang Bát Tự** | Năm Cá Nhân chỉ có 9 giá trị mà quyết định hơn một phần ba kết quả |

Ngưỡng Bát Tự lệch vì chỉ 2 trong 5 hành (Ấn và Tỷ) được tính là trợ lực, nên điểm trung bình tự nhiên khoảng 43,5 chứ không phải 50.

**Sửa:** hiệu chuẩn mọi điểm theo một quần thể giả lập (tài liệu 11, mục 6.1), không chỉnh tay từng số.

## 5. Dữ liệu được nhắc tới nhưng chưa có

| Thiếu | Nơi nhắc tới |
|---|---|
| **Hỏa Tinh, Linh Tinh**. `docs/03` ghi "xem trong JSON" nhưng JSON không có | `docs/03` mục 5.1, "Lục Sát Tinh" trong `data/00` |
| Đào Hoa, Hồng Loan, Thiên Hỷ (Tử Vi) | `data/00`, lĩnh vực tình cảm |
| Thần Sát Bát Tự: bảng đã có trong `data/07`, nhưng chưa nói tra theo **chi năm hay chi ngày**, và chưa gán lĩnh vực | `data/00`, `data/07` |
| Độ sáng của sao (miếu, vượng, đắc, hãm), Tuần, Triệt | Nhiều cách cục trong `data/07` ghi điều kiện "đắc/miếu" nên **chưa chạy được**. Bỏ điều kiện này thì Sát Phá Tham và Phủ Tướng mỗi cách chiếm tới 25% số lá |
| Điều kiện cách cục ở dạng máy đọc được. Hiện `trigger` là câu văn | `data/07`, 12 cách Tử Vi |
| Luật Tòng cách và Chuyên vượng. Bảng Điều Hầu đã có nhưng cần làm lại (mục 3.7) | `docs/02` mục 4 |
| **Mai Hoa**: chưa có file JSON, chưa có 64 quẻ. Điểm −2 đến +2 chưa đổi sang thang ±100 | Chiếm 5–15% trọng số trong `data/00` |
| Đỉnh Cao, Thử Thách, chỉ số tên | Có công thức trong `docs/06`, chưa có trong `data/05` |
| Lời luận giải cho từng sao, từng thần, từng góc chiếu | Chưa có ở đâu |

## 6. Mâu thuẫn giữa các file

**Bảng lĩnh vực lệch 60 chỗ.** `data/00` và `data/02`–`05` gán lĩnh vực khác nhau cho cùng một tín hiệu. Lệch nhiều nhất là sự nghiệp (15 chỗ) và tình cảm (9 chỗ). Ví dụ:
- Thương Quan: `data/00` tính cho tài chính, `data/02` thì không.
- Số 9: `data/00` tính cho sức khỏe, `data/05` thì không.
- Thiên Tài và Thất Sát: `data/00` tính cho tình cảm, `data/02` thì không.

Nên giữ **một** bảng duy nhất, các file khác chỉ tham chiếu.

**Tình cảm chưa xét giới tính.** `data/02` gán Chính Tài và Chính Quan vào tình cảm cho mọi người. `data/00` ghi đúng truyền thống: Tài cho nam, Quan/Sát cho nữ.

**Các chỗ nhỏ:**

| Vị trí | Vấn đề | Sửa |
|---|---|---|
| `data/00` `required` | Bắt buộc giới tính, trong khi input của bạn chỉ có ngày sinh | Để tùy chọn, chỉ cần cho đại vận và đại hạn |
| `data/00` schema | `format: "YYYY-MM-DD"` và `nullable` không phải JSON Schema chuẩn | `format: "date"`, `type: ["string","null"]` |
| C02, mốc 20 phút | Giờ mặt trời ở Việt Nam lệch từ −25,6 đến +34,3 phút. Tại Quy Nhơn, 13,5% ca đổi canh giờ **không** được cảnh báo | Cảnh báo khi hai cách tính ra canh khác nhau |
| `docs/05` mục 4.3 | "Trọng số gấp đôi (×1.5)" | Chọn một: 1,5 |
| `docs/05` và `data/04` | Orb sao ngoài là 1,5° trong docs, 2,5° trong JSON | Thêm orb riêng theo hành tinh |
| `docs/06` mở đầu | Gọi 11, 22, 33 là "Số Chủ Đạo". Ở Việt Nam, "số chủ đạo" thường là số đường đời | Gọi là "Số Bậc Thầy" |
| `data/06` C09 | Chưa có cách tính của David Phillips (số 10, 22/4), vốn phổ biến ở Việt Nam | Thêm làm một phái |
| Mai Hoa cho dự báo năm | `docs/04` ghi 0%, preset `eastern_priority` cho 5–10% | Bỏ khỏi điểm năm |
| `data/07`, thứ tự 5 bước Bát Tự | Chỉ nói thứ tự xét, không nói **bên nào thắng** khi kết quả trái nhau | Dùng quy tắc ở tài liệu 11, mục 5.2 |
| `docs/09` mục 4.3 | Đặt một câu trong ngoặc kép như trích nguyên văn Hiệp Kỷ Biện Phương Thư, không ghi quyển hay chương | Tìm nguồn, hoặc bỏ ngoặc kép |
| `data/07`, Thái Ất Thần Kinh | Ghi tác giả là Nguyễn Bỉnh Khiêm. Các bài tôi đọc kể rằng ông **được trao** bộ sách này | Thêm "tương truyền" |
| Thiên Khôi, Thiên Việt can Canh | Bảng dùng Sửu/Mùi. Tân Biên dùng Ngọ/Dần ("Canh Tân phùng Mã Hổ") | Thêm tùy chọn phái |
| `docs/04`, hằng số `K_user` | Không có trong Mai Hoa cổ điển, chỉ chia người dùng thành tối đa 12 nhóm | Ghi rõ là cách riêng của app |

## 7. Đã xử lý thế nào

| Vấn đề | Cách xử lý trong app |
|---|---|
| Múi giờ, âm lịch, giờ mặt trời, tháng nhuận, Tứ Hóa, Khôi Việt, Điều Hầu | Ca đặc biệt trong `data/08`, chỉ hiện khi kết quả khác |
| Chấm điểm bị lệch, nhãn dự báo, trọng số Đông Tây | Bỏ hẳn. App không còn điểm tổng |
| Hỏa Tinh, Linh Tinh, Tuần, Triệt, 35 phụ tinh, độ sáng sao | Đã có, trong engine và `data/09` |
| 64 quẻ, Mai Hoa, Lục Hào | Đã có, `data/10` |
| Chú giải cho mọi dữ kiện | Đã có, thư mục `knowledge/` |
| Luật Tòng cách, Chuyên vượng | **Chưa có** |

### Thứ tự sửa ban đầu (giữ lại để tham khảo)

1. Sửa ô Tứ Hóa Canh, xóa đoạn nháp trong `docs/03`, làm lại bảng Điều Hầu 120 ô.
2. Thêm bảng múi giờ lịch sử và quy tắc chọn âm lịch.
3. Gộp bảng lĩnh vực về một chỗ, thêm điều kiện giới tính.
4. Thay mô hình điểm và nhãn.
5. Bổ sung Hỏa Tinh, Linh Tinh, độ sáng sao, Tuần, Triệt, rồi mới viết luật cách cục.

## Nguồn

- Tứ Hóa các phái: [Hiệp hội Tử Vi Đẩu Số (blog)](https://qqqtseng.pixnet.net/blog/posts/9292852613), [bảng so sánh các bản](https://abonk68.pixnet.net/blog/posts/11401252024), [tradiculture.com](https://tradiculture.com/ziweisihuabiaowanzhengjiexi/), [紫微斗數全書, Wikisource](https://zh.wikisource.org/zh-hant/%E7%B4%AB%E5%BE%AE%E6%96%97%E6%95%B8%E5%85%A8%E6%9B%B8/%E5%85%A8%E8%A6%BD)
- Múi giờ: [Time in Vietnam, Wikipedia](https://en.wikipedia.org/wiki/Time_in_Vietnam) (trang này tự ghi là thiếu trích dẫn), [Tiền Phong](https://tienphong.vn/xa-hoi/8102/Truoc-nam-1975-Viet-Nam-su-dung-2-mui-gio.html)
- Tết 1968: [RFA](https://www.rfa.org/vietnamese/in_depth/tet-offensive-68-01252018131420.html), [Tet Offensive, Wikipedia](https://www.wikipedia.com/wiki/Tet_Offensive)
- Điều Hầu: [窮通寶鑑, Wikisource](https://zh.wikisource.org/zh-hant/%E7%A9%B7%E9%80%9A%E5%AE%9D%E9%89%B4)
- Thái Ất Thần Kinh: [Báo Pháp luật](https://baophapluat.vn/dieu-chua-biet-ve-nha-tien-tri-so-mot-cua-viet-nam-post181677.html)
- Quy ước đang dùng ở Việt Nam: [huyenco.vn](https://huyenco.vn/tu-vi)
- Trang gốc về âm lịch của Hồ Ngọc Đức hiện trả lỗi 404 nên tôi không đọc được. Phần âm lịch ở trên là tự tính lại.
