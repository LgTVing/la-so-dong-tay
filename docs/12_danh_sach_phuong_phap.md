# 12. Danh sách phương pháp

## Đã xây, chạy được

| Phương pháp | Cần gì | Tính được | Đã kiểm chứng bằng |
|---|---|---|---|
| **Phương Đông** | | | |
| Bát Tự | Ngày. Thêm giờ, nơi sinh, giới tính thì đủ | 4 trụ, Tàng Can, Thập Thần, Trường Sinh, nạp âm, phân bố năm hành, ba góc nhìn Dụng Thần, hợp xung hình hại phá, 20 Thần Sát, đại vận, lưu niên, nguyệt, nhật | `lunar-javascript`, 1.500 lá |
| Tử Vi | Ngày và **giờ sinh** | 12 cung, 14 chính tinh, 14 cát tinh, sát tinh và Lộc Mã, 41 phụ tinh, độ sáng, Tứ Hóa, phi hóa, Tuần, Triệt, 3 vòng sao, 49 tổ hợp, đại hạn, tiểu hạn, lưu niên đại hạn, lưu niên, nguyệt, nhật, sao lưu theo năm. Có hai phái: Việt Nam (mặc định) và thông dụng | Phái thông dụng: `iztro`, 160 lá. Phái Việt: lá số ví dụ công khai của saoduyen.vn |
| **Luận giải** | Ngày. Thêm giờ thì có Tử Vi, thêm giới tính thì có vận | Nét người, mạch nối, 7 lĩnh vực, 12 cung, các vận, từng năm, nên gần và nên để ý | Quét từ cấm trên 600 người giả lập. Phần ý nghĩa chưa có người trong nghề duyệt |
| Trạch Nhật | Ngày sinh để so tuổi | 12 Trực, Hoàng Đạo, Nhị Thập Bát Tú, giờ tốt, lọc ngày theo việc | `lunar-javascript`, 1.500 ngày. 28 Tú: 10.958 ngày |
| Mai Hoa | Thời điểm hoặc hai số | Quẻ chủ, hỗ, biến, Thể Dụng | Ví dụ kinh điển của Thiệu Ung |
| Gieo quẻ (Chu Dịch, Lục Hào) | Tung ba đồng xu | Quẻ chủ, quẻ biến, lời quẻ và lời hào theo số hào động, bảng nạp giáp, Lục Thân, Lục Thú, Thế Ứng, bài luận theo 15 chuyện muốn hỏi | Nguyên văn 384 hào khớp hình quẻ, thử đủ 4.096 cách gieo |
| Kỳ Môn Độn Giáp | Việc định làm và ngày muốn xem | Bàn chín cung cho 12 canh giờ, gợi ý giờ và hướng, bàn quay, định cục theo tiết khí thật | 13 ví dụ trực phù, trực sử và 4 ví dụ định cục trong cổ thư |
| Bói Kiều | Không cần gì | Một cặp trong 1.627 cặp lục bát, cảnh truyện, câu gợi suy ngẫm | Đủ 3.254 câu, đúng thể thơ, 108 cảnh phủ kín truyện |
| **Phương Tây** | | | |
| Chiêm tinh | Ngày. Thêm giờ và nơi sinh thì đủ | 10 thiên thể, Nút Bắc, Cung Mọc, 12 nhà, góc chiếu, phẩm giá, profection, transit, trăng non và tròn, Solar Return | Kiểm theo định nghĩa thiên văn |
| Thần số học | Ngày. Thêm tên thì đủ | Đường đời theo ba cách, số tên, biểu đồ ngày sinh, mũi tên, đỉnh cao, năm, tháng, ngày cá nhân | Các ví dụ trong `docs/07` |
| Tarot | Không cần gì | 78 lá xuôi ngược, 5 cách trải: hôm nay, ba lá, hai lựa chọn, mối quan hệ, thập tự Celtic | Đủ lá, đủ ảnh |

Chiêm tinh có sẵn hệ nhà Placidus và Equal trong engine, giao diện hiện dùng Whole Sign.

## Đề xuất, chưa xây

| Phương pháp | Trường phái | Vì sao chưa |
|---|---|---|
| Cân Lượng (Xưng Cốt) | Đông | Cần bảng trọng lượng đã đối chiếu. Dễ làm khi có bảng |
| Cung phi Bát Trạch (phong thủy) | Đông | Chưa có trong dữ liệu của bạn. Dễ làm, nhiều người Việt tìm |
| Hợp tuổi, hợp hôn | Đông | Dùng lại engine Bát Tự, cần thiết kế để không phán xét |
| Kỳ Môn Độn Giáp | Đông | Có hai cách lập bàn, phải chọn phái trước |
| Thái Ất | Đông | Nói về thời cuộc, không hợp với cá nhân |
| So hai bản đồ sao (synastry) | Tây | Dùng lại engine chiêm tinh |
| Chiêm tinh Vệ Đà | Riêng | Dùng hoàng đạo khác, nên thành khu thứ ba |
| Xin xăm Quan Âm | Đông | Cần nguồn 100 xăm có quyền sử dụng rõ ràng |
| Lịch vạn niên | Đông | Dùng lại engine Trạch Nhật, chỉ cần thêm màn hình |

Nếu làm tiếp, tôi đề xuất Bát Trạch và Cân Lượng trước, vì ít công và quen với người Việt.
