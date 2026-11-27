---
id: feat-0036
type: feat
epic: "0"
story: "0.6"
title: "Giao diện: trạng thái active và chữ tab, chip, nút theo DESIGN.md"
description: "Sửa tab, chip, nút, TabBar, SideNav cho khớp rule trạng thái active và chữ một dòng, gồm ring offset và forced-colors."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 065557df
blocked_by: []
blocked_reason: ""
related: [docs-0035:follows]
fr: []
phu: []
created: 2026-11-26 08:30
closed: 2026-11-26 09:11
closed_by: agent
speckit_dir: specs/032-ui-active-state-text
---

# feat-0036 — Giao diện: trạng thái active và chữ tab, chip, nút theo DESIGN.md

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Sửa tab, chip, nút, TabBar, SideNav cho khớp rule trạng thái active và chữ một dòng, gồm ring offset và forced-colors.

## 2. Yêu cầu thô
(Yêu cầu do phiên chính giao cho phiên phụ) Dùng skill `bmad-task` để làm rõ và lập task giao diện thuộc Story 0.6: sửa mã cho khớp DESIGN.md mục "Trạng thái active" và "Chữ trên tab, chip, nút". Cần xem `src/components/shared/{Chip,ChipRow,TabBar,SideNav}.tsx`, `src/components/ui/button.tsx`, `FinanceTabs`, `TodoFilterChips`, `CalendarToolbar`, `CalendarTypeChips`, `ThemePicker`, `RepeatField` và các sheet có chip trong `src/features/`. Gồm: bỏ dấu ✓, không đổi font-weight, nền accent đặc, viền chấm màu, vạch chỉ báo TabBar và SideNav, ring offset, forced-colors, nowrap. Xong khi mockup được duyệt, task đóng theo quy trình và có ảnh chụp 390/768/1280 sáng, tối.

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Tái sử dụng registry | Nút radio dạng viên thuốc tự viết trong các sheet sửa theo cách nào? | Một hàm class chung (Recommended) |
| 1 | Phạm vi và loại trừ | Nút "Hôm nay" trên Lịch và To-do xử lý thế nào? | Chỉ giữ cùng độ đậm (Recommended) |
| 1 | Bố cục | Viên nền nhạt sau biểu tượng TabBar giữ hay bỏ? | Bỏ viên nền (Recommended) |
| 1 | Phạm vi và loại trừ | Lưới biểu tượng và ô màu của CategorySheet có đưa vào task không? | Ngoài phạm vi (Recommended) |
| 2 | Lỗi và ca biên | Hàng chia đều tràn ở 375px hoặc chữ 200% thì xử lý thế nào? | Cả nút xuống hàng (Recommended) |
| 2 | Bố cục | Rule một dòng áp cho nút đến đâu? | Mọi nút có chữ (Recommended) |
| 2 | Truy cập | Ring offset và forced-colors áp cho phần tử nào? | Phần tử có active (Recommended) |
| 2 | Kiểm thử | Kiểm thử thế nào (gồm ảnh 390/768/1280 sáng, tối)? | Unit + kiểm thật (Recommended) |
| 2 | Chế độ sáng tối | Ảnh kiểm thật gồm cả sáng và tối? | Unit + kiểm thật (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Task chỉ đổi giao diện, không đụng dữ liệu hay cách ly người dùng (nêu trong câu hỏi kiểm thử)? | Không áp dụng: chỉ đổi giao diện (đã nêu trong câu hỏi, người dùng chọn "Unit + kiểm thật (Recommended)") |
| 2 | Tài nguyên và banner | Không có ảnh hay banner mới (nêu trong câu hỏi kiểm thử)? | Không áp dụng: không có tài nguyên mới (đã nêu trong câu hỏi, người dùng chọn "Unit + kiểm thật (Recommended)") |
| 3 | Duyệt thiết kế | Mockup cột "Sau khi sửa" (sáng, tối) đã được chưa? | bỏ qua phần làm mockup |
| 3 | Nội dung chữ | Giữ nhãn; dòng "Thêm chi tiết" cắt bằng "…" thì sao? | Coi là hàng, giữ nguyên (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Lỗi/rỗng không đổi; skeleton chỉ sửa nếu lệch khung. Đồng ý? | Đồng ý (Recommended) |
| 3 | Phụ thuộc và rủi ro | Đặt hàm class chung ở đâu; không chờ feat-0034? | src/lib/active-style.ts (Recommended) |

## 4. Phân tích và gợi ý
- Hiện trạng: Chip, FinanceTabs, cặp Tháng/Tuần và các radio trong BillSheet, BudgetSheet, BillPaySheet, TransactionSheet dùng nền nhạt + font-semibold; nhiều nơi thêm ✓ (ThemePicker, CalendarTypeChips, CalendarToolbar, RepeatField, EventSheet, CategorySheet, WalletSheet, TransactionSheet). TodoFilterChips đã nền accent nhưng đổi font-medium/bold. TabBar, SideNav đổi font-weight, chưa có vạch. Chưa nơi nào có forced-colors; chỉ Button và QuickAddButton có ring offset.
- Vòng focus bằng box-shadow mất ở forced-colors, nên cần outline thay thế.
- Rủi ro: thêm nowrap có thể làm nút flex-1 tràn ở 375px hoặc chữ 200%; xử lý bằng flex-wrap, kiểm thật từng sheet.
- Rủi ro: working tree có code dở của feat-0034 (blocked) và thay đổi docs-0035 chưa commit. Task này không sửa 6 file đang dở (kể cả src/lib/i18n/vi.ts), không commit.
- Mockup: đã dựng và gửi người dùng; người dùng trả lời "bỏ qua phần làm mockup". Không ghi là mockup đã được duyệt; ảnh thật khi đóng task là bằng chứng giao diện.
- AD-1…6, AD-9 không liên quan; AD-7 (chỉ token; Highlight/HighlightText là màu hệ thống), AD-8 (không thêm chuỗi), AD-10 (class gốc cho component được sửa; không chuyển HTML sẵn có sang shadcn).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:Chip | Hàm class chung cho trạng thái active (Chip, Link tab, nút radio) | Giống: kiểu viên thuốc đang chọn. Khác: hàm chỉ trả chuỗi class, dùng được cho Link và role=radio | Cần: tránh lặp class ở nhiều file | Mở rộng | Chip gọi hàm chung, các nút giữ nguyên HTML và role | Một hàm class chung (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Mới `src/lib/active-style.ts` (thuần): `pillStateClass(selected)` (màu nền/viền/chữ, hover khi chưa chọn, ring offset, forced-colors, nowrap), `FOCUS_RING_OFFSET`, `ACTIVE_DOT_RING`. Test `tests/unit/active-style.test.ts`. Thêm dòng vào bảng `docs/project-state/locations.md`.
- Dùng hàm ở: Chip, FinanceTabs, CalendarToolbar (Tháng/Tuần), radio viên thuốc của TransactionSheet, BillSheet, BudgetSheet, BillPaySheet. TodoFilterChips, CalendarTypeChips, ThemePicker, RepeatField, EventSheet, CategorySheet, WalletSheet: gỡ ✓ và class ghi đè; biểu tượng và nhãn phụ trong chip ăn theo màu chữ.
- TabBar, SideNav: vạch chỉ báo absolute, forced-colors; offset focus của SideNav theo nền surface-subtle. ChipRow giữ đủ chỗ cho vòng focus.
- nowrap: `buttonVariants` và các nút tự viết có chữ trong src/; hàng chia đều chuyển flex-wrap. CalendarToolbar, TodoDateNav: nút "Hôm nay" cùng font-weight.
- CategorySheet lưới biểu tượng/màu: chỉ thêm offset.
- AD-10: className gốc mang tên component cho component được sửa; `Sheet` nhận thêm prop `className` để sheet truyền tên.
- Skeleton: so lúc tải ở /calendar, /finance, /settings; chỉ sửa khi lệch.
- Không đổi DB, Server Action, route, chuỗi i18n.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0036/](design/feat-0036/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0036/ui-ux-pro-max.md](design/feat-0036/ui-ux-pro-max.md)
- Mã duyệt: `065557df` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0036/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 065557df — nguyên văn người dùng: «<cross-session-message from="local_566e0ca8-0b04-40fb-85a7-c49317dcb4a5" from-name="Sắp xếp nhận xét vào quy định dự án"> Người dùng vừa gõ lời duyệt cho task của bạn trong phiên chính; nguyên văn tin nhắn: "commit riêng hai task docs-0035 và feat-0034 ⏎ duyệt 065557df". Đây là lời chuyển của tôi: h» (2026-11-26 08:30)

## 8. Phạm vi và tiêu chí chấp nhận
**Phạm vi:** sửa mã giao diện trong src/ cho khớp DESIGN.md mục "Trạng thái active" và "Chữ trên tab, chip, nút". **Ngoài phạm vi:** ô ngày trên lịch, checkbox Việc, công tắc Cả ngày, ✓ trên nút hành động, lưới biểu tượng/ô màu (trừ ring offset), dữ liệu và logic, việc của feat-0034.

- Tab, chip, radio viên thuốc đang chọn: nền và viền accent, chữ/biểu tượng on-accent; không ✓; không đổi font-weight, viền, padding, biểu tượng; giữ aria-*; đổi lựa chọn không đổi độ rộng chip.
- Chấm màu trên chip đang chọn có vòng on-accent không chiếm chỗ.
- TabBar có vạch ở mép trên, không viên nền; SideNav giữ nền nhạt và có vạch mép trái; không đổi font-weight.
- Phần tử có active có ring offset thấy được, không bị cắt; forced-colors dùng Highlight/HighlightText.
- Ở 375px và chữ 200%: tab, chip, nút một dòng; không cuộn ngang cả trang (trừ ngoại lệ trong spec).
- Nút "Hôm nay" cùng font-weight ở hai trạng thái.
- Ảnh thật 390/768/1280 × sáng, tối trong design/<id>/screens/.

## 9. Checklist
- [x] `src/lib/active-style.ts` + Vitest; dòng mới trong locations.md; đăng ký registry
- [x] Chip, tab và radio viên thuốc: nền accent đặc, bỏ ✓, không đổi weight/viền/padding/biểu tượng, giữ aria-*
- [x] Chấm màu trên chip đang chọn có vòng on-accent
- [x] TabBar và SideNav: vạch chỉ báo, bỏ viên nền TabBar, không đổi font-weight
- [x] Ring offset không bị cắt; forced-colors dùng Highlight và focus còn thấy
- [x] nowrap cho mọi nút có chữ; hàng chia đều xuống hàng cả nút; nút "Hôm nay" cùng độ đậm
- [x] className gốc mang tên component cho component được sửa; chỉ token màu, không thêm chuỗi
- [x] So skeleton ở 390/768/1280 và sửa nếu lệch
- [x] pnpm test, tsc, lint, build xanh; không sửa 6 file đang dở của feat-0034
- [x] Kiểm thật: 375px, chữ 200%, bàn phím, forced-colors
- [x] Ảnh 390/768/1280 sáng, tối trong design/<id>/screens/
- [x] Cập nhật registry cho mục đã khai ở mục 10

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ fn:pillStateClass
+ const:FOCUS_RING_OFFSET
+ const:ACTIVE_DOT_RING
~ cmp:Chip
~ cmp:Sheet

## 11. Nhật ký task
- 2026-11-26 08:30 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-26 08:30 · started · ready → in-progress
- 2026-11-26 08:41 · note · Đã kiểm trên trình duyệt tích hợp: 375px và chữ 200% (10 trang, 8 loại sheet), đổi lựa chọn không đổi cỡ chip, ring offset trên tab Thu chi. forced-colors mới xác nhận quy tắc có trong CSS biên dịch, chưa nhìn thật (mục 5, 10 chưa tick). Skeleton: so mã skeleton với kích thước đo được, không chụp lúc đang tải; không sửa. Sửa thêm tràn ngang ở chữ 200%: TodoDayHeader/TodoDateNav, FinanceMonthNav, EmptyState.
- 2026-11-26 08:44 · note · forced-colors đã giả lập bằng Cốc Cốc (nhân Chromium, theo người dùng) chạy ẩn với hồ sơ tạm: Highlight/HighlightText trên pill, TabBar, SideNav; focus outline 2px; ảnh forced-colors-* trong screens/. Người dùng đồng ý dùng subagent cho code-review.
- 2026-11-26 09:11 · note · Code-review 5 lớp (subagent): sửa vòng focus TabBar bị cắt, nút Ngân sách tràn ở 200%, hover trên chip khóa, thiếu class gốc, nút toast/tìm kiếm thiếu nowrap, chip tên dài (người dùng chọn cho xuống dòng), test yếu (thêm chip.test.ts), chú thích cũ, skeleton chưa so ảnh. Hoãn: test render TabBar/SideNav, skeleton thân trang có sẵn, hook phê duyệt. Bỏ: ca 320px, gộp chuỗi class nav, Sheet không sửa trong task, diff định dạng.
- 2026-11-26 09:11 · review · in-progress → review
- 2026-11-26 09:11 · done · Giao diện: tab, chip, nút, TabBar, thanh bên theo rule trạng thái active và chữ một dòng (nền accent đặc, bỏ ✓, ring offset, forced-colors); hết tràn ngang ở chữ 200% trên các trang đã kiểm.

## 12. Kết quả và Report
**Đã làm:** thêm `src/lib/active-style.ts`; tab, chip và nút chọn viên thuốc dùng nền accent đặc, bỏ ✓, không đổi weight; vòng on-accent cho chấm màu; vạch chỉ báo TabBar và SideNav; ring offset và forced-colors; nút có chữ một dòng; nút "Hôm nay" cùng độ đậm; class gốc cho component được sửa. Sửa thêm tràn ngang ở chữ 200% (thanh chuyển ngày To-do, thanh tháng Thu chi, trạng thái rỗng, nút Ngân sách; nhãn "Sao chép từ tháng trước" rút thành "Chép tháng trước"). Sửa hai chỗ skeleton lệch (hàng chip Lịch, tiêu đề Thu chi).

**Kiểm thử:** vitest 130/130; test:db 64/64; tsc, eslint, next build, registry check, validate đạt. Trình duyệt ở 375px: 11 trang không cuộn ngang ở chữ 100% và 200%; các sheet không tràn; đổi lựa chọn không đổi cỡ chip; focus bàn phím trên tab Thu chi và thanh tab dưới. forced-colors giả lập bằng Cốc Cốc (nhân Chromium) chạy ẩn, hồ sơ tạm. Ảnh chụp thật 390/768/1280 sáng, tối trong screens/ (ảnh chính chụp lại sau lượt sửa review); skeleton so ảnh sáng ở 390/768/1280 trong screens/skeleton/.

**Lệch kế hoạch và ngoại lệ:**
- Chip chứa tên người dùng đặt (danh mục, ví) được xuống dòng khi rộng hơn cả hàng; người dùng chọn "Cho xuống dòng khi quá rộng (Recommended)".
- Mockup: người dùng trả lời "bỏ qua phần làm mockup". Mockup KHÔNG được ghi là đã duyệt riêng; câu mẫu ở mục 6b nói "đã được người dùng duyệt" là chữ của template.
- Phê duyệt: mục 7 trích nhầm tin chuyển tiếp lúc 08:30. Bản ghi người dùng tự gõ là lúc 2026-11-26 08:29, phiên 3731d12f-…, nguyên văn "commit riêng hai task docs-0035 và feat-0034 / duyệt 065557df".
- Định dạng lại bằng Prettier làm diff lớn hơn phần thay đổi thực.

**Việc còn lại:**
- Hook `approve_hook.py` ghi cả tin nhắn từ agent và thông báo hệ thống có chứa mã thành phê duyệt (đã thấy bản ghi 07:51 và 08:12 trước khi người dùng gõ): cần task bug.
- Chữ 200%: nút "Chép tháng trước" ở trạng thái rỗng còn lấn viền khung (đo bằng nút chèn thử), không cuộn ngang trang; một chip ngày lẻ xuống hàng có thể giãn hết hàng. Nút Ngân sách khi đã có dữ liệu tháng trước chưa kiểm bằng dữ liệu thật.
- Skeleton phần thân ở Cài đặt, To-do và theo từng tab Thu chi vốn khác bố cục trang đã tải (có từ trước).
- Chưa có test render cho vạch chỉ báo TabBar/SideNav.

### Kết quả code-review
Xanh (0 phát hiện mở). 5 lớp rà soát; đã sửa các lỗi xác nhận (focus TabBar bị cắt, tràn nút Ngân sách ở 200%, chip tên dài, hover chip khóa, class gốc, nowrap còn thiếu, test, skeleton); phần hoãn và ngoại lệ ghi trong report.

