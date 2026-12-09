---
id: feat-0103
type: feat
epic: "8"
story: "8.2"
title: "Mục trong Tóm tắt kết quả chỉ mở trang danh sách"
description: "Bấm một mục vừa ghi thì mở trang danh sách tương ứng (đúng tháng/ngày), không bật biểu mẫu Sửa."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: fc2a7caf
blocked_by: []
blocked_reason: ""
related: [feat-0098:follows]
fr: [FR-49]
phu: []
created: 2026-12-09 10:48
closed: 2026-12-09 10:53
closed_by: agent
speckit_dir: specs/102-summary-open-list
---

# feat-0103 — Mục trong Tóm tắt kết quả chỉ mở trang danh sách

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Bấm một mục vừa ghi thì mở trang danh sách tương ứng (đúng tháng/ngày), không bật biểu mẫu Sửa.

## 2. Yêu cầu thô
đổi userflow, sau khi nhập và ghi thành công, chuyển sang trang danh sách tương ứng chỉ mở trang, không mở modal

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Chuyển trang khi nào: tự chuyển ngay hay khi bấm vào mục? | Khi bấm vào mục |
| 1 | Lỗi và ca biên | Câu ghi nhiều loại thì sao? | Ở lại tóm tắt (Recommended) |
| 1 | Lỗi và ca biên | Có mục chưa ghi được thì sao? | Ở lại menu + (Recommended) |
| 2 | Phạm vi và loại trừ | Thói quen và Ghi chú đang mở trang chi tiết, đổi không? | Về trang danh sách (Recommended) |
| 2 | Phạm vi và loại trừ | Trang đích có cần dòng báo kèm Hoàn tác? | Không cần (Recommended) |
| 2 | Kiểm thử | Kiểm thử thế nào là đủ? | DB test + e2e (Recommended) |
| 3 | Tái sử dụng registry | Chỉ đổi đường dẫn, không tạo hàm hay route mới? | Đúng vậy |
| 3 | Dữ liệu và cách ly người dùng | Không đụng dữ liệu? | Đúng vậy |
| 3 | Phụ thuộc và rủi ro | Không phụ thuộc task khác; Tìm kiếm và Tổng quan vẫn mở modal như cũ? | Đúng vậy |

## 4. Phân tích và gợi ý
- Hiện bấm một mục trong tóm tắt thì trang đích nhận `?edit=<id>` và bật biểu mẫu Sửa; người dùng muốn chỉ xem trang.
- Câu trả lời vòng 1 về nhiều loại và mục thiếu đã đúng với hành vi hiện tại: sau khi gửi luôn ở lại tóm tắt.
- FR-49, FR-51 và EXPERIENCE chỉ yêu cầu "liên kết tới khu vực", nên không phải sửa tài liệu kế hoạch.
- Đổi so với feat-0098/0099 là chủ ý của người dùng, không phải lỗi.
- Rủi ro: sai thì phải tự tìm mục trên trang danh sách; Hoàn tác chỉ còn trước khi rời tóm tắt.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

Không có: tóm tắt, summary, href, liên kết, openSaved (chỉ đổi giá trị href trong runCommandAction, không thêm mục registry)

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `src/features/assistant/actions.ts`: đổi `href` của mục đã ghi: Giao dịch `/finance?tab=transactions&month=YYYY-MM`; Sự kiện `/calendar?date=`; Việc `/todo?date=`; Thói quen `/habits`; Ghi chú `/notes`.
- Không đổi giao diện, chữ, `undo`, luồng ghi hay `?edit=` của các trang (Tìm kiếm, Tổng quan vẫn dùng).
- `openSaved` trong `QuickAddSheet` giữ nguyên (đóng menu rồi `router.replace`).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt fc2a7caf — nguyên văn người dùng: «duyệt fc2a7caf» (2026-12-09 10:48)

## 8. Phạm vi và tiêu chí chấp nhận
- Bấm một mục trong tóm tắt: menu đóng, trang danh sách tương ứng hiện ra, không có hộp thoại nào mở.
- Giao dịch mở đúng tháng; Sự kiện và Việc mở đúng ngày; Thói quen mở `/habits`; Ghi chú mở `/notes`.
- Sau khi gửi vẫn ở lại tóm tắt, Hoàn tác như cũ.
- Đường mở biểu mẫu Sửa từ nơi khác không đổi.

## 9. Checklist
- [x] Đổi href năm loại trong runCommandAction
- [x] pnpm test:db assistant kiểm đủ năm đường dẫn
- [x] e2e: bấm mục thì sang trang, không có hộp thoại
- [x] pnpm test, tsc, lint đạt

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ đổi giá trị đường dẫn, không thêm hay đổi mục registry

## 11. Nhật ký task
- 2026-12-09 10:48 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-09 10:48 · started · ready → in-progress
- 2026-12-09 10:53 · review · in-progress → review
- 2026-12-09 10:53 · done · Mục trong Tóm tắt kết quả chỉ mở trang danh sách, không bật biểu mẫu Sửa

## 12. Kết quả và Report
## Đã làm
- `src/features/assistant/actions.ts`: `href` của mục đã ghi không còn `&edit=<id>` và không còn trang chi tiết: Giao dịch `/finance?tab=transactions&month=`, Sự kiện `/calendar?date=`, Việc `/todo?date=`, Thói quen `/habits`, Ghi chú `/notes`. Bấm "Xem ở …" chỉ mở trang, không bật biểu mẫu Sửa.
- Không đổi giao diện, chữ, Hoàn tác hay luồng ghi; Tìm kiếm và Tổng quan vẫn mở modal như cũ.

## Kiểm chứng
- `pnpm test` 510/510, `tsc --noEmit`, `pnpm lint` sạch; `test:db` assistant 12/12 (kiểm đủ năm đường dẫn).
- e2e 16/16, chạy hai lần liên tiếp, trên bản sao dự án (không tắt server dev đang chạy): thêm 5 ca bấm mục thì chỉ mở trang, không có hộp thoại.

## Lưu ý
- Lớp báo lỗi của Next ở chế độ dev (cảnh báo hydration đã ghi ở deferred-work) cũng là `role=dialog`; test loại nó ra.
- Chưa thử trên điện thoại thật.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát diff: chỉ đổi giá trị href; không đổi undo, giao diện hay luồng ghi; test DB và e2e phủ năm loại

