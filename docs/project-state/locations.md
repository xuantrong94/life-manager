---
title: Bản đồ vị trí chuẩn
status: draft
created: 2026-11-23
---

# Bản đồ vị trí chuẩn: việc gì đặt ở đâu

Nguồn: `ARCHITECTURE-SPINE.md` (Structural Seed, AD-1…10). Mỗi loại việc có **một** nơi đặt. Chưa có vị trí phù hợp thì nêu trong task (mục 6), được người dùng xác nhận, rồi thêm dòng `- cho phép:` ở cuối file này.

| Việc | Đặt ở | Ghi chú |
|---|---|---|
| Tiền VND (định dạng, đọc, tính) | `src/lib/money.ts` | AD-3; không viết hàm tiền ở nơi khác |
| Ngày giờ, múi giờ, đầu tuần | `src/lib/dates.ts` | AD-4; không gọi `new Date()` trong logic nghiệp vụ |
| Kiểu mục gộp (`CalendarItem`, `TodoItem`) | `src/lib/aggregate-types.ts` | AD-5 |
| Chuỗi giao diện tiếng Việt | `src/lib/i18n/vi.ts` | AD-8 |
| Xác thực (`requireUser`, Better Auth) | `src/lib/auth.ts` | AD-1 |
| Kết quả Server Action (`ActionResult`, `ok`, `fail`, `safeAction`) | `src/lib/action-result.ts` | AD-2; xem `docs/khuon-feature.md` |
| Lọc theo chủ sở hữu (`ownedBy`, `ownedById`, `idSchema`) | `src/lib/ownership.ts` | AD-1; không tự viết `eq(bảng.userId, …)` |
| Kết nối DB | `src/lib/db.ts` | |
| Lược đồ DB, migration | `src/db/schema.ts`, `src/db/migrations/` | AD-9; chỉ qua `drizzle-kit generate` |
| Logic nghiệp vụ thuần | `src/features/<khu vực>/logic.ts` | AD-6; có Vitest |
| Truy vấn đọc | `src/features/<khu vực>/queries.ts` | AD-1: `requireUser()` + lọc `user_id` |
| Ghi (Server Action) | `src/features/<khu vực>/actions.ts` | AD-2: Zod kiểm đầu vào |
| Hằng/enum riêng khu vực | `src/features/<khu vực>/constants.ts` | hằng dùng chung nhiều khu vực → nêu trong task để chọn chỗ |
| Schema Zod | `src/features/<khu vực>/schema.ts` | |
| UI dùng chung | `src/components/shared/` | Card, Chip, ProgressBar, QuickAddSheet, EmptyState; dựng trên component nền shadcn nếu có (AD-10) |
| UI nền shadcn | `src/components/ui/` | sinh bằng shadcn, không đăng ký từng cái; tra ở đây trước khi tự viết (AD-10) |
| Trang | `src/app/(site)/<khu vực>/page.tsx`, `src/app/(auth)/…` | |
| API route | `src/app/api/…/route.ts` | chỉ khi cần (auth, xuất JSON) |
| Class trạng thái active dùng chung (`pillStateClass`, ring offset) | `src/lib/active-style.ts` | DESIGN.md "Trạng thái active"; hàm thuần có Vitest |
| Gộp tên lớp CSS (`cn`) | `src/lib/cn.ts` | alias shadcn (`components.json`); không dùng `utils.ts` |
| Tài nguyên tĩnh (ảnh, banner) | `public/<khu vực>/` | ví dụ `public/auth/banner-wide.webp`; WebP, khai báo width/height, kèm `next/image` |
| Dữ liệu điều hướng (`NAV_ITEMS`, `isActive`) | `src/lib/navigation.ts` | một nơi cho tab bar, thanh bên và /more |
| Toast và thông báo (`notifyInfo`, `notifyUndo`, `notifyOffline`) | `src/lib/notify.ts` | bọc Sonner; AppToaster ở layout gốc |
| Trạng thái tiến độ (`progressState`) | `src/lib/progress.ts` | hàm thuần có Vitest |
| Lựa chọn menu thêm nhanh (`QUICK_ADD_ITEMS`) | `src/lib/quick-add.ts` | biểu mẫu thật ở các story sau |
| Test | `tests/unit`, `tests/e2e` hoặc cạnh file (`*.test.ts`) | |

Khu vực: `calendar`, `todo`, `finance`, `habits`, `meals`, `notes`, `dashboard`, `search`, `settings` (tên tiếng Anh trong code).

## Tên bị cấm trong `src/`
Thư mục hoặc file tên `utils`, `util`, `helpers`, `helper`, `common`, `misc`, `lib2`, `shared-utils`. `registry.py check` báo lỗi nếu gặp (trừ khi có dòng `- cho phép:` bên dưới).

## Vị trí được thêm sau (cần task + xác nhận)
<!-- Mỗi dòng: `- cho phép: src/<đường dẫn>` kèm lý do và task. Hiện chưa có. -->
