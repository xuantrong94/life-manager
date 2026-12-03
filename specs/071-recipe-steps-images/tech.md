Tên mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- `meal_recipes.steps`: đổi từ text sang jsonb `[{ title, text, imageIds }]`; thêm `thumbnail_image_id` (được trống). Thứ tự bước là thứ tự mảng.
- Bảng `meal_recipe_images`: `id`, `recipe_id` (FK cascade), `data` bytea, `thumb` bytea (được trống), `mime`, `width`, `height`, `bytes`, `created_at`. Truy vấn danh sách không được chọn cột bytea.
- Migration: xóa `meal_plan_items` đang trỏ công thức, xóa mọi `meal_recipes`, rồi đổi cột và tạo bảng; số tiếp theo sau migration mới nhất.
- `lib/safe-fetch.ts`: thêm tải nhị phân dùng chung phần kiểm địa chỉ, chuyển hướng, thời gian, dung lượng; kiểm robots.txt của máy chủ ảnh.
- `features/meals/logic.ts` (hoặc `steps.ts`): kiểu bước, đọc HowToStep/HowToSection giữ tên và ảnh, bỏ số thứ tự lặp ở đầu tên, tách đoạn; quy tắc "1 ít"; gỡ `splitSteps`.
- Đường dẫn ảnh trong bản nháp phải được máy chủ ký (HMAC bằng khóa máy chủ) hoặc kiểm lại bằng cách khác khi lưu; không tin danh sách tự do từ trình duyệt.
- Khi lưu: tải ảnh ngoài transaction, song song có trần, hạn thời gian chung; kiểm loại theo nội dung; `sharp` tạo bản thu nhỏ khoảng 320px và giới hạn pixel đầu vào; ghi công thức và ảnh trong một transaction.
- Route xem ảnh (đề xuất `src/app/api/meals/images/[id]/route.ts`): cần đăng nhập, không trả ảnh của công thức đã xóa cho người khác người tạo, đặt `Content-Type` theo loại đã kiểm, `X-Content-Type-Options: nosniff`, cache riêng tư.
- Sao chép công thức: chép dòng ảnh và đổi id trong bước. Bỏ ảnh hoặc bước khi sửa thì xóa dòng ảnh không còn dùng.
- Kiểm mọi nơi đọc hoặc ghi công thức (calo, gợi ý, lập thực đơn, test) sau khi đổi kiểu `steps`.
- Xem trước ở bản nháp: đường dẫn xem trước có ký (đề xuất `src/app/api/meals/images/preview/route.ts`), cần đăng nhập, tải qua `fetchPublicImage` với cùng kiểm tra SSRF, robots.txt, loại và dung lượng; không lưu; có giới hạn tải để không thành proxy mở.
- Biểu mẫu: tab "Cách làm" thay ô văn bản bằng danh sách bước; nút lên/xuống/xóa; không có tải ảnh; ảnh đại diện nằm trong phần Thông tin cơ bản.
- Chuỗi ở `vi.ts`. Giao diện theo `design/mockup-cach-lam-co-anh.html`, giữ bố cục feat-0073.
- Tài liệu: PRD FR-34, FR-43; epics.md story 5.13; ARCHITECTURE-SPINE (lưu ảnh, tải ảnh ngoài); data-model.md; deferred-work (bản quyền ảnh, dung lượng DB).
