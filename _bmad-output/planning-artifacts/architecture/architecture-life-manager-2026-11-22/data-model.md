---
title: Life Manager — Mô hình dữ liệu
status: draft
created: 2026-11-22
updated: 2026-11-22
companion_of: ARCHITECTURE-SPINE.md
---

# Mô hình dữ liệu

Tài liệu đồng hành của [ARCHITECTURE-SPINE.md](ARCHITECTURE-SPINE.md). Quy ước chung (AD-1, AD-3, AD-4, AD-9):

- Mọi bảng nghiệp vụ có: `id uuid pk`, `user_id` (fk → `users.id`, `on delete cascade`, **not null**), `created_at timestamptz`, `updated_at timestamptz`. Mọi chỉ mục bắt đầu bằng `user_id`.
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

## 6. Thực đơn (FR-34..36)

- **`meal_recipes`**: name, ingredients jsonb (`[{name, qty, unit}]`), steps text, minutes int null, tags text[].
- **`meal_plans`**: date date, slot (`breakfast\|lunch\|dinner\|snack`), recipe_id fk null, free_text text null, done bool. Unique `(user_id, date, slot)`. Check: `recipe_id` hoặc `free_text` phải có.
- **`meal_shopping_items`**: week_start date, name, qty numeric null, unit text null, bought bool, source (`generated\|manual`).
- Danh sách đi chợ sinh từ `meal_plans.recipe.ingredients` của tuần, gộp theo `(name chuẩn hóa, unit)`; mục `manual` không bị ghi đè khi sinh lại.

## 7. Ghi chú (FR-37..39)

- **`notes`**: title, content_md text, pinned bool, color text null.
- **`note_tags`**: note_id fk, tag text. Unique `(note_id, tag)`.
- **`quotes`**: text, source text null, favorite bool.
- Tìm kiếm: `ILIKE` trên `title`/`content_md`; thêm chỉ mục `pg_trgm` khi cần (xem Deferred).

## 8. Tìm kiếm & xuất dữ liệu (FR-41, FR-42)

Không có bảng riêng. Tìm kiếm chung gọi `search` của từng feature (Ghi chú, Việc, Sự kiện, Giao dịch, Công thức, Cuốn sách) và gộp kết quả. Xuất JSON gom mọi bảng ở các mục 2–7 theo `user_id` thành một tệp.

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
  meal_recipes ||--o{ meal_plans : used_in
  notes ||--o{ note_tags : tagged
```
