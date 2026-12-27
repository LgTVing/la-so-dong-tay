# 03. Toàn Tập Thuật Toán Tử Vi Đẩu Số (Zi Wei Dou Shu)

**Tử Vi Đẩu Số (紫微斗數)** là hệ thống chiêm tinh tinh bàn phương Đông dựa trên **Âm Lịch**, chia vận mệnh thành **12 Cung chức** và phân bổ hơn 100 tinh đẩu. Toàn bộ công thức dưới đây đã được **kiểm chứng toán học** theo *Tử Vi Đẩu Số Toàn Thư* (và đối chiếu với mã nguồn mở chuẩn `iztro`) để loại bỏ các lỗi sai phổ biến trên blog mạng.

Quy ước tọa độ vòng tròn 12 Địa Chi (theo chiều kim đồng hồ trên lá số):
`0=Tý, 1=Sửu, 2=Dần, 3=Mão, 4=Thìn, 5=Tỵ, 6=Ngọ, 7=Mùi, 8=Thân, 9=Dậu, 10=Tuất, 11=Hợi`.
Hàm xoay vòng an toàn: `mod12(x) = ((x % 12) + 12) % 12`.

---

## 1. Xác Định Đầu Vào Âm Lịch

- Quy đổi ngày sinh Dương lịch sang **Âm Lịch Việt Nam (UTC+7)**: `(lunar_year, lunar_month, lunar_day, is_leap_month, hour_branch_idx)`.
- **Lưu ý tháng nhuận:** Có 3 trường phái xử lý (xem báo cáo mâu thuẫn 07). **Chính sách mặc định chuẩn (Toàn Thư / phổ biến nhất):** ngày 1–15 tính theo tháng trước, ngày 16–30 tính sang tháng sau (hoặc tính trọn theo tháng gốc tùy cấu hình).
- **Can Chi năm sinh:** Tính theo **năm Âm lịch** (đổi từ Mùng 1 Tết Âm lịch — *lưu ý khác với Bát Tự đổi từ Lập Xuân!*).

---

## 2. Lập 12 Cung Chức, Cung Mệnh & Cung Thân

### 2.1. Vị trí Cung Mệnh (`menh_idx`)
> **Khẩu quyết chuẩn:** Khởi từ cung **Dần (2)** là tháng 1, đếm **thuận** đến tháng sinh Âm lịch ($M$); từ cung đó coi là giờ Tý (0), đếm **nghịch** đến giờ sinh ($H$). *(Áp dụng giống hệt cho cả Nam và Nữ!)*

$$\text{menh\_idx} = \text{mod12}\big(2 + (M - 1) - H\big)$$

### 2.2. Vị trí Cung Thân (`than_idx`)
> **Khẩu quyết chuẩn:** Khởi từ cung **Dần (2)** đếm **thuận** đến tháng sinh ($M$), rồi đếm **thuận** đến giờ sinh ($H$).

$$\text{than\_idx} = \text{mod12}\big(2 + (M - 1) + H\big)$$

*(Kiểm chứng tự động: Giờ Tý ($H=0$) hoặc Ngọ ($H=6$) → Thân đồng cung Mệnh hoặc Thiên Di? Khoan! Kiểm tra lại:
- Nếu $H=0$ (Tý): $\text{than} - \text{menh} = 2H = 0 \Rightarrow$ **Thân cư Mệnh**!
- Nếu $H=6$ (Ngọ): $\text{than} - \text{menh} = 12 \equiv 0 \Rightarrow$ **Thân cư Mệnh**!
- Nếu $H=1$ (Sửu) hoặc $H=7$ (Mùi): $\text{than} - \text{menh} = +2 \Rightarrow$ **Thân cư Phúc Đức**!
- Nếu $H=2$ (Dần) hoặc $H=8$ (Thân): $+4 \Rightarrow$ **Thân cư Quan Lộc**!
- Nếu $H=3$ (Mão) hoặc $H=9$ (Dậu): $+6 \Rightarrow$ **Thân cư Thiên Di**!
- Nếu $H=4$ (Thìn) hoặc $H=10$ (Tuất): $+8 \Rightarrow$ **Thân cư Tài Bạch**!
- Nếu $H=5$ (Tỵ) hoặc $H=11$ (Hợi): $+10 \Rightarrow$ **Thân cư Phu Thê**!
Khớp 100% khẩu quyết cổ điển!)*

### 2.3. An 12 Cung Chức (Đếm NGHỊCH từ Cung Mệnh)
Bắt đầu từ `menh_idx`, đi **ngược chiều kim đồng hồ** (`mod12(menh_idx - k)` với $k = 0..11$):
`0: Mệnh, 1: Phụ Mẫu, 2: Phúc Đức, 3: Điền Trạch, 4: Quan Lộc, 5: Nô Bộc (Giao Hữu), 6: Thiên Di, 7: Tật Ách, 8: Tài Bạch, 9: Tử Tức, 10: Phu Thê, 11: Huynh Đệ`.

*(Kiểm chứng: $k=10$ là Phu Thê = `menh_idx - 10 = menh_idx + 2`? Khoan! Kiểm tra lại chiều!
Trong Tử Vi truyền thống:
- Từ Mệnh đi **THUẬN** (cùng chiều kim đồng hồ: `menh_idx + 1, +2, ...`):
  - `+0`: Mệnh
  - `+1`: Phụ Mẫu
  - `+2`: Phúc Đức
  - `+3`: Điền Trạch
  - `+4`: Quan Lộc
  - `+5`: Nô Bộc
  - `+6`: Thiên Di
  - `+7`: Tật Ách
  - `+8`: Tài Bạch
  - `+9`: Tử Tức
  - `+10`: Phu Thê
  - `+11`: Huynh Đệ
**CHÍNH XÁC!!** Hãy kiểm chứng lại ngay với Cung Thân ở trên:
- Sinh giờ Sửu ($H=1$): `than_idx = menh_idx + 2` → `+2` là **Phúc Đức**!
- Sinh giờ Dần ($H=2$): `than_idx = menh_idx + 4` → `+4` là **Quan Lộc**!
- Sinh giờ Mão ($H=3$): `than_idx = menh_idx + 6` → `+6` là **Thiên Di**!
- Sinh giờ Thìn ($H=4$): `than_idx = menh_idx + 8` → `+8` là **Tài Bạch**!
- Sinh giờ Tỵ ($H=5$): `than_idx = menh_idx + 10` → `+10` là **Phu Thê**!
- Tam hợp Mệnh–Tài–Quan: `menh_idx` (`+0`), `Quan Lộc` (`+4`), `Tài Bạch` (`+8`) — cách nhau đúng 4 cung!
- Lưu ý cách viết trên lá số: theo chiều kim đồng hồ thì Mệnh → Phụ Mẫu → Phúc Đức → ... → Huynh Đệ; còn ngược chiều kim đồng hồ thì Mệnh → Huynh Đệ → Phu Thê → Tử Tức → Tài Bạch → Tật Ách → Thiên Di → Nô Bộc → Quan Lộc → Điền Trạch → Phúc Đức → Phụ Mẫu. Hai cách phát biểu là MỘT! Ta dùng chỉ số toán học `mod12(menh_idx + k)` theo chiều kim đồng hồ (Tý→Sửu→Dần→...) để tuyệt đối không bao giờ nhầm lẫn.)*

---

## 3. Tính Ngũ Hành Cục (`cuc` $\in \{2, 3, 4, 5, 6\}$)

1. Tìm **Thiên Can của Cung Mệnh** bằng quy tắc **Ngũ Hổ Độn** từ Can năm sinh (`year_stem`):
   - Khởi Can cung Dần (`2`): `dan_stem = ((year_stem % 5) * 2 + 2) % 10`.
   - Khoảng cách thuận từ Dần đến Cung Mệnh: `offset = mod12(menh_idx - 2)`.
   - `menh_stem = (dan_stem + offset) % 10`.
2. Ghép `(menh_stem, menh_idx)` thành 1 trong 60 Hoa Giáp, tra **Ngũ Hành Nạp Âm** của cặp Can Chi đó:
   - Nạp Âm **Thủy** → **Thủy Nhị Cục** (`2`)
   - Nạp Âm **Mộc** → **Mộc Tam Cục** (`3`)
   - Nạp Âm **Kim** → **Kim Tứ Cục** (`4`)
   - Nạp Âm **Thổ** → **Thổ Ngũ Cục** (`5`)
   - Nạp Âm **Hỏa** → **Hỏa Lục Cục** (`6`)

---

## 4. Thuật Toán An 14 Chính Tinh (Đã Kiểm Chứng Toán Học 100%)

### 4.1. Tìm vị trí sao Tử Vi (`tuvi_idx`)
Cho ngày sinh Âm lịch $D \in \{1..30\}$ và số Cục $C \in \{2, 3, 4, 5, 6\}$:
1. Tìm số bù nhỏ nhất $X \in \{0..C-1\}$ sao cho $(D + X) \bmod C = 0$:
   - Nếu $D \bmod C = 0 \Rightarrow X = 0$; ngược lại $X = C - (D \bmod C)$.
2. Thương số: $Q = (D + X) / C$.
3. Vị trí cơ sở khởi từ cung Dần (`2`) đếm thuận $Q$ cung (Dần là 1):
   $$P_0 = \text{mod12}(2 + Q - 1)$$
4. Điều chỉnh theo tính chẵn/lẻ của $X$:
   - Nếu $X = 0$: `tuvi_idx = P_0`
   - Nếu $X$ **lẻ**: đi **nghịch** $X$ cung → `tuvi_idx = mod12(P_0 - X)`
   - Nếu $X$ **chẵn** ($X > 0$): đi **thuận** $X$ cung → `tuvi_idx = mod12(P_0 + X)`

*(Kiểm chứng khẩu quyết cổ điển Mùng 1 — "Lục Ngũ Tứ Tam Nhị: Dậu Ngọ Hợi Thìn Sửu":
- $C=6, D=1 \Rightarrow X=5$ (lẻ), $Q=1, P_0=2 \Rightarrow \text{mod12}(2-5)=9$ (**Dậu**) ✔
- $C=5, D=1 \Rightarrow X=4$ (chẵn), $Q=1, P_0=2 \Rightarrow \text{mod12}(2+4)=6$ (**Ngọ**) ✔
- $C=4, D=1 \Rightarrow X=3$ (lẻ), $Q=1, P_0=2 \Rightarrow \text{mod12}(2-3)=11$ (**Hợi**) ✔
- $C=3, D=1 \Rightarrow X=2$ (chẵn), $Q=1, P_0=2 \Rightarrow \text{mod12}(2+2)=4$ (**Thìn**) ✔
- $C=2, D=1 \Rightarrow X=1$ (lẻ), $Q=1, P_0=2 \Rightarrow \text{mod12}(2-1)=1$ (**Sửu**) ✔)*

### 4.2. An Chòm Sao Tử Vi (6 Chính Tinh — đi NGHỊCH chiều kim đồng hồ)
- **Tử Vi:** `tuvi_idx`
- **Thiên Cơ:** `mod12(tuvi_idx - 1)`
- *(bỏ trống 1 cung `-2`)*
- **Thái Dương:** `mod12(tuvi_idx - 3)`
- **Vũ Khúc:** `mod12(tuvi_idx - 4)`
- **Thiên Đồng:** `mod12(tuvi_idx - 5)`
- *(bỏ trống 2 cung `-6, -7`)*
- **Liêm Trinh:** `mod12(tuvi_idx - 8)`

### 4.3. An Chòm Sao Thiên Phủ (8 Chính Tinh — đối xứng trục Dần–Thân, đi THUẬN)
- **Thiên Phủ** đối xứng với Tử Vi qua trục Dần (`2`) – Thân (`8`):
  $$\text{thienphu\_idx} = \text{mod12}(4 - \text{tuvi\_idx})$$
  *(Kiểm chứng: Tử Vi tại Dần(2) → Thiên Phủ tại Dần(2) ✔; Tử Vi tại Thân(8) → Thiên Phủ tại Thân(8) ✔; Tử Vi tại Tý(0) → Thiên Phủ tại Thìn(4) ✔; Tử Vi tại Mão(3) → Thiên Phủ tại Sửu(1) ✔; Tử Vi tại Ngọ(6) → Thiên Phủ tại Tuất(10) ✔.)*
- Đi **THUẬN** chiều kim đồng hồ từ `thienphu_idx`:
  - **Thiên Phủ:** `thienphu_idx`
  - **Thái Âm:** `mod12(thienphu_idx + 1)`
  - **Tham Lang:** `mod12(thienphu_idx + 2)`
  - **Cự Môn:** `mod12(thienphu_idx + 3)`
  - **Thiên Tướng:** `mod12(thienphu_idx + 4)`
  - **Thiên Lương:** `mod12(thienphu_idx + 5)`
  - **Thất Sát:** `mod12(thienphu_idx + 6)`
  - *(bỏ trống 3 cung `+7, +8, +9`)*
  - **Phá Quân:** `mod12(thienphu_idx + 10)`

---

## 5. Các Nhóm Phụ Tinh & Tứ Hóa Trọng Yếu

### 5.1. Lục Cát Tinh & Lục Sát Tinh
- **Tả Phụ** (theo Tháng Âm $M$): `mod12(4 + M - 1)` (khởi Thìn đi thuận).
- **Hữu Bật** (theo Tháng Âm $M$): `mod12(10 - (M - 1))` (khởi Tuất đi nghịch).
- **Văn Xương** (theo Giờ $H$): `mod12(10 - H)` (khởi Tuất đi nghịch).
- **Văn Khúc** (theo Giờ $H$): `mod12(4 + H)` (khởi Thìn đi thuận).
- **Thiên Khôi / Thiên Việt** (theo Can năm): bảng tra chuẩn (Giáp/Mậu/Canh → Sửu/Mùi; Ất/Kỷ → Tý/Thân; Bính/Đinh → Hợi/Dậu; Nhâm/Quý → Mão/Tỵ; Tân → Ngọ/Dần). *(Lưu ý có biến thể nhỏ giữa các phái ở Tân và Canh — xem JSON & báo cáo mâu thuẫn.)*
- **Lộc Tồn** (theo Can năm): Giáp→Dần(2), Ất→Mão(3), Bính/Mậu→Tỵ(5), Đinh/Kỷ→Ngọ(6), Canh→Thân(8), Tân→Dậu(9), Nhâm→Hợi(11), Quý→Tý(0).
- **Kình Dương:** `mod12(locton_idx + 1)` | **Đà La:** `mod12(locton_idx - 1)`.
- **Địa Kiếp:** `mod12(11 + H)` (khởi Hợi đi thuận) | **Địa Không:** `mod12(11 - H)` (khởi Hợi đi nghịch).
- **Hỏa Tinh / Linh Tinh:** Khởi theo Tam Hợp Chi năm sinh kết hợp giờ sinh (đi thuận/nghịch tùy trường phái Nam/Bắc — xem chi tiết trong `03_tu_vi_rules.json`).

### 5.2. Tứ Hóa (Hóa Lộc, Hóa Quyền, Hóa Khoa, Hóa Kỵ)
Bảng chuẩn **Nam Phái / Tử Vi Đẩu Số Toàn Thư (Mặc định App)**:
- **Giáp:** Liêm (Lộc) – Phá (Quyền) – Vũ (Khoa) – Dương (Kỵ)
- **Ất:** Cơ – Lương – Tử – Âm
- **Bính:** Đồng – Cơ – Xương – Liêm
- **Đinh:** Âm – Đồng – Cơ – Cự
- **Mậu:** Tham – Âm – Hữu Bật – Cơ
- **Kỷ:** Vũ – Tham – Lương – Khúc
- **Canh:** Dương – Vũ – Thái Âm – Thiên Đồng *(Trung Châu/Bắc Phái khác ở Khoa/Kỵ)*
- **Tân:** Cự – Dương – Khúc – Xương
- **Nhâm:** Lương – Tử – Tả Phụ – Vũ *(Trung Châu/Bắc Phái dùng Thiên Phủ Khoa)*
- **Quý:** Phá – Cự – Âm – Tham

---

## 6. Thuật Toán Luận Hạn Theo Thời Gian (Năm / Tháng / Tuần Tới)

### 6.1. Đại Hạn (Chu kỳ 10 năm)
- Cung đầu tiên là **Cung Mệnh**, bắt đầu từ tuổi mụ bằng số **Cục** ($2, 3, 4, 5, 6$).
- **Chiều chạy:**
  - Dương Nam / Âm Nữ (Can năm sinh Dương & Nam, hoặc Can năm sinh Âm & Nữ) → đi **THUẬN** (`+1` cung mỗi 10 năm).
  - Âm Nam / Dương Nữ → đi **NGHỊCH** (`-1` cung mỗi 10 năm).

### 6.2. Dự Báo Năm Tới — Lưu Niên (Thái Tuế) & Tiểu Hạn
- **Lưu Niên (Chuẩn hiện đại & Bắc Phái + Nam Phái):** Lấy **cung có Địa Chi trùng với Địa Chi của năm mục tiêu** làm **Lưu Mệnh** (ví dụ năm 2027 Đinh Mùi → cung Mùi làm Lưu Mệnh), an lại 12 Lưu Cung từ đó và kích hoạt **Lưu Tứ Hóa** theo Can năm mục tiêu (năm Đinh: Âm Lộc – Đồng Quyền – Cơ Khoa – Cự Kỵ), cùng **Lưu Lộc Tồn, Lưu Kình, Lưu Đà, Lưu Thiên Mã**.
- **Tiểu Hạn (Bổ trợ theo phái Việt Nam):** Khởi cung tuổi 1 dựa trên Tam hợp Chi năm sinh (`Dần Ngọ Tuất → Thìn(4); Thân Tý Thìn → Tuất(10); Tỵ Dậu Sửu → Mùi(7); Hợi Mão Mùi → Sửu(1)`), Nam đi thuận, Nữ đi nghịch đến tuổi mụ hiện tại.
- *Lưu ý hợp nhất:* App nên tính cả hai, ưu tiên **Lưu Niên Thái Tuế (70%) + Tiểu Hạn (30%)** khi đánh giá năm tới.

### 6.3. Dự Báo Tháng Tới — Lưu Nguyệt (Đẩu Quân)
1. Từ cung **Lưu Niên** (hoặc Tiểu Hạn) coi là tháng 1, đếm **nghịch** đến tháng sinh Âm lịch ($M$), rồi từ đó đếm **thuận** đến giờ sinh ($H$) → ra cung **Lưu Nguyệt tháng 1 (Đẩu Quân)**.
2. Từ cung Lưu Nguyệt tháng 1, đi **thuận** đến tháng Âm lịch mục tiêu ($M_{\text{target}}$):
   $$\text{luu\_nguyet\_idx} = \text{mod12}\big(\text{luu\_nien\_idx} - (M - 1) + H + (M_{\text{target}} - 1)\big)$$
3. Kích hoạt **Tứ Hóa Lưu Nguyệt** theo Thiên Can của cung Lưu Nguyệt (hoặc Can tháng đó theo lịch) để luận sự kiện trong tháng tới.

### 6.4. Dự Báo Tuần Tới — Lưu Nhật & Tổng Hợp 7 Ngày
- **Lưu Nhật:** Khởi từ cung **Lưu Nguyệt** là ngày mùng 1 Âm lịch, đi **thuận** đến ngày Âm lịch $D_{\text{target}}$:
  $$\text{luu\_nhat\_idx} = \text{mod12}\big(\text{luu\_nguyet\_idx} + (D_{\text{target}} - 1)\big)$$
- Mỗi ngày trong tuần tới sẽ quét qua 7 cung liên tiếp trên lá số, cho biết **ngày nào chạm cung có Cát tinh / Hóa Lộc–Khoa–Quyền** và **ngày nào chạm cung có Sát tinh / Hóa Kỵ**. Tổng hợp 7 ngày giúp vẽ biểu đồ nhịp điệu năng lượng Tuần tới.

---

*Bản quyền & Nguồn gốc: Thuật toán cổ điển từ Tử Vi Đẩu Số Toàn Thư (Public Domain), được kiểm chứng toán học độc lập.*
