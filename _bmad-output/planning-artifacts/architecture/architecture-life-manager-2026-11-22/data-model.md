---
title: Life Manager — Mô hình dữ liệu
status: draft
created: 2026-11-22
updated: 2026-12-08
companion_of: ARCHITECTURE-SPINE.md
---

# Mô hình dữ liệu

Tài liệu đồng hành của [ARCHITECTURE-SPINE.md](ARCHITECTURE-SPINE.md). Quy ước chung (AD-1, AD-3, AD-4, AD-9):

- Mọi bảng nghiệp vụ có: `id uuid pk`, `user_id` (fk → `users.id`, `on delete cascade`, **not null**), `created_at timestamptz`, `updated_at timestamptz`. Mọi chỉ mục bắt đầu bằng `user_id`. Ngoại lệ cho bảng dùng chung và theo Phòng (AD-1) ghi ở mục 6.
- Tiền: `bigint` (đồng). Ngày: `date`. Thời điểm: `timestamptz` (UTC).
- Tên cột dưới đây là `snake_case` trong DB.

## 1. Bảng chung (Better Auth + hồ sơ)

| Bảng | Cột chính | Ghi chú |
|---|---|---|
| `users` | id, email (unique), name, email_verified, image, created_at, updated_at | Do Better Auth quản lý |
| `sessions` | id, user_id, token, expires_at, ip, user_agent | Better Auth |
| `accounts` | id, user_id, provider, provider_account_id, password_hash | Better Auth (mật khẩu băm) |
| `verifications` | id, identifier, value, expires_at | Better Auth |
| `user_settings` | user_id pk, theme (`system\|light\|dark`, mặc định `system`), created_at, updated_at | FR-3 (bỏ `timezone` và `week_starts_on` vì phiên bản chỉ sử dụng ở Việt Nam, cố định `Asia/Ho_Chi_Minh` và thứ Hai) |

## 2. Lịch (FR-8..12)

**`events`**: title, starts_at timestamptz, ends_at timestamptz null, all_day bool, color text, category text (`schedule\|reminder\|other`), notes text, recurrence (`none\|daily\|weekly\|monthly\|yearly`), recurrence_until date null.
- Chỉ mục: `(user_id, starts_at)`.
- Sự kiện lặp mở rộng khi đọc (AD-6), không lưu từng lần.

## 3. To-do (FR-13..17)

**`todos`**:
- **Đã tạo ở Story 2.1 (`feat-0017`) và Story 2.2 (`feat-0018`):** `id` uuid pk, `user_id` fk → `users.id` (`on delete cascade`), `title` text not null, `due_date` date not null, `due_time` time null, `duration_min` int null, `tag` text null (ví dụ `Routine`), `done` bool not null mặc định `false`, `done_at` timestamptz null, `deleted_at` timestamptz null (xóa mềm để Hoàn tác trong 6 giây khôi phục đúng `id`; mọi truy vấn danh sách loại `deleted_at IS NOT NULL`), `created_at` timestamptz, `updated_at` timestamptz.
- **Sẽ thêm ở Story 2.3–2.4 bằng migration riêng:** `sort_order` int, `repeat` (`none\|daily\|weekly`), `repeat_until` date null.
- **`todo_completions`**: todo_id, date, done_at — hoàn thành theo từng ngày cho Việc lặp (FR-17, Story 2.4). Unique `(todo_id, date)`.
- Chỉ mục: `(user_id, due_date)`.

## 4. Thu chi & hóa đơn (FR-18..25)

- **`fin_accounts`** (Ví): name, kind (`cash\|bank\|other`), archived_at null.
- **`fin_categories`**: name, kind (`income\|expense`), icon, color, archived_at null.
- **`fin_transactions`**: account_id fk, category_id fk, kind (`income\|expense`), amount_vnd bigint **> 0**, date date, note text null, bill_payment_id uuid null (sẽ gắn fk ở Story 3.6), deleted_at timestamptz null (xóa mềm để Hoàn tác trong 6 giây khôi phục đúng `id`).
  - Chỉ mục: `(user_id, date)`, `(user_id, category_id, date)`.
- **`fin_budgets`**: month date (ngày đầu tháng), category_id fk null (null = tổng), limit_vnd bigint. Unique `(user_id, month, category_id)`.
- **`fin_bills`**: name, amount_vnd bigint, recurrence (`weekly\|monthly\|yearly`), next_due date, auto_create_transaction bool, default_category_id fk null, archived_at null.
- **`fin_bill_payments`**: bill_id fk, due_date date, paid_at timestamptz, transaction_id fk null. Unique `(bill_id, due_date)`.
- **`fin_savings_goals`**: name, target_vnd bigint, current_vnd bigint, deadline date null.
- Hóa đơn "quá hạn" = `next_due < hôm nay` và chưa có `fin_bill_payments` cho `next_due`.

## 5. Thói quen (FR-26..33)

- **`habits`**: name, kind (`check\|duration\|count\|progress`), preset (`study\|reading\|custom`), period (`day\|week\|month\|year`), target_value numeric, unit text (`phút`, `lần`, `trang`, `cuốn`…), color text, icon text, show_in_todo bool, archived_at null.
  - Mặc định khi tạo từ mẫu: Học tập = duration, week, 600 phút; Đọc sách = progress, year, 24 cuốn.
- **`habit_logs`**: habit_id fk, date date, value numeric, note text null. Chỉ mục `(user_id, habit_id, date)`.
- **`habit_items`**: habit_id fk, title, status (`todo\|doing\|done`), due_date date null, started_at, finished_at null, pages_read int null, pages_total int null, rating smallint null, author text null, meta jsonb.
  - Học tập: item = Bài tập (dùng `due_date`, `status`). Đọc sách: item = Cuốn sách (dùng `author`, `pages_*`, `rating`).
  - Chỉ mục: `(user_id, habit_id, status)`, `(user_id, due_date)`.
- **`habit_notes`**: habit_id fk, item_id fk null, content text.
- Chuỗi ngày và tiến độ kỳ tính từ `habit_logs` bằng hàm thuần (AD-6), không lưu sẵn.

## 6. Thực đơn (FR-34..36, FR-43..48)

Thiết kế mức kế hoạch; cột, ràng buộc và chỉ mục cụ thể chốt trong task của từng story. Loại truy cập theo AD-1.

- **`meal_recipes`** *(dùng chung; `user_id` là người tạo; cập nhật Story 5.13 migration 0026)*: name, servings int, ingredients jsonb (`[{name, qty null, unit, to_taste bool, kind: main|seasoning}]`), `steps` jsonb (`[{title, text, imageIds}]`), `thumbnail_image_id` uuid null (FK `meal_recipe_images` set null), total_minutes int null, active_minutes int null, effort (`quick|medium|elaborate`), dish_type (`starch|savory|soup|vegetable|one_bowl|snack`), keeps (`keeps|eat_fresh`), tags text[], source_url text null (chống trùng theo link đã chuẩn hóa), copied_from_id fk null, `deleted_at` timestamptz null.
- **`meal_recipe_images`** *(Story 5.13, migration 0026)*: `id` uuid PK, `recipe_id` (FK `meal_recipes` cascade), `data` bytea not null, `thumb` bytea null (320px WebP), `mime` (`image/jpeg|image/png|image/webp`), `width` int, `height` int, `bytes` int (> 0), `created_at` timestamptz; chỉ mục `(recipe_id)`. Truy vấn danh sách công thức không chọn cột bytea.
- **`meal_plans`** *(riêng tư hoặc theo Phòng; Story 5.2 migration 0021, mở rộng Story 5.12 migration 0024)*: `id`, `user_id` (FK `users` cascade), `room_id` (FK `meal_rooms` cascade, null = riêng tư), `week_start` date (CHECK Thứ Hai `isodow = 1`), `mode` (`simple_dinner|simple_morning|complex`), `weekend_complex` bool mặc định true, `people` smallint (1–20), `busy_days` smallint[] (mặc định `{1,2,3,4,5}`), `status` (`draft|approved`), `created_at`, `updated_at`; hai chỉ mục duy nhất một phần `(user_id, week_start) WHERE room_id IS NULL` và `(room_id, week_start) WHERE room_id IS NOT NULL`.
- **`meal_plan_items`** *(Story 5.2, migration 0021)*: `id`, `user_id` (FK `users` cascade), `plan_id` (FK `meal_plans` cascade), `date` date, `slot` (`lunch|dinner|snack`), `recipe_id` (FK `meal_recipes` not null), `servings` smallint (1–100), `cook_group` text null (khóa `"ngày:bữa"` của bữa nấu cho cặp dùng chung), `position` smallint; chỉ mục `(plan_id, date, slot)` và `(user_id)`. Trưa Thứ Hai tự nấu, không nối tối Chủ nhật tuần trước; bữa phụ chỉ xếp tay.
- **`meal_shopping_lists`** *(riêng tư hoặc theo Phòng; Story 5.3 migration 0023, mở rộng Story 5.12 migration 0024)*: `id`, `user_id` (FK `users` cascade), `room_id` (FK `meal_rooms` cascade, null = riêng tư), `name` (1–80 ký tự), `date_from` date, `date_to` date (CHECK `date_to >= date_from` và tối đa 14 ngày), `created_at`, `updated_at`; chỉ mục `(user_id, created_at)` và `(room_id, created_at)`. Tối đa 10 danh sách mỗi phạm vi.
- **`meal_shopping_items`** *(Story 5.3 migration 0023, mở rộng Story 5.12 migration 0024)*: `id`, `user_id` (FK `users` cascade), `list_id` (FK `meal_shopping_lists` cascade), `name`, `name_key`, `qty` numeric null, `unit` text, `group` (`vegetable|meat|seafood|egg_dairy|staple|other`), `source` (`auto|manual`), `bought` bool, `bought_qty` numeric null, `claimed_by` (FK `users` set null), `claimed_at` timestamptz null, `position` smallint; chỉ mục `(list_id, position)` và `(user_id)`.
- **`meal_rooms`** *(theo Phòng; Story 5.12, migration 0024)*: `id`, `owner_id` (FK `users` cascade), `name` (CHECK 1–60 ký tự), `invite_code` text null unique (8 ký tự không có `0/O/1/I`), `invite_expires_at` timestamptz null (7 ngày), `created_at`, `updated_at`; chỉ mục `(owner_id)`. **`meal_room_members`**: `id`, `room_id` (FK `meal_rooms` cascade), `user_id` (FK `users` cascade, **unique** — mỗi người tối đa 1 Phòng), `joined_at`; chỉ mục `(room_id)`. Tối đa 8 thành viên một Phòng.
- **`meal_health_profiles`** *(riêng tư)*: `user_id` (PK, FK `users` cascade), `birth_year`, `sex`, `height_cm`, `weight_kg`, `activity_level`, `target_kcal`, `target_source` (`manual|computed`). Hai cột `allergies`, `diet_restrictions` để sau (chưa thêm ở Story 5.9). Truy vấn trong Phòng chỉ trả `target_kcal`.
- **`meal_ai_attempts`** *(Story 5.10, 5.11; migration 0020, 0022)*: `id`, `user_id` (FK `users` cascade), `kind` (`suggest|plan`, mặc định `suggest`), `created_at`; chỉ mục `(user_id, created_at)`. Mỗi dòng là một lượt hỏi AI khu vực Thực đơn, chỉ để đếm hạn mức chung 10 lượt mỗi 24 giờ; không lưu mục tiêu, nguyên liệu hay kết quả.
- Bảng dinh dưỡng và bảng đổi đơn vị: chờ quyết (Story 5.8).
- Danh sách đi chợ sinh từ Thực đơn đã duyệt: chỉ nguyên liệu `main`, nhân theo `servings` bữa ÷ `servings` công thức, gộp theo `(name chuẩn hóa, unit)`; mục `manual` và mục đã mua không bị ghi đè khi sinh lại.

## 7. Ghi chú (FR-37..39)

- **`notes`**: `id` uuid pk, `user_id` (fk → `users.id`, `on delete cascade`, not null), `title` text not null (1–200 ký tự), `content_md` text not null mặc định `""` (tối đa 20.000 ký tự), `deleted_at` timestamptz null (xóa mềm để Hoàn tác 6 giây khôi phục đúng `id`), `created_at` timestamptz, `updated_at` timestamptz; chỉ mục `(user_id, updated_at)`. `pinned` bool not null mặc định `false` (ghim hoặc bỏ ghim không đổi `updated_at`). Không có cột `color`.
- **`note_tags`**: `id` uuid pk, `user_id` (fk → `users.id`, `on delete cascade`), `note_id` (fk → `notes.id`, `on delete cascade`), `tag` text (1–30 ký tự), `created_at` timestamptz (giữ thứ tự gắn). Unique `(user_id, note_id, lower(tag))`; chỉ mục `(note_id)`. Tối đa 10 thẻ mỗi ghi chú (kiểm ở máy chủ).
- **`quotes`**: `id` uuid pk, `user_id` (fk → `users.id`, `on delete cascade`, not null), `text` text not null (1–500 ký tự), `source` text null (1–100 ký tự), `favorite` bool not null mặc định `false`, `deleted_at` timestamptz null (xóa mềm để Hoàn tác), `created_at` timestamptz (thứ tự hiển thị), `updated_at` timestamptz; chỉ mục `(user_id, created_at)`.
- Tìm kiếm: `ILIKE` trên `title`/`content_md`; thêm chỉ mục `pg_trgm` khi cần (xem Deferred).

## 8. Tìm kiếm & xuất dữ liệu (FR-41, FR-42)

Không có bảng riêng. Tìm kiếm chung gọi `search` của từng feature (Ghi chú, Việc, Sự kiện, Giao dịch, Công thức, Cuốn sách) và gộp kết quả. Công thức được tìm trong thư viện chung, trừ bản đã ẩn. Xuất JSON gom các bảng ở các mục 2–7 theo `user_id` thành một tệp; phần Thực đơn theo phạm vi của FR-42.

## Ô nhập thông minh (FR-49..51)

| Bảng | Cột chính | Ghi chú |
|---|---|---|
| `assistant_ai_attempts` | `id`, `user_id`, `created_at` | Đếm lượt gọi AI, tối đa 50 mỗi 24 giờ; chỉ lưu thời điểm, riêng tư theo `user_id`, không vào tệp xuất. |

Câu nhập, kết quả phân tích và âm thanh không được lưu. Dữ liệu nghiệp vụ được tạo vào các bảng sẵn có ở mục 2–7.

## 9. Quan hệ tóm tắt

```mermaid
erDiagram
  users ||--o{ events : owns
  users ||--o{ todos : owns
  todos ||--o{ todo_completions : has
  users ||--o{ fin_accounts : owns
  fin_accounts ||--o{ fin_transactions : holds
  fin_categories ||--o{ fin_transactions : classifies
  fin_bills ||--o{ fin_bill_payments : paid_by
  fin_bill_payments ||--o| fin_transactions : creates
  users ||--o{ habits : owns
  habits ||--o{ habit_logs : records
  habits ||--o{ habit_items : tracks
  habits ||--o{ habit_notes : annotates
  habit_items ||--o{ habit_notes : annotates
  users ||--o{ meal_recipes : creates
  meal_recipes ||--o{ meal_recipe_images : stores
  users ||--o| meal_health_profiles : has
  users ||--o{ meal_ai_attempts : asks
  meal_rooms ||--o{ meal_room_members : has
  users ||--o{ meal_room_members : joins
  meal_rooms ||--o{ meal_plans : shares
  meal_plans ||--o{ meal_plan_items : contains
  meal_recipes ||--o{ meal_plan_items : used_in
  meal_plans ||--o{ meal_shopping_items : generates
  notes ||--o{ note_tags : tagged
```
