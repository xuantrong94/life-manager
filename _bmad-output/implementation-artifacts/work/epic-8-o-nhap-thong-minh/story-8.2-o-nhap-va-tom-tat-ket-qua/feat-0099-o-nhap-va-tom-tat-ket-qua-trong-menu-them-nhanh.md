---
id: feat-0099
type: feat
epic: "8"
story: "8.2"
title: "Ô nhập và tóm tắt kết quả trong menu Thêm nhanh"
description: "Ô nhập ở đầu menu +, gửi là ghi ngay, hiện tóm tắt từng mục kèm Hoàn tác và liên kết tới khu vực; mục chưa ghi nêu lý do."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: faeb5504
blocked_by: [feat-0098]
blocked_reason: ""
related: []
fr: [FR-49, FR-51]
phu: [AR10, UX-DR3, UX-DR10, UX-DR11, UX-DR12]
created: 2026-12-08 14:34
closed: 2026-12-08 15:10
closed_by: agent
speckit_dir: specs/098-smart-input-summary
---

# feat-0099 — Ô nhập và tóm tắt kết quả trong menu Thêm nhanh

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Ô nhập ở đầu menu +, gửi là ghi ngay, hiện tóm tắt từng mục kèm Hoàn tác và liên kết tới khu vực; mục chưa ghi nêu lý do.

## 2. Yêu cầu thô
"không hỏi lại người dùng hoặc yêu cầu xác nhận, chỉ thông báo đã xử lý thành công và tóm tắt các thông tin được đã được ghi lại, nếu thông tin sai thì người dùng tự vào module để sửa" — Story 8.2 (ô nhập và tóm tắt kết quả).

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Bố cục | Sau khi ghi xong, sheet thế nào? | Giữ mở, hiện tóm tắt (Recommended) |
| 1 | Phạm vi và loại trừ | Nút Hoàn tác hoạt động thế nào? | Từng mục, còn đến khi đóng sheet (Recommended) |
| 1 | Tái sử dụng registry | Bấm liên kết của một mục đã ghi thì đi đâu (dùng ?edit= sẵn có)? | Tới khu vực, mở đúng mục nếu trang hỗ trợ (Recommended) |
| 1 | Nội dung chữ | Nhãn "Nhập nhanh" kèm ví dụ. Đủ chưa? | Đủ (Recommended) |
| 1 | Tài nguyên và banner | Không ảnh. Đủ chưa? | Đủ (Recommended) |
| 1 | Truy cập | Enter gửi, Shift+Enter xuống dòng, tóm tắt đọc qua aria-live. Đủ chưa? | Đủ (Recommended) |
| 1 | Chế độ sáng tối | Token màu sẵn có cho sáng/tối. Đủ chưa? | Đủ (Recommended) |
| 1 | Kiểm thử | Vitest cho phần dựng tóm tắt và bạn chụp ảnh 390/768/1280. Đủ chưa? | Đủ (Recommended) |
| 2 | Duyệt thiết kế | Mockup story 8.2 đã ổn chưa? | Ưng mockup |
| 3 | Phụ thuộc và rủi ro | Đóng sheet trước khi có kết quả (máy chủ vẫn ghi) thì hiện gì? | Báo tại trang khi xong (Recommended) |
| 3 | Dữ liệu và cách ly người dùng | Đóng sheet trước khi có kết quả thì tóm tắt dữ liệu vừa ghi xem ở đâu? | Báo tại trang khi xong (Recommended) |
| 3 | Lỗi và ca biên | Hoàn tác không thành công thì sao? | Giữ dòng + Thử lại (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Hiện gì khi hoàn tác lỗi? | Giữ dòng + Thử lại (Recommended) |

## 4. Phân tích và gợi ý
- Không có xác nhận nên tóm tắt là nơi duy nhất để phát hiện sai: mỗi dòng phải đủ số tiền, danh mục, ví, ngày giờ, kể cả giá trị mặc định.
- Khóa nút gửi khi đang ghi là biện pháp chống trùng duy nhất (người dùng chọn): khóa cả Enter, và giữ khóa kể cả khi đóng rồi mở lại sheet.
- Đóng sheet trước khi có kết quả: kết quả phải được giữ ngoài nội dung sheet để báo tại trang và hiện lại khi mở menu lần kế tiếp; sau đó đóng sheet thì bỏ.
- Hoàn tác dùng action xóa sẵn có; Thói quen dạng đánh dấu thì bỏ dấu, dạng số thì `undoHabitLogAction`.
- Chuyển trang từ liên kết phải đóng sheet đúng cách (`suppressHistoryBack`) như mục Ghi chú hiện tại.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:QuickAddSheet | Thêm ô nhập và tóm tắt | Giống: menu thêm nhanh. Khác: nhập bằng câu | Cần | Mở rộng | Không thêm nút mới vào khung | Giữ mở, hiện tóm tắt (Recommended) |
| cmp:QuickEventInput | Ô nhập câu | Giống: ô nhập nhanh. Khác: 5 loại, ghi qua AI | Cần | Tạo mới | Ô cũ chỉ tạo Sự kiện cả ngày | Giữ mở, hiện tóm tắt (Recommended) |
| fn:parseEditParam | Liên kết mở đúng mục | Giống: mở sheet sửa theo ?edit= | Cần | Tái sử dụng | Không đổi trang đích | Tới khu vực, mở đúng mục nếu trang hỗ trợ (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Component mới trong `src/features/assistant/components/`: `SmartInput` (nhãn, ô nhập, nút gửi, ghi chú trạng thái) và `CommandSummary` (mục đã ghi, mục chưa ghi, Hoàn tác, liên kết). Component shadcn theo AD-10.
- `QuickAddSheet`: ô nhập ở trên cùng; có tóm tắt thì thay chỗ 5 lựa chọn; xóa tóm tắt khi đóng sheet. Không tự lấy tiêu điểm vào ô trên điện thoại.
- Gọi `runCommandAction({ text, defaultDate, lastWalletId })` (feat-0098); `defaultDate` từ `resolveQuickAddDate`, `lastWalletId` đọc như `TransactionSheet`.
- Sau khi ghi: ô nhập để trống, hoặc giữ đoạn chưa ghi; lỗi AI giữ nguyên câu.
- Hoàn tác từng dòng bằng action sẵn có (`deleteTransactionAction`, `deleteEventAction`, `deleteTodoAction`, `deleteNoteAction`, `undoHabitLogAction`, `setHabitCheckAction`); lỗi thì giữ dòng và "Thử lại".
- Liên kết theo `href` do action trả; đóng sheet khi chuyển trang.
- Đang gửi: khóa nút và Enter. Đóng sheet khi đang gửi: xong thì báo tại `FeedbackSlot` ("Đã ghi n mục" hoặc lỗi) và hiện tóm tắt ở lần mở kế tiếp.
- Mất mạng: `useRequireOnline` chặn gửi và hoàn tác. Chuỗi ở `src/lib/i18n/vi.ts`, token màu sẵn có. Micro không thuộc task này (story 8.3).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0099/](design/feat-0099/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0099/ui-ux-pro-max.md](design/feat-0099/ui-ux-pro-max.md)
- Mã duyệt: `faeb5504` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0099/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt faeb5504 — nguyên văn người dùng: «duyệt faeb5504» (2026-12-08 14:34)

## 8. Phạm vi và tiêu chí chấp nhận
- Giao diện khớp `design/mockup.html` (7 trạng thái), sáng và tối, 390/768/1280.
- Gửi là ghi, không có bước xác nhận; tóm tắt liệt kê đủ thông tin từng mục.
- Hoàn tác một dòng chỉ bỏ đúng mục đó; lỗi thì thử lại được.
- Mục chưa ghi nêu lý do và đoạn đó còn trong ô; AI lỗi thì câu còn nguyên.
- Không gửi lặp được khi đang ghi; đóng sớm vẫn được báo kết quả.
- Năm lựa chọn cũ hoạt động như trước; dùng được bằng bàn phím và trình đọc màn hình.

## 9. Checklist
- [x] SmartInput và CommandSummary đủ 7 trạng thái theo mockup
- [x] Gửi, khóa khi đang gửi, giữ đoạn chưa ghi, đóng sớm vẫn báo
- [x] Hoàn tác từng dòng kèm Thử lại; liên kết tới khu vực
- [x] Chuỗi i18n, token màu, trợ năng; Vitest cho phần dựng tóm tắt
- [x] Ảnh chụp 390/768/1280 × sáng/tối
- [x] pnpm test, tsc, lint đạt; đăng ký registry

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ cmp:SmartInput
+ cmp:CommandSummary
~ cmp:QuickAddSheet
~ mod:assistant

## 11. Nhật ký task
- 2026-12-08 14:34 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-08 15:02 · started · ready → in-progress
- 2026-12-08 15:09 · note · Xong giao diện; pnpm test 481, tsc, lint sạch, test:db assistant 11/11; 37 ảnh chụp với AI giả tạm thời đã gỡ.
- 2026-12-08 15:10 · review · in-progress → review
- 2026-12-08 15:10 · done · Ô nhập thông minh trong menu Thêm nhanh: gửi là ghi, tóm tắt từng mục kèm Hoàn tác

## 12. Kết quả và Report
**Đã làm (Story 8.2)**
- `SmartInput`, `CommandSummary`, `command-store.ts` trong `src/features/assistant/components/`; `QuickAddSheet` có ô nhập ở đầu, tóm tắt thay chỗ 5 lựa chọn.
- Đang gửi thì khóa nút và Enter; đóng sớm thì báo tại trang và hiện lại tóm tắt khi mở; Hoàn tác từng dòng kèm Thử lại; mất mạng chặn gửi và hoàn tác.
- Ảnh chụp 390/768/1280 × sáng/tối ở `design/feat-0099/screens/` (390 sáng đủ 7 trạng thái).

**Kiểm thử**
- `pnpm test`: 481/481 đạt. `tsc --noEmit` và `pnpm lint` sạch. `pnpm test:db assistant`: 11/11.
- Chạy thật bằng Cốc Cốc trên database Docker tạm, AI giả cài tạm vào `ai.ts` (đã gỡ, database đã xóa): Enter hai lần không ghi trùng, giữ đoạn chưa ghi, lỗi giữ nguyên câu, đóng sớm vẫn báo, liên kết mở đúng mục, Back và tiêu điểm đúng, mục "Việc" cũ vẫn mở biểu mẫu, không lỗi console.
- Chưa kiểm bằng trình duyệt: Hoàn tác thất bại, mất mạng, Hoàn tác thói quen, trình đọc màn hình.

**Lệch so với kế hoạch**
- Sửa kết quả của `runCommandAction` (feat-0098): thay `summary` bằng `tag`, `title`, `details` cho khớp mockup; mục bỏ qua có `done` khi đã có sẵn.
- Gửi thêm trong cùng lần mở: mục đã ghi trước đó vẫn còn để Hoàn tác.
- Mất kết nối khi đang ghi thì không nói "Chưa ghi gì" mà nhắc kiểm tra dữ liệu trước khi gửi lại.
- Sửa `QuickAddSheet`: cờ chuyển trang được xóa mỗi lần mở lại (trước đây kẹt sau khi chọn Ghi chú hoặc liên kết).
- Xuất `readLastUsedWalletId` từ `TransactionSheet` để dùng chung.

**Việc còn lại**
- Chưa kiểm với Gemini thật; xem mục "Từ feat-0099" trong `deferred-work.md`.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát (không dùng subagent): sửa cờ chuyển trang bị kẹt làm thừa mục lịch sử; không còn phát hiện chặn.

