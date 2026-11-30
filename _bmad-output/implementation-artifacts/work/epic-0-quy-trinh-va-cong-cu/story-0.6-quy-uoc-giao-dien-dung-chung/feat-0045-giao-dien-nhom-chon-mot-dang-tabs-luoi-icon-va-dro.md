---
id: feat-0045
type: feat
epic: "0"
story: "0.6"
title: "Giao diện: nhóm chọn một dạng tabs, lưới icon và dropdown"
description: "Nhóm chọn một có danh sách cố định ở toàn app đổi sang tabs kiểu shadcn, lưới có icon hoặc dropdown tùy số mục và chỗ trống; mục chọn nền accent."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: e791f7ba
blocked_by: []
blocked_reason: ""
related: [feat-0036:follows]
fr: []
phu: []
created: 2026-11-30 16:42
closed: 2026-11-30 16:53
closed_by: agent
speckit_dir: specs/043-segmented-tabs
---

# feat-0045 — Giao diện: nhóm chọn một dạng tabs, lưới icon và dropdown

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Nhóm chọn một có danh sách cố định ở toàn app đổi sang tabs kiểu shadcn, lưới có icon hoặc dropdown tùy số mục và chỗ trống; mục chọn nền accent.

## 2. Yêu cầu thô
"sử dụng tabs component của shadcn để xử lý các radio button chọn như thế này"; "Bắt đầu task Tabs"

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Dùng Tabs của shadcn cho những chỗ nào (người dùng gửi ảnh thanh chọn liền khối)? | Toàn bộ app |
| 1 | Chế độ sáng tối | Tab đang chọn trông thế nào? | Khung shadcn, active xanh |
| 2 | Phụ thuộc và rủi ro | Task đổi sang Tabs làm trước hay sau 5.7? | Tabs trước (Recommended) |
| 2 | Phạm vi và loại trừ | Loại nhóm chọn nào đổi sang Tabs? | Chỉ loại 1 (Recommended) |
| 3 | Tái sử dụng registry | Tạo thành phần dùng chung mới, dùng lại màu active và vòng focus; chip giữ cho Danh mục, Ví, lọc nhiều, thẻ, màu; cập nhật DESIGN.md và khung chờ? | Đồng ý (Recommended) |
| 3 | Truy cập | Thanh chuyển trang và lựa chọn trong biểu mẫu xử lý bàn phím thế nào? | Đúng ngữ nghĩa (Recommended) |
| 3 | Lỗi và ca biên | Nhóm dài không vừa 375px xử lý thế nào? | Tab cuộn, form xuống dòng (Recommended) |
| 3 | Kiểm thử | Kiểm thử tới mức nào? | Toàn bộ + trình duyệt (Recommended) |
| 3 | Dữ liệu và cách ly người dùng | Dữ liệu có đổi không (nằm trong câu "Đồng ý": không đổi dữ liệu hay hành vi lưu)? | Đồng ý (Recommended) |
| 4 | Bố cục | Cách xử lý ở màn hình nhỏ (người dùng gửi ảnh Grid Tabs và ảnh tabs)? | 2-3 mục không tràn: tabs; 3-4 mục tràn ngang: grid tabs có icon phù hợp; từ 5 mục: dropdown có nhãn |
| 5 | Bố cục | Mockup mới và cách hiểu quy tắc (ảnh Grid Tabs thay cho hình 3; 4 mục vừa một hàng dùng tabs; màn rộng vừa một hàng thì tabs)? | Đạt cả bộ |
| 5 | Trạng thái lỗi, rỗng, tải | Khóa, lỗi, tiêu điểm như mockup; khung chờ cập nhật cho khớp? | Đạt cả bộ |
| 5 | Truy cập | Khoảng cách 4px giữa các mục trong tabs và lưới (ngoại lệ mức 8px)? | Đạt cả bộ |
| 5 | Nội dung chữ | Giữ đúng nhãn đang có trong app? | Đạt cả bộ |
| 5 | Tài nguyên và banner | Chỉ dùng icon Lucide, không ảnh hay banner? | Đạt cả bộ |
| 5 | Duyệt thiết kế | Mockup đã đạt chưa? | Đạt cả bộ |

## 4. Phân tích và gợi ý
- Phụ thuộc: quy ước giao diện của feat-0036 và biểu mẫu công thức của feat-0044. Story 5.7 chờ task này.
- Rủi ro chính: đụng mọi khu vực. Xử lý: giữ nguyên props giá trị và onChange, đi từng nhóm trên trình duyệt.
- Rủi ro: đo chỗ trống ở client làm nhóm đổi dạng sau lần vẽ đầu, nhất là dropdown thành tabs ở desktop. Đo trong layout effect; kiểm trên trình duyệt và ghi lại nếu còn nháy.
- Rủi ro: nút Back trong Sheet và menu dropdown mở trong sheet (z-index, tiêu điểm) phải kiểm.
- Lệch quy ước: khoảng cách 4px (người dùng đồng ý ngoại lệ). Thanh 7 tab cuộn ngang bị thay bằng dropdown trên màn nhỏ.
- AD-7, AD-8, AD-10: token màu, chuỗi vi.ts, shadcn và class gốc. Không đổi DB, queries, actions.
- Đối chiếu nhất quán: FR-001…007 đều có việc trong tasks.md; không có mục CRITICAL.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:FinanceTabs | Dropdown trên màn nhỏ | Giống: điều hướng theo URL. Khác: kiểu hiển thị | Cần | Mở rộng | Giữ component, thay phần hiển thị | Toàn bộ app |
| cmp:HabitTabs | Dạng tabs liền khối | Giống: link theo URL | Cần | Mở rộng | Như trên | Toàn bộ app |
| cmp:CalendarToolbar | Tháng/Tuần dạng tabs | Giống: link | Cần | Mở rộng | Như trên | Chỉ loại 1 (Recommended) |
| cmp:TodoFilterChips | Tabs hoặc lưới | Giống: chọn một theo URL | Cần | Mở rộng | Như trên | Chỉ loại 1 (Recommended) |
| cmp:Chip | Nhóm loại 2 và 3 | Giống: chip chọn. Khác: không còn dùng cho loại 1 | Cần giữ | Tái sử dụng | Danh sách dài hoặc chọn nhiều | Chỉ loại 1 (Recommended) |
| cmp:ChipRow | Hàng chip còn lại | Giống: hàng cuộn | Cần giữ | Tái sử dụng | Vẫn dùng cho lọc | Chỉ loại 1 (Recommended) |
| fn:pillStateClass | Kiểu active của chip | Giống: màu active. Khác: tabs không viền từng mục | Cần | Tái sử dụng | Chip giữ nguyên; tabs thêm segmentStateClass cùng token | Khung shadcn, active xanh |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Hàm thuần `segmentLayout(count, fits, wide)` → `tabs | grid | dropdown` (`src/lib/segmented.ts`, có Vitest). Số cột lưới: 3 mục dùng 3 cột nếu đủ chỗ, còn lại 2; quá hẹp thì 1.
- Hai component dùng chung ở `components/shared`: `SegmentedNav` (link, `aria-current`) và `SegmentedField` (radio dựng trên `RadioGroup` của gói `radix-ui` đã có). Kiểu dáng theo Tabs của shadcn bằng token: `SEGMENT_TRACK` và `segmentStateClass` ở `src/lib/active-style.ts`, giữ forced-colors và vòng focus. Dropdown dùng `components/ui/dropdown-menu` sẵn có. Không tải mã bên ngoài, không thêm thư viện; component `ui/tabs` (có panel) để Story 5.7 thêm khi cần.
- Đo chỗ trống bằng một hàng đo ẩn và `ResizeObserver`; trước khi đo (render ở máy chủ): 2-4 mục là tabs được xuống dòng, từ 5 mục là dropdown.
- Mỗi mục khai nhãn và icon Lucide. Thay ở 13 file: FinanceTabs, HabitTabs, CalendarToolbar (Tháng/Tuần), TodoFilterChips, ThemePicker, HabitItemSheet (trạng thái), HabitSheet (Kiểu, Kỳ), RepeatField (kiểu lặp của Việc và Sự kiện; ngày trong tuần giữ chip), CategorySheet (loại), WalletSheet (loại), TransactionSheet (Chi/Thu), BillSheet (chu kỳ), RecipeSheet (loại món, công sức, bảo quản, loại nguyên liệu).
- Giữ chip: danh mục, ví, đích ngân sách, màu, biểu tượng, lọc Lịch, ngày trong tuần, lọc thư viện công thức, thẻ, nút bật/tắt, gợi ý đơn vị.
- Cập nhật khung chờ của các trang có thanh chuyển trang; DESIGN.md (mục "Trạng thái active" và mục mới cho thanh chọn liền khối), EXPERIENCE.md (ngoại lệ khoảng cách 4px trong tabs và lưới), dòng kiểm tra liên quan ở design-system/life-manager/MASTER.md; sửa test e2e nếu bám vào chip cũ.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0045/](design/feat-0045/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0045/ui-ux-pro-max.md](design/feat-0045/ui-ux-pro-max.md)
- Mã duyệt: `e791f7ba` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0045/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt e791f7ba — nguyên văn người dùng: «duyệt e791f7ba» (2026-11-30 16:42)

## 8. Phạm vi và tiêu chí chấp nhận
- Quy tắc bố cục FR-001 đúng ở 375px, 768px, 1280px và chữ 200%; hàm thuần có Vitest.
- Màu, trạng thái khóa, lỗi, mất mạng, bàn phím đúng FR-002…004 ở sáng và tối.
- 13 file đã đổi; nhóm loại 2, 3 không đổi; dữ liệu và URL như trước.
- Không trang nào cuộn ngang; khung chờ khớp; ảnh 390/768/1280 sáng và tối.
- DESIGN.md, EXPERIENCE.md khớp; vitest, test:db, tsc, eslint, build đạt.

## 9. Checklist
- [x] segmentLayout, SEGMENT_TRACK, segmentStateClass và Vitest
- [x] SegmentedNav và SegmentedField: tabs, lưới icon, dropdown, đo chỗ trống, khóa, lỗi, mất mạng
- [x] Thay bốn thanh chuyển trang và khung chờ tương ứng
- [x] Thay các nhóm trong biểu mẫu Thói quen, Việc và Sự kiện, Cài đặt
- [x] Thay các nhóm trong biểu mẫu Thu chi và Công thức
- [x] DESIGN.md, EXPERIENCE.md, MASTER.md và test e2e liên quan
- [x] Kiểm trình duyệt từng nhóm: chuột, bàn phím, 375px, chữ 200%, sáng tối; ảnh 390/768/1280
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ fn:segmentLayout
+ const:SEGMENT_TRACK
+ fn:segmentStateClass
+ cmp:SegmentedNav
+ cmp:SegmentedField
~ cmp:FinanceTabs
~ cmp:HabitTabs
~ cmp:CalendarToolbar
~ cmp:TodoFilterChips

## 11. Nhật ký task
- 2026-11-30 16:42 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-30 16:42 · started · ready → in-progress
- 2026-11-30 16:52 · review · in-progress → review
- 2026-11-30 16:53 · done · Giao diện: nhóm chọn một dạng tabs, lưới icon hoặc dropdown (SegmentedNav, SegmentedField) ở toàn app.

## 12. Kết quả và Report
Đã làm: segmentLayout (src/lib/segmented.ts), SEGMENT_TRACK và segmentStateClass, SegmentedNav và SegmentedField (components/shared/Segmented.tsx); thay nhóm chọn một ở 13 file; cập nhật khung chờ Thu chi, Thói quen, Lịch, Cài đặt; DESIGN.md (mục Nhóm chọn một), EXPERIENCE.md (ngoại lệ 4px), MASTER.md. Không đổi DB, queries, actions.

Kiểm thử: tsc, eslint, next build đạt; vitest 223/223; test DB 114/114. Playwright (Cốc Cốc) trên localhost: 56/56 kiểm tra đạt, 0 lỗi console, gồm từng nhóm, bàn phím, mất mạng, khóa, liên kết lỗi, dropdown trong sheet, 390/768/1280 không cuộn ngang, 375px chữ 200%. Ảnh chụp 390/768/1280 sáng và tối trong design/feat-0045/screens. Test e2e có sẵn trong tests/e2e không bám vào chip nên không sửa và không chạy. Đã xóa 5 tài khoản e2e-seg-* do kịch bản tạo.

Lệch kế hoạch: sửa thêm một dòng ở ProfileForm.tsx (email dài làm trang Cài đặt cuộn ngang ở chữ 200%, lỗi ngoài phần đã đổi); component ui/tabs của shadcn chưa thêm (để Story 5.7); khung chờ Lịch chỉnh sau khi xem ảnh, không chạy lại kịch bản trình duyệt sau chỉnh này (tsc, lint, build đã chạy lại). Agent tự rà soát, không dùng subagent.

Việc còn lại: xem deferred-work.

### Kết quả code-review
Xanh (0 phát hiện mở). Agent tự rà soát mã và ảnh: sửa khung chờ Lịch và email tràn ở Cài đặt; các điểm còn lại ghi ở deferred-work; không còn phát hiện mở.

