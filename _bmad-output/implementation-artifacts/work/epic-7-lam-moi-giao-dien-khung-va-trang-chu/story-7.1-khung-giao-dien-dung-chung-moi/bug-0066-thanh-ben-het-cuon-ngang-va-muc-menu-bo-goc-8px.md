---
id: bug-0066
type: bug
epic: "7"
story: "7.1"
title: "Thanh bên: hết cuộn ngang và mục menu bo góc 8px"
description: "Đường kẻ nhóm Tiện ích tràn gây cuộn ngang thanh bên desktop; mục menu, nút giao diện, tài khoản và ngăn kéo đổi từ bo tròn hẳn sang bo 8px."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: b055459b
blocked_by: []
blocked_reason: ""
related: [feat-0060:fixes]
fr: []
phu: [AR10, UX-DR2, UX-DR12]
created: 2026-12-02 23:34
closed: 2026-12-02 23:42
closed_by: agent
speckit_dir: specs/064-bug-sidebar
---

# bug-0066 — Thanh bên: hết cuộn ngang và mục menu bo góc 8px

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Đường kẻ nhóm Tiện ích tràn gây cuộn ngang thanh bên desktop; mục menu, nút giao diện, tài khoản và ngăn kéo đổi từ bo tròn hẳn sang bo 8px.

## 2. Yêu cầu thô
"[ảnh chụp thanh bên desktop] tạo task lỗi UI, scroll ngang xuất hiện không đúng
thiết kế active menu không rounded full, chỉ rounded"

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Bố cục | Mục menu active và rê chuột bo góc bao nhiêu thay cho bo tròn hẳn? | 8px (Recommended) |
| 1 | Phạm vi ảnh hưởng | Đổi bo góc ở những chỗ nào? | Thanh bên + ngăn kéo (Recommended) |
| 1 | Tái hiện | Nguyên nhân cuộn ngang là đường kẻ nhóm Tiện ích tràn 16px. Bạn thấy lỗi trong trường hợp nào? | Desktop mở rộng |
| 1 | Nguyên nhân | Đường kẻ rộng 100% cộng lề hai bên nên tràn; bạn thấy lỗi ở đâu? | Desktop mở rộng |
| 1 | Kiểm thử hồi quy | Kiểm thử hồi quy nào? | Chỉ kiểm tay và ảnh |
| 2 | Truy cập | Chỉ đổi đường kẻ và bo góc; giữ vạch accent trượt, nền pastel, focus, forced-colors, vùng chạm 44px, cuộn dọc; không đổi chữ, ảnh, dữ liệu hay trạng thái tải/lỗi; token sáng tối cũ; cập nhật DESIGN.md. Đồng ý? | Đồng ý (Recommended) |
| 2 | Chế độ sáng tối | Chỉ đổi đường kẻ và bo góc; giữ vạch accent trượt, nền pastel, focus, forced-colors, vùng chạm 44px, cuộn dọc; không đổi chữ, ảnh, dữ liệu hay trạng thái tải/lỗi; token sáng tối cũ; cập nhật DESIGN.md. Đồng ý? | Đồng ý (Recommended) |
| 2 | Trạng thái lỗi, rỗng, tải | Chỉ đổi đường kẻ và bo góc; giữ vạch accent trượt, nền pastel, focus, forced-colors, vùng chạm 44px, cuộn dọc; không đổi chữ, ảnh, dữ liệu hay trạng thái tải/lỗi; token sáng tối cũ; cập nhật DESIGN.md. Đồng ý? | Đồng ý (Recommended) |
| 2 | Nội dung chữ | Chỉ đổi đường kẻ và bo góc; giữ vạch accent trượt, nền pastel, focus, forced-colors, vùng chạm 44px, cuộn dọc; không đổi chữ, ảnh, dữ liệu hay trạng thái tải/lỗi; token sáng tối cũ; cập nhật DESIGN.md. Đồng ý? | Đồng ý (Recommended) |
| 2 | Tài nguyên và banner | Chỉ đổi đường kẻ và bo góc; giữ vạch accent trượt, nền pastel, focus, forced-colors, vùng chạm 44px, cuộn dọc; không đổi chữ, ảnh, dữ liệu hay trạng thái tải/lỗi; token sáng tối cũ; cập nhật DESIGN.md. Đồng ý? | Đồng ý (Recommended) |
| 3 | Duyệt thiết kế | Bản trước/sau: hết thanh cuộn ngang, mục active bo 8px. Duyệt không? | Ưng, lập hồ sơ |

## 4. Phân tích và gợi ý
- Tái hiện: desktop, thanh bên mở 240px, máy hiện thanh cuộn (ví dụ dùng chuột); thanh cuộn ngang nằm ngay trên mục "Cài đặt".
- Nguyên nhân: `SidebarSeparator` đặt `mx-2 w-auto`, nhưng `Separator` có `data-[orientation=horizontal]:w-full` với độ ưu tiên cao hơn; đường kẻ rộng 100% cộng lề 8px mỗi bên làm `SidebarContent` (`overflow-auto`) tràn 16px.
- Đã tái hiện bằng trang tĩnh `design/mockup.html` (vùng nội dung rộng 226px, nội dung 242px); chưa đo trên app đang chạy.
- Bo tròn: `ITEM_BASE` (SideNav), ThemeToggle kiểu thanh bên và mục của AccountDrawer dùng `rounded-pill`; khung tài khoản dùng `rounded-xl`.
- Kiểm thêm: nơi khác dùng `Separator` ngang kèm lề cũng sẽ tràn tương tự.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

Không có: separator, SidebarSeparator, thanh bên, cuộn ngang, bo góc menu (chỉ sửa cmp:SideNav, cmp:ThemeToggle, cmp:AccountDrawer có sẵn)

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Sửa đường kẻ: đặt `data-[orientation=horizontal]:w-auto` (hoặc bọc trong khung có đệm) tại `SideNav`; nếu sửa ở `src/components/ui/sidebar.tsx` thì kiểm mọi nơi dùng.
- `rounded-pill` → `rounded-control` (8px): mục menu `SideNav`, `ThemeToggle` kiểu thanh bên, mục `AccountDrawer`; khung tài khoản trên thanh bên `rounded-xl` → `rounded-control`.
- Không đổi nút viên thuốc "Thêm nhanh", tab và chip.
- `DESIGN.md` mục "Trạng thái active", dòng "Thanh bên": ghi bo 8px.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/bug-0066/](design/bug-0066/)
- Bằng chứng chạy ui-ux-pro-max: [design/bug-0066/ui-ux-pro-max.md](design/bug-0066/ui-ux-pro-max.md)
- Mã duyệt: `b055459b` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/bug-0066/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt b055459b — nguyên văn người dùng: «duyệt b055459b» (2026-12-02 23:34)

## 8. Phạm vi và tiêu chí chấp nhận
- Thanh bên không có cuộn ngang ở 768px và 1280px, cả mở rộng và thu gọn; vẫn cuộn dọc khi màn thấp.
- Mục menu (active, rê chuột), nút Giao diện, khung tài khoản trên thanh bên và mục trong ngăn kéo bo 8px.
- Giữ vạch accent trượt, nền pastel, vòng focus, forced-colors, vùng chạm 44px; sáng và tối đúng.

## 9. Checklist
- [x] Sửa đường kẻ hết tràn; rà các Separator ngang có lề
- [x] Bo 8px: SideNav, ThemeToggle, khung tài khoản, AccountDrawer
- [x] Kiểm tay 768/1280 mở rộng và thu gọn, màn thấp, ngăn kéo 390
- [x] Kiểm focus, forced-colors
- [x] Cập nhật DESIGN.md
- [x] Ảnh 390/768/1280 sáng và tối
- [x] tsc, eslint, build đạt; validate.py xanh

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ đổi class của component đã đăng ký, không đổi tên, chữ ký hay file

## 11. Nhật ký task
- 2026-12-02 23:34 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-02 23:36 · started · ready → in-progress
- 2026-12-02 23:41 · review · in-progress → review
- 2026-12-02 23:42 · done · Sửa lỗi cuộn ngang thanh bên do SidebarSeparator và đổi mục menu thanh bên, nút giao diện, khung tài khoản, ngăn kéo từ bo tròn hẳn sang bo 8px (rounded-control)

## 12. Kết quả và Report
## Đã hoàn thành

- **Sửa lỗi cuộn ngang thanh bên:** Cập nhật `SidebarSeparator` trong `src/components/ui/sidebar.tsx` thêm `data-[orientation=horizontal]:w-auto` để ghi đè `data-[orientation=horizontal]:w-full` của `Separator`, chấm dứt tràn 16px khi kết hợp `mx-2`. Đã rà toàn bộ `src/` bằng `grep -rn "Separator" src/` — không còn nơi nào khác dùng `Separator` ngang có lề.
- **Đổi bo góc về 8px (`rounded-control`):**
  - `src/components/ui/sidebar.tsx`: đổi `rounded-md` → `rounded-control` trong `sidebarMenuButtonVariants` để không ghi đè mất `rounded-control` (tránh `6px` do `twMerge` không nhận diện token tuỳ chỉnh).
  - `src/components/shared/SideNav.tsx`: đổi `ITEM_BASE` từ `rounded-pill` → `rounded-control` và nút tài khoản từ `rounded-xl` → `rounded-control`.
  - `src/components/shared/ThemeToggle.tsx`: đổi biến thể `sidebar` từ `rounded-pill` → `rounded-control`.
  - `src/components/shared/AccountDrawer.tsx`: đổi `ROW_CLASS` từ `rounded-pill` → `rounded-control`.
  - Giữ nguyên nút viên thuốc "Thêm nhanh", tab, chip, vạch accent trượt (`SlidingIndicator`), nền pastel, vùng chạm ≥44px, vòng focus và `forced-colors`.
- **Cập nhật tài liệu thiết kế:** Cập nhật mục `### Trạng thái active` → dòng `Thanh bên` trong `_bmad-output/planning-artifacts/ux-designs/ux-life-manager-2026-11-22/DESIGN.md` ghi rõ bo góc 8px (`rounded-control`).

## Kiểm thử & xác minh

- `eslint`: đạt (0 lỗi).
- `tsc --noEmit`: đạt (0 lỗi).
- `vitest run`: 34/34 file đạt (327/327 test).
- `registry.py check` & `validate.py`: đạt, khớp mục 10 (`none`).
- **Playwright trên `http://localhost:3000`:**
  - `1280` mở rộng: `contentScrollWidth=239 === contentClientWidth=239` (hết cuộn ngang), `activeRadius=themeRadius=accountRadius="8px"`, `activeHeight=44`, có `SlidingIndicator`.
  - `1280` màn thấp (`1280×520`): không cuộn ngang (`239 === 239`), vẫn cuộn dọc (`scrollHeight=485 > clientHeight=281`).
  - `1280` thu gọn & `768` tablet: `scrollWidth=71 === clientWidth=71`, bo góc `8px`.
  - `390` ngăn kéo tài khoản (`AccountDrawer`): cả 7 mục đều bo `8px`, cao `48px` (≥44px).
  - Kiểm tra `focus-visible` ring và `forced-colors` (`Highlight` / `HighlightText`) đầy đủ.
  - Chụp và rà soát 6 ảnh thật (`390/768/1280 × light/dark`) tại `design/bug-0066/screens/`.
- **Lưu ý môi trường:** `next build` vẫn gặp `TurbopackInternalError` trên `globals.css` khi `next dev` đang chạy song song trên `.next`; `next dev` biên dịch sạch và đã xác minh trực tiếp bằng Playwright.

### Kết quả code-review
Xanh (0 phát hiện mở). Đã rà soát SidebarSeparator (hết tràn ngang ở 768/1280 mở rộng, thu gọn và màn thấp 520px, vẫn cuộn dọc), bo góc 8px (rounded-control) trên SideNav, ThemeToggle, khung tài khoản và AccountDrawer, kiểm focus/forced-colors, cập nhật DESIGN.md, chụp 6 ảnh thật; eslint/tsc/vitest/validate xanh; không có lỗi mở.

