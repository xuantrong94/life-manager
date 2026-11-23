| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| feat:account … feat:global (9 nhóm) | feat:FR-1 … feat:FR-42 (42 FR) | giống: cùng danh sách tính năng; khác: cấp nhóm so với cấp FR | cao | Mở rộng | chuyển features.md thành 42 dòng FR, nhóm thành cột; 9 dòng nhóm bị thay | Mở rộng: đổi thành 42 dòng FR (Recommended) |
| (công cụ) common.find_task | tasks.py find/show | giống: tìm task theo id; khác: lọc theo story/FR/trạng thái/từ khóa | cao | Tái sử dụng | tasks.py gọi find_task, không viết lại | Tái sử dụng + mở rộng, chỉ thêm parser mới (Recommended) |
| (công cụ) registry.tokens, tmatch | tìm từ khóa trong task | giống: chuẩn hóa dấu và khớp từ; khác: dữ liệu là task | cao | Tái sử dụng | import từ registry.py, không viết lại | Tái sử dụng + mở rộng, chỉ thêm parser mới (Recommended) |
| (công cụ) common.rebuild_index | INDEX nhóm theo epic/story | giống: sinh INDEX.md; khác: bố cục nhóm theo story | cao | Mở rộng | nâng cấp hàm sẵn có | Tái sử dụng + mở rộng, chỉ thêm parser mới (Recommended) |
| (công cụ) common.story_exists | đọc epic, story, FR→story từ epics.md | giống: đọc epics.md; khác: cần bản đồ đầy đủ | cao | Mở rộng | thêm hàm đọc bảng phủ FR cạnh story_exists | Tái sử dụng + mở rộng, chỉ thêm parser mới (Recommended) |
| (không có) | parser FR từ PRD, check_fr, sync features, tasks.py | không có hàm tương đương | cao | Tạo mới | không có sẵn; đặt parser trong common.py, tasks.py trong scripts/work/ | Tái sử dụng + mở rộng, chỉ thêm parser mới (Recommended) |
