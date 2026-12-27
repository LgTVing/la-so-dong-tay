# 05. Toàn Tập Thuật Toán Chiêm Tinh Học Phương Tây (Western Astrology)

**Chiêm Tinh Phương Tây (Tropical Western Astrology)** sử dụng tọa độ thiên văn thực tế của Mặt Trời, Mặt Trăng và các hành tinh trên **Mặt phẳng Hoàng Đạo (Ecliptic)** để lập Bản đồ sao gốc (**Natal Chart**) và tính tương tác hành tinh theo thời gian (**Transits**, **Solar Return**, **Annual Profections**).

---

## 1. Hệ Tọa Độ & 12 Cung Hoàng Đạo Nhiệt Đới (Tropical Zodiac)

Điểm $0^\circ$ của Hoàng Đạo Nhiệt Đới là **Điểm Xuân Phân (Vernal Equinox)**. Mỗi cung chiếm đúng **$30^\circ$** kinh độ hoàng đạo ($\lambda \in [0^\circ, 360^\circ)$):
$$\text{sign\_idx} = \lfloor \lambda / 30 \rfloor, \quad \text{degree\_in\_sign} = \lambda \bmod 30$$

| Index | Cung Hoàng Đạo | Khoảng Độ | Nguyên Tố | Phẩm Chất | Chủ Tinh (Cổ điển / Hiện đại) |
| :---: | :--- | :---: | :---: | :---: | :--- |
| 0 | **Bạch Dương (Aries)** | $0^\circ - 30^\circ$ | Lửa | Thống lĩnh (Cardinal) | Mars |
| 1 | **Kim Ngưu (Taurus)** | $30^\circ - 60^\circ$ | Đất | Kiên định (Fixed) | Venus |
| 2 | **Song Tử (Gemini)** | $60^\circ - 90^\circ$ | Khí | Linh hoạt (Mutable) | Mercury |
| 3 | **Cự Giải (Cancer)** | $90^\circ - 120^\circ$ | Nước | Thống lĩnh (Cardinal) | Moon |
| 4 | **Sư Tử (Leo)** | $120^\circ - 150^\circ$ | Lửa | Kiên định (Fixed) | Sun |
| 5 | **Xử Nữ (Virgo)** | $150^\circ - 180^\circ$ | Đất | Linh hoạt (Mutable) | Mercury |
| 6 | **Thiên Bình (Libra)** | $180^\circ - 210^\circ$ | Khí | Thống lĩnh (Cardinal) | Venus |
| 7 | **Bọ Cạp (Scorpio)** | $210^\circ - 240^\circ$ | Nước | Kiên định (Fixed) | Mars / Pluto |
| 8 | **Nhân Mã (Sagittarius)** | $240^\circ - 270^\circ$ | Lửa | Linh hoạt (Mutable) | Jupiter |
| 9 | **Ma Kết (Capricorn)** | $270^\circ - 300^\circ$ | Đất | Thống lĩnh (Cardinal) | Saturn |
| 10 | **Bảo Bình (Aquarius)** | $300^\circ - 330^\circ$ | Khí | Kiên định (Fixed) | Saturn / Uranus |
| 11 | **Song Ngư (Pisces)** | $330^\circ - 360^\circ$ | Nước | Linh hoạt (Mutable) | Jupiter / Neptune |

> **Lưu ý mâu thuẫn Tropical vs Sidereal (Chiêm tinh Vệ Đà / Ấn Độ):** Do hiện tượng tiến động trục Trái Đất, Hoàng Đạo Sidereal (Jyotish) hiện lệch sau Tropical khoảng **$24.2^\circ$** (Lahiri Ayanamsa). App cần chốt mặc định **Tropical** cho Chiêm tinh Phương Tây để khớp 100% với **24 Tiết khí của Bát Tự** (Xuân Phân = $0^\circ$ Bạch Dương!).

---

## 2. Tính Cung Mọc (Ascendant — ASC), Thiên Đỉnh (MC) & Hệ Thống 12 Nhà

### 2.1. Công thức Thiên văn tính ASC và MC
Cho Thời gian sao địa phương (Local Sidereal Time — $\text{LST}$, tính bằng độ $\theta$), vĩ độ nơi sinh $\phi$, và độ nghiêng hoàng đạo $\varepsilon \approx 23.4393^\circ$:
- **Midheaven (MC — Đỉnh Nhà 10):**
  $$\text{MC} = \text{atan2}\big(\sin\theta, \cos\theta \cos\varepsilon\big) \pmod{360^\circ}$$
- **Ascendant (ASC — Cung Mọc / Đỉnh Nhà 1):**
  $$\text{ASC} = \text{atan2}\big(\cos\theta, -(\sin\theta \cos\varepsilon + \tan\phi \sin\varepsilon)\big) \pmod{360^\circ}$$
  *(Kiểm tra góc phần tư chuẩn: ASC luôn nằm ở phía Đông đường chân trời, chênh lệch góc thuận với MC thường khoảng $60^\circ..120^\circ$ ở vĩ độ trung bình).*

### 2.2. Hệ Thống Chia Nhà (House Systems)
- **Whole Sign Houses (Khuyên dùng mặc định cho App):** Cung chứa ASC là toàn bộ Nhà 1 (`house_1_sign = floor(ASC / 30)`), cung tiếp theo là Nhà 2, v.v.
  - *Ưu điểm:* Không bao giờ bị lỗi toán học ở vĩ độ cực, đồng bộ cực đẹp với **Annual Profections** và cấu trúc **12 Cung của Tử Vi Đẩu Số**!
- **Placidus Houses (Tùy chọn nâng cao):** Phổ biến nhất trong chiêm tinh tâm lý hiện đại (tính bằng lặp hội tụ trên đường bán cung ngày/đêm).
- **Trường hợp thiếu giờ sinh (`unknown_birth_time`):** Đặt Mặt Trời làm Nhà 1 (**Solar Sign House**) và bỏ qua góc chiếu tới ASC/MC/Moon chính xác (gắn cờ giảm độ tin cậy dự báo tuần).

---

## 3. Góc Chiếu (Aspects) & Dung Sai (Orbs)

Khoảng cách góc nhỏ nhất giữa hai hành tinh $\lambda_1, \lambda_2$:
$$\Delta = \min\big(|\lambda_1 - \lambda_2|, 360^\circ - |\lambda_1 - \lambda_2|\big)$$

| Góc Chiếu | Góc Chuẩn | Tính Chất | Orb Natal | Orb Transit (Dự báo) | Ý Nghĩa Chính |
| :--- | :---: | :--- | :---: | :---: | :--- |
| **Trùng tụ (Conjunction)** | $0^\circ$ | Hợp nhất (tùy hành tinh) | $\pm 8^\circ$ | $\pm 2^\circ - 3^\circ$ | Khởi đầu mới, tập trung năng lượng cực mạnh |
| **Lục hợp (Sextile)** | $60^\circ$ | Hài hòa (Cơ hội) | $\pm 5^\circ$ | $\pm 1.5^\circ - 2^\circ$ | Cơ hội mở ra nếu chủ động nắm bắt |
| **Vuông góc (Square)** | $90^\circ$ | Căng thẳng (Thử thách) | $\pm 7^\circ$ | $\pm 2^\circ - 3^\circ$ | Ma sát, áp lực buộc phải hành động/thay đổi |
| **Tam hợp (Trine)** | $120^\circ$ | Thuận lợi (Dòng chảy) | $\pm 7^\circ$ | $\pm 2^\circ - 3^\circ$ | Trôi chảy, may mắn, dễ đạt kết quả tự nhiên |
| **Đối đỉnh (Opposition)** | $180^\circ$ | Phân cực (Cân bằng) | $\pm 8^\circ$ | $\pm 2^\circ - 3^\circ$ | Xung đột đối tác/ngoại cảnh, cao trào cần cân bằng |

> **Quy tắc cường độ Transit (Applying vs Separating):**
> - **Applying (đang tiến tới góc chính xác):** Năng lượng tích tụ mạnh (trọng số `1.0`), sự kiện sắp xảy ra.
> - **Exact (chạm đỉnh chính xác $\Delta \le 0.3^\circ$):** Đỉnh điểm kích hoạt (trọng số `1.25`).
> - **Separating (đang tách dần ra):** Năng lượng lắng xuống/thu hoạch kết quả (trọng số `0.6`).

---

## 4. Thuật Toán Dự Báo Theo 3 Khung Thời Gian (Tuần / Tháng / Năm Tới)

Điểm mạnh nhất của Chiêm Tinh Phương Tây là **phân tầng tốc độ hành tinh** cực kỳ khoa học cho từng khung thời gian:

### 4.1. Dự Báo Tuần Tới (7 ngày kế tiếp)
Theo dõi **Hành tinh nhanh (Inner Planets)** và **Chu kỳ Mặt Trăng**:
1. **Transit của Mặt Trăng (Moon — $13.2^\circ$/ngày):** Đi qua 3–4 cung/nhà trong tuần → quyết định tâm trạng và nhịp điệu từng ngày.
2. **Transit của Mercury, Venus, Mars, Sun** tới các hành tinh gốc (Natal Sun, Moon, ASC, MC, Venus, Mars) với orb chặt ($\pm 2^\circ$).
3. **Pha Trăng (Lunation):** Trăng Non (New Moon = gieo hạt), Trăng Tròn (Full Moon = cao trào/hoàn tất), Trăng Thượng/Hạ huyền (điều chỉnh) rơi vào Nhà nào trên bản đồ sao gốc.
4. **Trạng thái Nghịch Hành (Retrograde):** Đặc biệt là **Mercury Retrograde** (giao tiếp/hợp đồng/kỹ thuật), **Venus Retrograde** (tình cảm/tài chính), **Mars Retrograde** (năng lượng/xung đột).

### 4.2. Dự Báo Tháng Tới (30 ngày kế tiếp)
1. **Sun Ingress (Mặt Trời đi qua Nhà nào):** Điểm sáng chú ý chính của tháng đó (ví dụ Mặt Trời vào Nhà 10 → tâm điểm là Sự nghiệp).
2. **New Moon & Full Moon trong tháng:** 2 mốc xoay trục quan trọng nhất trong tháng, kích hoạt trực tiếp 2 Nhà tương ứng.
3. **Transit của Venus, Mars, Mercury** (tạo chuỗi góc chiếu kéo dài 1–3 tuần) + các góc chiếu trung hạn của **Jupiter/Saturn** đang đi vào pha Exact trong tháng.

### 4.3. Dự Báo Năm Tới (12 tháng kế tiếp)
Kết hợp 3 kỹ thuật kinh điển chuẩn xác và logic nhất:
1. **Outer Planet Transits (Jupiter, Saturn, Uranus, Neptune, Pluto):**
   - **Jupiter (12 năm/vòng, ~1 năm/cung):** Mang cơ hội mở rộng tới Nhà mà nó đi qua.
   - **Saturn (29.5 năm/vòng, ~2.5 năm/cung):** Mang bài học kỷ luật, cấu trúc, thử thách bền bỉ tới Nhà nó đi qua.
   - **Uranus / Neptune / Pluto:** Biến chuyển sâu sắc khi tạo góc chiếu chính xác ($\pm 1.5^\circ$) tới Mặt Trời, Mặt Trăng, ASC hoặc MC.
2. **Annual Profections (Kỹ thuật Hellenistic cực chuẩn cho lập trình):**
   - Tính tuổi dương lịch tròn tại năm mục tiêu: `age = target_year - birth_year` (sau sinh nhật).
   - **Nhà Chủ Đạo của Năm (Profected House):** `house_num = (age % 12) + 1`.
     - *Ví dụ:* Tuổi 24, 36, 48 → Nhà 1 (Bản thân); Tuổi 25, 37 → Nhà 2 (Tài chính); Tuổi 33, 45 → Nhà 10 (Sự nghiệp).
   - **Hành Tinh Chủ Năm (Lord of the Year):** Là chủ tinh cổ điển của Cung Hoàng Đạo nằm ở Nhà đó. Mọi transit chạm tới Hành Tinh Chủ Năm sẽ có trọng số gấp đôi (`×1.5`) trong suốt năm đó!
3. **Solar Return (Mặt Trời Hồi Quy):**
   - Tìm chính xác thời điểm UTC trong năm mục tiêu mà kinh độ Mặt Trời quay lại đúng bằng kinh độ Mặt Trời lúc sinh ($\lambda_{\text{Sun}}(t) = \lambda_{\text{Sun,natal}}$).
   - Lập bản đồ sao tại thời điểm đó để lấy **Solar Return ASC** (chủ đề cả năm) và vị trí Mặt Trời trong nhà Solar Return.

---

*Bản quyền & Nguồn gốc: Chiêm tinh Hellenistic & Tropical cổ điển (Public Domain); tính toán tọa độ khuyến nghị dùng thư viện MIT `astronomy-engine` hoặc `skyfield`.*
