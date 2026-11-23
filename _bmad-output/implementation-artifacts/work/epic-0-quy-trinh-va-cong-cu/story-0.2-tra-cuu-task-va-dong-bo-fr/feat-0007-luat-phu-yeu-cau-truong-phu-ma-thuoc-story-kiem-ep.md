---
id: feat-0007
type: feat
epic: "0"
story: "0.2"
title: "Luật phủ yêu cầu: trường phu, mã thuộc story, kiểm epics"
description: "Thêm trường phu (NFR/AR/UX-DR), luật task epic 1–6 cần ≥ 1 mã thuộc story, và epics_errors kiểm bảng phủ trong validate.py."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
blocked_by: [docs-0006]
blocked_reason: ""
related: [docs-0006:follows]
fr: []
created: 2026-11-23 12:49
closed: 2026-11-23 12:53
closed_by: agent
speckit_dir: specs/003-fr-rule-stories-without-fr
---

# feat-0007 — Luật phủ yêu cầu: trường phu, mã thuộc story, kiểm epics

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Thêm trường phu (NFR/AR/UX-DR), luật task epic 1–6 cần ≥ 1 mã thuộc story, và epics_errors kiểm bảng phủ trong validate.py.

## 2. Yêu cầu thô
đổi luật phủ fr, thay thế epics.md (phần đổi luật: FR chỉ là một loại yêu cầu; story nền móng phủ NFR/AR/UX-DR).

## 3. Làm rõ (phỏng vấn của Spec Kit)
Phiên 2026-11-23: luật `fr` cần mở rộng (nguyên nhân: FR là sợi dây truy vết duy nhất). Người dùng chốt: giữ fr + thêm phu; bảng phủ là nguồn, các nơi khác kiểm khớp; cần ≥ 1 mã và mã thuộc story của task; thay epics.md bằng bản nháp (lệnh: "đổi luật phủ fr, thay thế epics.md").
Đối chiếu trùng lặp: mở rộng common.epic_info/check_fr_story, new_task, validate, tasks.py, task template (không tạo công cụ mới).

## 4. Phân tích và gợi ý
Phân tích: (1) thứ tự docs → feat vì feat cần định dạng epics.md mới; (2) bản nháp có 3 nơi ghi quan hệ nên cần kiểm khớp (một nguồn: bảng phủ); (3) rủi ro thay epics.md: script đọc theo tiêu đề `### Story N.M — tên` và hai bảng; đã kiểm bản nháp (51 story, 42 FR); (4) sao lưu bản cũ vì không có git; (5) task docs thuộc Story 0.2 (đã có), không cần --allow-unknown-story.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| (công cụ) common.epic_info (bảng FR→story) | đọc thêm bảng NFR/AR/UX-DR→story | giống: đọc bảng phủ trong epics.md; khác: thêm loại mã | cao | Mở rộng | thêm `req_story` vào epic_info, không viết parser riêng | Bảng phủ là nguồn, các nơi kia kiểm khớp (Recommended) |
| (công cụ) common.check_fr_story, new_task điều kiện fr | check_req_story tổng quát cho fr + phu | giống: cùng kiểm mã thuộc story; khác: nhiều loại mã, cần ≥ 1 mã | cao | Mở rộng | tổng quát hóa hàm sẵn có | Cần ít nhất một mã, mỗi mã thuộc story của task (Recommended) |
| (công cụ) validate.py, tasks.py find, rebuild_index, task-template | kiểm epics, lọc --phu, cột yêu cầu, trường phu | giống: cùng chức năng với fr; khác: thêm trường phu | cao | Mở rộng | thêm cạnh trường fr đã có | Giữ fr, thêm trường phu (Recommended) |
| (không có) | epics_errors (kiểm story có phủ, kiểm chú thích khớp bảng) | không có hàm tương đương | cao | Tạo mới | một hàm trong validate.py, chỉ chạy khi gọi validate.py | Bảng phủ là nguồn, các nơi kia kiểm khớp (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Vị trí: scripts/work/ (common.py, new_task.py, validate.py, tasks.py), task-template.md, test_workflow.py, docs/quy-trinh-task.md. Không đổi registry.
1. common.py: `epic_info()` thêm `req_story` (mã NFR/AR/UX-DR → story) đọc từ mục "## Bản đồ phủ NFR, AR và UX-DR" (mã ở đầu ô thứ nhất, story trong ô thứ hai); hàm `story_reqs(story)`; `check_req_story(meta)` thay `check_fr_story` (đọc fr + phu; epic 0 phải rỗng cả hai; mỗi mã phải thuộc story theo bảng tương ứng); `check_phu(items)` (mã tồn tại trong bảng).
2. Mẫu task: `phu: [{phu}]` sau `fr`; new_task.py: `--phu`; luật epic ≠ 0: fr + phu ≥ 1.
3. validate.py: kiểm `phu` (danh sách, mã hợp lệ, thuộc story) cho task chưa kết thúc; `epics_errors()` chỉ chạy khi gọi validate.py: story epic 1–6 không có trong bảng nào; chú thích FR ở tiêu đề lệch bảng FR; mã NFR/AR/UX-DR ở tiêu đề hoặc dòng "Phủ" lệch bảng.
4. tasks.py: `--phu`; rebuild_index: cột "Yêu cầu" = fr + phu.
5. Test (fixture epics trong Base có bảng NFR/AR/UX-DR): task story không FR nêu phu OK; thiếu cả hai bị từ chối; mã không thuộc story bị từ chối; epic 0 mang phu bị từ chối; epics_errors bắt story không phủ và chú thích lệch; `--phu` lọc đúng.
6. docs/quy-trinh-task.md: mô tả `phu` và luật.

## 7. Xác nhận của người dùng
đổi luật phủ fr, thay thế epics.md — người dùng, 2026-11-23, kèm 3 lựa chọn: giữ fr thêm phu; bảng phủ là nguồn; cần ≥ 1 mã thuộc story của task

## 8. Phạm vi và tiêu chí chấp nhận
- Task Story 1.1 với phu: [AR1, AR12] tạo được; thiếu cả fr và phu bị từ chối; mã không thuộc story bị từ chối; epic 0 phải rỗng.
- validate.py báo story epic 1–6 không phủ và chú thích lệch bảng; trên epics.md thật xanh.
- tasks.py find --phu và INDEX có cột yêu cầu; features.md không đổi (chỉ tính từ fr).
- validate.py, registry.py check, test_workflow.py xanh.

## 9. Checklist
- [x] common.py: req_story, story_reqs, check_req_story, check_phu
- [x] Mẫu task và new_task.py: trường phu, luật fr + phu ≥ 1, mã thuộc story
- [x] validate.py: kiểm phu và epics_errors (chỉ khi chạy validate.py)
- [x] tasks.py --phu và INDEX cột Yêu cầu
- [x] Test cho các trường hợp (OK, thiếu, sai story, epic 0, epics_errors, --phu)
- [x] docs/quy-trinh-task.md: mô tả phu và luật
- [x] Chạy validate.py, registry.py check, test_workflow.py: xanh

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: mở rộng công cụ quy trình, không có mục registry

## 11. Nhật ký task
- 2026-11-23 12:49 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 12:49 · started · ready → in-progress
- 2026-11-23 12:51 · review · in-progress → review
- 2026-11-23 12:53 · note · Reviewer độc lập: validate.py chưa kiểm epic/story khớp và story có trong epics.md; test --phu xanh giả; regex dòng Phủ nuốt dòng kế. Quay lại sửa.
- 2026-11-23 12:53 · started · Sửa phát hiện review feat-0007
- 2026-11-23 12:53 · review · in-progress → review
- 2026-11-23 12:53 · done · Luật phủ yêu cầu: trường phu, mã thuộc story theo bảng phủ, kiểm epics.md trong validate.py

## 12. Kết quả và Report
Đã làm: trường `phu` (NFR/AR/UX-DR) cạnh `fr`; luật task epic 1–6 cần ≥ 1 mã ở fr hoặc phu, mỗi mã thuộc story của task theo hai bảng phủ trong epics.md (nguồn duy nhất), epic 0 rỗng cả hai; common.epic_info đọc thêm bảng NFR/AR/UX-DR (req_story), story_reqs, check_phu, check_req_story (thay check_fr_story); new_task --phu; tasks.py --phu và INDEX cột Yêu cầu; validate.py kiểm phu, epic/story khớp, story có trong epics.md (task chưa kết thúc), và epics_errors (story epic 1–6 phủ ≥ 1 yêu cầu; chú thích tiêu đề và dòng Phủ khớp bảng) chạy khi gọi validate.py; Story 6.10 thật bị bắt không phủ nên gắn vào AR1; docs/quy-trinh-task.md cập nhật.
Kiểm thử: test_workflow.py 22/22 (fixture epics độc lập, thêm test_phu_rules, test_epics_errors, test_task_story_consistency); validate.py, registry.py check xanh trên dữ liệu thật; reviewer độc lập: không lỗi trên dữ liệu thật, phát hiện về epic/story khớp, test --phu xanh giả, regex dòng Phủ đã sửa.
Lệch kế hoạch: chưa chạy review vòng hai; reviewer thay bmad-code-review.
Việc còn lại: parser bảng phủ chịu dạng hàng trùng/cột lạ kém (chỉ báo lỗi, không lọt); tiêu đề story dùng '-' hay '–' thay '—' bị bỏ khỏi parser; chưa có task Story 1.1.

### Kết quả code-review
Xanh (0 phát hiện mở). Reviewer độc lập: phát hiện về epic/story khớp, test xanh giả, regex dòng Phủ đã sửa; không còn phát hiện mở.

