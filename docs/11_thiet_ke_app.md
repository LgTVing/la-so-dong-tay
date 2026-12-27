# 11. Thiết kế app

Bản này thay cho bản đầu. Hai thay đổi lớn: Đông và Tây tách thành hai trường phái, và app không chấm điểm.

## 1. Nguyên tắc

1. **App nêu ý kiến như người trong nghề, người xem quyết định.** Có nói chỗ thuận, chỗ nên để ý và vì sao. Không quyết thay, không dùng từ khẳng định mạnh. Xem [bộ luận giải](14_luan_giai.md).
2. **Hai trường phái đứng riêng.** Không cộng, không so sánh, không quy đổi năm hành sang bốn nguyên tố.
3. **Dữ kiện nào cũng có ba phần:** giá trị, cách tính, chú giải.
4. **Ca đặc biệt chỉ hiện khi có khác biệt thật.** App tính cả hai cách, giống nhau thì im lặng.
5. **Máy tính, AI chỉ giải thích.** AI không tự tính Can Chi hay vị trí sao.

## 2. Luồng xử lý

```mermaid
flowchart TD
    I["Ngày sinh + giờ, nơi, giới tính, tên (tùy chọn)"] --> T["Tầng thời gian"]
    T --> E["Phương Đông<br/>Bát Tự, Tử Vi, Trạch Nhật, Kinh Dịch"]
    T --> W["Phương Tây<br/>Chiêm tinh, Thần số học"]
    T --> C["Dò ca đặc biệt<br/>tính cả hai cách, so kết quả"]
    E --> D["Dữ kiện: giá trị + cách tính + mã chú giải"]
    W --> D
    E --> L["Bộ luận giải<br/>nối Bát Tự với Tử Vi"]
    L --> U
    L --> B
    D --> U["Giao diện hai khu riêng"]
    C --> U
    D --> R["Graph RAG"]
    K["Kho chú giải"] --> R
    R --> B["Chatbot, trả lời hai phần riêng"]
    B --> U
```

## 3. Cấu trúc thư mục

```text
data/          00–07 giữ nguyên · 08 ca đặc biệt · 09 độ sáng sao · 10 sáu mươi tư quẻ
               11 Truyện Kiều · 12 lời quẻ, lời hào · 13 Tarot · 14 ngưỡng luận
               08_bazi_tuvi_deep và 09_luc_hao_ky_mon do bạn thêm, bộ luận dùng file 08
knowledge/     chú giải tiếng Việt, sửa bằng trình soạn thảo bất kỳ
knowledge/luan/ kho lời luận: sao ở từng cung, Thập Thần theo năm, câu nối hai môn
src/core/      bộ tính toán, không phụ thuộc giao diện
src/luan/      bộ luận giải
src/rag/       đồ thị, nhúng văn bản, truy hồi
src/chat/      hiểu mốc thời gian, gom ngữ cảnh, gọi AI
src/server.js  máy chủ nội bộ, chỉ nghe ở 127.0.0.1
web/           giao diện
tests/         kiểm thử và đo truy hồi
db/            knowledge.db, tạo bằng npm run build:kb
```

## 4. Ca đặc biệt

| Loại | Ca | Cách hiện |
|---|---|---|
| **Dữ kiện đầu vào làm đổi lá số** | Múi giờ lịch sử, giờ mặt trời khác canh, giờ Tý muộn, ngày giao tiết, âm lịch Việt khác Trung | Khung vàng ở đầu trang, có cả hai kết quả |
| **Các phái quy ước khác nhau** | Tháng nhuận, Tứ Hóa, Khôi Việt, Điều Hầu, số đường đời | Gộp trong một dòng thu gọn |

Thêm ca mới: viết điều kiện trong `src/core/special-cases.js`. Hàm chỉ trả về ca khi hai kết quả khác nhau.

## 5. Màn hình

- **Khung chung:** danh mục bên trái chia hai nhóm Đông và Tây, nội dung ở giữa, khung Chú giải và Hỏi đáp mở ra bên phải khi cần. Mỗi mục có địa chỉ riêng nên nút Quay lại của trình duyệt dùng được.
- **Nhập ngày sinh:** chỉ ngày là bắt buộc. Vòng trời bên cạnh xoay theo ngày bạn nhập, cho thấy cùng một vòng hoàng đạo mà Đông chia 24 tiết khí, Tây chia 12 cung.
- **Phương Đông:** Luận giải, Bát Tự, Tử Vi, Xem theo ngày, Chọn ngày, Xem duyên, Bói Kiều, Gieo quẻ. Lời luận hiện ngay dưới từng bảng dữ kiện, nút ⓘ chỉ để xem căn cứ.
- **Phương Tây:** Chiêm tinh, Thần số học, Xem theo ngày, Xem duyên, Tarot.
- **Không cần ngày sinh:** Bói Kiều, Gieo quẻ và Tarot mở thẳng từ trang đầu.
- **Điện thoại:** danh mục thành ngăn kéo, khung bên thành tấm trượt từ dưới lên.

### Hướng thiết kế: thư phòng phong thủy

| Phần | Chọn |
|---|---|
| Màu | Đông dùng xanh phỉ thúy `#0c6a49`, Tây dùng xanh chàm `#34508f`. Đỏ son `#b5321f` chỉ đánh dấu "Nay", hào động và biểu tượng app |
| Chữ | Be Vietnam Pro cho giao diện, Literata cho tiêu đề và thơ. Phông lưu trong `web/fonts`, không gọi ra ngoài |
| Mức nghiêng | Năm hạt ngọc kèm chữ, không dựa riêng vào màu |

Mỗi mục có **một hình chủ đạo** nói đúng nội dung của mục đó. Biểu tượng trong danh mục là bản thu nhỏ của hình ấy.

| Mục | Hình chủ đạo | Vật nhỏ đứng cạnh |
|---|---|---|
| Luận giải | Cuộn giấy đặt bốn trụ cạnh bàn mười hai cung, bút lông viết lời luận | Cá chép |
| Bát Tự | Bốn thẻ năm, tháng, ngày, giờ, ghi can chi của người xem, màu theo năm hành | Hồ lô |
| Tử Vi | Bàn mười hai cung, đánh dấu cung Mệnh, tam hợp và cung đối của người xem | La bàn |
| Xem theo ngày | Lịch bloc ở ngày đang chọn, đổi ngày thì lật tới hoặc lật lui | Nhật quỹ, bóng kim chỉ canh giờ lúc đang xem |
| Chọn ngày | Lịch bloc theo ô Từ ngày | Kiếm gỗ đào |
| Xem duyên | Hai vòng ngọc lồng nhau buộc chỉ đỏ. Bên Tây là hai hành tinh xoay quanh nhau | Cá chép |
| Bói Kiều | Thúy Kiều ngồi bên hồ sen dưới trăng | Hoa sen |
| Gieo quẻ | Thái Cực sinh Lưỡng Nghi, Tứ Tượng, Bát Quái | Tiền cổ xâu chỉ đỏ |
| Chiêm tinh, Thần số học, Xem theo ngày, Tarot | Quả cầu thiên văn, tetractys, đồng hồ trăng theo đúng pha của ngày đang chọn, ba lá bài | Không có. Phương Tây không dùng vật phong thủy |

- **Chưa nhập ngày sinh:** thẻ Bát Tự và bàn Tử Vi vẽ dạng chung, không gán can chi hay cung Mệnh. Thiếu giờ sinh thì thẻ Giờ ghi dấu hỏi.
- **Bát Quái:** xếp theo Tiên Thiên, vì đây là thứ tự sinh ra từ phép thêm từng hào. La bàn xếp theo Hậu Thiên. Vòng tám quẻ cũng là họa tiết chìm ở đầu các mục Phương Đông khác.
- **Trang đầu:** hồ nước có cá chép, sen (lá tròn liền) và súng (lá có khía). Chum ngọc ở giữa có miệng là vòng phỉ thúy, đáy có hình Thái Cực. Kiếm gỗ đào khắc Bắc Đẩu gác trên danh sách xem ngay.
- **Sư tử đá:** đứng hai bên nút Lập lá số và ở màn hình còn thiếu ngày hoặc giờ sinh. Nhìn từ ngoài vào, con cái giữ con ở bên trái, con đực giữ cầu ở bên phải.

Tất cả vẽ bằng SVG trong `web/decor.js`, không dùng ảnh ngoài. Trình đọc màn hình bỏ qua các hình này.

**Chuyển động**

- Mặt nước, trời sao và đàn cá nằm trong `web/pond.js`. Nước và sao vẽ bằng WebGL, máy không có WebGL thì còn nền màu. Cá né chum và tấm biểu mẫu, chạm vào mặt nước thì cá bơi lại.
- Mọi hình dùng chung một vòng vẽ `frame()` trong `web/ui.js`, tối đa 30 hình mỗi giây, tự nghỉ khi hình khuất hoặc nằm ngoài khung nhìn.
- Trong danh mục, biểu tượng của mục đang mở và đang trỏ thì cử động liên tục, các biểu tượng khác lần lượt cử động.
- Nút **Tắt chuyển động** ở trang đầu và cuối danh mục dừng tất cả, kể cả hoạt cảnh mở sách và tung xu. Chưa bấm thì app theo cài đặt giảm chuyển động của máy.
- Phần nền sau bài đọc dài để yên cho dễ đọc.

Mọi màu, cỡ chữ và bo góc nằm ở đầu `web/style.css`. Hướng dẫn tham khảo: [unslop](https://github.com/heydamir/unslop) của Damir Sokolovsky (CC BY 4.0), [frontend-design](https://github.com/anthropics/skills) của Anthropic, [oil-ui](https://github.com/oil-oil/oil-ui) và [ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (MIT).

## 6. Gieo và rút

- Kết quả ngẫu nhiên sinh trên máy người dùng bằng bộ sinh số mật mã của trình duyệt.
- Cùng một câu hỏi, trong ngày gặp lại đúng kết quả cũ. Kết quả chỉ lưu trên máy.
- Mỗi kết quả là một `spec` ngắn (ví dụ cặp câu số 51, hoặc sáu lần tung). Máy chủ dựng lại từ `spec`, nên chatbot luôn nói về đúng kết quả đó.
- Không có câu trả lời có hoặc không, không chấm điểm.

## 7. Việc nên làm tiếp

1. Nhờ người trong nghề đọc `knowledge/`, nhất là `knowledge/luan/`.
2. Luận giải cho Phương Tây, tách riêng như hiện nay.
3. Công cụ tìm giờ sinh cho người không nhớ giờ.
4. Đưa lên web công khai. Khi đó cần thêm giới hạn lượt hỏi và chính sách dữ liệu. App Store hạn chế app bói toán mới (mục 4.3(b)), nên làm web trước.
