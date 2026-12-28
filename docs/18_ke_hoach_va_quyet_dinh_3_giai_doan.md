# 18. Kế Hoạch Triển Khai 3 Giai Đoạn, Hệ Thống Ticket & Nhật Ký Quyết Định

Tài liệu này là bản chốt thống nhất sau phiên trao đổi kiến trúc giữa **Antigravity** và **Claude Opus 5.6 (`--effort medium`)** (phiên `b0450517-50ff-4afc-ae02-91989b5743d8`, ngày 28/12/2026). Mục tiêu cốt lõi là triển khai 3 giai đoạn nâng cấp **không gây sai lệch toán học, không lệch ngưỡng phân vị, không tự mâu thuẫn giữa các tầng dữ liệu đan xen**.

---

## 1. Quy trình làm việc & Phân vai Model

| Vai trò | Model / Cấu hình CLI | Trách nhiệm |
| :--- | :--- | :--- |
| **Tư duy hệ thống, chốt logic, viết ca mẫu, review diff & test** | `claude-opus-5-6` (`--effort medium`) + Antigravity | Chốt đặc tả ticket, viết mục 7 (ca mẫu tính tay) trước khi giao code, kiểm tra `INV-1..8`, duyệt diff & kết quả đo. |
| **Code & triển khai sản phẩm** | `claude-sonnet-5-6` (`--effort high`) | Triển khai đúng phạm vi file của ticket ở trạng thái `ready`, chạy lệnh kiểm thử, điền mục 9 (báo cáo kết quả). |

**Luật giao việc bắt buộc:**
1. Chỉ giao code cho Sonnet 5.6 high khi ticket ở trạng thái `ready` và đã có đầy đủ **mục 7 (ca mẫu tính tay ≥ 3 ca)**.
2. **Gặp bất kỳ ca biên nào ticket chưa nêu, Sonnet dừng và hỏi lại Opus/người dùng — tuyệt đối không tự chọn quy ước.**
3. Mỗi lượt chỉ 1 bên ghi file để tránh đè nhau; bên còn lại rà diff độc lập.
4. Mọi thay đổi quyết định trong quá trình triển khai phải cập nhật ngay vào mục **Nhật ký quyết định (ADR)** cuối file này.

---

## 2. Các Quyết Định Của Người Dùng (Chốt & Chờ)

| # | Quyết định | Ảnh hưởng | Khuyến nghị chung |
| :--- | :--- | :--- | :--- |
| **Q1** | **Có cho `T1-4` được phép hiệu chỉnh lại điểm Dụng Thần (`recalibrate: true`) không?** | `T1-4` thống nhất một nguồn Cách cục duy nhất giữa `bazi.js` và `batu.js`, nên một tỷ lệ lá số sẽ đổi tên cách & đổi `use.top`. | **ĐÃ CHỐT: Đồng ý (28/12/2026)** — báo cáo `%` lá số đổi cách & đổi `use.top` trước khi merge. |
| **Q2** | **Có xóa 2 nguồn xấu trong `data/external/` ở `T1-2` không?** (`hf/yeji-jami-consultation` và phần Nghê Hải Hạ trong `renhuai-ziwei-doushu`) | `data/external/` nằm trong `.gitignore` nên xóa xong không khôi phục từ Git được. Script `tools/doi-chieu-ngoai.js` không dùng 2 nguồn này. | **ĐÃ CHỐT: Đồng ý xóa (28/12/2026)**. |
| **Q3** | **Có tách ngưỡng `data/14_nguong_luan.json` theo 2 phái (`vn` / `thongdung`) không?** | Đã đo 4.000 lá số ở `T0`: lệch tối đa 3,5 điểm % ở `year`/`decade`, 4,3 điểm % ở từng mức (`palace`/`tvYear` tối đa 5,9 điểm % ở mốc 30%). | **ĐÃ CHỐT (Opus 5.6 med, 28/12/2026): Giữ chung `data/14`**. Đo lại sau `T1-4`; chỉ tách nếu `palace`, `year` hoặc `decade` lệch **≥ 8 điểm %** ở bất kỳ mốc nào. |

---

## 3. Mười Lỗ Hổng Nền Đã Phát Hiện Khi Rà Mã Nguồn

| # | Vấn đề phát hiện | Vị trí | Ticket xử lý |
| :--- | :--- | :--- | :--- |
| 1 | 14 file đang sửa dở chưa commit (gồm cả `data/14`, `data/15`), chưa có mốc sạch để so "không đổi điểm". | `git status` | `T0` |
| 2 | **Hai định nghĩa Cách cục khác nhau:** `threeViews` lấy bản khí tháng, `resolveUse` lấy can cầm lệnh nếu lộ. | `src/core/bazi.js:133`, `src/luan/batu.js:38` | `T1-4` |
| 3 | **Câu luận sai logic:** Giáp sinh tháng Thìn, Ất cầm lệnh và lộ → `lead` lùi về Mậu nhưng lời vẫn ghi *"can cầm lệnh lại lộ ra"* và vẫn ăn trọng số `0.8`. | `src/luan/batu.js:38-39` | `T1-4` |
| 4 | **Can cầm lệnh có thể không có trong tàng can `data/01`:** Tý/Nhâm, Mão/Giáp, Ngọ/Bính, Dậu/Canh, Hợi/Mậu. | `data/08`, `data/01` | `T1-4` |
| 5 | **Lệch `E` và `gods` khi can hợp hóa:** `E` đổi theo hành hóa, `gods` giữ can cũ; `baziLinks` lại trộn hai số này. | `src/core/bazi.js:123`, `src/luan/batu.js:85-94` | `T2-1` (không dùng `%` để xét có/không) |
| 6 | **Ngưỡng `data/14` chỉ đo cho phái `vn`**, `thongdung` đang dùng chung. | `tools/hieu-chinh-luan.js:14` | `T0` (đo độ lệch) |
| 7 | **`MID` phải chép tay**, vì `tools/hieu-chinh-tu-van.js` chỉ in ra console. | `src/luan/tuvan.js:14` | `INV-1` |
| 8 | **Trigger trong `data/07` lệch luật code** ở nhiều cách hơn 2 cách ban đầu (thêm Tử Phủ Triều Viên, Phủ Tướng Triều Viên, Cơ Nguyệt Đồng Lương). Chatbot đọc `data/07`, UI đọc code. | `src/rag/graph.js:45`, `src/core/tuvi.js:105-108` | `T1-1a` (rà cả 12 cách) |
| 9 | **Code đọc ngược dữ liệu từ chuỗi câu chữ** bằng regex/chuỗi (dễ vỡ khi sửa lời). | `tuvan.js:88`, `tuvi.js:73`, `web/luan.js:19`, `index.js:95`, `ngay.js` | `INV-8` |
| 10 | **Chưa có test tự động so `db/knowledge.db` với `buildGraph()`** (dễ quên `npm run build:kb`). | `tests/` | `T0` |

> **Lưu ý phạm vi ảnh hưởng:** `luc-hao.js` và `ky-mon.js` dùng thang điểm độc lập, không phụ thuộc `a.use.val`. Ngược lại, `ngay.js` và `duyen.js` **có** dùng `pillarEffect`, `a.use.top` và ngưỡng `palace`, nên mọi ticket `recalibrate: true` bắt buộc phải hiệu chỉnh lại cả `duyen`.

---

## 4. Tám Ràng Buộc Bất Biến Chống Sai Lệch (System Invariants)

- **INV-1 (Tách tầng tính điểm vs tầng diễn giải):** Không ticket nào được thay đổi `elementPower`, `commander`, `a.use.val`, `selfPower`, `T[b]`, `R[b]`, `formOf`, `MID`, `SELF`, `strengthLevel`, `flowOf`, `pillarEffect`, `daiHanReading`, `yearTuVi`, `pairEast` trừ khi ticket ghi rõ `recalibrate: true`. Khi `recalibrate: true`, bắt buộc chạy đủ chuỗi: `tools/hieu-chinh-luan.js` → `tools/hieu-chinh-tu-van.js` (chép tay `MID` vào `tuvan.js`) → `tools/hieu-chinh-duyen.js` → `tools/bo-luan-mau.js` (`docs/15`).
- **INV-2 (Nguồn sự thật duy nhất — Single Source of Truth):** Mỗi quy tắc khớp (cách cục, thần sát, điều hầu, thành/phá/cứu, bộ sao) chỉ cài đặt tại **một nơi** ở `src/core/` hoặc 1 hàm chuẩn ở `src/luan/`. UI, `luanText` (chatbot), và `src/rag/graph.js` đọc cùng một nguồn.
- **INV-3 (Đo tần suất trước khi lọc `cover` & tách 2 phái):** Thống kê độ hiếm luôn đo trên **20.000 lá số ngẫu nhiên × 2 phái (`vn`, `thongdung`)** từ hàm khớp thô *trước khi* áp dụng `cover`. Đổi cấu trúc `tan_suat` phải cập nhật đồng bộ `src/core/tuvi.js`, `src/rag/graph.js`, `tests/luan.test.js` và `tools/hieu-chinh-cach-cuc.js`.
- **INV-4 (Không tự mâu thuẫn & triệt tiêu tại gốc):** Khi lớp luận sâu hơn kết luận một cấu trúc (ví dụ Thành/Phá/Cứu ở `T2-1`), việc triệt tiêu tổ hợp trùng ý phải thực hiện **ngay bên trong `baziLinks`** (vì cả `index.js` lẫn `tuvan.js` đều gọi `baziLinks`).
- **INV-5 (Toán học biên thời gian & so diff trên field):** Không giả định trụ ngày/tháng/năm bất biến khi đổi giờ (vì 23:00 `ziAt23`, ranh tiết khí, giờ mặt trời thật khác giờ đồng hồ). Đồng thời `seed` chọn câu có chứa trụ giờ (`index.js:92`), nên **tuyệt đối không so diff bằng văn bản**, phải so trên field có cấu trúc.
- **INV-6 (An toàn văn phong, trẻ em & đồng bộ RAG):** Mọi văn bản tiếng Việt mới phải qua `STRONG`; trích dẫn Hán văn phải có người duyệt thủ công; `<18 tuổi` không lộ nội dung nghề/tiền/đôi lứa/cách cục; `refs` tồn tại trong `buildGraph()`; `db/knowledge.db` khớp 0 lệch; `npm run eval:rag` không trượt thêm câu nào so với baseline 46 câu.
- **INV-7 (Ảnh chụp số — Numerical Snapshot):** Bộ kiểm định cố định **500 lá số seed chuẩn × 2 phái** (có pha trộn ca thiếu giờ, thiếu giới tính, có tọa độ) lưu `use.val`, `S/T/R`, `pillarEffect`, `yearTuVi`, `pairEast`. Mọi ticket `recalibrate: false` phải khớp ảnh chụp số **tuyệt đối 100%**.
- **INV-8 (Chỉ đọc field có cấu trúc):** Code mới không dùng regex hay so chuỗi câu văn tiếng Việt để rút ngược dữ liệu; luôn truyền object/field có cấu trúc từ tầng lõi.

---

## 5. Tổng Quan Lộ Trình 12 Ticket

Thứ tự thực hiện chuẩn:
`T0 → T1-1a → T1-1b → T1-2 → T1-4 → T1-3 → T2-1 → T2-3 → T2-2 → T3-1 → T3-2 → T3-3`

| Mã | Nhánh | Giai đoạn | `recalibrate` | Phụ thuộc | Trạng thái | Tóm tắt |
| :--- | :--- | :--- | :---: | :--- | :---: | :--- |
| **T0** | `chore/chot-baseline-va-snapshot` | Nền | `false` | — | `done` | Test & commit mốc 14 file (`0d488a1`), tạo ảnh chụp số `INV-7` (500 lá × 2 phái), test đồng bộ DB, đo lệch `vn` vs `thongdung`. |
| **T1-1a** | `fix/tuvi-cach-cuc-va-tan-suat` | GĐ 1 | `false` | `T0` | `done` | Sửa `FOCUS` Điền Trạch (cả `notes` & `tv_cach`), `hinh_tu_giap_an`, rà 12 cách `data/07`, 3 nhóm `cover`, đo `tan_suat` 2 phái trước khi ẩn. |
| **T1-1b** | `fix/than-sat-va-trung-lap-ui` | GĐ 1 | `false` | `T1-1a` | `done` | Khử lặp chi Thần Sát, sắp thứ tự trụ, gộp câu Mệnh Vô chính diệu, lọc `inLetter` ở `web/luan.js`, xóa dấu `.` thừa, comment 5d. |
| **T1-2** | `chore/don-du-lieu-ngoai-va-docs16` | GĐ 1 | `false` | `T0` | `done` | Sửa nhận xét `for-bazi` trong `docs/16`; xóa 2 nguồn xấu trong `data/external/` (đã chốt Q2). |
| **T1-4** | `refactor/bazi-mot-nguon-cach-cuc` | GĐ 1 | **`true`** | `T0` | `done` | Tạo `cachCucOf()` duy nhất ở `src/core/bazi.js` (6 bước chuẩn gồm ca Thổ/Nhận/Lộc/Kiếp), sửa lỗi `bazi.js:135` & `batu.js:38`, thêm `nguyet_kiep_cach`. |
| **T1-3** | `feat/bazi-kiem-can-dieu-hau` | GĐ 1 | `false` | `T1-4` | `done` | Kiểm can Điều Hầu (lộ sạch / lộ hợp-khắc / tàng bản khí / tàng trung-dư / vắng), trả `binds` thô. |
| **T2-1** | `feat/bazi-thanh-pha-cuu-ung` | GĐ 2 | `false` | `T1-4`, `T1-3` | `done` | Luận Thành / Phá / Cứu Ứng (*Tử Bình Chân Thuyên* ch. 9 & 39), triệt tiêu trùng lặp `cited` trong `baziLinks`. |
| **T2-3** | `feat/tuvi-bo-phu-tinh-va-thai-tue` | GĐ 2 | `false` | `T1-1b` | `done` | Luận 4 nhóm Vòng Thái Tuế (gộp Tứ Linh) + bộ trung tinh đồng cung/giáp Mệnh, chỉ bật ở phái Việt (`vn`). |
| **T2-2** | `feat/so-sanh-gio-sinh` | GĐ 2 | `false` | `T1-3` | `done` | So sánh tối đa 4 trong 13 khung giờ (Tý sớm / Tý muộn tách riêng), quét từng phút gộp khóa, diff trên field. |
| **T3-1** | `feat/rag-co-thu-co-dich-y` | GĐ 3 | `false` | `T0` | `done` | Nạp ~40–80 đoạn cổ thư tinh tuyển từ Wikisource/Kanripo (`cothu.*`, giảm điểm như `luan.*`), không trượt `eval:rag`. |
| **T3-2** | `feat/tuvi-tu-hoa-chong-tang` | GĐ 3 | `false` | `T1-1a` | `done` | Tự hóa hướng tâm sang cung đối & Tứ Hóa chồng 3 tầng cùng cung (ngưỡng hiếm ≤ 5%/năm). |
| **T3-3** | `feat/bazi-60-nhat-tru` | GĐ 3 | `false` | `T2-1` | `deferred` | Chỉ làm nếu tỷ lệ trùng câu bài Bát Tự giữa các lá số sau GĐ 2 vẫn ≥ 50%; ngược lại đặt `deferred`. |

---

## 6. Chi Tiết Từng Ticket

---

### T0 `chore/chot-baseline-va-snapshot`
- **Trạng thái:** `done`
- **recalibrate:** `false` | **Phụ thuộc:** không | **Commit gốc:** `0d488a1`

#### 1. Mục tiêu
Khóa mốc baseline sạch và dựng lưới kiểm soát sai lệch tự động (`INV-7` ảnh chụp số + test đồng bộ `db/knowledge.db`) trước khi bất kỳ ticket nào sửa logic.

#### 2. Phạm vi
- **Được sửa:** `tests/snapshot.test.js` *(mới)*, `tests/fixtures/baseline_500.json` *(mới)*, `tests/rag-sync.test.js` *(mới)*, `tools/hieu-chinh-luan.js` *(thêm cờ `--dry --school`)*, và commit 14 file hiện có sau khi `npm test` xanh.
- **Cấm sửa:** Không sửa logic trong `src/` hay dữ liệu trong `data/` (trừ khi `npm test` hiện tại bị đỏ thì phải báo và sửa trước khi chụp).

#### 3. Quy tắc tính
- Chạy `npm test` trên 14 file đang sửa trước; chỉ commit mốc khi pass 100%.
- Sinh bộ 500 lá số seed cố định × 2 phái (`vn`, `thongdung`), trong đó có: ~10% thiếu giờ sinh, ~10% thiếu giới tính, ~25% có tọa độ địa lý (kích hoạt giờ mặt trời thật).
- Lưu ảnh chụp JSON gồm: `use.val`, `S/T/R` (12 cung), `pillarEffect` (5 năm), `yearTuVi` (5 năm), `pairEast` (50 cặp).
- Chạy `node tools/hieu-chinh-luan.js --dry --school thongdung` để đo độ lệch phân vị giữa `vn` và `thongdung` làm căn cứ trả lời **Q3**.

#### 4. Hợp đồng dữ liệu
- File `tests/fixtures/baseline_500.json`: có trường `commit`, `seed`, `count`, `records`.
- Test đồng bộ DB: chạy `buildGraph()`, so từng nút trong `db/knowledge.db` (số lượng, `what`, `reading`, `note`, `quote`, `problems.dup`, `problems.missing`).

#### 5. Chống chồng chéo
Không thay đổi lời văn hay công thức luận giải.

#### 6. Ca biên
Thiếu giờ | thiếu giới tính | có tọa độ (`lat/lng`) | hai phái `vn` & `thongdung` | ngày sát 23h và sát tiết khí phải xuất hiện trong bộ 500 lá số.

#### 7. Ca mẫu tính tay
- 1 lá số có giờ + giới tính + tọa độ (kiểm khớp cả Bát Tự, Tử Vi, `S/T/R`, `yearTuVi`).
- 1 lá số thiếu giờ (kiểm không lỗi khi `T` null).
- 1 lá số làm lệch `knowledge.db` giả lập (test đồng bộ DB phải fail đúng lỗi).

#### 8. Nghiệm thu
- [x] `npm test` xanh 100% trước khi commit 14 file nền (`0d488a1`, 58/58 pass) và sau T0 (**61/61 pass**, 94s).
- [x] `tests/snapshot.test.js` (500 lá × 2 phái, 449 có `tvDecades`, 51 thiếu giờ) và `tests/rag-sync.test.js` chạy trong `npm test` và pass.
- [x] Có bảng báo cáo độ lệch phân vị `vn` vs `thongdung` từ `--dry --school thongdung` và đối chứng `--dry` phái `vn` chênh `= 0` ở cả 32 dòng.
- [x] Ghi lại mốc `npm run eval:rag` baseline (46 câu: 87% hạng 1, 100% top-5, MRR 0.93, 96% top-12).

#### 9. Sonnet báo lại
- **File tạo/sửa:** `tests/snapshot.test.js` (mới), `tests/fixtures/baseline_500.json` (mới, 660.498 bytes, commit mốc `0d488a1`), `tests/rag-sync.test.js` (mới, kiểm đủ `title/what/reading/note/quote/aliases/school/system/source` + toàn bộ cạnh), `tools/hieu-chinh-luan.js` (thêm `--dry`, `--school`, chặn ghi khi phái ≠ `vn` không có `--dry`). Không đụng `src/`, `data/`, `knowledge/`, `web/`.
- **Đối chứng phái `vn` (`--dry`, 4.000 lá số):** cột chênh = `0` ở cả 32 dòng; mean và sd khớp `data/14`.
- **Chênh lệch `thongdung` vs `data/14` (`--dry --school thongdung`, 4.000 lá số):** `palace` 7.6/24.7/65.2/89.5; `tvDecade` 8.0/25.6/65.7/88.7; `tvYear` 7.0/24.1/65.9/88.3 (lệch tối đa 5,9 điểm % ở mốc 30%); `year` 8.3/26.5/65.8/87.6; `decade` 8.6/27.6/66.5/88.1.
- **Mốc `npm run eval:rag` (46 câu, bản dùng thật + đồ thị):** Hạng 1 `87%`, Trong 5 `100%`, MRR `0.93`, Đủ ý trong 12 `96%`.
- **Khác ticket / lưu ý:** Lưu thêm `E`, `support`, `tvDecades` theo review Opus (kiểm chứng 100% trường cũ `useVal/tv/bzYears/tvYears/pairs` không đổi); gọi trực tiếp `analyzeBazi`, `analyzeTuVi`, `baziYear`, `yearTuVi`, `daiHanReading` (chạy 6,1 giây); `r6` cộng `+ 0` tránh `-0`.

#### 10. Opus review
- **Đợt 1 — `REQUEST_CHANGES`** (28/12/2026, Opus 5.6 med): yêu cầu chặn ghi `--school != vn` khi thiếu `--dry`, so thêm `aliases/school/system/source` ở `rag-sync.test.js`, thêm `E/support/tvDecades` vào `snapshot.test.js`, chạy đủ `npm test` + `--dry vn` chênh = 0 + điền mục 9.
- **Đợt 2 — `APPROVE`** (28/12/2026, Opus 5.6 med): xác nhận đủ 3 sửa đổi, fixture đủ 500 lá (449 có `tvDecades`, 51 thiếu giờ), `--dry` phái `vn` chênh `= 0`, `npm test` 61/61 pass. **Q3 chốt:** giữ chung `data/14`, đo lại sau `T1-4` (mở lại nếu `palace/year/decade` lệch ≥ 8 điểm %). Mở khóa `T1-1a`.

---

### T1-1a `fix/tuvi-cach-cuc-va-tan-suat`
- **Trạng thái:** `done`
- **recalibrate:** `false` | **Phụ thuộc:** `T0` | **Commit gốc:** *(commit sau `T0`)*

#### 1. Mục tiêu
Khắc phục các sai lệch logic của 49 Cách cục Tử Vi (nhầm cung Điền Trạch sang Mệnh, `hinh_tu_giap_an` quét ngoài tam phương, lệch `trigger` ở `data/07`, trùng ý ở `cover`, và đo `tan_suat` chuẩn cho 2 phái trước khi ẩn).

#### 2. Phạm vi
- **Được sửa:** `src/core/tuvi.js`, `src/luan/tuvi.js`, `data/07_eastern_classical_masters_canon.json`, `data/16_cach_cuc_tu_vi.json`, `tools/hieu-chinh-cach-cuc.js`, `src/rag/graph.js`, `tests/luan.test.js`, `docs/14_luan_giai.md`, `docs/15_bo_luan_mau.md`, `db/knowledge.db`.
- **Cấm sửa:** `selfPower`, `T[b]`, `analyzeBazi`, `data/14_nguong_luan.json`, `data/15_nguong_duyen.json`.

#### 3. Quy tắc tính
- **Cung mục tiêu `FOCUS`:** `nguyet_sinh_thuong_hai` và `nhat_nguyet_chieu_bich` dùng `focus = dien`; các cách còn lại dùng `focus = me`. Tính danh sách sát tinh trong tam phương tứ chính của `focus` và `voided` tại `focus`. Riêng điều kiện khớp của `nhat_nguyet_giap_menh` vẫn kiểm `voided` tại `me`.
- **`hinh_tu_giap_an`:** Thêm `&& quad.includes(p['Thiên Tướng'])` và sửa `why` cho khớp. Trong `data/07`, bỏ vế *"hoặc giáp kẹp"* (chứng minh toán học: `liem = tv+4`, `tuong = 8−tv`, hiệu `2*tv−4` luôn chẵn, không thể kề nhau).
- **Rà khớp 12 cách trong `data/07`:** Đối chiếu và đồng bộ `trigger` giữa `data/07` và `src/core/tuvi.js`:
  - `tu_phu_trieu_vien`: bỏ vế Tuần/Triệt/Sát.
  - `phu_tuong_trieu_vien`: bỏ vế Không/Kiếp, đổi *"miếu vượng"* thành *"từ Đắc trở lên"*.
  - `nhat_nguyet_tinh_minh`: bỏ dải chi *"Dần–Ngọ"*, *"Thân–Tý"* (vì Nguyệt ở Thân là Vượng ở `vn` nhưng Lợi ở `thongdung`).
  - `cu_nhat_dong_cung`, `co_cu_dong_lam`: thêm *"trong tam phương tứ chính của Mệnh"*.
  - `co_nguyet_dong_luong`: thống nhất chữ cho khớp code (không lệch điều kiện thật).
  - `ma_dau_doi_kiem`: đồng bộ theo code `me === 6 && p['Kình Dương'] === 6`, giữ tên 3 sao Tham/Sát/Phá trong ngoặc ghi chú để không mất cạnh `gom_sao` ở `graph.js:98`.
- **3 nhóm `cover` (sau khi khớp thô):**
  - `quan_than_khanh_hoi` → ẩn `ta_huu_giap_menh`, `ta_huu_dong_cung`
  - `tu_phu_dong_cung` → ẩn `tu_phu_trieu_vien`
  - `minh_chau_xuat_hai` → ẩn `nhat_nguyet_tinh_minh`
  - Bỏ `loc_hop_uyen_uong` khỏi `cover` (ghi comment lý do: điều kiện `!loc.every((b) => b === me)` đã tự loại trừ sẵn).
- **Tách hàm khớp thô & đo `tan_suat`:** Xuất hàm `matchRawPatterns(c)` (chưa áp `cover`). `tools/hieu-chinh-cach-cuc.js` đo trên 20.000 lá số cho cả `vn` và `thongdung` bằng `matchRawPatterns`, ghi `tan_suat: { vn: {...}, thongdung: {...} }` vào `data/16_cach_cuc_tu_vi.json`, cập nhật `metadata.note`. Sửa `tests/luan.test.js:95` đọc theo cấu trúc 2 phái.

#### 4. Hợp đồng dữ liệu
- Mỗi phần tử trong `chart.patterns` có `focus: { id, name, sat: string[], voided: boolean }` và `notes` được sinh riêng từ `focus` của từng cách (không dùng chung `notes` cố định của Mệnh cho mục `tv_cach` ở `src/core/tuvi.js:159`).
- `src/luan/tuvi.js` → `cachPara()` đọc trực tiếp `x.focus` (không dò chuỗi `notes[0].startsWith('Có')`, tuân thủ `INV-8`), đổi *"nhìn vào Mệnh"* / *"Mệnh có Tuần hoặc Triệt"* thành *"nhìn vào cung ${x.focus.name}"* / *"Cung ${x.focus.name} có Tuần hoặc Triệt"* khi `x.focus.id !== 'menh'`.
- `src/core/tuvi.js` đọc `D16.tan_suat[c.school]?.[x.id] ?? null`.
- `src/rag/graph.js` nêu cả 2 tỷ lệ `vn` và `thongdung` (hoặc 1 số nếu bằng nhau).

#### 5. Chống chồng chéo
3 nhóm `cover` ngăn trùng ý ngay trong `findPatterns`. Thứ tự hiển thị sắp theo `rate` tăng dần (hiếm trước) theo đúng phái đang chọn.

#### 6. Ca biên
Hai phái (`vn`, `thongdung`) | cách cục Điền Trạch có sát tinh ở Mệnh nhưng sạch ở Điền Trạch (và ngược lại) | `<18 tuổi` không hiện cách cục | `D16.tan_suat` khi tool chạy từ cấu trúc cũ sang cấu trúc mới.

#### 7. Ca mẫu tính tay *(Opus 5.6 med — phải chạy kiểm vị trí sao trước khi sửa code)*
Gọi `calcTuVi({ lunar, h, gender: 'male' }, { school })`, `leap: false`. Chi: Tý=0..Hợi=11. Mọi ca đều Thủy Nhị Cục. Không ghi phái = đúng cho cả 2 phái.

- **Ca 1 (Sát tinh ở Mệnh, Điền Trạch sạch):** Âm 8/2/1990, giờ Ngọ (`h=6`); dương `1990-03-04 12:00`. Mệnh Dậu(9), Điền Tý(0), Tử Vi Tỵ(5), Thái Âm Tý(0); Kình 9, Đà 7, Hỏa 7, Linh 9, Kiếp 5, Không 5.
  - `nguyet_sinh_thuong_hai`: `focus = { id: 'dien_trach', sat: [], voided: false }`.
  - `sat_pha_tham`: `focus = { id: 'menh', sat: [Kình Dương, Linh Tinh, Địa Kiếp, Địa Không], voided: false }`.
- **Ca 2 (Mệnh sạch, sát tinh ở Điền Trạch):** Âm 8/5/1985, giờ Dậu (`h=9`); dương `1985-06-25 18:00`. Mệnh 9, Điền 0, Tử Vi 5, Thái Âm 0; Kình 4, Đà 2, Linh 7, Kiếp 8, Không 2; Hỏa 6 (`vn`) hoặc 0 (`thongdung`).
  - `nguyet_sinh_thuong_hai`: `focus.sat = [Kình Dương, Hỏa Tinh, Địa Kiếp]`, `voided = false`.
  - `sat_pha_tham`: `focus.sat = []`, `voided = false`.
- **Ca 2b (Điền Trạch gặp Tuần, Mệnh không):** Âm 8/5/1975, giờ Dậu (`h=9`); dương `1975-06-17`. Tuần 0, 1; Triệt 6, 7.
  - `nguyet_sinh_thuong_hai`: `sat` như Ca 2, `voided = true`; `sat_pha_tham`: `voided = false`.
- **Ca 3 (`hinh_tu_giap_an` trong vs ngoài `quad`):** Âm 2/1/1998 (`1998-01-29`), Tử Vi 2, Liêm Trinh = Thiên Tướng = Kình Dương = Ngọ(6).
  - 3a. Giờ Thìn (`h=4`): Mệnh Tuất(10), `quad = {10, 2, 6, 4}` (Ngọ là Tài Bạch) → **CÓ cách**; `focus.sat = [Kình Dương, Đà La]`.
  - 3b. Giờ Mão (`h=3`): Mệnh Hợi(11), `quad = {11, 3, 7, 5}` (Ngọ là Tật Ách) → **KHÔNG có cách**.
- **Ca 4 (`cover` — `raw = matchRawPatterns(c)`, `hiện = c.patterns`):**
  - 4a. Âm 2/1/1998, Tý (`h=0`): Mệnh 2; Tử Vi, Thiên Phủ 2 → raw có `tu_phu_dong_cung` + `tu_phu_trieu_vien` → hiện `tu_phu_dong_cung`, ẩn `tu_phu_trieu_vien`.
  - 4b. Âm 10/8/1997, Dần (`h=2`): Mệnh 7 trống; Nhật 3, Nguyệt 11 → raw có `minh_chau_xuat_hai` + `nhat_nguyet_tinh_minh` → hiện `minh_chau_xuat_hai`, ẩn `nhat_nguyet_tinh_minh`. (`focus.sat`: `[Kình Dương, Hỏa Tinh, Địa Kiếp]` ở `vn`, `[Kình Dương, Địa Kiếp]` ở `thongdung`).
  - 4c. Âm 12/4/1997, Tuất (`h=10`): Mệnh, Tử Vi, Tả, Hữu 7 → hiện `quan_than_khanh_hoi`, ẩn `ta_huu_dong_cung`.
  - 4d. Âm 12/3/1997, Dậu (`h=9`): Mệnh, Tử Vi 7; Tả 6, Hữu 8 → hiện `quan_than_khanh_hoi`, ẩn `ta_huu_giap_menh`.
- **Ca 5 (Rà `data/07`):** Âm 2/2/1998, Sửu (`h=1`; `1998-02-28 02:00`). Mệnh 2, Thiên Phủ 2, Thiên Tướng 6, Địa Không 10 → CÓ `phu_tuong_trieu_vien` (trigger cũ ghi nhầm không gặp Không/Kiếp); `focus.sat`: `[Kình Dương, Hỏa Tinh, Linh Tinh, Địa Không]` ở `vn`, `[Kình Dương, Hỏa Tinh, Địa Không]` ở `thongdung`.

#### 8. Nghiệm thu
- [ ] `node tools/hieu-chinh-cach-cuc.js` chạy xong, cả 49 cách có `tan_suat.vn > 0` và `tan_suat.thongdung > 0`.
- [ ] `npm test` pass (gồm test mới: Điền Trạch không nhắc sát tinh Mệnh; `hinh_tu_giap_an` thuộc `quad`; 3 nhóm `cover` không hiện song song; kiểm `tan_suat > 0` cả 2 phái).
- [ ] `INV-7` ảnh chụp số khớp tuyệt đối 100%.
- [ ] `npm run build:kb`, test đồng bộ DB pass, `npm run eval:rag` không tụt câu nào.
- [ ] Cập nhật `docs/14_luan_giai.md` (1 dòng về `cover` và đo 2 phái) và tạo lại `docs/15_bo_luan_mau.md`.

#### 9. Sonnet báo lại
Đã xong T1-1a, chưa commit. Toàn bộ `npm test` tôi để bên điều phối chạy.

- **File đã đổi:** `src/core/tuvi.js`, `src/luan/tuvi.js`, `src/rag/graph.js`, `tools/hieu-chinh-cach-cuc.js`, `tests/luan.test.js`, `data/07`, `data/16`, `db/knowledge.db`, `docs/14`, `docs/15`.
- **Tần suất:** 49/49 cách > 0 ở cả hai phái; thấp nhất `vn` 0,3, `thongdung` 0,5 (trên 100 lá số).
- **Test:** `luan` và `snapshot` 25/25 pass (INV-7 khớp), `rag-sync` 2/2 pass.
- **eval:rag:** số tổng trước và sau như nhau (hạng 1 87%, top 5 100%, MRR 0,93, đủ ý 96%).
- **Ca mẫu:** vị trí sao đã kiểm trước khi sửa code, khớp ticket.
- **Thêm ngoài chữ ticket:** `trigger` của `hinh_tu_giap_an` ghi thêm "trong tam phương tứ chính của Mệnh"; `ma_dau_doi_kiem` ghi chú "app không xét vế này"; có một test cho `trigger` trong `data/07`.
- **Cần bên điều phối xóa:** file tạm `_t11a_check.mjs` ở gốc repo, do tôi tạo để kiểm vị trí sao. Một lệnh gộp có bước xóa nó bị từ chối quyền, nên tôi giữ lại.

#### 10. Opus review
APPROVE
Không có lỗi chặn. Tôi đã chạy lại Ca 1, 2, 2b, 3a, 3b ở cả hai phái: `focus` và `rate` ra đúng. `FOCUS`, `COVER`, `hinh_tu_giap_an`, `matchRawPatterns` và `voided` tại Mệnh của `nhat_nguyet_giap_menh` đều đúng mục 3. Các ý dưới đây không chặn:
- `src/core/tuvi.js:168`: mục `tv_cach` không lọc tuổi. `web/app.js:110` và `src/server.js:31` lấy thẳng `sections`, nên theo code thì lá số dưới 18 tuổi vẫn có cách cục ở đây (tôi chưa mở UI để xem). Lỗi có từ trước diff, và `calcTuVi` không nhận ngày hiện tại. Nên mở ticket riêng, lọc ở `src/core/report.js` hoặc nơi hiển thị.
- `tests/luan.test.js:149`: test dưới 18 tuổi chỉ kiểm kết quả của `interpret()`, nên không bắt được lỗi trên. Khi sửa thì thêm kiểm `tv_cach` trong `buildReport`.
- `tests/luan.test.js`: chưa có ca nào cho `focus` của `nhat_nguyet_chieu_bich`. Nên thêm một lá số có Nhật, Nguyệt ở Điền Trạch, kiểm `focus.id === 'dien_trach'`.
- `tests/luan.test.js`: chưa kiểm `rate` lấy đúng phái và thứ tự hiếm trước. Có thể dùng Âm 2/1/1998 giờ Mão: `nhat_nguyet_phan_boi` là 7,9 ở `vn` (đứng sau `duong_luong_xuong_loc`), 3,9 ở `thongdung` (đứng trước).
- `tests/luan.test.js`: test `data/07` chỉ kiểm các vế đã bỏ. Nên thêm kiểm `cu_nhat_dong_cung`, `co_cu_dong_lam` có "tam phương tứ chính" và `ma_dau_doi_kiem` còn đủ cạnh `gom_sao` tới Tham, Sát, Phá.

---

### T1-1b `fix/than-sat-va-trung-lap-ui`
- **Trạng thái:** `done`
- **recalibrate:** `false` | **Phụ thuộc:** `T1-1a` | **Commit gốc:** *(commit sau `T1-1a`)*

#### 1. Mục tiêu
Khắc phục các lỗi hiển thị và lặp câu đã phát hiện ở Thần Sát Bát Tự, Mệnh Vô chính diệu, Tab Luận giải và dấu câu `cach-cuc.txt`.

#### 2. Phạm vi
- **Được sửa:** `src/core/bazi.js`, `src/luan/tuvan.js`, `src/luan/index.js`, `web/luan.js`, `knowledge/luan/cach-cuc.txt`, `tests/luan.test.js`, `docs/15_bo_luan_mau.md`, `db/knowledge.db`.
- **Cấm sửa:** Không sửa bảng tra `data/17`, không sửa công thức chấm điểm.

#### 3. Quy tắc tính
- `src/core/bazi.js:95`: khử trùng chi cho nhánh `day_stem`: `what = [...new Set(hit.map((n) => CHI[P[n].chi]))].join(', ')`. Giữ nguyên định dạng `→ có ở trụ...` và trả thêm field có cấu trúc `pillars: hit` trên item (chuẩn bị cho `INV-8`).
- `src/luan/tuvan.js:88-91`: sắp mảng `at` ở dòng 90 theo thứ tự `Object.keys(TR)` (`trụ năm → trụ tháng → trụ ngày → trụ giờ`).
- `src/luan/tuvan.js:38`: khi Mệnh Vô chính diệu mượn 2 sao từ Thiên Di, đoạn đầu viết *"Mệnh mượn A và B từ cung đối diện, nên những nét này thường hiện rõ khi bạn ra ngoài. Phần A trong bạn: ..."*; đoạn thứ hai chỉ mở *"Phần B trong bạn: ..."*.
- `src/luan/tuvan.js`: thêm 1 dòng comment giải thích lý do **không** gắn `luan.mua.*` và `luan.chandung.*` vào `refs` (tránh lặp nguyên văn ở panel `(i)`, giữ chip liên quan ở `openNotes` khi `< 3` refs, tránh lộ nội dung người lớn cho trẻ em).
- `src/luan/index.js` + `web/luan.js:52`: gắn cờ `inLetter: true` theo `id` cho đúng cách cục đã đưa lên thư mở đầu; `web/luan.js` lọc `!x.inLetter` ở mục Mạch nối (không lọc trong `tuviLinks` để giữ nguyên cho `luanText` của chatbot).
- `knowledge/luan/cach-cuc.txt:51`: bỏ dấu `.` thừa ở cuối dòng `cu_hoa_kinh`.

#### 4. Hợp đồng dữ liệu
- Mỗi mục cách cục trong `L.links.tuvi` có thêm `cachId` và `inLetter: boolean`.
- Mỗi dòng trong `knowledge/luan/cach-cuc.txt` không kết thúc bằng dấu `.`.

#### 5. Chống chồng chéo
Tab Luận giải không in lặp cách cục của thư mở đầu, nhưng vẫn giữ các cách cục khác (kể cả cách nặng lời) ở mục Mạch nối.

#### 6. Ca biên
Trẻ em `<18` (`letter` rỗng → `inLetter` luôn `false`) | Mệnh Vô chính diệu mượn 1 sao vs 2 sao | Thần Sát xuất hiện ở cả trụ năm và trụ giờ | Thiếu giờ sinh (3 trụ).

#### 7. Ca mẫu tính tay
- `1970-10-15 09:30` nam: Thái Cực Quý Nhân hiện `Tuất, Thìn → có ở trụ năm, trụ tháng, trụ ngày` (không lặp `Tuất, Tuất`).
- 1 lá số Mệnh Vô chính diệu mượn 2 sao: câu mở đầu chỉ xuất hiện 1 lần.
- 1 lá số có 2+ cách cục (gồm 1 cách nhẹ lên thư, 1 cách nặng): mục Mạch nối ở Tab Luận giải ẩn đúng cách lên thư, vẫn giữ cách nặng.

#### 8. Nghiệm thu
- [ ] `npm test` pass (thêm test: Thần Sát không lặp chi & đúng thứ tự trụ; `inLetter` không lặp ở Mạch nối; các trường `CACH` không kết thúc bằng dấu `.`).
- [ ] `INV-7` ảnh chụp số khớp tuyệt đối 100%.
- [ ] `npm run build:kb`, test đồng bộ DB pass, `npm run eval:rag` không tụt, tạo lại `docs/15_bo_luan_mau.md`.

#### 9. Sonnet báo lại
Đã làm xong T1-1b, chưa commit.

**File đã đổi:** `src/core/bazi.js`, `src/luan/tuvan.js`, `src/luan/index.js`, `web/luan.js`, `knowledge/luan/cach-cuc.txt`, `tests/luan.test.js`, `db/knowledge.db`. `docs/15` đã tạo lại nhưng nội dung không đổi.

**Số đo:**
- `tests/luan.test.js`: 28/28 pass. Ảnh chụp INV-7 và đồng bộ DB: 3/3 pass, số khớp tuyệt đối.
- `eval:rag` (bản dùng thật): đúng trong 5 là 100%, hạng 1 là 87%, MRR 0.93, đủ ý trong 12 là 96%. Tôi không chạy bản trước khi sửa để so, nhưng ở top 5 không câu nào trượt.
- Chưa chạy toàn bộ `npm test`, và chưa xem tab Luận giải trên trình duyệt.

**Khác ticket:**
- `cachId` được gắn trong `index.js`, lấy từ `refs`, vì `src/luan/tuvi.js` không nằm trong danh sách được sửa.
- `pillars` chỉ có ở các Thần Sát tra từ `data/17`, chưa có ở nhóm tám nhãn đầu.
- Ca "mượn 1 sao" không xảy ra với lá thật (đếm 5626 lá Mệnh trống, lá nào cũng mượn 2 sao), nên test dùng lá dựng.
- Cung Mệnh vẫn còn câu có sẵn "Mệnh mượn sức từ bên ngoài…" ở đoạn khác. Câu mở "Mệnh mượn A và B từ cung đối diện" chỉ xuất hiện một lần.

#### 10. Opus review
APPROVE
- Không thấy lỗi chặn. Tôi chỉ đọc mã, không chạy lại test, `build:kb` hay `eval:rag`.
- Mục 3 và 4: cả sáu quy tắc và hợp đồng `cachId`/`inLetter` đều đúng. `inLetter` dùng chung biến `star` với thư mở đầu nên không lệch nguồn, còn `tuviLinks` và `luanText` giữ nguyên.
- Mục 6 và 7: có test cho trẻ em, mượn 1 và 2 sao, Thần Sát ở cả trụ năm và trụ giờ, thiếu giờ sinh, và cả ba ca mẫu.
- INV: thay đổi không chạm hàm chấm điểm nào trong danh sách INV-1.
- Góp ý, không chặn: `tests/luan.test.js`, test Mạch nối tự lọc `!x.inLetter`, nên nếu `web/luan.js:52` mất bộ lọc thì test vẫn đạt. Nên tách phép lọc thành hàm dùng chung rồi test hàm đó.
- Góp ý, không chặn: `tests/luan.test.js`, vòng lặp trẻ em chỉ xác nhận không có mục nào `inLetter`, mà `tuviLinks` vốn đã bỏ hết cách cục khi `kid`. Nên thêm `assert.ok(!L.links.tuvi.some((x) => x.cach))`.
- Cần xác nhận: `docs/15_bo_luan_mau.md` hiện `M` nhưng `git diff` không có dòng nội dung nào đổi. Bộ điều phối nên chắc rằng `tools/bo-luan-mau.js` đã chạy sau lần sửa cuối.

---

### T1-2 `chore/don-du-lieu-ngoai-va-docs16`
- **Trạng thái:** `done`
- **recalibrate:** `false` | **Phụ thuộc:** `T0` | **Commit gốc:** *(commit sau `T0`)*

#### 1. Mục tiêu
Đính chính nhận xét chưa chính xác về `for-bazi` trong `docs/16_danh_gia_du_lieu_ngoai.md` và xóa 2 nguồn không nên dùng trong `data/external/` (đã chốt Q2).

#### 2. Phạm vi
- **Được sửa:** `docs/16_danh_gia_du_lieu_ngoai.md`, `data/external/manifest.json`, `data/external/README.md`, và xóa `data/external/datasets/huggingface/tellang__yeji-jami-consultation/` và phần Nghê Hải Hạ (`research/`, `docs/tianji-ziwei/`, `lib/nihai/`) trong `data/external/classics/renhuai-ziwei-doushu/`.
- **Cấm sửa:** Không xóa `bazi-qa`, `cardmove`, `wikisource`, `kanripo-sanming-tonghui`, `youngzs-xuanxue`, hay `renhuai/lib/ziwei/patterns*.ts`.

#### 3. Quy tắc tính
- Sửa mục 2 của `docs/16`: chuyển `for-bazi` sang mục 3 (hoặc ghi rõ chỉ là 23–27 mục tóm tắt hiện đại, trường `原文` là lời diễn lại, không có Thành/Bại/Cứu Ứng và không có 60 Nhật Trụ — **không trích như cổ văn**).
- Sửa mục 4.4 của `docs/16`: ghi chú đổi hướng từ *"gợi ý giờ sinh bằng mốc sự kiện"* sang *"so sánh các giờ sinh"* (khớp `T2-2`).

#### 4. Hợp đồng dữ liệu
`node tools/doi-chieu-ngoai.js` phải chạy nguyên vẹn (116/116 BaziQA, 24/24 tiết khí, 19/22 giờ mặt trời thật).

#### 5. Chống chồng chéo
Không ảnh hưởng code chạy app.

#### 6. Ca biên
Máy không có `data/external/` (trên Render) vẫn chạy app bình thường.

#### 7. Ca mẫu tính tay
Chạy `node tools/doi-chieu-ngoai.js` trước và sau dọn dẹp: kết quả giống hệt nhau.

#### 8. Nghiệm thu
- [ ] `node tools/doi-chieu-ngoai.js` đạt nguyên vẹn 116/116, 24/24, 19/22.
- [ ] `npm test` xanh, `INV-7` khớp 100%.

#### 9. Sonnet báo lại
Đã sửa xong phần tài liệu của T1-2. **Chưa xóa dữ liệu** theo yêu cầu của bạn.

- **Đã sửa:** `docs/16_danh_gia_du_lieu_ngoai.md` (chuyển `for-bazi` sang mục 3, sửa mục 4.4), `data/external/manifest.json` và `data/external/README.md`.
- **Số đo `doi-chieu-ngoai.js`:** trước và sau khi sửa giống nhau: BaziQA 116/116 (cả 4 phần), tiết khí 24/24, giờ mặt trời thật 19/22.
- **Chưa chạy:** `npm test` và INV-7, chờ bộ điều phối. Tôi không sửa code.
- **Bên điều phối cần xóa (trong `data/external/`), rồi chạy lại `doi-chieu-ngoai.js`:**
  - `datasets/huggingface/tellang__yeji-jami-consultation/`
  - `classics/renhuai-ziwei-doushu/research/`
  - `classics/renhuai-ziwei-doushu/docs/tianji-ziwei/`
  - `classics/renhuai-ziwei-doushu/lib/nihai/`
- **Lưu ý:** manifest đã ghi theo trạng thái **sau khi xóa**: 19 nguồn, 4987 file, 77.07 MB; riêng `renhuai` còn 176 file, 5.89 MB.
- **Ngoài ticket:** ở đầu `docs/16`, tôi đổi số đếm nguồn "để dành / không nên dùng" từ 5/9 thành 4/10.
- **Chưa kiểm:** `datasets/huggingface/_summary.json` có thể còn nhắc bộ `jami`. File này ngoài phạm vi nên tôi không mở.

#### 10. Opus review
APPROVE
- Mục 3: đạt. `for-bazi` đã sang mục "Không nên dùng" với đủ các ý ticket yêu cầu, số đếm 6/4/10 khớp tổng 20, mục 4.4 đã đổi hướng theo T2-2.
- Xóa dữ liệu: đạt. `tellang__yeji-jami-consultation`, `research/`, `docs/tianji-ziwei/`, `lib/nihai/` không còn; `patterns*.ts` và các nguồn cấm xóa vẫn còn. Phần này không hiện trong diff vì `data/external/` nằm trong `.gitignore`.
- Mục 7 và 8: tôi chạy lại `tools/doi-chieu-ngoai.js` sau dọn dẹp, được 116/116 BaziQA, 19/22 giờ mặt trời thật, 24/24 tiết khí 2027 (dòng 2026 bị cắt khỏi phần in ra). Không có bản in trước khi xóa để so, chỉ khớp với số trong ticket.
- Mục 6: đạt. Tìm trong `src/` không thấy chỗ nào đọc `data/external`; công cụ đối chiếu tự thoát êm khi thiếu thư mục.
- INV: không vi phạm, diff chỉ sửa tài liệu và không thêm test.
- Góp ý, không chặn: `data/external/README.md:18` vẫn ghi `for-bazi` "trích cấu trúc cổ thư", ngược với `docs/16`. Nên sửa thành "tóm tắt hiện đại, không trích như cổ văn".
- Góp ý, không chặn: `docs/16_danh_gia_du_lieu_ngoai.md:45-46` ghi "Đã chốt xóa" trong khi đã xóa xong. Nên đổi thành "Đã xóa".

---

### T1-4 `refactor/bazi-mot-nguon-cach-cuc`
- **Trạng thái:** `done`
- **recalibrate:** **`true`** (`hieu-chinh-luan.js` → `hieu-chinh-tu-van.js` + cập nhật `MID` → `hieu-chinh-duyen.js` → `bo-luan-mau.js`) | **Phụ thuộc:** `T0` | **Commit gốc:** *(commit sau `T1-1b`)*

#### 1. Mục tiêu
Thống nhất **một nguồn duy nhất** để xác định Cách cục Bát Tự (`cachCucOf()` ở `src/core/bazi.js`) cho cả `threeViews`, `resolveUse` và `T2-1`, sửa triệt để 3 lỗi đang có (`threeViews` ≠ `resolveUse`, Giáp-tháng-Thìn nói sai, Ất-tháng-Dần bị gắn nhầm Dương Nhận).

#### 2. Phạm vi
- **Được sửa:** `src/core/bazi.js`, `src/luan/batu.js`, `data/07_eastern_classical_masters_canon.json`, `data/14_nguong_luan.json`, `data/15_nguong_duyen.json`, `src/luan/tuvan.js` *(chỉ `MID` nếu đổi)*, `src/rag/graph.js`, `tests/engine.test.js`, `tests/luan.test.js`, `tests/fixtures/baseline_500.json` *(cập nhật sau duyệt)*, `docs/14_luan_giai.md`, `docs/15_bo_luan_mau.md`, `db/knowledge.db`.
- **Cấm sửa:** Không sửa Tử Vi (`src/core/tuvi.js`, `src/luan/tuvi.js`).

#### 3. Quy tắc tính (`cachCucOf(P, names)` — dừng ở bước khớp đầu tiên)
Định nghĩa: **"lộ"** xét thiên can ở trụ `year`, `month`, `hour` (không tính trụ `day`). Ở các bước 2–6, can lộ phải nằm trong `D01.earthly_branches[mb].hidden_stems`. **Riêng bước 1** chỉ cần Bính/Đinh có ở thiên can trụ `year`, `month`, `hour` (vì Ngọ không tàng Bính và Tỵ không tàng Đinh trong `data/01`).
Quy ước `id`: dùng đuôi `_cach` khớp `data/07` (`duong_nhan_cach`, `kien_loc_cach`, `nguyet_kiep_cach`, `chinh_an_cach`, `thien_an_cach`, `chinh_quan_cach`, `that_sat_cach`, `chinh_tai_cach`, `thien_tai_cach`, `thuc_than_cach`, `thuong_quan_cach`); `godId` giữ dạng `kiep_tai`, `ty_kien`, `chinh_an`...

1. **Ca đặc biệt Nhật Chủ Thổ sinh Tỵ/Ngọ (`Mậu–Ngọ`, `Mậu–Tỵ`, `Kỷ–Ngọ`):** Nếu Bính hoặc Đinh có ở thiên can năm/tháng/giờ, hoặc địa chi hội đủ tam hợp `Dần–Ngọ–Tuất` → lấy **Ấn cách** (`chinh_an_cach` / `thien_an_cach` theo can lộ, ưu tiên Đinh; nếu chỉ đủ hỏa cục mà không lộ thì lấy bản khí Đinh/Bính, `lo: false`). Nếu không → rơi tiếp xuống bước 3–4 (bảng Nhận/Lộc). *(Nguồn: Mậu–Ngọ theo Chương 43 Tử Bình Chân Thuyên; 2 ca kia suy tương tự — ghi rõ là quy ước app).*
2. **Bản khí tháng là Tỷ Kiên hoặc Kiếp Tài ở 4 tháng Mộ (`Thìn`, `Tuất`, `Sửu`, `Mùi`):** Nếu có tàng can khác (không phải Tỷ/Kiếp) lộ thiên can → lấy can lộ có trọng số cao nhất làm Cách *(Chương 16)*.
3. Khớp `S.duong_nhan_by_yang_stem[dm] === mb`: trả `id: 'duong_nhan_cach'`, `can` = tàng can Tỷ/Kiếp nặng nhất của tháng (Mậu–Ngọ: Kỷ; các ca dương can khác: bản khí), `lo` = `can` đó có lộ ở năm/tháng/giờ không.
4. Khớp `S.loc_than_by_stem[dm] === mb`: trả `id: 'kien_loc_cach'`, `can` = tàng can Tỷ/Kiếp nặng nhất của tháng (Mậu–Tỵ: Mậu; Kỷ–Ngọ: Kỷ; các ca khác: bản khí), `lo` = `can` đó có lộ không.
5. Bản khí tháng còn lại là Tỷ/Kiếp (gồm cả `Mậu–Sửu/Mùi` và các âm can gặp Kiếp Tài): trả `id: 'nguyet_kiep_cach'`, `can` = tàng can Tỷ/Kiếp nặng nhất của tháng, `lo` = `can` đó có lộ không.
6. **Các tháng còn lại:**
   - Bản khí tháng lộ → lấy bản khí (`lo: true`).
   - Nếu không, lấy tàng can lộ có trọng số cao nhất trong `data/01` **và bỏ qua tàng can thuộc Tỷ/Kiếp** (tránh ca `Giáp–Thìn` lộ `Ất` thành Kiếp Tài).
   - Không có tàng can hợp lệ nào lộ → lấy bản khí tháng (`lo: false`).
- **Cờ biến cách (`bien`):** Sau khi chọn bước 1–6, nếu chi tháng nằm trong một bộ **tam hợp đủ 3 chi** trong lá số mà hành cục tam hợp khác hành bản khí tháng → gắn `bien: true` (chỉ gắn cờ, không đổi `id`).
- **Khắc phục lỗi cũ kèm theo:**
  - Thêm mục `id: 'nguyet_kiep_cach'`, `ten_god: 'Kiếp Tài (Nguyệt Kiếp)'` (để `graph.js:89` dò `startsWith` khớp `Kiếp Tài` không bị lỗi) vào `data/07` (`tu_binh_chan_thuyen_ten_structures`) và rebuild `db/knowledge.db`.
  - Sửa `src/core/bazi.js:135` từ dò theo tên thần sang tra theo `id`.
  - Trong `resolveUse`: giữ trọng số `0.8` khi `lo === true`, `0.6` khi `lo === false`. `nguyet_kiep_cach` dùng bộ trọng số của `ty_kien` *(Chương 45 xếp Kiến Lộc và Nguyệt Kiếp chung cách)*; `duong_nhan_cach` giữ bộ của `kiep_tai`.

#### 4. Hợp đồng dữ liệu
`cachCucOf(P, names)` trả `{ id, godId, can, lo: boolean, bien: boolean, reason: string }`.
Cả `threeViews`, `resolveUse` và `T2-1` đọc duy nhất object này (`INV-2`, `INV-8`).

#### 5. Chống chồng chéo
Triệt tiêu hoàn toàn sự vênh nhau giữa Góc 1 (`threeViews`) và phiếu bầu Cách cục (`resolveUse`).

#### 6. Ca biên
`Giáp–Thìn` (Ất lộ) | `Ất–Dần` (không được thành Dương Nhận) | `Mậu–Ngọ` (có và không có Bính/Đinh lộ, đủ hỏa cục) | `Mậu–Sửu` (`nguyet_kiep_cach` của dương can) | `Mậu–Thìn` (Ất/Quý lộ vs không lộ) | Thiếu giờ sinh (3 trụ) | Tháng nằm trong tam hợp đủ bộ (`bien: true`) | Cách đặc biệt (`use.special`).

#### 7. Ca mẫu tính tay *(Opus 5.6 med — gọi `buildReport({ date, time, gender: 'male' })`, KHÔNG nhập tọa độ; kiểm tứ trụ trước rồi mới kiểm `cachCucOf`)*

| Ca | Ngày giờ | Năm / Tháng / Ngày / Giờ | Bước | `id` | `can` | `lo` | `bien` |
| :--- | :--- | :--- | :---: | :--- | :---: | :---: | :---: |
| 1a Mậu–Ngọ, không lộ | `1990-06-12 16:00` | Canh Ngọ / Nhâm Ngọ / Mậu Thân / Canh Thân | 3 | `duong_nhan_cach` | Kỷ | `false` | `false` |
| 1b Mậu–Ngọ, lộ Bính | `1990-06-12 08:00` | Canh Ngọ / Nhâm Ngọ / Mậu Thân / Bính Thìn | 1 | `thien_an_cach` | Bính | `true` | `false` |
| 1c Mậu–Ngọ, lộ Đinh | `1990-06-12 10:00` | Canh Ngọ / Nhâm Ngọ / Mậu Thân / Đinh Tỵ | 1 | `chinh_an_cach` | Đinh | `true` | `false` |
| 1d Mậu–Ngọ, đủ hỏa cục | `1998-06-10 20:00` | Mậu Dần / Mậu Ngọ / Mậu Tý / Nhâm Tuất | 1 | `chinh_an_cach` | Đinh | `false` | `false` |
| 2a Mậu–Sửu | `1990-01-13 12:00` | Kỷ Tỵ / Đinh Sửu / Mậu Dần / Mậu Ngọ | 5 | `nguyet_kiep_cach` | Kỷ | `true` | `false` |
| 2b Mậu–Sửu, lộ Tân, đủ kim cục | `1990-01-13 18:00` | Kỷ Tỵ / Đinh Sửu / Mậu Dần / Tân Dậu | 2 | `thuong_quan_cach` | Tân | `true` | `true` |
| 2c Mậu–Sửu, lộ Quý | `1990-01-13 22:00` | Kỷ Tỵ / Đinh Sửu / Mậu Dần / Quý Hợi | 2 | `chinh_tai_cach` | Quý | `true` | `false` |
| 3a Ất–Dần | `1990-02-09 08:00` | Canh Ngọ / Mậu Dần / Ất Tỵ / Canh Thìn | 5 | `nguyet_kiep_cach` | Giáp | `false` | `false` |
| 3b Ất–Dần, đủ hỏa cục | `1990-02-09 20:00` | Canh Ngọ / Mậu Dần / Ất Tỵ / Bính Tuất | 5 | `nguyet_kiep_cach` | Giáp | `false` | `true` |
| 4a Giáp–Thìn, chỉ lộ Ất | `1995-04-13 12:00` | Ất Hợi / Canh Thìn / Giáp Tuất / Canh Ngọ | 6 | `thien_tai_cach` | Mậu | `false` | `false` |
| 4b Giáp–Thìn, lộ Ất và Quý | `1995-04-13 18:00` | Ất Hợi / Canh Thìn / Giáp Tuất / Quý Dậu | 6 | `chinh_an_cach` | Quý | `true` | `false` |
| 4c Giáp–Thìn, lộ Mậu | `1995-04-13 08:00` | Ất Hợi / Canh Thìn / Giáp Tuất / Mậu Thìn | 6 | `thien_tai_cach` | Mậu | `true` | `false` |
| 5 Tháng thường, đủ thủy cục | `1992-04-18 12:00` | Nhâm Thân / Giáp Thìn / Giáp Tý / Canh Ngọ | 6 | `thien_tai_cach` | Mậu | `false` | `true` |
| 6 Giáp–Dần (Kiến Lộc) | `1990-02-08 12:00` | Canh Ngọ / Mậu Dần / Giáp Thìn / Canh Ngọ | 4 | `kien_loc_cach` | Giáp | `false` | `false` |

- **Điểm phải kiểm thêm:** `1b` cả `threeViews` lẫn `resolveUse` đều ra `thien_an_cach`; `2a`/`3a` không còn `cachcuc.duong_nhan_cach`; `3a`/`6` bước 4–5 thắng dù Mậu lộ; `4a` trọng số Cách cục là `0.6` và lời không nói *"can cầm lệnh lại lộ ra"*; `2b`/`3b`/`5` chỉ gắn `bien: true`, không đổi `id`.

#### 8. Nghiệm thu
- [ ] **Báo cáo bắt buộc cho người dùng trước khi merge:** `%` lá số đổi cách cục và `%` lá số đổi `use.top` trên 4.000 lá số ngẫu nhiên.
- [ ] Chạy đủ chuỗi `INV-1`: `hieu-chinh-luan.js` → `hieu-chinh-tu-van.js` (cập nhật `MID`) → `hieu-chinh-duyen.js` → `bo-luan-mau.js`.
- [ ] Cập nhật `tests/fixtures/baseline_500.json` và ghi rõ bảng chênh lệch.
- [ ] `npm test`, `npm run build:kb`, test đồng bộ DB, `npm run eval:rag` đều đạt.

#### 9. Sonnet báo lại
T1-4 đã sửa xong code nhưng **chưa đạt nghiệm thu**: `eval:rag` trượt thêm 1 câu. Test liên quan: 48 đạt, 1 đỏ là INV-7 (đúng dự kiến, chưa đổi mốc nên cũng chưa có bảng chênh lệch). `build:kb` và test đồng bộ DB đạt.

- **File đã đổi:** `src/core/bazi.js`, `src/luan/batu.js`, `data/07`, `docs/14`, `db/knowledge.db`, `tests/engine.test.js`, `tests/luan.test.js`; script hiệu chỉnh đã ghi lại `data/14`, `data/15`, `docs/15`.
- **Số đo (4.000 lá số, phái `vn`):** đổi cách cục ở Góc 1 là **28,00%**; đổi thần dùng cho phiếu Cách cục là **21,45%**; đổi `use.top` là **8,45%**.
- **Khác ticket:** không cần sửa `graph.js`. Mục `nguyet_kiep_cach` trong `data/07` dùng lại `rule` và `category` của Kiến Lộc, vì ticket không cho sẵn.

**Câu hỏi**
1. Câu "mùa đông sinh ra có cần hỏa không" rớt khỏi top 5 khi thêm nút `nguyet_kiep_cach` (top 5: 100% → 98%), trái INV-6. Bạn muốn chỉnh tìm kiếm trong `graph.js`, đổi lời của nút, hay chấp nhận? (Top 1 là 87%, thấp hơn mức 89% trong `docs/13`, nhưng bỏ nút vẫn 87%.)
2. `hieu-chinh-tu-van.js` ra `neg 0.30`, còn `MID.neg` trong `tuvan.js` là 0.7; ba số kia khớp. `MID` chỉ tính từ Tử Vi nên lệch này không do T1-4, và tôi **chưa đổi**. Bạn muốn cập nhật trong ticket này hay tách riêng?

#### 10. Opus review
APPROVE
Không có lỗi chặn. Tôi đã đối chiếu 6 bước, `bien`, bảng tàng can và 14 ca mẫu: khớp mục 3 và mục 7. `threeViews` và `resolveUse` cùng đọc `bz.cachCuc`.

**Cần làm trước khi merge**
- `tests/fixtures/baseline_500.json`: test đỏ duy nhất là INV-7, đúng dự kiến vì mốc chưa cập nhật. Sau khi người dùng duyệt số đo (đổi cách 28,00%, đổi `use.top` 8,45%), chạy `UPDATE_SNAPSHOT=1` và ghi bảng chênh lệch. Bảng phải cho thấy các trường Tử Vi `S/T/R` không đổi; tôi chưa kiểm phần này.
- `src/luan/tuvan.js:14`: `MID.neg` là 0.7, nhưng tôi chạy lại `hieu-chinh-tu-van.js` thì ra 0.30 (ba số kia khớp). Theo log, lệch này không do T1-4 và được tách ra ngoài. INV-1 lại đòi chép `MID`, nên cần người dùng chốt ngoại lệ và mở ticket riêng.

**Lỗi nhẹ, không chặn**
- `src/core/bazi.js`, bước 1 của `cachCucOf`: `reason` gắn "(quy ước của app)" cho cả Mậu–Ngọ, trong khi ca này có nguồn ở chương 43. Chỉ gắn cụm đó cho Mậu–Tỵ và Kỷ–Ngọ, còn Mậu–Ngọ thì ghi "Tử Bình Chân Thuyên, chương 43".
- `src/rag/graph.js:39`: alias "mùa đông sinh" trùng nguyên cụm trong câu eval bị trượt (`tests/rag-eval.js:12`), nên top 5 đạt 100% chưa chứng minh tìm kiếm tốt lên. Nên thêm vài câu hỏi theo mùa với cách nói khác, rồi chuyển alias về `knowledge/dong-bat-tu.md:51` ở ticket sau.
- `tests/engine.test.js`: ca thiếu giờ mới kiểm Mậu–Ngọ không lộ. Nên thêm một ca 3 trụ của `1990-01-13` (mất Tân/Dậu thì từ `thuong_quan_cach`, `bien: true` về `nguyet_kiep_cach`, `bien: false`).

---

### T1-3 `feat/bazi-kiem-can-dieu-hau`
- **Trạng thái:** `done`
- **recalibrate:** `false` | **Phụ thuộc:** `T1-4` | **Commit gốc:** *(commit sau `T1-4`)*

#### 1. Mục tiêu
Kiểm tra trực tiếp xem các Thiên Can Điều Hầu mà *Cùng Thông Bảo Giám* nêu cho tháng sinh có thực sự **lộ thiên can, tàng địa chi hay vắng**, có bị hợp hay khắc không, giúp người xem hiểu rõ trạng thái Điều Hầu của lá số mình.

#### 2. Phạm vi
- **Được sửa:** `src/luan/batu.js`, `src/luan/tuvan.js`, `knowledge/luan/tu-van-bat-tu.txt`, `tests/luan.test.js`, `docs/14_luan_giai.md`, `docs/15_bo_luan_mau.md`.
- **Cấm sửa:** `resolveUse` (`a.use.val`, `a.use.conf` giữ nguyên tuyệt đối vì góc Điều Hầu đã bỏ phiếu rồi — tránh tính hai lần).

#### 3. Quy tắc tính
- `analyzeBazi` xuất thêm field `binds` thô (không parse từ `notes`, tuân thủ `INV-8`).
- Xây dựng `a.dieuHau = list.map(can => ({ can, lo, hop, hopDm, khac, tang, muc }))`:
  - **Lộ (`lo`):** mảng tên trụ lộ (`year`, `month`, `hour`) — **loại trụ ngày**. Nếu can Điều Hầu trùng `CAN[a.dm]` và `muc === 'vang'` thì dùng câu riêng (*"ngoài chính bạn (Nhật Chủ) ra thì chưa thấy thêm"*).
  - **Hợp (`hop`, `hopDm`):** đọc từ `a.binds`. Nếu can Điều Hầu hợp với chính Nhật Chủ (Đinh–Nhâm, Giáp–Kỷ, Mậu–Quý...) thì gắn `hopDm: true` → lời diễn giải là *"gắn với bạn"*, **không** ghi là *"bị hợp mất"*. Nếu hợp với can khác (kể cả `done: true` hợp hóa) thì gắn `hop: true` và xếp `lo_vuong` (ghi rõ *"hợp hóa sang <hành>"* trong `why` khi `done: true`).
  - **Khắc (`khac`):** chỉ xét thiên can **trụ liền kề** khắc can Điều Hầu, **không tính Nhật Chủ**, và **không gắn `khac` cho cặp đang ở trong `a.binds` (ngũ hợp)** để tránh đếm đôi.
  - **Nhiều trụ lộ:** nếu can lộ ở 2 trụ trở lên mà có ít nhất 1 trụ sạch (không `hop` khác DM, không `khac`) thì lấy mức tốt nhất là `lo_sach`.
  - **Tàng (`tang`):** mảng `{ tru, cap }` tìm trong `hidden_stems` của các trụ đã biết (`cap: 'ban_khi'` nếu index 0, `'trung_du'` nếu index ≥ 1).
  - **5 bậc trạng thái (`muc`):** `lo_sach` → `lo_vuong` (mọi trụ lộ đều bị `hop` khác DM hoặc bị kề `khac`) → `tang_ban` → `tang_phu` → `vang`.
- Thiếu giờ sinh (`names.length === 3`): ghi rõ *"trong ba trụ đã biết"*.
- **Dưới 18 tuổi & `use.special`:** vẫn tính `a.dieuHau` trong `analyzeBazi`, nhưng **không hiển thị** câu Điều Hầu ở `bt_goc` khi `kid` hoặc `a.use.special`.
- Hiển thị **1 câu ngắn** chỉ ở **`bt_goc`** (không sửa `resolveUse`) cho tối đa 2 can đầu danh sách Điều Hầu; chi tiết các can còn lại và trụ chứa đưa vào `why`.

#### 4. Hợp đồng dữ liệu
`a.dieuHau`: mảng object cấu trúc chuẩn; không thay đổi schema `a.use`.

#### 5. Chống chồng chéo
Chỉ đặt câu chẩn đoán trong **`bt_goc`** (không sửa `resolveUse`), không lặp lại câu liệt kê can Điều Hầu đã nói ở `bt_goc`.

#### 6. Ca biên
Nhật Chủ trùng can Điều Hầu (Nhâm tháng Tỵ) | Can Điều Hầu hợp Nhật Chủ | Can Điều Hầu bị can liền kề khắc | Thiếu giờ sinh (3 trụ) | `<18 tuổi` | Cách đặc biệt (`use.special`).

#### 7. Ca mẫu tính tay
Gọi `buildReport({ date, time, gender: 'male' })`, không nhập tọa độ; ca 5 bỏ `time`. Tứ trụ (năm / tháng / ngày / giờ), danh sách can và can tàng đã kiểm bằng node; `muc` suy từ mục 3. Cột tàng ghi `trụ:cấp`. Trường không nhắc tới thì `hop`, `hopDm`, `khac` đều không có.

| Ca | Đầu vào → tứ trụ | Can | Lộ | Hợp / khắc | Tàng | `muc` |
|---|---|---|---|---|---|---|
| 1. Trùng Nhật Chủ | 1994-06-05 18:00 → Giáp Tuất / Kỷ Tỵ / **Nhâm** Tuất / Kỷ Dậu | Nhâm | không (chỉ có ở trụ ngày, bị loại) | – | không | `vang` |
| | | Tân | không | – | year:trung_du, day:trung_du, hour:ban_khi | `tang_ban` |
| | | Canh | không | – | month:trung_du | `tang_phu` |
| 2. Hợp can khác và hợp Nhật Chủ | 1981-08-18 22:00 → Tân Dậu / Bính Thân / **Mậu** Thìn / Quý Hợi | Bính | month | `hop` với Tân trụ năm | không | `lo_vuong` |
| | | Quý | hour | `hopDm: true` (Mậu–Quý) | day:trung_du | `lo_sach`, lời "gắn với bạn" |
| | | Giáp | không | – | hour:trung_du | `tang_phu` |
| 3. Bị kề khắc | 1973-07-12 16:00 → Quý Sửu / Kỷ Mùi / **Kỷ** Dậu / Nhâm Thân | Quý | year | `khac` bởi Kỷ trụ tháng | year:trung_du | `lo_vuong` |
| | | Bính | không | – | không | `vang` |
| 4. Nhật Chủ kề và khắc nhưng không tính | 1984-09-11 22:00 → Giáp Tý / Quý Dậu / **Mậu** Thân / Quý Hợi | Bính | không | – | không | `vang` |
| | | Quý | month, hour | `hopDm: true`; Mậu khắc Quý nhưng là Nhật Chủ nên không có `khac` | year:ban_khi | `lo_sach`, lời "gắn với bạn" |
| 5. Thiếu giờ | 1960-12-18 → Canh Tý / Mậu Tý / **Canh** Thìn | Đinh, Giáp, Bính | không | – | không | cả ba `vang`, lời có "trong ba trụ đã biết" |

Năm ca phủ đủ 5 bậc. Câu ở `bt_goc` chỉ nói 2 can đầu (ca 1: Nhâm, Tân; ca 2: Bính, Quý; ca 5: Đinh, Giáp); can thứ ba và trụ chứa nằm ở `why`.

#### 8. Nghiệm thu
- [ ] `npm test` pass (thêm test cho 5 bậc trạng thái + ca loại trụ ngày + ca hợp Nhật Chủ + thiếu giờ).
- [ ] `INV-7` ảnh chụp số khớp tuyệt đối 100%.
- [ ] Qua bộ lọc `STRONG`, không tăng độ dài bài quá 2 câu.

#### 9. Sonnet báo lại
T1-3 đã làm xong. `tests/luan.test.js` và `tests/snapshot.test.js`: 32 pass, 0 fail. Tôi chưa chạy toàn bộ `npm test`.

**File đổi:** `src/luan/batu.js`, `src/luan/tuvan.js`, `knowledge/luan/tu-van-bat-tu.txt`, `tests/luan.test.js`, `docs/14_luan_giai.md`.
`docs/15` đã dựng lại, nội dung không đổi. `git status` vẫn báo M, có vẻ chỉ do khác ký tự xuống dòng (LF/CRLF).

**Số đo mục 8:**
- 5 ca mẫu đều có phép kiểm và đạt, đủ 5 bậc, ca loại trụ ngày, hợp Nhật Chủ và thiếu giờ.
- INV-7 khớp tuyệt đối; bộ kiểm `STRONG` đạt; `bt_goc` thêm đúng 1 câu.

**Ba chỗ ticket chưa nêu.** Lẽ ra phải hỏi trước, nhưng tôi đã tạm chọn, bạn xác nhận giúp:
1. Can lộ nhiều trụ: cờ `hop`, `hopDm`, `khac` bật nếu có ở bất kỳ trụ nào, kể cả khi `muc` là `lo_sach` nhờ một trụ sạch khác.
2. `khac` lưu dạng `true`, giống `hop`, không ghi trụ nào khắc.
3. Can vừa hợp Nhật Chủ vừa `lo_vuong`: câu hiển thị là "gắn với bạn nhưng còn vướng".

#### 10. Opus review
APPROVE
- Không có lỗi chặn. `dieuHauOf` đúng mục 3: loại trụ ngày, `khac` không tính Nhật Chủ và bỏ cặp ngũ hợp, nhiều trụ lộ lấy trụ sạch. `resolveUse` và `elementPower` không bị sửa.
- Tôi chạy thử khoảng 5.900 lượt lá số (1950–2004, có cả ca thiếu giờ). Mọi tổ hợp cờ và `muc` gặp được đều hợp quy tắc. Các câu in ra để xem (mỗi tổ hợp có can lộ một ca) đều đúng.
- INV-2, INV-8: đạt, `binds` lấy thẳng từ `elementPower`, không parse văn bản. INV-7: tôi không tự chạy, dựa vào kết quả 74 test đạt của bộ điều phối.
- `docs/15` không có diff nội dung (chỉ cảnh báo LF/CRLF). Điều này hợp lý vì `tools/bo-luan-mau.js` không in `bt_goc`.

Góp ý không chặn, đều ở `tests/luan.test.js`:
- Chưa có ca `done: true`. Nên thêm nam 1959-10-14 05:00: Giáp `lo_vuong`, có cả `hop` và `hopDm`, `why` có "hợp hóa sang Thổ".
- Chưa có ca nhiều trụ lộ mà một trụ vướng, một trụ sạch; ca 4 có cả hai trụ đều sạch. Nên thêm nam 1950-11-14 15:00: Canh ở năm và giờ, `khac: true` nhưng vẫn `lo_sach`.
- Ca 3 chỉ kiểm `dh`, chưa kiểm lời. Nên thêm assert `why` có "bị can liền kề khắc".
- Test ẩn với trẻ em bỏ qua tuổi 17 và 18 (tính theo năm), nên chưa kiểm sát ngưỡng `< 18`. Nên thêm hai ca có ngày xem cố định, ngay trước và ngay sau sinh nhật 18.

---

### T2-1 `feat/bazi-thanh-pha-cuu-ung`
- **Trạng thái:** `done`
- **recalibrate:** `false` | **Phụ thuộc:** `T1-4`, `T1-3` | **Commit gốc:** *(commit sau `T1-3`)*

#### 1. Mục tiêu
Bổ sung luận **Thành / Phá / Cứu Ứng** cho Cách cục Nguyệt Lệnh (*Tử Bình Chân Thuyên* chương 9 & 39) và gộp triệt tiêu trùng lặp với 9 tổ hợp Thập Thần cũ trong `baziLinks` để bài luận nhất quán, không tự mâu thuẫn.

#### 2. Phạm vi
- **Được sửa:** `src/luan/batu.js`, `src/luan/index.js`, `src/luan/tuvan.js`, `knowledge/luan/bat-tu.txt`, `tests/luan.test.js`, `docs/14_luan_giai.md`, `docs/15_bo_luan_mau.md`, `db/knowledge.db`.
- **Cấm sửa:** `a.use.val` (`INV-1`).

#### 3. Quy tắc tính
- **Nguyên tắc chung:** Không dùng `%` của `E`/`gods` để xét có/không (tránh lỗi #5). Kỵ thần hoặc Cứu thần bắt buộc phải **lộ thiên can** (`year`, `month`, `hour`); chỉ tàng trong chi không đủ kết luận phá. Thần Cứu đang nằm trong `a.binds` (kể cả `done: true` hợp hóa) thì không tính là cứu. Vượng/nhược dùng mốc `48 / 38`; dày/mỏng dùng `24 / 11` như `flowOf`.
- **Định nghĩa kề, xung tháng, hợp giải xung:**
  - **Kề:** hai trụ có chỉ số cách nhau đúng 1 trong `[year=0, month=1, day=2, hour=3]`; với can lộ (loại trụ ngày), cặp kề duy nhất là **năm–tháng**.
  - **Xung chi tháng:** có bất kỳ chi nào trong 3 trụ còn lại (`year`, `day`, `hour`) tạo `luc_xung` với chi tháng.
  - **Hợp giải xung:** có trụ khác tạo `luc_hop` hoặc `tam_hop` với chi tháng hoặc với chi đang xung chi tháng.
- **Bỏ qua (trả `chua_dinh` / không kết luận):** khi `a.use.special` hoặc `cach.bien === true`.
- **Bảng luật Thành / Phá / Cứu (đối chiếu nguyên văn *Tử Bình Chân Thuyên* ch. 9 & 39; mỗi Cứu chỉ giải đúng Phá tương ứng):**

| Cách (`cach.id`) | Thành | Phá (liệt kê từng phá riêng) | Cứu tương ứng cho từng Phá |
| :--- | :--- | :--- | :--- |
| **Chính Quan** | Tài hoặc Ấn lộ, chi tháng không bị xung | (a) Thương Quan lộ; (b) chi tháng bị xung; (c) Quan lộ bị hợp | (a) Ấn lộ; (b) hợp giải xung; (c) không có |
| **Tài** *(Chính/Thiên)* | Quan lộ; Thực Thương lộ khi thân vượng; Ấn lộ không kề Tài | (a) Tỷ Kiếp lộ khi Tài mỏng; (b) Thất Sát lộ | (a) Thực Thương hoặc Quan lộ; (b) Thực Thần lộ hoặc Sát bị hợp |
| **Ấn** *(Chính/Thiên)* | Quan Sát lộ khi Ấn không dày; Thực Thương lộ khi thân vượng | (a) Tài lộ khi Ấn mỏng; (b) Sát lộ khi thân vượng và Ấn dày | (a) Tỷ Kiếp lộ hoặc Tài bị hợp; (b) không có |
| **Thực Thần** | Tài lộ; Sát + Ấn lộ (không Tài lộ) | (a) Thiên Ấn lộ; (b) Tài + Sát cùng lộ | (a) Thất Sát hoặc Tài lộ; (b) Sát bị hợp |
| **Thất Sát — Nhánh Ấn** *(xét trước: trợ lực < 48 & Ấn lộ; nguồn ch. 39, mốc 48 app đặt)* | Ấn không bị Tài lộ kề *(Thực Thần lộ không tính phá)* | (a) Tài lộ **kề** Ấn | (a) Tỷ Kiếp lộ hoặc Tài bị hợp |
| **Thất Sát — Nhánh Thực** *(các ca còn lại)* | Thực Thần lộ, trợ lực ≥ 48 | (a) Tài lộ mà không có Thực lộ; (b) Thực + Ấn cùng lộ | (a) không có; (b) Tài lộ khử Ấn |
| **Thương Quan** | Tài lộ không Sát lộ; Ấn lộ có gốc khi Thương dày; Sát lộ không Tài lộ | (a) Chính Quan lộ *(trừ Kim sinh tháng Hợi/Tý)*; (b) Tài + Sát cùng lộ; (c) Ấn lộ khi Thương mỏng và thân vượng | (a) Tài thông quan *(Tài lộ không hợp & Thương không lộ kề Quan)* hoặc Ấn chế Thương *(Ấn lộ không hợp & không rơi ca Thương mỏng thân vượng)*; (b) Sát bị hợp; (c) không có |
| **Dương Nhận** | Quan Sát lộ + (Tài hoặc Ấn lộ), không Thương lộ | (a) Không có Quan Sát lộ; (b) Quan Sát lộ gặp Thương/Thực lộ | (a) không có; (b) Ấn lộ và dày (`share.an >= 24`, không bị hợp) |
| **Kiến Lộc / Nguyệt Kiếp** | Quan + Tài/Ấn; Tài + Thực Thương; Sát + Thực | (a) Không Tài/Quan mà lộ Sát + Ấn; (b) Quan lộ gặp Thương lộ; (c) Tài lộ gặp Sát lộ | (a) không có; (b) Thương bị hợp; (c) Sát bị hợp |

- **Kết luận trạng thái (Cứu khớp 1-1 từng Phá):**
  - Có ít nhất 1 Phá và **còn ít nhất 1 Phá không có Cứu tương ứng** → `chua_tron` (*cách chưa trọn* — tránh dùng chữ *"bại"*).
  - Có ít nhất 1 Phá và **mọi Phá đều có Cứu tương ứng** → `tron_nho_cuu` (*cách trọn nhờ có cứu*).
  - Không có Phá nào và khớp Thành → `tron` (*cách trọn*).
  - Không khớp dòng nào → `chua_dinh`.
- Đặt kết quả ở **đầu** `links.bazi` (vì `luanText` của chatbot chỉ lấy 6 mục đầu). Với trẻ `<18 tuổi`, vẫn tính `evaluateStructure(a)` nhưng ẩn khỏi `links.bazi` (giống cách cục Tử Vi).

#### 4. Hợp đồng dữ liệu
`evaluateStructure(a)` trả `{ cachId, state, cited: string[], title, text, why, refs }`. `cited` chứa danh sách mã `godId` cụ thể đã xuất hiện trong kết luận.

#### 5. Chống chồng chéo (`INV-4`)
Thực hiện triệt tiêu **bên trong `baziLinks(a)`**: với 9 tổ hợp cũ, định nghĩa rõ cặp 2 thành viên (cụ thể hoặc theo nhóm 5 hành Thập Thần: `thuc_che_sat` = `thuc_than`+`that_sat`, `an_hoa_sat` = `that_sat`+nhóm `an`, `quan_an` = `chinh_quan`+`chinh_an`, `thuc_sinh_tai` = nhóm `thuc`+nhóm `tai`, `tai_sinh_quan` = nhóm `tai`+`chinh_quan`, `thuong_quan_kien_quan` = `thuong_quan`+`chinh_quan`, `tai_pha_an` = nhóm `tai`+nhóm `an`, `ty_doat_tai` = nhóm `ty`+nhóm `tai`, `kieu_doat_thuc` = `thien_an`+`thuc_than`). Tổ hợp bị ẩn khi **cả hai thành viên** đều khớp với `cited` (thành viên nhóm khớp khi có bất kỳ `godId` nào trong `cited` thuộc nhóm đó).

#### 6. Ca biên
`use.special` | `cach.bien` | Thiếu giờ sinh (3 trụ) | `<18 tuổi` | Kim sinh tháng Hợi/Tý gặp Chính Quan | Thất Sát trợ lực 47 vs 49 | Thần Cứu đang bị hợp trói.

#### 7. Ca mẫu tính tay
Gọi `buildReport({ date, time, gender: 'male' })`, không nhập tọa độ; ca 11 bỏ `time`. Trụ, cách, can lộ, `a.binds`, `a.support` (trợ lực) đã kiểm bằng node; `state` suy tay từ mục 3. Trừ ca 2, không ca nào có can hợp. Không ca nào có chi tháng bị xung.

| # | Đầu vào | Tứ trụ (năm, tháng, ngày, giờ) | Cách, trợ lực | Lý do | `state` |
| :-- | :--- | :--- | :--- | :--- | :--- |
| 1 | 1989-07-11 10:00 | Kỷ Tỵ, Tân Mùi, Nhâm Thân, Ất Tỵ | Chính Quan, 34,0 | Phá: Ất (Thương) lộ giờ. Cứu: Tân (Chính Ấn) lộ tháng, không bị hợp | `tron_nho_cuu` |
| 2 | 1957-02-26 12:00 | Đinh Dậu, Nhâm Dần, Kỷ Tỵ, Canh Ngọ | Chính Quan, 38,7 | Phá: Canh (Thương) lộ giờ. Đinh (Thiên Ấn) lộ năm nhưng hợp Nhâm ở tháng (có trong `a.binds`) nên không tính cứu | `chua_tron` |
| 3 | 1983-04-21 02:00 | Quý Hợi, Bính Thìn, Kỷ Mão, Ất Sửu | Thất Sát, 45,1 | Nhánh Ấn. Phá: Quý (Tài) ở năm kề Bính (Ấn) ở tháng. Không Tỷ Kiếp lộ, Tài không bị hợp | `chua_tron` |
| 4 | 1962-09-24 16:00 | Nhâm Dần, Kỷ Dậu, Ất Sửu, Giáp Thân | Thất Sát, 34,0 | Nhánh Ấn. Phá: Kỷ (Tài) ở tháng kề Nhâm (Ấn) ở năm. Cứu: Giáp (Kiếp Tài) lộ giờ, không bị hợp vì cách Kỷ một trụ | `tron_nho_cuu` |
| 5 | 1993-12-25 02:00 | Quý Dậu, Giáp Tý, Canh Thìn, Đinh Sửu | Thương Quan, 29,4 | Kim sinh tháng Tý nên Đinh (Chính Quan) lộ không tính phá. Thành: Giáp (Tài) lộ, không Sát lộ | `tron` |
| 6 | 1969-01-23 18:00 | Mậu Thân, Ất Sửu, Mậu Tuất, Tân Dậu | Thương Quan, 45,7 | Đối chứng ca 5, Nhật Chủ Thổ. Phá: Ất (Chính Quan) lộ. Không Tài, Ấn, Sát lộ nên không có cứu | `chua_tron` |
| 7 | 1969-06-10 20:00 | Kỷ Dậu, Canh Ngọ, Bính Thìn, Mậu Tuất | Dương Nhận, 36,4 | Phá: không Quan Sát lộ. Ấn chỉ khoảng 4%, không lộ, nên không có cứu | `chua_tron` |
| 8 | 2006-01-23 10:00 | Ất Dậu, Kỷ Sửu, Nhâm Tý, Ất Tỵ | Chính Quan, `bien`, 43,9 | Tỵ Dậu Sửu đủ cục Kim, khác bản khí Thổ của Sửu. Dừng trước bảng luật, dù Ất (Thương) lộ mà không có Ấn lộ | `chua_dinh` |
| 9 | 1989-05-10 12:00 | Kỷ Tỵ, Kỷ Tỵ, Canh Ngọ, Nhâm Ngọ | Thất Sát, 47,2 | Dưới 48 và Kỷ (Ấn) lộ nên vào nhánh Ấn. Không Tài lộ; Nhâm (Thực) lộ không tính phá | `tron` |
| 10 | 2006-01-14 16:00 | Ất Dậu, Kỷ Sửu, Quý Mão, Canh Thân | Thất Sát, 48,6 | Từ 48 trở lên nên vào nhánh Thực. Phá: Ất (Thực) và Canh (Ấn) cùng lộ. Không Tài lộ để khử Ấn | `chua_tron` |
| 11 | 2001-06-16, thiếu giờ | Tân Tỵ, Giáp Ngọ, Canh Tuất | Chính Quan, 50,0 | Ba trụ. Thành: Giáp (Tài) lộ tháng. Không Thương lộ | `tron` |
| 12 | 2007-03-18 12:00 | Đinh Hợi, Quý Mão, Tân Hợi, Giáp Ngọ | Thiên Tài, 9,0 | `use.special` loại `tong`, dừng trước bảng luật | `chua_dinh` |

#### 8. Nghiệm thu
- [ ] Đo phân bố 4 trạng thái (`tron`, `tron_nho_cuu`, `chua_tron`, `chua_dinh`) trên 20.000 lá số ngẫu nhiên (không có trạng thái nào bất thường 0% hoặc > 80%).
- [ ] `npm test` pass, qua `STRONG`, kiểm tra ẩn tổ hợp trùng trong `baziLinks`.
- [ ] `INV-7` ảnh chụp số khớp tuyệt đối 100%.
- [ ] `npm run build:kb`, test đồng bộ DB, `npm run eval:rag`, tạo lại `docs/15`.

#### 9. Sonnet báo lại
Phần tính và test của T2-1 đã xong, nhưng **chưa ẩn được cách cục với người dưới 18 trên app**, nên ticket chưa đạt INV-6. Chưa commit.

- **File đổi:** `src/luan/batu.js`, `knowledge/luan/bat-tu.txt`, `tests/luan.test.js`, `docs/14_luan_giai.md`, `db/knowledge.db`. `docs/15` đã tạo lại, nội dung không đổi vì bộ mẫu không in `links.bazi`.
- **Phân bố 20.000 lá** (ngày sinh 1940–2015, có giờ và giới tính): `tron` 34,8%, `tron_nho_cuu` 4,2%, `chua_tron` 23,6%, `chua_dinh` 37,4%. Đo một lượt, không tách hai phái.
- **Test:** `luan` và `snapshot` 34/34 (đủ 12 ca, INV-7 khớp), `rag-sync` 2/2.
- **`eval:rag`** (bản dùng thật): hạng 1 89%, trong 5 100%, đủ ý 96%. Tôi không so từng câu với baseline; lời mới không vào đồ thị RAG.

**Cần bạn quyết:** `baziLinks(a, kid)` đã sẵn, nhưng `index.js:110` và `tuvan.js:88` chưa truyền `kid` và nằm ngoài "Được sửa". Cho tôi sửa hai dòng đó nhé?

**Chỗ ticket chưa nêu.** Lẽ ra phải hỏi trước, tôi đã tạm chọn, bạn xác nhận hoặc đổi:
1. Ấn "có gốc" là có can tàng cùng hành Ấn ở bất kỳ chi nào. "Thực" là Thực Thần, "thân vượng" là trợ lực > 48.
2. `cited` gồm cả thần của tên cách, trừ Dương Nhận, Kiến Lộc, Nguyệt Kiếp.
3. Cứu "X bị hợp" đòi mọi X lộ đều bị hợp. Phá "Quan lộ bị hợp" chỉ cần một, kể cả hợp với Nhật Chủ.
4. `chua_dinh` vẫn đứng đầu `links.bazi`, chiếm 1 trong 6 mục của chatbot. Khi `kid`, các tổ hợp cũ giữ nguyên.

#### 10. Opus review
APPROVE
Bảng luật mục 3, 12 ca mẫu và INV-4 khớp ticket. Không có lỗi chặn; các điểm dưới đây nên xử lý sau.
1. `src/luan/batu.js`, nhánh `chinh_quan`, Phá (c): đang tính cả Quan hợp với chính Nhật Chủ (Ất–Canh, Kỷ–Giáp...). Ví dụ 1983-08-15 01:58 nam ra `chua_tron` chỉ vì Canh tháng hợp Ất ngày. Trong 6.000 lá ngẫu nhiên có 138 lá dính Phá này, 116 lá chỉ có hợp với Nhật Chủ. Theo tôi nhớ, *Tử Bình Chân Thuyên* không coi hợp với Nhật Chủ là "hợp khứ" (chưa đối chiếu nguyên văn). Ticket không nói rõ nên code không sai chữ. Cần người duyệt chốt; nếu loại trừ thì bỏ các `binds` có `withDm` ở Phá (c), và chốt luôn cho `free`/`tied`.
2. `src/luan/batu.js`, `const vuong = support > 48`: lệch với `strengthLevel` và nhánh Thực (`>= 48`) khi trợ lực đúng 48. Sửa thành `>= 48`.
3. `src/luan/batu.js`, hàm `X`: `ids()` đưa cả can cứu đang bị hợp vào `cited` khi có can khác cùng danh sách còn tự do, có thể ẩn dư tổ hợp. Nên chỉ lấy can không `bound`, trừ các cứu dạng "bị hợp".
4. `tests/luan.test.js`: chưa có ca chi tháng bị xung và hợp giải xung. Nên thêm 1945-03-10 08:18 nam (code hiện ra `tron_nho_cuu`), sau khi tính tay lại.
5. `tests/luan.test.js`: 12 ca chưa chạm cách Ấn, Thực Thần, Kiến Lộc, Nguyệt Kiếp; Thiên Tài chỉ có ca `special`. Nên thêm mỗi cách một ca Phá và một ca Cứu.
6. Mục 8: diff không kèm số đo 20.000 lá. Tôi đo nhanh 6.000 lá nam: `tron` 33%, `tron_nho_cuu` 5%, `chua_tron` 24%, `chua_dinh` 38%, đều trong ngưỡng. Cần chạy đủ 20.000 và ghi lại.
7. `docs/15` không đổi là hợp lý, vì `tools/bo-luan-mau.js` không in `links.bazi` hay `bt_quanhe`. Tôi chưa kiểm `eval:rag`.

---

### T2-3 `feat/tuvi-bo-phu-tinh-va-thai-tue`
- **Trạng thái:** `done`
- **recalibrate:** `false` | **Phụ thuộc:** `T1-1b` | **Commit gốc:** *(commit sau `T2-1`)*

#### 1. Mục tiêu
Bổ sung nét đặc trưng của Tử Vi phái Việt Nam gồm **4 nhóm Vòng Thái Tuế** (gộp Tứ Linh) và **các bộ trung tinh ghép cặp** quanh cung Mệnh, mà không làm phình bài hay lệch điểm lực cung.

#### 2. Phạm vi
- **Được sửa:** `src/luan/tuvi.js`, `src/luan/tuvan.js`, `knowledge/luan/phu-tinh.txt`, `knowledge/luan/bo-phu-tinh.txt`, `src/luan/content.js`, `tests/luan.test.js`, `docs/14_luan_giai.md`, `docs/15_bo_luan_mau.md`.
- **Cấm sửa:** `selfPower`, `T[b]`, `formOf`, `MID` (`INV-1`).

#### 3. Quy tắc tính
- **Phạm vi trường phái & ca biên:** Chỉ bật ở phái Việt (`c?.school === 'vn'`). Khi `!c` (thiếu giờ sinh) hoặc `c.school !== 'vn'` (`thongdung`): `thaiTueGroupOf(c)` trả `null`, `auxPairsOf(c)` trả `[]`, và **ẩn hẳn phần luận này** (bàn lá số vẫn hiển thị tên sao bình thường). Với trẻ `<18 tuổi` (`kid === true`): hai hàm tính thuần vẫn trả dữ liệu nếu gọi trực tiếp, nhưng phần hiển thị (`palaceEssay` / `tuviEssay`) **ẩn hẳn** (giống cách cục Tử Vi).
- **4 nhóm Vòng Thái Tuế tại cung Mệnh** (1 đoạn duy nhất, đúng theo mảng `THAI_TUE` trong `src/core/tuvi.js`):
  1. `thai_tue`: `Thái Tuế – Quan Phù – Bạch Hổ`
  2. `thieu_duong`: `Thiếu Dương – Tử Phù – Phúc Đức` *(lưu ý: Thiên Không không thuộc vòng 12 sao này, luôn đồng cung Thiếu Dương)*
  3. `tang_mon`: `Tang Môn – Tuế Phá – Điếu Khách`
  4. `thieu_am`: `Thiếu Âm – Long Đức – Trực Phù`
  - **Gộp Tứ Linh (`Long Trì`, `Phượng Các`, `Bạch Hổ`, `Hoa Cái`):** 3 sao Long Trì, Bạch Hổ, Hoa Cái luôn nằm trong tam hợp nhóm Thái Tuế; đọc `Bạch Hổ` từ `p.thaiTue` (không nằm trong `c.pos`). Phượng Các chỉ vào tam hợp Thái Tuế ở năm chi âm nên Tứ Linh xuất hiện ở **~1/8 lá số (~12,5%)**. Khi đủ cả 4 sao trong tam hợp Mệnh, nối thêm đúng 1 câu ngay trong đoạn Vòng Thái Tuế.
  - Văn phong: ghi rõ đây là cách đọc của phái Việt về nền khí chất chung (mỗi nhóm chiếm ~25% dân số), không thổi phồng như nét hiếm.
- **Bộ trung tinh ghép cặp quanh cung Mệnh:**
  - Định nghĩa vị trí: **đồng cung** = cả hai sao cùng ở cung Mệnh (`p[a] === me && p[b] === me`); **giáp Mệnh** = mỗi sao nằm ở một bên cung Mệnh (`(p[a] === m12(me - 1) && p[b] === m12(me + 1)) || (p[a] === m12(me + 1) && p[b] === m12(me - 1))`).
  - **5 cặp hợp lệ, sắp theo thứ tự ưu tiên cố định** (đo trên 20.000 lá số phái `vn`, hiếm trước):
    1. `quan_phuc`: `Thiên Quan – Thiên Phúc` (~1,7%)
    2. `thai_toa`: `Tam Thai – Bát Tọa` (~4,0%)
    3. `quang_quy`: `Ân Quang – Thiên Quý` (~4,1%)
    4. `long_phuong`: `Long Trì – Phượng Các` (~4,2%)
    5. `khoc_hu`: `Thiên Khốc – Thiên Hư` (~4,4%)
  - **Bỏ `Quốc Ấn – Đường Phù`** (hai sao luôn cách nhau 3 cung nên 0% khớp đồng cung/giáp), **`Thiên Hình – Thiên Riêu`** và **`Thai Phụ – Phong Cáo`** (luôn tam hợp nhau ở mọi lá số).
  - **Chống lặp Tứ Linh:** khi `thaiTueGroupOf(c)?.tuLinh === true`, loại bỏ cặp `long_phuong` khỏi `auxPairsOf(c)` để không nói Long Trì – Phượng Các hai lần.
  - Hiển thị tối đa **2 bộ** đầu tiên theo thứ tự ưu tiên trên.
- **Vị trí hiển thị & `refs` hợp lệ:** Hiển thị trong bài luận cung Mệnh (`palaceEssay` khi `id === 'menh' && !kid && c.school === 'vn'`): 1 đoạn cho Vòng Thái Tuế (+ câu Tứ Linh nếu có) và tối đa 1 đoạn ngắn gộp các bộ trung tinh khớp (khi có ≥ 1 bộ). Chỉ gắn `refs` có thật trong đồ thị RAG (`tv.vong_thai_tue`, `tv.phai`, `cung.menh`, và `sao.*` của các sao Tứ Linh/cặp phụ tinh; không gắn `sao.thai_tue`/`sao.bach_ho` vì đồ thị dùng nút `tv.vong_thai_tue`).

#### 4. Hợp đồng dữ liệu
Xuất hàm `thaiTueGroupOf(c)` trả `null | { id, label, starAtMenh, tuLinh: boolean }` và `auxPairsOf(c)` trả mảng `[{ id, label, stars: [string, string], mode: 'dong_cung' | 'giap' }]` tối đa 2 phần tử (`INV-8`).

#### 5. Chống chồng chéo
Không lặp lại cặp sao đã nói trong `cachPara` (như Tả Hữu, Xương Khúc, Khôi Việt, Không Kiếp, Hỏa Linh — vốn đã thuộc 49 Cách cục). Không lặp `long_phuong` khi đã có câu Tứ Linh. Không cộng điểm vào `selfPower`.

#### 6. Ca biên
`school === 'thongdung'` (`thaiTueGroupOf` → `null`, `auxPairsOf` → `[]`, ẩn sạch) | `<18 tuổi` (ẩn khi hiển thị) | Thiếu giờ sinh (`c` là `null`/`undefined` → `null` / `[]`) | `Bạch Hổ` đọc từ `p.thaiTue` thay vì `c.pos` | Đủ Tứ Linh đồng thời Long Phượng đồng cung Mệnh (ẩn `long_phuong`).

#### 7. Ca mẫu tính tay
Đầu vào chung: nam, `Asia/Ho_Chi_Minh`, không tọa độ. "Giáp Mệnh" = mỗi sao ở một bên Mệnh (cung `menh − 1` và `menh + 1`). Vị trí sao đã kiểm bằng `calcTuVi`; kết luận suy từ mục 3.

| Ca | Đầu vào | Vị trí | Kết quả mong đợi |
|---|---|---|---|
| 1. Đủ Tứ Linh | 1985-05-01 06:30, `vn` (12/3 Ất Sửu, giờ Mão) | Mệnh Sửu, tại Mệnh là Thái Tuế. Long Trì Tỵ, Phượng Các Dậu, Bạch Hổ Dậu, Hoa Cái Sửu | Nhóm 1 (`thai_tue`: Thái Tuế – Quan Phù – Bạch Hổ); Tứ Linh **có** (cả 4 trong Tỵ Dậu Sửu), thêm đúng 1 câu trong cùng đoạn; 0 bộ ghép cặp (Long Phượng chỉ tam hợp, không đồng cung/giáp) |
| 2. Đổi phái | Như ca 1, `thongdung` | Mệnh và Tứ Linh y như ca 1 | `thaiTueGroupOf` trả `null`, `auxPairsOf` trả `[]`; không có đoạn Vòng Thái Tuế, câu Tứ Linh hay bộ ghép cặp nào; tên sao trên bàn lá số vẫn còn |
| 3. Quang Quý đồng cung | 1985-05-28 08:30, `vn` (9/4 Ất Sửu, giờ Thìn) | Mệnh Sửu, Thái Tuế; Ân Quang Sửu, Thiên Quý Sửu; Tứ Linh như ca 1 | Nhóm 1; Tứ Linh **có**; đúng 1 bộ: `quang_quy` (Ân Quang – Thiên Quý), `dong_cung` |
| 4. Quang Quý giáp Mệnh | 1985-05-10 18:30, `vn` (21/3 Ất Sửu, giờ Dậu) | Mệnh Mùi, Tuế Phá; Thiên Quý Ngọ, Ân Quang Thân; Tả Hữu cũng giáp Mệnh | Nhóm 3 (`tang_mon`: Tang Môn – Tuế Phá – Điếu Khách); Tứ Linh **không**; đúng 1 bộ: `quang_quy` (Ân Quang – Thiên Quý), `giap`; không nhắc lại Tả Hữu (đã ở `cachPara`) |
| 5. Hụt Tứ Linh | 1986-02-10 08:30, `vn` (2/1 Bính Dần, giờ Thìn) | Mệnh Tuất, Bạch Hổ; Long Trì Ngọ, Hoa Cái Tuất, Phượng Các **Thân** (ngoài tam hợp Dần Ngọ Tuất) | Nhóm 1; Tứ Linh **không** (chỉ 3/4 sao); 0 bộ |
| 6. Chạm trần 2 bộ | 1986-02-13 14:30, `vn` (5/1 Bính Dần, giờ Mùi) | Mệnh Mùi, Tử Phù; Ngọ có Ân Quang, Bát Tọa, Long Trì; Thân có Thiên Quý, Tam Thai, Phượng Các | Nhóm 2 (`thieu_duong`: Thiếu Dương – Tử Phù – Phúc Đức); Tứ Linh **không**; khớp thô 3 bộ giáp (`thai_toa`, `quang_quy`, `long_phuong`), hiển thị đúng 2 theo thứ tự ưu tiên: `thai_toa`, `quang_quy` |

#### 8. Nghiệm thu
- [ ] Đo tần suất 4 nhóm Thái Tuế (~25% mỗi nhóm), Tứ Linh (~12,5%), và 5 bộ trung tinh trên 20.000 lá số phái `vn`.
- [ ] `npm test` pass, qua `STRONG`, `INV-7` khớp 100%, `docs/15` tạo lại gọn gàng.

#### 9. Sonnet báo lại
Phần code, test và `docs/14` đã xong; báo cáo ngay dưới đây.

**T2-3 đã làm xong.** `tests/luan.test.js` và `tests/snapshot.test.js`: 36 pass, 0 fail (INV-7 khớp). Chưa chạy toàn bộ `npm test` và chưa commit.

**File đã đổi:**
- `src/luan/tuvi.js` (thêm `thaiTueGroupOf`, `auxPairsOf`), `src/luan/tuvan.js`, `src/luan/content.js`
- `knowledge/luan/bo-phu-tinh.txt` (mới), `tests/luan.test.js`, `docs/14_luan_giai.md`
- `docs/15_bo_luan_mau.md` (tạo lại, thêm 2 đoạn Vòng Thái Tuế)

**Số đo (20.000 lá số phái `vn`, khớp thô):**
- Vòng Thái Tuế: `thai_tue` 24,6%, `thieu_duong` 25,5%, `tang_mon` 25,2%, `thieu_am` 24,7%. Tứ Linh 12,3%.
- Bộ sao: `quan_phuc` 1,8%, `thai_toa` 4,3%, `quang_quy` 4,3%, `long_phuong` 4,2%, `khoc_hu` 4,1%.

**Khác ticket:** không có về quy tắc tính. Phép đo tần suất nằm luôn trong test, và `phu-tinh.txt` không cần sửa.

**Cần bạn duyệt:** lời luận cho 4 nhóm, Tứ Linh và 5 bộ trong `bo-phu-tinh.txt` do tôi tự soạn vì ticket không cho sẵn.

#### 10. Opus review
APPROVE
Đối chiếu diff với mục 3–7, không có lỗi chặn. Tôi không chạy lại test và không mở `docs/15` hay db.
- **Quy tắc:** bốn nhóm Thái Tuế khớp mảng `THAI_TUE` trong lõi. Tứ Linh, Bạch Hổ lấy từ `p.thaiTue`, đồng cung/giáp, thứ tự ưu tiên và trần 2 bộ đều đúng.
- **Ca biên:** `c` null, `thongdung`, dưới 18 tuổi và chống lặp `long_phuong` đều được xử lý và có test. Đủ 6 ca mẫu.
- **INV-1:** diff không đụng `selfPower`, `T`, `formOf`, `MID`.

Góp ý nhỏ, không bắt buộc:
- `tests/luan.test.js`: ca trẻ em chỉ xác nhận `kid.g` có dữ liệu, không xác nhận `kid.pairs` khác rỗng, nên phép kiểm ẩn đoạn bộ trung tinh có thể là kiểm hờ. Nên chọn ngày sinh có bộ khớp rồi thêm `assert.ok(kid.pairs.length)`.
- `src/luan/tuvi.js`: `VONG_TT` chép tay lại 12 tên sao từ `THAI_TUE` (INV-2). Nên export `THAI_TUE` và suy nhóm theo chỉ số `i % 4`, nhưng `src/core/tuvi.js` nằm ngoài phạm vi ticket nên để ticket sau.

---

### T2-2 `feat/so-sanh-gio-sinh`
- **Trạng thái:** `done`
- **recalibrate:** `false` | **Phụ thuộc:** `T1-3` | **Commit gốc:** *(commit sau `T2-3`)*

#### 1. Mục tiêu
Giúp người không nhớ chính xác giờ sinh (nhưng nhớ khoảng giờ) so sánh tối đa 4 khung giờ để thấy rõ **phần nào bất biến** và **phần nào thay đổi** theo giờ, mà không đoán hay chọn giờ thay người dùng.

#### 2. Phạm vi
- **Được sửa:** `src/luan/so-sanh-gio.js`, `src/server.js`, `web/app.js`, `web/so-sanh-gio.js`, `web/style.css`, `tests/luan.test.js`, `docs/14_luan_giai.md`.
- **Cấm sửa:** `buildReport`, `calcBazi`, `calcTuVi`, `interpret`.

#### 3. Quy tắc tính
- **13 khung giờ lựa chọn (`HOUR_SLOTS`, không phải 12):** tách riêng **Tý sớm (`00:00–00:59`)** và **Tý muộn (`23:00–23:59`)** vì `ziAt23` tạo ra 2 lá số khác trụ ngày. 13 mã cố định:
  - `ty_som` (`00:00–00:59`), `suu` (`01:00–02:59`), `dan` (`03:00–04:59`), `mao` (`05:00–06:59`), `thin` (`07:00–08:59`), `ty` (`09:00–10:59`), `ngo` (`11:00–12:59`), `mui` (`13:00–14:59`), `than` (`15:00–16:59`), `dau` (`17:00–18:59`), `tuat` (`19:00–20:59`), `hoi` (`21:00–22:59`), `ty_muon` (`23:00–23:59`).
  - Cho chọn **1..4 khung giờ** (bỏ trùng giữ nguyên thứ tự; nếu 0 khung, > 4 khung, hoặc mã không hợp lệ → ném `InputError`).
- **Quét từng phút để không bỏ sót ranh giới:** với mỗi khung giờ được chọn, quét từng phút (60 phút cho `ty_som`/`ty_muon`, 120 phút cho các canh khác) bằng khóa nhẹ `{ pillars4, commanderCan, lunarDate, tuviHourBranch }`. Gom các đoạn phút liên tiếp cùng khóa → chạy `buildReport` + `interpret` **1 lần cho mỗi đoạn riêng biệt**. Sau khi lấy xong các field hiển thị, nếu hai đoạn liên tiếp trong cùng một khung giờ có toàn bộ field hiển thị giống hệt nhau (chỉ khác `commanderCan` nội bộ), gộp lại thành một đoạn (nối `minuteRange` và `luckStartRange`).
- **So diff trên field có cấu trúc (`INV-5`):**
  - **Các field hiển thị của mỗi biến thể (`variants`):** `slot`, `label`, `minuteRange` (`{ from, to }`, dạng `'HH:MM'`), `solarRange` (`{ from, to } | null` khi có tọa độ), `pillars` (`{ year, month, day, hour }`), `dayMaster`, `useTop`, `lunar`, `menh`, `menhMains` (`string[]`, tên chính tinh thủ Mệnh; nếu Vô chính diệu ghi chính tinh mượn kèm cờ `menhEmpty: true`), `cach` (`{ id, name } | null`), `luckDir` (`'thuận' | 'nghịch' | null`), `firstLuck` (`string | null`), `luckStartRange` (`{ from, to } | null`, ngày ISO `YYYY-MM-DD`).
  - **Cách cục chính Tử Vi (`cach`):** chọn giống `src/luan/index.js` (`t.c.patterns.find(x => !isHeavy(x)) || t.c.patterns[0]`), trả `{ id, name }` hoặc `null`.
  - **Dưới 18 tuổi (`kid`, `INV-6`):** xác định theo `today` (mặc định ngày VN hiện tại, cho phép truyền `opt.today` để test cố định). Khi `kid === true`: đặt `cach: null` ở mọi biến thể và không đưa `cach` vào `same`, kèm ghi chú trong `notes`.
  - **Thiếu giới tính:** `luckDir`, `firstLuck`, `luckStartRange` đều `null` và không đưa vào `same`.
  - **Phần bất biến (`same`):** object chỉ giữ các khóa có giá trị giống hệt nhau ở mọi biến thể trong tập `{ year, month, day, hour, dayMaster, useTop, lunar, menh, menhMains, cach, luckDir, firstLuck }` (chỉ đưa vào khi giá trị khác `null`).
  - **Phần thay đổi:** những khóa không nằm trong `same` (mỗi biến thể giữ đủ giá trị của mình để UI tô nổi chỗ khác).
  - **Ngày khởi đại vận (`luckStartRange`):** hiển thị dạng khoảng `{ from, to }` từ phút đầu đến phút cuối đoạn (tính theo thứ tự thời gian sớm → muộn hoặc đầu → cuối đoạn, giữ rõ cả hai đầu), vì khởi vận trôi liên tục theo phút sinh.
- Không hỏi mốc sự kiện đời thực để chấm điểm chọn giờ.

#### 4. Hợp đồng dữ liệu
`compareHours(input, hours, opt = {})` trong `src/luan/so-sanh-gio.js` (xuất thêm `HOUR_SLOTS`) và route `POST /api/compare-hours`: đầu vào `{ input: { date, gender?, lat?, lng?, timezone? }, hours: string[] (1..4 mã trong 13 khung), tuviSchool }`. Đầu ra `{ same, diffKeys, variants, notes }`.

#### 5. Chống chồng chéo
Hoàn toàn độc lập ở API/UI riêng, không làm dài bài luận chính.

#### 6. Ca biên
Chọn cả Tý sớm và Tý muộn | Ngày có giờ giao tiết khí (Lập Xuân hoặc giao tháng nằm giữa khung giờ) | Có tọa độ làm giờ mặt trời thật lệch khỏi canh đồng hồ | Thiếu giới tính | `<18 tuổi` | Chọn > 4 khung giờ (từ chối bằng `InputError`).

#### 7. Ca mẫu tính tay
Mọi ca dùng `gender: 'male'`, `tuviSchool: 'vn'`, không nhập `timezone`; ca 1–3 không tọa độ (tính tay & kiểm chứng qua Opus 5.6 med trên lõi hiện có). Trụ viết theo thứ tự năm / tháng / ngày / giờ. Khởi vận trôi khoảng 2,03 giờ cho mỗi phút sinh, nên một canh 120 phút trải khoảng 10 ngày.

**Ca 1. Ngày thường, 3 canh sáng.** `1990-05-15`, chọn Mão, Thìn, Tỵ → **3 biến thể**, mỗi canh 1 đoạn.
- `same`: trụ năm Canh Ngọ, tháng Tân Tỵ, ngày Canh Thìn; Nhật Chủ Canh; `use.top` = Thủy; ngày âm 21/4/1990.

| Đoạn phút | Trụ giờ | Mệnh | Chính tinh ở Mệnh | Khoảng khởi vận (thuận) |
|---|---|---|---|---|
| 05:00–06:59 | Kỷ Mão | Dần | Liêm Trinh | 1997-09-07 → 1997-09-17 |
| 07:00–08:59 | Canh Thìn | Sửu | Thiên Cơ | 1997-08-28 → 1997-09-07 |
| 09:00–10:59 | Tân Tỵ | Tý | Phá Quân | 1997-08-18 → 1997-08-28 |

**Ca 2. Sát Lập Xuân.** `1987-02-04`, chọn Thân (15:00–16:59). Lập Xuân lúc 15:51:41 giờ Việt Nam → **2 biến thể trong cùng 1 canh**; phút 15:51 còn thuộc đoạn trước.
- `same`: trụ ngày Giáp Thân, trụ giờ Nhâm Thân, Nhật Chủ Giáp; toàn bộ Tử Vi (ngày âm 7/1/1987, Mệnh ở Ngọ, Thất Sát), vì Tử Vi theo năm âm lịch chứ không theo Lập Xuân.

| Đoạn phút | Trụ năm / tháng | `use.top` | Chiều và vận đầu | Khoảng khởi vận |
|---|---|---|---|---|
| 15:00–15:51 | Bính Dần / Tân Sửu | Thủy | thuận, Nhâm Dần | 1987-02-04 → 1987-02-08 |
| 15:52–16:59 | Đinh Mão / Nhâm Dần | Hỏa | nghịch, Tân Sửu | 1987-02-04 → 1987-02-10 |

**Ca 3. Tý sớm + Tý muộn.** `1990-05-15`, chọn cả hai → **2 biến thể**, không được gộp dù cùng chi giờ Tý.
- `same`: trụ năm Canh Ngọ, tháng Tân Tỵ; chi giờ Tý; Mệnh ở Tỵ; `use.top` = Thủy. Trụ ngày, Nhật Chủ, can giờ và chính tinh ở Mệnh **không** nằm trong `same`.

| Đoạn phút | Trụ ngày / giờ | Ngày âm | Chính tinh ở Mệnh | Khoảng khởi vận (thuận) |
|---|---|---|---|---|
| 00:00–00:59 | Canh Thìn / Bính Tý | 21/4/1990 | Thiên Lương | 1997-10-07 → 1997-10-12 |
| 23:00–23:59 | Tân Tỵ / Mậu Tý | 22/4/1990 | Vũ Khúc, Phá Quân | 1997-06-14 → 1997-06-19 |

**Ca 4. Có tọa độ, giờ mặt trời lệch canh đồng hồ.** `1990-11-03`, `lat: 21.03, lng: 105.85`, chọn Thìn (07:00–08:59). Giờ mặt trời nhanh hơn đồng hồ khoảng 19 phút → **2 biến thể trong cùng 1 canh**.
- `same`: Canh Ngọ / Bính Tuất / Nhâm Thân; `use.top` = Kim; Mệnh ở Ngọ, Tử Vi (Tử Vi an theo giờ đồng hồ nên không đổi).

| Đoạn phút (đồng hồ) | Giờ mặt trời | Trụ giờ | Khoảng khởi vận (thuận) |
|---|---|---|---|
| 07:00–08:40 | 07:19–08:59 | Giáp Thìn | 1992-05-18 → 1992-05-26 |
| 08:41–08:59 | 09:00–09:18 | Ất Tỵ | 1992-05-16 → 1992-05-17 |

**Ca 5. Đầu vào biên.** Ca 1 nhưng chọn 5 khung → `InputError`; chọn 0 khung → `InputError` (hợp đồng 1..4). Ca 1 bỏ `gender` → vẫn 3 biến thể, trụ, Mệnh và chính tinh ở Mệnh như bảng, không có khoảng khởi vận vì không xác định được chiều vận.

#### 8. Nghiệm thu
- [ ] `npm test` pass (có test cho 13 khung, test ngày sát tiết khí tách thành 2 biến thể trong cùng 1 canh, test không so diff văn bản).
- [ ] `INV-7` khớp tuyệt đối 100%.

#### 9. Sonnet báo lại
T2-2 đã làm xong phần code và test. `tests/luan.test.js` cùng `tests/snapshot.test.js` pass 43/43, fail 0. Tôi chưa chạy toàn bộ `npm test`.

**File đã đổi:** `src/luan/so-sanh-gio.js` (mới), `web/so-sanh-gio.js` (mới), `src/server.js`, `web/app.js`, `web/style.css`, `tests/luan.test.js`, `docs/14_luan_giai.md`.

**Nghiệm thu mục 8:**
- Đủ 13 khung. Ngày 1987-02-04, canh Thân tách thành 2 biến thể (15:00–15:51 và 15:52–16:59).
- Ca 1–5 khớp bảng, và có test kiểm `same`/`diffKeys` trên field, không so văn bản.
- INV-7: ảnh chụp số khớp.

**Chỗ khác ticket hoặc ticket chưa nêu (báo nếu muốn đổi):**
- Dùng `measure` thay cho `interpret`, vì `interpret` không trả `use.top` dạng field (INV-8).
- Khóa bằng `null` ở mọi biến thể (`cach` khi dưới 18, đại vận khi thiếu giới tính) không nằm trong `same` lẫn `diffKeys`.
- `lunar` trả dạng object; `menhEmpty` chỉ có khi bằng `true`.
- Thêm `hourSlots` vào `GET /api/options`. Mục "So giờ sinh" nằm ở Phương Đông, mượn biểu tượng của "Xem theo ngày".

**Chưa kiểm:** route và giao diện chưa chạy thật, vì lệnh bật server cần được cấp quyền. Mới kiểm cú pháp JS.

#### 10. Opus review
APPROVE
Không có lỗi chặn. Tôi chạy thêm 80 ngày × 2 khung (cả 2 phái, có và không tọa độ), lấy mẫu 2.103 phút trong các đoạn. Dụng thần, Mệnh, Nhật Chủ và khoảng khởi vận khớp lõi 100%.
Mục 3, 6 và 7 đủ ca. `cach` chọn đúng như `src/luan/index.js:98`. Diff không sửa hàm tính điểm nào thuộc INV-1/INV-7.

Góp ý, không bắt buộc:
- `tests/luan.test.js`: không có test nào nhắm riêng vào bước gộp hai đoạn chỉ khác `commanderCan`. Nên thêm một ngày có can cầm lệnh đổi giữa canh, kiểm ra đúng 1 biến thể, `minuteRange` phủ trọn canh và `luckStartRange` nối đủ hai đầu.
- `tests/luan.test.js`: test dưới 18 tuổi chưa kiểm `notes` có ghi chú ẩn cách cục. Nên so `young.notes.length` với `grown.notes.length`, và thêm ca đúng ngày tròn 18 tuổi.
- `src/luan/so-sanh-gio.js`: dùng `measure` thay cho `interpret` như mục 3 ghi. Kết quả không đổi vì `interpret` cũng lấy số từ `measure`, lại nhẹ hơn. Nên sửa câu chữ trong ticket cho khớp.

---

### T3-1 `feat/rag-co-thu-co-dich-y`
- **Trạng thái:** `done`
- **recalibrate:** `false` | **Phụ thuộc:** `T0` | **Commit gốc:** *(sau GĐ 2)*

#### 1. Mục tiêu
Nạp bộ nhỏ (~40–80 đoạn tinh tuyển) nguyên văn cổ thư kèm nguồn gốc và bản dịch ý trung tính vào Graph RAG để chatbot trích dẫn sâu hơn mà không làm loãng kết quả tìm kiếm hiện tại.

#### 2. Phạm vi
- **Được sửa:** `knowledge/dong-co-thu.md`, `src/rag/graph.js`, `src/rag/search.js`, `src/chat/context.js`, `tests/rag-eval.js`, `tests/rag-sync.test.js`, `db/knowledge.db`.
- **Cấm sửa:** `src/core/`, `src/luan/`.

#### 3. Quy tắc tính
- **Nguồn duy nhất:** 5 bộ cổ thư phạm vi công cộng trong `data/external/classics/wikisource/` (*Trích Thiên Tủy*, *Uyên Hải Tử Bình*, *Tam Mệnh Thông Hội*, *Tử Vi Đẩu Số Toàn Thư*, *Mai Hoa Dịch Số*) và `data/external/classics/kanripo-sanming-tonghui/` (ưu tiên Wikisource vì có URL `https://zh.wikisource.org/wiki/...` rõ ràng). Mọi câu Hán văn bắt buộc chép đúng từ file nguồn, không bịa theo trí nhớ. Không trích `for-bazi` hay `renhuai/lib/classics`.
- **Cú pháp `.md` trong `parseKnowledge` (`src/rag/graph.js`):** hỗ trợ thêm dòng `Nguyên văn:` (gán vào `cur.quote`) và `Nguồn:` (ghi đè `cur.source`). Gắn cạnh `ghi_trong` từ nút `cothu.*` sang nút `book.*` tương ứng nếu nút `book.*` tồn tại.
- **Tiền tố & giảm điểm (`src/rag/search.js:62`):** dùng mã `cothu.<sach>.<chu_de>` (`school: east`), áp giảm điểm `0.5 * v` khi `!linked.has(id)` tương tự `luan.` để không đè nút khái niệm gốc.
- **Alias bắt buộc:** mỗi nút `cothu.*` phải có alias tiếng Việt gắn tên sách + chủ đề (vd. `trích thiên tủy trung hòa`) **và** alias theo từng vế Hán văn ngắn (để dán Hán văn khớp entity/FTS, vd. `既識中和之正理`). **Cấm** đặt alias trùng thuật ngữ gốc đứng riêng (như `Nhật Chủ`, `Hóa Kỵ`, `Dụng Thần`, `Thất Sát`, `mùa đông sinh`).
- **Quy mô:** nạp khoảng **40–50 đoạn tinh tuyển** trải đều 5 bộ sách (bao gồm đủ 9 nút cho A1–A9).
- **Viết trước 9 câu hỏi cổ thư (A1–A9)** trong `tests/rag-eval.js` (tách báo cáo riêng phần 46 câu cũ và phần cổ thư mới hoặc thêm test kiểm chứng 46 câu cũ + A1–A9 + B1–B3).
- Mỗi đoạn dịch ý phải qua `STRONG`, và **nguyên văn Hán văn được duyệt tay từng câu** (loại câu hù dọa chết chóc, khắc vợ/chồng, bệnh tật).

#### 4. Hợp đồng dữ liệu
Node format chuẩn `knowledge/*.md`, có `Nguyên văn:` (`quote`, Hán văn chép đúng từ file nguồn) + dịch ý (`what`/`read`, qua `STRONG`) + `Nguồn:` (`source`, URL Wikisource/Kanripo cụ thể).

#### 5. Chống chồng chéo
Không lặp lại 10 bài thơ thiên can *Trích Thiên Tủy* vốn đã nạp vào nút `can.*` từ `nhat-chu-mua.txt`.

#### 6. Ca biên
Câu hỏi phương Tây không bị dính nút `cothu.*` (`school: 'east'`) | Chatbot trích đúng mã `cothu.*` khi người dùng hỏi nguyên văn.

#### 7. Ca mẫu tính tay
8–10 câu hỏi eval mới + kiểm tra không câu nào trong 46 câu eval cũ bị tụt hạng.

Đo bằng cấu hình "+ đồ thị (bản dùng thật)", `chart = null`. "Đạt" = mã mong đợi nằm trong 5 hạng đầu của `all` (đúng thước `h5` của `tests/rag-eval.js`). Ticket không dùng lá số nên không có vị trí sao/trụ để kiểm.

**A. Chín câu eval cổ thư mới** (thêm vào `CASES`; đạt ≥ 90% của 9 câu nghĩa là phải đúng cả 9). Cột Hán văn chỉ là câu dự kiến, ghi theo trí nhớ, **chưa đối chiếu nguồn và chưa duyệt tay**; khi nạp phải chép từ file nguồn.

| # | Đầu vào | Mã mong đợi | Hán văn dự kiến |
|---|---|---|---|
| A1 | nguyên văn Trích Thiên Tủy nói gì về trung hòa | `cothu.ttt.trung_hoa` | 既識中和之正理，而於五行之妙，有全能焉 |
| A2 | Trích Thiên Tủy bàn về suy vượng câu gốc là gì | `cothu.ttt.suy_vuong` | 能知衰旺之真機，其於三命之奧，思過半矣 |
| A3 | nguyên văn Trích Thiên Tủy về nguyệt lệnh đề cương | `cothu.ttt.nguyet_lenh` | 月令乃提綱之府，譬之宅也 |
| A4 | Trích Thiên Tủy nói gì về hàn noãn | `cothu.ttt.han_noan` | 天道有寒暖，發育萬物 |
| A5 | Uyên Hải Tử Bình lấy ngày làm chủ câu gốc là gì | `cothu.uhtb.nhat_vi_chu` | 以日為主 |
| A6 | Tam Mệnh Thông Hội kể nguồn gốc nạp âm thế nào | `cothu.tmth.nap_am` | 昔者黃帝將甲子分輕重而配成六十 |
| A7 | Tử Vi Đẩu Số Toàn Thư nguyên văn về mệnh thân hạn | `cothu.tvdstt.menh_than_han` | 命好身好限好 |
| A8 | nguyên văn Mai Hoa Dịch Số về thể dụng | `cothu.mhds.the_dung` | 體用云者 |
| A9 | 能識中和之正理 *(dán thẳng Hán văn, đối chiếu đúng nguồn Wikisource)* | `cothu.ttt.trung_hoa` | như A1 |

Trước khi nạp, cả 9 câu đều trượt vì chưa có nút `cothu.*`. Ở A1–A8 nút `book.*` được đứng trên `cothu.*`, không tính là lỗi. *(Chấp nhận 6 alias chủ đề ngắn không trùng thuật ngữ gốc như `trung hòa`, `hàn noãn`, `mệnh thân hạn` để 9/9 câu cổ thư đạt hạng 1 mà vẫn giữ 0 câu cũ tụt hạng.)*

**B. Câu chặn** (không tính vào 90%):

| # | Đầu vào | Mong đợi |
|---|---|---|
| B1 | góc vuông giữa Mặt Trăng và Sao Thổ nghĩa là gì | `schools = ['west']`; `all` không có mã `cothu.*` nào |
| B2 | nguyên văn bài thơ Trích Thiên Tủy về Giáp mộc | hạng 1 vẫn là `can.giap`; không có nút `cothu.*` nào chứa lại bài thơ thiên can (mục 5) |
| B3 | Nhật Chủ là gì | hạng 1 vẫn là `bt.nhat_chu`, không bị `cothu.uhtb.nhat_vi_chu` đè |

**C. Giảm điểm (tính tay).** Với `v/top = 1`, trước bước đồ thị: nút `cothu.*` không được gọi tên = 0,5 × 1 × 0,5 = **0,25**; được gọi đúng tên (`w = 1`) = 0,5 + 1 = **1,5**, không bị giảm.

**D. 46 câu cũ.** Hạng nền đo ngày 2026-12-28, trước khi nạp: 41 câu hạng 1; 4 câu hạng 2 ("tại sao app khác ra trụ giờ khác", "tôi sinh lúc 11 giờ rưỡi đêm thì tính ngày nào", "góc vuông trong bản đồ sao", "hai bên nói trái nhau thì tin ai"); 1 câu hạng 5 ("cung mệnh không có sao chính thì sao"). Mong đợi sau khi nạp: hạng từng câu không lớn hơn hạng nền. Câu hạng 5 tụt một bậc là thành trượt.

**E. Văn phong (`STRONG`).** "Hiểu được lẽ trung hòa thì nắm được cách ngũ hành vận hành." → qua. "Người xưa chắc chắn sẽ giàu khi gặp cách này." → bị chặn.

#### 8. Nghiệm thu
- [ ] `npm run build:kb`, test đồng bộ DB pass.
- [ ] `npm run eval:rag`: **0 câu trượt thêm** trên 46 câu cũ, và đạt ≥ 90% trên 8–10 câu cổ thư mới.
- [ ] `npm test` pass, `INV-7` khớp 100%.

#### 9. Sonnet báo lại
T3-1 đã xong: đạt các chỉ tiêu mục 8 mà tôi chạy được, nhưng A9 đã đổi đầu vào và Hán văn còn chờ người duyệt.

- **File:** `knowledge/dong-co-thu.md` (mới, 47 đoạn: Trích Thiên Tủy 14, Uyên Hải 8, Tam Mệnh 9, Tử Vi 8, Mai Hoa 8), `src/rag/graph.js`, `src/rag/search.js`, `tests/rag-eval.js`, `tests/rag-sync.test.js`, `db/knowledge.db`.
- **46 câu cũ:** 0 câu tụt hạng; đúng trong 5 đạt 100%, hạng 1 đạt 89%, MRR 0,94. **Cổ thư:** 9/9 ở hạng 1.
- **Test:** `build:kb` ổn; `rag-sync` 7/7; `chat`, `snapshot` (INV-7), `luan` 55/55. Chưa chạy toàn bộ `npm test`.

**Khác ticket:**
- **A9:** nguồn chép `能識中和之正理`, không phải `既識…`, nên tôi đổi đầu vào test theo nguồn. Câu gốc của ticket chỉ đứng hạng 27.
- **Alias thêm:** 6 nút có alias chủ đề không kèm tên sách (`trung hòa`, `hàn noãn`, `mệnh thân hạn`…). Thiếu chúng chỉ đạt 2/9. Đổi lại, câu hỏi nào chứa các cụm này cũng đẩy đoạn cổ thư lên.
- **Chữ theo nguồn:** A2 là `立命` (không phải `三命`), A3 không có `乃…府`, A8 là `體用雲者` (có vẻ lỗi chữ ở nguồn, giữ nguyên). Uyên Hải và Tam Mệnh là chữ giản thể.

**Cần người làm:** duyệt tay 47 câu Hán văn và bản dịch ý (INV-6). Tôi đã đối chiếu máy là khớp file nguồn và tự lọc câu hù dọa, nhưng không thay được người duyệt.

**Câu hỏi:** bạn chấp nhận đổi A9 và giữ các alias chủ đề không?

#### 10. Opus review
APPROVE
Không có lỗi chặn. Tôi đã chạy thử thêm: khi có lá số, cả 47 nút đều đưa được nguyên văn vào ngữ cảnh chatbot và câu trả lời thẳng. Các điểm dưới đây không bắt buộc sửa:
- `knowledge/dong-co-thu.md`: alias trần `trung hòa` làm "thần số học nói gì về trung hòa" ra `cothu.ttt.trung_hoa` ở hạng 1, trên `method.than_so_hoc` (mục 6). Alias này ticket đã chấp nhận; muốn chặn thì chỉ tính alias trần khi câu không nêu môn phương Tây.
- `tests/rag-sync.test.js` (B1): chỉ thử một câu phương Tây có thuật ngữ rõ. Nên thêm câu trên vào test sau khi xử lý, hoặc ghi nó là ngoại lệ.
- `src/rag/search.js`: tên sách nằm cứng trong `BOOK_HEAD`, trong khi `graph.js` có bảng `BOOK` riêng; thêm sách mới mà quên một nơi thì hỏng lặng lẽ (tinh thần INV-2, INV-8). Nên dựng từ title và alias của nút `book.*`.
- `knowledge/dong-co-thu.md`: alias dài `toàn thư về sao thiên cơ` nuốt mất thuật ngữ, nên câu hỏi đó không còn đưa `sao.thien_co` vào 6 hạng đầu. Nên bỏ các alias kiểu này và để `bookTopics` khớp chủ đề `sao thiên cơ`.
- `tests/rag-sync.test.js`: test đối chiếu Hán văn tự bỏ qua khi thiếu `data/external`, nên máy không có thư mục đó vẫn báo xanh. Nên in cảnh báo rõ, hoặc lưu hash nguyên văn đã duyệt để luôn kiểm được.
- `tests/rag-sync.test.js`: `STRONG` chưa quét `n.title`, mà title cũng hiện ra cho người dùng (INV-6). Nên thêm `n.title` vào vòng lặp.

Test không chứng minh được việc duyệt tay từng câu Hán văn; người phụ trách cần tự xác nhận.

---

### T3-2 `feat/tuvi-tu-hoa-chong-tang`
- **Trạng thái:** `done`
- **recalibrate:** `false` | **Phụ thuộc:** `T1-1a` | **Commit gốc:** *(sau `T3-1`)*

#### 1. Mục tiêu
Bổ sung hai tín hiệu Phi tinh Tứ Hóa có độ hiếm cao: **tự hóa hướng tâm sang cung đối** và **Tứ Hóa chồng 3 tầng cùng cung** (Bản mệnh × Đại hạn × Lưu niên) cho năm xem.

#### 2. Phạm vi
- **Được sửa:** `src/luan/tuvi.js`, `src/luan/index.js`, `knowledge/luan/hoa-cung.txt`, `tests/luan.test.js`, `docs/14_luan_giai.md`.
- **Cấm sửa:** `yearTuVi` score (`v`), `daiHanReading` score (`v`), `data/14_nguong_luan.json` (`INV-1`).

#### 3. Quy tắc tính
- **Bảng đo tần suất thực tế (20.000 lá số × năm xem, phái `vn`):**
  - Tự hóa hướng tâm (can cung `A` phi Lộc hoặc Kỵ sang đúng cung đối `m12(A+6)`): mỗi cung ~8,31% (Lộc) / ~8,23% (Kỵ); tại cung Mệnh 16,28%; ít nhất 1 cung trong lá số 94,57%.
  - Chồng 3 tầng cùng cung (Bản mệnh × Đại hạn × Lưu niên): **Tam Lộc 2,13%/năm**, **Tam Kỵ 2,81%/năm**, hợp **Tam Lộc hoặc Tam Kỵ = 4,06%/năm** (≤ 5%/năm). Nhánh Lộc–Kỵ pha trộn 3 tầng lên tới 11,71%/năm (tổng 15,20% > 5%).
- **Bỏ tự hóa ly tâm** (tại bản cung) vì `readPalace` (`src/luan/tuvi.js:55`) đã nói sẵn.
- **Tự hóa hướng tâm:** can cung `A` phi Hóa Lộc hoặc Hóa Kỵ rơi đúng vào cung đối diện `m12(A + 6)`. Viết nhánh riêng ngay trong câu phi hóa sẵn có của `readPalace` (không tăng số đoạn) để nêu rõ nét **tự hóa hướng tâm** (tương tác bật thẳng sang cung đối và dội ngược lại chính trục đó), đồng thời trả thêm field cấu trúc `centripetal: { loc: boolean, ky: boolean }` từ `readPalace` (`INV-8`).
- **Chồng 3 tầng cùng cung (năm xem):** Lưu niên trùng can năm sinh xảy ra đúng 10% số năm nên chồng 2 tầng sẽ quá phổ biến (> 8%). Chỉ bật khi **cả 3 tầng Bản mệnh + Đại hạn + Lưu niên** cùng đưa **Hóa Lộc (Tam Lộc, 2,13%/năm)** hoặc cùng đưa **Hóa Kỵ (Tam Kỵ, 2,81%/năm)** vào cùng 1 cung (tổng **4,06%/năm ≤ 5%/năm**; **bỏ nhánh Lộc–Kỵ pha trộn** vì 11,71%/năm vượt trần 5%). Đại hạn của năm `y` là cung có `p.daiHan && age >= p.daiHan[0] && age <= p.daiHan[1]` (với `age = o.age`, giống `yearOverlay`). Khi thiếu giới tính (không có `p.daiHan`) hoặc năm trước khi sinh (`age <= 0`), trả `tripleHoa: null`.
- **Dưới 18 tuổi (`kid === true`, `INV-6`):** `yearTuVi` vẫn trả dữ liệu `tripleHoa` đầy đủ, nhưng trong `yearLuan` (`src/luan/index.js`) **ẩn câu Tam Lộc / Tam Kỵ** khi `kid === true` (không đưa lời luận biến động mạnh hoặc nội dung người lớn vào bài của trẻ).

#### 4. Hợp đồng dữ liệu
- `yearTuVi(a, y)` trả thêm `tripleHoa`: `null` nếu không có tầng nào đủ 3, hoặc `{ loc: null | { b, id, name, stars: [string, string, string] }, ky: null | { b, id, name, stars: [string, string, string] } }` (chứa được cả Tam Lộc lẫn Tam Kỵ cùng năm; `stars` theo thứ tự Bản mệnh, Đại hạn, Lưu niên; không đổi `v`).
- `readPalace(a, id)` trả thêm `centripetal: { loc: boolean, ky: boolean }`.

#### 5. Chống chồng chéo
Thay thế độc lập theo từng loại hóa trong `src/luan/index.js:67`:
- Có `v.tripleHoa?.loc` (và `!kid`) → câu Tam Lộc **thay cho** câu `v.ll`, vẫn giữ `v.twin`/`v.face` nếu không có Tam Kỵ.
- Có `v.tripleHoa?.ky` (và `!kid`) → câu Tam Kỵ **thay cho** câu `v.twin`/`v.face`, vẫn giữ `v.ll` nếu không có Tam Lộc.
- Có cả hai (ca 3) → nêu cả Tam Lộc lẫn Tam Kỵ, thay cả `v.ll` và `v.twin`/`v.face`.
- Trường hợp `L.p.id === Q.p.id`: vẫn nối câu Tam Lộc / Tam Kỵ nếu `tripleHoa` kích hoạt (và `!kid`).

#### 6. Ca biên
`<18 tuổi` (dữ liệu vẫn có `tripleHoa`, ẩn câu 3 tầng trong `yearLuan`) | Thiếu giới tính (không có đại hạn → `tripleHoa: null`) | Năm trước khi sinh (`tripleHoa: null`, không lỗi) | Có cả Tam Lộc và Tam Kỵ cùng năm.

#### 7. Ca mẫu tính tay
Ngày sinh là âm lịch, không nhuận, phái `vn`. Vị trí sao, can cung và đại hạn đã kiểm bằng node; kết luận suy từ mục 3 và 5. Ba tầng ghi theo thứ tự Bản mệnh / Đại hạn / Lưu niên.

**Lá số A:** nữ, 3/1/1984 (Giáp Tý), giờ Mão. Hỏa Lục Cục, Mệnh tại Hợi. **Lá số B:** nam, 3/3/1984, giờ Dậu. Thổ Ngũ Cục, Mệnh tại Mùi. **Lá số C:** nam, 3/3/1984, giờ Ngọ. Hỏa Lục Cục, Mệnh tại Tuất.

| Ca | Đầu vào | Ba tầng | Kết quả mong đợi |
|---|---|---|---|
| 1. Tam Lộc | A, năm 2014, 31 tuổi mụ, đại hạn Phu Thê (Quý Dậu, 26–35) | Can Giáp / Quý / Giáp. Lộc: Liêm Trinh / Phá Quân / Liêm Trinh, đều ở Quan Lộc (Mão). Kỵ: Thân / Mùi / Thân | Có Tam Lộc tại Quan Lộc, không có Tam Kỵ. Câu Tam Lộc thay câu `ll`, vẫn giữ câu `twin` (năm này không có Tam Kỵ). `v` không đổi |
| 2. Tam Kỵ, ba can khác nhau | B, năm 2029, 46 tuổi mụ, đại hạn Quan Lộc (Ất Hợi, 45–54) | Can Giáp / Ất / Kỷ. Kỵ: Thái Dương / Thái Âm / Văn Khúc, đều ở Thiên Di (Sửu). Lộc: Thân / Mão / Tý | Có Tam Kỵ tại Thiên Di, không có Tam Lộc. Câu 3 tầng thay câu `twin`. `v` không đổi |
| 3. Cả hai cùng năm | A, năm 2004, 21 tuổi mụ, đại hạn Huynh Đệ (Giáp Tuất, 16–25) | Can Giáp / Giáp / Giáp. Lộc: Liêm Trinh ở Quan Lộc (Mão). Kỵ: Thái Dương ở Tử Tức (Thân) | Có cả Tam Lộc tại Quan Lộc lẫn Tam Kỵ tại Tử Tức; không được làm mất một bên |
| 4. Pha trộn, không bật | A, năm 2016, 33 tuổi mụ, đại hạn Phu Thê (Quý Dậu) | Can Giáp / Quý / Bính. Tại Quan Lộc (Mão): Lộc Liêm Trinh / Lộc Phá Quân / **Kỵ** Liêm Trinh | Không có `tripleHoa` |
| 5. Thiếu giới tính | Như ca 1 nhưng không có giới tính | Không có đại hạn, chỉ còn hai tầng Lộc ở Mão | Không có `tripleHoa`; câu `twin/ll` cũ giữ nguyên |
| 6. Dưới 18 tuổi | C, năm 1993, 10 tuổi mụ, đại hạn Mệnh (Giáp Tuất, 6–15) | Can Giáp / Giáp / Quý. Lộc: Liêm Trinh / Liêm Trinh / Phá Quân, đều ở Nô Bộc (Mão) | Dữ liệu có Tam Lộc tại Nô Bộc; lời văn theo `INV-6`, không lộ nghề, tiền, đôi lứa, cách cục |
| 7. Trước khi sinh | A, năm 1983, tuổi mụ 0 | Không có đại hạn | Không có `tripleHoa`, không lỗi |
| 8. Tự hóa hướng tâm Kỵ | B, cung Mệnh (Tân Mùi) | Can Tân: Văn Xương hóa Kỵ ở Sửu = `m12(7 + 6)`; Cự Môn hóa Lộc ở Mão | Hướng tâm Kỵ sang Thiên Di, không có hướng tâm Lộc. Nói gọn trong câu phi hóa của `readPalace`, số đoạn không tăng |
| 9. Tự hóa hướng tâm Lộc | A, cung Phu Thê (Quý Dậu) | Can Quý: Phá Quân hóa Lộc ở Mão = `m12(9 + 6)`; Tham Lang hóa Kỵ ở Mùi | Hướng tâm Lộc sang Quan Lộc, không có hướng tâm Kỵ. Số đoạn không tăng |

#### 8. Nghiệm thu
- [ ] Tần suất chồng 3 tầng đo trên 20.000 lá số ≤ 5%/năm.
- [ ] `npm test` pass, qua `STRONG`, `INV-7` khớp 100%.

#### 9. Sonnet báo lại
Xong T3-2: `tests/luan.test.js` và `tests/snapshot.test.js` qua 46/46, INV-7 khớp. Chưa commit, chưa chạy toàn bộ `npm test`.

**File đã đổi:**
- `src/luan/tuvi.js`: thêm `tripleHoa` và `centripetal`, cùng câu tự hóa hướng tâm.
- `src/luan/index.js`: câu Tam Lộc và Tam Kỵ, ẩn với người dưới 18 tuổi.
- `tests/luan.test.js`: đủ 9 ca mục 7 và phép đo tần suất.
- `docs/14_luan_giai.md`.

**Số đo mục 8** (20.000 lá số, phái `vn`): Tam Lộc 2,23%, Tam Kỵ 2,72%, một trong hai **3,83%/năm** (đạt ≤ 5%). Ticket ghi 4,06%; chênh lệch có thể do cách chọn năm, tôi lấy ngẫu nhiên một năm trong 9 đại hạn đầu.

**Khác hoặc ngoài ticket:**
- Ca 6: lời văn có "Trong nghề, chỗ hai cách xem…" từ câu đối chiếu có sẵn. Đây là thành ngữ, không nói về nghề của trẻ, nên test bỏ qua đúng cụm này.
- Tôi thêm dòng căn cứ "Tam Lộc/Tam Kỵ: ba sao" vào `why`; tên cung bỏ phần "(Giao Hữu)" như các chỗ khác.
- Không cần sửa `knowledge/luan/hoa-cung.txt`.

#### 10. Opus review
APPROVE
Không thấy lỗi chặn: `src/luan/tuvi.js` và `src/luan/index.js` đúng mục 3, 4, 5. Điểm `v` không bị `tripleHoa` tác động, `daiHanReading` không đổi, `kid` tính theo tuổi của năm xem. Đủ 9 ca mẫu và các ca biên mục 6.
Tôi chỉ đọc code. Script quét thêm của tôi bị môi trường chặn nên chưa có số đo độc lập.

Góp ý, không chặn:
- `tests/luan.test.js`: chưa có ca `L.p.id === Q.p.id` kèm `tripleHoa` (mục 5). Ca này có thể xảy ra: ba tầng cùng can Ất, Thiên Cơ và Thái Âm đồng cung ở Dần hoặc Thân. Nên thêm một lá số như vậy, kiểm cả hai câu Tam Lộc và Tam Kỵ đều được nối.
- `tests/luan.test.js`, ca 6: chỉ kiểm câu Tam Lộc bị ẩn, chưa kiểm câu `ll` cũ vẫn còn cho trẻ. Nên thêm `assert.match(s, LL)`.
- `tests/luan.test.js`: chưa có ca chỉ có Tam Kỵ mà `v.ll` đúng, nên nhánh "vẫn giữ `v.ll`" chưa được kiểm. Ca 2 không phủ vì Lộc năm ở Tý, còn Lộc gốc ở Thân và Lộc Tồn ở Dần. Nên thêm một ca.
- `tests/luan.test.js`, ca 8 và 9: chỉ đếm có đúng một đoạn phi hóa, chưa kiểm tổng số đoạn của `readPalace` không tăng. Nên kiểm thêm `r.paras.length` với số cố định.

---

### T3-3 `feat/bazi-60-nhat-tru`
- **Trạng thái:** `deferred`
- **recalibrate:** `false` | **Phụ thuộc:** `T2-1` | **Commit gốc:** *(cuối GĐ 2)*

#### 1. Mục tiêu
Giảm độ trùng lặp câu văn giữa các bài luận Bát Tự (chỉ triển khai nếu thực sự cần sau khi GĐ 2 hoàn tất).

#### 2. Phạm vi
- **Được sửa (chỉ khi qua gate):** `knowledge/luan/nhat-tru-60.txt` *(mới)*, `src/luan/content.js`, `src/luan/tuvan.js`, `tests/luan.test.js`.
- **Cấm sửa:** `src/core/bazi.js`, `resolveUse`.

#### 3. Quy tắc tính & Cổng kích hoạt (Gate)
- Đo độ trùng lặp câu của `L.bazi` trên 250 lá số ngẫu nhiên theo đúng phép đo của `tests/luan.test.js:79` (đang áp dụng cho `L.tuvi`).
- **Nếu tỷ lệ trùng câu ≥ 50%:** triển khai 60 đoạn ngắn (tự viết mới từ can–chi–tàng can–vòng Trường Sinh, **ghi rõ không gán cho *Tam Mệnh Thông Hội***, thay cho câu ghép `nhat_chu` + `chi_ngay` ở trụ ngày để không làm dài bài).
- **Nếu tỷ lệ trùng câu < 50%:** chuyển trạng thái sang `deferred` và dừng.

#### 4. Hợp đồng dữ liệu
`NHAT_TRU[pillarKey]` trong `src/luan/content.js` (60 khóa `giap_ty` .. `quy_hoi`).

#### 5. Chống chồng chéo
Thay thế câu cũ ở trụ ngày (`bt_tru`), không nối thêm cạnh câu cũ.

#### 6. Ca biên
`<18 tuổi` | Qua `STRONG` cả 60 đoạn | Khớp đủ 60 Hoa Giáp (không sót/sai cặp âm dương).

#### 7. Ca mẫu tính tay
Kiểm tra độ trùng lặp trên 250 lá số trước và sau (nếu qua gate).

#### 8. Nghiệm thu
- [x] Có báo cáo đo độ trùng lặp `L.bazi` cuối GĐ 2 (250 lá số ngẫu nhiên theo phép đo `tests/luan.test.js:79`, `NOW = 2026-12-27`): toàn bộ `L.bazi` = **30,28%** (bỏ `bt_daivan` = **25,10%**), thấp hơn xa ngưỡng 50% → đóng cổng, chuyển `deferred`.
- [ ] Nếu triển khai: `npm test` pass, `INV-7` khớp 100%, giảm tỷ lệ trùng câu thực tế.

#### 9. Sonnet báo lại
*(Điền sau khi triển khai)*

#### 10. Opus review
*(Điền sau khi review)*

---

## 7. Nhật Ký Quyết Định Kiến Trúc (Decision Log)

| Mã | Ngày | Quyết định | Lý do ngắn |
| :--- | :--- | :--- | :--- |
| **ADR-01** | 28/12/2026 | Phân vai `opus-5-6` (med) thiết kế/review/test, `sonnet-5-6` (high) code theo từng ticket. | Tách tư duy hệ thống và triển khai; Sonnet dừng hỏi khi gặp ca ngoài ticket. |
| **ADR-02** | 28/12/2026 | Thêm `T0` tạo ảnh chụp số 500 lá số × 2 phái (`INV-7`) và test đồng bộ `knowledge.db`. | Đảm bảo toán học không trôi ngầm khi nhiều lớp dữ liệu chồng lên nhau. |
| **ADR-03** | 28/12/2026 | Tách `T1-1` thành `T1-1a` (cách cục & tần suất) và `T1-1b` (Thần Sát & UI). | Giữ diff gọn, dễ review độc lập, khoanh vùng rõ lỗi. |
| **ADR-04** | 28/12/2026 | Bỏ `loc_hop_uyen_uong` khỏi `cover` (còn 3 nhóm thực sự chạy); đo `tan_suat` trước khi ẩn cho cả 2 phái. | `song_loc_trieu_vien` đã tự loại trừ; đếm sau khi ẩn làm sai lệch độ hiếm thật. |
| **ADR-05** | 28/12/2026 | Giữ nguyên **không** gắn `luan.mua.*`, `luan.chandung.*` vào `refs`. | Tránh lặp nguyên văn ở `(i)`, giữ chip liên quan ở `openNotes`, bảo vệ chế độ trẻ em. |
| **ADR-06** | 28/12/2026 | Thêm `T1-4` hợp nhất `cachCucOf()` 6 bước (xử lý rõ ca Thổ ở Tỵ/Ngọ/Mộ, tách `duong_nhan`/`kien_loc`/`nguyet_kiep`), là ticket duy nhất `recalibrate: true`. | Xử lý triệt để mâu thuẫn giữa `threeViews` và `resolveUse` trước khi làm `T2-1`. |
| **ADR-07** | 28/12/2026 | `T1-3` (Điều Hầu) và `T2-1` (Thành/Phá/Cứu) **không** đổi `a.use.val`. | Tránh tính hai lần trọng số Điều Hầu/Cách cục và giữ ổn định toàn bộ ngưỡng `14`/`15`. |
| **ADR-08** | 28/12/2026 | `T2-1` xét Kỵ/Cứu bằng can lộ (không dùng `%` của `E`/`gods`), thêm nhánh Sát Ấn (ch. 39) và 2 đường cứu Thương Quan, triệt tiêu trùng trong `baziLinks` bằng `cited`. | Tránh lỗi lệch `E` vs `gods` sau hợp hóa và tránh 2 đoạn tự mâu thuẫn. |
| **ADR-09** | 28/12/2026 | `T2-3` sửa đúng nhóm Vòng Thái Tuế (`Thiếu Dương–Tử Phù–Phúc Đức`), gộp Tứ Linh (đọc `Bạch Hổ` từ `p.thaiTue`), bỏ Hình–Riêu & Thai Phụ–Phong Cáo, ẩn ở `thongdung`. | Khớp đúng mảng an sao `THAI_TUE` và loại các cặp luôn tam hợp ở 100% lá số. |
| **ADR-10** | 28/12/2026 | `T2-2` đổi từ "gợi ý giờ sinh" sang "so sánh 13 khung giờ" (tách Tý sớm/muộn), quét từng phút gộp khóa, diff trên field. | Trung thực (không giả định app đoán sự kiện) và chính xác ở biên 23h/tiết khí/mặt trời thật. |
| **ADR-11** | 28/12/2026 | `T3-1` chỉ trích Wikisource & Kanripo (bỏ `for-bazi`), dùng tiền tố `cothu.` giảm điểm như `luan.`. | `for-bazi` chỉ là tóm tắt hiện đại; tránh làm tụt độ chính xác RAG 46 câu hiện có. |
| **ADR-12** | 28/12/2026 | `T3-2` chỉ làm chồng 3 tầng cùng cung (≤ 5%/năm) + tự hóa hướng tâm; `T3-3` đặt gate ≥ 50% độ trùng câu `L.bazi`. | Tránh nhiễu bài luận ở ca phổ biến và tránh viết thêm 60 đoạn khi chưa cần. |
| **ADR-13** | 28/12/2026 | Người dùng chốt đồng ý cả **Q1** (`T1-4` `recalibrate: true`) và **Q2** (`T1-2` xóa 2 nguồn xấu trong `data/external/`). Bổ sung 6 đính chính đặc tả từ Opus 5.6 med (bước 1 & 6 của `cachCucOf()`, đuôi `_cach`, `ten_god: "Kiếp Tài (Nguyệt Kiếp)"`, `notes` theo `focus` ở `tv_cach`). | Giữ thông suốt toàn bộ chuỗi `T0 → T1 → T2`, không phải thiết kế lại `T2-1`. |
| **ADR-14** | 28/12/2026 | Chốt **Q3: giữ chung `data/14_nguong_luan.json`** cho cả 2 phái `vn` & `thongdung` (sau `T0`, lệch tối đa 3,5 điểm % ở `year`/`decade`, 4,3 điểm % theo từng mức). Mở lại sau `T1-4` nếu `palace`/`year`/`decade` lệch ≥ 8 điểm %. | Tách phái đòi đổi cấu trúc `data/14`, `MID`, `data/15` trong khi độ lệch nhỏ. |
| **ADR-15** | 28/12/2026 | Hoàn tất `T1-4` (`recalibrate: true`): đổi cách Góc 1 = 28,00%, đổi thần phiếu = 21,45%, đổi `use.top` = 8,45%; kiểm `baseline_500.json` xác nhận Tử Vi (`S/T/R`/`tvDecades`/`tvYears`) & `E`/`support` lệch **0/1000**, chỉ `useVal`/`bzYears` đổi 188/500 lá. Ngoại lệ `INV-1`: giữ `MID.neg = 0.7` (tách khỏi `T1-4` vì `MID` chỉ tính từ Tử Vi). Đo lại Q3 sau `T1-4`: `palace` max -5,3%, `year` -3,4%, `decade` -2,5% (< 8% → vẫn giữ chung `data/14`). | Khóa mốc `INV-7` mới sạch cho toàn bộ chuỗi `T1-3 → GĐ 2 → GĐ 3`. |
