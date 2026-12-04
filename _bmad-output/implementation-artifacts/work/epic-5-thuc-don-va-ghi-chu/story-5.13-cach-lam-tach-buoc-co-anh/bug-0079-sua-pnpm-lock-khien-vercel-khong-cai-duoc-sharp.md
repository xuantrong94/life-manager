---
id: bug-0079
type: bug
epic: "5"
story: "5.13"
title: "Sửa pnpm-lock khiến Vercel không cài được sharp"
description: "Vercel build lỗi không tìm thấy sharp do lockfile ghi sai phiên bản; sửa một dòng và thêm test kiểm lockfile."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: 38e7b31e
blocked_by: []
blocked_reason: ""
related: [feat-0076:fixes]
fr: [FR-34, FR-43]
phu: []
created: 2026-12-04 07:53
closed: 2026-12-04 07:55
closed_by: agent
speckit_dir: specs/077-bug-sharp-lockfile
---

# bug-0079 — Sửa pnpm-lock khiến Vercel không cài được sharp

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Vercel build lỗi không tìm thấy sharp do lockfile ghi sai phiên bản; sửa một dòng và thêm test kiểm lockfile.

## 2. Yêu cầu thô
lỗi khi build ở vercel
./src/features/meals/images.ts:3:1
Error: Module not found: Can't resolve 'sharp'

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Tái hiện | Lỗi "Can't resolve 'sharp'" tái hiện được bằng cài sạch frozen-lockfile. Phía bạn lỗi xảy ra thế nào? | Vercel build main |
| 1 | Nguyên nhân | pnpm-lock.yaml (commit e163f37) ghi sharp thiếu đuôi (@types/node@20.19.43) nên sharp không được cài. Bạn ghi nhận thế nào? | Đồng ý nguyên nhân |
| 2 | Phạm vi ảnh hưởng | Bug task sửa lockfile sharp nên gồm gì? | Sửa một dòng + test (Recommended) |
| 2 | Kiểm thử hồi quy | Kiểm hồi quy thế nào trước khi đóng task? | Cài sạch + build (Recommended) |
| 2 | Phạm vi ảnh hưởng | Sửa xong, bạn muốn làm đến đâu để Vercel build lại? | Commit và push (Recommended) |

## 4. Phân tích và gợi ý
- Tái hiện: cài sạch `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` của HEAD bằng pnpm 12.3.4 `--frozen-lockfile --ignore-scripts`: lệnh báo xong nhưng `require('sharp')` báo `Cannot find module 'sharp'`.
- Nguyên nhân: commit e163f37 thêm `sharp` vào `importers` với `version: 0.35.5`, trong khi `snapshots` chỉ có `sharp@0.35.5(@types/node@20.19.43)`.
- Bản thử đã sửa đúng dòng đó: `require('sharp')` chạy được (macOS; chưa thử trên Linux của Vercel).
- Local không lỗi, nhiều khả năng vì `node_modules` có sẵn liên kết đúng.
- Rủi ro: sau khi cài được `sharp`, `next build` trên Vercel có thể lộ lỗi khác chưa thấy.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

Không có: sharp, lockfile, pnpm

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `pnpm-lock.yaml`, mục `importers` → `.` → `dependencies` → `sharp`: đổi `version: 0.35.5` thành `version: 0.35.5(@types/node@20.19.43)`. Không đổi dòng nào khác.
- Thêm `tests/unit/lockfile.test.ts`: đọc `pnpm-lock.yaml`, mỗi dependency và devDependency trong `importers` phải có mục tương ứng trong `snapshots` (bỏ qua `link:`, `file:`; xử lý alias). Không thêm thư viện.
- Không đổi `package.json`, `pnpm-workspace.yaml` (giữ `sharp: false`), mã nguồn trong `src/`.
- Đóng task xong: commit đúng các file của bug này và push `origin/main`.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt 38e7b31e — nguyên văn người dùng: «duyệt 38e7b31e» (2026-12-04 07:53)

## 8. Phạm vi và tiêu chí chấp nhận
- **Cho** bản sạch, **khi** chạy `pnpm install --frozen-lockfile`, **thì** `require('sharp')` chạy được.
- **Cho** bản sạch đã cài, **khi** chạy `next build`, **thì** thành công, không còn `Can't resolve 'sharp'`.
- **Cho** lockfile cũ (thiếu đuôi), **khi** chạy test mới, **thì** test đỏ và nêu tên `sharp`; lockfile đã sửa thì xanh.
- Phạm vi loại trừ: không nâng phiên bản thư viện, không đổi cấu hình build.

## 9. Checklist
- [x] Test lockfile đỏ trên lockfile hiện tại
- [x] Sửa dòng version của sharp trong pnpm-lock.yaml; test xanh
- [x] Cài sạch frozen-lockfile ở thư mục tạm và nạp được sharp
- [x] next build trên bản sạch thành công
- [x] Vitest toàn bộ xanh
- [x] registry.py check xanh (không đổi registry)

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ sửa lockfile và thêm test

## 11. Nhật ký task
- 2026-12-04 07:53 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-04 07:53 · started · ready → in-progress
- 2026-12-04 07:55 · review · in-progress → review
- 2026-12-04 07:55 · done · Sửa pnpm-lock.yaml khiến Vercel không cài được sharp; thêm test kiểm lockfile

## 12. Kết quả và Report
- Đã làm: sửa `version` của `sharp` trong `importers` của `pnpm-lock.yaml` thành `0.35.5(@types/node@20.19.43)`; thêm `tests/unit/lockfile.test.ts`.
- Kiểm thử: test mới đỏ trên lockfile cũ (nêu `sharp@0.35.5`), xanh sau khi sửa. Bản sạch ở thư mục tạm: `pnpm install --frozen-lockfile` đạt, `require('sharp')` chạy được, `pnpm build` đạt (biến môi trường giả, không có database). Vitest 338/338 đạt; `registry.py check` xanh.
- Rà soát: agent tự đọc diff (một dòng lockfile và một file test), không dùng reviewer phụ; không còn phát hiện.
- Lệch kế hoạch: không.
- Việc còn lại: theo dõi Vercel build sau khi push; bản sạch chạy trên macOS, chưa kiểm trên Linux.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát diff: 1 dòng lockfile và 1 file test, không có phát hiện

