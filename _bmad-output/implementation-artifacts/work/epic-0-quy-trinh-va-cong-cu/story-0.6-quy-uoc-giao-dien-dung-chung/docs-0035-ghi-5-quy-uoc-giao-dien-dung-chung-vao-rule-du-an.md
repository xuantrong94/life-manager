---
id: docs-0035
type: docs
epic: "0"
story: "0.6"
title: "Ghi 5 quy ước giao diện dùng chung vào rule dự án"
description: "Đưa quy ước shadcn, class gốc, tab/chip active, nowrap và skeleton vào nguồn rule, gỡ câu mâu thuẫn và cấu hình agent nạp rule; không sửa mã sản phẩm."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: fcf87fc9
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: []
created: 2026-11-26 07:27
closed: 2026-11-26 07:36
closed_by: agent
speckit_dir: specs/031-ui-convention-rules
---

# docs-0035 — Ghi 5 quy ước giao diện dùng chung vào rule dự án

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Đưa quy ước shadcn, class gốc, tab/chip active, nowrap và skeleton vào nguồn rule, gỡ câu mâu thuẫn và cấu hình agent nạp rule; không sửa mã sản phẩm.

## 2. Yêu cầu thô
Nguyên văn người dùng: "tôi đã thêm một vài lưu ý ở temp/comments.md
hãy tư vấn sắp xếp vào các rule hoặc quy định dự án"; "Nền accent đặc"; "Bắt đầu làm rõ".

Nội dung temp/comments.md:

````markdown
# Các vấn đề cần fix & cải thiện

## Ưu tiên sử dụng shadcn components

- phát hiện các component không sử dụng component của shadcn mà tự khai báo riêng
- yêu cầu sử dụng component của shadcn để đồng bộ toàn dự án

## Quy ước đặt tên component với tailwindcss

class của element cấp cao nhất của mỗi component mới cần được bắt đầu bằng chính tên của component đó  
ví dụ:
return (<div className="NewComponent flex ..."><></></div>)

## Tab/Chip & Active

Active tab/chip hiện tại có vấn đề layout shift do có sự thay đổi kích thước, quy định:
- Không thêm icon check ✓ ở active tab/chip
- Không thay đổi font-weight của content
- Sử dụng đổi màu border / background / color để thể hiện tình trạng active
- Yêu cầu đồng bộ toàn dự án

## Tab / Chip / Button text

Yêu cầu white-space: nowrap, không cho phép text xuống hàng

## Skeleton

Dựa trên giao diện ở trạng thái hoàn thành để thiết kế, tránh layout shift
````

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Nguồn sự thật | Nơi ghi bản chính của 5 quy ước giao diện nên là đâu? | Chia theo loại (AD-10 cho quy ước viết code; DESIGN.md, EXPERIENCE.md cho giao diện; hiến chương 1.3.0 và MASTER.md dẫn lại) |
| 1 | Đối tượng đọc | Các quy ước này viết cho ai đọc? | Bạn và agent |
| 1 | Phạm vi và loại trừ | Ngoài ghi rule và gỡ câu cho nhãn xuống dòng, task làm thêm tới đâu (không sửa mã sản phẩm)? | Thêm cấu hình agent |
| 1 | Phạm vi và loại trừ | Class gốc trùng tên component áp dụng cho component nào? | Mới và khi sửa |
| 2 | Phạm vi và loại trừ | Rule dùng shadcn nên chặt tới mức nào? | Bắt buộc, có ngoại lệ |
| 2 | Phạm vi và loại trừ | TabBar và SideNav hiển thị mục đang chọn thế nào? | Chỉ đổi màu |
| 2 | Phạm vi và loại trừ | Chấm màu trên chip active xử lý thế nào? | Thêm viền chấm |
| 2 | Nguồn sự thật | Task gắn vào story nào? | Story mới 0.6 |

## 4. Phân tích và gợi ý
- Mâu thuẫn cần gỡ: MASTER.md cho nhãn dài xuống hai dòng (dòng "Language"). Giữ quyền xuống dòng cho nội dung thẻ, danh sách; riêng tab, chip, nút thì nowrap. Câu cấm cắt chữ bằng "…" giữ nguyên.
- Mô tả chip "nền đặc nhẹ" (DESIGN.md) và "light solid fill" (MASTER.md) phải thay bằng nền accent đặc + on-accent.
- DESIGN.md mới có on-accent-dark, thiếu on-accent cho chế độ sáng: thêm '#FFFFFF' như MASTER.md (mã hex đã có trong tập, validate.py không lệch).
- Lý do chọn nền đặc: card-green so với nền trang chỉ 1.15:1 (sáng), 1.21:1 (tối); accent so với nền trang 4.9:1 và 8.07:1.
- Chip active cùng màu nút chính: không tính là nút chính thứ hai; phân biệt bằng kích thước, vị trí.
- Phạm vi "tab/chip" gồm cả chip chọn giá trị trong sheet; không gồm checkbox Việc, icon trên nút hành động, ô ngày đang chọn trên lịch.
- Vòng viền chấm màu dùng cách vẽ không chiếm chỗ.
- AD-10 mới: các chỗ ghi "AD-1…9" (constitution, AGENTS.md) phải cập nhật. Khi mâu thuẫn, ARCHITECTURE-SPINE vẫn thắng về kiến trúc; DESIGN.md thắng về giao diện.
- customize.toml của bmad-code-review có persistent_facts (mảng, nối thêm): ghi đè tại _bmad/custom/bmad-code-review.toml là dùng được.
- Mã hiện tại chưa khớp rule (dấu ✓ và đổi font-weight ở tab/chip; Button nền chưa nowrap; nhiều thẻ HTML thô; trang Thu chi dùng chung một skeleton). Sửa ở task sau của Story 0.6.
- feat-0034 đang in-progress: task này tạo ở ready, chỉ bắt đầu khi không còn task in-progress.
- speckit-analyze (2026-11-26): 9/9 FR có việc tương ứng (FR-001→T001–T003; FR-002→T002, T004; FR-003→T004, T007; FR-004→T006; FR-005→T005; FR-006→T008; FR-007→T002; FR-008, FR-009→T001); 0 vấn đề CRITICAL/HIGH.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

Không có: quy ước giao diện, chip, skeleton, nowrap, shadcn (registry chỉ có component hiện có và hàm cn; không có mục nào là tài liệu quy ước).

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Chỉ sửa tài liệu và cấu hình agent; không tạo, đổi mục registry.

- `_bmad-output/planning-artifacts/architecture/architecture-life-manager-2026-11-22/ARCHITECTURE-SPINE.md`: thêm AD-10 (shadcn và ngoại lệ; class gốc trùng tên component).
- `_bmad-output/planning-artifacts/ux-designs/ux-life-manager-2026-11-22/DESIGN.md`: trạng thái active (tab, chip, TabBar, SideNav, chấm màu), nowrap, token on-accent chế độ sáng.
- `…/ux-life-manager-2026-11-22/EXPERIENCE.md`: tiêu chí skeleton ở trạng thái "Đang tải".
- `design-system/life-manager/MASTER.md`: đồng bộ, gỡ câu trái, thêm checklist trước bàn giao.
- `.specify/memory/constitution.md` (1.3.0), `AGENTS.md`, `docs/project-state/locations.md`: dẫn tới nguồn chính.
- `_bmad/custom/bmad-build.toml`, `_bmad/custom/bmad-code-review.toml`: nạp nguồn rule.
- `_bmad-output/planning-artifacts/epics.md`: Story 0.6 (đã thêm khi làm rõ, theo trả lời của người dùng).

Nội dung rule:
1. shadcn: bắt buộc; thứ tự tra components/ui, components/shared, shadcn CLI; component shared dựng trên component nền shadcn nếu có. Ngoại lệ: input ẩn, bên trong components/ui, shadcn không đáp ứng (ghi lý do trong task). Tab điều hướng bằng URL dùng Link với kiểu shadcn.
2. Class gốc: phần tử cấp cao nhất có tên component (PascalCase) đứng đầu className; gốc là component khác thì truyền qua className; miễn fragment, component không render DOM, components/ui. Không dùng class này để viết CSS. Áp dụng cho component mới và khi sửa.
3. Active: tab/chip dạng viên thuốc dùng nền, viền accent và chữ on-accent; không ✓; không đổi font-weight, độ dày viền, padding, icon; giữ aria-pressed/selected/current. Chấm màu có vòng viền on-accent không chiếm chỗ. TabBar đổi màu chữ và icon sang accent; SideNav giữ nền nhạt; cả hai không đổi font-weight.
4. nowrap: chữ tab, chip, nút không xuống dòng; thiếu chỗ thì hàng cuộn ngang hoặc cả phần tử xuống hàng; không "…", không cuộn ngang cả trang; kiểm 375px và chữ 200%.
5. Skeleton: khớp bố cục, kích thước, khoảng cách, breakpoint của giao diện đã tải xong; phần tĩnh không chờ dữ liệu hiển thị thật; mỗi tab/view khác bố cục có skeleton riêng; đổi giao diện thì cập nhật skeleton cùng task; so ảnh đang tải và đã tải ở 390/768/1280.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt fcf87fc9 — nguyên văn người dùng: «chuyển trạng thái feat-0034 sang pending - ghi chú do task điều chỉnh sau đó duyệt fcf87fc9» (2026-11-26 07:26)

## 8. Phạm vi và tiêu chí chấp nhận
**Phạm vi:** ghi 5 quy ước vào nguồn chính, đồng bộ tài liệu dẫn lại, cấu hình agent nạp và rà soát theo rule. **Ngoài phạm vi:** sửa mã sản phẩm; kiểm tự động trong validate.py.

- Mỗi quy ước có đúng một nơi ghi đầy đủ; nơi khác dẫn tới hoặc tóm tắt không trái.
- Không còn câu cho tab/chip/nút xuống dòng hoặc mô tả chip active nền nhạt.
- Hiến chương 1.3.0, có nhật ký ghi người dùng đồng ý.
- bmad-build và bmad-code-review nạp được nguồn rule (đối chiếu với customize.toml của từng skill).
- `python3 scripts/work/validate.py` không phát sinh lỗi mới.

## 9. Checklist
- [x] ARCHITECTURE-SPINE.md có AD-10 (shadcn, class gốc)
- [x] DESIGN.md có quy ước active, nowrap và token on-accent chế độ sáng
- [x] EXPERIENCE.md có tiêu chí skeleton
- [x] MASTER.md đồng bộ, hết câu trái, checklist trước bàn giao có 5 mục
- [x] Hiến chương lên 1.3.0 và ghi nhật ký; AGENTS.md, locations.md dẫn đúng
- [x] bmad-build.toml và bmad-code-review.toml nạp rule, đã đối chiếu customize.toml
- [x] Tìm toàn bộ tài liệu nguồn: không còn câu mâu thuẫn hoặc "AD-1…9" lỗi thời
- [x] validate.py không phát sinh lỗi mới; không file nào trong src/ bị task này sửa

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ sửa tài liệu và cấu hình agent

## 11. Nhật ký task
- 2026-11-26 07:27 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-26 07:28 · started · ready → in-progress
- 2026-11-26 07:28 · note · Người dùng đồng ý sửa hiến chương 1.2.0 → 1.3.0 (duyệt fcf87fc9; chọn 'Chia theo loại'). Sửa thêm docs/ngu-canh-ui-ux-pro-max.md để gỡ câu cho xuống dòng trái rule nowrap.
- 2026-11-26 07:28 · note · Còn mở checklist 7: TabBar chỉ đổi màu (accent so ink-secondary 1.08:1 sáng, 1.17:1 tối) trái EXPERIENCE.md 'trạng thái không chỉ biểu thị bằng màu'; chờ người dùng quyết.
- 2026-11-26 07:29 · note · Người dùng chọn 'Thêm vạch chỉ báo' cho TabBar (bổ sung so với mục 6: không còn 'chỉ đổi màu'), để không trái EXPERIENCE.md 'trạng thái không chỉ biểu thị bằng màu'.
- 2026-11-26 07:34 · note · bmad-code-review 5/5 lớp: 7 điểm cần quyết, 7 bản vá, 3 để sau (specs/031-ui-convention-rules/review.md). Mục 7 checklist đã tick sớm: còn AD-1…9 trong bmad-task/SKILL.md, sẽ vá.
- 2026-11-26 07:35 · note · Người dùng chọn 'Làm theo đề xuất' cho 7 điểm D1–D7 và áp dụng P1–P7 (specs/031-ui-convention-rules/review.md). Bổ sung so với nội dung đã duyệt: ngoại lệ nowrap cho TabBar/thanh bên thu gọn; phạm vi shadcn; class gốc lồng nhau; skeleton; vạch SideNav; focus và forced-colors; giữ câu viết ngắn nhãn nút. Sửa thêm .claude/skills/bmad-task/SKILL.md (AD-1…10).
- 2026-11-26 07:36 · review · in-progress → review
- 2026-11-26 07:36 · done · Rule dự án có 5 quy ước giao diện (shadcn, class gốc, trạng thái active, nowrap, skeleton) và agent được cấu hình để nạp

## 12. Kết quả và Report
**Đã làm:** thêm AD-10 (shadcn, class gốc); quy tắc trạng thái active và chữ tab/chip/nút trong DESIGN.md (kèm token on-accent); tiêu chí Skeleton trong EXPERIENCE.md; đồng bộ MASTER.md, hiến chương 1.3.0, AGENTS.md, locations.md; bmad-build và bmad-code-review nạp rule, thêm lớp ui-conventions; Story 0.6.

**Kiểm thử:** tìm câu mâu thuẫn và "AD-1…9" trong tài liệu và skill; đọc được TOML của bmad-code-review; script resolve cấu hình thấy phần ghi đè; registry.py check chạy khi code dở của feat-0034 được cất bằng git stash.

**Lệch kế hoạch:** thêm vạch chỉ báo cho TabBar và SideNav, ngoại lệ nowrap cho TabBar/thanh bên thu gọn, phạm vi shadcn, class gốc lồng nhau, chi tiết skeleton, focus và forced-colors (người dùng chốt khi thực hiện); sửa thêm docs/ngu-canh-ui-ux-pro-max.md và bmad-task/SKILL.md. Không chạy lại 5 lớp rà soát sau khi vá; lớp ui-conventions bản đã sửa chưa chạy thử. speckit-analyze được đối chiếu gọn, ghi trong analysis.md.

**Việc còn lại:** sửa mã cho khớp rule (task của Story 0.6); bmad-build chưa chắc truyền rule cho lớp rà soát và agent thực hiện; chưa có kiểm tự động cho _bmad/custom/*.toml. Chi tiết: specs/031-ui-convention-rules/review.md.

### Kết quả code-review
Xanh (0 phát hiện mở). bmad-code-review 5/5 lớp: 7 điểm người dùng chốt, 7 bản vá đã áp dụng, 3 việc để sau, 4 phát hiện bị loại; không chạy lại sau khi vá.

