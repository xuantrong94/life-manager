Tên file, hàm, component mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- DB: bảng `meal_health_profiles` trong `src/db/schema.ts` và migration mới (sau 0018): `user_id` khóa chính, FK users xóa theo (cascade); `birth_year`, `sex`, `height_cm`, `weight_kg`, `activity_level` cho phép null; `target_kcal` int not null; `target_source` `manual|computed`; `created_at`, `updated_at`. Nên có check: nguồn computed thì năm số đo không null, manual thì null.
- `features/meals/health.ts` (thuần, AD-6): `ACTIVITY_LEVELS` (khóa và hệ số), `HEALTH_LIMITS`, `computeTargetKcal`.
- Zod trong `features/meals/schema.ts`: hợp nhất phân biệt theo cách đặt (`computed` gồm eligible="no" và số đo; `manual` gồm targetKcal). `computed` không nhận targetKcal.
- `queries.ts`: `getHealthProfile(userId)` cho trang; `getTargetKcal(userId)` chỉ trả số hoặc null. Không trả userId.
- `actions.ts`: `saveHealthProfileAction` (upsert theo user), `deleteHealthProfileAction` (xóa theo user); dùng safeAction, ownedBy; không nhận id hồ sơ hay userId từ client.
- Giao diện: `src/app/(site)/meals/health/page.tsx` (kèm khung chờ, lỗi), component `HealthProfileForm`; liên kết trong `RecipeLibrary` hoặc trang /meals. Tabs 2 mục và dropdown 5 mục theo DESIGN.md "Nhóm chọn một"; `FormErrorSummary`; nút Lưu `requiresOnline`; hộp xác nhận dùng Dialog sẵn có.
- Chuỗi ở `vi.ts`; thẻ kết quả dùng token `card-orange`.
- Tài liệu: PRD FR-45, epics.md story 5.9, data-model.md, deferred-work.
- Kiểm thử: Vitest (công thức, giới hạn, schema); test:db (lưu, đổi cách đặt, xóa, cách ly hai tài khoản, từ chối khi eligible không phải "no"); trình duyệt theo mockup.
