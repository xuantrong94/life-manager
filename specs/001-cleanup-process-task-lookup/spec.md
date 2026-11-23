# Đặc tả: Dọn dẹp quy trình và tra cứu task (P1 + P2)

**Thư mục spec**: `specs/001-cleanup-process-task-lookup`

**Tạo ngày**: 2026-11-23

**Trạng thái**: Đã làm rõ (chờ phân tích và xác nhận)

**Đầu vào**: "Dọn dẹp dự án mức P1+P2 theo báo cáo rà soát: một nguồn duy nhất cho luật quy trình, sửa docs/index.md cũ, bỏ số liệu cứng khỏi pptx và hướng dẫn; mã task dễ tra cứu (tìm theo story/FR/trạng thái/từ khóa, INDEX theo epic/story, trường fr); đồng bộ features.md ở cấp FR; sửa id giữ chỗ lỗi trong registry."

## Clarifications

### Session 2026-11-23

- Q: Trạng thái của một FR trong features.md suy ra từ task theo quy tắc nào? → A: 4 trạng thái tính theo story: `planned` (chưa có task), `in-progress` (có task mở, chưa task nào done), `partial` (có task done nhưng chưa đủ: còn task mở hoặc có story của FR chưa có task done), `active` (mọi story của FR có task done và không còn task mở).
- Q: Task quy trình/công cụ gắn vào epic/story nào? → A: Thêm "Epic 0 — Quy trình và công cụ" vào epics.md với story cho từng phần của đợt này.
- Q: Tách thành mấy task? → A: 3 task: docs (P1), feat (P2: tra cứu, INDEX, fr, features cấp FR), bug (P2: mục giữ chỗ registry và kiểm tra type).
- Q: Xử lý số liệu cứng trong bài thuyết trình và hướng dẫn? → A: Bỏ thư mục `docs/trinh-bay/` (người dùng sẽ yêu cầu dựng lại sau); không còn số liệu cứng ở đó.
- Q: Trường `fr` có bắt buộc không? → A: Bắt buộc với task thuộc epic 1–6 (ít nhất một FR tồn tại trong PRD); được rỗng (`fr: []`) với task thuộc epic 0.

## Kịch bản người dùng và kiểm thử *(bắt buộc)*

### Câu chuyện 1 — Luật quy trình chỉ có một nguồn (Ưu tiên: P1)

Dev hoặc agent mới vào dự án đọc bất kỳ tài liệu nào (AGENTS.md, agents/, docs/, skill) đều thấy luật quy trình được **dẫn link** tới một nguồn duy nhất, không phải bản chép khác nhau. Khi luật đổi, chỉ sửa một nơi.

**Vì sao P1**: luật hiện chép ở khoảng 10 file; mỗi lần đổi luật phải sửa 10 nơi và đã có dấu hiệu lệch (mục lục đếm sai skill, thiếu thư mục).

**Kiểm thử độc lập**: đếm số file chứa đoạn phát biểu đầy đủ của từng luật; mọi file ngoài nguồn chỉ có link hoặc câu tóm tắt một dòng kèm link. Mục lục `docs/index.md` khớp thư mục thật.

**Kịch bản chấp nhận**:

1. **Given** luật "không task thì không code" có nguồn duy nhất, **When** tìm trong repo, **Then** phát biểu đầy đủ chỉ nằm ở nguồn đó; các file khác dẫn link.
2. **Given** `docs/index.md`, **When** so với cây thư mục thật, **Then** mọi thư mục cấp một và số liệu (số skill, số epic/story) đều đúng hoặc được ghi là do script sinh.

### Câu chuyện 2 — Không còn số liệu cứng bị cũ (Ưu tiên: P1)

Thư mục `docs/trinh-bay/` (bài thuyết trình, lời thuyết trình, hướng dẫn công cụ khác, mã dựng) được gỡ khỏi dự án; người dùng sẽ yêu cầu dựng lại khi cần. Các tài liệu còn lại không chép tay số liệu registry hay số kiểm thử; số đếm được trong `docs/index.md` đúng hoặc do script sinh.

**Vì sao P1**: số 75 mục registry và "8/8 kiểm thử" chép ở 5 nơi và sai ngay khi có task đầu tiên.

**Kiểm thử độc lập**: tìm trong repo các số liệu registry chép tay ngoài `docs/project-state/INDEX.md` (khối do script sinh): không còn; không còn liên kết tới `docs/trinh-bay/`.

**Kịch bản chấp nhận**:

1. **Given** yêu cầu gỡ thư mục thuyết trình, **When** hoàn tất, **Then** `docs/trinh-bay/` không còn và không tài liệu nào trỏ tới nó.
2. **Given** các tài liệu còn lại, **When** tìm số liệu registry hoặc số kiểm thử chép tay, **Then** không còn số nào ngoài khối do script sinh.

### Câu chuyện 3 — Tra cứu task nhanh (Ưu tiên: P2)

Người dùng hỏi "task nào thuộc story 2.3", "task nào làm FR-20", "những task đang chặn" và nhận câu trả lời bằng một lệnh; `INDEX.md` nhóm theo epic rồi story và luôn đúng.

**Vì sao P2**: mã `feat-0001` không cho biết story; INDEX hiện chỉ sinh khi có thao tác task.

**Kiểm thử độc lập**: tạo vài task ở các story khác nhau; lệnh tra trả đúng tập task theo từng tiêu chí; INDEX nhóm đúng.

**Kịch bản chấp nhận**:

1. **Given** các task ở nhiều story, **When** tra theo story, FR, trạng thái hoặc từ khóa, **Then** nhận danh sách đúng gồm mã, tiêu đề, trạng thái, đường dẫn.
2. **Given** task có trường `fr` chứa mã FR không có trong PRD, **When** kiểm tra, **Then** báo lỗi.
3. **Given** một thao tác bất kỳ làm đổi task, **When** xong, **Then** INDEX tự cập nhật.

### Câu chuyện 4 — Danh sách tính năng ở cấp FR đồng bộ với PRD (Ưu tiên: P2)

`features.md` liệt kê từng FR (42 dòng), danh tính lấy từ PRD, story lấy từ epics.md, trạng thái suy ra từ task. PRD đổi mà registry không theo thì bị bắt.

**Vì sao P2**: danh sách tính năng chép bốn bản, chưa có gì giữ chúng khớp; không trả lời được "đã xong bao nhiêu FR".

**Kiểm thử độc lập**: thêm một FR vào PRD (bản thử) và chạy kiểm tra: báo thiếu; sửa registry cho khớp: báo xanh.

**Kịch bản chấp nhận**:

1. **Given** PRD có 42 FR, **When** đồng bộ, **Then** `features.md` có đúng 42 dòng với tên đúng PRD và story đúng epics.md.
2. **Given** một task có `fr: [FR-20]` đã done, **When** đồng bộ, **Then** FR-20 chuyển trạng thái tương ứng.
3. **Given** FR có trong PRD nhưng thiếu trong registry (hoặc ngược lại), **When** kiểm tra, **Then** báo lỗi nêu rõ FR nào.

### Câu chuyện 5 — Mục giữ chỗ trong registry hợp lệ và kiểm tra đúng (Ưu tiên: P2)

Mọi mục `planned` có thể chuyển sang `active` mà vẫn qua kiểm tra lệch với mã nguồn; kiểm tra hiểu cả mục kiểu `type`.

**Vì sao P2**: hiện 7 mục giữ chỗ (id có gạch ngang, `const:aggregate-types`) và 3 mục trỏ đường dẫn mẫu sẽ không bao giờ qua kiểm tra khi có code.

**Kiểm thử độc lập**: với mã giả có đủ export tương ứng, chuyển từng mục `planned` sang `active` và chạy kiểm tra: xanh.

**Kịch bản chấp nhận**:

1. **Given** mục `planned` có id hợp lệ, **When** có file export đúng tên và đăng ký `active`, **Then** kiểm tra xanh.
2. **Given** file xuất kiểu (`type`/`interface`), **When** đăng ký mục kiểu `type`, **Then** kiểm tra khớp, không báo thiếu.
3. **Given** mục trỏ đường dẫn mẫu `<khu-vực>`, **When** kiểm tra, **Then** không còn mục nào như vậy ở `planned` (mỗi feature nguồn có mục riêng).

### Các trường hợp biên

- Task cũ (đã done) không có trường `fr` thì xử lý ra sao (bỏ qua hay báo lỗi)?
- FR bị xóa khỏi PRD nhưng task cũ vẫn trỏ tới.
- Story trong epics.md đổi số hoặc xóa.
- Một task liên quan nhiều FR, hoặc một FR do nhiều task làm dở (một phần).
- Lệnh tra không có kết quả; từ khóa tiếng Việt có dấu và không dấu.
- Tài liệu hoặc skill nào đó vẫn tham chiếu `docs/trinh-bay/` sau khi gỡ.
- Task thuộc epic 1–6 được tạo với `fr` rỗng hoặc FR không tồn tại: phải bị từ chối.

## Yêu cầu *(bắt buộc)*

### Yêu cầu chức năng

- **FR-001**: Mỗi luật quy trình MUST có đúng một nguồn; các file khác chỉ được dẫn link hoặc tóm tắt một dòng kèm link.
- **FR-002**: `docs/index.md` MUST khớp thư mục thật; các số liệu đếm được MUST đúng hoặc do script sinh.
- **FR-003**: Thư mục `docs/trinh-bay/` MUST được gỡ; không tài liệu nào còn chứa số liệu registry hoặc số kiểm thử chép tay ngoài khối do script sinh; mục lục không còn trỏ tới thư mục đó.
- **FR-004**: Người dùng MUST tra được task theo story, FR, trạng thái và từ khóa bằng một lệnh.
- **FR-005**: `INDEX.md` của task MUST nhóm theo epic rồi story và MUST tự cập nhật sau mọi thao tác làm đổi task.
- **FR-006**: Task MUST có trường `fr` (danh sách mã FR); mọi mã MUST tồn tại trong PRD. Task thuộc epic 1–6 MUST có ít nhất một FR; task thuộc epic 0 được để `fr: []`.
- **FR-007**: `features.md` MUST có một dòng cho mỗi FR trong PRD; tên lấy từ PRD, story lấy từ epics.md, trạng thái suy ra từ task: `planned` (chưa có task), `in-progress` (có task mở, chưa task nào done), `partial` (có task done nhưng còn task mở hoặc có story của FR chưa có task done), `active` (mọi story của FR có task done và không còn task mở).
- **FR-008**: Kiểm tra toàn vẹn MUST báo lỗi khi PRD và registry lệch nhau (thiếu, thừa, sai story).
- **FR-009**: Mọi mục `planned` MUST có id và đường dẫn hợp lệ để chuyển được sang `active`; mục hàm dùng chung nhiều feature MUST tách thành mục riêng cho từng feature.
- **FR-010**: Kiểm tra lệch registry MUST hỗ trợ mục kiểu `type` và không báo sai với mục `planned`.
- **FR-011**: `epics.md` MUST có "Epic 0 — Quy trình và công cụ" với các story cho đợt này (0.1 nguồn luật và gỡ số liệu cứng, 0.2 tra cứu task và đồng bộ FR, 0.3 mục giữ chỗ registry hợp lệ); các task của đợt này gắn vào các story đó.
- **FR-012**: Phạm vi MUST được tách thành 3 task: `docs` (P1: nguồn luật duy nhất, sửa mục lục, gỡ thư mục thuyết trình, thêm Epic 0 vào epics.md), `feat` (P2: tra cứu task, INDEX theo story, trường `fr`, features.md cấp FR), `bug` (P2: mục giữ chỗ registry và kiểm tra kiểu `type`).

### Thực thể chính

- **Task**: một file độc lập có mã, loại, epic, story, trạng thái và (mới) danh sách FR.
- **FR (yêu cầu chức năng)**: định nghĩa trong PRD; có mã, tên, nhóm; được ánh xạ tới story (epics.md).
- **Mục registry**: dòng mô tả tính năng/module/hàm/hằng/route/bảng/component, có trạng thái và nguồn.
- **Chỉ mục task**: bảng tự sinh nhóm theo epic và story.

## Tiêu chí thành công *(bắt buộc)*

### Kết quả đo được

- **SC-001**: Mỗi luật trong 3 luật cứng có phát biểu đầy đủ ở đúng 1 file; số file còn chép lại đầy đủ là 0.
- **SC-002**: Đổi một luật ở nguồn, người đọc bất kỳ file nào cũng thấy luật mới sau khi theo link (0 chỗ phải sửa thêm).
- **SC-003**: Hỏi "task nào thuộc story X" hoặc "task nào làm FR-Y" nhận câu trả lời trong 1 lệnh, dưới 5 giây.
- **SC-004**: Số liệu registry/kiểm thử chép tay ngoài khối do script sinh: 0 chỗ; liên kết tới `docs/trinh-bay/`: 0.
- **SC-005**: 42/42 FR của PRD có dòng trong `features.md`; thêm một FR vào PRD mà không đồng bộ thì bị báo lỗi ngay lần kiểm tra kế tiếp.
- **SC-006**: 100% mục giữ chỗ chuyển được sang `active` và qua kiểm tra lệch (với mã giả tương ứng).

## Giả định

- Giữ nguyên mã task dạng `feat-0001` (đánh số chung); mã không đổi khi task đổi story.
- PRD vẫn là nơi gốc của danh tính FR; không sửa nội dung PRD trong phạm vi này.
- `docs/trinh-bay/` không nằm trong git (dự án chưa có git) nên việc gỡ không khôi phục được; người dùng đã chủ động yêu cầu và sẽ dựng lại khi cần.
- Chưa có thư mục `src/`; kiểm thử phần kiểm lệch dùng mã giả trong thư mục tạm.
- Các khẳng định về "10 file" và số liệu trong báo cáo rà soát đã được xác minh bằng lệnh trước đó.
- Tài liệu viết bằng tiếng Việt có dấu; chỉ dùng tiếng Anh cho thuật ngữ kỹ thuật và tên file.
