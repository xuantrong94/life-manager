---
id: docs-0006
type: docs
epic: "0"
story: "0.2"
title: "Thay epics.md bằng bản đã rà soát"
description: "Sao lưu epics.md cũ, thay bằng bản nháp đã rà soát (7 epic, 51 story, Cho/Khi/Thì), cập nhật Story 0.2 và Epic 0."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
blocked_by: [feat-0005]
blocked_reason: ""
related: [feat-0005:follows]
fr: []
created: 2026-11-23 12:48
closed: 2026-11-23 12:49
closed_by: agent
speckit_dir: specs/003-fr-rule-stories-without-fr
---

# docs-0006 — Thay epics.md bằng bản đã rà soát

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Sao lưu epics.md cũ, thay bằng bản nháp đã rà soát (7 epic, 51 story, Cho/Khi/Thì), cập nhật Story 0.2 và Epic 0.

## 2. Yêu cầu thô
đổi luật phủ fr, thay thế epics.md (phần thay epics.md bằng epics-draft.md đã rà soát; nguyên nhân gốc: FR là sợi dây truy vết duy nhất trong khi story nền móng phục vụ NFR/AR/UX-DR).

## 3. Làm rõ (phỏng vấn của Spec Kit)
Phiên 2026-11-23: luật `fr` cần mở rộng (nguyên nhân: FR là sợi dây truy vết duy nhất). Người dùng chốt: giữ fr + thêm phu; bảng phủ là nguồn, các nơi khác kiểm khớp; cần ≥ 1 mã và mã thuộc story của task; thay epics.md bằng bản nháp (lệnh: "đổi luật phủ fr, thay thế epics.md").
Đối chiếu trùng lặp: mở rộng common.epic_info/check_fr_story, new_task, validate, tasks.py, task template (không tạo công cụ mới).

## 4. Phân tích và gợi ý
Phân tích: (1) thứ tự docs → feat vì feat cần định dạng epics.md mới; (2) bản nháp có 3 nơi ghi quan hệ nên cần kiểm khớp (một nguồn: bảng phủ); (3) rủi ro thay epics.md: script đọc theo tiêu đề `### Story N.M — tên` và hai bảng; đã kiểm bản nháp (51 story, 42 FR); (4) sao lưu bản cũ vì không có git; (5) task docs thuộc Story 0.2 (đã có), không cần --allow-unknown-story.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

Không có: epics, bảng phủ, story (registry không phủ tài liệu kế hoạch; trùng lặp cấp tài liệu: bản nháp thay bản cũ nên không còn hai bản; người dùng chốt thay thế ngày 2026-11-23).

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: chỉ tài liệu; không đổi mã và registry.
1. Sao lưu `_bmad-output/planning-artifacts/epics.md` (bản cũ) ra thư mục tạm của phiên, ghi đường dẫn vào report.
2. Thay nội dung epics.md bằng `epics-draft.md`: sửa tiêu đề/frontmatter (bỏ "(bản nháp đã chỉnh)"), viết lại đoạn chú thích đầu thành mô tả bản hiện hành (nêu: bảng phủ là nguồn duy nhất cho quan hệ story↔yêu cầu; chú thích tiêu đề và dòng "Phủ" là diễn giải); cập nhật Story 0.2 và đoạn mở đầu Epic 0 (task epic 0 để `fr: []` và `phu: []`; mô tả trường `fr`/`phu`).
3. Chuyển `epics-draft.md` ra thư mục tạm (không để trong dự án).
4. Chạy `registry.py sync-features`, `registry.py check`, `validate.py`, `test_workflow.py`, kiểm liên kết; đối chiếu 51 story và 42 FR.
Vị trí: không áp dụng locations.md.

## 7. Xác nhận của người dùng
đổi luật phủ fr, thay thế epics.md — người dùng, 2026-11-23, kèm 3 lựa chọn: giữ fr thêm phu; bảng phủ là nguồn; cần ≥ 1 mã thuộc story của task

## 8. Phạm vi và tiêu chí chấp nhận
- epics.md là bản mới (7 epic, 51 story); không còn epics-draft.md trong planning-artifacts; bản cũ có sao lưu.
- Bảng phủ FR giữ 42 FR; features.md sync xong vẫn 42 dòng, validate.py, registry.py check, test_workflow.py xanh.
- Chú thích đầu file nêu bảng phủ là nguồn duy nhất; Story 0.2 và Epic 0 mô tả `fr`/`phu`.

## 9. Checklist
- [x] Sao lưu epics.md cũ ra thư mục tạm và ghi đường dẫn
- [x] Thay epics.md bằng bản nháp, chỉnh tiêu đề và chú thích đầu file
- [x] Cập nhật Story 0.2 và đoạn mở đầu Epic 0 (fr/phu)
- [x] Chuyển epics-draft.md ra khỏi dự án
- [x] Chạy sync-features, registry check, validate, test_workflow, kiểm liên kết

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ tài liệu kế hoạch, không đổi mã hay mục registry

## 11. Nhật ký task
- 2026-11-23 12:48 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 12:48 · started · ready → in-progress
- 2026-11-23 12:49 · review · in-progress → review
- 2026-11-23 12:49 · done · Thay epics.md bằng bản đã rà soát (7 epic, 51 story, tiêu chí Cho/Khi/Thì, kho AR/UX-DR)

## 12. Kết quả và Report
Đã làm: sao lưu epics.md cũ (bản 47 story) ra thư mục tạm của phiên (scratchpad/epics-v1-backup.md, có thể bị dọn); thay epics.md bằng bản đã dựng lại và được người dùng rà soát (7 epic, 51 story, tiêu chí Cho/Khi/Thì, kho AR/UX-DR, bảng phủ NFR/AR/UX-DR, story nền mới 1.2, 6.8 chia thành 6.8–6.11, khai báo "không FR"); viết lại chú thích đầu file (bảng phủ là nguồn duy nhất, chú thích tiêu đề và dòng Phủ chỉ diễn giải); cập nhật Story 0.2 và đoạn mở đầu Epic 0 (fr và phu); epics-draft.md không còn trong dự án.
Kiểm thử: registry sync-features giữ 42 FR, registry check, validate.py, test_workflow.py (19/19) xanh; epic_info đọc 7 epic, 51 story, 42 FR; liên kết hợp lệ.
Lệch kế hoạch: không có reviewer độc lập cho task này (nội dung đã được người dùng rà soát ở bản nháp, cấu trúc kiểm bằng script).
Việc còn lại: task feat đổi luật phủ (fr + phu) và epics_errors; chưa có task Story 1.1.

### Kết quả code-review
Xanh (0 phát hiện mở). Người dùng đã rà soát bản nháp; cấu trúc kiểm bằng script (7 epic, 51 story, 42 FR); không còn phát hiện mở.

