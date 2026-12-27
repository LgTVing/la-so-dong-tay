# Kho Tài Liệu & Chuẩn Thuật Toán Ứng Dụng Huyền Học Đa Trường Phái (Đông – Tây)

Bộ tài liệu này tổng hợp hệ thống công thức toán học, quy tắc lịch pháp – thiên văn, thuật toán lập lá số và khung suy luận dự báo theo chu kỳ (**Tuần tới**, **Tháng tới**, **Năm tới** — bao gồm Tổng quan và Chi tiết theo 7 lĩnh vực) từ các hệ thống huyền học kinh điển phương Đông và phương Tây:

1. **Lịch pháp & Thiên văn nền tảng** (Âm–Dương lịch, 24 Tiết khí, Chân Thái Dương Thời, 60 Hoa Giáp).
2. **Bát Tự / Tứ Trụ (Tử Bình)** — Phương Đông.
3. **Tử Vi Đẩu Số** — Phương Đông.
4. **Kinh Dịch & Mai Hoa Dịch Số** — Phương Đông (bổ trợ tín hiệu thời vận ngắn hạn).
5. **Chiêm Tinh Học Phương Tây (Western Astrology)** — Phương Tây (Natal Chart, Transits, Solar Return, Annual Profections).
6. **Thần Số Học (Pythagorean Numerology)** — Phương Tây (đối chiếu với Chaldean).

---

## Chạy App

Cần Node.js 22.13 trở lên.

```powershell
npm install
npm run build:kb
npm start
```

Mở `http://localhost:4173`. Lần đầu `build:kb` tải mô hình nhúng khoảng 120 MB.

Chatbot chạy ngay ở chế độ tra cứu. Muốn trả lời bằng AI: sao chép `.env.example` thành `.env`, điền `ANTHROPIC_API_KEY`, chạy lại `npm start`, rồi bật "Trả lời bằng AI" trong khung hỏi đáp.

Kiểm thử: `npm test`. Đo truy hồi: `npm run eval:rag`.

Tài liệu của app: [thiết kế](docs/11_thiet_ke_app.md), [bộ luận giải](docs/14_luan_giai.md), [danh sách phương pháp](docs/12_danh_sach_phuong_phap.md), [RAG và chatbot](docs/13_rag_va_chatbot.md), [kiểm tra dữ liệu](docs/10_kiem_tra_du_lieu.md), [đánh giá dữ liệu ngoài](docs/16_danh_gia_du_lieu_ngoai.md), [Nhị Thập Bát Tú, Lục Hào, Kỳ Môn](docs/17_nhi_thap_bat_tu_luc_hao_ky_mon.md).

Ghi công: `iztro` (MIT, bảng độ sáng sao), `astronomy-engine` (MIT), `sqlite-vec` (MIT/Apache-2.0), `multilingual-e5-small` (MIT), phông Be Vietnam Pro và Literata (SIL OFL), `lasotuvi` (MIT, bảng độ sáng và quy tắc sao phái Việt), `TuViMCP` của Manh Ha Nguyen (Apache-2.0, điều kiện cách cục Tử Vi, đã sửa đổi), `yeji-bazi-rules` (MIT, bảng Thần Sát), `tu-vi-dau-so-research` (MIT, cách đối chiếu nhiều cung), `BaziQA` (MIT) và bộ kiểm của `cardmove` (CC BY 4.0) dùng để kiểm phần tính, Wikisource (Trích Thiên Tủy, Tử Vi Đẩu Số Toàn Thư, Cùng Thông Bảo Giám, Chu Dịch, Truyện Kiều), Wikimedia Commons (tranh Tarot Rider–Waite–Smith 1909, phạm vi công cộng).

> Phần kiến trúc phía dưới là bản thiết kế ban đầu. App hiện tách riêng Đông và Tây, không chấm điểm tổng hợp.

---

## Cấu Trúc Thư Mục

```text
d:\Bói toán\
├── README.md                                         # Tổng quan kiến trúc & hướng dẫn sử dụng
├── docs/
│   ├── 01_lich_phap_va_thien_van.md                  # Thuật toán Âm lịch, Tiết khí, Can Chi, True Solar Time
│   ├── 02_bat_tu_tu_tru.md                           # Toàn tập công thức Bát Tự & dự báo Đại vận/Lưu niên/nguyệt/tuần
│   ├── 03_tu_vi_dau_so.md                            # Toàn tập thuật toán an sao Tử Vi & luận hạn
│   ├── 04_kinh_dich_mai_hoa.md                       # Quẻ Dịch & Mai Hoa Dịch Số cho dự báo chu kỳ
│   ├── 05_chiem_tinh_phuong_tay.md                   # Hành tinh, Nhà, Góc chiếu, Transits, Solar Return, Profections
│   ├── 06_than_so_hoc.md                             # Đường đời, Đỉnh cao, Năm/Tháng/Tuần/Ngày Cá nhân
│   ├── 07_bao_cao_mau_thuan_va_thong_nhat_logic.md   # Kiểm toán 14 mâu thuẫn các phái & Kiến trúc hợp nhất
│   ├── 08_nguon_tham_khao_va_thu_vien_ma_nguon_mo.md # Cổ thư, thư viện open-source & phân tích bản quyền
│   ├── 09_co_thu_va_danh_su_phuong_dong.md           # 12 Danh sư & Cổ thư Phương Đông (Ngũ Kinh Tử Bình, Toàn Thư, Hiệp Kỷ)
│   └── 10_cung_co_logic_co_dien_chuyen_sau.md        # Logic sâu: Nhân Nguyên Tư Lệnh, Chân Hóa, 14 sao Miếu/Hãm, Tuần/Triệt, Lục Hào, Kỳ Môn
└── data/
    ├── 00_schema_and_unified_taxonomy.json           # Input schema, 7 lĩnh vực, preset trọng số (có eastern_priority)
    ├── 01_can_chi_ngu_hanh_tiet_khi.json             # 10 Can, 12 Chi, Tàng Can, 60 Nạp Âm, 24 Tiết khí, Xung/Hợp
    ├── 02_bat_tu_rules.json                          # Ngũ Hổ Độn, Ngũ Thử Độn, Thập Thần, Trường Sinh, Hạn vận
    ├── 03_tu_vi_rules.json                           # 12 Cung, Cục, bảng an 14 Chính tinh, Tứ Hóa, Phụ tinh
    ├── 04_western_astrology_rules.json               # 12 Cung Hoàng Đạo, Hành tinh, Nhà, Aspects, Profections
    ├── 05_numerology_rules.json                      # Hệ chữ cái, chỉ số cốt lõi, chu kỳ 1–9 & Master Numbers
    ├── 06_contradictions_registry.json               # Danh mục 14 mâu thuẫn & chính sách mặc định cho App
    ├── 07_eastern_classical_masters_canon.json       # Cổ thư Phương Đông: Điều Hầu, 10 Cách Cục, 8 Thần Sát, 12 Cách Tử Vi, Trạch Nhật Hiệp Kỷ
    ├── 08_bazi_tuvi_deep_classical_tables.json       # Nhân Nguyên Tư Lệnh 12 tháng, Chân Hóa, 14 sao Miếu/Hãm, Tuần/Triệt, Vòng sao lớn
    └── 09_luc_hao_ky_mon_28_mansions.json            # 28 Sao Nhị Thập Bát Tú (JDN verified), Lục Hào Nạp Giáp, Kỳ Môn Độn Giáp
```

---

## Kiến Trúc Luồng Xử Lý Đề Xuất Cho App

```mermaid
flowchart LR
    A["Input Người Dùng\n(Ngày/Giờ sinh, Giới tính,\nNơi sinh, Họ tên)"] --> B["Layer 1: Calendar & Ephemeris Engine\n(UTC+7, True Solar Time, Âm lịch,\n24 Tiết khí, Kinh độ Hành tinh)"]
    B --> C1["Bát Tự Engine"]
    B --> C2["Tử Vi Engine"]
    B --> C3["Chiêm Tinh Engine"]
    B --> C4["Thần Số Học Engine"]
    B --> C5["Mai Hoa Dịch Engine"]
    C1 & C2 & C3 & C4 & C5 --> D["Layer 2: Canonical Resolver\n(Áp dụng Policy thống nhất,\nchống mâu thuẫn nội bộ)"]
    D --> E["Layer 3: Time-Window Scoring\n(Tuần tới / Tháng tới / Năm tới\ntrên 7 lĩnh vực chuẩn hóa)"]
    E --> F["Layer 4: Narrative / AI Synthesis\n(Tổng quan + Chi tiết + Khuyến nghị\ncó trích xuất căn cứ từng môn)"]
```

### Quy Tắc Vàng Khi Xây Dựng App
1. **Tách biệt tuyệt đối giữa tầng Toán học (Deterministic Engine) và tầng Diễn giải (AI/Rules Narrative):** Không bao giờ để LLM tự tính Can Chi, an sao Tử Vi, hay tính vị trí hành tinh — phải dùng thuật toán xác định (code + JSON bảng tra) rồi mới truyền JSON kết quả cho tầng diễn giải.
2. **Ghi nhận đầy đủ ngữ cảnh đầu vào:** Để tính đúng cả Đông và Tây, bộ input chuẩn nên gồm:
   - `birth_datetime_local` (YYYY-MM-DD HH:mm) + `timezone` (mặc định `Asia/Ho_Chi_Minh`, UTC+7).
   - `birth_place` (`latitude`, `longitude`) — bắt buộc cho Cung Mọc/Nhà Chiêm Tinh và Chân Thái Dương Thời trong Bát Tự.
   - `gender` (`male` | `female`) — bắt buộc cho chiều chạy Đại Vận Bát Tự và Đại Hạn Tử Vi.
   - `full_name` (tùy chọn) — cần cho chỉ số Sứ mệnh / Linh hồn / Nhân cách của Thần số học (nếu thiếu vẫn tính được Đường đời & Chu kỳ thời gian).
   - `school_preferences` (tùy chọn) — cho phép người dùng nâng cao đổi trường phái (ví dụ: giờ Tý 23h vs 00h, Tứ Hóa Nam vs Bắc phái, Whole Sign vs Placidus).
3. **Minh bạch khi có vùng giao thoa / mâu thuẫn:** Khi người dùng sinh vào các mốc nhạy cảm (23:00–23:59, sát giờ giao tiết khí, tháng nhuận, sát biên độ cung Hoàng Đạo), app cần gắn cờ `boundary_warning` thay vì im lặng đoán bừa.

---

## Tuyên Bố Minh Bạch Về Bản Quyền & Nguồn Dữ Liệu

> [!IMPORTANT]
> Bộ tài liệu Markdown và JSON trong thư mục này **được biên soạn độc lập (clean-room synthesis)** dựa trên các **hệ thống học thuật cổ điển thuộc phạm vi công cộng (Public Domain)**, các **công thức toán học – thiên văn phổ quát** (không thuộc đối tượng bảo hộ độc quyền bản quyền) và đối chiếu với các **thư viện mã nguồn mở có giấy phép công khai** (như MIT).
>
> Tài liệu này **KHÔNG** sao chép nguyên văn nội dung từ sách hiện đại có bản quyền và **KHÔNG** tự ý ghi tuyên bố giả mạo rằng "đã được các bên/tác giả hiện đại cấp phép sử dụng". Nếu trong tương lai bạn muốn nạp thêm văn bản luận giải từ các cuốn sách hiện đại hoặc API trả phí của bên thứ ba, bạn cần tự liên hệ xin phép hoặc mua giấy phép hợp lệ theo đúng pháp luật và cập nhật vào trường `license_and_provenance` tương ứng.
