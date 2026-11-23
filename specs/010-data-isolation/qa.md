| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Khuôn truy vấn và Server Action gồm những gì (task không có giao diện, ui no)? | Kiểu ActionResult và hàm ok, fail ở src/lib; helper chọn dữ liệu theo user (ownedBy) ở src/lib; tài liệu mẫu có code docs/khuon-feature.md cho queries.ts và actions.ts; không tạo sẵn bảng nghiệp vụ (user_settings thuộc Story 1.6) |
| 1 | Dữ liệu và cách ly người dùng | Dùng bảng nào để kiểm A không đọc hay ghi được bản ghi của B khi chưa có bảng nghiệp vụ? | Bảng thử tạo lúc chạy test trong database riêng, không nằm trong migration (không vi phạm AD-9) |
| 1 | Kiểm thử | Chạy test cách ly thế nào khi cần Postgres thật? | Lệnh riêng pnpm test:db, không nằm trong pnpm test |
| 1 | Kiểm thử | Kiểm không có db.select() ngoài queries.ts và actions.ts bằng cách nào? | Luật ESLint chủ động cấm import @/lib/db ngoài queries.ts, actions.ts, auth.ts |
| 2 | Lỗi và ca biên | Ca biên nào phải xử lý trong khuôn và có test? | Cả bốn: chưa đăng nhập gọi action trả ok false với thông báo tiếng Việt; đoán id người khác báo không tìm thấy giống id không tồn tại; ghi hoặc xóa bản ghi người khác 0 dòng bị đổi và xóa user thì dữ liệu cascade, của người khác nguyên vẹn; id không phải UUID bị Zod từ chối trước khi chạm DB và gọi chéo feature truyền userId tường minh |
| 2 | Tái sử dụng registry | fn:requireUser giữ nguyên, action auth dùng AuthFormState riêng: mã mới đặt ở đâu? | Hai file src/lib: action-result.ts (ActionResult, ok, fail) và ownership.ts (ownedBy); giữ nguyên action auth |
| 2 | Kiểm thử | requireUser đọc cookie qua next/headers nên không chạy được trong Vitest: giả danh hai tài khoản thế nào? | vi.mock requireUser trả user A hoặc B; truy vấn chạy thật trên Postgres |
| 2 | Phụ thuộc và rủi ro | test:db cần Docker nên dễ bị bỏ quên: quy định thế nào? | Ghi vào khuôn: task nào đụng queries.ts hoặc actions.ts phải chạy test:db và ghi kết quả vào report |
