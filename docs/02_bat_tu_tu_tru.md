# 02. Toàn Tập Thuật Toán Bát Tự (Tứ Trụ – Tử Bình)

**Bát Tự (八字)** hay **Tứ Trụ (四柱)** phân tích năng lượng Ngũ Hành tại thời điểm sinh dựa trên 4 cặp Can–Chi (8 chữ) và sự tương tác của chúng với dòng chảy thời gian (**Đại Vận – Lưu Niên – Lưu Nguyệt – Lưu Nhật**). Hệ thống chuẩn hóa dưới đây bám sát dòng kinh điển Tử Bình (*Uyên Hải Tử Bình*, *Tử Bình Chân Thuyên*, *Trích Thiên Tủy*).

---

## 1. Thuật Toán Lập 4 Trụ (Nguyên Cục)

### 1.1. Trụ Năm (Niên Trụ)
- Xác định thời điểm **Tiết Lập Xuân** ($\lambda_{\text{Sun}} = 315^\circ$) của năm dương lịch $Y$.
- Nếu `birth_datetime < lap_xuan(Y)` → $Y_{\text{bazi}} = Y - 1$; ngược lại $Y_{\text{bazi}} = Y$.
- $\text{Can}_{\text{năm}} = (Y_{\text{bazi}} + 6) \bmod 10$, $\text{Chi}_{\text{năm}} = (Y_{\text{bazi}} + 8) \bmod 12$.

### 1.2. Trụ Tháng (Nguyệt Trụ) — Ngũ Hổ Độn (五虎遁)
- Xác định **Địa Chi Tháng** dựa trên khoảng kinh độ Mặt Trời $\lambda_{\text{Sun}}$ giữa 12 Tiết (bảng tại tài liệu 01):
  - $m \in \{1..12\}$ ứng với Dần ($m=1$, index 2), Mão ($m=2$, index 3), ..., Tý ($m=11$, index 0), Sửu ($m=12$, index 1).
  - $\text{Chi}_{\text{tháng}} = (m + 1) \bmod 12$.
- **Thiên Can Tháng** tính theo quy tắc **Ngũ Hổ Độn** từ $\text{Can}_{\text{năm}}$:
  - Giáp (0) / Kỷ (5) → Tháng Dần khởi **Bính (2)**.
  - Ất (1) / Canh (6) → Tháng Dần khởi **Mậu (4)**.
  - Bính (2) / Tân (7) → Tháng Dần khởi **Canh (6)**.
  - Đinh (3) / Nhâm (8) → Tháng Dần khởi **Nhâm (8)**.
  - Mậu (4) / Quý (9) → Tháng Dần khởi **Giáp (0)**.
  - **Công thức tổng quát:**
    $$\text{Can}_{\text{tháng}} = \big( ((\text{Can}_{\text{năm}} \bmod 5) \times 2 + 2) + (m - 1) \big) \bmod 10$$

### 1.3. Trụ Ngày (Nhật Trụ) — Nhật Chủ (Day Master)
- Tính $JDN$ của ngày sinh.
- **Chính sách Giờ Tý muộn (23:00–23:59):**
  - *Phái Truyền Thống (Khuyên dùng mặc định cho Bát Tự):* Đổi sang ngày mới lúc **23:00** (tức cộng $+1$ vào $JDN$ nếu giờ $\ge 23:00$).
  - *Phái Dạ Tý (Hành chính 00:00):* Giữ nguyên $JDN$ ngày hiện tại, chỉ tính Can giờ Tý theo ngày hôm sau (hoặc ngày hiện tại). Xem báo cáo mâu thuẫn [07_bao_cao_mau_thuan_va_thong_nhat_logic.md](file:///d:/Bói toán/docs/07_bao_cao_mau_thuan_va_thong_nhat_logic.md).
- $\text{Can}_{\text{ngày}} = (JDN + 9) \bmod 10$, $\text{Chi}_{\text{ngày}} = (JDN + 1) \bmod 12$.
- **Nhật Chủ (Day Master)** chính là $\text{Can}_{\text{ngày}}$ — đại diện cho bản ngã đương số.

### 1.4. Trụ Giờ (Thời Trụ) — Ngũ Thử Độn (五鼠遁)
- **Địa Chi Giờ** ($h_{\text{idx}} \in \{0..11\}$):
  $$\text{Chi}_{\text{giờ}} = \left\lfloor \frac{(H + 1) \bmod 24}{2} \right\rfloor$$
  *(23:00–00:59 → 0/Tý; 01:00–02:59 → 1/Sửu; ...; 21:00–22:59 → 11/Hợi).*
- **Thiên Can Giờ** tính theo **Ngũ Thử Độn** từ $\text{Can}_{\text{ngày}}$:
  - Giáp/Kỷ → Giờ Tý khởi Giáp (0); Ất/Canh → Bính (2); Bính/Tân → Mậu (4); Đinh/Nhâm → Canh (6); Mậu/Quý → Nhâm (8).
  - **Công thức tổng quát:**
    $$\text{Can}_{\text{giờ}} = \big( (\text{Can}_{\text{ngày}} \bmod 5) \times 2 + \text{Chi}_{\text{giờ}} \big) \bmod 10$$

---

## 2. Tàng Can, Thập Thần & Vòng Trường Sinh

### 2.1. Bảng Tàng Can (Nhân Nguyên — Hidden Stems)
Mỗi Địa Chi ẩn chứa 1–3 Thiên Can theo tỷ lệ trọng số khí: **Bản khí (chính)**, **Trung khí**, **Dư khí**.

| Địa Chi | Bản Khí (~60–100%) | Trung Khí (~25–30%) | Dư Khí (~10–15%) |
| :--- | :---: | :---: | :---: |
| **Tý** | Quý (100%) | — | — |
| **Sửu** | Kỷ (60%) | Quý (30%) | Tân (10%) |
| **Dần** | Giáp (60%) | Bính (30%) | Mậu (10%) |
| **Mão** | Ất (100%) | — | — |
| **Thìn** | Mậu (60%) | Ất (30%) | Quý (10%) |
| **Tỵ** | Bính (60%) | Canh (30%) | Mậu (10%) |
| **Ngọ** | Đinh (70%) | Kỷ (30%) | — |
| **Mùi** | Kỷ (60%) | Đinh (30%) | Ất (10%) |
| **Thân** | Canh (60%) | Nhâm (30%) | Mậu (10%) |
| **Dậu** | Tân (100%) | — | — |
| **Tuất** | Mậu (60%) | Tân (30%) | Đinh (10%) |
| **Hợi** | Nhâm (70%) | Giáp (30%) | — |

### 2.2. Hệ Thống Thập Thần (Ten Gods)
So sánh Ngũ Hành và Âm/Dương của bất kỳ Thiên Can $X$ nào với **Nhật Chủ (DM)**:

| Quan hệ Ngũ Hành với Nhật Chủ | Cùng Âm/Dương | Khác Âm/Dương | Lĩnh vực đại diện chính |
| :--- | :--- | :--- | :--- |
| **Đồng hành** ($X = \text{DM}$) | **Tỷ Kiên (比肩)** | **Kiếp Tài (劫財)** | Bản thân, bạn bè, đồng nghiệp, cạnh tranh |
| **DM sinh $X$** | **Thực Thần (食神)** | **Thương Quan (傷官)** | Sáng tạo, biểu đạt, con cái, đầu ra, kỹ năng |
| **DM khắc $X$** | **Thiên Tài (偏財)** | **Chính Tài (正財)** | Tài chính, đầu tư, thu nhập, vợ (nam mệnh) |
| **$X$ khắc DM** | **Thất Sát (七殺)** | **Chính Quan (正官)** | Sự nghiệp, kỷ luật, áp lực, chức quyền, chồng (nữ) |
| **$X$ sinh DM** | **Thiên Ấn (偏印)** | **Chính Ấn (正印)** | Học vấn, quý nhân, mẹ, chỗ dựa, bất động sản |

### 2.3. Vòng 12 Trường Sinh (Twelve Life Stages)
Thứ tự 12 trạng thái: `Trường Sinh → Mộc Dục → Quan Đới → Lâm Quan → Đế Vượng → Suy → Bệnh → Tử → Mộ → Tuyệt → Thai → Dưỡng`.
- **Dương Can đi thuận:** Giáp tại Hợi; Bính/Mậu tại Dần; Canh tại Tỵ; Nhâm tại Thân.
- **Âm Can đi nghịch (Tử Bình kinh điển):** Ất tại Ngọ; Đinh/Kỷ tại Dậu; Tân tại Tý; Quý tại Mão. *(Lưu ý: Một số phái hiện đại cho Âm Can đi thuận giống Dương Can — xem báo cáo mâu thuẫn.)*

---

## 3. Tương Tác Can – Chi (Kích Hoạt Sự Kiện)

Khi Đại Vận, Lưu Niên, Lưu Nguyệt hoặc Lưu Nhật tiến vào, **sự kiện cụ thể được kích hoạt** thông qua các tổ hợp sau:

1. **Thiên Can Ngũ Hợp (Hóa khí nếu đắc lệnh):**
   - Giáp–Kỷ (Thổ), Ất–Canh (Kim), Bính–Tân (Thủy), Đinh–Nhâm (Mộc), Mậu–Quý (Hỏa).
2. **Thiên Can Tương Xung (Khắc mạnh):**
   - Giáp–Canh, Ất–Tân, Bính–Nhâm, Đinh–Quý.
3. **Địa Chi Lục Hợp (Gắn kết, quý nhân, hợp tác):**
   - Tý–Sửu (Thổ), Dần–Hợi (Mộc), Mão–Tuất (Hỏa), Thìn–Dậu (Kim), Tỵ–Thân (Thủy), Ngọ–Mùi (Hỏa/Thổ).
4. **Địa Chi Tam Hợp Cục (Lực lượng lớn nhất):**
   - Thân–Tý–Thìn (Thủy), Hợi–Mão–Mùi (Mộc), Dần–Ngọ–Tuất (Hỏa), Tỵ–Dậu–Sửu (Kim).
5. **Địa Chi Tam Hội Phương (Mùa):**
   - Dần–Mão–Thìn (Mộc/Đông), Tỵ–Ngọ–Mùi (Hỏa/Nam), Thân–Dậu–Tuất (Kim/Tây), Hợi–Tý–Sửu (Thủy/Bắc).
6. **Địa Chi Lục Xung (Biến động mạnh, dịch chuyển, va chạm):**
   - Tý–Ngọ, Sửu–Mùi, Dần–Thân, Mão–Dậu, Thìn–Tuất, Tỵ–Hợi.
7. **Địa Chi Tương Hình (Áp lực nội tâm, pháp lý, sức khỏe):**
   - Tam hình vô ân: Dần–Tỵ–Thân; Tam hình thị thế: Sửu–Tuất–Mùi; Vô lễ hình: Tý–Mão; Tự hình: Thìn–Thìn, Ngọ–Ngọ, Dậu–Dậu, Hợi–Hợi.
8. **Địa Chi Lục Hại (Ngầm cản trở, tiểu nhân, bất hòa):**
   - Tý–Mùi, Sửu–Ngọ, Dần–Tỵ, Mão–Thìn, Thân–Hợi, Dậu–Tuất.
9. **Địa Chi Lục Phá (Hao tổn nhỏ, rạn nứt):**
   - Tý–Dậu, Mão–Ngọ, Thìn–Sửu, Tuất–Mùi, Dần–Hợi, Tỵ–Thân.

---

## 4. Mô Hình Định Lượng Vượng Suy & Dụng Thần (Cho Lập Trình)

Để app tính được **Hỷ Thần / Dụng Thần / Kỵ Thần** một cách logic (không đoán mò), sử dụng mô hình chấm điểm năng lượng 5 hành từ 8 chữ + Tàng Can:

1. **Trọng số vị trí (chuẩn hóa tổng = 100 điểm):**
   - **Chi Tháng (Nguyệt Lệnh):** `36 điểm` (quan trọng nhất — quyết định Đắc Lệnh hay Thất Lệnh).
   - **Chi Ngày (Nhật Chi):** `14 điểm`.
   - **Can Tháng, Can Giờ, Chi Giờ:** mỗi vị trí `10 điểm`.
   - **Chi Năm:** `8 điểm`.
   - **Can Năm:** `6 điểm`.
   - **Can Ngày (DM):** `6 điểm` (điểm nền bản thể).
   *(Trong mỗi Địa Chi, chia điểm theo tỷ lệ Bản khí / Trung khí / Dư khí của bảng Tàng Can).*
2. **Tổng hợp lực Đồng Đảng (Ấn + Tỷ/Kiếp) vs Dị Đảng (Thực/Thương + Tài + Quan/Sát):**
   - Nếu Đồng Đảng $\in [42\%, 58\%]$: **Trung Hòa** → Ưu tiên Điều Hầu (nhiệt độ nóng/lạnh của tháng sinh) hoặc Thông Quan (hành làm cầu nối).
   - Nếu Đồng Đảng $> 58\%$ (và $< 80\%$): **Thân Vượng** → **Hỷ/Dụng Thần** là **Quan/Sát** (chế), **Thực/Thương** (tiết), **Tài** (hao); **Kỵ Thần** là Ấn, Tỷ/Kiếp.
   - Nếu Đồng Đảng $< 42\%$ (và $> 20\%$): **Thân Nhược** → **Hỷ/Dụng Thần** là **Ấn** (sinh), **Tỷ/Kiếp** (trợ); **Kỵ Thần** là Quan/Sát, Thực/Thương, Tài.
   - Nếu Đồng Đảng $\ge 80\%$ hoặc $\le 20\%$ (và không có gốc cứu): gắn cờ `special_structure_candidate` (Tòng cách / Chuyên vượng cách — đảo chiều Dụng Thần, cần thuật toán chuyên biệt).

---

## 5. Thuật Toán Dự Báo Theo Thời Gian (Năm / Tháng / Tuần Tới)

### 5.1. Đại Vận (Chu kỳ 10 năm — Nền bối cảnh)
- **Chiều chạy:**
  - Nam sinh năm Dương Can hoặc Nữ sinh năm Âm Can → **Thuận** (+1 Can, +1 Chi từ Trụ Tháng).
  - Nam sinh năm Âm Can hoặc Nữ sinh năm Dương Can → **Nghịch** (-1 Can, -1 Chi từ Trụ Tháng).
- **Tuổi khởi Đại Vận:**
  - Nếu **Thuận**: $\Delta t =$ khoảng thời gian từ lúc sinh đến **Tiết khí (Jie) kế tiếp**.
  - Nếu **Nghịch**: $\Delta t =$ khoảng thời gian từ lúc sinh lùi về **Tiết khí (Jie) trước đó**.
  - Quy đổi chuẩn: **3 ngày = 1 năm (12 tháng)**, **1 ngày = 4 tháng**, **1 giờ = 5 ngày**.
  - Tính chính xác ngày bắt đầu Đại Vận 1: `start_date_1 = birth_datetime + (delta_hours / 72) years`.

### 5.2. Dự Báo Năm Tới — Lưu Niên (Annual Pillar)
- Lấy Can Chi của năm dương lịch mục tiêu (đổi từ **Tiết Lập Xuân**).
- **Quy tắc luận giải:**
  1. Đánh giá Can & Chi Lưu Niên có phải **Hỷ/Dụng Thần** hay **Kỵ Thần** (Can chiếm 40%, Chi chiếm 60%).
  2. Kiểm tra **Thập Thần** của Lưu Niên (ví dụ: Lưu Niên gặp Chính Tài là Hỷ Thần → thu nhập ổn định tăng trưởng; gặp Thất Sát là Kỵ Thần → áp lực công việc/sức khỏe).
  3. Kiểm tra tương tác với **4 cung Nguyên Cục** (Năm = gia tộc/xã hội; Tháng = sự nghiệp/cha mẹ; Ngày = bản thân/hôn nhân; Giờ = con cái/hậu vận/dự án riêng).
  4. Kiểm tra **Phạm Thái Tuế** (Chi Lưu Niên Trùng / Xung / Hình / Hại / Phá với Chi Năm sinh hoặc Chi Ngày sinh).

### 5.3. Dự Báo Tháng Tới — Lưu Nguyệt (Monthly Pillar)
- Xác định tháng Tiết khí mục tiêu và tính Can Chi Lưu Nguyệt theo **Ngũ Hổ Độn** của năm Lưu Niên.
- Lưu Nguyệt đóng vai trò **"ngòi nổ"** kích hoạt cát/hung tiềm ẩn của Đại Vận + Lưu Niên.
- Trọng số đóng góp cho dự báo Tháng: Đại Vận (20%) + Lưu Niên (30%) + Lưu Nguyệt (50%).

### 5.4. Dự Báo Tuần Tới — Tổng Hợp 7 Lưu Nhật (Weekly Aggregation)
Trong Bát Tự truyền thống không có "Trụ Tuần" cố định, nhưng ta tính chính xác **7 Lưu Nhật** (Can Chi từng ngày từ Thứ 2 đến Chủ Nhật hoặc 7 ngày kế tiếp):
1. Với mỗi ngày $d_i$ ($i = 1..7$): tính điểm cát hung `daily_score(d_i)` dựa trên Hỷ/Kỵ Thần, Thập Thần kích hoạt, và Xung/Hợp với Nhật Chi & Nguyệt Chi.
2. **Tổng quan tuần:** Trung bình có trọng số của 7 ngày + đếm số ngày có **Xung/Hình** (biến động) vs **Lục Hợp/Tam Hợp/Quý Nhân** (thuận lợi).
3. **Chi tiết tuần:** Xác định **Ngày Vượng nhất (Peak Days)** nên ký kết/khởi sự và **Ngày Xung/Cảnh báo (Caution Days)** nên tránh quyết định vội vàng, kèm lĩnh vực kích hoạt theo Thập Thần từng ngày.

---

*Bản quyền & Nguồn gốc: Kiến thức cổ điển Tử Bình (Public Domain); thuật toán định lượng và tổng hợp tuần được thiết kế độc lập cho mục đích lập trình.*
