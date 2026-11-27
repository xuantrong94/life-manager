| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Tái hiện | Hook ghi cả thông báo tự động và tin từ phiên khác thành lời duyệt; tái hiện thế nào? | Đúng như mô tả (test đưa vào hook tin liên phiên, system-reminder, task-notification có mã) |
| 1 | Nguyên nhân | Nên phân biệt nguồn tin theo cách nào? | Chỉ nhận dòng riêng ngoài mọi thẻ hệ thống; tin có thẻ liên phiên, agent-message, task-notification thì bỏ cả; dùng thêm nhãn origin nếu kiểm được |
| 1 | Phạm vi ảnh hưởng | Bản ghi cũ và các task đã tạo xử lý thế nào? | Rà soát, chỉ báo cáo |
| 1 | Kiểm thử hồi quy | Kiểm thử hồi quy tới đâu? | Test mẫu tin + thử thật; 2 test registry lỗi sẵn để ngoài phạm vi |
| 2 | Kiểm thử hồi quy | Câu có chữ khác cùng dòng với lời duyệt không còn được nhận; đồng ý siết? | Đồng ý siết |
| 2 | Phạm vi ảnh hưởng | new_task.py xử lý bản ghi không hợp lệ đã lưu thế nào? | Lọc cả khi đọc |
| 2 | Nguyên nhân | Nguồn gửi tin không có thẻ nhưng chứa dòng duyệt thì xử lý giới hạn thế nào? | Thử nhãn nguồn, ghi rõ |
