---
id: bug-0049
type: bug
epic: "6"
story: "6.11"
title: "Triển khai: sửa lỗi cài thư viện trên bản sạch và viết hướng dẫn deploy Vercel"
description: "pnpm install trên bản sạch lỗi vì dòng esbuild còn là mẫu; đặt esbuild: true và viết tài liệu deploy Vercel + Neon."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: 8b078aab
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: [AR2]
created: 2026-12-01 12:56
closed: 2026-12-01 13:00
closed_by: agent
speckit_dir: specs/051-vercel-install-fix
---

# bug-0049 — Triển khai: sửa lỗi cài thư viện trên bản sạch và viết hướng dẫn deploy Vercel

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
pnpm install trên bản sạch lỗi vì dòng esbuild còn là mẫu; đặt esbuild: true và viết tài liệu deploy Vercel + Neon.

## 2. Yêu cầu thô
"public app với vercel
git@github.com:xuantrong94/life-manager.git" — sau đó chọn lập task: "Tạo task"

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Tái hiện | Bản sạch của commit mới nhất: pnpm install --frozen-lockfile dừng với ERR_PNPM_IGNORED_BUILDS (esbuild), chưa thử trên Vercel. Đúng lỗi cần sửa không? | Đúng lỗi này |
| 1 | Nguyên nhân | pnpm-workspace.yaml còn dòng mẫu "esbuild: set this to true or false" (từ commit feat-0010). Đặt giá trị nào? | true (Recommended) |
| 1 | Phạm vi ảnh hưởng | Ngoài sửa dòng esbuild, task gồm thêm gì (không gồm push, tạo project, nhập biến môi trường)? | Kèm tài liệu deploy (Recommended) |
| 1 | Kiểm thử hồi quy | Kiểm thử hồi quy tới mức nào thì xong? | Bản sạch (Recommended) |
| 2 | Phạm vi ảnh hưởng | Có giữ nguyên sharp: false, unrs-resolver: false, không đổi phiên bản pnpm hay thư viện? | Giữ nguyên (Recommended) |
| 2 | Phạm vi ảnh hưởng | Tài liệu docs/trien-khai-vercel.md (liên kết từ docs/index.md) viết tới đâu? | Đủ để làm theo (Recommended) |
| 2 | Phạm vi ảnh hưởng | Gắn Story 6.11 (AR2); deploy thật và kiểm Safari, Chrome chưa nằm trong task. Đồng ý? | Gắn 6.11 (Recommended) |

## 4. Phân tích và gợi ý
- Tái hiện (2026-12-01, bản `git archive` của commit 46dcffd, pnpm 12.3.4, Node 24.20.0): `pnpm install --frozen-lockfile` thoát mã 1, ERR_PNPM_IGNORED_BUILDS cho esbuild 0.18.20, 0.25.12, 0.28.2.
- Nguyên nhân: `pnpm-workspace.yaml` có dòng mẫu `esbuild: set this to true or false`, thêm ở commit 7ca4753 (feat-0010).
- Đã thử trên bản sao: đổi thành `esbuild: true`, xóa node_modules, cài frozen-lockfile thành công. `next build` (biến môi trường giả) đạt, nhưng chạy trên node_modules của lần cài lỗi, trước khi sửa. Vitest trên bản sạch chưa chạy.
- `esbuild: true` cho phép script cài đặt của esbuild chạy trên máy dev và máy build.
- Rủi ro: chưa thử trên Vercel. Thông tin Vercel hỗ trợ pnpm 12 (issue, PR trên GitHub) còn mâu thuẫn; ENABLE_EXPERIMENTAL_COREPACK=1 là cách phòng ngừa chưa kiểm chứng.
- Build không tự chạy migration; chủ dự án chạy `pnpm db:migrate` với chuỗi kết nối trực tiếp của database production, từ đúng phiên bản được deploy.
- Đăng ký đang mở cho mọi người; giới hạn tần suất của Better Auth trên serverless chưa được kiểm tra. Task chỉ cảnh báo trong tài liệu.
- Story 6.11 chỉ được làm một phần: deploy thật và kiểm trình duyệt (NFR-8, AR11) còn lại.
- Không đổi mã trong src/, schema, DB, giao diện. AD-1…10 không bị tác động. Đối chiếu FR-001…003 với checklist: đều có việc.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

Không có: vercel, deploy, pnpm-workspace, esbuild, migrate, readme ("triển khai" chỉ khớp lẻ từng chữ với mục không liên quan: FR-2, fetchPublicPage, isPublicAddress, isPublicPath)

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `pnpm-workspace.yaml`: `allowBuilds.esbuild: true`; giữ `sharp: false`, `unrs-resolver: false`.
- `docs/trien-khai-vercel.md` (mới), theo thứ tự: (1) push lên GitHub (repo public, nên biết những gì sẽ công khai); (2) tạo project Vercel và database Neon, cùng vùng; (3) biến môi trường DATABASE_URL (loại pooled), BETTER_AUTH_SECRET (tạo mới bằng openssl rand -base64 32), BETTER_AUTH_URL (địa chỉ chính thức), ENABLE_EXPERIMENTAL_COREPACK=1; (4) chạy pnpm db:migrate bằng chuỗi unpooled trước khi dùng; (5) deploy, kiểm đăng ký, đăng nhập, các trang; (6) lưu ý đăng ký tự do và lỗi cài đặt pnpm 12.
- `docs/index.md`: thêm liên kết.
- Đối chiếu tên gói, lệnh với package.json, drizzle.config.ts, .env.example khi viết.
- Không thêm vercel.json; không đổi package.json, pnpm-lock.yaml.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt 8b078aab — nguyên văn người dùng: «duyệt 8b078aab» (2026-12-01 12:56)

## 8. Phạm vi và tiêu chí chấp nhận
- Trên bản sao sạch có thay đổi: `pnpm install --frozen-lockfile` thoát mã 0, không còn ERR_PNPM_IGNORED_BUILDS (FR-001, SC-001).
- Trên cùng bản sao: `next build` (biến môi trường giả) và `vitest run` đạt (SC-001).
- `package.json`, `pnpm-lock.yaml` không đổi; chỉ dòng esbuild đổi trong `pnpm-workspace.yaml` (FR-001).
- `docs/trien-khai-vercel.md` đủ các bước ở mục 6, có liên kết từ `docs/index.md` (FR-002).
- Tài liệu không chứa mật khẩu, khóa hay chuỗi kết nối thật (FR-003).

## 9. Checklist
- [x] pnpm-workspace.yaml: đặt esbuild: true, giữ nguyên dòng khác
- [x] Bản sạch: pnpm install --frozen-lockfile đạt
- [x] Bản sạch: next build và vitest run đạt
- [x] Viết docs/trien-khai-vercel.md, không chứa giá trị bí mật
- [x] Thêm liên kết trong docs/index.md
- [x] package.json, pnpm-lock.yaml không đổi; validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ đổi cấu hình cài đặt và thêm tài liệu

## 11. Nhật ký task
- 2026-12-01 12:56 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-01 12:57 · started · ready → in-progress
- 2026-12-01 13:00 · review · in-progress → review
- 2026-12-01 13:00 · done · Triển khai: sửa dòng esbuild trong pnpm-workspace.yaml để cài thư viện được trên bản sạch; thêm hướng dẫn deploy Vercel + Neon (docs/trien-khai-vercel.md)

## 12. Kết quả và Report
Đã làm: đặt esbuild: true trong pnpm-workspace.yaml; viết docs/trien-khai-vercel.md và thêm liên kết trong docs/index.md. Kiểm thử (2026-12-01, bản git archive của commit 46dcffd, chép đè pnpm-workspace.yaml đã sửa, pnpm 12.3.4, Node 24.20.0): cài frozen-lockfile đạt; pnpm build với biến giả đạt; vitest 27 tệp, 258 test đạt. Build không có DATABASE_URL thì lỗi, đúng như tài liệu ghi. package.json và pnpm-lock.yaml không đổi; validate.py khớp. Lệch kế hoạch: code-review do một agent tự rà trong phiên, không dùng subagent, theo lựa chọn của người dùng. Việc còn lại: chưa push, chưa deploy; các bước trên Vercel, Neon và pnpm 12 trên Vercel chưa chạy thử; phần còn lại của Story 6.11 (deploy thật, kiểm trình duyệt); .env.example bị .gitignore (.env*) nên không có trong repo, dù AR2 nhắc tới; docs/index.md còn câu cũ 'chưa có code ứng dụng'.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát (không subagent, người dùng chọn). Phát hiện 3 thiếu sót trong tài liệu và đã sửa: Preview thiếu DATABASE_URL sẽ lỗi build; BETTER_AUTH_URL chưa biết trước lần deploy đầu; bỏ qua bước export có thể migrate nhầm database máy dev.

