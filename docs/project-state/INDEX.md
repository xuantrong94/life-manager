---
title: Registry hiện trạng dự án (project-state)
status: draft
created: 2026-11-23
---

# Registry hiện trạng dự án (`docs/project-state/`)

Bản mô tả hiện trạng của Life Manager cho **dev và agent**: có gì, nằm ở đâu, do task nào tạo. Dùng để (1) tránh tạo trùng hàm/hằng/route/module, (2) trả lời nhanh mà không quét cả dự án. Mỗi task `done` cập nhật registry; `scripts/work/registry.py check` đối chiếu với `src/`.

## Số liệu
<!-- stats:start -->
_Cập nhật 2026-12-11 19:17 · đóng feat-0106 (script sinh, không sửa tay)._

| Loại | planned | in-progress | partial | active | deprecated | removed | Đang có (không tính removed) |
|---|---|---|---|---|---|---|---|
| Tính năng (`feat:`) | 4 | 0 | 2 | 47 | 0 | 0 | 53 |
| Module (`mod:`) | 3 | 0 | 0 | 17 | 0 | 0 | 20 |
| Component dùng chung (`cmp:`) | 0 | 0 | 0 | 175 | 0 | 5 | 175 |
| Hàm/hook dùng chung (`fn:`) | 4 | 0 | 0 | 318 | 0 | 13 | 322 |
| Hằng số/enum/khóa i18n (`const:`) | 0 | 0 | 0 | 59 | 0 | 2 | 59 |
| Kiểu dùng chung (`type:`) | 0 | 0 | 0 | 32 | 0 | 0 | 32 |
| Trang/API route (`route:`) | 1 | 0 | 0 | 30 | 0 | 0 | 31 |
| Server Action (`act:`) | 0 | 0 | 0 | 102 | 0 | 0 | 102 |
| Bảng DB (`tbl:`) | 1 | 0 | 0 | 37 | 0 | 0 | 38 |
<!-- stats:end -->

`planned` = đã lên kế hoạch/giữ chỗ tên, chưa có code. `active` = có trong mã nguồn. `deprecated` = còn nhưng không dùng cho code mới. `removed` = đã gỡ (giữ dòng để không ai tạo lại nhầm).

## Tra nhanh: câu hỏi → nơi trả lời
| Câu hỏi | Dùng |
|---|---|
| Có bao nhiêu module/tính năng/hàm/route/bảng? | bảng Số liệu ở trên, hoặc `python3 scripts/work/registry.py stats` |
| Đã có hàm/hằng/route cho việc X chưa? | `python3 scripts/work/registry.py find <từ khóa>` (tiếng Việt hoặc tên hàm) |
| Việc X nên đặt ở file nào? | [locations.md](locations.md) |
| Tính năng (FR) nào đã làm xong, task nào làm? | [features.md](features.md) (sinh tự động theo [quy trình](../quy-trinh-task.md), mục Trạng thái FR) hoặc `python3 scripts/work/tasks.py find --fr FR-20` |
| Module/component dùng chung? | [modules.md](modules.md) |
| Hàm, hook dùng chung? | [functions.md](functions.md) |
| Hằng số, enum, khóa i18n? | [constants.md](constants.md) |
| Trang, API route, Server Action? | [routes.md](routes.md) |
| Bảng DB? | [db.md](db.md) |

## Cách dùng
Luật gốc: [constitution](../../.specify/memory/constitution.md) mục VI. Tra trước khi tạo (`registry.py find`); ghi chỉ bằng `registry.py add|update|remove --task <id>` khi task đang `in-progress`; `registry.py check` đối chiếu với `src/`; vị trí file theo [locations.md](locations.md).

## Định dạng một dòng
`id` ổn định (`fn:formatVnd`, `const:…`, `type:…`, `route:/todo`, `act:…`, `mod:…`, `cmp:…`, `tbl:…`, `feat:…`; cùng tên ở nhiều feature thì thêm hậu tố `@feature`, ví dụ `fn:getSummary@finance`, tên export là phần trước `@`) · tên · chữ ký/đường dẫn · mô tả một dòng · file · trạng thái · **Tạo** `<thời gian> · [id-task](liên kết tới file task)` · **Sửa gần nhất** cùng định dạng. Mục `planned` ghi nguồn kế hoạch thay cho task.

Ví dụ ô Tạo: `2026-12-01 09:30 · [feat-0007](đường dẫn tương đối tới file task)`.
