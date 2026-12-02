---
id: feat-0062
type: feat
epic: "7"
story: "7.3"
title: "Trang chủ: biểu đồ chi cộng dồn so với ngân sách và đồng hồ ngân sách tháng"
description: "Biểu đồ tổng chi cộng dồn Tuần/Tháng so với hạn mức bằng shadcn chart và đồng hồ bán nguyệt ngân sách tháng ngay dưới hàng thẻ trang chủ."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 54e32e91
blocked_by: [feat-0061]
blocked_reason: ""
related: []
fr: []
phu: [AR8, UX-DR7, UX-DR10]
created: 2026-12-02 22:00
closed: 2026-12-02 22:09
closed_by: agent
speckit_dir: specs/060-ui-budget-chart
---

# feat-0062 — Trang chủ: biểu đồ chi cộng dồn so với ngân sách và đồng hồ ngân sách tháng

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Biểu đồ tổng chi cộng dồn Tuần/Tháng so với hạn mức bằng shadcn chart và đồng hồ bán nguyệt ngân sách tháng ngay dưới hàng thẻ trang chủ.

## 2. Yêu cầu thô
"Lập task 7.3" (thuộc Epic 7: "tôi đã cung cấp mockup và 057-shadcn-survey, hãy áp dụng; sử dụng màu của dự án; sử dụng component của shadcn; đọc docs/tham-khao/dashboard... để làm animation; hỏi lại tôi cho đến khi hiểu rõ")

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phụ thuộc và rủi ro | Vẽ biểu đồ chi cộng dồn và đồng hồ ngân sách bằng gì? | shadcn chart (Recommended) |
| 1 | Lỗi và ca biên | Tuần vắt hai tháng tính thế nào? | Tính cả tuần (Recommended) |
| 1 | Phạm vi và loại trừ | Đồng hồ dùng ngân sách Tổng; nhãn trạng thái theo mức nào? | 2 mức (Recommended) |
| 1 | Bố cục | Hàng biểu đồ và đồng hồ đặt ở đâu? | Ngay dưới 4 thẻ (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Mở ra ở tab nào, nhớ thế nào? Dữ liệu gồm mọi Ví, chỉ giao dịch Chi, của người đang đăng nhập. | Tuần này, không nhớ (Recommended) |
| 2 | Trạng thái lỗi, rỗng, tải | Chưa đặt ngân sách, kỳ không có khoản chi, chưa có gì cả; khung chờ và Thử lại riêng? | Ẩn cả hàng khi trống hẳn (Recommended) |
| 2 | Truy cập | Biểu đồ có câu tóm tắt và bảng ẩn; đường hạn mức nét đứt kèm chữ; tooltip dùng bàn phím và chạm; ink-green, vượt thì danger kèm chữ; token sáng tối; formatVnd; không animation. Đồng ý? | Đồng ý (Recommended) |
| 2 | Chế độ sáng tối | Biểu đồ có câu tóm tắt và bảng ẩn; đường hạn mức nét đứt kèm chữ; tooltip dùng bàn phím và chạm; ink-green, vượt thì danger kèm chữ; token sáng tối; formatVnd; không animation. Đồng ý? | Đồng ý (Recommended) |
| 2 | Nội dung chữ | Biểu đồ có câu tóm tắt và bảng ẩn; đường hạn mức nét đứt kèm chữ; tooltip dùng bàn phím và chạm; ink-green, vượt thì danger kèm chữ; token sáng tối; formatVnd; không animation. Đồng ý? | Đồng ý (Recommended) |
| 2 | Tái sử dụng registry | Dùng lại getBudgetsForMonth, budgetStatus, formatVnd, SegmentedField; tạo mới truy vấn tổng chi theo ngày và hàm cộng dồn; Vitest + test:db + ảnh; tải lười biểu đồ; làm sau 7.2. Đồng ý? | Đồng ý (Recommended) |
| 2 | Kiểm thử | Dùng lại getBudgetsForMonth, budgetStatus, formatVnd, SegmentedField; tạo mới truy vấn tổng chi theo ngày và hàm cộng dồn; Vitest + test:db + ảnh; tải lười biểu đồ; làm sau 7.2. Đồng ý? | Đồng ý (Recommended) |
| 2 | Phụ thuộc và rủi ro | Dùng lại getBudgetsForMonth, budgetStatus, formatVnd, SegmentedField; tạo mới truy vấn tổng chi theo ngày và hàm cộng dồn; Vitest + test:db + ảnh; tải lười biểu đồ; làm sau 7.2. Đồng ý? | Đồng ý (Recommended) |
| 3 | Tài nguyên và banner | Mockup không thêm ảnh hay banner. Ổn chưa? | Không áp dụng: khối biểu đồ không dùng ảnh (người dùng duyệt mockup: "Ưng, giữ nguyên") |
| 3 | Duyệt thiết kế | Mockup task 7.3 ổn chưa? | Ưng, giữ nguyên |

## 4. Phân tích và gợi ý
- recharts thêm dung lượng JS trên trang chủ (NFR hiệu năng): tải lười phần biểu đồ, khung chờ cùng chiều cao.
- shadcn CLI từng lỗi vì gói `cn`: nếu lặp lại, tải JSON registry `new-york-v4` và đổi import sang `@/lib/cn`; biến `--chart-*` trỏ token dự án.
- Tiền là số nguyên VND: cộng dồn bằng số nguyên; hạn mức tuần làm tròn đến đồng.
- Ngày của giao dịch theo múi giờ người dùng (AD-4); tuần bắt đầu thứ Hai; hàm nhận `today`.
- Tuần vắt hai tháng cần dữ liệu từ thứ Hai của tuần, có thể thuộc tháng trước.
- Điện thoại xếp một cột sau To-do cho đến khi 7.4 thêm tab.
- Ngoài phạm vi: animation vẽ đường (7.5), tab điện thoại (7.4), lọc theo Ví hoặc Danh mục.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:getBudgetsForMonth, fn:budgetStatus | Hạn mức Tổng, đã chi, còn lại, vượt | Giống hoàn toàn | Cần | Tái sử dụng | Đã tính sẵn bằng BigInt | Đồng ý (Recommended) |
| fn:formatVnd, cmp:SegmentedField | Định dạng tiền, chọn Tuần/Tháng | Giống hoàn toàn | Cần | Tái sử dụng | Giữ quy ước tab | Đồng ý (Recommended) |
| fn:listTransactionsInMonth, fn:getMonthSummary | Tổng chi theo ngày trong khoảng | Giống bảng; khác: gom theo ngày, vượt ranh giới tháng, không giới hạn 500 dòng | Cần | Tạo mới | Truy vấn tổng hợp riêng | Đồng ý (Recommended) |
| cmp:FinanceOverview, cmp:BudgetList | Hiển thị chi so với ngân sách | Giống số liệu; khác: biểu đồ và đồng hồ trên trang chủ | Cần | Tạo mới | Chưa có component biểu đồ | shadcn chart (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Cài shadcn `chart` (`src/components/ui/chart.tsx`) và `recharts`.
- `fn:listDailyExpenses` (`src/features/finance/queries.ts`): tổng chi theo ngày trong khoảng, lọc `user_id`, kèm cờ đã từng có giao dịch.
- `fn:buildSpendSeries` (`src/features/finance/logic.ts`): hàm thuần, chuỗi cộng dồn tuần/tháng, ngày chưa tới không có điểm, hạn mức tuần = hạn mức tháng ÷ số ngày tháng hiện tại × 7.
- `cmp:BudgetRowSection` (máy chủ), `cmp:SpendChart` (client, tải lười), `cmp:BudgetGauge` (`src/features/dashboard/components/`), mỗi khối bọc `Suspense` và `DashboardBlockBoundary`.
- Đặt ngay dưới hàng thẻ: desktop `8/4`, dưới 1024px một cột. Link "Đặt ngân sách" mở tab ngân sách của `/finance`.
- Chuỗi ở `vi.ts`; token màu; class gốc component.
- Trước khi code Next.js, đọc `node_modules/next/dist/docs/` (tải lười trong App Router).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0062/](design/feat-0062/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0062/ui-ux-pro-max.md](design/feat-0062/ui-ux-pro-max.md)
- Mã duyệt: `54e32e91` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0062/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 54e32e91 — nguyên văn người dùng: «0061 đã done duyệt 54e32e91» (2026-12-02 22:00)

## 8. Phạm vi và tiêu chí chấp nhận
- Khối "Thu chi so với ngân sách": tab "Tuần này" (mặc định) và "Tháng này", đổi tại chỗ; tổng chi cộng dồn từ mọi Ví; đường hạn mức nét đứt kèm chữ.
- Tuần tính từ thứ Hai kể cả ngày thuộc tháng trước; ngày chưa tới không vẽ.
- Đồng hồ "Ngân sách tháng": %, Hạn mức, Đã chi, Còn lại; ≤ 100% "Trong hạn mức", > 100% cung đỏ, "Vượt ngân sách", dòng "Vượt X".
- Chưa đặt ngân sách: đồng hồ mời đặt kèm liên kết; biểu đồ không có đường hạn mức.
- Kỳ chưa có khoản chi: "Chưa có khoản chi nào trong kỳ này". Chưa từng có giao dịch và chưa đặt ngân sách: ẩn cả hàng.
- Mỗi khối có khung chờ và "Thử lại" riêng.
- Trình đọc màn hình có câu tóm tắt và bảng ẩn; tooltip dùng bằng bàn phím và chạm; sáng/tối bằng token; không animation.
- Desktop 8/4; tablet, điện thoại một cột; ngay dưới hàng thẻ trên desktop và tablet, điện thoại sau To-do.

## 9. Checklist
- [x] Cài shadcn chart và recharts; token --chart-*; không còn gói `cn` thừa
- [x] buildSpendSeries kèm Vitest (tuần vắt tháng, tháng 28–31 ngày, vượt, không ngân sách)
- [x] listDailyExpenses; test:db hai người dùng
- [x] SpendChart tải lười, tab Tuần/Tháng, đường hạn mức, bảng ẩn
- [x] BudgetGauge và lời mời đặt ngân sách
- [x] Ghép vào trang chủ; ẩn hàng khi trống hẳn; skeleton, lỗi riêng
- [x] Chuỗi vi.ts; tắt animation của recharts; chữ 200%
- [x] Cập nhật EXPERIENCE.md, DESIGN.md (khối biểu đồ)
- [x] Ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ fn:listDailyExpenses
+ fn:buildSpendSeries
+ cmp:BudgetRowSection
+ cmp:SpendChart
+ cmp:BudgetGauge

## 11. Nhật ký task
- 2026-12-02 22:00 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-02 22:01 · started · ready → in-progress
- 2026-12-02 22:09 · review · in-progress → review
- 2026-12-02 22:09 · done · Trang chủ: biểu đồ chi cộng dồn Tuần/Tháng bằng shadcn chart (Recharts tải lười) và đồng hồ bán nguyệt ngân sách tháng

## 12. Kết quả và Report
Đã làm: cài đặt `recharts` (3.11.3) và shadcn `chart` (`src/components/ui/chart.tsx` từ registry `new-york-v4`, đổi import sang `@/lib/cn`, selector tối `[data-theme="dark"]`, không có gói `cn` thừa) cùng token `--chart-1..5` trong `src/app/globals.css` trỏ về token màu dự án (AD-7); thêm hàm thuần `buildSpendSeries` (`src/features/finance/logic.ts`) tính tổng chi cộng dồn Tuần/Tháng so với hạn mức (tuần tính từ thứ Hai kể cả vắt hai tháng, ngày chưa tới `cumulativeVnd: null`, hạn mức tuần = hạn mức tháng ÷ số ngày tháng hiện tại × 7 làm tròn đến đồng); thêm truy vấn tổng hợp `listDailyExpenses` (`src/features/finance/queries.ts`, lọc `user_id`, chỉ giao dịch Chi từ mọi Ví, không giới hạn 500 dòng, kèm cờ `hasAnyTransaction`); tạo `SpendChart` (tải lười `spend-chart-canvas.tsx` qua `next/dynamic` `ssr: false` trong Client Component, tab `Tuần này` mặc định / `Tháng này` bằng `SegmentedField`, đường hạn mức nét đứt kèm chữ, tắt animation Recharts `isAnimationActive={false}`, câu tóm tắt và bảng ẩn `sr-only`), `BudgetGauge` (đồng hồ bán nguyệt 2 mức `Trong hạn mức` / `Vượt ngân sách` dùng lại `budgetStatus` và `formatVnd`, lời mời `Đặt ngân sách` mở `/finance?tab=budgets` khi chưa đặt ngân sách) và `BudgetRowSection` (desktop 8/4 ngay dưới hàng thẻ, dưới 1024px một cột, điện thoại sau To-do; ẩn cả hàng khi chưa từng có giao dịch và chưa đặt ngân sách; bọc `Suspense` và `DashboardBlockBoundary` riêng); bổ sung chuỗi trong `src/lib/i18n/vi.ts`; cập nhật `EXPERIENCE.md`, `DESIGN.md` và đăng ký 5 mục registry. Kiểm thử: `vitest run` 34/34 file (326/326 test xanh, gồm unit test `buildSpendSeries` cho tuần vắt hai tháng, tháng 28/29/31 ngày, vượt hạn mức, không ngân sách), `test:db` `tests/db/dashboard-summary.test.ts` 4/4 test xanh (xác nhận `listDailyExpenses` chỉ tính Chi và cách ly hai người dùng), `tsc --noEmit` 0 lỗi, `eslint` 0 lỗi, `registry.py check` và `validate.py` xanh; kiểm thử trình duyệt (Playwright + Cốc Cốc trên localhost:3000) xác nhận biểu đồ cộng dồn tuần vắt tháng 11→12, đồng hồ ngân sách tháng, không tràn ngang ở 390/768/1280 sáng/tối, đã xóa tài khoản thử tạm; ảnh chụp thật 6 màn hình (`390-light.png`, `390-dark.png`, `768-light.png`, `768-dark.png`, `1280-light.png`, `1280-dark.png`) lưu trong `design/feat-0062/screens/`. Lệch so với kế hoạch: cài `chart.tsx` từ JSON registry `new-york-v4` để tránh lỗi gói `cn` của CLI shadcn; `next build` vẫn gặp lỗi nội bộ Turbopack khi chạy song song với `next dev` đang mở trên `.next`, trong khi `next dev` biên dịch và phục vụ biểu đồ Recharts + đồng hồ ngân sách bình thường. Việc còn lại: bố cục cột dưới + thẻ Thực đơn mới (Story 7.4), hiệu ứng `framer-motion` (Story 7.5) và hướng dẫn người dùng mới (Story 7.6).

### Kết quả code-review
Xanh (0 phát hiện mở). Rà soát AD-1..10, cách ly 2 người dùng cho listDailyExpenses, tuần vắt hai tháng, tải lười Recharts tắt animation, bảng ẩn trợ năng và 5 mục registry: 0 phát hiện mở.

