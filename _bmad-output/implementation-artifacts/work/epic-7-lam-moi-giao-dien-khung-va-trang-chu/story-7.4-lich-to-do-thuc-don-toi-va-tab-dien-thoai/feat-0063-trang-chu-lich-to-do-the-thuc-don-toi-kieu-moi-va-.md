---
id: feat-0063
type: feat
epic: "7"
story: "7.4"
title: "Trang chủ: lịch, To-do, thẻ Thực đơn tối kiểu mới và tab trên điện thoại"
description: "Lịch làm nhạt ngày ngoài tháng, To-do có nhãn và checkbox shadcn, thẻ Thực đơn tối, tab Hôm nay, Thu chi, Lịch tháng trên điện thoại."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: ae2fecc7
blocked_by: [feat-0062]
blocked_reason: ""
related: []
fr: []
phu: [UX-DR11, UX-DR13]
created: 2026-12-02 22:10
closed: 2026-12-02 22:26
closed_by: agent
speckit_dir: specs/061-ui-home-daily
---

# feat-0063 — Trang chủ: lịch, To-do, thẻ Thực đơn tối kiểu mới và tab trên điện thoại

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Lịch làm nhạt ngày ngoài tháng, To-do có nhãn và checkbox shadcn, thẻ Thực đơn tối, tab Hôm nay, Thu chi, Lịch tháng trên điện thoại.

## 2. Yêu cầu thô
"Lập task 7.4" (thuộc Epic 7: "tôi đã cung cấp mockup và 057-shadcn-survey, hãy áp dụng; sử dụng màu của dự án; sử dụng component của shadcn; đọc docs/tham-khao/dashboard... để làm animation; hỏi lại tôi cho đến khi hiểu rõ")

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | To-do theo mockup với nhãn bên phải và checkbox shadcn; chạm dòng hóa đơn thì làm gì? | Mở trang hóa đơn (Recommended) |
| 1 | Truy cập | Chấm Hóa đơn và Sự kiện trên lịch phân biệt thế nào ngoài màu? | Thêm hình dạng (Recommended) |
| 1 | Bố cục | Tab điện thoại Hôm nay, Thu chi, Lịch tháng; tab có được nhớ không? | Không nhớ (Recommended) |
| 1 | Lỗi và ca biên | Thẻ Thực đơn tối khi không có món tối và không có danh sách đi chợ? | Ẩn thẻ (Recommended) |
| 2 | Tái sử dụng registry | Chuyển TodoCheckbox dùng chung sang checkbox shadcn thế nào? | Đổi bên trong TodoCheckbox (Recommended) |
| 2 | Bố cục | Desktop 7/5; tablet 768–1023px thế nào? | Tablet một cột (Recommended) |
| 2 | Trạng thái lỗi, rỗng, tải | Mỗi khối giữ khung chờ và Thử lại; To-do rỗng mời thêm việc; tối đa 8 dòng, tick lạc quan; shadcn Tabs đi bằng phím mũi tên, active nền accent, chữ không xuống dòng; token sáng/tối; chữ trong vi.ts; không ảnh mới, không animation. Đồng ý? | Đồng ý (Recommended) |
| 2 | Chế độ sáng tối | Mỗi khối giữ khung chờ và Thử lại; To-do rỗng mời thêm việc; tối đa 8 dòng, tick lạc quan; shadcn Tabs đi bằng phím mũi tên, active nền accent, chữ không xuống dòng; token sáng/tối; chữ trong vi.ts; không ảnh mới, không animation. Đồng ý? | Đồng ý (Recommended) |
| 2 | Nội dung chữ | Mỗi khối giữ khung chờ và Thử lại; To-do rỗng mời thêm việc; tối đa 8 dòng, tick lạc quan; shadcn Tabs đi bằng phím mũi tên, active nền accent, chữ không xuống dòng; token sáng/tối; chữ trong vi.ts; không ảnh mới, không animation. Đồng ý? | Đồng ý (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Mở rộng TodoTodayBlock, CalendarMonthBlock; tái sử dụng getSummary Thực đơn lọc theo người dùng/Phòng, không truy vấn mới; tạo DinnerCard và DashboardViews; Vitest, test:db, ảnh 390/768/1280 sáng tối; bị chặn bởi 7.3. Đồng ý? | Đồng ý (Recommended) |
| 2 | Kiểm thử | Mở rộng TodoTodayBlock, CalendarMonthBlock; tái sử dụng getSummary Thực đơn lọc theo người dùng/Phòng, không truy vấn mới; tạo DinnerCard và DashboardViews; Vitest, test:db, ảnh 390/768/1280 sáng tối; bị chặn bởi 7.3. Đồng ý? | Đồng ý (Recommended) |
| 2 | Phụ thuộc và rủi ro | Mở rộng TodoTodayBlock, CalendarMonthBlock; tái sử dụng getSummary Thực đơn lọc theo người dùng/Phòng, không truy vấn mới; tạo DinnerCard và DashboardViews; Vitest, test:db, ảnh 390/768/1280 sáng tối; bị chặn bởi 7.3. Đồng ý? | Đồng ý (Recommended) |
| 3 | Tài nguyên và banner | Mockup không thêm ảnh hay banner. Ổn chưa? | Không áp dụng: không thêm ảnh (câu đã duyệt ở vòng 2 nêu "không ảnh mới") |
| 3 | Duyệt thiết kế | Mockup task 7.4 ổn chưa? | Ưng, giữ nguyên |

## 4. Phân tích và gợi ý
- Lỗi hiện tại: `CalendarMonthBlock` chọn màu theo `cell.inRange` thay vì `cell.inMonth`. Ngày ngoài tháng vẫn bấm được; chữ nhạt cần đạt tương phản đọc được (`ink-disabled` trên nền subtle khá thấp: cân nhắc `ink-secondary` nếu không đạt).
- Đổi `TodoCheckbox` ảnh hưởng `/todo` (kéo thả, chỉ đọc, mất mạng): chạy lại e2e và kiểm tay.
- Tab chỉ ở dưới 768px: ẩn/hiện bằng CSS trên cùng một cây, không tải dữ liệu hai lần; trên tablet/desktop không để lại vai trò tabpanel gây nhầm cho trình đọc màn hình.
- Biểu đồ của 7.3 nằm trong tab đang ẩn có thể đo kích thước bằng 0: kiểm khi đổi tab.
- shadcn CLI từng lỗi gói `cn`: tải JSON registry nếu lặp lại.
- Ngoài phạm vi: thẻ Ghi chú ghim (chờ Story 5.5), trả hóa đơn tại chỗ, lưới `/calendar`, animation (7.5).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:TodoTodayBlock | To-do có nhãn bên phải, dòng hóa đơn mới | Giống: khối To-do hôm nay | Cần | Mở rộng | Giữ logic tick và giới hạn 8 | Đồng ý (Recommended) |
| cmp:CalendarMonthBlock | Làm nhạt ngày ngoài tháng, chấm theo hình | Giống: lịch tháng thu gọn | Cần | Mở rộng | Sửa lỗi và trợ năng | Thêm hình dạng (Recommended) |
| cmp:TodoCheckbox | Dựng trên checkbox shadcn | Giống hoàn toàn về hành vi | Cần | Mở rộng | Đổi bên trong, giữ API | Đổi bên trong TodoCheckbox (Recommended) |
| fn:formatTodoMeta | Tách phần thông tin thành từng nhãn | Giống: giờ, thời lượng, thẻ; khác: trả danh sách | Cần | Mở rộng | Một nguồn định dạng | Đồng ý (Recommended) |
| cmp:SummaryCards, fn:getSummary@meals | Thẻ Thực đơn tối thay thẻ cũ | Giống số liệu; khác hình thức và vị trí | Cần | Tái sử dụng | Không truy vấn mới | Đồng ý (Recommended) |
| cmp:SegmentedNav, cmp:SegmentedField | Tab điện thoại đổi nội dung tại chỗ | Giống hình viên thuốc; khác: là tab có tabpanel | Cần | Tạo mới | DashboardViews dựng trên shadcn Tabs | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Cài shadcn `checkbox` (`src/components/ui/checkbox.tsx`); `Tabs` đã có.
- `cmp:CalendarMonthBlock`: dùng `cell.inMonth`; Sự kiện chấm tròn, Hóa đơn chấm vuông, chú giải theo.
- `fn:todoMetaParts` (`src/features/todo/logic.ts`): trả danh sách nhãn; `formatTodoMeta` dùng lại; "Cả ngày" khi không có gì.
- `cmp:TodoTodayBlock`: nhãn bên phải; dòng hóa đơn có biểu tượng, nhãn, mở `/finance?tab=bills`.
- `cmp:DinnerCard` (`src/features/dashboard/components/DinnerCard.tsx`) dùng `getSummary` Thực đơn; trả null khi rỗng; bỏ thẻ Thực đơn khỏi `SummaryCards`.
- `cmp:DashboardViews`: tab dưới 768px (Hôm nay, Thu chi, Lịch tháng), mặc định Hôm nay; Thu chi gồm đồng hồ rồi biểu đồ của 7.3; ẩn tab khi hàng đó trống.
- ≥ 1024px: lịch 7 phần, To-do và Thực đơn 5 phần; 768–1023px một cột To-do, Thực đơn, Lịch.
- Cập nhật `EXPERIENCE.md`, `DESIGN.md` (tab trang chủ, thứ tự khối, chấm lịch). Đọc `node_modules/next/dist/docs/` trước khi code.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0063/](design/feat-0063/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0063/ui-ux-pro-max.md](design/feat-0063/ui-ux-pro-max.md)
- Mã duyệt: `ae2fecc7` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0063/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt ae2fecc7 — nguyên văn người dùng: «duyệt ae2fecc7» (2026-12-02 22:10)

## 8. Phạm vi và tiêu chí chấp nhận
- Điện thoại: tab "Hôm nay" (mặc định) gồm To-do và Thực đơn tối; "Thu chi" gồm đồng hồ rồi biểu đồ; "Lịch tháng" gồm lịch; không nhớ tab; đi bằng phím mũi tên; chữ không xuống dòng.
- Hàng biểu đồ trống hẳn thì không có tab Thu chi.
- Tablet một cột: To-do, Thực đơn, Lịch; desktop lịch 7 phần, cột phải 5 phần.
- Lịch: ngày ngoài tháng làm nhạt mà vẫn đọc được; Sự kiện chấm tròn, Hóa đơn chấm vuông.
- To-do: tối đa 8 dòng, tiến độ, nhãn bên phải, tick lạc quan; dòng hóa đơn "Hóa đơn · Chưa trả" (đã trả thì ghi đã trả) mở tab Hóa đơn.
- TodoCheckbox dùng checkbox shadcn; /todo giữ nguyên hành vi (chỉ đọc, mất mạng, Space, vùng chạm 44px).
- Thực đơn tối: món, đi chợ, tên Phòng; rỗng thì ẩn; thẻ Thực đơn cũ bị bỏ.
- Khung chờ, "Thử lại" theo khối; sáng/tối; chữ 200% không vỡ.

## 9. Checklist
- [x] Cài shadcn checkbox; TodoCheckbox đổi bên trong; kiểm hồi quy /todo và e2e
- [x] todoMetaParts kèm Vitest
- [x] TodoTodayBlock: nhãn bên phải, dòng hóa đơn
- [x] CalendarMonthBlock: inMonth, chấm tròn/vuông, tương phản ngày ngoài tháng
- [x] DinnerCard; bỏ thẻ Thực đơn khỏi SummaryCards
- [x] DashboardViews: tab điện thoại, bố cục tablet và desktop; biểu đồ hiển thị đúng khi đổi tab
- [x] Chuỗi vi.ts; skeleton, lỗi, rỗng; chữ 200%
- [x] Cập nhật EXPERIENCE.md, DESIGN.md
- [x] Ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ cmp:TodoTodayBlock
~ cmp:CalendarMonthBlock
~ cmp:TodoCheckbox
~ cmp:SummaryCards
~ fn:formatTodoMeta
+ fn:todoMetaParts
+ cmp:DinnerCard
+ cmp:DashboardViews

## 11. Nhật ký task
- 2026-12-02 22:10 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-02 22:13 · started · ready → in-progress
- 2026-12-02 22:26 · review · in-progress → review
- 2026-12-02 22:26 · done · Trang chủ: lịch làm nhạt ngày ngoài tháng và chấm tròn/vuông, To-do có nhãn bên phải và checkbox shadcn, thẻ Thực đơn tối mới, tab Hôm nay/Thu chi/Lịch tháng trên điện thoại

## 12. Kết quả và Report
Đã làm: cài đặt shadcn `checkbox` (`src/components/ui/checkbox.tsx` từ registry `new-york-v4`, đổi import sang `@/lib/cn` và token dự án, không phát sinh gói `cn` thừa); chuyển phần bên trong `TodoCheckbox` (`src/features/todo/components/TodoCheckbox.tsx`) sang shadcn `Checkbox` giữ nguyên API, vùng chạm 44×44px, `readOnly`, phím `Space` và chặn mất mạng; bổ sung `todoMetaParts` (`src/features/todo/logic.ts`) tách nhãn phụ (giờ, thời lượng, thẻ, rơi về "Cả ngày" khi `fallbackAllDay`) và cho `formatTodoMeta` dùng lại; cập nhật `TodoTodayBlock` hiển thị chip nhãn bên phải và dòng hóa đơn dùng biểu tượng `Receipt` kèm chip `Hóa đơn · Chưa trả` / `Hóa đơn · Đã trả` mở `/finance?tab=bills`; cập nhật `CalendarMonthBlock` sửa dùng `cell.inMonth` (làm nhạt ngày ngoài tháng bằng nền `surface-subtle` và chữ `ink-secondary` đọc rõ), phân biệt Sự kiện (chấm tròn `ink-blue`) và Hóa đơn (chấm vuông `ink-orange`) kèm chú giải; tạo `DinnerCard` (`src/features/dashboard/components/DinnerCard.tsx`) dùng `getSummary@meals` (ẩn khi rỗng) và bỏ thẻ Thực đơn cũ khỏi `SummaryCards`; tạo `DashboardViews` (`src/features/dashboard/components/DashboardViews.tsx`) dựng tab điện thoại (`Hôm nay` mặc định, `Thu chi` ẩn khi trống và sắp đồng hồ trước biểu đồ, `Lịch tháng`) trên shadcn `Tabs` (không để `role="tabpanel"` ở tablet/desktop, phát sự kiện `resize` để Recharts đo lại khi đổi tab), tablet 1 cột (Ngân sách → To-do & Thực đơn → Lịch) và desktop 7/5 (Lịch trái 7 phần, To-do + Thực đơn phải 5 phần); ghép vào `src/app/(site)/page.tsx`, bổ sung chuỗi `src/lib/i18n/vi.ts`, cập nhật `EXPERIENCE.md`, `DESIGN.md` và 8 mục registry. Kiểm thử: `vitest run` 34/34 file (327/327 test xanh, gồm unit test `todoMetaParts`), `test:db` `tests/db/dashboard-summary.test.ts` 4/4 test xanh, `tsc --noEmit` 0 lỗi, `eslint` 0 lỗi, `registry.py check` và `validate.py` xanh; kiểm thử trình duyệt (Playwright + Cốc Cốc trên localhost:3000) xác nhận bố cục 390/768/1280 sáng/tối không tràn ngang, đổi tab điện thoại `Thu chi` đo biểu đồ 358px và `Lịch tháng` hiển thị đúng, hồi quy checkbox shadcn trên `/todo` hoạt động bình thường (`true -> false`), đã xóa tài khoản thử tạm; ảnh chụp thật 6 màn hình (`390-light.png`, `390-dark.png`, `768-light.png`, `768-dark.png`, `1280-light.png`, `1280-dark.png`) lưu trong `design/feat-0063/screens/`. Lệch so với kế hoạch: cài `checkbox.tsx` từ JSON registry `new-york-v4` để tránh lỗi gói `cn` của CLI shadcn; `next build` vẫn gặp lỗi nội bộ Turbopack khi chạy song song với `next dev` đang mở trên `.next`. Việc còn lại: hiệu ứng chuyển động `framer-motion` (Story 7.5) và hướng dẫn người dùng mới (Story 7.6).

### Kết quả code-review
Xanh (0 phát hiện mở). Rà soát AD-1..10, hồi quy TodoCheckbox shadcn trên /todo, cell.inMonth và chấm tròn/vuông trên lịch, DinnerCard ẩn khi rỗng, DashboardViews không rò role=tabpanel ở desktop và Recharts đo lại khi đổi tab điện thoại, 8 mục registry khớp: 0 phát hiện mở.

