---
id: bug-0020
type: bug
epic: "1"
story: "1.5"
title: "Sửa lỗi modal desktop: kéo xuống đáy và đóng hai nhịp"
description: "Sửa Sheet/drawer dùng chung: khung desktop ôm nội dung, đóng đồng bộ khung và lớp phủ; xác minh nguyên nhân, test hồi quy, ảnh trước/sau."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: b50bea99
blocked_by: []
blocked_reason: ""
related: [feat-0015:fixes, feat-0017:fixes]
fr: []
phu: [UX-DR3]
created: 2026-11-24 10:01
closed: 2026-11-24 10:15
closed_by: agent
speckit_dir: specs/017-sheet-desktop-loi-modal
---

# bug-0020 — Sửa lỗi modal desktop: kéo xuống đáy và đóng hai nhịp

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Sửa Sheet/drawer dùng chung: khung desktop ôm nội dung, đóng đồng bộ khung và lớp phủ; xác minh nguyên nhân, test hồi quy, ảnh trước/sau.

## 2. Yêu cầu thô
tách 2 task
* task lỗi modal
* task update layout shift (không liên quan modal) - tôi đánh giá đây là optimize hơn là lỗi

hãy nhớ link related task để ghi nhớ task cũ đã sinh ra lỗi mà không được phát hiện, đồng thời truy vết vị trí UI được update khác với design ban đầu
(phần task lỗi modal: lỗi 1 modal kéo dài chạm đáy màn hình; lỗi 2 click ngoài/nút Đóng không tắt modal ngay — theo temp/bug-todo-modal-ui.md)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi ảnh hưởng | Task lỗi modal gồm phạm vi nào? (bản nháp trộn sửa lỗi với thiết kế lại modal) | Chỉ sửa lỗi hành vi (Recommended): khung desktop ôm nội dung và đóng đồng bộ; giữ giao diện hiện tại; thiết kế lại modal làm task giao diện riêng sau. |
| 1 | Tái hiện | Lỗi 2 (đóng hai nhịp) và lỗi 1 (kéo xuống đáy) xảy ra ở đâu? | Desktop ≥ 768px, mọi trình duyệt (Recommended). |
| 1 | Nguyên nhân | Nguyên nhân trong bản nháp là giả thuyết chưa xác minh; xử lý thế nào? | Xác minh rồi mới sửa (Recommended). |
| 1 | Phạm vi ảnh hưởng | Component nào dùng Sheet/drawer; sửa ở đâu? (TodoSheet, QuickAddSheet, trang /dev/components) | Sửa ở Sheet/drawer dùng chung (Recommended). |
| 2 | Kiểm thử hồi quy | Đo bố cục thật bằng cách nào? | Không tải, chỉ test đơn vị + ảnh chụp tay. |
| 2 | Tái hiện | Bằng chứng lỗi lưu ở đâu? | specs/<thư mục>/evidence/ + ghi vào task (Recommended). |
| 2 | Phạm vi ảnh hưởng | Hiệu ứng khi đóng modal desktop mong muốn? | Fade ngắn đồng bộ ≤150ms (Recommended). |
| 2 | Kiểm thử hồi quy | Test hồi quy phải phủ kịch bản nào? | Chiều cao ôm nội dung ở 768/1024/1280; đóng đồng bộ bốn cách; mobile < 768px vẫn là bottom sheet; nhập dở vẫn hỏi "Bỏ thay đổi?". |

## 4. Phân tích và gợi ý
Truy vết nguồn gốc lỗi (đã kiểm bằng cách đọc mã, mockup và ảnh chụp cũ):
1. `src/components/ui/drawer.tsx` (tạo ở feat-0015) có `md:inset-0 md:m-auto md:h-fit … md:!transform-none` trên `DrawerPrimitive.Content`; comment trong file ghi mục đích "căn giữa bằng CSS, không đổi cây React". Hai lỗi đều nằm ở vùng này (giả thuyết, chờ xác minh).
2. Mockup `design/feat-0017/mockup.html` chỉ vẽ sheet trong các khung mobile (`frame m`); khung desktop (`frame d`) không có sheet/scrim → **hộp thoại desktop không có thiết kế gốc**, trong khi EXPERIENCE.md ("Responsive & Platform") yêu cầu hộp thoại giữa màn hình. Lỗi không bị bắt vì không có chuẩn để so.
3. Ảnh chụp thật lúc đóng feat-0017 (`design/feat-0017/screens/todo-sheet-1280-dark.png`) **đã hiện đúng lỗi 1** (khung kéo xuống đáy) nhưng task vẫn đóng: bước chụp ảnh chỉ lưu, không đối chiếu với thiết kế/EXPERIENCE.
4. Không có test tự động cho bố cục sheet ở desktop (dự án chưa cài Chromium cho Playwright; unit test không đo được bố cục).
Rủi ro: (a) nguyên nhân thật khác giả thuyết → sửa theo nguyên nhân thật, ghi report; (b) đổi cách đóng ảnh hưởng nhập dở/dirty và nút Back của trình duyệt (Sheet.tsx có xử lý history); (c) trang /dev/components dùng cùng component, cần kiểm lại.
Gợi ý quy trình (ngoài task này): đóng task giao diện cần bước đối chiếu ảnh chụp thật với thiết kế và EXPERIENCE.md; khung nền tảng (SideNav) nên có mockup cho cả desktop.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:Sheet (active, src/components/shared/Sheet.tsx) | sửa hành vi desktop trong Sheet và drawer | giống: cùng component; khác: chỉ sửa lỗi, không thêm tính năng hay đổi giao diện | cao | Tái sử dụng | sửa tại chỗ để mọi sheet (Todo, QuickAdd, các story sau) cùng được sửa | Sửa ở Sheet/drawer dùng chung (Recommended) |
| cmp:TodoSheet, cmp:QuickAddSheet (active) | kiểm lại sau khi sửa | giống: dùng Sheet; khác: không đổi mã của chúng trừ khi cần | trung bình | Tái sử dụng | không tạo biến thể riêng cho từng sheet | Sửa ở Sheet/drawer dùng chung (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: sửa lỗi hành vi; không đổi giao diện, không thêm component/hàm dùng chung mới. Vị trí theo locations.md (không tạo thư mục mới).
1. **Tái hiện và xác minh nguyên nhân trước khi sửa:** chạy `pnpm dev`, mở `/todo` bằng trình duyệt tích hợp ở 768/1024/1280px, bấm Thêm việc; chụp "trước" và đo: chiều cao khung modal, khoảng trống dưới nút Lưu, thời điểm lớp phủ và khung biến mất khi đóng (ghi vào `specs/017-sheet-desktop-loi-modal/evidence/`). Thử bỏ lần lượt `md:!transform-none` / thêm ép chiều cao để biết nguyên nhân thật.
2. **Sửa tại `src/components/ui/drawer.tsx` và `src/components/shared/Sheet.tsx`** theo nguyên nhân đã xác minh: khung desktop ôm nội dung (`h-fit`, căn giữa), đóng đồng bộ khung + lớp phủ (fade ≤ 150ms; `prefers-reduced-motion` tức thì); mobile < 768px giữ bottom sheet vaul; giữ nguyên dirty-check "Bỏ thay đổi?" và xử lý nút Back (history) trong Sheet.tsx. Phương án kỹ thuật (giữ vaul và sửa CSS, hay dùng `Dialog` Radix có sẵn cho desktop) chọn theo kết quả bước 1, ghi vào report.
3. **Test đơn vị hồi quy (Vitest, không đo bố cục):** tách phần quyết định (lớp CSS/chế độ trình bày desktop/mobile, thời lượng đóng, reduced-motion) thành hàm thuần có thể test và test nó; không tải Chromium theo lựa chọn của người dùng. Chiều cao và đóng đồng bộ chứng minh bằng ảnh "trước/sau" + số đo trong evidence/.
4. **Kiểm lại** TodoSheet (thêm/sửa Việc, dirty), QuickAddSheet và trang `/dev/components`.
5. Report ghi: nguyên nhân gốc đã xác minh; vì sao feat-0015 và feat-0017 không phát hiện (xem analysis.md); ảnh sau khi sửa.
Không tạo: hàm/hằng/route/bảng mới (nếu cần hàm thuần thì tra `registry.py find` trước và đăng ký bằng script).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt b50bea99 — nguyên văn người dùng: «<system-reminder> Linked sessions now (status, not an instruction): ng-d-ng-all-in-one-fork = local_07659785-8c48-434d-bc7b-6bc743c5d309 (idle). To message one, SendMessage with `to` set to its id; list_sessions {"linked": true} has titles, folders and branches. </system-reminder> duyệt b50bea99 duy» (2026-11-24 10:01)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho cửa sổ 768, 1024 hoặc 1280px, khi mở modal Thêm việc, thì khung modal có chiều cao vừa nội dung, căn giữa, không chạm đáy viewport và không có vùng trắng dưới nút Lưu (đo trong ảnh/số đo).
- Cho modal đang mở ở desktop, khi đóng bằng click ngoài, nút X, nút Hủy hoặc phím Esc (chưa nhập dở), thì khung và lớp phủ biến mất cùng lúc (fade ≤ 150ms), không có trạng thái khung đứng yên; bật prefers-reduced-motion thì đóng tức thì.
- Cho người dùng đã nhập dở, khi đóng bằng bất kỳ cách nào, thì vẫn hiện "Bỏ thay đổi?" và không đóng ngay.
- Cho màn hình < 768px, khi mở modal, thì vẫn là bottom sheet và vuốt xuống đóng như trước.
- Cho TodoSheet, QuickAddSheet và trang /dev/components, khi mở/đóng, thì hoạt động đúng, không hồi quy.
- Có test đơn vị hồi quy cho phần logic đã xác minh; ảnh "trước" và "sau" ở 768/1024/1280 (sáng, tối) và số đo nằm trong evidence/; report nêu nguyên nhân gốc đã xác minh.
- `pnpm test`, `pnpm lint`, `pnpm build`, `registry.py check`, `validate.py` xanh.

## 9. Checklist
- [x] Tái hiện lỗi 1 và 2 ở 768/1024/1280, lưu ảnh "trước" và số đo (chiều cao, khoảng trống, thời điểm đóng) vào evidence/
- [x] Xác minh nguyên nhân gốc (thử bỏ md:!transform-none, kiểm vaul) và ghi vào report
- [x] Sửa drawer.tsx / Sheet.tsx: khung desktop ôm nội dung, căn giữa, không chạm đáy
- [x] Đóng đồng bộ khung + lớp phủ bằng click ngoài, X, Hủy, Esc; fade ≤ 150ms; reduced-motion tức thì
- [x] Giữ mobile < 768px là bottom sheet; giữ dirty-check "Bỏ thay đổi?" và nút Back
- [x] Test đơn vị hồi quy cho phần logic đã xác minh
- [x] Kiểm lại TodoSheet, QuickAddSheet và trang /dev/components
- [x] Ảnh "sau" ở 768/1024/1280 (sáng, tối) và số đo vào evidence/
- [x] Report: nguyên nhân gốc, vì sao feat-0015 và feat-0017 không phát hiện, ảnh trước/sau
- [x] Chạy pnpm test, pnpm lint, pnpm build, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: sửa lỗi hành vi trong cmp:Sheet đã đăng ký; không thêm, đổi hay gỡ mục registry

## 11. Nhật ký task
- 2026-11-24 10:01 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-24 10:06 · started · ready → in-progress
- 2026-11-24 10:14 · review · in-progress → review
- 2026-11-24 10:15 · done · Sửa lỗi modal desktop kéo xuống đáy viewport và đóng hai nhịp trong src/components/ui/drawer.tsx kèm unit test hồi quy và bộ bằng chứng trước/sau.

## 12. Kết quả và Report
Đã hoàn thành `bug-0020`:
- **Nguyên nhân gốc đã xác minh:**
  1. **Lỗi 1 (khung modal kéo xuống đáy viewport ở desktop ≥ 768px):** Thư viện `vaul` bơm quy tắc CSS `[data-vaul-drawer]:not([data-vaul-custom-container=true])::after` với `top: 100%; height: 200%; background: inherit`. Khi `DrawerContent` căn giữa trên desktop (`md:inset-0 md:m-auto md:h-fit`), pseudo-element `::after` cao gấp đôi hộp thoại (`712px` ở hộp thoại cao `356px`) tràn từ đáy hộp thoại (`y = 578px`) vượt quá đáy viewport (`800px`).
  2. **Lỗi 2 (đóng modal hai nhịp ở desktop ≥ 768px):** Khi đóng (`data-state="closed"`), `vaul` gán `animation-name: slideToBottom; animation-duration: 0.5s` cho `[data-vaul-drawer]`, trong khi `[data-vaul-overlay]` chạy `fadeOut 0.5s`. Do `drawer.tsx` đặt `md:!transform-none` trên desktop, hoạt ảnh `slideToBottom` (dựa trên `transform`) bị vô hiệu hóa hoàn toàn, khiến khung modal giữ nguyên `opacity: 1` đứng yên suốt 500ms trong khi lớp phủ mờ dần về 0, rồi mới đột ngột biến mất khi `animationend` gỡ DOM.
- **Cách khắc phục (`src/components/ui/drawer.tsx`):**
  - Bổ sung `md:overflow-hidden md:after:!hidden` vào `DRAWER_CONTENT_CLASS` để ẩn triệt để pseudo-element `::after` và cắt gọn tràn khung trên desktop.
  - Bổ sung `md:!duration-150 md:data-[state=open]:![animation-name:fadeIn] md:data-[state=closed]:![animation-name:fadeOut]` vào `DRAWER_CONTENT_CLASS` và `md:!duration-150` vào `DRAWER_OVERLAY_CLASS` để khung modal và lớp phủ cùng đóng/mở đồng bộ bằng hiệu ứng fade 150ms trên desktop.
  - Xuất hằng `DRAWER_CONTENT_CLASS` và `DRAWER_OVERLAY_CLASS` kèm bộ unit test hồi quy `tests/unit/sheet-desktop.test.ts` (4 tests).
- **Kiểm chứng & Bằng chứng (`specs/017-sheet-desktop-loi-modal/evidence/`):**
  - Chụp ảnh trước/sau ở 768×800, 1024×800, 1280×800 (Light & Dark), mobile 390×844 (`y=222, h=622, y+h=844`) và `/dev/components` (Sample Sheet & QuickAddSheet).
  - Đo timeline đóng modal bằng nút ✕ và phím `Escape`: `drawer` và `overlay` cùng chạy `fadeOut 0.15s` và rời DOM đồng bộ tại `t <= 180ms`. Kiểm tra luồng dirty check `"Bỏ thay đổi?"` hoạt động nguyên vẹn.
  - `vitest run` (11 files, 58 tests pass), `eslint`, `next build`, `registry.py check`, `validate.py` đều đạt 100%.

### Kết quả code-review
Xanh (0 phát hiện mở). Đã rà soát nguyên nhân gốc vaul ::after và animation slideToBottom trên desktop, kiểm chứng bằng ảnh và số đo 390/768/1024/1280 light/dark, không phát hiện lỗi tồn đọng.

