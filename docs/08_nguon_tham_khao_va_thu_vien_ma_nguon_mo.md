# 08. Danh Mục Tài Liệu Uy Tín, Thư Viện Mã Nguồn Mở & Hướng Dẫn Bản Quyền

Tài liệu này phân loại rõ ràng **3 tầng nguồn dữ liệu** để bạn xây dựng app vừa **chuẩn học thuật**, vừa **an toàn pháp lý tuyệt đối**.

---

## 1. Tầng 1: Cổ Thư Kinh Điển (Public Domain — Được Tự Do Khai Thác Nguyên Lý)

Các tác phẩm cổ điển dưới đây đã hết thời hạn bảo hộ bản quyền (hàng trăm đến hàng nghìn năm tuổi). Các thuật toán, bảng tra, nguyên lý gốc thuộc phạm vi công cộng (Public Domain); *tuy nhiên lưu ý: nếu bạn dùng một **bản dịch tiếng Việt hiện đại** cụ thể, phần lời văn dịch đó vẫn thuộc bản quyền dịch giả/NXB — hãy tự viết lại diễn giải hoặc xin phép NXB.*

| Hệ Thống | Tác Phẩm Kinh Điển | Tác Giả / Niên Đại | Giá Trị Học Thuật |
| :--- | :--- | :--- | :--- |
| **Bát Tự (Tử Bình)** | *Uyên Hải Tử Bình (淵海子平)* | Từ Tử Bình / Từ Đại Thăng (Đời Tống) | Đặt nền móng Nhật Chủ, Thập Thần, Đại Vận |
| **Bát Tự (Tử Bình)** | *Trích Thiên Tủy (滴天髓)* | Lưu Bá Ôn (truyền) / Nhậm Thiết Tiều chú (Đời Thanh) | Đỉnh cao về cân bằng khí thế, vượng suy, Dụng Thần |
| **Bát Tự (Tử Bình)** | *Tử Bình Chân Thuyên (子平真詮)* | Thẩm Hiếu Chiêm (Đời Thanh) | Chuẩn mực nhất về Cách Cục & Nguyệt Lệnh |
| **Bát Tự (Tử Bình)** | *Cùng Thông Bảo Giám (窮通寶鑑)* | Dư Xuân Đài (Đời Thanh) | Chuẩn mực về Điều Hầu (nóng/lạnh theo 12 tháng) |
| **Tử Vi Đẩu Số** | *Tử Vi Đẩu Số Toàn Thư (紫微斗數全書)* | Trần Đoàn (truyền) / La Hồng Tiên tập (Đời Minh) | Bản gốc an sao, Cục, 14 chính tinh, Tứ Hóa Nam Phái |
| **Kinh Dịch / Mai Hoa** | *Chu Dịch (周易)* & *Mai Hoa Dịch Số (梅花易數)* | Văn Vương – Chu Công / Thiệu Ung (Đời Tống) | Nền tảng 64 quẻ, Tiên Thiên Bát Quái, Thể–Dụng |
| **Chiêm Tinh Phương Tây** | *Tetrabiblos* | Claudius Ptolemy (Thế kỷ 2 SCN) | Kinh điển chiêm tinh Tropical, Aspects, Dignities |
| **Chiêm Tinh Phương Tây** | *Anthologies* | Vettius Valens (Thế kỷ 2 SCN) | Nguồn gốc kỹ thuật **Annual Profections** & Whole Sign |
| **Chiêm Tinh Phương Tây** | *Christian Astrology* | William Lilly (1647) | Chuẩn mực chiêm tinh cổ điển về nhà, chủ tinh, đoán sự kiện |

---

## 2. Tầng 2: Thư Viện Mã Nguồn Mở Chuẩn Xác (Dùng Trực Tiếp Trong Code App)

Đây là các thư viện tính toán uy tín nhất trên GitHub/PyPI/npm, đã được kiểm tra kỹ **giấy phép thực tế** để tránh rủi ro kiện tụng khi thương mại hóa:

| Lĩnh Vực | Tên Thư Viện / Thuật Toán | Ngôn Ngữ | Giấy Phép Thực Tế | Ghi Chú Thương Mại (SaaS / App Store) |
| :--- | :--- | :--- | :---: | :--- |
| **Âm Lịch Việt Nam (UTC+7)** | Thuật toán **TS. Hồ Ngọc Đức** (theo Jean Meeus) | JS, Python, Java, C, Dart | Công bố mở / Nhiều port **MIT** | **Khuyên dùng bắt buộc** cho Âm lịch VN (tránh lệch UTC+8) |
| **Bát Tự & 24 Tiết Khí** | `6tail/lunar-javascript` (và `lunar-python`, `lunar-java`) | JS/TS, Python, Java, Go, Dart | **MIT License** | Miễn phí thương mại; cần giữ thông báo bản quyền MIT & lưu ý múi giờ VN |
| **Tử Vi Đẩu Số** | `SylarLong/iztro` (và `py-iztro`, `dart_iztro`) | TS/JS, Python, Dart/Flutter | **MIT License** | Cực uy tín, hỗ trợ sẵn tiếng Việt; miễn phí thương mại |
| **Thiên Văn / Chiêm Tinh** | `cosinekitty/astronomy` (**Astronomy Engine** — Don Cross) | JS/TS, Python, C#, C, Kotlin | **MIT License** | Chính xác $\pm 1'$ cung (VSOP87), **khuyên dùng nhất cho App thương mại đóng nguồn** |
| **Thiên Văn / Chiêm Tinh** | **Skyfield** (`rhodesmill.org/skyfield`) | Python | **MIT License** | Dùng trực tiếp NASA JPL DE421/DE440, cực kỳ chính xác |
| **Thiên Văn / Chiêm Tinh** | **Swiss Ephemeris** (Astrodienst AG) | C, Python (`pyswisseph`), Node | **AGPL-3.0 hoặc Commercial** | ⚠️ **CẨN TRỌNG:** Nếu làm App/Web đóng nguồn **KHÔNG được dùng bản AGPL miễn phí** — phải mua Commercial License (~CHF 700+) hoặc dùng `astronomy-engine` / `Skyfield` (MIT) thay thế! |

---

## 3. Tầng 3: Sách Hiện Đại Tham Khảo Học Thuật (CÓ BẢN QUYỀN — Không Sao Chép)

Nếu bạn muốn đào sâu thêm về cách viết lời diễn giải (copywriting) cho đội ngũ nội dung tham khảo phong cách (KHÔNG copy nguyên văn, KHÔNG nạp trái phép toàn văn vào database):
- **Tử Vi Việt Nam:** *Tử Vi Đẩu Số Tân Biên* (Vân Đằng Thái Thứ Lang), *Tử Vi Hàm Số* (Nguyễn Phát Lộc).
- **Bát Tự hiện đại:** *Tử Bình Nhập Môn*, *Bát Tự Thực Chiến* (các tác giả nghiên cứu hiện đại).
- **Chiêm Tinh Phương Tây:** *The Only Astrology Book You'll Ever Need* (Joanna Martine Woolfolk), *Hellenistic Astrology: The Study of Fate and Fortune* (Chris Brennan), *Planets in Transit* (Robert Hand — sách kinh điển về Transit).
- **Thần Số Học:** *The Complete Book of Numerology* (David A. Phillips — nguồn gốc trường phái phổ biến tại VN), *Numerology: Key to Your Inner Self* (Hans Decoz).
- **Thiên văn thuật toán:** *Astronomical Algorithms* (Jean Meeus — sách chuẩn viết lịch và tính vị trí hành tinh).

---

## 4. Quy Chuẩn Ghi Nhận Bản Quyền Trong App Của Bạn

1. **Đối với bộ MD & JSON này:** Được tạo mới độc lập dựa trên quy luật toán học và hệ thống cổ điển công cộng → bạn có thể sử dụng làm nền tảng cấu trúc dữ liệu cho app của mình.
2. **Đối với thư viện MIT tích hợp vào App:** Giữ nguyên file `LICENSE` / dòng ghi công trong mục *About / Open Source Licenses* của ứng dụng.
3. **Tuyệt đối không** ghi tuyên bố sai sự thật rằng "đã được các tác giả/NXB cấp phép" khi chưa có văn bản thỏa thuận bản quyền thực tế.
