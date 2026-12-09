---
id: feat-0096
type: feat
epic: "8"
story: "8.3"
title: "Ô nhập và thẻ xem trước trong menu Thêm nhanh"
description: "Ô nhập ở đầu menu +, hiện thẻ xem trước cho từng thao tác, sửa bằng biểu mẫu sẵn có hoặc trên thẻ, chỉ ghi khi bấm Lưu."
status: cancelled
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 8961cf99
blocked_by: [feat-0095]
blocked_reason: ""
related: []
fr: [FR-49, FR-51]
phu: [AR10, UX-DR3, UX-DR10, UX-DR11, UX-DR12]
created: 2026-12-08 14:02
closed: 
closed_by: 
speckit_dir: specs/094-smart-input-sheet
---

# feat-0096 — Ô nhập và thẻ xem trước trong menu Thêm nhanh

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Ô nhập ở đầu menu +, hiện thẻ xem trước cho từng thao tác, sửa bằng biểu mẫu sẵn có hoặc trên thẻ, chỉ ghi khi bấm Lưu.

## 2. Yêu cầu thô
"tạo phiên bản 3 của dự án với ý tưởng: tạo một input có tính năng voice to text, xử lý các thao tác nhanh: nhập chi tiêu, tạo sự kiện, tạo todo,..." — phần Story 8.3: ô nhập và thẻ xem trước trong menu Thêm nhanh.

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Bố cục | Sau khi gửi câu, các thẻ xem trước hiện ở đâu? | Thay chỗ 5 lựa chọn (Recommended) |
| 1 | Tái sử dụng registry | Sửa trên thẻ tới mức nào (biểu mẫu sẵn có hay sửa trên thẻ)? | Bấm Sửa mở biểu mẫu đầy đủ (Recommended) |
| 1 | Dữ liệu và cách ly người dùng | Giao dịch không nêu Ví hoặc Danh mục thì sao? | Lấy như biểu mẫu hiện tại (Recommended) |
| 1 | Phạm vi và loại trừ | Sau khi lưu hết thẻ thì sheet thế nào? | Đóng và báo tại trang (Recommended) |
| 2 | Lỗi và ca biên | Bấm "Sửa" trên thẻ Ghi chú và Bản ghi thói quen thì sao? | Sửa ngay trên thẻ (Recommended) |
| 2 | Trạng thái lỗi, rỗng, tải | Đang phân tích, không hiểu câu, hoặc AI lỗi/hết lượt thì hiện gì? | Skeleton thẻ + dòng ghi chú (Recommended) |
| 2 | Phụ thuộc và rủi ro | Khi phụ thuộc vào AI bị lỗi hoặc hết lượt thì hiện gì? | Skeleton thẻ + dòng ghi chú (Recommended) |
| 2 | Nội dung chữ | Chữ gợi ý của ô nhập? | Nhãn + ví dụ, không ảnh (Recommended) |
| 2 | Tài nguyên và banner | Có cần ảnh/banner không? | Nhãn + ví dụ, không ảnh (Recommended) |
| 2 | Truy cập | Enter gửi, Shift+Enter xuống dòng, số thẻ đọc qua aria-live. Đủ chưa? | Đủ (Recommended) |
| 2 | Chế độ sáng tối | Chỉ dùng token màu sẵn có. Đủ chưa? | Đủ (Recommended) |
| 2 | Kiểm thử | Vitest cho phần gán bản nháp vào biểu mẫu + bạn chụp ảnh 390/768/1280. Đủ chưa? | Đủ (Recommended) |
| 3 | Duyệt thiết kế | Mockup story 8.3 đã ổn chưa? | Ưng mockup |

## 4. Phân tích và gợi ý
- Rủi ro hồi quy chính: ba biểu mẫu Việc, Sự kiện, Giao dịch phải nhận giá trị điền sẵn; mở từ chỗ khác không được đổi hành vi.
- `habitLogSchema` không có ngày: Bản ghi thói quen chỉ ghi được cho hôm nay. Câu nêu ngày khác thì thẻ phải nói rõ "ghi cho hôm nay"; không mở rộng action trong task này.
- Thói quen kiểu `check` ghi bằng `setHabitCheckAction`, hai kiểu còn lại bằng `logHabitAction`.
- Ghi chú cần id do máy khách sinh (`saveNoteSchema`), giữ nguyên id khi "Thử lại" để không tạo trùng. Việc, Sự kiện, Giao dịch không chống trùng: chặn bấm Lưu hai lần.
- Sheet đang có hỏi lại khi đóng nhập dở (UX-DR3): còn thẻ chưa lưu cũng tính là nhập dở.
- Mở biểu mẫu từ thẻ là sheet chồng sheet: lưu xong phải quay lại danh sách thẻ, đánh dấu thẻ đã lưu, trả tiêu điểm đúng chỗ.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:QuickAddSheet | Thêm ô nhập và danh sách thẻ | Giống: menu thêm nhanh. Khác: nhập bằng câu | Cần | Mở rộng | Không thêm nút mới vào khung | Thay chỗ 5 lựa chọn (Recommended) |
| cmp:TodoSheet | Sửa bản nháp Việc | Giống: biểu mẫu Việc. Khác: điền sẵn | Cần | Mở rộng | Dùng lại kiểm lỗi sẵn có | Bấm Sửa mở biểu mẫu đầy đủ (Recommended) |
| cmp:EventSheet | Sửa bản nháp Sự kiện | Giống: biểu mẫu Sự kiện. Khác: điền sẵn thêm giờ | Cần | Mở rộng | Đã có defaultTitle | Bấm Sửa mở biểu mẫu đầy đủ (Recommended) |
| cmp:TransactionSheet | Sửa bản nháp Giao dịch | Giống: biểu mẫu Giao dịch. Khác: điền sẵn | Cần | Mở rộng | Dùng lại Ví mặc định | Lấy như biểu mẫu hiện tại (Recommended) |
| cmp:QuickEventInput | Ô nhập câu | Giống: ô nhập nhanh. Khác: 5 loại, nhiều thẻ | Cần | Tạo mới | Ô cũ chỉ tạo Sự kiện cả ngày | Thay chỗ 5 lựa chọn (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Component mới trong `src/features/assistant/components/`: `SmartInput` (ô nhập, nút gửi, ghi chú trạng thái) và `DraftCardList` (thẻ, Bỏ/Sửa/Lưu, Lưu tất cả, sửa Ghi chú và Thói quen trên thẻ). Component shadcn theo quy ước AD-10.
- `QuickAddSheet`: ô nhập ở trên cùng; có bản nháp thì ẩn 5 lựa chọn; xóa ô hoặc bỏ hết thẻ thì hiện lại. Không tự lấy tiêu điểm vào ô trên điện thoại.
- Phân tích: gọi `parseCommandAction({ text, defaultDate })` (feat-0095), `defaultDate` từ `resolveQuickAddDate`.
- Điền sẵn: thêm prop tùy chọn cho `TodoSheet`, `EventSheet`, `TransactionSheet` (không truyền thì hành vi như cũ); phần đổi `QuickDraft` thành giá trị biểu mẫu là hàm thuần `draftToDefaults` trong `src/features/assistant/logic.ts`, có Vitest.
- Lưu: `createTodoAction`, `createEventAction`, `createTransactionAction`, `logHabitAction` hoặc `setHabitCheckAction`, `saveNoteAction`. Không có action ghi mới.
- Ví mặc định và danh mục: theo `TransactionSheet` (`pickDefaultWalletId`; Danh mục để trống thì "Còn thiếu"). Dữ liệu từ `useQuickAddData`; đang tải thì chờ như khi mở Giao dịch.
- Bản ghi thói quen ghi cho hôm nay; câu nêu ngày khác thì thẻ ghi rõ.
- Mất mạng: `useRequireOnline` chặn gửi và lưu. Lưu hết thẻ: đóng sheet, báo "Đã thêm n mục" tại `FeedbackSlot`.
- Chuỗi mới ở `src/lib/i18n/vi.ts`; chỉ dùng token màu. Nút micro không thuộc task này (story 8.4).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0096/](design/feat-0096/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0096/ui-ux-pro-max.md](design/feat-0096/ui-ux-pro-max.md)
- Mã duyệt: `8961cf99` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0096/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 8961cf99 — nguyên văn người dùng: «duyệt 8961cf99» (2026-12-08 14:02)

## 8. Phạm vi và tiêu chí chấp nhận
- Giao diện khớp `design/mockup.html` (7 trạng thái), sáng và tối, 390/768/1280.
- "cafe 30k và mai gọi mẹ" ra 2 thẻ; "Lưu tất cả" tạo đúng 1 Giao dịch và 1 Việc; chưa bấm Lưu thì không có gì được ghi.
- Thẻ thiếu trường không lưu được; "Điền thêm" mở biểu mẫu đã điền sẵn, lưu xong thẻ được đánh dấu đã lưu.
- Lưu một phần lỗi: thẻ lỗi giữ lại với "Thử lại", không tạo trùng thẻ đã lưu, bấm hai lần không tạo hai bản.
- Đóng sheet khi còn thẻ chưa lưu thì hỏi lại.
- Năm lựa chọn cũ và ba biểu mẫu mở từ nơi khác hoạt động như trước.
- Enter gửi, Shift+Enter xuống dòng; số thẻ và lỗi được đọc; dùng được bằng bàn phím.

## 9. Checklist
- [ ] SmartInput và DraftCardList đủ 7 trạng thái theo mockup
- [ ] Prop điền sẵn cho ba biểu mẫu, không đổi hành vi cũ; draftToDefaults có Vitest
- [ ] Lưu qua action sẵn có, chống bấm hai lần, thử lại, chặn khi mất mạng, hỏi lại khi đóng
- [ ] Chuỗi i18n, token màu, trợ năng (aria-live, bàn phím)
- [ ] Ảnh chụp 390/768/1280 × sáng/tối
- [ ] pnpm test, tsc, lint đạt; đăng ký registry

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ cmp:SmartInput
+ cmp:DraftCardList
+ fn:draftToDefaults
~ mod:assistant
~ cmp:QuickAddSheet
~ cmp:TodoSheet
~ cmp:EventSheet
~ cmp:TransactionSheet

## 11. Nhật ký task
- 2026-12-08 14:02 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-08 14:23 · cancelled · Đổi luồng v3: chữ gửi Gemini phân tích và ghi thẳng, không xác nhận, bỏ bộ luật và thẻ xem trước; lập task lại. (người dùng: "Đồng ý hết"; hoàn tác 0 mục registry)

## 12. Kết quả và Report
_Chưa hoàn thành. Điền khi đóng task: đã làm gì, kiểm thử, lệch so với kế hoạch, việc còn lại._

### Kết quả code-review
_Chưa review._
