---
id: docs-0093
type: docs
epic: "0"
story: "0.7"
title: "Cập nhật kế hoạch cho phiên bản 3: ô nhập thông minh có giọng nói"
description: "Sửa PRD, epics, kiến trúc, UX và data-model cho Epic 8: ô nhập ở sheet +, Gemini chuyển giọng nói, phân tích lai và thẻ xem trước cho 5 loại thao tác."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: 50e43f61
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: []
created: 2026-12-08 13:36
closed: 2026-12-08 13:40
closed_by: agent
speckit_dir: specs/091-v3-smart-input-docs
---

# docs-0093 — Cập nhật kế hoạch cho phiên bản 3: ô nhập thông minh có giọng nói

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Sửa PRD, epics, kiến trúc, UX và data-model cho Epic 8: ô nhập ở sheet +, Gemini chuyển giọng nói, phân tích lai và thẻ xem trước cho 5 loại thao tác.

## 2. Yêu cầu thô
"tạo phiên bản 3 của dự án với ý tưởng: tạo một input có tính năng voice to text, xử lý các thao tác nhanh: nhập chi tiêu, tạo sự kiện, tạo todo,..." — task tài liệu cập nhật kế hoạch cho phiên bản 3 (Epic 8) trước khi lập task code.

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Phần nhận giọng nói (voice → text) của v3 dùng cách nào? | Gemini nghe âm thanh |
| 1 | Phạm vi và loại trừ | Câu nói/gõ được hiểu thành thao tác bằng cách nào? | Lai: luật trước, AI sau (Recommended) |
| 1 | Phạm vi và loại trừ | Sau khi hiểu câu, lưu dữ liệu thế nào? | Thẻ xem trước + Lưu (Recommended) |
| 1 | Phạm vi và loại trừ | v3 xử lý những thao tác nào? | Giao dịch (chi/thu), Sự kiện + Việc, Ghi nhận thói quen + Ghi chú, Nhiều thao tác một câu |
| 1 | Phạm vi và loại trừ | Ô nhập thông minh (có nút mic) đặt ở đâu? | Đầu sheet "+" (Recommended) |
| 2 | Đối tượng đọc | Task tài liệu cập nhật kế hoạch v3 viết cho ai đọc? | Bạn và agent (Recommended) |
| 2 | Nguồn sự thật | Khi PRD/epics cũ mâu thuẫn với các quyết định v3 vừa chốt thì theo bên nào? | Theo quyết định v3 (Recommended) |
| 2 | Phạm vi và loại trừ | Sửa PRD, epics.md (Epic 8, 5 story), ARCHITECTURE-SPINE, DESIGN.md, EXPERIENCE.md, data-model; không sửa mã nguồn, mockup, hiến chương. Đúng không? | Đúng phạm vi này (Recommended) |
| 2 | Phạm vi và loại trừ | Giới hạn lượt gọi Gemini cho ô nhập thông minh thế nào? | Ghi chờ quyết, chốt ở 8.2/8.4 (Recommended) |

## 4. Phân tích và gợi ý
- v3 là Epic 8, nối tiếp v1 (Epic 1–6) và v2 (Epic 7). Không thêm bảng DB: ô nhập chỉ tạo dữ liệu qua Server Action sẵn có của từng khu vực (AD-1, AD-2 giữ nguyên), nên hiến chương không đổi.
- Rủi ro riêng tư: âm thanh rời trình duyệt tới Gemini. PRD NFR-3 phải nói rõ: chỉ gửi khi người dùng bấm mic, không lưu, không ghi log nội dung; phần phân tích chỉ gửi câu và tên Danh mục/Ví/Thói quen cần khớp.
- Rủi ro trình duyệt: Safari iOS ghi `audio/mp4`, Chrome `audio/webm`; cần kiểm Gemini nhận cả hai (chờ quyết ở 8.4). Giới hạn body của Server Action trong Next 16 quyết định dùng Server Action hay route handler (8.4).
- Chi phí: mỗi lần nói = 1 lượt chuyển chữ (+ có thể 1 lượt phân tích). Giới hạn lượt chờ quyết ở 8.2/8.4; Thực đơn đang có quỹ 10 lượt/24h.
- Nhiều thao tác một câu làm tăng sai sót: thẻ xem trước sửa được và không lưu ngầm là biện pháp chính; SM-2 (≤ 10 giây, ≤ 3 thao tác) dùng để đo.
- Ảnh hưởng tài liệu cũ: FR-40 và UX-DR11 (menu "+" 5 lựa chọn) mở rộng thêm ô nhập ở đầu sheet; Story 6.5 giữ nguyên, Epic 8 phụ thuộc 6.5.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-40 | Ô nhập thông minh ở đầu sheet "+" | Giống: thêm nhanh không rời trang. Khác: nhập bằng câu/giọng nói, nhiều thẻ | Cần | Mở rộng | Giữ FR-40 cho menu 5 lựa chọn; thêm FR mới cho ô nhập | Đầu sheet "+" (Recommended) |
| cmp:QuickAddSheet | Chứa ô nhập + mic ở đầu sheet | Giống: sheet thêm nhanh. Khác: thêm khối ô nhập | Cần | Mở rộng | Không thêm nút mới vào khung | Đầu sheet "+" (Recommended) |
| fn:buildQuickEventInput | Bộ phân tích câu theo luật | Giống: nhập nhanh Sự kiện. Khác: 5 loại, ngày giờ, tiền | Cần | Tạo mới | Phạm vi rộng hơn, đặt ở module mới; tham khảo hàm cũ | Lai: luật trước, AI sau (Recommended) |
| mod:meals-ai | Gọi Gemini chuyển chữ và phân tích câu | Giống: lớp gọi Gemini. Khác: âm thanh, schema khác | Cần | Tạo mới | Tách module riêng, theo mẫu meals-ai | Gemini nghe âm thanh |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

File sửa: PRD (`prds/prd-life-manager-2026-11-22/prd.md`), `epics.md`, `ARCHITECTURE-SPINE.md`, `DESIGN.md`, `EXPERIENCE.md`, `data-model.md`. `features.md` do script sinh. Không sửa hiến chương.

Đánh số: giữ FR-1…48, story cũ. Thêm FR-49 Ô nhập thông minh (câu → thẻ xem trước), FR-50 Nhập bằng giọng nói, FR-51 Nhiều thao tác trong một câu. Thêm Epic 8 "Ô nhập thông minh có giọng nói" (phụ thuộc Story 6.5): 8.1 Bộ phân tích câu theo luật, 8.2 Phân tích bằng Gemini, 8.3 Ô nhập và thẻ xem trước trong sheet "+", 8.4 Ghi âm và chuyển chữ bằng Gemini, 8.5 Kiểm thử e2e luồng chính. Cập nhật hai bảng phủ.

Quyết định cần ghi:
- Ô nhập + nút mic ở đầu sheet "+" (`QuickAddSheet`), 5 lựa chọn cũ giữ bên dưới; desktop "Thêm nhanh" mở cùng sheet; không thêm nút mới vào khung.
- Giọng nói: ghi âm trên trình duyệt (MediaRecorder), gửi máy chủ, Gemini chuyển thành chữ tiếng Việt, chữ đổ vào ô nhập để xem/sửa; giới hạn độ dài một lần nói (~60 giây); không lưu âm thanh, không ghi log nội dung; trình duyệt không ghi âm được thì ẩn mic, vẫn gõ được.
- Phân tích lai: hàm thuần theo luật trước (tiền k/tr/nghìn, ngày giờ tương đối, từ khóa loại, khớp tên Danh mục/Ví/Thói quen, tách nhiều thao tác), có độ chắc chắn; chỉ câu không chắc mới gọi Gemini với JSON schema; thiếu khóa AI thì dùng kết quả luật.
- Lưu: mỗi thao tác một thẻ xem trước sửa được; "Lưu" mới ghi qua Server Action có sẵn của từng khu vực; thiếu trường bắt buộc thì mở biểu mẫu đầy đủ điền sẵn; ngày mặc định theo trang đang xem như FR-40; mất mạng chặn ghi.
- Phạm vi loại: Giao dịch (chi/thu), Sự kiện, Việc, Ghi nhận thói quen, Ghi chú; nhiều thao tác một câu → nhiều thẻ.
- Dữ liệu gửi AI: âm thanh của lần nói; câu chữ và tên Danh mục/Ví/Thói quen của chính người dùng; không gửi tên, email.
- Kiến trúc: module mới (dự kiến `src/features/assistant/`, tên chốt khi tra registry ở task code), không có bảng DB mới, không truy cập DB trực tiếp ngoài action sẵn có.

Chờ quyết (chốt trước khi làm story): giới hạn lượt AI và chi phí (8.2, 8.4); Gemini nhận được định dạng âm thanh của Safari iOS và Chrome, model dùng cho chuyển chữ (8.4); Server Action hay route handler theo giới hạn body của Next 16 (8.4); ngưỡng độ chắc chắn để gọi AI (8.2).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt 50e43f61 — nguyên văn người dùng: «duyệt 50e43f61» (2026-12-08 13:36)

## 8. Phạm vi và tiêu chí chấp nhận
- Mọi quyết định ở `tech.md` có trong PRD hoặc epics; điểm chờ quyết có danh sách, gắn story.
- FR-1…48 và story cũ giữ số; FR-49…51 có story Epic 8 và nằm trong bảng phủ; `features.md` khớp.
- NFR-3 nêu rõ dữ liệu gửi Gemini (âm thanh, câu, tên Danh mục/Ví/Thói quen) và không lưu âm thanh.
- DESIGN.md và EXPERIENCE.md mô tả khối ô nhập, mic, thẻ xem trước và trạng thái (chưa cấp quyền, đang nghe, đang xử lý, lỗi, không hỗ trợ).
- data-model ghi rõ v3 không có bảng mới.
- `validate.py` và `registry.py check` đạt; không đổi mã nguồn, mockup, hiến chương.

## 9. Checklist
- [x] PRD: FR-49…51, NFR-3, mục 6 phạm vi v3, câu hỏi mở/chờ quyết
- [x] epics.md: Epic 8 (8.1–8.5), hai bảng phủ, chờ quyết
- [x] ARCHITECTURE-SPINE: module ô nhập thông minh, luồng âm thanh → Gemini → parser → action sẵn có
- [x] DESIGN.md và EXPERIENCE.md: khối ô nhập, mic, thẻ xem trước, trạng thái
- [x] data-model: ghi không có bảng mới
- [x] Rà mâu thuẫn còn sót; validate.py, registry.py check, sync-features đạt

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ sửa tài liệu kế hoạch; features.md do script sinh từ PRD và epics, mục registry code do các task Epic 8 đăng ký

## 11. Nhật ký task
- 2026-12-08 13:36 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-08 13:37 · started · ready → in-progress
- 2026-12-08 13:40 · review · in-progress → review
- 2026-12-08 13:40 · done · Cập nhật kế hoạch phiên bản 3: Epic 8 ô nhập thông minh có giọng nói (FR-49…51).

## 12. Kết quả và Report
Đã làm: PRD (thuật ngữ, FR-49…51, mục 6 thêm phạm vi và loại trừ phiên bản 3, NFR-3, câu hỏi mở); epics.md (Epic 8 với Story 8.1…8.5, chờ quyết, hai bảng phủ); ARCHITECTURE-SPINE (AD-11 thêm FR-49/50 và luồng ô nhập, cây thư mục, bản đồ năng lực); data-model (không có bảng mới); EXPERIENCE và DESIGN (ô nhập, micro, thẻ xem trước, trạng thái); features.md sinh lại 51 FR.

Kiểm thử: validate.py và registry.py check đạt (cảnh báo bug-0086 có từ trước); không đổi mã nguồn, mockup, hiến chương.

Bổ sung ngoài mục 6 (cần người dùng biết): loại trừ của v3 (không sửa/xóa bằng câu lệnh, không hỏi đáp, không hội thoại, không nghe liên tục); ẩn micro khi chưa cấu hình AI; điện thoại không tự bật bàn phím khi mở menu +; nút lưu tất cả; AD-11 nới từ "lớp riêng trong features/meals" sang mỗi feature dùng AI.

Lệch kế hoạch: rà soát do agent tự làm, không dùng bmad-code-review nhiều reviewer.

Việc còn lại: lập task code Story 8.1…8.5; các điểm chờ quyết ở Epic 8.

### Kết quả code-review
Xanh (0 phát hiện mở). Agent tự rà soát tài liệu; không còn phát hiện mở.

