---
id: feat-0090
type: feat
epic: "2"
story: "2.6"
title: "Lịch: bộ lọc loại Mục lịch dạng checkbox 'Hiển thị:'"
description: "Thay hai chip Sự kiện/Hóa đơn trên /calendar bằng nhóm checkbox shadcn có tiêu đề Hiển thị: để không bị hiểu là nút hành động."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 9483ef83
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-12]
phu: [UX-DR5]
created: 2026-12-06 13:11
closed: 2026-12-06 13:15
closed_by: agent
speckit_dir: specs/088-calendar-type-chips-label
---

# feat-0090 — Lịch: bộ lọc loại Mục lịch dạng checkbox 'Hiển thị:'

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Thay hai chip Sự kiện/Hóa đơn trên /calendar bằng nhóm checkbox shadcn có tiêu đề Hiển thị: để không bị hiểu là nút hành động.

## 2. Yêu cầu thô
tạo task điều chỉnh tránh hiểu lầm

(Bối cảnh: hai chip "Sự kiện" / "Hóa đơn" trên /calendar cùng tô đậm khi bật nên bị hiểu nhầm là hai nút hành động. Làm rõ vòng 3: "thiết kế lại dạng checkbox, không phải button như hiện tại"; vòng 4: "bỏ chấm bên cạnh checkbox, sử dụng checkbox từ shadcn".)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Làm rõ "đây là bộ lọc hiển thị" bằng cách nào? | Nhãn "Hiển thị:" trước hàng chip |
| 1 | Phạm vi và loại trừ | Áp dụng ở đâu? | Chỉ chip loại trên /calendar |
| 1 | Lỗi và ca biên | Khi tắt chỉ còn một loại hoặc tắt hết thì sao? | Giữ như hiện tại |
| 1 | Phụ thuộc và rủi ro | Gắn task vào story nào? | Story 2.6 Lịch tháng/tuần |
| 2 | Nội dung chữ | Chữ của nhãn đứng trước nhóm? | "Hiển thị:" |
| 2 | Bố cục | Vị trí nhãn trên điện thoại? | Cùng hàng, nhãn đứng yên |
| 2 | Truy cập | Nhãn hiển thị thay cho aria-label ẩn "Loại mục lịch"? | Dùng aria-labelledby tới nhãn |
| 2 | Chế độ sáng tối | Màu và kiểu nhãn? | ink-secondary, 14px, token sẵn có |
| 2 | Tài nguyên và banner | Có cần ảnh, banner, thư viện hay token mới không? | ink-secondary, 14px, token sẵn có |
| 3 | Duyệt thiết kế | Mockup nhãn "Hiển thị:" trước chip đã ổn chưa? | thiết kế lại dạng checkbox, không phải button như hiện tại |
| 3 | Tái sử dụng registry | Sửa CalendarTypeChips, không đổi cmp:Chip, không dữ liệu mới. Đồng ý? | Đồng ý |
| 3 | Dữ liệu và cách ly người dùng | Không bảng, không migration, không dữ liệu mới (chỉ tham số ?types= sẵn có). Đồng ý? | Đồng ý |
| 3 | Kiểm thử | Mức kiểm thử? | Trình duyệt + hồi quy |
| 4 | Duyệt thiết kế | Mockup dạng checkbox (hộp kiểm + chấm màu + nhãn) duyệt chưa? | bỏ chấm bên cạnh checkbox, sử dụng checkbox từ shadcn |
| 4 | Phụ thuộc và rủi ro | Checkbox lệch quy tắc chip bật/tắt của DESIGN.md; xử lý thế nào? | Task cập nhật DESIGN.md |
| 4 | Trạng thái lỗi, rỗng, tải | Thao tác bật/tắt, tắt hết, đang tải có đổi gì không? | Giữ nguyên |
| 5 | Duyệt thiết kế | Mockup đã bỏ chấm màu, dùng shadcn Checkbox + nhãn trong nhóm "Hiển thị:". Duyệt bản này? | Duyệt |

## 4. Phân tích và gợi ý
- **Vấn đề:** chip lọc loại Mục lịch (feat-0024, feat-0034) khi bật dùng nền `accent` đặc giống nút chính; cả hai bật mặc định (vắng `?types=` = bật hết) nên trông như hai nút hành động.
- **Giải pháp đã chốt:** thay hàng chip bằng nhóm checkbox có tiêu đề nhìn thấy "Hiển thị:" (`fieldset` + `legend`, ink-secondary 14px), mỗi mục là shadcn `Checkbox` 20px + nhãn chữ, cả hàng là vùng chạm ≥ 44px; không chấm màu, không ✓ thêm ngoài dấu của Checkbox. Nhãn và các ô cùng một hàng, xuống dòng khi thiếu chỗ (chữ 200%).
- **Hành vi giữ nguyên:** tick/bỏ tick đẩy `?types=` như cũ (giữ `view`, `date`), cho tắt hết và hiện câu nhắc sẵn có, `aria-busy` khi đang chuyển; bàn phím Space bật/tắt, Tab qua từng ô.
- **Phạm vi:** chỉ `/calendar` (`CalendarTypeChips`). `cmp:Chip`, `cmp:ChipRow` và các hàng chip khác giữ nguyên. Không đổi Dashboard.
- **DESIGN.md:** bổ sung ngoại lệ — bộ lọc hiển thị loại Mục lịch dùng checkbox (cùng nhóm ngoại lệ với checkbox Việc) ở mục "Trạng thái active" và mục "Vẫn dùng chip cho".
- **Rủi ro:** e2e/test cũ tìm `role=button[aria-pressed]` của chip lọc; kiểm và cập nhật nếu có. Khoảng cách dọc của hàng mới trên điện thoại không đẩy lưới/card xuống quá nhiều.
- **AD:** AD-7 chỉ token màu; AD-8 chuỗi `calendar.types.*` ở `vi.ts`; AD-10 className tên component.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:CalendarTypeChips | Bộ lọc loại Mục lịch dạng checkbox | Giống: bật/tắt loại, đẩy ?types=; khác: checkbox + tiêu đề nhóm thay chip | Cần | Mở rộng | Giữ tên và logic, chỉ đổi phần hiển thị | thiết kế lại dạng checkbox, không phải button như hiện tại |
| cmp:Chip, cmp:ChipRow | Không dùng cho bộ lọc này nữa | Giống: thành phần chọn nhiều; khác: dùng chung 16 nơi | Không | Tái sử dụng | Giữ nguyên cho các nơi khác, không sửa | Chỉ chip loại trên /calendar (Recommended) |
| cmp:TodoCheckbox | Hộp kiểm bật/tắt loại | Giống: dựng trên shadcn Checkbox; khác: tick Việc có online guard và vùng chạm riêng | Không | Tạo mới | Dùng thẳng shadcn Checkbox như người dùng yêu cầu | bỏ chấm bên cạnh checkbox, sử dụng checkbox từ shadcn |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `src/features/calendar/components/CalendarTypeChips.tsx`: thay `ChipRow` + `Chip` bằng `<fieldset>` có `<legend>` "Hiển thị:" (`text-sm text-ink-secondary`) và mỗi loại một `<label>` chứa `Checkbox` của `src/components/ui/checkbox.tsx` (`className="size-5"`) + nhãn `t(item.labelKey)`; `label` là `inline-flex min-h-11 items-center gap-2.5 cursor-pointer`; `onCheckedChange` gọi `handleToggle` sẵn có. Giữ tên component, `data-calendar-type-chips`, `aria-busy`.
- `src/lib/i18n/vi.ts`: thêm `calendar.types.legend: "Hiển thị:"`; `calendar.types.groupLabel` không còn dùng thì gỡ.
- `_bmad-output/planning-artifacts/ux-designs/ux-life-manager-2026-11-22/DESIGN.md`: thêm ngoại lệ bộ lọc loại Mục lịch dùng checkbox ở "Không thuộc quy tắc này" và cạnh dòng "Vẫn dùng chip cho".
- Không bảng, không migration, không thư viện mới, không token mới.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0090/](design/feat-0090/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0090/ui-ux-pro-max.md](design/feat-0090/ui-ux-pro-max.md)
- Mã duyệt: `9483ef83` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0090/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 9483ef83 — nguyên văn người dùng: «duyệt 9483ef83» (2026-12-06 13:11)

## 8. Phạm vi và tiêu chí chấp nhận
- Trên `/calendar` (390/768/1280) hàng chip "Sự kiện" / "Hóa đơn" được thay bằng nhóm "Hiển thị:" gồm hai shadcn Checkbox kèm nhãn, đúng mockup; không chấm màu.
- Trình đọc màn hình đọc nhóm "Hiển thị:" và từng ô là checkbox đã chọn/chưa chọn; Tab tới từng ô, Space bật/tắt; vòng focus thấy rõ.
- Tick/bỏ tick đổi `?types=` và lịch (lưới, card tuần, chi tiết ngày) đúng như trước; tắt hết vẫn hiện câu nhắc; tải lại giữ trạng thái.
- Chạm vào cả nhãn bật/tắt được; mỗi hàng cao ≥ 44px; chữ 200% xuống dòng, không tràn ngang.
- Sáng/tối dùng token sẵn có; các hàng chip khác (Ghi chú, Công thức, Tìm kiếm…) không đổi.
- DESIGN.md ghi ngoại lệ checkbox cho bộ lọc loại Mục lịch.

## 9. Checklist
- [x] CalendarTypeChips dựng fieldset + legend "Hiển thị:" + shadcn Checkbox, giữ logic ?types=
- [x] Chuỗi calendar.types.legend ở vi.ts; gỡ chuỗi không còn dùng
- [x] Cập nhật DESIGN.md (ngoại lệ checkbox cho bộ lọc loại Mục lịch)
- [x] Rà và cập nhật test/e2e đang tìm chip lọc theo aria-pressed
- [x] Kiểm trình duyệt 390/768/1280 sáng và tối, bàn phím, trình đọc nhãn, chữ 200%, vùng chạm ≥ 44px; ảnh vào design/<id>/screens/
- [x] Hồi quy: bật/tắt, tắt hết, chi tiết ngày, card tuần, các hàng chip khác
- [x] vitest, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ cmp:CalendarTypeChips

## 11. Nhật ký task
- 2026-12-06 13:11 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-06 13:11 · started · ready → in-progress
- 2026-12-06 13:15 · review · in-progress → review
- 2026-12-06 13:15 · done · Lịch: bộ lọc Sự kiện/Hóa đơn thành nhóm checkbox 'Hiển thị:' để không bị hiểu là nút hành động

## 12. Kết quả và Report
## Đã làm
- `CalendarTypeChips` thay hàng chip bằng nhóm `fieldset` có `legend` "Hiển thị:" (ink-secondary, 14px) và mỗi loại một shadcn `Checkbox` 20px + nhãn trong `label` cao ≥ 44px; logic `?types=` (giữ `view`, `date`, cho tắt hết, `aria-busy`) không đổi.
- `vi.ts`: thêm `calendar.types.legend`, gỡ `calendar.types.groupLabel` không còn dùng.
- DESIGN.md: thêm ngoại lệ checkbox cho bộ lọc loại Mục lịch ở mục "Trạng thái active" và cạnh quy tắc dùng chip.

## Kiểm thử
- Vitest 389/389, tsc, eslint, `next build` đạt. Không có test/e2e nào tìm chip lọc theo `aria-pressed`.
- Trình duyệt (Cốc Cốc, bản build cổng 3100, DB local) ở 390/768/1280, mỗi độ rộng PASS: nhóm có tên "Hiển thị:", hai checkbox `aria-checked`, không còn `aria-pressed`, nhãn cùng hàng, hàng ≥ 44px, chạm nhãn tắt Sự kiện → `?types=finance` và lịch ẩn Sự kiện, tải lại giữ trạng thái, Space tắt Hóa đơn → `?types=none`, vòng focus, câu nhắc trong chi tiết ngày khi tắt hết, bật lại, chữ 200%, trang Ghi chú không đổi, không lỗi console.
- Ảnh chụp: `design/feat-0090/screens/` gồm feat-0090-{390,768,1280}-{light,dark}.png và state-none-*.png.

## Lệch kế hoạch
- Không. Code-review do agent tự rà soát diff (không chạy bộ reviewer song song).

## Việc còn lại
- Không có.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát diff: chỉ đổi CalendarTypeChips, vi.ts, DESIGN.md; không còn phát hiện mở. Unit, build và trình duyệt 390/768/1280 đều đạt.

