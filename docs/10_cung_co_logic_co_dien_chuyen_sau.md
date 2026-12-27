# 10. Củng Cố Logic Cổ Điển Chuyên Sâu & Mở Rộng Hệ Thống Phương Đông

Tài liệu này nâng cấp tầng tính toán cổ điển từ mức cơ bản lên **mức học thuật chuyên sâu (production-grade)**, lấp đầy các khoảng trống dễ gây sai lệch trong các app huyền học thông thường, đồng thời mở rộng thêm 3 hệ thống cổ truyền lớn (**Lục Hào Nạp Giáp**, **Kỳ Môn Độn Giáp**, **Nhị Thập Bát Tú**) và định vị rõ các cổ thư mở rộng (**Đại Lục Nhâm**, **Quỷ Cốc Tử**, **Lý Hư Trung**).

---

## PHẦN 1: Củng Cố Logic Cổ Điển Bát Tự

### 1.1. Nhân Nguyên Tư Lệnh (Phân Nhật Dụng Sự — *Uyên Hải Tử Bình* & *Tam Mệnh Thông Hội*)
Thay vì chỉ gán tỷ lệ tĩnh `60/30/10%` cho Tàng Can của Chi Tháng, cổ nhân chia mỗi tháng Tiết khí (~30 ngày tính từ đúng giờ giao Tiết khí *Jie*) thành các giai đoạn để biết **Thiên Can nào đang thực sự Tư Lệnh (cầm quyền)** vào đúng ngày sinh:

- **Nhóm Tứ Sinh (`7 – 7 – 16`):**
  - **Dần:** Mậu 7 ngày → Bính 7 ngày → Giáp 16 ngày.
  - **Tỵ:** Mậu 7 ngày → Canh 7 ngày → Bính 16 ngày.
  - **Thân:** Mậu 7 ngày → Nhâm 7 ngày → Canh 16 ngày.
  - **Hợi:** Mậu 7 ngày → Giáp 7 ngày → Nhâm 16 ngày.
- **Nhóm Tứ Chính (`10 – 20`, riêng Ngọ `10 – 9 – 11`):**
  - **Tý:** Nhâm 10 ngày → Quý 20 ngày.
  - **Mão:** Giáp 10 ngày → Ất 20 ngày.
  - **Ngọ:** Bính 10 ngày → Kỷ 9 ngày → Đinh 11 ngày.
  - **Dậu:** Canh 10 ngày → Tân 20 ngày.
- **Nhóm Tứ Mộ (`9 – 3 – 18`):**
  - **Thìn:** Ất 9 ngày → Quý 3 ngày → Mậu 18 ngày.
  - **Mùi:** Đinh 9 ngày → Ất 3 ngày → Kỷ 18 ngày.
  - **Tuất:** Tân 9 ngày → Đinh 3 ngày → Mậu 18 ngày.
  - **Sửu:** Quý 9 ngày → Tân 3 ngày → Kỷ 18 ngày.

> **Ứng dụng vào thuật toán App:** Tính `days_since_jie = (birth_datetime - current_jie_datetime).days`. Xác định `commander_stem` đang tư lệnh → cộng thêm `+20%` trọng số cho Can đó trong Chi Tháng (và nếu Can đó **thấu lộ** lên Thiên Can các trụ thì gắn cờ `chan_than_dac_dung` — Chân Thần Đắc Dụng, định Cách Cục cực kỳ chuẩn xác!).

### 1.2. Điều Kiện "Chân Hóa" vs "Hợp Trói" (*Trích Thiên Tủy*)
Lỗi phổ biến nhất của phần mềm Bát Tự là cứ thấy Thiên Can Ngũ Hợp (ví dụ Giáp–Kỷ) là lập tức biến cả hai thành Thổ. Logic cổ điển chuẩn bắt buộc kiểm tra **3 điều kiện đồng thời** để **Hóa Thật (Chân Hóa)**:
1. **Liền kề:** Hai Can nằm ở 2 trụ sát nhau (Năm–Tháng, Tháng–Ngày, hoặc Ngày–Giờ). Nếu cách 1–2 trụ → gọi là *Dao Hợp*, lực yếu (`30%`), **KHÔNG hóa**.
2. **Đắc Nguyệt Lệnh hóa thần:** Địa Chi tháng sinh thuộc chính Ngũ Hành hóa thần hoặc hành sinh cho hóa thần (ví dụ Giáp–Kỷ hóa Thổ cần sinh tháng Thìn/Tuất/Sửu/Mùi hoặc Tỵ/Ngọ).
3. **Không bị phá hóa:** Không có Thiên Can liền kề khắc trực diện hóa thần, và Nhật Chủ nếu tham gia hợp thì không có gốc rễ quá vượng chống lại việc hóa.
- **Nếu không đạt đủ 3 điều kiện:** Trạng thái là **Hợp Nhi Bất Hóa (Hợp Trói / Hợp Bạn)** — hai Can giữ nguyên ngũ hành gốc nhưng **giảm 40% lực tác động** (nếu Kỵ Thần bị hợp trói → Cát; nếu Dụng Thần bị hợp trói → Hung).

### 1.3. Quy Tắc Khoảng Cách & Giải Xung — Giải Hợp
- **Hệ số khoảng cách giữa 2 trụ:** Sát nhau = `1.0`; Cách 1 trụ = `0.5`; Cách 2 trụ (Năm–Giờ) = `0.25`.
- **Tam Hợp vs Bán Hợp vs Củng Hợp:**
  - Đủ 3 chi (Tam Hợp Cục): lực `1.0`.
  - 2 chi có Tướng Tinh (`Tý, Ngọ, Mão, Dậu` — Bán Hợp): lực `0.65`.
  - 2 chi thiếu Tướng Tinh (`Dần–Tuất`, `Thân–Thìn`, `Hợi–Mùi`, `Tỵ–Sửu` — Củng Hợp): lực `0.35`, chỉ kích hoạt mạnh khi Đại Vận / Lưu Niên đưa Tướng Tinh đến điền thực!
- **Tham Hợp Vong Xung:** Khi 1 Địa Chi vừa gặp Lục Hợp vừa gặp Lục Xung, lực Xung giảm `50%` (vì mải hợp mà quên xung), nhưng khi Lưu Niên/Lưu Nguyệt đến xung phá hợp thì biến động bùng phát mạnh hơn.

---

## PHẦN 2: Củng Cố Logic Cổ Điển Tử Vi Đẩu Số

### 2.1. Độ Sáng 14 Chính Tinh (Miếu – Vượng – Đắc – Bình – Hãm)
Một sao trong Tử Vi **không thể chấm điểm tốt/xấu nếu thiếu độ sáng tại cung tọa thủ**. Hệ số nhân cường độ năng lượng chuẩn hóa trong [08_bazi_tuvi_deep_classical_tables.json](file:///d:/Bói toán/data/08_bazi_tuvi_deep_classical_tables.json):
- **Miếu địa (`M`):** hệ số `1.4` (phát huy tối đa mặt tốt, khắc chế sát tinh).
- **Vượng địa (`V`):** hệ số `1.2` (sáng mạnh, ổn định).
- **Đắc địa (`Đ`):** hệ số `1.0` (tốt vững vàng).
- **Bình hòa (`B`):** hệ số `0.75` (trung bình, phụ thuộc nhiều vào phụ tinh đi cùng).
- **Hãm địa (`H`):** hệ số `0.35` (tối/yếu, dễ bộc lộ mặt tiêu cực trừ khi gặp Tuần/Triệt hoặc Hóa Khoa/Lộc cứu giải).

### 2.2. Thuật Toán Tuần Không & Triệt Không (*Tử Vi Đẩu Số Toàn Thư* & Phái Việt Nam)
Hai sao Không đặc biệt có năng lực **"đảo ngược cục diện"** của một cung:
- **Tuần Không (Tuần Trung Không Vong):** Đóng giữa 2 cung Không Vong của cặp Can–Chi Năm sinh:
  $$\text{jia\_branch} = \text{mod12}(\text{year\_branch} - \text{year\_stem}), \quad \text{tuan} = [\text{mod12}(\text{jia\_branch} - 2), \text{mod12}(\text{jia\_branch} - 1)]$$
- **Triệt Không (Triệt Lộ Không Vong):** Phụ thuộc Thiên Can Năm sinh:
  - Giáp / Kỷ → `[Thân (8), Dậu (9)]`
  - Ất / Canh → `[Ngọ (6), Mùi (7)]`
  - Bính / Tân → `[Thìn (4), Tỵ (5)]`
  - Đinh / Nhâm → `[Dần (2), Mão (3)]`
  - Mậu / Quý → `[Tý (0), Sửu (1)]`
- **Quy tắc tính điểm Tuần/Triệt:**
  - Chính tinh **Miếu/Vượng** gặp Tuần/Triệt → giảm `35–45%` lực cát (tỏa sáng bị ngăn trở, đặc biệt Triệt mạnh tiền vận trước 30 tuổi, Tuần ảnh hưởng đều suốt đời).
  - Chính tinh **Hãm** gặp Tuần/Triệt → **đảo chiều tích cực** (giảm `50%` lực hung, phản vi kỳ cách!).
  - **Cung Vô Chính Diệu (không có chính tinh)** đắc Tuần hoặc Triệt → vững vàng, tránh bị sát tinh xung phá.

### 2.3. Các Vòng Sao Phụ Tinh Trọng Yếu Hoàn Chỉnh
Toàn bộ công thức đã được mã hóa tại [08_bazi_tuvi_deep_classical_tables.json](file:///d:/Bói toán/data/08_bazi_tuvi_deep_classical_tables.json):
1. **Vòng Thái Tuế (12 sao — khởi từ Chi Năm sinh đi thuận):** Thái Tuế, Thiếu Dương, Tang Môn, Thiếu Âm, Quan Phù, Tử Phù, Tuế Phá, Long Đức, Bạch Hổ, Phúc Đức, Điếu Khách, Trực Phù. *(Khi luận Lưu Niên: bộ Lưu Thái Tuế – Lưu Tang Môn – Lưu Bạch Hổ – Lưu Điếu Khách rất nhạy để phát hiện biến động năm tới!)*
2. **Vòng Bác Sĩ (12 sao — khởi từ cung Lộc Tồn; Dương Nam/Âm Nữ thuận, Âm Nam/Dương Nữ nghịch):** Bác Sĩ, Lực Sĩ, Thanh Long, Tiểu Hao, Tướng Quân, Tấu Thư, Phi Liêm, Hỷ Thần, Bệnh Phù, Đại Hao, Phục Binh, Quan Phủ.
3. **Vòng Trường Sinh (12 sao — khởi theo Ngũ Hành Cục; Dương Nam/Âm Nữ thuận, Âm Nam/Dương Nữ nghịch):**
   - Thủy Nhị Cục & Thổ Ngũ Cục → khởi **Thân (8)**.
   - Mộc Tam Cục → khởi **Hợi (11)**.
   - Kim Tứ Cục → khởi **Tỵ (5)**.
   - Hỏa Lục Cục → khởi **Dần (2)**.
4. **Hỏa Tinh & Linh Tinh (Sát tinh cực nhạy về sự kiện bất ngờ):** Khởi từ cung gốc theo Tam Hợp Chi Năm sinh, đếm theo Giờ sinh (bảng đầy đủ trong JSON).

### 2.4. Mô Hình Chấm Điểm Tam Phương Tứ Chính & Giáp Cung
Khi đánh giá một cung bất kỳ $P$ (ví dụ cung Lưu Niên, Lưu Nguyệt hay Quan Lộc):
$$\text{Score}(P) = 0.50 \cdot S(P) + 0.25 \cdot S(P + 6) + 0.10 \cdot S(P + 4) + 0.10 \cdot S(P + 8) + 0.05 \cdot \frac{S(P-1) + S(P+1)}{2}$$
*(Trong đó $P+6$ là Xung Chiếu, $P+4$ & $P+8$ là Tam Hợp, $P \pm 1$ là Nhị Giáp — xử lý được cả trường hợp cung Vô Chính Diệu bằng cách mượn `70%` sao của cung Xung Chiếu $P+6$!)*

---

## PHẦN 3: Mở Rộng Thêm Nguồn Cổ Thư & Hệ Thống Phương Đông

### 3.1. Nhị Thập Bát Tú (28 Sao — *Hiệp Kỷ Biện Phương Thư*)
Bổ sung tầng thứ 3 cho Trạch Nhật (bên cạnh 12 Trực và 12 Thần Hoàng Đạo) bằng công thức đã kiểm chứng tuyệt đối với lịch vạn niên:
$$\text{mansion\_idx} = (\text{JDN} + 11) \bmod 28 \quad (0 = \text{Giác Mộc Giao}, \dots, 20 = \text{Sâm Thủy Viên}, \dots, 27 = \text{Chẩn Thủy Dẫn})$$
*(Kiểm chứng: 01/01/2025 có $JDN = 2460677 \Rightarrow (2460677 + 11) \bmod 28 = 20$ = **Sâm Thủy Viên**, Thứ Tư hành Thủy — khớp 100% lịch vạn niên!)*

### 3.2. Lục Hào Nạp Giáp (*Kinh Phòng*, *Bốc Phệ Chính Tông*, *Tăng San Bốc Dịch*)
Là bước nâng cấp tự nhiên của Mai Hoa Dịch Số khi người dùng muốn dự báo chi tiết 1 chủ đề trong tuần/tháng:
- Mỗi Quẻ 6 hào được gán **Địa Chi** (Nạp Giáp theo 8 Quái), từ đó so với **Ngũ Hành Bản Cung** sinh ra **Lục Thân** (*Phụ Mẫu, Huynh Đệ, Tử Tôn, Thê Tài, Quan Quỷ*) — trực tiếp ánh xạ 1-1 với 7 lĩnh vực (Thê Tài = Tài chính/Vợ; Quan Quỷ = Sự nghiệp/Áp lực/Chồng; Phụ Mẫu = Học vấn/Giấy tờ/Nhà cửa; Tử Tôn = Phúc đức/Ý tưởng/Giải ách).
- Gán **Lục Thú** (Thanh Long, Chu Tước, Câu Trận, Đằng Xà, Bạch Hổ, Huyền Vũ) theo **Thiên Can Ngày** gieo quẻ.
- Xét **Nguyệt Kiến (Chi Tháng)** và **Nhật Thần (Chi Ngày)** sinh/khắc/xung/hợp từng hào để định chính xác ngày ứng nghiệm (**Ứng Kỳ**) trong tuần tới hoặc tháng tới!

### 3.3. Kỳ Môn Độn Giáp (*Kỳ Môn Độn Giáp Thống Tông* / *Ngự Định Kỳ Môn Bảo Giám*)
- Phối hợp **Cửu Cung Lạc Thư** (8 phương vị Đông–Tây–Nam–Bắc–4 góc + Trung cung) với **Bát Môn**, **Cửu Tinh**, **Bát Thần** và **Tam Kỳ Lục Nghi**.
- Chia theo 24 Tiết khí: từ **Đông Chí → Hạ Chí** dùng **Dương Độn (đi thuận)**; từ **Hạ Chí → Đông Chí** dùng **Âm Độn (đi nghịch)**; mỗi Tiết khí có 3 Nguyên (Thượng – Trung – Hạ, mỗi Nguyên 5 ngày = 60 canh giờ).
- **Giá trị thực chiến cho App:** Sinh mục *"Phương hướng & Khung giờ cát lợi trong Tuần tới"* (ưu tiên 3 Cát Môn: **Khai Môn** – sự nghiệp/khai trương; **Hưu Môn** – quý nhân/nghỉ dưỡng/ngoại giao; **Sinh Môn** – tài lộc/kinh doanh/bất động sản).

### 3.4. Đánh Giá Các Cổ Thư Mở Rộng Khác (Tránh Mâu Thuẫn Khi Tích Hợp)
- **Đại Lục Nhâm (*Lục Nhâm Đại Toàn* — Quách Phác / Trần Công Hiến):** Đứng đầu Tam Thức về luận sự việc nhân sự ngắn hạn (Tứ Khóa – Tam Truyền – 12 Thiên Tướng). Độ phức tạp lập trình rất cao; thích hợp làm module chuyên sâu Giai đoạn 3 (chuyên hỏi đáp sự việc cụ thể).
- **Quỷ Cốc Tử (*Lưỡng Đầu Kiềm*):** Chỉ dựa trên 2 yếu tố (Can Năm + Can Giờ → $10 \times 10 = 100$ cách cục). Độ phân giải thấp hơn Tứ Trụ (518,400 tổ hợp) rất nhiều → chỉ dùng làm **mục đọc thêm cổ truyền**, KHÔNG dùng để chấm điểm dự báo chính.
- **Lý Hư Trung (*Lý Hư Trung Mệnh Thư*, đời Đường):** Lấy Nạp Âm Năm làm gốc (tiền thân của Tử Bình). Trong App hiện đại, chỉ dùng Nạp Âm để xem **mức độ hòa hợp ngũ hành bản mệnh** giữa 2 người hoặc giữa bản mệnh với Cục Tử Vi; **KHÔNG để Nạp Âm ghi đè Nhật Chủ** của Bát Tự!

---

*Bản quyền & Nguồn gốc: Tổng hợp từ các bộ cổ thư kinh điển thuộc phạm vi công cộng (Public Domain); toàn bộ công thức hóa, trọng số và kiểm chứng toán học được biên soạn độc lập.*
