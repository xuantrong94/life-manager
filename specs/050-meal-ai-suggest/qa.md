| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phụ thuộc và rủi ro | Task tiếp theo là 5.10, cần API key Anthropic trả phí do bạn tự thêm vào .env. Lập task nào? | 5.10, tôi sẽ thêm key (Recommended) |
| 1 | Phạm vi và loại trừ | Dị ứng và kiêng ăn khai thế nào? (đã thay ở vòng 5, 6) | Lưu riêng, điền sẵn (Recommended) |
| 1 | Dữ liệu và cách ly người dùng | Có gửi thêm dữ liệu từ hồ sơ sức khỏe cho AI không? | Không gửi thêm (Recommended) |
| 1 | Phụ thuộc và rủi ro | Mỗi người được hỏi bao nhiêu lượt trong 24 giờ? | 10 lượt (Recommended) |
| 2 | Bố cục | Màn hỏi AI đặt ở đâu? | Trang riêng (Recommended) |
| 2 | Phạm vi và loại trừ | Mỗi lượt trả về gì, có lưu lại không? | 6 món, giữ lần cuối (Recommended) |
| 2 | Phạm vi và loại trừ | Mỗi tên món có hành động nào? | Thư viện, Google, dán link (Recommended) |
| 2 | Kiểm thử | Thử mẫu thật và chấm bằng cách nào? | Script 10 mẫu, bạn chấm (Recommended) |
| 3 | Bố cục | Biểu mẫu hỏi AI gồm những gì? | Chip mục tiêu + ô chữ (Recommended) |
| 3 | Phạm vi và loại trừ | Code có lọc dị ứng thêm một lớp không? (đã thay ở vòng 5) | Lọc theo chữ (Recommended) |
| 3 | Lỗi và ca biên | Khi nào bị trừ một lượt? | Khi đã gửi tới AI (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Chưa có API key thì màn ra sao? | Hiện trang, báo chưa bật (Recommended) |
| 4 | Truy cập | Chip aria-pressed và dấu ✓, vùng chạm 44px, lỗi gắn với ô, aria-live, focus tới kết quả, 375px chữ 200%. Đủ chưa? | Đạt cả bộ (Recommended) |
| 4 | Chế độ sáng tối | Sáng và tối dùng token sẵn có (hỏi chung bộ quy ước giao diện) | Đạt cả bộ (Recommended) |
| 4 | Tài nguyên và banner | Chuỗi ở vi.ts, không thêm ảnh hay banner (hỏi chung bộ quy ước giao diện) | Đạt cả bộ (Recommended) |
| 4 | Tái sử dụng registry | Dùng lại Chip, Textarea, FormErrorSummary, RecipeSheet (mở rộng), tìm qua ?q=; lớp gọi AI mới dùng @anthropic-ai/sdk; bảng đếm lượt riêng; Vitest, test:db với AI giả, trình duyệt, script 10 mẫu. Đồng ý? | Đồng ý (Recommended) |
| 4 | Lỗi và ca biên | Chờ 30 giây, không tự gọi lại; tối đa 6 món; tên 80, lý do 200, 8 nguyên liệu; sai định dạng thì báo lỗi; khóa từ ANTHROPIC_API_KEY, model là một hằng; script gọi thật do bạn chạy (phần tách chữ dị ứng đã bỏ ở vòng 5). Đúng chưa? | Đúng (Recommended) |
| 5 | Phạm vi và loại trừ | Sau khi xem so sánh hai luồng dị ứng | bỏ qua tính năng dị ứng này, làm tiếp tính năng khác |
| 5 | Phạm vi và loại trừ | Ý nào đúng: vẫn 5.10 bỏ dị ứng, hay hoãn 5.10? | Vẫn 5.10, bỏ dị ứng |
| 6 | Phạm vi và loại trừ | Ô "Kiêng ăn" xử lý thế nào? | Bỏ luôn |
| 6 | Dữ liệu và cách ly người dùng | Còn cần ô đồng ý gửi dữ liệu cho Anthropic không? Chữ tự do vẫn có thể chứa thông tin sức khỏe. | Chỉ thông báo (Recommended) |
| 6 | Nội dung chữ | Lời nhắc trên kết quả ghi thế nào? | Nhắc app không lọc (Recommended) |
| 7 | Duyệt thiết kế | Mockup bản 3 (bỏ dị ứng, kiêng ăn, ô đồng ý), gồm chữ và các trạng thái. Đánh giá? | Đạt cả bộ |
| 7 | Kiểm thử | Tiêu chí 10 mẫu: đúng định dạng cả 10; tên món có thật; ít nhất 9/10 hợp mục tiêu và nguyên liệu; không đạt thì thử Sonnet 5.5. Được chưa? | Được (Recommended) |
| 8 | Phụ thuộc và rủi ro | (Người dùng tự đưa yêu cầu sau khi nhận mã duyệt) | đổi phương án sử dụng gemini key |
| 8 | Dữ liệu và cách ly người dùng | Bạn dùng key Gemini loại nào: trả phí hay miễn phí (khác nhau ở việc Google có dùng và đọc nội dung không)? | trả phí, ở phiên bản demo (tinh năng generate trang chuyên khoa) cũng đang sử dụng gemini |
