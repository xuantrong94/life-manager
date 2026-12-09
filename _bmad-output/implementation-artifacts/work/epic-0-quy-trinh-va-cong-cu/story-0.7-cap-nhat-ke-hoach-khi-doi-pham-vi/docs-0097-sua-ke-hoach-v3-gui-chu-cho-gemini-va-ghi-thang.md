---
id: docs-0097
type: docs
epic: "0"
story: "0.7"
title: "Sửa kế hoạch v3: gửi chữ cho Gemini và ghi thẳng"
description: "Viết lại FR-49…51, Epic 8, kiến trúc và UX: trình duyệt chuyển giọng nói, Gemini phân tích chữ, ghi ngay không xác nhận, tóm tắt kèm Hoàn tác."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: 3a528bc9
blocked_by: []
blocked_reason: ""
related: [docs-0093:follows]
fr: []
phu: []
created: 2026-12-08 14:25
closed: 2026-12-08 14:28
closed_by: agent
speckit_dir: specs/096-v3-direct-write-docs
---

# docs-0097 — Sửa kế hoạch v3: gửi chữ cho Gemini và ghi thẳng

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Viết lại FR-49…51, Epic 8, kiến trúc và UX: trình duyệt chuyển giọng nói, Gemini phân tích chữ, ghi ngay không xác nhận, tóm tắt kèm Hoàn tác.

## 2. Yêu cầu thô
"thảo luận lại từ đầu cách gửi thông tin đến api, tôi mong muốn
* nhận câu nói của người dùng (nếu người dùng sử dụng tính năng ghi âm)
* hiển thị text cho câu nói vừa rồi, nếu người dùng tự nhập thì đang ở bước này. người dùng tự kích hoạt nút gửi
* gửi thông tin text đến api, không phải audio
* gemini api có chức năng phân tích câu nói được gửi đến thành các thành phần app hiểu để xử lý các chức năng phù hợp. không hỏi lại người dùng hoặc yêu cầu xác nhận, chỉ thông báo đã xử lý thành công và tóm tắt các thông tin được đã được ghi lại, nếu thông tin sai thì người dùng tự vào module để sửa"
Sau đó người dùng trả lời "Đồng ý hết" cho năm đề xuất: Web Speech API; bỏ qua mục thiếu thông tin bắt buộc; mặc định ví, danh mục, ngày; nút Hoàn tác; bỏ bộ luật.

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Chuyển giọng nói thành chữ bằng Web Speech API, không hỗ trợ thì ẩn micro? | Đồng ý hết |
| 1 | Phạm vi và loại trừ | Câu thiếu thông tin bắt buộc: bỏ qua mục đó, ghi mục còn lại, báo chưa ghi và giữ đoạn đó trong ô? | Đồng ý hết |
| 1 | Phạm vi và loại trừ | Không nêu ví, danh mục, ngày: ví dùng gần nhất, Gemini chọn danh mục, ngày hôm nay, tóm tắt ghi rõ? | Đồng ý hết |
| 1 | Phạm vi và loại trừ | Có nút Hoàn tác trong phần tóm tắt? | Đồng ý hết |
| 1 | Phạm vi và loại trừ | Bỏ bộ phân tích theo luật; AI không dùng được thì không ghi gì, giữ câu; giữ giới hạn 50 lượt mỗi ngày? | Đồng ý hết |
| 2 | Đối tượng đọc | Task tài liệu này viết cho ai đọc? | Bạn và agent (Recommended) |
| 2 | Nguồn sự thật | Tài liệu hiện tại mâu thuẫn với 5 điểm vừa đồng ý thì theo bên nào? | Theo luồng mới (Recommended) |
| 2 | Phạm vi và loại trừ | Sửa PRD, epics, kiến trúc, data-model, DESIGN, EXPERIENCE; không sửa mã nguồn, hiến chương; duyệt xong làm luôn? | Đúng, duyệt xong làm luôn (Recommended) |

## 4. Phân tích và gợi ý
- Đảo ba quyết định của docs-0093: âm thanh gửi Gemini, bộ luật trước AI, thẻ xem trước. feat-0094, 0095, 0096 đã hủy; nháp 8.4 (mã a20e3f5b) bỏ.
- AD-11 đang yêu cầu "không ghi vào DB khi người dùng chưa xác nhận": cần ngoại lệ rõ cho ô nhập (bấm gửi là chủ ý ghi; chỉ tạo mới, không sửa/xóa dữ liệu cũ; hoàn tác được). Hiến chương chỉ yêu cầu kiểm kết quả trước khi dùng nên không đổi.
- Rủi ro chính: AI hiểu sai và ghi sai tiền. Giảm bằng kiểm Zod, chỉ nhận id trong dữ liệu người dùng, số tiền phải có trong câu, tóm tắt đầy đủ và Hoàn tác.
- Bấm gửi hai lần hoặc gửi lại sau lỗi mạng có thể ghi trùng: cần khóa chống trùng theo lần gửi hoặc chặn nút.
- Web Speech API: trình duyệt gửi âm thanh cho nhà cung cấp của nó (Google, Apple); app không nhận âm thanh. NFR-3 phải nói đúng như vậy.
- Bản ghi thói quen chỉ ghi được cho hôm nay (`habitLogSchema` không có ngày).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-49 | Câu được Gemini phân tích và ghi thẳng | Giống: ô nhập. Khác: không bộ luật, không thẻ | Cần | Mở rộng | Giữ mã FR, viết lại nội dung | Đồng ý hết |
| feat:FR-50 | Giọng nói bằng trình duyệt | Giống: micro. Khác: không gửi âm thanh lên app | Cần | Mở rộng | Giữ mã FR | Đồng ý hết |
| feat:FR-51 | Nhiều thao tác, ghi một lượt | Giống: nhiều thao tác. Khác: tóm tắt thay thẻ | Cần | Mở rộng | Giữ mã FR | Đồng ý hết |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

File sửa: PRD, `epics.md`, `ARCHITECTURE-SPINE.md`, `data-model.md`, `DESIGN.md`, `EXPERIENCE.md`; `features.md` do script sinh. Không sửa mã nguồn, hiến chương.

Quyết định cần ghi:
- Nói: trình duyệt chuyển chữ bằng Web Speech API (`vi-VN`), chữ hiện trong ô khi đang nói; không hỗ trợ thì ẩn micro. App không nhận, không lưu âm thanh; trình duyệt có thể gửi âm thanh cho nhà cung cấp của nó.
- Gõ hoặc sửa chữ rồi người dùng tự bấm gửi; chỉ chữ được gửi lên máy chủ.
- Máy chủ gọi Gemini phân tích mọi câu thành danh sách thao tác (Giao dịch, Sự kiện, Việc, Bản ghi thói quen, Ghi chú), kiểm Zod, chỉ nhận id thuộc người dùng, số tiền phải có trong câu; không có bộ luật.
- Ghi ngay, không hỏi lại, không xác nhận; chỉ tạo mới. Trả tóm tắt từng mục đã ghi kèm liên kết tới khu vực để sửa, và nút Hoàn tác.
- Mục thiếu thông tin bắt buộc: không ghi, báo lý do, giữ đoạn đó trong ô; mục còn lại vẫn ghi.
- Không nêu ví: ví dùng gần nhất; danh mục: Gemini chọn trong danh sách của người dùng; ngày: hôm nay hoặc ngày đang xem theo FR-40; tóm tắt ghi rõ các giá trị này. Thói quen chỉ ghi cho hôm nay.
- AI không dùng được (thiếu khóa, mất mạng, lỗi, hết lượt): không ghi gì, giữ câu. Giới hạn 50 lượt mỗi 24 giờ, bảng `assistant_ai_attempts` (chỉ thời điểm).
- Không hiện thông báo gửi dữ liệu cho AI. Chỉ gửi câu, ngày, múi giờ, tên Danh mục/Ví/Thói quen.
- AD-11: ghi ngoại lệ cho ô nhập so với yêu cầu xác nhận trước khi ghi.
- Epic 8 còn bốn story: 8.1 Gemini phân tích và ghi dữ liệu; 8.2 Ô nhập và tóm tắt kết quả trong menu "+"; 8.3 Micro bằng trình duyệt; 8.4 Kiểm thử e2e. Bỏ Story 8.5. Cập nhật hai bảng phủ.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt 3a528bc9 — nguyên văn người dùng: «duyệt 3a528bc9» (2026-12-08 14:25)

## 8. Phạm vi và tiêu chí chấp nhận
- Mọi quyết định ở `tech.md` có trong PRD hoặc epics.
- Không còn nội dung nói về thẻ xem trước, bộ phân tích theo luật hay gửi âm thanh lên máy chủ trong tài liệu kế hoạch.
- Epic 8 gồm 8.1–8.4, khớp hai bảng phủ; `features.md` khớp.
- `validate.py`, `registry.py check` đạt; không đổi mã nguồn, hiến chương.

## 9. Checklist
- [x] PRD: từ điển, FR-49…51, mục 6, NFR-3, câu hỏi mở
- [x] epics.md: Epic 8 bốn story, hai bảng phủ, chờ quyết
- [x] ARCHITECTURE-SPINE (AD-11, bản đồ) và data-model (bảng đếm lượt)
- [x] DESIGN.md và EXPERIENCE.md: ô nhập, micro, tóm tắt kết quả, Hoàn tác
- [x] Rà nội dung cũ còn sót; validate.py, registry.py check, sync-features đạt

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ sửa tài liệu kế hoạch; mục registry code do các task Epic 8 mới đăng ký

## 11. Nhật ký task
- 2026-12-08 14:25 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-08 14:25 · started · ready → in-progress
- 2026-12-08 14:27 · review · in-progress → review
- 2026-12-08 14:28 · done · Sửa kế hoạch v3: gửi chữ cho Gemini, ghi ngay không xác nhận, tóm tắt kèm Hoàn tác.

## 12. Kết quả và Report
Đã làm: viết lại FR-49…51, thuật ngữ, mục 6, NFR-3 trong PRD; Epic 8 còn bốn story (8.1…8.4) và hai bảng phủ; AD-11 thêm ngoại lệ ghi không xác nhận cho ô nhập; data-model thêm bảng assistant_ai_attempts; EXPERIENCE và DESIGN đổi sang tóm tắt kết quả và micro của trình duyệt; features.md sinh lại.

Kiểm thử: validate.py và registry.py check đạt; tìm không còn "thẻ xem trước", "theo luật", Story 8.5 trong tài liệu kế hoạch. Không đổi mã nguồn, hiến chương.

Lệch kế hoạch: rà soát do agent tự làm, không dùng bmad-code-review.

Việc còn lại: lập task code Story 8.1…8.4.

### Kết quả code-review
Xanh (0 phát hiện mở). Agent tự rà soát tài liệu; không còn phát hiện mở.

