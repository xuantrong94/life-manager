---
title: Khảo sát component chưa dùng shadcn
status: draft
created: 2026-12-02
---

# Khảo sát component chưa dùng shadcn

Cách khảo sát: quét tĩnh mọi file `.tsx` trong `src/` (trừ `src/components/ui/`) theo thẻ HTML viết tay và `role=`, rồi đọc thuộc tính từng chỗ. Số đếm là xấp xỉ theo regex, chưa kiểm trên trình duyệt. Phần khung tự viết bằng `div` (thẻ, skeleton) chỉ rà ở `components/shared/`.

Đã có trong `src/components/ui/`: badge, button, dialog, drawer, dropdown-menu, input, label, radio-group, tabs, textarea.

Theo AD-10, mã viết tay đã có chỉ được chuyển khi có task yêu cầu.

## A. Ô nhập biểu mẫu (nên chuyển trước)

| Nhóm | shadcn thay thế | Cần cài | Số chỗ | File |
|---|---|---|---|---|
| `input` text/date/time/number và `label` | `input`, `label` | không | 30 input / 12 file | `TodoSheet` (5), `RepeatField` (1), `EventSheet` (6), `TransactionSheet` (3), `BillSheet` (4), `BillPaySheet` (2), `GoalSheet` (4), `GoalContributeSheet` (1), `BudgetSheet` (1), `CategorySheet` (1), `WalletSheet` (1), `ProfileForm` (1) |
| `select` | `native-select` hoặc `select` | có | 4 / 3 file | `FinanceFilters` (2), `BillPaySheet` (1), `IngredientCalorie` (1) |
| `input type="checkbox"` | `checkbox` | có | 5 / 4 file | `TodoCheckbox`, `RecipeSheet`, `PlanCreateSheet`, `AiDraftSheet` (2) |
| nút `role="checkbox"` | `checkbox` | có | 1 | `ShoppingListView` |
| nút `role="switch"` | `switch` | có | 1 | `EventSheet` |
| nhóm `role="radio"` tự viết | `radio-group` hoặc `toggle-group` | `toggle-group`: có | 3 file | `TransactionSheet`, `BudgetSheet`, `BillPaySheet` |

## B. Nút viết tay

Khoảng 50 thẻ `<button>`, gồm cả nút mang `role` radio/checkbox/switch ở mục A.

| Nhóm | shadcn thay thế | File |
|---|---|---|
| Nút mở menu "⋯" và nút biểu tượng 44px | `Button` (`variant="ghost"`, cỡ icon) | `TodoRowMenu`, `EventRowMenu`, `TransactionRowMenu`, `WalletList`, `CategoryList`, `BudgetList`, `BillList`, `GoalList`, `HabitItems`, `RecipeDetail`, `ShoppingListsView`, `ShoppingListView`, `PlanWeekGrid`, `Sheet` (nút đóng), `PasswordField` |
| Vùng chạm cả hàng hoặc ô | `Button` hoặc giữ nguyên (ghi lý do) | `TodoRow`, `EventList`, `TransactionList`, `WalletList`, `CategoryList`, `BillList`, `GoalList`, `HabitHeatmap`, `PlanWeekGrid`, `PlanRecipePicker`, `AiDraftSheet` |
| Nút chữ, nút nổi, nút trong điều hướng | `Button` | `QuickAddButton` (2), `QuickAddSheet`, `SideNav`, `more/page.tsx`, `RecipeSheet`, `AiDraftSheet`, `TransactionSheet`, `BillList`, `GoalList` |
| Chip lọc | `toggle` / `toggle-group` hoặc giữ nguyên | `Chip` |
| Nút mở menu của Segmented | đã dùng Radix và `dropdown-menu`; có thể giữ | `Segmented` |

## C. Khối hiển thị

| Nhóm | shadcn thay thế | File |
|---|---|---|
| `details`/`summary` | `collapsible` hoặc `accordion` | `CalorieCard`, `IngredientCalorie`, `ShoppingListView` |
| Thanh tiến độ tự viết | `progress` | `ProgressBar`, `TodoTodayBlock` |
| Hộp xác nhận dựng trên `Dialog` + `role="alertdialog"` | `alert-dialog` | `Sheet`, `AiDraftSheet`, `MealPlanView`, `ShoppingListView`, `RecipeSheet`; nên xem cả `ConfirmDangerDialog` |
| Thẻ, skeleton, trạng thái rỗng | `card`, `skeleton`, `empty` | `Card`, `Skeleton`, `EmptyState` |
| Khối lỗi và banner `role="alert"`/`status` | `alert` | `FormErrorSummary`, `OfflineBanner`, `DashboardBlockError`, lỗi dưới ô nhập ở các sheet |
| `<hr>` | `separator` | `SideNav` |

## D. Đề xuất giữ nguyên

- `input type="hidden"` ở `auth-form` (ngoại lệ AD-10).
- `TabBar`, `SideNav` và các tab điều hướng bằng `Link` (AD-10: điều hướng URL vẫn dùng `Link`).
- `CalendarGrid`, `HabitHeatmap`, lưới tuần: shadcn không có component tương đương đúng.
- `AppToaster` (đã dùng `sonner`), `ColorPicker`, `IconPicker` (đã dựng trên `radio-group`).

## Đề xuất Epic 7 — Chuẩn hóa giao diện theo shadcn

| Story | Nội dung | Ghi chú rủi ro |
|---|---|---|
| 7.1 | `input` và `label` ở các sheet (mục A, dòng 1) | Ít rủi ro nhất, không cài thêm; ô date/time giữ kiểu native |
| 7.2 | `select`, `checkbox`, `switch`, nhóm radio | `TodoCheckbox` có chặn khi mất mạng và chế độ chỉ đọc |
| 7.3 | Nút viết tay sang `Button` | Nhiều file; giữ vùng chạm ≥ 44px |
| 7.4 | `alert-dialog`, `collapsible`, `progress` | Giữ tiêu điểm, Esc, `role="progressbar"` (UX-DR3, UX-DR7) |
| 7.5 | `card`, `skeleton`, `alert`, `separator` | Dễ lệch hình ảnh; lợi ích thấp nhất |
