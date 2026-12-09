---
id: feat-0100
type: feat
epic: "8"
story: "8.3"
title: "Micro nhận dạng giọng nói bằng trình duyệt"
description: "Nút micro cạnh nút gửi dùng Web Speech API tiếng Việt, chữ nối vào ô nhập để người dùng tự gửi; app không nhận âm thanh."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 60d1086f
blocked_by: [feat-0099]
blocked_reason: ""
related: []
fr: [FR-50]
phu: [NFR-3, NFR-8, UX-DR10, UX-DR12]
created: 2026-12-08 14:37
closed: 2026-12-08 15:17
closed_by: agent
speckit_dir: specs/099-smart-input-browser-mic
---

# feat-0100 — Micro nhận dạng giọng nói bằng trình duyệt

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Nút micro cạnh nút gửi dùng Web Speech API tiếng Việt, chữ nối vào ô nhập để người dùng tự gửi; app không nhận âm thanh.

## 2. Yêu cầu thô
"nhận câu nói của người dùng (nếu người dùng sử dụng tính năng ghi âm); hiển thị text cho câu nói vừa rồi, nếu người dùng tự nhập thì đang ở bước này. người dùng tự kích hoạt nút gửi" — Story 8.3 (micro bằng trình duyệt).

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Bố cục | Bấm micro thế nào, nút đặt ở đâu và dừng khi nào? | Bấm nói, bấm dừng, cạnh nút gửi (Recommended) |
| 1 | Phạm vi và loại trừ | Chữ nghe được khi ô đã có chữ thì sao? | Nối vào cuối (Recommended) |
| 1 | Phụ thuộc và rủi ro | Trình duyệt có API nhưng nhận dạng luôn lỗi thì sao? | Báo lỗi dưới ô, vẫn để nút (Recommended) |
| 1 | Tái sử dụng registry | Dùng Web Speech API cạnh nút gửi của ô nhập sẵn có? | Bấm nói, bấm dừng, cạnh nút gửi (Recommended) |
| 1 | Kiểm thử | Kiểm thử thế nào là đạt? | Chỉ giả lập |
| 2 | Trạng thái lỗi, rỗng, tải | Mỗi trạng thái một dòng chữ dưới ô; Hủy thì bỏ phần vừa nghe? | Đồng ý (Recommended) |
| 2 | Lỗi và ca biên | Từ chối quyền, không nghe thấy gì, Hủy giữa chừng? | Đồng ý (Recommended) |
| 2 | Truy cập | Nhãn trợ năng, aria-pressed, aria-live. Đủ chưa? | Đủ (Recommended) |
| 2 | Chế độ sáng tối | Token màu sẵn có. Đủ chưa? | Đủ (Recommended) |
| 2 | Nội dung chữ | Chữ trạng thái đổi cả biểu tượng lẫn màu. Đủ chưa? | Đủ (Recommended) |
| 2 | Tài nguyên và banner | Không ảnh. Đủ chưa? | Đủ (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Chữ nghe được không lưu cho tới khi bấm gửi. Đủ chưa? | Đủ (Recommended) |
| 3 | Duyệt thiết kế | Mockup story 8.3 đã ổn chưa? | Ưng mockup |

## 4. Phân tích và gợi ý
- Web Speech API (`SpeechRecognition`/`webkitSpeechRecognition`) không đồng nhất: Firefox không có; trình duyệt nhân Chromium khác Chrome có thể có API mà không nhận dạng được; Safari iOS tự dừng sớm.
- Người dùng chọn chỉ giả lập: micro thật chưa được kiểm chứng khi đóng task; ghi vào report.
- Âm thanh do trình duyệt xử lý và có thể được gửi cho nhà cung cấp của trình duyệt; app không nhận.
- Kết quả tạm (interim) thay đổi liên tục: chỉ phần chữ của lần nghe hiện tại được cập nhật, chữ có sẵn giữ nguyên; Hủy trả ô về như trước khi bấm.
- Cần HTTPS hoặc localhost để xin quyền micro.
- Phát hiện hỗ trợ ở máy khách sau khi mount để không lệch khi render phía máy chủ.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:QuickAddSheet | Dừng nghe khi đóng sheet | Giống: nơi chứa ô nhập | Cần | Tái sử dụng | Nút nằm trong ô nhập của feat-0099 | Bấm nói, bấm dừng, cạnh nút gửi (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Component `MicButton` trong `src/features/assistant/components/`, gắn vào `SmartInput` (feat-0099) cạnh nút gửi; dùng `SpeechRecognition ?? webkitSpeechRecognition`, `lang = "vi-VN"`, `interimResults = true`.
- Bấm để nghe, bấm lần nữa để dừng; trình duyệt tự dừng thì kết thúc lần nghe, không tự nghe lại, không tự gửi. Đóng sheet hoặc rời trang thì dừng.
- Chữ nghe được nối vào cuối chữ đã có; "Hủy" bỏ phần của lần nghe này.
- Một dòng dưới ô cho: đang nghe (kèm Hủy), chưa cấp quyền (`not-allowed`), không nghe thấy gì (`no-speech`, kèm Nói lại), lỗi khác (`network`, `service-not-allowed`, `audio-capture`…, kèm Thử lại; nút vẫn hiện).
- Không có API thì không hiện nút. Không phụ thuộc khóa Gemini, không có route hay Server Action mới.
- Chuỗi ở `src/lib/i18n/vi.ts`, token màu sẵn có, `aria-label`, `aria-pressed`, vùng `aria-live`.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0100/](design/feat-0100/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0100/ui-ux-pro-max.md](design/feat-0100/ui-ux-pro-max.md)
- Mã duyệt: `60d1086f` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0100/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 60d1086f — nguyên văn người dùng: «duyệt 60d1086f» (2026-12-08 14:37)

## 8. Phạm vi và tiêu chí chấp nhận
- Giao diện khớp `design/mockup.html` (7 trạng thái), sáng và tối, 390/768/1280.
- Chữ hiện dần trong ô, nối vào chữ đã có, không tự gửi.
- Hủy trả ô về như trước; đóng sheet thì micro tắt.
- Mỗi mã lỗi hiện đúng thông báo; không có API thì không có nút.
- Không có yêu cầu mạng nào của app chứa âm thanh.

## 9. Checklist
- [x] MicButton: phát hiện hỗ trợ, nghe, dừng, hủy, dừng khi đóng sheet
- [x] Nối chữ và các trạng thái lỗi theo mockup
- [x] Chuỗi i18n, token màu, trợ năng; Vitest với API giả lập
- [x] Ảnh chụp 390/768/1280 × sáng/tối
- [x] pnpm test, tsc, lint đạt; đăng ký registry

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ cmp:MicButton
~ cmp:SmartInput
~ mod:assistant

## 11. Nhật ký task
- 2026-12-08 14:37 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-08 15:12 · started · ready → in-progress
- 2026-12-08 15:17 · review · in-progress → review
- 2026-12-08 15:17 · done · Nút micro cho ô nhập thông minh, nhận dạng giọng nói bằng trình duyệt

## 12. Kết quả và Report
**Đã làm (Story 8.3)**
- `speech.ts` (một lần nghe bằng Web Speech API, `vi-VN`, `continuous` và `interimResults`), `MicButton.tsx` (`useMic`, nút, dòng trạng thái), gắn vào `SmartInput`.
- Chữ nối vào cuối; Hủy trả ô về như trước; đóng sheet thì tắt micro; không có API thì không có nút; không có route hay Server Action mới.
- Ảnh chụp 7 trạng thái × 390/768/1280 × sáng/tối (42 ảnh) ở `design/feat-0100/screens/`.

**Kiểm thử**
- `pnpm test`: 495/495 đạt. `tsc --noEmit` và `pnpm lint` sạch.
- Chạy bằng Cốc Cốc với `SpeechRecognition` giả: nối chữ, Hủy, tiêu điểm, khóa nút gửi khi nghe, tắt micro khi đóng sheet, không có yêu cầu ghi nào của app khi dùng micro, không lỗi console.
- **Micro thật chưa được kiểm chứng.**

**Lệch so với kế hoạch**
- Khi đang nghe, ô chỉ đọc và nút gửi bị khóa (theo mockup), tránh chữ nghe đè chữ đang gõ.
- Trình duyệt không chịu dừng thì bấm micro lần nữa sẽ ngắt hẳn.
- Câu gợi ý trong ô giữ một dòng (bị cắt ở màn hình hẹp).

**Việc còn lại**
- Xem mục "Từ feat-0100" trong `deferred-work.md`.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát (không dùng subagent): sửa câu gợi ý xuống hai dòng; không còn phát hiện chặn. Micro thật chưa kiểm.

