---
id: docs-0043
type: docs
epic: "0"
story: "0.7"
title: "Cập nhật kế hoạch cho Thực đơn mới"
description: "Sửa PRD, epics, kiến trúc, data-model, UX và hiến chương cho Công thức dùng chung, Thực đơn tuần hai phương án, AI gợi ý món và Nấu cùng nhau."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: 7e57c52c
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: []
created: 2026-11-30 13:23
closed: 2026-11-30 13:28
closed_by: agent
speckit_dir: specs/041-meals-planning-docs
---

# docs-0043 — Cập nhật kế hoạch cho Thực đơn mới

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Sửa PRD, epics, kiến trúc, data-model, UX và hiến chương cho Công thức dùng chung, Thực đơn tuần hai phương án, AI gợi ý món và Nấu cùng nhau.

## 2. Yêu cầu thô
"đồng ý, lập task" — task tài liệu cập nhật phạm vi Thực đơn mới. Nguyên văn đầy đủ các yêu cầu trong cuộc trao đổi: specs/040-meal-recipes/notes.md.

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Đối tượng đọc | Task tài liệu cập nhật phần Thực đơn mới viết cho ai đọc? | Bạn và agent (Recommended) |
| 1 | Nguồn sự thật | Khi tài liệu cũ mâu thuẫn với những gì vừa bàn (specs/040-meal-recipes/notes.md) thì theo bên nào? | Theo nội dung vừa chốt (Recommended) |
| 1 | Phạm vi và loại trừ | Sửa PRD, epics (viết lại Epic 5), kiến trúc, data-model, UX, constitution (nới quy tắc lọc theo người dùng, tăng phiên bản), thêm Story 0.7; không sửa mã nguồn, mockup hay phần Thói quen. Đúng không? | Đúng phạm vi này (Recommended) |
| 1 | Phạm vi và loại trừ | Các điểm chưa chốt xử lý thế nào? | Ghi là chờ quyết (Recommended) |

## 4. Phân tích và gợi ý
- Đổi phạm vi lớn: PRD đang cấm chia sẻ giữa người dùng (Non-Goals, 6.2) và AD-1/FR-2 buộc lọc `user_id` mọi truy vấn. Phải sửa trước khi có task code, nếu không Công thức chung và Nấu cùng nhau vi phạm hiến chương.
- Rủi ro lớn nhất: rò dữ liệu khi nới AD-1. Quy tắc mới phải liệt kê rõ bảng nào dùng chung hoặc chia sẻ; mặc định mọi bảng khác vẫn riêng tư và có test hai người dùng.
- Lấy công thức từ link chưa kiểm được: Điện máy XANH trả 403, Cooky lỗi chứng chỉ, hai trang còn lại cấm bot Anthropic.
- Bữa nhiều món làm đổi thiết kế `meal_plans` (đang duy nhất theo user, ngày, bữa).
- FR-6, FR-41, FR-42 chịu ảnh hưởng: tìm kiếm và xuất dữ liệu phải nói rõ Công thức chung; xuất chỉ gồm Công thức người dùng tạo là mặc định đề xuất.
- Chưa có mã Thực đơn nên không phải di chuyển dữ liệu. Bản nháp Story 4.6 và 040 không bị task này sửa.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:FR-34 | Công thức dùng chung, tạo tay hoặc lấy từ link | Giống: Công thức. Khác: dùng chung, số suất, calo | Cần | Mở rộng | Giữ mã FR | công thức có thể được truy cập cho mọi user, chỉ thực đơn là thuộc về cá nhân |
| feat:FR-35 | Thực đơn tuần nhiều món, hai phương án, có duyệt | Giống: kế hoạch tuần. Khác: bỏ văn bản tự do | Cần | Mở rộng | Giữ mã FR | không lập thực đơn tuần nếu công thức đó chưa được lưu trong hệ thống |
| feat:FR-36 | Danh sách đi chợ từ thực đơn đã duyệt | Giống: sinh và gộp. Khác: nhân suất, cần duyệt | Cần | Mở rộng | Giữ mã FR | từ thực đơn đã duyệt lên danh sách nguyên liệu cần chuẩn bị |
| feat:FR-2 | Thêm dữ liệu dùng chung và chia sẻ | Giống: cách ly. Khác: có ngoại lệ khai rõ | Cần | Mở rộng | Mặc định vẫn riêng tư | thực đơn tuần có thể share cho người khác |
| tbl:meal_recipes | Công thức chung | Giống: bảng Công thức. Khác: người tạo, nguồn, suất | Cần | Mở rộng | Chưa có code | công thức có thể được truy cập cho mọi user, chỉ thực đơn là thuộc về cá nhân |
| tbl:meal_plans | Nhiều món mỗi bữa | Giống: kế hoạch bữa. Khác: bỏ giới hạn một mục | Cần | Mở rộng | Chưa có code | đồng ý, lập task |
| tbl:meal_shopping_items | Thêm người nhận mua | Giống: mục đi chợ. Khác: nhận mua, nhóm | Cần | Mở rộng | Chưa có code | thành viên có thể thực hiện mua, check done để tránh mua trùng |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

File sửa: PRD, `epics.md`, `ARCHITECTURE-SPINE.md` (AD-1), `data-model.md` (mục 6, 8, ERD), `EXPERIENCE.md` (/meals, flow Thực đơn), `.specify/memory/constitution.md` (dòng AD-1, phiên bản 1.4.0). `features.md` do script sinh.

Đánh số: giữ FR-1…42 và story 5.1…5.6; viết lại FR-34…36 và story 5.1…5.3; 5.4…5.6 (Ghi chú) giữ nguyên. Thêm: FR-43/story 5.7 lấy Công thức từ link hoặc tệp; FR-44/5.8 ước tính calo; FR-45/5.9 hồ sơ sức khỏe và calo khuyến nghị; FR-46/5.10 AI gợi ý tên món; FR-47/5.11 AI lập bản nháp thực đơn; FR-48/5.12 Nấu cùng nhau. Thứ tự làm đề xuất: 5.1 → 5.7 → 5.8 → 5.9 → 5.10 → 5.2 → 5.11 → 5.3 → 5.12.

Quyết định cần ghi:
- Món ăn là tên, Công thức là phần chi tiết. Công thức dùng chung, mọi người xem; chỉ người tạo sửa, người khác tạo bản sao; đang nằm trong thực đơn thì ẩn, không xóa hẳn; chống trùng theo link nguồn; cần cách ẩn nội dung sai hoặc rác. Giữ trang chi tiết riêng, thẻ và lọc theo thẻ.
- Công thức cố định, lưu số suất theo nguồn (thiếu thì người dùng nhập); nguyên liệu gồm tên, số lượng, đơn vị; cho phép lượng "vừa đủ" không kèm số, cả ở Công thức người dùng nhập tay; mỗi nguyên liệu được đánh dấu nguyên liệu chính hoặc gia vị (app gợi ý, người tạo sửa được). Nguyên liệu "vừa đủ" không được tính calo và được nêu là phần chưa tính, cảnh báo khi đó là dầu, mỡ hoặc đường.
- Tạo Công thức: nhập tay, hoặc AI gợi ý tên món theo mục tiêu và nguyên liệu → người dùng tìm và dán link → app lấy thông tin. Link lỗi: nhận ảnh, HTML, Markdown, văn bản. Người dùng kiểm tra rồi mới lưu; HTML không được chạy hay hiển thị. AI không tự tạo công thức.
- Bản quyền: tạm bỏ qua do app phi thương mại (quyết định của người dùng); xem lại trước khi mở cho người ngoài.
- Calo do code tính, ghi là ước tính: từ nguyên liệu và bảng dinh dưỡng, ưu tiên số của nguồn nếu có, nêu phần chưa tính được. App chỉ hiện tổng (món, bữa, ngày, tuần); không chia phần theo người.
- Calo là thông số tham khảo, cho phép lệch khoảng 10%. Không lên thực đơn bữa sáng: dành 20% calo khuyến nghị trong ngày cho bữa sáng, nên mục tiêu của các bữa trong thực đơn là 80%, khoảng chấp nhận là 90–110% của mục tiêu đó. Trong phòng, mục tiêu là tổng mức khuyến nghị của các thành viên trừ 20%, so với tổng calo trong ngày theo số suất, không chia theo người. Lệch ngoài khoảng chỉ hiện ghi chú, không chặn duyệt; tổng còn thiếu calo thì ghi rõ là chưa đủ để so.
- Calo khuyến nghị cho người lớn: người dùng nhập hoặc app tính theo Mifflin–St Jeor (cần thêm giới tính, mức vận động); không gợi ý cho trẻ em, người mang thai, người có bệnh nền. Dữ liệu sức khỏe không chia sẻ; trong Nấu cùng nhau chỉ chia sẻ mức calo khuyến nghị. Gọi là "gợi ý món theo mục tiêu", không phải tư vấn sức khỏe.
- Thực đơn tuần: một bữa chứa nhiều Công thức, có loại món và khuôn bữa. Chỉ dùng Công thức đã lưu (bỏ văn bản tự do của FR-35 cũ); code loại món ngoài danh sách. Không còn món nào sau khi lọc dị ứng, kiêng ăn thì quay lại bước tạo Công thức; còn ít thì báo lặp món. Người dùng nhập số người; số suất chỉnh được.
- Bỏ chức năng "đánh dấu đã ăn" của FR-35 cũ.
- Ưu tiên công sức theo ngày: lưu thời gian đứng bếp và mức Nhanh/Vừa/Cầu kỳ; Thứ Hai–Sáu ưu tiên Nhanh, cuối tuần cho phép Cầu kỳ, đổi được. Tránh trùng món trong tuần (món kèm cơ bản được lặp).
- Hai phương án: Phức tạp (nấu bữa nào ăn bữa đó); Đơn giản (trưa và tối chung món, nấu một lần, chọn nấu tối cho trưa hôm sau hoặc nấu sáng cho trưa và tối; cuối tuần mặc định như Phức tạp, đổi được; nhãn Để dành được / Nên ăn ngay; canh rau lá, rau xào, món cần giòn chỉ xếp bữa ăn ngay; gợi ý rau để dành được cho hộp trưa). Lời khuyên bảo quản phải kiểm nguồn trước khi đưa vào app.
- Luồng: chọn từ Công thức đã lưu → bản nháp → chỉnh → Duyệt → danh sách đi chợ (nhân theo suất, gộp cùng tên và đơn vị, làm tròn lên đơn vị đếm). Danh sách đi chợ chỉ sinh nguyên liệu chính, không đưa gia vị vào (vẫn thêm tay được); gia vị có số vẫn tính vào calo; nguyên liệu chính ghi "vừa đủ" hiện tên, không có số. Sửa sau duyệt thì duyệt lại; giữ món đã mua và thêm tay, hiện phần còn thiếu. Giữ Buổi đi chợ trên Lịch.
- Nấu cùng nhau: chia sẻ Thực đơn; qua "phòng"; chủ phòng có quyền quản lý phòng; Thực đơn thuộc về các thành viên, gắn với hồ sơ người dùng của từng thành viên; mọi thành viên xem, sửa thực đơn và đi chợ như nhau; "Để mình mua" hiện tên người nhận trước "Đã mua"; mất mạng vẫn chặn ghi.
- Nhà cung cấp AI: Anthropic, model mặc định Claude Haiku 5.5, lớp gọi AI tách riêng để đổi được. Trước khi làm story 5.7 phải thử mẫu thật (tiếng Việt, ảnh công thức); không đạt thì thử Claude Sonnet 5.5 hoặc Gemini trả phí. Căn cứ giá và điều khoản tra ngày 2026-11-30: `specs/041-meals-planning-docs/ai-provider.md`.
- AI chỉ nhận dữ liệu cần cho gợi ý, không gửi tên, email; màn hình báo dữ liệu nào được gửi.

Chờ quyết (story phải chốt trước khi làm): ai ẩn Công thức rác (5.1); lấy từ link có khả thi, điều khoản từng trang, thử 4 trang chưa xong (5.7); kết quả thử Claude Haiku 5.5 với mẫu thật (5.7); giới hạn lượt AI và chi phí (5.7, 5.10, 5.11); bảng dinh dưỡng và bảng đổi đơn vị (5.8); dữ liệu sức khỏe gửi AI và quy định bảo vệ dữ liệu cá nhân (5.9, 5.10); quyền cụ thể của chủ phòng (mời, xóa thành viên, xóa phòng, chuyển quyền); thành viên rời phòng còn giữ thực đơn không (5.12).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt 7e57c52c — nguyên văn người dùng: «duyệt 7e57c52c» (2026-11-30 13:23)

## 8. Phạm vi và tiêu chí chấp nhận
- Mọi quyết định ở mục 6 có trong PRD hoặc epics; điểm chờ quyết có danh sách, gắn story.
- Không còn câu trong PRD, kiến trúc, data-model, UX, hiến chương cấm điều đã chốt.
- Quy tắc dữ liệu nêu rõ bảng dùng chung, bảng chia sẻ và mặc định riêng tư.
- FR-1…42 và story cũ giữ số; FR-43…48 có story và nằm trong bảng phủ; `features.md` khớp.
- Hiến chương lên 1.4.0, ngày sửa và nhật ký được ghi.
- `validate.py` và `registry.py check` đạt; không đổi mã nguồn.

## 9. Checklist
- [x] PRD: từ điển, UJ-4, FR-2, FR-34…36, FR-43…48, Non-Goals, phạm vi, NFR-3, FR-5, FR-41, FR-42
- [x] epics.md: Epic 5, thứ tự làm, hai bảng phủ, danh sách chờ quyết
- [x] ARCHITECTURE-SPINE AD-1 và hiến chương 1.4.0
- [x] data-model: mục 6, 8, ERD
- [x] EXPERIENCE: /meals, tương tác và flow Thực đơn
- [x] Rà mâu thuẫn còn sót; validate.py, registry.py check, sync-features đạt

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ sửa tài liệu kế hoạch; features.md do script sinh từ PRD và epics, mục registry code do các task Thực đơn sau đăng ký

## 11. Nhật ký task
- 2026-11-30 13:23 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-30 13:23 · started · ready → in-progress
- 2026-11-30 13:28 · note · Sửa hiến chương 1.3.0 → 1.4.0 (AD-1 nới cho Công thức dùng chung và dữ liệu Phòng, thêm AD-11) theo lời duyệt 7e57c52c của người dùng. test_workflow.py lỗi 2/34, tái hiện y hệt trên bản HEAD.
- 2026-11-30 13:28 · review · in-progress → review
- 2026-11-30 13:28 · done · Cập nhật kế hoạch Thực đơn: Công thức dùng chung, thực đơn tuần hai phương án, AI gợi ý món, Nấu cùng nhau; hiến chương 1.4.0.

## 12. Kết quả và Report
Đã làm: sửa PRD (FR-2, FR-34…36 viết lại, thêm FR-43…48, UJ-4, thuật ngữ, phi mục tiêu, NFR-3, FR-5/41/42), epics.md (Story 0.7, Epic 5, 5.7…5.12, thứ tự làm, chờ quyết, bảng phủ), ARCHITECTURE-SPINE (AD-1 ba loại dữ liệu, AD-11), hiến chương 1.4.0, data-model, EXPERIENCE; features.md sinh lại (48 FR).

Kiểm thử: validate.py và registry.py check đạt; git status không có thay đổi ở src, drizzle, package.json. test_workflow.py lỗi 2/34 (test_scoped_rules, test_type_and_scoped_ids, vướng fn:getMonthSummary trong registry thật), tái hiện y hệt trên bản HEAD tách riêng. Đối chiếu từ khóa các quyết định trong mục 6 với PRD/epics.

Bổ sung ngoài mục 6 (cần người dùng biết): quy tắc quyền đọc công thức đã ẩn khi còn trong Thực đơn, giữ công thức khi xóa tài khoản (AD-1); chặn SSRF, coi nội dung ngoài là không tin cậy (AD-11); các cột dự kiến trong data-model; phạm vi xuất dữ liệu phần Thực đơn (FR-42) theo đề xuất ở mục 4.

Lệch kế hoạch: Story 0.7 được thêm trước khi tạo task vì script cần story có sẵn. Rà soát do agent tự làm, không dùng bmad-code-review nhiều reviewer.

Việc còn lại: AGENTS.md và docs/project-state/locations.md còn ghi "AD-1…10" (ngoài danh sách file được duyệt); brief và DESIGN.md không đổi; các điểm chờ quyết ở Epic 5.

### Kết quả code-review
Xanh (0 phát hiện mở). Agent tự rà soát tài liệu: bổ sung 3 chỗ sót (UX-DR13, số suất thiếu ở nguồn, kiểm nguồn lời khuyên bảo quản); không còn phát hiện mở.

