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
3. **Ca hiếm.** Có nét Tòng hoặc Chuyên vượng thì luận theo hướng đó, kèm lời nhắc đây là chỗ dễ tranh luận.
4. **Vận và năm.** Can 40%, chi 60%, cộng tác động của xung, hợp, hình, phục ngâm, tam hợp với từng trụ. Chi đang có hợp thì xung nhẹ còn một nửa.
5. **Tổ hợp Thập Thần.** Chín tổ hợp, ví dụ Sát Ấn tương sinh, Thương Quan gặp Quan.

## 3. Tử Vi

1. **Sức của một cung:** 50% bản cung, 25% cung đối, 10% mỗi cung tam hợp, 5% hai cung giáp. Cung không có chính tinh thì mượn 70% cung đối.
2. **Tuần, Triệt:** phần thuận còn 60%, phần khó còn 50%.
3. **Mười hai cung:** sao ở cung đó, độ sáng, bộ sao, Tứ Hóa, sao đi cùng, cung đối, can cung hóa sang đâu.
4. **Mạch nối:** Mệnh và Thân, thế Mệnh Tài Quan, dòng từ Lộc tới Kỵ, điều hay để tâm, nơi sát tinh tụ.
5. **Năm:** lưu niên đại hạn, tiểu hạn, cung có chi của năm, Tứ Hóa của năm, Lộc hoặc Kỵ trùng với lúc sinh.

## 4. Mức nghiêng

Năm mức: **Khá thuận, Thuận nhẹ, Pha trộn, Nên giữ nhịp, Nên thận trọng**.

- Ngưỡng lấy từ 4.000 lá số ngẫu nhiên, lưu ở `data/14_nguong_luan.json`.
- Mức của vận và năm so một phần với mặt bằng chung, một phần với chính người đó. Nhờ vậy không ai bị xếp mọi năm vào nhóm khó.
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

## 5. Quy tắc lời văn

- Dùng "thường", "dễ", "có thể", "gợi". Danh sách từ bị cấm nằm ở `STRONG` trong `src/luan/content.js`.
- Mỗi lần chạy `npm test`, mọi câu luận của 600 người giả lập được quét qua danh sách đó.
- Không đoán bệnh, tai nạn, cái chết, ly hôn. Cung Tật Ách chỉ nói về giữ sức.
- Người dưới 18 tuổi có lời riêng: việc học, bạn bè, gia đình. Không nói chuyện vay vốn hay hôn nhân.

## 6. Sửa nội dung

| File trong `knowledge/luan/` | Nội dung |
|---|---|
| `sao-cung.txt` | 14 chính tinh × 12 cung, nét khi sáng và tối, khi gặp vận, nên gì, tránh gì |
| `bo-sao.txt`, `hoa-cung.txt`, `phu-tinh.txt` | 24 cặp sao, Tứ Hóa × 12 cung, 21 phụ tinh |
| `cung-van.txt` | Ý nghĩa khi vận đi vào từng cung, có lời cho trẻ em |
| `bat-tu.txt` | Nhật Chủ, mùa sinh, năm hành, Thập Thần, tổ hợp, quan hệ can chi |
| `cau-noi.txt` | Câu nối Bát Tự với Tử Vi, gợi ý theo lĩnh vực |
| `ngay.txt` | Lời cho từng ngày, cả Đông và Tây |

Sửa lời xong thì khởi động lại app. Muốn chatbot tìm được lời mới, chạy thêm `npm run build:kb`. Đổi trọng số thì chạy `node tools/hieu-chinh-luan.js` trước khi chạy `npm test`.

## 7. Độ sáng sao trong file dữ liệu mới

Bảng độ sáng 14 chính tinh trong `data/08_bazi_tuvi_deep_classical_tables.json` khác cả bảng phái Việt và bảng của `iztro` mà app đang có. So 168 ô: trùng hệt phái Việt 76 ô, trùng `iztro` 131 ô, và cùng phía sáng hay tối với phái Việt ở 148 ô. Bộ luận dùng **hệ số** của file mới, còn **bảng độ sáng** vẫn theo phái đang chọn trong app để khớp với bàn lá số.
