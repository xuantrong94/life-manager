---
id: feat-0077
type: feat
epic: "7"
story: "7.15"
title: "Cỡ control gọn 36px trên điện thoại"
description: "Dưới 640px hạ nút, tab, ô nhập, nút tròn, hàng menu xuống 36px, tab bar 56px và co bo góc khung; từ 640px giữ nguyên."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 59c33927
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: [AR9, AR10, UX-DR2, UX-DR12]
created: 2026-12-03 21:51
closed: 2026-12-03 22:08
closed_by: agent
speckit_dir: specs/075-ui-compact-controls
---

# feat-0077 — Cỡ control gọn 36px trên điện thoại

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Dưới 640px hạ nút, tab, ô nhập, nút tròn, hàng menu xuống 36px, tab bar 56px và co bo góc khung; từ 640px giữ nguyên.

## 2. Yêu cầu thô
chưa response cho component ở mobile, điều chỉnh height của button, tabs, input, ... xuông 36px ở mobile, các rounded-full giảm tương ứng

Bổ sung trong lúc làm rõ: không cần dựng mockup mới

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Truy cập | Quy ước vùng chạm ≥ 44px, hạ xuống 36px thì xử lý thế nào? | 36px cả nhìn lẫn chạm |
| 1 | Phạm vi và loại trừ | "Mobile" áp dụng 36px là dưới độ rộng nào? | Dưới 640px |
| 1 | Phạm vi và loại trừ | Những phần nào hạ xuống 36px ở mobile? | Control biểu mẫu, Nút biểu tượng tròn, Hàng menu và danh sách, Khung điều hướng |
| 1 | Bố cục | "Các rounded-full giảm tương ứng" nghĩa là gì? | Giữ viên thuốc, co khung (Recommended) |
| 2 | Bố cục | Tab bar dưới và nút "+" ở màn dưới 640px nên cỡ bao nhiêu? | Tab 56px, "+" 48px (Recommended) |
| 2 | Nội dung chữ | Control cao 36px thì cỡ chữ thế nào? | Input 16px, nút 14px (Recommended) |
| 2 | Lỗi và ca biên | Những thành phần nào giữ nguyên, không ép về 36px? | Hàng 2 dòng và ô lịch |
| 2 | Phụ thuộc và rủi ro | Yêu cầu này đưa vào đâu trong epics.md? | Story 7.15 mới (Recommended) |
| 3 | Duyệt thiết kế | Không dựng mockup mới thì task dùng tệp mockup nào? | Dẫn mockup cũ (Recommended) |
| 3 | Kiểm thử | Nghiệm thu thế nào? | Đo + ảnh chụp (Recommended) |
| 3 | Phụ thuộc và rủi ro | Working tree có nhiều thay đổi chưa commit, ghi điều kiện gì? | Commit trước khi code (Recommended) |
| 3 | Tái sử dụng registry | Đề xuất mặc định: chỉ sửa component sẵn có, không tạo mới. Bạn đồng ý? | Đồng ý (Recommended): chỉ sửa component sẵn có, không tạo mới |
| 3 | Dữ liệu và cách ly người dùng | Đề xuất mặc định: không đụng dữ liệu. Bạn đồng ý? | Đồng ý (Recommended): không đụng dữ liệu |
| 3 | Chế độ sáng tối | Đề xuất mặc định: không đổi màu sáng/tối. Bạn đồng ý? | Đồng ý (Recommended): không đổi màu sáng/tối |
| 3 | Nội dung chữ | Đề xuất mặc định: không đổi chữ hiển thị. Bạn đồng ý? | Đồng ý (Recommended): không đổi chữ hiển thị |
| 3 | Tài nguyên và banner | Đề xuất mặc định: không đổi ảnh, không thêm banner. Bạn đồng ý? | Đồng ý (Recommended): không đổi ảnh, không thêm banner |
| 3 | Trạng thái lỗi, rỗng, tải | Đề xuất mặc định: skeleton đổi cỡ cho khớp, khối lỗi và rỗng theo cỡ nút mới. Bạn đồng ý? | Đồng ý (Recommended): skeleton đổi cỡ cho khớp, khối lỗi và rỗng theo cỡ nút mới |
| 3 | Truy cập | Đề xuất mặc định: Chip giữ 32px, checkbox giữ hộp 24px, vùng chạm của cả hai còn 36px. Bạn đồng ý? | Đồng ý (Recommended): Chip giữ 32px, checkbox giữ hộp 24px, vùng chạm của cả hai còn 36px |

## 4. Phân tích và gợi ý
- Hiện trạng (quét tĩnh): khoảng 94 file trong `src/` dùng `h-11`/`h-12`/`min-h-11`/`size-11` hoặc tương đương; component nền cao 44–48px ở mọi độ rộng.
- Đổi quy ước: UX-DR12 (`epics.md`), `DESIGN.md`, `EXPERIENCE.md`, `MASTER.md` đang ghi vùng chạm ≥ 44px. Người dùng chốt 36px cho màn dưới 640px; từ 640px vẫn 44px.
- Trợ năng: 36px thấp hơn khuyến nghị 44pt (iOS) và 48dp (Android), vẫn trên mức 24px của WCAG 2.2 AA. Khoảng cách giữa các vùng chạm giữ như hiện tại (≥ 8px, trừ ngoại lệ đã ghi ở DESIGN.md).
- Rủi ro: sửa nhiều file nên dễ sót; chữ 200% có thể bị cắt nếu dùng chiều cao cứng (dùng `min-height` theo rem cho nút, tab, hàng menu); `className` của nơi dùng có thể ghi đè cỡ nền; skeleton lệch cỡ gây xê dịch.
- AD-7, AD-10 giữ nguyên: chỉ đổi kích thước, không đổi màu, không viết component mới.
- Diễn giải cần người dùng xem khi duyệt (chưa hỏi riêng): textarea giảm chiều cao tối thiểu 88px xuống 72px; ô lưới có icon của nhóm chọn một giảm 76px xuống 56px; ô nhập số tiền cỡ lớn (64px) giữ nguyên vì cao theo chữ; trang đăng nhập, đăng ký cũng theo 36px.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:Chip | Vùng chạm 36px dưới 640px | Giống chức năng; khác kích thước chạm | Cần | Mở rộng | Phần nhìn giữ 32px | Đồng ý (Recommended) |
| cmp:TabBar, cmp:QuickAddButton | Tab bar 56px, nút "+" 48px dưới 640px | Giống chức năng; khác kích thước | Cần | Mở rộng | Người dùng chọn thu nhỏ khung điều hướng | Tab 56px, "+" 48px (Recommended) |
| cmp:SegmentedNav, cmp:SegmentedField | Tab 36px, khung co bán kính | Giống chức năng; khác kích thước | Cần | Mở rộng | Giữ logic chọn dạng | Giữ viên thuốc, co khung (Recommended) |
| fn:cn | Nhận token cỡ control khi gộp class | Giống chức năng; thêm cấu hình | Cần | Mở rộng | Để class ghi đè vẫn gộp đúng | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- **Token cỡ (một nơi):** thêm vào `src/app/globals.css` hai spacing token `control` (36px dưới 640px, 44px từ 640px) và `control-lg` (36px dưới 640px, 48px từ 640px) qua biến CSS đổi theo media query; thêm biến chiều cao tab bar (56px dưới 640px, 64px từ 640px). Giá trị theo rem.
- **`fn:cn` (`src/lib/cn.ts`):** khai hai token mới cho `tailwind-merge` (`extendTailwindMerge`) để `h-control` và `h-11` ghi đè nhau đúng; thêm test đơn vị.
- **Component nền (`src/components/ui/`):** `button`, `input`, `select`, `tabs`, `dropdown-menu`, `textarea`, `radio-group`, `checkbox`, `calendar`/date picker (chỉ nút mở và nút chuyển tháng, không đổi ô ngày), `sidebar`/`sheet`/`drawer` nếu có nút đóng hoặc hàng bấm.
- **Component dùng chung:** `Segmented`, `Chip`, `Sheet`, `DatePicker`, `PasswordField`, `MobileHeader`, `TabBar`, `QuickAddButton`, `QuickAddSheet`, `AccountDrawer`, `ThemeToggle`, `Skeleton`; chỗ chừa đáy cho tab bar (`AppShell`, `AppToaster`, `QuickAddButton`) dùng biến mới.
- **Class viết tay trong `src/features/` và `src/app/`:** thay `h-11`, `min-h-11`, `size-11`, `h-12`, `min-h-12` của control một dòng bằng token; giữ nguyên hàng hai dòng, ô lịch, biểu đồ nhiệt, ô nhập số tiền cỡ lớn.
- **Chữ và icon dưới 640px:** input, textarea 16px; nút, tab, mục menu 14px; icon trong nút 18px.
- **Bo góc:** `rounded-full`/`rounded-pill` của nút giữ nguyên; khung tabs `1.75rem` còn `1.375rem` và khung lưới `14px` còn `12px` dưới 640px.
- **Tài liệu:** sửa quy ước vùng chạm ở UX-DR12 (`epics.md`), `DESIGN.md`, `EXPERIENCE.md`, `design-system/life-manager/MASTER.md`: 36px dưới 640px, 44px từ 640px.
- Không bảng, migration, Server Action, route hay component mới.
- **Điều kiện bắt đầu:** commit xong các thay đổi đang dang dở trong working tree rồi mới chuyển task sang `in-progress`.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0077/](design/feat-0077/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0077/ui-ux-pro-max.md](design/feat-0077/ui-ux-pro-max.md)
- Mã duyệt: `59c33927` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0077/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 59c33927 — nguyên văn người dùng: «duyệt 59c33927» (2026-12-03 21:51)

## 8. Phạm vi và tiêu chí chấp nhận
- **Cho** màn 390px, **khi** đo nút, ô nhập, ô chọn, ô ngày, tab, nút biểu tượng tròn, hàng menu một dòng, **thì** cao 36px cả phần nhìn và vùng chạm.
- **Cho** màn 390px, **khi** xem khung điều hướng, **thì** tab bar cao 56px cộng safe-area, nút "+" 48px, toast và nội dung cuối trang không bị che.
- **Cho** màn 768px và 1280px, **khi** đo cùng các control, **thì** kích thước như trước task.
- **Cho** chip lọc và checkbox ở 390px, **thì** chip giữ cao 32px, hộp giữ 24px, vùng chạm của cả hai 36px.
- **Cho** hàng hai dòng, ô lịch, biểu đồ nhiệt, **thì** không bị ép chiều cao.
- **Cho** chữ phóng 200% ở 390px, **thì** chữ trong nút, tab, menu không bị cắt và không tràn ngang.
- **Cho** chế độ sáng và tối, **thì** màu và chữ hiển thị không đổi.
- Phạm vi loại trừ: không đổi hành vi, dữ liệu, màu, chuỗi giao diện, ảnh; không chuyển thêm component viết tay sang shadcn.

## 9. Checklist
- [x] Commit xong phần thay đổi đang dang dở trước khi bắt đầu
- [x] Thêm token cỡ control và tab bar trong globals.css; khai token cho cn, có test đơn vị
- [x] Component nền trong components/ui: chiều cao, chữ, icon theo token
- [x] Segmented, tabs: mục 36px và khung co bán kính dưới 640px
- [x] Khung điều hướng: tab bar 56px, nút "+" 48px, chỗ chừa đáy và toast khớp
- [x] Chip, checkbox: giữ phần nhìn, vùng chạm 36px dưới 640px
- [x] Rà class viết tay trong features và app; giữ các ngoại lệ đã chốt
- [x] Skeleton, khối lỗi, trạng thái rỗng khớp cỡ mới
- [x] Sửa UX-DR12, DESIGN.md, EXPERIENCE.md, MASTER.md theo quy ước mới
- [x] Test Playwright đo chiều cao ở 390px và 768px
- [x] Kiểm chữ 200% và không tràn ngang ở 390px
- [x] Ảnh thật 390/768/1280 sáng và tối vào design/<id>/screens/
- [x] tsc, lint, Vitest, build xanh
- [x] Cập nhật registry (cmp:Chip, cmp:TabBar, fn:cn) và registry.py check xanh

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ cmp:Chip
~ cmp:TabBar
~ fn:cn

## 11. Nhật ký task
- 2026-12-03 21:51 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-03 21:55 · started · ready → in-progress
- 2026-12-03 22:07 · review · in-progress → review
- 2026-12-03 22:08 · done · Giao diện điện thoại: hạ cỡ nút, ô nhập, tab, nút tròn, hàng menu xuống 36px, tab bar 56px, nút '+' 48px và co bán kính khung dưới 640px; từ 640px giữ nguyên

## 12. Kết quả và Report
Triển khai cỡ control gọn 36px dưới 640px và giữ nguyên 44/48px từ 640px (feat-0077): thêm token spacing control/control-lg/tab-bar và biến CSS responsive trong globals.css; mở rộng fn:cn bằng extendTailwindMerge (kèm tests/unit/cn.test.ts); cập nhật 8 component nền trong components/ui/, 14 component dùng chung & khung điều hướng (TabBar 56px, FAB 48px, Chip 32px nhìn/36px chạm, Segmented/Tabs co bán kính khung, AppShell & AppToaster dùng biến chiều cao), 71 file trong features/ & app/ (giữ nguyên ô lịch, biểu đồ nhiệt, hàng 2 dòng, ô số tiền lớn); cập nhật quy ước UX-DR12, DESIGN.md, EXPERIENCE.md, MASTER.md. Kiểm thử: tsc (0 lỗi), eslint (0 lỗi), vitest (37/37 file pass), next build --webpack (25/25 route), Playwright compact-controls.spec.ts (3/3 pass đo chính xác 36px/56px/48px ở 390px và 48px ở 768px); ảnh chụp thực tế 390/768/1280 sáng/tối không tràn ngang lưu tại design/feat-0077/screens/. Không lệch kế hoạch.

### Kết quả code-review
Xanh (0 phát hiện mở). Đủ tiêu chí chấp nhận, không đổi hành vi/màu/dữ liệu/chữ, đo Playwright khớp chính xác 36px (<640px) và 44/48px (>=640px), ảnh chụp design/feat-0077/screens/ sạch.

