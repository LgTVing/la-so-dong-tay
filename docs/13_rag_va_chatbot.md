# 13. Vector database, Graph RAG và chatbot

## 1. Cơ sở dữ liệu

Một file SQLite `db/knowledge.db` (khoảng 5 MB) chứa cả ba phần:

| Phần | Công cụ | Nội dung |
|---|---|---|
| Đồ thị | Bảng `nodes`, `edges` | 1.086 nút chú giải, 2.255 quan hệ |
| Từ khóa | FTS5 | Tìm được cả khi gõ không dấu |
| Vector | `sqlite-vec` | 384 chiều, chia theo trường phái |

Mô hình nhúng là `multilingual-e5-small`, chạy ngay trên máy, không cần khóa API.

**Vì sao cần đồ thị:** kiến thức ở đây vốn là quan hệ. Mộc sinh Hỏa, cung Mệnh đối cung Thiên Di, can Đinh làm Thái Âm hóa Lộc. Tìm theo vector chỉ thấy câu chữ giống nhau, không đi theo được các quan hệ đó. Các quan hệ lấy thẳng từ `data/`, không nhờ AI đoán.

## 2. Mạch truy hồi

```mermaid
flowchart LR
    Q["Câu hỏi"] --> A["Nhận diện thuật ngữ<br/>và mốc thời gian"]
    A --> S["Chọn trường phái:<br/>Đông, Tây hoặc cả hai"]
    S --> V["Vector"] & F["Từ khóa"]
    V & F --> M["Trộn thứ hạng"]
    M --> G["Lan truyền trên đồ thị,<br/>ưu tiên nút có trong lá số"]
    G --> E["Danh sách Đông"] & W["Danh sách Tây"]
    E & W --> P["Prompt hai phần riêng"]
```

Lá số của người dùng là một đồ thị con: mỗi dữ kiện trỏ tới các nút chú giải. Vì vậy câu "công việc của tôi" đi được tới cung Quan Lộc cùng sao đang nằm ở đó, dù câu hỏi không nhắc tên sao nào.

## 3. Đo chất lượng

46 câu hỏi, chạy bằng `npm run eval:rag`:

| Cách tìm | Đúng ở hạng 1 | Đúng trong 5 | Đủ ý trong 12 |
|---|---|---|---|
| Chỉ vector | 89% | 93% | 84% |
| Chỉ từ khóa | 87% | 93% | 85% |
| Vector + từ khóa | 87% | 100% | 90% |
| Thêm thuật ngữ và đồ thị | 89% | 98% | **96%** |

Đồ thị giúp gom **đủ ý** hơn, không giúp hạng 1 chính xác hơn. Bộ câu hỏi do tôi tự viết và đã dùng để chỉnh, nên số thật với người dùng sẽ thấp hơn. Hãy thêm câu hỏi thật vào `tests/rag-eval.js`.

## 4. Chatbot

- **Có AI:** gọi Claude (`claude-opus-5-6`), một lần cho mỗi câu. Đổi mô hình bằng `CHAT_MODEL` trong `.env`.
- **Không có AI:** chế độ tra cứu, hiện thẳng dữ kiện và chú giải tìm được. Không tốn phí, không gửi gì ra ngoài.
- **Hiểu mốc thời gian:** "năm 2027", "tháng tới", "15/3/2027" được tính bằng engine rồi mới đưa cho AI.
- **Luận giải:** câu hỏi về năm, vận, lĩnh vực, cung hoặc "nên gần gì, tránh gì" được ghép đúng đoạn luận trong `src/luan/pick.js`. AI giữ mức nghiêng app đã tính và diễn giải thêm.
- **Hỏi về một lần gieo:** nút "Hỏi thêm về kết quả này" gắn câu Kiều, quẻ hoặc lá bài vào cuộc trò chuyện.
- **Trích dẫn:** mỗi ý kèm mã chú giải, bấm vào là mở. Mã không có trong ngữ cảnh bị xóa.
- **Giới hạn:** không đoán cái chết, bệnh, mang thai, kiện tụng, số đề, chứng khoán.

**Dữ liệu gửi đi khi bật AI:** lá số đã tính, câu hỏi và các câu trước đó. Tên và ngày sinh không gửi, nhưng người hiểu Bát Tự có thể suy ngược ngày sinh từ bốn trụ. Tùy chọn này tắt sẵn.

Mô hình mặc định lưu dữ liệu 30 ngày ở phía Anthropic. Khi mô hình từ chối vì lý do an toàn, yêu cầu tự chuyển sang mô hình dự phòng (tham số `fallbacks`).

## 5. Sửa nội dung

1. Mở file trong `knowledge/`. Mỗi mục có dạng `## mã | Tên | tên khác`.
2. Dòng bắt đầu bằng `Đọc:` là cách truyền thống hiểu, `Lưu ý:` là điểm cần cẩn thận.
3. Chạy `npm run build:kb`, khoảng 10 giây. Lệnh sẽ báo lỗi nếu có mã trùng hoặc quan hệ trỏ sai.
