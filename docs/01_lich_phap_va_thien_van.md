# 01. Lịch Pháp, Thiên Văn & Nền Tảng Can Chi – Ngũ Hành

Mọi sai số trong các ứng dụng huyền học (Bát Tự sai trụ, Tử Vi sai cục, Chiêm Tinh sai cung Mọc) phần lớn đều bắt nguồn từ **tầng lịch pháp và thiên văn đầu vào**. Tài liệu này chuẩn hóa toàn bộ công thức nền tảng chung cho cả hệ thống Đông và Tây.

---

## 1. Chuẩn Hóa Thời Gian Đầu Vào

### 1.1. Ngày Julius (Julian Day Number — JDN & JD)
Mọi phép tính Can Chi ngày, vị trí Mặt Trời – Mặt Trăng, và kinh độ hành tinh đều nên quy đổi trước về **Julian Day (JD)** theo công thức thiên văn chuẩn (Jean Meeus, *Astronomical Algorithms*):

Với ngày Dương lịch $(Y, M, D)$ (với $D$ có thể gồm phần thập phân của giờ UTC):
- Nếu $M \le 2$: đặt $Y' = Y - 1$, $M' = M + 12$. Ngược lại $Y' = Y$, $M' = M$.
- Với lịch Gregory (từ 15/10/1582 trở đi):
  $$A = \lfloor Y' / 100 \rfloor, \quad B = 2 - A + \lfloor A / 4 \rfloor$$
- Julian Day:
  $$JD = \lfloor 365.25 (Y' + 4716) \rfloor + \lfloor 30.6001 (M' + 1) \rfloor + D + B - 1524.5$$
- Số ngày nguyên (JDN tại 12:00 trưa cùng ngày lịch):
  $$JDN = \lfloor JD + 0.5 \rfloor$$

### 1.2. Giờ Mặt Trời Chân Thật (True Solar Time — TST)
Trong Bát Tự (và đôi khi Tử Vi khi xét giờ giao canh), múi giờ hành chính (ví dụ UTC+7 lấy kinh tuyến chuẩn $105^\circ\text{E}$) có thể lệch so với Mặt Trời thực tại địa phương:
- Hà Nội ($105.85^\circ\text{E}$): lệch $+3.4$ phút so với giờ trung bình múi $105^\circ\text{E}$.
- TP. Hồ Chí Minh ($106.63^\circ\text{E}$): lệch $+6.5$ phút.
- Điện Biên ($103.02^\circ\text{E}$): lệch $-7.9$ phút.
- Đà Nẵng ($108.20^\circ\text{E}$): lệch $+12.8$ phút.

Công thức tính Chân Thái Dương Thời:
$$T_{\text{TST}} = T_{\text{local}} + 4 \times (\lambda_{\text{birth}} - 15 \times \text{TZ}) + \text{EoT}(d)$$
Trong đó:
- $\lambda_{\text{birth}}$: Kinh độ nơi sinh (độ Đông dương, Tây âm).
- $\text{TZ}$: Múi giờ hành chính (Việt Nam = $+7$).
- $\text{EoT}(d)$: Phương trình thời gian (Equation of Time, dao động từ $-14.2$ đến $+16.4$ phút trong năm), xấp xỉ:
  $$B = \frac{360^\circ}{365} (d - 81), \quad \text{EoT} \approx 9.87 \sin(2B) - 7.53 \cos(B) - 1.5 \sin(B) \text{ (phút)}$$

> **Cảnh báo kỹ thuật:** Tử Vi Việt Nam truyền thống đa phần dùng giờ đồng hồ UTC+7, còn Bát Tự hiện đại khuyến nghị dùng TST (đặc biệt khi sinh gần ranh giới giờ chẵn/lẻ). App nên lưu cả hai và cho phép bật/tắt TST trong cấu hình (xem [07_bao_cao_mau_thuan_va_thong_nhat_logic.md](file:///d:/Bói toán/docs/07_bao_cao_mau_thuan_va_thong_nhat_logic.md)).

---

## 2. Chuyển Đổi Dương Lịch ↔ Âm Lịch Việt Nam

Thuật toán chuẩn hóa phổ biến nhất tại Việt Nam do **TS. Hồ Ngọc Đức** công bố dựa trên *Astronomical Algorithms* của Jean Meeus (đã được port rộng rãi theo giấy phép nguồn mở):

### 4 Quy tắc cốt lõi của Âm Lịch Việt Nam (UTC+7)
1. **Múi giờ chuẩn:** Tính theo kinh tuyến $105^\circ\text{E}$ (**UTC+7**). *(Lưu ý: Lịch Trung Quốc dùng UTC+8 nên thỉnh thoảng ngày Sóc hoặc Tết Âm lịch có thể lệch 1 ngày giữa Việt Nam và Trung Quốc, ví dụ năm 1985, 2007, 2030!)*
2. **Ngày mùng 1 (Sóc):** Là ngày lịch dương chứa thời điểm Mặt Trăng và Mặt Trời cùng kinh độ hoàng đạo ($\lambda_{\text{Moon}} - \lambda_{\text{Sun}} = 0^\circ$) quy về múi giờ UTC+7.
3. **Tháng 11 (Tháng Tý):** Là tháng Âm lịch luôn chứa ngày **Đông Chí** ($\lambda_{\text{Sun}} = 270^\circ$).
4. **Tháng nhuận:** Nếu giữa hai tháng 11 liên tiếp có 13 kỳ Sóc (13 tháng âm), thì **tháng đầu tiên không chứa Trung Khí** (kinh độ Mặt Trời là bội số của $30^\circ$: $0^\circ, 30^\circ, \dots, 330^\circ$) sẽ là tháng nhuận và mang tên của tháng ngay trước nó.

---

## 3. Hệ Thống 24 Tiết Khí (Solar Terms)

Bát Tự **KHÔNG** dùng tháng Âm lịch mà dùng **12 Tiết (Jie)** để chia tháng dựa trên kinh độ hoàng đạo Mặt Trời ($\lambda_{\text{Sun}}$):

| Tháng Bát Tự | Địa Chi | Tiết Khí Khởi Đầu (Jie) | $\lambda_{\text{Sun}}$ | Trung Khí Giữa Tháng (Qi) | $\lambda_{\text{Sun}}$ | Ngày Dương Lịch xấp xỉ |
| :---: | :---: | :--- | :---: | :--- | :---: | :--- |
| 1 | **Dần** | Lập Xuân (立春) | $315^\circ$ | Vũ Thủy (雨水) | $330^\circ$ | 04/02 – 05/03 |
| 2 | **Mão** | Kinh Trập (驚蟄) | $345^\circ$ | Xuân Phân (春分) | $0^\circ$ | 06/03 – 04/04 |
| 3 | **Thìn** | Thanh Minh (清明) | $15^\circ$ | Cốc Vũ (穀雨) | $30^\circ$ | 05/04 – 05/05 |
| 4 | **Tỵ** | Lập Hạ (立夏) | $45^\circ$ | Tiểu Mãn (小滿) | $60^\circ$ | 06/05 – 05/06 |
| 5 | **Ngọ** | Mang Chủng (芒種) | $75^\circ$ | Hạ Chí (夏至) | $90^\circ$ | 06/06 – 06/07 |
| 6 | **Mùi** | Tiểu Thử (小暑) | $105^\circ$ | Đại Thử (大暑) | $120^\circ$ | 07/07 – 07/08 |
| 7 | **Thân** | Lập Thu (立秋) | $135^\circ$ | Xử Thử (處暑) | $150^\circ$ | 08/08 – 07/09 |
| 8 | **Dậu** | Bạch Lộ (白露) | $165^\circ$ | Thu Phân (秋分) | $180^\circ$ | 08/09 – 07/10 |
| 9 | **Tuất** | Hàn Lộ (寒露) | $195^\circ$ | Sương Giáng (霜降) | $210^\circ$ | 08/10 – 06/11 |
| 10 | **Hợi** | Lập Đông (立冬) | $225^\circ$ | Tiểu Tuyết (小雪) | $240^\circ$ | 07/11 – 06/12 |
| 11 | **Tý** | Đại Tuyết (大雪) | $255^\circ$ | Đông Chí (冬至) | $270^\circ$ | 07/12 – 05/01 |
| 12 | **Sửu** | Tiểu Hàn (小寒) | $285^\circ$ | Đại Hàn (大寒) | $300^\circ$ | 06/01 – 03/02 |

> **Liên kết Đông – Tây cực đẹp:** Các Trung Khí ($0^\circ, 30^\circ, 60^\circ, \dots, 330^\circ$) chính là **điểm nhập cung (Ingress) của 12 Cung Hoàng Đạo Nhiệt Đới** trong Chiêm Tinh Phương Tây! Ví dụ: Xuân Phân ($0^\circ$) = $0^\circ$ Bạch Dương; Hạ Chí ($90^\circ$) = $0^\circ$ Cự Giải; Thu Phân ($180^\circ$) = $0^\circ$ Thiên Bình; Đông Chí ($270^\circ$) = $0^\circ$ Ma Kết.

---

## 4. Hệ Thống Thiên Can, Địa Chi & 60 Hoa Giáp

### 4.1. 10 Thiên Can (Chỉ số $0..9$)
| Index | Thiên Can | Âm / Dương | Ngũ Hành | Phương Vị |
| :---: | :--- | :---: | :---: | :--- |
| 0 | **Giáp (甲)** | Dương | Mộc | Đông |
| 1 | **Ất (乙)** | Âm | Mộc | Đông |
| 2 | **Bính (丙)** | Dương | Hỏa | Nam |
| 3 | **Đinh (丁)** | Âm | Hỏa | Nam |
| 4 | **Mậu (戊)** | Dương | Thổ | Trung ương |
| 5 | **Kỷ (己)** | Âm | Thổ | Trung ương |
| 6 | **Canh (庚)** | Dương | Kim | Tây |
| 7 | **Tân (辛)** | Âm | Kim | Tây |
| 8 | **Nhâm (壬)** | Dương | Thủy | Bắc |
| 9 | **Quý (癸)** | Âm | Thủy | Bắc |

### 4.2. 12 Địa Chi (Chỉ số $0..11$)
| Index | Địa Chi | Con Giáp (VN) | Âm / Dương | Ngũ Hành | Khung Giờ | Mùa |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- |
| 0 | **Tý (子)** | Chuột | Dương* | Thủy | 23:00 – 00:59 | Đông |
| 1 | **Sửu (丑)** | Trâu | Âm | Thổ | 01:00 – 02:59 | Cuối Đông |
| 2 | **Dần (寅)** | Hổ | Dương | Mộc | 03:00 – 04:59 | Xuân |
| 3 | **Mão (卯)** | Mèo (TQ: Thỏ) | Âm | Mộc | 05:00 – 06:59 | Xuân |
| 4 | **Thìn (辰)** | Rồng | Dương | Thổ | 07:00 – 08:59 | Cuối Xuân |
| 5 | **Tỵ (巳)** | Rắn | Âm* | Hỏa | 09:00 – 10:59 | Hạ |
| 6 | **Ngọ (午)** | Ngựa | Dương* | Hỏa | 11:00 – 12:59 | Hạ |
| 7 | **Mùi (未)** | Dê | Âm | Thổ | 13:00 – 14:59 | Cuối Hạ |
| 8 | **Thân (申)** | Khỉ | Dương | Kim | 15:00 – 16:59 | Thu |
| 9 | **Dậu (酉)** | Gà | Âm | Kim | 17:00 – 18:59 | Thu |
| 10 | **Tuất (戌)** | Chó | Dương | Thổ | 19:00 – 20:59 | Cuối Thu |
| 11 | **Hợi (亥)** | Lợn | Âm* | Thủy | 21:00 – 22:59 | Đông |

*\*Lưu ý học thuật: Về hình thể (Thể), Địa Chi chẵn là Dương, lẻ là Âm (Tý Dương, Tỵ Âm, Ngọ Dương, Hợi Âm). Về bản khí (Dụng) bên trong Tàng Can, Tý tàng Quý (Âm Thủy), Ngọ tàng Đinh (Âm Hỏa), Tỵ tàng Bính (Dương Hỏa), Hợi tàng Nhâm (Dương Thủy).*

### 4.3. Công Thức Tính Can Chi Toán Học (Verified)
- **Can Chi Năm $Y$** (với Bát Tự: nếu sinh trước giờ Lập Xuân của năm $Y$ thì dùng $Y - 1$; với Tử Vi: dùng năm Âm lịch $Y_{\text{lunar}}$):
  $$\text{Can}_{\text{năm}} = (Y + 6) \bmod 10, \quad \text{Chi}_{\text{năm}} = (Y + 8) \bmod 12$$
  *(Kiểm chứng: $Y = 2026 \Rightarrow \text{Can} = 2032 \bmod 10 = 2$ (Bính), $\text{Chi} = 2034 \bmod 12 = 6$ (Ngọ) → **Bính Ngọ**! Đúng 100%.)*
- **Can Chi Ngày từ $JDN$** (Julian Day Number nguyên tại 12:00 trưa):
  $$\text{Can}_{\text{ngày}} = (JDN + 9) \bmod 10, \quad \text{Chi}_{\text{ngày}} = (JDN + 1) \bmod 12$$
  *(Kiểm chứng: Ngày 01/01/2000 có $JDN = 2451545 \Rightarrow \text{Can} = 2451554 \bmod 10 = 4$ (Mậu), $\text{Chi} = 2451546 \bmod 12 = 6$ (Ngọ) → **Mậu Ngọ**! Đúng chuẩn lịch vạn niên.)*

### 4.4. Ngũ Hành Sinh – Khắc
- **Tương Sinh:** Mộc → Hỏa → Thổ → Kim → Thủy → Mộc.
- **Tương Khắc:** Mộc → Thổ → Thủy → Hỏa → Kim → Mộc.

Toàn bộ bảng **60 Hoa Giáp Nạp Âm** đầy đủ (từ Giáp Tý *Hải Trung Kim* đến Quý Hợi *Đại Hải Thủy*) được lưu sẵn dạng machine-readable tại [01_can_chi_ngu_hanh_tiet_khi.json](file:///d:/Bói toán/data/01_can_chi_ngu_hanh_tiet_khi.json).

---

*Bản quyền & Nguồn gốc: Công thức thiên văn chuẩn (Jean Meeus / lịch pháp cổ điển Trung–Việt) thuộc kiến thức toán học – lịch pháp công cộng; tài liệu do hệ thống biên soạn độc lập.*
