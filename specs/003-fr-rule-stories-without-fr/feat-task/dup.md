| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| (công cụ) common.epic_info (bảng FR→story) | đọc thêm bảng NFR/AR/UX-DR→story | giống: đọc bảng phủ trong epics.md; khác: thêm loại mã | cao | Mở rộng | thêm `req_story` vào epic_info, không viết parser riêng | Bảng phủ là nguồn, các nơi kia kiểm khớp (Recommended) |
| (công cụ) common.check_fr_story, new_task điều kiện fr | check_req_story tổng quát cho fr + phu | giống: cùng kiểm mã thuộc story; khác: nhiều loại mã, cần ≥ 1 mã | cao | Mở rộng | tổng quát hóa hàm sẵn có | Cần ít nhất một mã, mỗi mã thuộc story của task (Recommended) |
| (công cụ) validate.py, tasks.py find, rebuild_index, task-template | kiểm epics, lọc --phu, cột yêu cầu, trường phu | giống: cùng chức năng với fr; khác: thêm trường phu | cao | Mở rộng | thêm cạnh trường fr đã có | Giữ fr, thêm trường phu (Recommended) |
| (không có) | epics_errors (kiểm story có phủ, kiểm chú thích khớp bảng) | không có hàm tương đương | cao | Tạo mới | một hàm trong validate.py, chỉ chạy khi gọi validate.py | Bảng phủ là nguồn, các nơi kia kiểm khớp (Recommended) |
