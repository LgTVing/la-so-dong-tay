# 06. Toàn Tập Thuật Toán Thần Số Học (Numerology)

**Thần Số Học Pythagoras (Pythagorean / Western Numerology)** là hệ thống quy giản ngày sinh và họ tên về các con số rung động cơ bản (`1..9`) và các **Số Chủ Đạo / Master Numbers** (`11, 22, 33`). Đây là mảnh ghép lý tưởng cho app vì **không phụ thuộc giờ sinh** (vẫn hoạt động 100% khi người dùng không nhớ giờ sinh) và có hệ thống chu kỳ **Năm – Tháng – Tuần – Ngày Cá Nhân** cực kỳ mạch lạc.

---

## 1. Hàm Rút Gọn Chuẩn (Canonical Reduction Function)

Để tránh mâu thuẫn giữa các app thần số học, định nghĩa hàm `reduce_num(n, preserve_masters=True)`:
- Nếu `preserve_masters == True` và $n \in \{11, 22, 33\}$: **dừng rút gọn** và trả về $n$.
- Nếu $n > 9$: thay $n \leftarrow \sum \text{chữ số của } n$ và lặp lại.
- Trả về kết quả cuối cùng.
- *(Tùy chọn mở rộng: ghi nhận số Nợ Nghiệp — Karmic Debt `{13, 14, 16, 19}` ngay bước trước khi rút gọn về `{4, 5, 7, 1}` để làm tag chú thích phụ).*

---

## 2. Bảng Quy Đổi Chữ Cái (Pythagoras 1–9 vs Chaldean 1–8)

### 2.1. Hệ Pythagoras (Mặc định App)
| Số | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Chữ cái** | A, J, S | B, K, T | C, L, U | D, M, V | E, N, W | F, O, X | G, P, Y | H, Q, Z | I, R |

### 2.2. Xử Lý Họ Tên Tiếng Việt Có Dấu & Chữ `Y`
1. **Bỏ dấu tiếng Việt:** Chuẩn hóa Unicode NFD và loại bỏ toàn bộ dấu thanh/mũ (`Ă, Â → A; Đ → D; Ê → E; Ô, Ơ → O; Ư → U`) về 26 chữ cái Latinh A–Z.
2. **Quy tắc phân loại Nguyên âm (cho Linh Hồn) và Phụ âm (cho Nhân Cách):**
   - Nguyên âm cố định: `A, E, I, O, U`.
   - Chữ `Y` (điểm dễ gây sai khác giữa các phần mềm):
     - `Y` là **Nguyên âm** khi đứng một mình hoặc tạo âm tiết nguyên âm không có nguyên âm khác kề cạnh phát âm chính (ví dụ: `MY`, `VY`, `LY`, `THUY`, `QUYNH`).
     - `Y` là **Phụ âm** khi đứng ngay trước một nguyên âm tạo âm bán nguyên âm đầu (ví dụ: `YEN` → một số phái coi Y là phụ âm, nhưng trong tiếng Việt `YÊN` lại là nguyên âm đôi `iê` → **Khuyến nghị chuẩn hóa cho tên tiếng Việt:** coi `Y` là **Nguyên âm** trừ khi đứng ở vị trí không phát âm nguyên âm theo quy tắc rõ ràng, hoặc để cờ cấu hình `vietnamese_y_as_vowel = true`).

---

## 3. Các Chỉ Số Cốt Lõi (Core Profile)

Cho ngày sinh Dương lịch $(D, M, Y)$ và Họ tên chuẩn hóa:

1. **Số Đường Đời (Life Path Number — Quan trọng nhất):**
   - **Phương pháp Chuẩn Pythagoras (Component Reduction — Mặc định App):**
     $$\text{LP} = \text{reduce}\big(\text{reduce}(M) + \text{reduce}(D) + \text{reduce}(Y)\big)$$
   - *(Lưu ý: Phương pháp cộng ngang Straight Addition đôi khi cho ra Master Number khác — xem mục Mâu thuẫn 07).*
2. **Số Ngày Sinh (Birthday Number):** $\text{BD} = \text{reduce}(D, \text{preserve\_masters}=\text{True})$.
3. **Số Thái Độ (Attitude Number):** $\text{ATT} = \text{reduce}(D + M, \text{preserve\_masters}=\text{False})$.
4. **Số Sứ Mệnh / Biểu Đạt (Expression / Destiny):** Tổng giá trị tất cả chữ cái trong Họ Tên (rút gọn từng từ trước rồi cộng tổng, hoặc cộng toàn bộ — mặc định rút gọn từng từ/tên theo trường phái Decoz).
5. **Số Linh Hồn (Soul Urge / Heart's Desire):** Tổng các **Nguyên âm** trong Họ Tên.
6. **Số Nhân Cách (Personality):** Tổng các **Phụ âm** trong Họ Tên.
7. **Số Trưởng Thành (Maturity):** $\text{MAT} = \text{reduce}(\text{LP} + \text{Expression})$ (bắt đầu kích hoạt rõ từ tuổi 35–40).

### 4 Đỉnh Cao Cuộc Đời (Pinnacles) & 4 Thử Thách (Challenges)
Gọi $m = \text{reduce}(M, \text{False})$, $d = \text{reduce}(D, \text{False})$, $y = \text{reduce}(Y, \text{False})$, và $LP_{\text{single}} = \text{reduce}(\text{LP}, \text{False})$:
- **Tuổi kết thúc Đỉnh Cao 1:** $A_1 = 36 - LP_{\text{single}}$
- **Tuổi kết thúc Đỉnh Cao 2:** $A_2 = A_1 + 9$
- **Tuổi kết thúc Đỉnh Cao 3:** $A_3 = A_2 + 9$
- **Đỉnh Cao 4:** Từ $A_3 + 1$ đến cuối đời.
- **Giá trị 4 Đỉnh Cao (giữ Master 11, 22):**
  - $P_1 = \text{reduce}(m + d)$
  - $P_2 = \text{reduce}(d + y)$
  - $P_3 = \text{reduce}(P_1 + P_2)$
  - $P_4 = \text{reduce}(m + y)$
- **Giá trị 4 Thử Thách (0–8):**
  - $C_1 = |m - d|$, $C_2 = |d - y|$, $C_3 = |C_1 - C_2|$, $C_4 = |m - y|$.

---

## 4. Thuật Toán Dự Báo Theo Thời Gian (Năm / Tháng / Tuần / Ngày Cá Nhân)

Thần số học hoạt động theo **chu kỳ sóng 9 nhịp lồng nhau** (9 năm → 9 tháng → 9 ngày).

### 4.1. Năm Cá Nhân (Personal Year — PY $\in \{1..9\}$)
$$\text{PY} = \text{reduce}\big(\text{reduce}(M_{\text{birth}}, \text{False}) + \text{reduce}(D_{\text{birth}}, \text{False}) + \text{reduce}(Y_{\text{target}}, \text{False}), \text{preserve\_masters}=\text{False}\big)$$
- **Chính sách mốc chuyển năm (giải quyết mâu thuẫn):**
  - **Mặc định App:** Đổi từ **01/01 Dương lịch** (đồng bộ với Universal Year và lịch kế hoạch năm), đồng thời gắn **Vùng Chuyển Tiếp (Transition Zone)** từ Tháng 10–12 năm trước và quanh Sinh Nhật. *(Cho phép user tùy chọn chế độ "Đổi theo Sinh Nhật" trong Cài đặt).*
- **Tóm tắt chu kỳ 9 Năm Cá Nhân:**
  - `1`: Khởi đầu mới, gieo hạt, độc lập, khai phá.
  - `2`: Hợp tác, kiên nhẫn, phát triển mối quan hệ, ngoại giao.
  - `3`: Sáng tạo, giao tiếp, mở rộng xã hội, biểu đạt.
  - `4`: Xây nền tảng, kỷ luật, làm việc chăm chỉ, củng cố tài chính/sức khỏe.
  - `5`: Tự do, đột phá, dịch chuyển, thay đổi bất ngờ.
  - `6`: Gia đình, trách nhiệm, tình yêu, chăm sóc và hài hòa.
  - `7`: Chiêm nghiệm, học sâu, phân tích, nghỉ ngơi nội tâm (tránh mở rộng liều lĩnh).
  - `8`: Thu hoạch lớn, quyền lực, tài chính, sự nghiệp, nhân quả rõ rệt.
  - `9`: Hoàn tất chu kỳ, buông bỏ cái cũ, nhân đạo, chuẩn bị trang mới.

### 4.2. Tháng Cá Nhân (Personal Month — PM $\in \{1..9\}$)
$$\text{PM} = \text{reduce}\big(\text{PY} + M_{\text{target}}, \text{preserve\_masters}=\text{False}\big)$$
*(Một số hệ giữ `11` và `22` khi rơi vào tháng đặc biệt; app lưu `raw_pm` để gắn nhãn phụ Master nếu có, còn chỉ số chính quy về `1..9`).*

### 4.3. Ngày Cá Nhân (Personal Day — PD $\in \{1..9\}$)
$$\text{PD} = \text{reduce}\big(\text{PM} + D_{\text{target}}, \text{preserve\_masters}=\text{False}\big)$$

### 4.4. Tuần Cá Nhân (Personal Week — Chuẩn Hóa Cho App)
Trong Thần số học không có một công thức "Personal Week" duy nhất được công nhận toàn cầu (có 2 biến thể: lấy PD của Thứ 2 đầu tuần, hoặc tính theo số tuần trong năm `ISO Week`). Để **đảm bảo tính logic và khớp chặt với 7 Ngày Cá Nhân**, app áp dụng công thức tổng hợp sau:
1. Tính đầy đủ 7 giá trị $\text{PD}(d_1), \dots, \text{PD}(d_7)$ của tuần mục tiêu.
2. **Chủ đề chi phối tuần (Dominant Theme):** Kết hợp $\text{PM}$ (bối cảnh tháng) với các điểm đỉnh trong 7 ngày:
   - Ngày có `PD ∈ {1, 3, 5, 8}` → Ngày thuận hành động / mở rộng / tài chính.
   - Ngày có `PD ∈ {2, 6}` → Ngày thuận hợp tác / tình cảm / gia đình.
   - Ngày có `PD ∈ {4, 7, 9}` → Ngày thuận củng cố / nghiên cứu / rà soát / kết thúc việc tồn đọng.
3. Tính **Chỉ số Tuần đại diện:** `PW_anchor = reduce(PM + week_of_month)` (với `week_of_month` $\in \{1..5\}$) làm từ khóa chủ đề tuần, luôn đối chiếu không mâu thuẫn với 7 `PD` chi tiết.

---

*Bản quyền & Nguồn gốc: Hệ thống số học Pythagoras thuộc di sản tri thức cổ điển (Public Domain); quy tắc chuẩn hóa tên tiếng Việt và tổng hợp tuần được thiết kế độc lập.*
