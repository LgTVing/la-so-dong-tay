# 07. Báo Cáo Kiểm Toán Mâu Thuẫn & Kiến Trúc Thống Nhất Logic

Đây là tài liệu quan trọng nhất để đảm bảo app bói toán đa trường phái của bạn **không tự mâu thuẫn nhau** (ví dụ: Bát Tự bảo tháng tới đại cát nhưng Tử Vi lại báo tháng khác vì lệch Lập Xuân/Âm lịch, hoặc Thần số học ra 2 số Đường Đời khác nhau).

Dưới đây là **14 mâu thuẫn kinh điển** đã được rà soát, phân loại thành **Mâu thuẫn Nội bộ từng môn** và **Mâu thuẫn Liên trường phái Đông – Tây**, kèm theo **Chính sách Mặc định (Default Canonical Policy)** khuyên dùng cho App.

---

## PHẦN A: 10 Mâu Thuẫn Nội Bộ Trong Từng Hệ Thống

### 1. Mốc Đổi Ngày Giờ Tý (23:00 vs 00:00 — Giờ Dạ Tý / Tảo Tý)
- **Hệ thống ảnh hưởng:** Bát Tự & Tử Vi Đẩu Số.
- **Bản chất mâu thuẫn:** Khung 23:00–23:59 theo đồng hồ hành chính là cuối ngày cũ, nhưng theo canh giờ cổ là đầu giờ Tý của ngày mới. Nếu đổi ngày ở 23:00 thì toàn bộ Nhật Chủ (Bát Tự) và ngày sinh Âm lịch (Tử Vi) thay đổi!
- **Chính sách mặc định đề xuất:**
  - **Đổi ngày mới từ 23:00** cho cả Bát Tự và Tử Vi (thống nhất nguyên lý Âm Dương canh Tý).
  - **Cơ chế an toàn UI:** Nếu người dùng sinh trong khung `23:00–23:59`, hiển thị cờ `boundary_warning: "late_zi_hour"` kèm nút chuyển đổi nhanh sang chế độ `00:00` để đối chiếu.

### 2. Giờ Đồng Hồ Hành Chính (UTC+7) vs Chân Thái Dương Thời (True Solar Time)
- **Hệ thống ảnh hưởng:** Bát Tự (và ranh giới giờ Tử Vi).
- **Bản chất mâu thuẫn:** Việt Nam dùng chung múi giờ UTC+7 ($105^\circ\text{E}$), nhưng kinh độ thực tế từ $102^\circ\text{E}$ đến $109.5^\circ\text{E}$ kết hợp Phương trình thời gian ($\pm 16$ phút) có thể làm lệch tới ~30 phút, khiến người sinh gần giờ lẻ (ví dụ 08:50 hoặc 09:10) bị nhảy canh giờ.
- **Chính sách mặc định đề xuất:**
  - Nếu có tọa độ nơi sinh: dùng **True Solar Time** cho Bát Tự, **giờ UTC+7** cho Tử Vi (hoặc đồng bộ TST nếu người dùng bật chế độ chuẩn thiên văn).
  - Gắn `boundary_warning: "near_hour_boundary"` khi giờ sinh cách ranh giới canh giờ $< 20$ phút.

### 3. Mốc Đổi Năm Mới: Mùng 1 Tết Âm Lịch vs Tiết Lập Xuân (~04/02) vs 01/01 Dương Lịch
- **Hệ thống ảnh hưởng:** Bát Tự vs Tử Vi vs Thần Số Học.
- **Bản chất mâu thuẫn:** Với người sinh từ **01/01 đến ~15/02**, 3 môn dùng **3 mốc năm hoàn toàn khác nhau**:
  - Thần số học & Chiêm tinh dương lịch: đổi năm lúc **01/01**.
  - Tử Vi Đẩu Số (phái phổ biến): đổi năm lúc **Mùng 1 Tết Âm lịch**.
  - Bát Tự (Tử Bình): đổi năm tuyệt đối theo giờ **Tiết Lập Xuân** (thường 03–05/02).
- **Chính sách mặc định đề xuất:**
  - **KHÔNG ép 3 môn dùng chung 1 mốc năm** (ép sẽ làm sai công thức gốc của môn đó!).
  - Thay vào đó, **giữ đúng lịch pháp chuẩn của từng môn** ở tầng Engine, nhưng ở tầng **Dự báo Năm tới / Tháng tới**, App luôn lấy **khung thời gian thực Dương lịch** (ví dụ: Tháng 02/2027) và quy chiếu chính xác các giai đoạn giao mùa (ví dụ: "Từ 01–03/02 còn năng lượng năm cũ Bính Ngọ; từ 04/02 Lập Xuân chuyển hẳn sang Đinh Mùi").

### 4. Cách Xử Lý Tháng Nhuận Trong Tử Vi Đẩu Số
- **Hệ thống ảnh hưởng:** Tử Vi Đẩu Số.
- **Bản chất mâu thuẫn:** Có 3 cách xử lý người sinh tháng nhuận (ví dụ tháng 4 nhuận):
  - Phái A: Tính trọn là tháng 4 (tháng gốc).
  - Phái B: Ngày 1–15 tính tháng 4, ngày 16–30 tính tháng 5 (*phổ biến nhất trên các phần mềm VN & `iztro` default*).
  - Phái C: Tính trọn là tháng 5 (tháng sau).
- **Chính sách mặc định đề xuất:** Dùng **Phái B (chia mốc ngày 15/16)** làm mặc định và cho phép cấu hình trong `school_preferences`.

### 5. Khác Biệt Bảng Tứ Hóa Trong Tử Vi (Nam Phái vs Bắc Phái / Trung Châu)
- **Hệ thống ảnh hưởng:** Tử Vi Đẩu Số (Can **Canh**, **Nhâm**, **Mậu**).
- **Bản chất mâu thuẫn:**
  - Can **Canh**: Nam Phái (`Thái Âm Khoa, Thiên Đồng Kỵ`) vs Bắc Phái/Trung Châu (`Thiên Phủ Khoa / Thái Âm Kỵ` hoặc `Thiên Đồng Khoa / Thái Âm Kỵ`).
  - Can **Nhâm**: Nam Phái (`Tả Phụ Khoa`) vs Bắc Phái (`Thiên Phủ Khoa`).
  - Can **Mậu**: Nam Phái (`Hữu Bật Khoa`) vs một số phái (`Thái Dương Khoa`).
- **Chính sách mặc định đề xuất:** Chọn **Nam Phái / Tử Vi Đẩu Số Toàn Thư** làm mặc định (đồng bộ với đại đa số phần mềm tử vi Việt Nam), lưu bảng Bắc Phái/Trung Châu làm tùy chọn thứ hai trong `03_tu_vi_rules.json`.

### 6. Vòng Trường Sinh Âm Can Trong Bát Tự (Nghịch Hành vs Đồng Sinh Đồng Tử)
- **Hệ thống ảnh hưởng:** Bát Tự.
- **Bản chất mâu thuẫn:** Phái cổ điển (*Uyên Hải Tử Bình*) cho Âm Can chạy **nghịch** (ví dụ Ất Mộc Trường Sinh tại Ngọ); phái hiện đại/Manh phái cho Âm Can chạy **thuận giống Dương Can** (Ất cùng Trường Sinh tại Hợi).
- **Chính sách mặc định đề xuất:** Dùng **Âm nghịch – Dương thuận** theo Tử Bình kinh điển để tra cứu nhãn trạng thái, NHƯNG khi chấm điểm vượng suy Nhật Chủ thì **chấm bằng bảng Tàng Can & Nguyệt Lệnh** (không chấm cứng bằng Trường Sinh Âm nghịch để tránh nghịch lý vật lý — ví dụ Ất Mộc sinh mùa Hạ Ngọ hỏa vượng lại bị chấm nhầm là Trường Sinh rất mạnh!). Đây là cách giải quyết cực kỳ logic và khoa học.

### 7. Chiêm Tinh Nhiệt Đới (Tropical) vs Chiêm Tinh Vệ Đà (Sidereal / Jyotish)
- **Hệ thống ảnh hưởng:** Chiêm Tinh Học.
- **Bản chất mâu thuẫn:** Lệch nhau $\sim 24.2^\circ$ kinh độ hoàng đạo → phần lớn người dùng sẽ bị **đổi Cung Mặt Trời & Cung Mọc** khi chuyển từ Tropical sang Sidereal.
- **Chính sách mặc định đề xuất:** Dùng **Tropical Zodiac** làm chuẩn duy nhất cho module Chiêm Tinh Phương Tây (đồng bộ 100% với 24 Tiết khí của Bát Tự!). Nếu sau này muốn thêm Chiêm tinh Ấn Độ (Vedic/Jyotish), phải tách thành một tab/module độc lập ghi rõ nhãn *Sidereal (Lahiri)*.

### 8. Hệ Thống Nhà Chiêm Tinh: Whole Sign vs Placidus
- **Hệ thống ảnh hưởng:** Chiêm Tinh Phương Tây.
- **Bản chất mâu thuẫn:** Một hành tinh ở gần cuối cung có thể nằm ở Nhà 10 theo Whole Sign nhưng lại ở Nhà 9 theo Placidus; ngoài ra Placidus bị lỗi toán học ở vĩ độ $> 66.5^\circ$.
- **Chính sách mặc định đề xuất:** Dùng **Whole Sign Houses** làm mặc định (tương thích 100% với Annual Profections và cấu trúc 12 Cung Tử Vi), hỗ trợ **Placidus** như tùy chọn nâng cao.

### 9. Cách Tính Số Đường Đời Thần Số Học (Component Reduction vs Straight Addition)
- **Hệ thống ảnh hưởng:** Thần Số Học.
- **Bản chất mâu thuẫn:** Ví dụ sinh ngày `29/11/1989`:
  - *Component Reduction:* `11 (Master) + 11 (Master) + (1+9+8+9=27→9) = 31 → 4`.
  - *Straight Addition:* `2+9+1+1+1+9+8+9 = 40 → 4`.
  - Nhưng với ngày `19/10/1990`: Component: `1 + 1 + 1 = 3`; Straight: `1+9+1+0+1+9+9+0 = 30 → 3`. Còn ngày `28/03/1988`: Component: `(2+8=10→1) + 3 + (26→8) = 12 → 3`; nhưng ngày `14/05/1991`: Component: `5 + 5 + (20→2) = 12 → 3` vs ngày `19/09/1982`: Component: `1 + 9 + (20→2) = 12 → 3` vs ngày `29/09/1981`: Component: `11 + 9 + (19→1) = 21 → 3`, Straight: `2+9+9+1+9+8+1 = 39 → 12 → 3`. Trường hợp khác biệt rõ nhất: `19/11/1981` → Component: `1 + 11 + 1 = 13 → 4` vs Straight: `1+9+1+1+1+9+8+1 = 31 → 4`, hay `29/02/1988` → Component: `11 + 2 + 8 = 21 → 3` vs Straight: `2+9+2+1+9+8+8 = 39 → 12 → 3`, hay **`10/08/1984`**: Component: `1 + 8 + (22 Master) = 31 → 4` vs Straight: `1+0+8+1+9+8+4 = 31 → 4`, còn **`02/09/1991`**: Component: `2 + 9 + (20→2) = 13 → 4` vs **`11/02/1989`**: Component: `11 + 2 + 9 = 22 (Master!)` trong khi Straight: `1+1+2+1+9+8+9 = 31 → 4` (KHÔNG RA 22!).
- **Chính sách mặc định đề xuất:** Dùng **Component Reduction (Chuẩn Pythagoras hiện đại / Decoz)** làm mặc định vì bảo toàn được Master Numbers trong từng thành phần ngày/tháng/năm.

### 10. Mốc Đổi Năm Cá Nhân Thần Số Học (01/01 vs Sinh Nhật) & Lịch VN vs TQ (UTC+7 vs UTC+8)
- **Mâu thuẫn 10a (Personal Year):** Đổi từ 01/01 hay từ Sinh nhật? → **Mặc định đổi từ 01/01**, gắn nhãn vùng giao thoa từ 01/01 đến ngày sinh nhật (hoặc cho phép bật chế độ Sinh Nhật).
- **Mâu thuẫn 10b (Âm Lịch VN vs TQ):** Nhiều thư viện Trung Quốc (`lunar-javascript`, `iztro` mặc định) dùng **UTC+8** (Bắc Kinh), có thể lệch 1 ngày Âm lịch so với **UTC+7** (Việt Nam) vào một số năm (ví dụ Tết 1985, 2007, 2030). → **Bắt buộc** dùng thuật toán Âm lịch **UTC+7 (Hồ Ngọc Đức)** cho người dùng sinh tại Việt Nam!

---

## PHẦN B: 4 Mâu Thuẫn Liên Trường Phái (Đông ↔ Tây) & Cách Hợp Nhất

### 11. Khác Biệt Hệ Nguyên Tố (5 Hành Đông vs 4 Nguyên Tố Tây)
- **Mâu thuẫn:** Phương Đông có **5 hành** (Kim, Mộc, Thủy, Hỏa, Thổ); Phương Tây có **4 nguyên tố** (Lửa, Đất, Khí, Nước) → **KHÔNG ĐƯỢC ánh xạ 1-1 thô thiển** (ví dụ ép Kim = Khí, Mộc = Đất là sai bản chất học thuật!).
- **Giải pháp hợp nhất chuẩn:** Không quy đổi trực tiếp giữa 5 Hành và 4 Nguyên Tố. Thay vào đó, mọi hệ thống đều **quy chiếu về lớp trung gian là 7 Lĩnh Vực Đời Sống (Unified Life Domains)** và **Trục Điểm Năng Lượng Chuẩn Hóa `[-100, +100]`** (từ *Phòng thủ/Thử thách* đến *Đột phá/Thuận lợi*).

### 12. "Bản Chất Xấu" vs "Cơ Hội Hành Động" Khi Hai Môn Trái Chiều
- **Ví dụ thực tế:** Tuần tới, Bát Tự báo *Lục Xung* (áp lực, biến động: `-40`), nhưng Chiêm Tinh báo *Jupiter Trine Sun* (cơ hội mở rộng: `+60`) và Thần Số Học báo *Personal Week 5* (thay đổi tự do: `+30`).
- **Nếu cộng trung bình ngây thơ:** Ra `+15` ("bình thường") → **Mất hết thông tin quý giá và gây cảm giác chung chung!**
- **Giải pháp hợp nhất (2 Trục Tách Biệt: Valence & Volatility):**
  - Mọi dự báo luôn tính **2 chỉ số độc lập**:
    1. **Điểm Thuận Lợi (`opportunity_score` $\in [-100, +100]$):** Trung bình có trọng số các môn.
    2. **Chỉ số Biến Động / Mâu Thuẫn Liên Môn (`volatility_index` $\in [0, 100]$):** Độ lệch chuẩn (Standard Deviation) giữa các môn + mật độ Xung/Square/Kỵ.
  - Khi các môn trái chiều (`volatility_index >= 55`), App **KHÔNG xóa nhòa** mà diễn giải theo mô thức **"Cơ hội đi kèm thử thách / Đột phá có điều kiện"**: nêu rõ *lĩnh vực nào đang mở cửa* (theo môn báo tốt) và *rủi ro/cạm bẫy nào cần phòng ngừa* (theo môn báo xấu)!

### 13. Mâu Thuẫn Về "Định Mệnh Cố Định" vs "Ý Chí Tự Do"
- **Mâu thuẫn:** Cổ thư Đông phương đôi khi dùng ngôn từ cực đoan ("phá sản", "tai họa"), trong khi Chiêm tinh tâm lý & Thần số học phương Tây thiên về xu hướng phát triển cá nhân.
- **Giải pháp hợp nhất:** Chuẩn hóa ngôn ngữ đầu ra sang **Khung Dự Báo Xác Suất & Hành Động (Actionable Guidance)**: mọi tín hiệu hung đều được dịch thành *Cảnh báo rủi ro + Biện pháp phòng tránh chủ động* (ví dụ: Hóa Kỵ + Mercury Retrograde → "Tránh ký hợp đồng lớn chưa rà soát kỹ điều khoản").

### 14. Thiếu Giờ Sinh (Unknown Birth Time) Làm Lệch Trọng Số
- **Mâu thuẫn:** Khi người dùng không nhập giờ sinh, **Tử Vi Đẩu Số không thể lập chính xác Cung Mệnh/Thân**, **Chiêm Tinh mất Cung Mọc/12 Nhà**, **Bát Tự mất Trụ Giờ (25% lá số)**.
- **Giải pháp hợp nhất (Dynamic Weight Rebalancing):** Tự động tái phân bổ trọng số khi thiếu giờ sinh:
  - *Đủ giờ sinh:* Bát Tự `30%`, Tử Vi `25%`, Chiêm Tinh `25%`, Thần Số Học `15%`, Mai Hoa `5%`.
  - *Thiếu giờ sinh:* Bát Tự (3 Trụ) `35%`, Chiêm Tinh (Solar Chart — không tính Nhà) `25%`, Thần Số Học `35%`, Mai Hoa `5%`, **Tắt Tử Vi (`0%`)** kèm thông báo minh bạch cho người dùng bổ sung giờ sinh để mở khóa Tử Vi & Cung Mọc.

---

## PHẦN C: Ma Trận Ánh Xạ 7 Lĩnh Vực Chuẩn Hóa & Trọng Số Khung Thời Gian

| ID Lĩnh Vực | Bát Tự (Thập Thần / Trụ) | Tử Vi (Cung & Sao) | Chiêm Tinh (Nhà & Hành tinh) | Thần Số Học |
| :--- | :--- | :--- | :--- | :--- |
| `career` (Sự nghiệp) | Chính Quan, Thất Sát, Ấn, Trụ Tháng | Quan Lộc, Mệnh, Quyền/Khoa | Nhà 10, Nhà 6, MC, Saturn, Sun | Số 1, 4, 8 |
| `finance` (Tài chính) | Chính Tài, Thiên Tài, Thực/Thương | Tài Bạch, Điền Trạch, Lộc Tồn, Hóa Lộc | Nhà 2, Nhà 8, Venus, Jupiter | Số 4, 8 |
| `love_relationships` (Tình cảm) | Tài (Nam), Quan/Sát (Nữ), Chi Ngày | Phu Thê, Đào Hoa, Hồng Loan, Tham Lang | Nhà 7, Nhà 5, Venus, Moon | Số 2, 6 |
| `health_energy` (Sức khỏe) | Cân bằng Ngũ Hành, Hình/Xung Nhật Chi | Tật Ách, Mệnh, Sát tinh, Hóa Kỵ | Nhà 6, Nhà 1, Nhà 12, Mars, Saturn | Số 4, 7 |
| `family_home` (Gia đạo) | Trụ Năm, Trụ Giờ, Ấn tinh | Phụ Mẫu, Điền Trạch, Tử Tức, Phúc Đức | Nhà 4, Moon, IC | Số 6, 2 |
| `learning_growth` (Học vấn/Tư duy) | Chính Ấn, Thiên Ấn, Thực Thần | Mệnh, Phúc Đức, Xương/Khúc, Khôi/Việt | Nhà 9, Nhà 3, Mercury, Jupiter | Số 3, 7, 11 |
| `change_travel` (Dịch chuyển/Đột phá) | Dịch Mã, Lục Xung | Thiên Di, Thiên Mã, Phá Quân | Nhà 9, Nhà 3, Uranus, Sagittarius | Số 5, 9 |

### Trọng Số Khung Thời Gian Đề Xuất (Khi Đủ Giờ Sinh)

| Hệ Thống | Dự Báo Tuần Tới (7 ngày) | Dự Báo Tháng Tới (30 ngày) | Dự Báo Năm Tới (12 tháng) |
| :--- | :---: | :---: | :---: |
| **Bát Tự (Tứ Trụ)** | 25% (7 Lưu Nhật) | 30% (Lưu Nguyệt + Lưu Niên) | 30% (Đại Vận + Lưu Niên) |
| **Tử Vi Đẩu Số** | 15% (7 Lưu Nhật) | 25% (Lưu Nguyệt + Lưu Tứ Hóa) | 30% (Đại Hạn + Lưu Niên + Tiểu Hạn) |
| **Chiêm Tinh Phương Tây** | 35% (Moon + Inner Transits + Retro) | 25% (Lunations + Sun/Mars/Venus) | 25% (Outer Transits + Profections + SR) |
| **Thần Số Học** | 15% (7 Personal Days + PW) | 15% (Personal Month) | 15% (Personal Year + Pinnacle) |
| **Mai Hoa Dịch Số** | 10% (Quẻ Chủ–Hỗ–Biến tuần) | 5% (Quẻ tháng) | 0% |

---

*Bản quyền & Nguồn gốc: Kiến trúc phân tích mâu thuẫn, cơ chế 2 trục (Opportunity vs Volatility) và ma trận trọng số được thiết kế độc lập cho ứng dụng.*
