# Đặc tả: Luật phủ yêu cầu (fr/phu) và thay epics.md

**Thư mục spec**: `specs/003-fr-rule-stories-without-fr` (tên cũ, nội dung đã mở rộng)
**Tạo ngày**: 2026-11-23
**Trạng thái**: Đã làm rõ
**Đầu vào**: "đổi luật phủ fr, thay thế epics.md" — Story 1.1 không phủ FR nên luật "task epic 1–6 bắt buộc FR" chặn; nguyên nhân gốc: FR là sợi dây truy vết duy nhất trong khi story nền móng phục vụ NFR/AR/UX-DR.

## Clarifications

### Session 2026-11-23
- Q: Luật phủ mới ghi ở đâu trong file task? → A: Giữ `fr` (chỉ mã FR; trạng thái FR trong features.md tính từ đây, không đổi), thêm trường `phu` (mã NFR/AR/UX-DR). Task epic 1–6 cần ít nhất một mã ở `fr` hoặc `phu`.
- Q: Quan hệ story↔yêu cầu đọc từ đâu? → A: Hai bảng phủ trong epics.md (FR→story; NFR/AR/UX-DR→story) là nguồn duy nhất cho script; chú thích tiêu đề story và dòng "Phủ" chỉ là diễn giải, `validate.py` báo lỗi khi lệch bảng.
- Q: Mức chặt? → A: Cần ít nhất một mã, mỗi mã phải thuộc story của task (theo bảng phủ); story epic 1–6 không phủ yêu cầu nào bị validate báo lỗi; epic 0 được rỗng (cả fr và phu).
- Q (lệnh người dùng): thay thế epics.md bằng bản nháp epics-draft.md đã rà soát.

## Câu chuyện
1. **Thay epics.md (docs, P1):** epics.md là bản đã dựng lại (7 epic, 51 story, Cho/Khi/Thì, kho AR/UX-DR, bảng phủ NFR/AR/UX-DR); script và features.md vẫn chạy đúng.
2. **Luật phủ yêu cầu (feat, P1):** tạo task cho Story 1.1 (không FR) được nếu nêu AR/NFR/UX-DR mà story phủ; task Story 1.3 phải nêu FR/AR/NFR thuộc story đó.

## Yêu cầu chức năng
- **FR-001**: epics.md MUST được thay bằng bản nháp (có sao lưu bản cũ); bản nháp MUST bị gỡ khỏi planning-artifacts.
- **FR-002**: Task MUST có trường `phu` (danh sách mã NFR/AR/UX-DR); mã MUST có trong bảng phủ NFR/AR/UX-DR của epics.md.
- **FR-003**: Task epic 1–6 MUST có ≥ 1 mã trong `fr` + `phu`; mỗi mã MUST thuộc story của task theo bảng phủ; epic 0 MUST để `fr: []` và `phu: []`.
- **FR-004**: `validate.py` MUST báo lỗi khi story epic 1–6 không phủ yêu cầu nào, hoặc chú thích tiêu đề/dòng "Phủ" lệch bảng phủ.
- **FR-005**: `tasks.py find` MUST lọc được theo `--phu`; INDEX MUST hiển thị cả `fr` và `phu`.
- **FR-006**: `docs/quy-trinh-task.md` MUST mô tả luật mới.

## Tiêu chí thành công
- **SC-001**: Task Story 1.1 với `phu: [AR1, AR12]` tạo được; task Story 1.3 thiếu mã bị từ chối; mã không thuộc story bị từ chối.
- **SC-002**: 51/51 story của epics.md đọc được; 42/42 FR còn trong features.md; validate.py, registry check, test_workflow.py xanh.

## Giả định
- Bảng phủ NFR/AR/UX-DR dùng dạng `| AR1 | 1.1 |` và `| NFR-2 Hiệu năng | 2.2, 6.8 |` (mã ở đầu ô thứ nhất).
- Sao lưu epics.md cũ vào thư mục tạm của phiên (dự án chưa có git).
