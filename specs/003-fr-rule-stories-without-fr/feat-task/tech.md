Vị trí: scripts/work/ (common.py, new_task.py, validate.py, tasks.py), task-template.md, test_workflow.py, docs/quy-trinh-task.md. Không đổi registry.
1. common.py: `epic_info()` thêm `req_story` (mã NFR/AR/UX-DR → story) đọc từ mục "## Bản đồ phủ NFR, AR và UX-DR" (mã ở đầu ô thứ nhất, story trong ô thứ hai); hàm `story_reqs(story)`; `check_req_story(meta)` thay `check_fr_story` (đọc fr + phu; epic 0 phải rỗng cả hai; mỗi mã phải thuộc story theo bảng tương ứng); `check_phu(items)` (mã tồn tại trong bảng).
2. Mẫu task: `phu: [{phu}]` sau `fr`; new_task.py: `--phu`; luật epic ≠ 0: fr + phu ≥ 1.
3. validate.py: kiểm `phu` (danh sách, mã hợp lệ, thuộc story) cho task chưa kết thúc; `epics_errors()` chỉ chạy khi gọi validate.py: story epic 1–6 không có trong bảng nào; chú thích FR ở tiêu đề lệch bảng FR; mã NFR/AR/UX-DR ở tiêu đề hoặc dòng "Phủ" lệch bảng.
4. tasks.py: `--phu`; rebuild_index: cột "Yêu cầu" = fr + phu.
5. Test (fixture epics trong Base có bảng NFR/AR/UX-DR): task story không FR nêu phu OK; thiếu cả hai bị từ chối; mã không thuộc story bị từ chối; epic 0 mang phu bị từ chối; epics_errors bắt story không phủ và chú thích lệch; `--phu` lọc đúng.
6. docs/quy-trinh-task.md: mô tả `phu` và luật.
