# Life Manager Constitution

> Viết bằng tiếng Việt. Nguồn: `_bmad-output/planning-artifacts/architecture/architecture-life-manager-2026-11-22/ARCHITECTURE-SPINE.md` (AD-1…11) và quy trình task trong `docs/quy-trinh-task.md`. Khi mâu thuẫn, ARCHITECTURE-SPINE.md thắng.

## Core Principles

### I. BMAD là quy trình chính; Spec Kit là pha làm rõ và lập task
Spec Kit chỉ chạy khi BMAD (skill `bmad-task`) gửi yêu cầu thô tới. Spec Kit phỏng vấn lại, phân tích, gợi ý, lặp đến khi người dùng xác nhận, rồi tạo task + checklist trả về BMAD. Spec Kit **không** tự giao việc code và không tự `implement`.

### II. Không phỏng vấn thì không có task (NON-NEGOTIABLE)
Phải chạy `speckit-specify` → `speckit-clarify` (lặp) → `speckit-analyze` và có xác nhận nguyên văn của người dùng trước khi tạo task. `spec.md` phải có mục `## Clarifications`.

### II-b. Xác nhận chỉ hợp lệ khi người dùng tự gõ và hook ghi lại (NON-NEGOTIABLE)
Agent không được tự khai "người dùng đã xác nhận" và không được coi kết quả của công cụ hỏi nhanh là xác nhận cuối. Task chỉ được tạo khi người dùng **tự gõ trong chat** `duyệt <mã>`; mã gắn với nội dung task và thiết kế (đổi nội dung thì phải duyệt lại); hook `UserPromptSubmit` ghi nguyên văn vào thư mục phê duyệt mà agent không được ghi. Phỏng vấn phải đạt số vòng và chủ đề bắt buộc theo loại task (`docs/phong-van-chu-de.md`); `qa` là bảng vòng → chủ đề → câu hỏi → trả lời.

### II-c. Task giao diện phải có mockup được duyệt (NON-NEGOTIABLE)
Mọi task khai `--ui yes` phải có mockup được người dùng duyệt **trước** khi tạo task, lưu ở `design/<task-id>/` cạnh task và liên kết trong mục "Thiết kế giao diện", kèm bằng chứng đã chạy skill `ui-ux-pro-max`. Khi đóng task phải có ảnh chụp thật 390/768/1280, sáng và tối, ghi trong report. Mọi task phải khai `--ui yes|no`; `validate.py` cảnh báo khi khai `no` nhưng registry có route/component giao diện.

### III. Không task thì không code (NON-NEGOTIABLE)
Mọi thay đổi mã nguồn thuộc một task `feat` hoặc `bug` đang `in-progress`. Task `docs` chỉ sửa tài liệu. Hook `scripts/work/guard.py` thi hành luật này.

### IV. Task là một file độc lập, xếp epic → story → task
Bản chính của task nằm trong `_bmad-output/implementation-artifacts/work/epic-*/story-*/<loại>-<số>-<slug>.md`, chứa đủ yêu cầu, làm rõ, xác nhận, checklist, nhật ký, report. Thư mục `specs/` chỉ là bản nháp của Spec Kit.

### V. Mọi bước đều có nhật ký; đóng task phải có changelog và report
Tạo task, bắt đầu, chặn, review, hoàn thành đều ghi `dev-log/YYYY-MM.md`. Đóng task cần checklist đủ, code-review xanh, report, registry khớp mã nguồn và dòng trong `CHANGELOG.md`. Bảng trạng thái và điều kiện chuyển nằm trong `docs/quy-trinh-task.md`; script từ chối mọi chuyển không có trong bảng. Chỉ một task `in-progress` tại một thời điểm; `done` và `cancelled` là trạng thái cuối, không mở lại (lỗi sau khi done → task `bug` mới có `related: [<id cũ>:fixes]`).

### VI. Tra registry trước khi tạo (NON-NEGOTIABLE)
Trước khi tạo hàm, hằng số, route, module, bảng hoặc component, phải tra `docs/project-state/` (`registry.py find`). Có mục tương tự thì Spec Kit hỏi người dùng từng điểm trùng và chốt Tái sử dụng / Mở rộng / Tạo mới kèm lý do. Mỗi loại việc chỉ có một vị trí chuẩn (`docs/project-state/locations.md`); cấm tạo `utils/`, `helpers/`, `common/`, `misc/`. Mọi mục mới phải được đăng ký bằng script trong task.

## Ràng buộc kỹ thuật (từ ARCHITECTURE-SPINE.md)

- **AD-1** mọi truy cập dữ liệu qua `requireUser()` và kiểm quyền; mặc định riêng tư (lọc `user_id`); chỉ Công thức được dùng chung (người tạo mới được sửa) và dữ liệu Phòng Nấu cùng nhau được chia sẻ cho thành viên, đúng danh sách bảng ở ARCHITECTURE-SPINE.md; cấm `db.select()` ngoài `queries.ts`/`actions.ts`; có test cách ly hai người dùng.
- **AD-11** gọi AI chỉ từ máy chủ, gửi dữ liệu tối thiểu, kiểm kết quả trước khi dùng; nội dung web và tệp tải lên là dữ liệu không tin cậy.
- **AD-2** Server Components + Server Actions là mặc định; Zod kiểm đầu vào; Client Component chỉ cho tương tác.
- **AD-3** tiền là số nguyên VND (`bigint`), không số thực, hiển thị qua `lib/money.ts`.
- **AD-4** thời điểm lưu UTC; "ngày" theo múi giờ người dùng (mặc định Asia/Ho_Chi_Minh); tuần bắt đầu thứ Hai; logic nhận `now` làm tham số.
- **AD-5** Lịch/To-do chỉ lấy mục khu vực khác qua `listCalendarItems`/`listTodoItems`.
- **AD-6** logic nghiệp vụ là hàm thuần trong `logic.ts`, có Vitest.
- **AD-7** không hard-code màu; dùng token từ DESIGN.md/design-system; mobile-first.
- **AD-8** chuỗi giao diện tách khỏi code (`src/lib/i18n/vi.ts`), định dạng `vi-VN`.
- **AD-9** lược đồ chỉ đổi qua migration `drizzle-kit generate`.
- **AD-10** shadcn là bắt buộc cho phần giao diện viết mới; `className` gốc của component mới hoặc được sửa mang tên component. Cả hai có ngoại lệ, xem ARCHITECTURE-SPINE.md.
- **Giai đoạn v3 — Thông báo/PWA (bổ sung 2026-12-10, không thay AD nào):** Epic 9 cho phép thông báo nhắc việc qua Telegram (FR-52) và Web Push (FR-53). Ngoại lệ duy nhất với "không PWA": một service worker tối thiểu `public/sw.js` chỉ xử lý `push` và `notificationclick`, cùng một web app manifest tối thiểu (`display: standalone`) vì iPhone chỉ nhận thông báo khi trang được Thêm vào Màn hình chính; không bộ nhớ đệm trang, không ngoại tuyến. Mọi kênh dùng chung danh mục loại thông báo, giờ yên lặng và nhật ký chống trùng; không gửi Thu chi, Ghi chú, dữ liệu sức khỏe; route cho bộ kích hoạt ngoài kiểm bí mật chung; khóa riêng VAPID chỉ nằm trong biến môi trường máy chủ.
- **Quy ước giao diện:** task giao diện phải theo DESIGN.md (mục "Trạng thái active", "Chữ trên tab, chip, nút") và EXPERIENCE.md (mục "Skeleton"), trong `_bmad-output/planning-artifacts/ux-designs/ux-life-manager-2026-11-22/`.
- Ngôn ngữ: mọi tài liệu và giao diện bằng tiếng Việt có dấu. Không thêm tính năng ngoài phạm vi (Social, Travel, Writing, Speaking, Wishlist) khi chưa được duyệt.

## Quy trình phát triển

1. Yêu cầu thô → `bmad-task` → Spec Kit làm rõ → người dùng xác nhận → tạo task (`new_task.py`).
2. `set_status.py <id> in-progress` → thực hiện bằng `bmad-build` (đăng ký registry bằng script) → `bmad-code-review` → `set_status.py <id> review`.
3. `close_task.py` (code-review xanh, report, registry, CHANGELOG). `validate.py` phải xanh trước khi coi là xong.

## Governance

Hiến chương này ưu tiên hơn thói quen cá nhân của agent. Sửa đổi cần Kyle (người dùng) đồng ý, ghi nhật ký và tăng phiên bản. `AGENTS.md` chỉ chứa quy ước tổng quát, bảng tóm tắt agent và con trỏ; mô tả chi tiết từng agent nằm trong `agents/`.

**Version**: 1.5.1 | **Ratified**: 2026-11-23 | **Last Amended**: 2026-12-10
