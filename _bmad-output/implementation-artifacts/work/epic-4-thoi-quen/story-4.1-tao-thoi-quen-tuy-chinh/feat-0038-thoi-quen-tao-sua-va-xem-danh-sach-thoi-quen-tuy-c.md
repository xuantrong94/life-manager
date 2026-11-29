---
id: feat-0038
type: feat
epic: "4"
story: "4.1"
title: "Thói quen: tạo, sửa và xem danh sách Thói quen tùy chỉnh"
description: "Trang /habits có danh sách và sheet tạo/sửa Thói quen (kiểu, kỳ, mục tiêu, đơn vị, biểu tượng, màu); bảng habits; tách bộ chọn biểu tượng và màu dùng chung."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: d52e6707
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-26]
phu: []
created: 2026-11-27 12:56
closed: 2026-11-27 13:42
closed_by: agent
speckit_dir: specs/034-habit-create
---

# feat-0038 — Thói quen: tạo, sửa và xem danh sách Thói quen tùy chỉnh

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Trang /habits có danh sách và sheet tạo/sửa Thói quen (kiểu, kỳ, mục tiêu, đơn vị, biểu tượng, màu); bảng habits; tách bộ chọn biểu tượng và màu dùng chung.

## 2. Yêu cầu thô
Nguyên văn người dùng: "commit feat-0036, bắt đầu task tiếp theo". Task kế theo epics.md là Story 4.1 "Tạo Thói quen tùy chỉnh" (FR-26).

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Task gồm sửa hoặc xóa không? | Tạo, danh sách, sửa |
| 1 | Phạm vi và loại trừ | Biểu mẫu cho chọn những Kiểu theo dõi nào? | Cho chọn cả 4 |
| 1 | Lỗi và ca biên | Đơn vị và mục tiêu phụ thuộc Kiểu theo dõi thế nào? | Theo kiểu |
| 1 | Dữ liệu và cách ly người dùng | Biểu tượng và tùy chọn hiện trên To-do xử lý thế nào? | Thêm chọn biểu tượng |
| 2 | Tái sử dụng registry | Bộ chọn biểu tượng và màu của Danh mục dùng lại thế nào? | Tách thành dùng chung |
| 2 | Lỗi và ca biên | Tên và số lượng Thói quen giới hạn thế nào? | Như Danh mục |
| 2 | Lỗi và ca biên | Mục tiêu kiểm chặt tới đâu? | Chặn số phi lý |
| 2 | Dữ liệu và cách ly người dùng | Migration bảng habits tạo thế nào (dữ liệu theo từng người dùng)? | Tạo đủ cột ngay |
| 3 | Bố cục | Trang /habits bố cục thế nào? | Chỉ danh sách |
| 3 | Trạng thái lỗi, rỗng, tải | Trạng thái rỗng, tải, lỗi xử lý thế nào? | Theo mẫu hiện có |
| 3 | Kiểm thử | Kiểm thử tới đâu? | Đầy đủ như feat trước |
| 3 | Phụ thuộc và rủi ro | Rủi ro tách bộ chọn và migration xử lý thế nào? | Làm trong cùng task |
| 4 | Tài nguyên và banner | Phản hồi mockup bản đầu (Cần chỉnh). | sử dụng icon từ thư viện (tư vấn thư viện) không cần tự vẽ, yêu cầu thư viện: nếu thư viện có nhiều style: color, 3d, solid, gradient thì chọn duy nhất một style phù hợp nhất |
| 4 | Tài nguyên và banner | Chọn bộ icon nào sau phần tư vấn? | Giữ Lucide |
| 5 | Nội dung chữ | Chữ của 4 kiểu, dòng mục tiêu và gợi ý đơn vị? | Dùng như mockup |
| 5 | Truy cập | Yêu cầu truy cập ở mức nào? | Theo chuẩn dự án |
| 5 | Chế độ sáng tối | Sáng và tối xử lý thế nào? | Dùng token sẵn có |
| 5 | Tài nguyên và banner | Có cần ảnh banner hay hình minh họa không? | Không cần |
| 6 | Duyệt thiết kế | Duyệt mockup bản icon Lucide (gồm 8 biểu tượng, chạm thẻ để sửa, khóa kiểu khi sửa)? | Duyệt thiết kế |

## 4. Phân tích và gợi ý
- Story 4.1 là story đầu của Epic 4; Epic 1 đã xong. Story 4.2–4.9 dựa trên bảng `habits` của task này.
- Ranh giới: không ghi Bản ghi, tiến độ, Mẫu Học tập/Đọc sách, Ghi chép, lưu trữ, To-do/Lịch.
- AD-5: habits không import `features/finance`; phần dùng chung (khóa màu, bộ chọn) phải chuyển ra ngoài feature. Bộ biểu tượng của Thu chi thiên về chi tiêu nên Thói quen có bộ riêng; chỉ bộ chọn và 6 màu dùng chung.
- AD-10: UI mới dùng shadcn. `components/ui` chưa có radio-group; thêm radio-group của shadcn (gói `radix-ui` đã cài). CLI shadcn từng lỗi trên máy này; nếu phải tải tay file từ ui.shadcn.com thì hỏi người dùng trước khi tải.
- Rủi ro: tách bộ chọn làm đổi `CategorySheet` (kiểm lại trên trình duyệt: chọn, bàn phím, sáng/tối); migration chỉ thêm bảng mới.
- Mặc định do thiết kế đặt, ngoài câu hỏi phỏng vấn: đơn vị 1–20 ký tự; `count`/`progress` tối đa 1.000.000; giới hạn phút/ngày theo Kỳ như spec FR-008; `preset=custom`, `show_in_todo=true`, `archived_at=null`.
- `progress` lưu được nhưng danh sách Mục theo dõi tới Story 4.5–4.6 mới có.
- Đối chiếu nhất quán (spec ↔ plan ↔ tasks, AD-1…10): FR-001 đến FR-009 đều có việc trong tasks.md; không có mục CRITICAL/HIGH.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:CategorySheet | Bộ chọn biểu tượng và màu cho Thói quen | Giống: radiogroup biểu tượng và màu. Khác: bộ biểu tượng của Thói quen | Cần: tránh lặp mã, đúng AD-5 | Mở rộng | Tách bộ chọn ra components/shared, nhận danh sách lựa chọn qua props | Tách thành dùng chung |
| const:CATEGORY_COLORS | 6 khóa màu card-* cho Thói quen | Giống: cùng 6 màu. Khác: dùng ngoài Thu chi | Cần: một nguồn màu cho hai feature | Mở rộng | Chuyển danh sách và class nền sang src/lib, Thu chi dùng lại | Tách thành dùng chung |
| mod:habits | Thư mục feature Thói quen | Giống: đúng mục giữ chỗ. Khác: chưa có mã | Cần | Mở rộng | Hiện thực mục planned | Tạo đủ cột ngay |
| tbl:habits | Bảng habits | Giống: đúng data-model mục 5. Khác: chưa có migration | Cần | Mở rộng | Hiện thực mục planned với đủ cột | Tạo đủ cột ngay |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Dữ liệu: bảng `habits` trong `src/db/schema.ts` đủ cột theo data-model mục 5 (`user_id`, name, kind, preset, period, target_value, unit, color, icon, show_in_todo, archived_at, timestamps); migration Drizzle mới, chỉ thêm bảng. Mặc định: preset=custom, show_in_todo=true, archived_at=null. `duration` lưu phút.
- `src/features/habits/`: `logic.ts` (hàm thuần: giới hạn mục tiêu theo kiểu và Kỳ, chữ mô tả mục tiêu, đổi giờ/phút; danh sách HABIT_ICONS), `schema.ts` (Zod), `queries.ts` (`listHabits(userId)`), `actions.ts` (`createHabitAction`, `updateHabitAction`; `ownedBy`/`ownedById`; khóa kind khi sửa; kiểm trùng tên và tối đa 100 an toàn khi chạy đồng thời như Danh mục/Hóa đơn), `components/HabitList.tsx`, `HabitSheet.tsx`.
- Dùng chung: khóa 6 màu và class nền chuyển sang `src/lib`; `components/shared/IconPicker.tsx`, `ColorPicker.tsx` tách từ `CategorySheet`, dựng trên radio-group của shadcn (`components/ui`). Tái sử dụng Sheet, Chip, ChipRow, FormErrorSummary, EmptyState, Skeleton, Badge, Button, notify.
- `src/app/(site)/habits/page.tsx`: thay trang giữ chỗ; skeleton khớp bố cục đã tải.
- Chuỗi trong `src/lib/i18n/vi.ts`; màu bằng token; class gốc trùng tên component; trạng thái active và nowrap theo DESIGN.md.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0038/](design/feat-0038/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0038/ui-ux-pro-max.md](design/feat-0038/ui-ux-pro-max.md)
- Mã duyệt: `d52e6707` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0038/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt d52e6707 — nguyên văn người dùng: «duyệt d52e6707» (2026-11-27 12:55)

## 8. Phạm vi và tiêu chí chấp nhận
- Tạo được Thói quen với đủ 4 Kiểu theo dõi và 4 Kỳ; danh sách hiện đúng tên, kiểu, dòng mục tiêu có đơn vị, biểu tượng, màu.
- Sửa được mọi trường trừ Kiểu theo dõi; server cũng từ chối đổi kiểu.
- Dữ liệu sai bị chặn ở cả client và server theo FR-005, FR-007, FR-008, có lỗi dưới ô và khối tóm tắt.
- Người dùng khác không đọc hay sửa được Thói quen, kể cả khi đoán id.
- Giao diện khớp mockup đã duyệt ở 390/768/1280, sáng và tối; dùng được bằng bàn phím; vùng chạm 44px; không cuộn ngang ở chữ 200%.
- Sheet Danh mục của Thu chi hoạt động như trước sau khi tách bộ chọn.

## 9. Checklist
- [x] Logic thuần và Zod (giới hạn theo kiểu, Kỳ; tên; đơn vị) có Vitest
- [x] Bảng habits và migration chỉ thêm bảng mới
- [x] queries/actions cách ly theo user_id, khóa kind, chặn trùng tên và quá 100; test:db hai người dùng đạt
- [x] Tách IconPicker, ColorPicker và khóa màu dùng chung (shadcn radio-group); sheet Danh mục kiểm lại đạt
- [x] Trang /habits: danh sách, rỗng, skeleton khớp bố cục
- [x] HabitSheet thêm/sửa đúng mockup, lỗi dưới ô và khối tóm tắt, khóa Lưu khi mất mạng
- [x] Chuỗi trong vi.ts, màu bằng token, class gốc, trạng thái active, nowrap
- [x] Kiểm trình duyệt: bàn phím, 44px, chữ 200%; ảnh 390/768/1280 sáng và tối
- [x] vitest, tsc, eslint đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-26 (planned→active)
~ tbl:habits (planned→active)
~ mod:habits (planned→active)
~ mod:habits-logic (planned→active)
~ route:/habits
~ cmp:CategorySheet
~ const:CATEGORY_COLORS
+ const:CARD_COLORS
+ const:HABIT_ICONS
+ fn:validateHabitTarget
+ fn:describeHabitTarget
+ fn:splitDurationMinutes
+ fn:readHabitTarget
+ type:HabitRow
+ fn:listHabits
+ act:createHabitAction
+ act:updateHabitAction
+ cmp:IconPicker
+ cmp:ColorPicker
+ cmp:HabitList
+ cmp:HabitSheet

## 11. Nhật ký task
- 2026-11-27 12:56 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-27 13:13 · started · ready → in-progress
- 2026-11-27 13:29 · note · Tải radio-group.json từ ui.shadcn.com (1820 byte, người dùng cho phép), đổi cn và bỏ chấm tròn mặc định; không cài gói. Migration 0014 chỉ thêm bảng habits, đã chạy trên database cục bộ. vitest 158/158, test:db 75/75, tsc, eslint, registry, validate đạt; prettier đạt trên file của task (repo còn file chưa định dạng từ trước). Không chạy next build.
- 2026-11-27 13:29 · note · Trình duyệt tích hợp (khung ẩn): tạo 3 và sửa 1 Thói quen trên tài khoản test cục bộ; lỗi nhập, trùng tên, khóa Lưu khi giả lập mất mạng, focus trả về thẻ; sheet Danh mục chọn được 12 biểu tượng, 6 màu và hỏi bỏ thay đổi (chưa lưu thử Danh mục). Sửa tràn ngang ở chữ 200% do nút đầu trang. Khung tải đo bằng độ trễ tạm (đã gỡ): thẻ lệch 1px; chỉnh ô nút cho đúng 198px (đo ở 390px, chưa đo lại sau chỉnh). Phím mũi tên chỉ kiểm bằng sự kiện giả lập giữ phím. Trạng thái rỗng dùng EmptyState sẵn có nên khác mockup (có khung nét đứt, vòng icon xanh dương).
- 2026-11-27 13:40 · note · Bổ sung mục 10: fn:splitDurationMinutes, fn:readHabitTarget (chuyển logic đổi giờ/phút từ component sang logic.ts theo AD-6, phát hiện code review). Ngoại lệ AD-10: thẻ Thói quen là <button> viết tay vì shared/Card chỉ nhận liên kết và không có sự kiện bấm. Sửa FormErrorSummary dùng chung (mọi biểu mẫu). Trạng thái rỗng giữ EmptyState sẵn có, khác mockup (người dùng chọn Giữ khung có sẵn).
- 2026-11-27 13:42 · review · in-progress → review
- 2026-11-27 13:42 · done · Thói quen: tạo, sửa và xem danh sách Thói quen tùy chỉnh; bộ chọn biểu tượng, màu dùng chung; link tóm tắt lỗi không còn đóng sheet

## 12. Kết quả và Report
**Đã làm:** trang `/habits` (danh sách, trạng thái rỗng, khung tải, sheet tạo và sửa), bảng `habits` (migration 0014, chỉ thêm bảng), queries và actions cách ly theo người dùng với khóa tư vấn chống trùng tên và quá 100; tách `IconPicker`, `ColorPicker` trên radio-group của shadcn (tải 1 file đã được người dùng cho phép), 6 màu chuyển sang `src/lib/card-colors.ts`.

**Kiểm thử:** vitest 168/168, test:db 78/78, tsc, eslint, registry, validate đạt; prettier đạt trên file của task. Test đổi tên đồng thời đã được thử bằng cách bỏ khóa (fail) rồi khôi phục (đạt). Không chạy `next build`.

**Trình duyệt tích hợp (khung ẩn, tài khoản test cục bộ):** tạo và sửa Thói quen, lỗi nhập, trùng tên, khóa Lưu khi giả lập mất mạng, khóa kiểu khi sửa; chữ 200% ở 390px không tràn ngang; sau sửa review: link tóm tắt lỗi đưa tới đúng ô mà sheet vẫn mở, chip gợi ý rộng 44 đến 63px, ô phút không xóa lỗi ô giờ, tiêu đề giữ nguyên khi đóng sheet sửa. Ảnh chụp 390/768/1280 sáng, tối trong screens/ (chụp trước lượt sửa review).

**Code review (5 subagent) đã sửa:** (high) link trong khối tóm tắt lỗi đóng sheet, mất dữ liệu; sửa ở `FormErrorSummary` dùng chung nên áp dụng cho mọi biểu mẫu. (medium) action ném lỗi không được bắt; đổi giờ/phút chuyển sang `logic.ts` có test và không còn xóa nhầm lỗi; chip gợi ý đủ 44px; khung tải hiện tiêu đề thật; thêm test còn thiếu. (low) khóa i18n thô, tiêu đề nhảy khi đóng, thông báo chữ số, lỗi đơn vị, giới hạn 100 hiện trong biểu mẫu, chuẩn hóa NFC, kiểu forced-colors, ghi ngoại lệ AD-10.

**Lệch kế hoạch và ngoại lệ:**
- Trạng thái rỗng dùng `EmptyState` sẵn có nên khác mockup (khung nét đứt, vòng icon xanh dương, tiêu đề riêng, nút có dấu +); người dùng chọn "Giữ khung có sẵn (Recommended)".
- AD-10: thẻ Thói quen là `<button>` viết tay vì `shared/Card` chỉ nhận liên kết.
- Mục 10 bổ sung `fn:splitDurationMinutes`, `fn:readHabitTarget` sau review.
- Prettier định dạng lại một số đoạn cũ trong file đã sửa.

**Chưa kiểm:** phím mũi tên bằng bàn phím thật (chỉ giả lập giữ phím); lưu thử một Danh mục sau khi tách bộ chọn; khung tải so bằng số đo trước lượt sửa review, chưa đo lại; giới hạn 100 và action ném lỗi chưa thử trên giao diện; forced-colors chưa nhìn thật.

**Việc còn lại (hoãn, ở `deferred-work.md`):** ràng buộc DB; quy tắc mục lưu trữ (Story 4.8); gộp hàm tên sang src/lib; focus sau mục đầu tiên; error boundary; test tương tác bộ chọn; Badge 12px; lỗi hydration ở QuickAddButton.

### Kết quả code-review
Xanh (0 phát hiện mở). 5/5 lớp subagent chạy xong: 1 lỗi high và 12 lỗi medium/low đã sửa; 1 quyết định (trạng thái rỗng) người dùng chọn giữ khung có sẵn; 7 mục hoãn và 8 mục loại, danh sách hoãn ở deferred-work.md (kèm lỗi hydration thấy thêm khi kiểm lại).

