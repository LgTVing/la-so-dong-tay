# 04. Kinh Dịch & Mai Hoa Dịch Số (Bổ Trợ Dự Báo Thời Vận)

Khác với Bát Tự và Tử Vi (dùng để định khung **bản mệnh tĩnh** và **đại vận dài hạn**), **Mai Hoa Dịch Số (梅花易數)** (gắn với danh nho Thiệu Khang Tiết đời Tống — Public Domain) rất mạnh khi đóng vai trò **tín hiệu bổ trợ theo ngữ cảnh thời gian** (dự báo xu hướng Tuần tới, Tháng tới, Năm tới hoặc câu hỏi tức thời) dựa trên cấu trúc **Tiên Thiên Bát Quái** và **Thể – Dụng Ngũ Hành**.

---

## 1. Bảng Tiên Thiên Bát Quái (Số 1–8)

| Số Quái (`num % 8`, lấy `8` nếu dư `0`) | Tên Quái | Nhị Phân (từ hào 1 → hào 3) | Ngũ Hành | Biểu Tượng Tự Nhiên |
| :---: | :--- | :---: | :---: | :--- |
| 1 | **Càn (乾)** | `111` | Kim | Trời, lãnh đạo, cứng rắn |
| 2 | **Đoài (兌)** | `110` | Kim | Đầm, giao tiếp, niềm vui |
| 3 | **Ly (離)** | `101` | Hỏa | Lửa, sáng suốt, danh tiếng |
| 4 | **Chấn (震)** | `100` | Mộc | Sấm, khởi động, chấn động |
| 5 | **Tốn (巽)** | `011` | Mộc | Gió, linh hoạt, lan tỏa |
| 6 | **Khảm (坎)** | `010` | Thủy | Nước, thử thách, trí tuệ sâu |
| 7 | **Cấn (艮)** | `001` | Thổ | Núi, dừng lại, tích lũy |
| 8 | **Khôn (坤)** | `000` | Thổ | Đất, bao dung, nền tảng |

*(Quy ước nhị phân: `1` = Hào Dương `—`, `0` = Hào Âm `--`, đọc từ dưới lên trên: hào 1, hào 2, hào 3).*

---

## 2. Công Thức Lập Quẻ Thời Vận Cho Cá Nhân

Để lập quẻ dự báo cho một người vào một **mốc thời gian mục tiêu** (Tuần tới / Tháng tới / Năm tới) mà vẫn gắn kết với dữ liệu ngày sinh của họ (tạo tính cá nhân hóa thay vì tất cả mọi người ra cùng 1 quẻ):

Gọi:
- $Y_{\text{chi}} \in \{1..12\}$: Thứ tự Địa Chi năm Âm lịch (`Tý=1, Sửu=2, ..., Hợi=12`).
- $M_{\text{lunar}} \in \{1..12\}$: Tháng Âm lịch.
- $D_{\text{lunar}} \in \{1..30\}$: Ngày Âm lịch.
- $H_{\text{chi}} \in \{1..12\}$: Thứ tự Địa Chi giờ (`Tý=1, ..., Hợi=12`).
- $K_{\text{user}}$: Hằng số cá nhân hóa từ **số Đường Đời** hoặc **số Địa Chi năm sinh** của đương số (nếu xem quẻ thuần thời gian chuẩn Mai Hoa thì đặt $K_{\text{user}} = 0$; nếu xem quẻ vận hạn cá nhân theo tuần/tháng thì cộng $K_{\text{user}}$ vào tổng để tách biệt lá số từng người).

### Công thức 3 Quẻ (Chủ – Hỗ – Biến)
1. **Thượng Quái (Quẻ Trên):**
   $$U = ((Y_{\text{chi}} + M_{\text{lunar}} + D_{\text{lunar}} + K_{\text{user}} - 1) \bmod 8) + 1$$
2. **Hạ Quái (Quẻ Dưới):**
   $$L = ((Y_{\text{chi}} + M_{\text{lunar}} + D_{\text{lunar}} + H_{\text{chi}} + K_{\text{user}} - 1) \bmod 8) + 1$$
   → Ghép `(Hạ Quái L, Thượng Quái U)` tạo thành **Quẻ Chủ** (6 hào: `h1, h2, h3` từ $L$; `h4, h5, h6` từ $U$).
3. **Hào Động:**
   $$M_{\text{line}} = ((Y_{\text{chi}} + M_{\text{lunar}} + D_{\text{lunar}} + H_{\text{chi}} + K_{\text{user}} - 1) \bmod 6) + 1$$
4. **Quẻ Hỗ (Diễn biến giữa kỳ):**
   - Hạ Hỗ = `(h2, h3, h4)`
   - Thượng Hỗ = `(h3, h4, h5)`
5. **Quẻ Biến (Kết quả cuối kỳ):**
   - Đảo bit tại hào động $M_{\text{line}}$ (`0 ↔ 1`) của Quẻ Chủ để được Quẻ Biến.

---

## 3. Quy Tắc Luận Cát Hung Theo Thể – Dụng (Tự Động Hóa 100%)

- Quái (Thượng hoặc Hạ) **KHÔNG chứa hào động** là **Quái Thể** (đại diện cho **bản thân đương số**).
- Quái **CHỨA hào động** là **Quái Dụng** (đại diện cho **sự việc / hoàn cảnh tác động**).

| Quan hệ Ngũ Hành giữa Thể & Dụng | Điểm Tín Hiệu | Ý Nghĩa Luận Giải |
| :--- | :---: | :--- |
| **Dụng sinh Thể** | `+2` (Đại Cát) | Thuận lợi, có quý nhân/cơ hội tự tìm đến, ít tốn sức vẫn thành. |
| **Thể Dụng Tỷ Hòa** (cùng hành) | `+1.5` (Cát) | Hài hòa, hợp tác ăn ý, tiến độ êm đềm. |
| **Thể khắc Dụng** | `+0.5` (Tiểu Cát) | Việc thành công nhưng phải chủ động nỗ lực, tốn công sức xử lý. |
| **Thể sinh Dụng** | `-1` (Tiểu Hung) | Hao tổn năng lượng, chi tiêu nhiều, cho đi nhiều hơn nhận lại. |
| **Dụng khắc Thể** | `-2` (Hung) | Trở ngại, áp lực từ bên ngoài, cần phòng thủ và tránh mạo hiểm. |

### Mở Rộng Theo 3 Giai Đoạn Thời Gian
- **Quẻ Chủ (Đầu tuần / Đầu tháng):** Tình trạng mở màn.
- **Quẻ Hỗ (Giữa tuần / Giữa tháng):** Diễn biến trung gian (so sánh Ngũ Hành Quẻ Hỗ với Quái Thể).
- **Quẻ Biến (Cuối tuần / Cuối tháng):** Kết cục chung cuộc (so sánh Ngũ Hành Quái Biến ở vị trí Dụng với Quái Thể).
- **Xét thêm Vượng Suy theo Mùa (Nguyệt Lệnh):** Hành của Quái Thể vượng theo mùa (Xuân Mộc, Hạ Hỏa, Thu Kim, Đông Thủy, Tứ Quý Thổ) sẽ tăng sức chống chịu nếu bị Dụng khắc.

---

## 4. Vai Trò Trong Hệ Thống App Đa Trường Phái
- Trọng số khuyến nghị của Mai Hoa Dịch Số: **10%** cho dự báo Tuần tới (tín hiệu nhịp điệu đầu–giữa–cuối tuần), **5%** cho Tháng tới, **0%** cho Năm tới (năm dài hạn nên ưu tiên Bát Tự, Tử Vi, Chiêm Tinh, Thần Số Học).

---

*Bản quyền & Nguồn gốc: Mai Hoa Dịch Số & Kinh Dịch thuộc di sản học thuật cổ điển (Public Domain).*
