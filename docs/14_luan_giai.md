# 14. Bộ luận giải

Bộ luận đọc lá số như một người trong nghề: nối dữ kiện, nêu ý kiến, nói rõ căn cứ. Nó không quyết thay người xem. Phần lớn thuộc Phương Đông, riêng Xem theo ngày có thêm bài cho Phương Tây. Bát Tự và Tử Vi được đặt cạnh nhau, còn Phương Tây vẫn đứng riêng.

## 1. Mạch suy luận

```mermaid
flowchart TD
    A["Lá số đã tính"] --> B["Bát Tự: sức của từng hành"]
    A --> C["Tử Vi: sức của từng cung"]
    B --> D["Hướng Dụng Thần<br/>ba góc nhìn bỏ phiếu"]
    D --> E["Đại vận, năm: can chi giúp hay làm nặng"]
    C --> F["Đại hạn, năm: cung nào, Tứ Hóa rơi đâu"]
    E --> G["Đặt hai môn cạnh nhau<br/>cùng hướng, lệch hướng, cùng chạm một chuyện"]
    F --> G
    G --> H["Mức nghiêng + lời luận + căn cứ + mã chú giải"]
```

## 2. Bát Tự

1. **Sức của năm hành.** Mỗi vị trí có trọng số, tháng sinh nặng nhất. Can cầm lệnh (Nhân Nguyên Tư Lệnh) được cộng 20%. Hai can liền kề hợp nhau thì hóa nếu đủ điều kiện, không đủ thì còn 60% lực.
2. **Hướng Dụng Thần.** Phù ức, Điều hầu, Cách cục cùng bỏ phiếu. Tháng quá lạnh hay quá nóng thì Điều hầu nặng hơn. Lời luận nói rõ ba góc có trùng nhau không.
   - **Cách cục** chỉ xác định tại `cachCucOf()` (`src/core/bazi.js`), Góc 1 và phiếu bầu cùng đọc. "Lộ" là can năm, tháng, giờ. Thứ tự, dừng ở bước đầu khớp: (1) Mậu sinh Tỵ, Ngọ hoặc Kỷ sinh Ngọ có Đinh, Bính lộ hoặc đủ Dần–Ngọ–Tuất thì lấy Ấn cách (Mậu–Ngọ theo Tử Bình Chân Thuyên chương 43, hai ca kia là quy ước của app); (2) tháng Thìn, Tuất, Sửu, Mùi có bản khí Tỷ Kiếp mà can tàng khác lộ thì lấy can đó (chương 16); (3) Dương Nhận; (4) Kiến Lộc; (5) Nguyệt Kiếp; (6) bản khí lộ, rồi can tàng lộ nặng nhất không phải Tỷ Kiếp, rồi bản khí. Tam hợp đủ bộ làm đổi hành của chi tháng chỉ gắn cờ `bien`. Phiếu Cách cục nặng 0,8 khi can làm cách lộ, 0,6 khi không; Nguyệt Kiếp dùng bộ trọng số của Tỷ Kiên (chương 45).
   - **Trạng thái can Điều Hầu** (`a.dieuHau`, `src/luan/batu.js`), không đổi phiếu bầu. Mỗi can Cùng Thông Bảo Giám nêu được xếp một trong năm bậc: `lo_sach`, `lo_vuong`, `tang_ban`, `tang_phu`, `vang`. "Lộ" không tính trụ ngày. Lộ mà hợp can khác hoặc bị can liền kề khắc (không tính Nhật Chủ) là vướng; chỉ cần một trụ sạch thì vẫn là `lo_sach`. Hợp với Nhật Chủ đọc là "gắn với bạn". Mục "Sức của bạn và cách bồi" nói một câu về hai can đầu; trẻ em và cách đặc biệt không hiện.
3. **Ca hiếm.** Có nét Tòng hoặc Chuyên vượng thì luận theo hướng đó, kèm lời nhắc đây là chỗ dễ tranh luận.
4. **Vận và năm.** Can 40%, chi 60%, cộng tác động của xung, hợp, hình, phục ngâm, tam hợp với từng trụ. Chi đang có hợp thì xung nhẹ còn một nửa.
5. **Tổ hợp Thập Thần.** Chín tổ hợp, ví dụ Sát Ấn tương sinh, Thương Quan gặp Quan.
   - **Thành, Phá, Cứu Ứng** của cách cục (`evaluateStructure()`, `src/luan/batu.js`; Tử Bình Chân Thuyên chương 9 và 39), đứng đầu `links.bazi`. Chỉ xét can lộ năm, tháng, giờ. Mỗi Cứu chỉ giải đúng một Phá, can cứu đang bị hợp thì không tính. Bốn trạng thái: `tron`, `tron_nho_cuu`, `chua_tron`, `chua_dinh` (cả cách đặc biệt và biến cách). Dày, mỏng theo mốc 24 và 11; Thất Sát chia nhánh Ấn, nhánh Thực ở mốc 48 (app đặt). Tổ hợp bị ẩn khi cả hai thành viên đã được nhắc trong kết luận (`cited`). `baziLinks(a, kid)` ẩn kết luận này khi `kid` là true.

6. **Một nguồn số duy nhất.** Bảng Phân bố năm hành, góc Phù ức và lời luận cùng dùng `elementPower` trong `src/core/bazi.js`. Mốc vượng, nhược là 38 và 48.

## 3. Tử Vi

1. **Sức của một cung:** 50% bản cung, 25% cung đối, 10% mỗi cung tam hợp, 5% hai cung giáp. Cung không có chính tinh thì mượn 70% cung đối.
   Cung mượn chính tinh thì không tính chính tinh của cung đối thêm lần nữa.
2. **Tuần, Triệt:** phần thuận còn 60%, phần khó còn 50%.
   **Cung Phụ Mẫu** xét thêm Thái Dương (cha) và Thái Âm (mẹ), theo Tử Vi Đẩu Số Toàn Thư. Phần đoán tuổi thọ cha mẹ trong sách không được dùng.
   **Cung khỏe hơn cả** xếp theo một nửa sức của chính cung, một nửa sức từ tam phương tứ chính, và chỉ chọn cung có chính tinh. Cung có chính tinh sáng nhất mà không nằm trong nhóm này thì app nêu riêng, kèm lý do.
3. **Mười hai cung:** sao ở cung đó, độ sáng, bộ sao, Tứ Hóa, sao đi cùng, cung đối, can cung hóa sang đâu.
4. **Mạch nối:** Mệnh và Thân, thế Mệnh Tài Quan, dòng từ Lộc tới Kỵ, điều hay để tâm, nơi sát tinh tụ.
5. **Năm:** lưu niên đại hạn, tiểu hạn, cung có chi của năm, Tứ Hóa của năm, Lộc hoặc Kỵ trùng với lúc sinh.
   **Chồng 3 tầng:** khi Hóa Lộc (Tam Lộc) hoặc Hóa Kỵ (Tam Kỵ) của Bản mệnh, Đại hạn và Lưu niên cùng vào một cung thì nêu riêng, thay cho câu gặp Lộc hoặc câu trùng, đối Kỵ tương ứng. Khoảng 4% số năm. Không nhận pha trộn Lộc và Kỵ. Không cộng điểm; thiếu giới tính thì không xét; người dưới 18 tuổi không hiện câu này.
   **Tự hóa hướng tâm:** can một cung đưa Hóa Lộc hoặc Hóa Kỵ sang đúng cung đối thì câu phi hóa của cung đó nói rõ. Tự hóa tại bản cung đã có trong câu ấy.
6. **Riêng phái Việt, chỉ ở cung Mệnh:** một đoạn về nhóm vòng Thái Tuế (bốn nhóm, mỗi nhóm khoảng 25%), thêm một câu khi tam hợp Mệnh đủ Tứ Linh (khoảng 12,5%), và tối đa hai bộ trung tinh đồng cung hoặc giáp Mệnh, theo thứ tự: Quan Phúc, Thai Tọa, Quang Quý, Long Phượng, Khốc Hư. Đã có Tứ Linh thì không nhắc lại Long Phượng. Phái thông dụng và người dưới 18 tuổi không hiện phần này; không cộng điểm cho cung.

## 4. Mức nghiêng

Năm mức: **Khá thuận, Thuận nhẹ, Pha trộn, Nên giữ nhịp, Nên thận trọng**.

- Ngưỡng lấy từ 4.000 lá số ngẫu nhiên, lưu ở `data/14_nguong_luan.json`.
- Mức của vận và năm so một phần với mặt bằng chung, một phần với chính người đó. Nhờ vậy không ai bị xếp mọi năm vào nhóm khó.
- Mức chung của Bát Tự và Tử Vi không vượt ra ngoài mức của từng môn.
- Mức nghiêng chỉ nói sức nặng của các dấu hiệu theo sách. Nó không phải xác suất.

**Phần do app tự đặt:** trọng số từng trụ, cách cộng điểm cho phụ tinh, lực của xung hợp, tỷ lệ bỏ phiếu ba góc nhìn. Sách xưa không cho con số. Người trong nghề nên xem lại các số này trong `src/luan/batu.js` và `src/luan/tuvi.js`.

### Giải nghĩa một ngày

Mục Xem theo ngày có hai bài riêng, Đông và Tây không gộp. Code nằm ở `src/luan/ngay.js`, lời ở `knowledge/luan/ngay.txt`.

| Bên | Dựa vào |
|---|---|
| Bát Tự | Thập Thần của can ngày, chặng Trường Sinh, hợp và xung với từng trụ |
| Tử Vi | Cung lưu nhật, cung của tháng, Hóa Lộc và Hóa Kỵ của năm khi đứng cùng hoặc đối cung |
| Lịch chung | Trực, thần của ngày, giờ Hoàng Đạo. Phần này giống nhau cho mọi người |
| Chiêm tinh | Mặt Trăng của ngày, pha trăng, góc chiếu tới lá số gốc |
| Thần số học | Số của ngày, đặt trong tháng và năm |

- **Mức nghiêng của ngày ở Bát Tự** so với 60 ngày can chi trên chính lá số đó, không so với người khác. Cách chia mức là do app tự đặt.
- **Mức nghiêng của ngày ở Tử Vi** là sức của cung lưu nhật.
- Ngày trước khi sinh thì chỉ có dữ kiện, không có lời giải.
- Việc chữa bệnh trong sách chọn ngày không được đưa vào lời gợi ý. Lời văn nhắc theo bác sĩ.

## 5. Lời tư vấn

Phần này do app tự suy luận từ các phép tính ở trên, không trích sách. Code ở `src/luan/tuvan.js`, `tay.js`, `duyen.js`.

| Bước | App làm gì |
|---|---|
| Xếp dạng | Mỗi cung Tử Vi vào một trong bốn dạng: thuận, vừa được vừa hao, lặng, cần tự gỡ. Dựa vào phần nâng và phần làm nặng, so với mốc giữa của lá số ngẫu nhiên |
| Tìm nguồn | Sức đến từ bản cung hay từ các cung chiếu, có sát tinh hay trợ tinh đi cùng, có Tuần, Triệt không |
| Đọc theo cặp | Sáu cặp cung đối nhau, mỗi cặp bốn trường hợp |
| Nối | Chỗ khỏe trong tam phương tứ chính đỡ được gì cho chỗ yếu |
| Dòng chảy Bát Tự | Ấn, Tỷ Kiếp, Thực Thương, Tài, Quan Sát nuôi nhau thành vòng. App tìm chỗ nghẽn, chỗ hụt, chỗ thông |
| Lĩnh vực | Sức bên trong (Bát Tự) gặp hoàn cảnh (Tử Vi), mỗi lĩnh vực chín kịch bản và ba bộ việc nên thử |
| Đối chiếu nhiều cung | Mỗi lĩnh vực xét 3 đến 4 cung liên quan, nêu phía nâng đỡ, phía cần để ý và độ chắc. Cách đếm do app tự đặt |
| Cách cục | 49 tổ hợp sao, luật ở `src/core/tuvi.js`, danh sách ở `data/16`. Độ hiếm đo bằng `node tools/hieu-chinh-cach-cuc.js`, riêng cho hai phái, trên kết quả khớp thô (`matchRawPatterns`) trước khi ẩn cách trùng ý (`COVER`) |
| Vận và năm | Lời đổi theo tuổi và theo việc vận đi lên hay chùng xuống so với vận trước. Mỗi năm có các tháng nhẹ và các tháng nên chậm |

- Trong một bài, câu dùng chung không lặp lại. Hai người khác nhau trùng khoảng 40% số câu trong phần mười hai cung.
- Người dưới 18 tuổi không nhận lời tư vấn về nghề, tiền, đôi lứa. Người từ 65 tuổi không nhận lời về đường nghề.
- Bộ mẫu theo từng dạng lá số nằm ở [docs/15](15_bo_luan_mau.md), tạo bằng `node tools/bo-luan-mau.js`.

### Xem duyên hai người

Đông và Tây là hai bài riêng. App không nói nên hay không nên, và không cho phần trăm.

- **Đông:** Nhật Chủ, chi ngày, tuổi, hành mỗi người cần, cung Mệnh, cung Phu Thê, Hóa Lộc và Hóa Kỵ của người này rơi vào cung nào của người kia, các năm cả hai cùng thuận hoặc cùng nên chậm.
- **Tây:** góc chiếu giữa hai bản đồ sao, nguyên tố Mặt Trời, số chủ đạo.
- **Mức của từng mặt** so với 2.500 cặp ngẫu nhiên, lưu ở `data/15_nguong_duyen.json`. Cách cho điểm từng dấu hiệu là do app tự đặt.
- Có người dưới 18 tuổi thì app chỉ xem theo hướng bạn bè, gia đình.
- Thông tin người thứ hai không được lưu vào máy.

### So sánh giờ sinh

`src/luan/so-sanh-gio.js`, route `POST /api/compare-hours`, mục "So giờ sinh". Dành cho người chỉ nhớ khoảng giờ sinh: đặt 1 đến 4 khung cạnh nhau, không đoán hay chọn giờ thay người dùng.

- 13 khung (`HOUR_SLOTS`): Tý sớm (00:00–00:59) và Tý muộn (23:00–23:59) tách riêng vì khác trụ ngày.
- Mỗi khung được quét từng phút theo khóa (bốn trụ, can cầm lệnh, ngày âm, chi giờ Tử Vi) để bắt ranh tiết khí và giờ mặt trời thật. Hai đoạn liền nhau hiển thị y hệt thì gộp lại.
- `same` và `diffKeys` so trên field có cấu trúc, không so văn bản. Mốc khởi đại vận là một khoảng vì trôi theo từng phút sinh.
- Thiếu giới tính thì không có chiều và mốc đại vận. Dưới 18 tuổi thì ẩn cách cục.

## 6. Quy tắc lời văn

- Dùng "thường", "dễ", "có thể", "gợi". Danh sách từ bị cấm nằm ở `STRONG` trong `src/luan/content.js`.
- Mỗi lần chạy `npm test`, mọi câu luận của 600 người giả lập được quét qua danh sách đó.
- Không đoán bệnh, tai nạn, cái chết, ly hôn. Cung Tật Ách chỉ nói về giữ sức.
- Người dưới 18 tuổi có lời riêng: việc học, bạn bè, gia đình. Không nói chuyện vay vốn hay hôn nhân.

## 7. Sửa nội dung

| File trong `knowledge/luan/` | Nội dung |
|---|---|
| `sao-cung.txt` | 14 chính tinh × 12 cung, nét khi sáng và tối, khi gặp vận, nên gì, tránh gì |
| `bo-sao.txt`, `hoa-cung.txt`, `phu-tinh.txt` | 24 cặp sao, Tứ Hóa × 12 cung, 21 phụ tinh |
| `cung-van.txt` | Ý nghĩa khi vận đi vào từng cung, có lời cho trẻ em |
| `bat-tu.txt` | Nhật Chủ, mùa sinh, năm hành, Thập Thần, tổ hợp, quan hệ can chi |
| `cau-noi.txt` | Câu nối Bát Tự với Tử Vi, gợi ý theo lĩnh vực |
| `bo-phu-tinh.txt` | Bốn nhóm vòng Thái Tuế, câu Tứ Linh, năm bộ trung tinh (phái Việt) |
| `ngay.txt` | Lời cho từng ngày, cả Đông và Tây |
| `tu-van-cung.txt`, `tu-van-chung.txt` | Lời tư vấn cho 12 cung, câu suy luận chung, sáu cặp cung đối |
| `tu-van-linh-vuc.txt`, `tu-van-bat-tu.txt` | Kịch bản theo lĩnh vực, từng trụ, dòng chảy năm nhóm, vận theo tuổi |
| `cach-cuc.txt` | 49 cách cục: nghĩa đời thường, mặt cần để ý |
| `nhat-chu-mua.txt` | Mười can theo bốn mùa, thơ Trích Thiên Tủy và dịch ý |
| `sao-menh.txt`, `van-cung.txt` | Chân dung 14 sao ở Mệnh, đại hạn qua 12 cung theo ba mức |
| `luc-hao.txt`, `ky-mon.txt`, `nhi-thap-bat-tu.txt` | Lời cho quẻ theo chuyện hỏi, bàn Kỳ Môn, sao của ngày. Cách tính ở [docs/17](17_nhi_thap_bat_tu_luc_hao_ky_mon.md) |
| `tu-van-tay.txt`, `duyen.txt` | Chiêm tinh, Thần số học, xem duyên hai người |

Sửa lời xong thì khởi động lại app. Muốn chatbot tìm được lời mới, chạy thêm `npm run build:kb`. Đổi trọng số thì chạy `node tools/hieu-chinh-luan.js` trước khi chạy `npm test`.

## 8. Độ sáng sao trong file dữ liệu mới

Bảng độ sáng 14 chính tinh trong `data/08_bazi_tuvi_deep_classical_tables.json` khác cả bảng phái Việt và bảng của `iztro` mà app đang có. So 168 ô: trùng hệt phái Việt 76 ô, trùng `iztro` 131 ô, và cùng phía sáng hay tối với phái Việt ở 148 ô. Bộ luận dùng **hệ số** của file mới, còn **bảng độ sáng** vẫn theo phái đang chọn trong app để khớp với bàn lá số.
