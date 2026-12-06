| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:CalendarTypeChips | Bộ lọc loại Mục lịch dạng checkbox | Giống: bật/tắt loại, đẩy ?types=; khác: checkbox + tiêu đề nhóm thay chip | Cần | Mở rộng | Giữ tên và logic, chỉ đổi phần hiển thị | thiết kế lại dạng checkbox, không phải button như hiện tại |
| cmp:Chip, cmp:ChipRow | Không dùng cho bộ lọc này nữa | Giống: thành phần chọn nhiều; khác: dùng chung 16 nơi | Không | Tái sử dụng | Giữ nguyên cho các nơi khác, không sửa | Chỉ chip loại trên /calendar (Recommended) |
| cmp:TodoCheckbox | Hộp kiểm bật/tắt loại | Giống: dựng trên shadcn Checkbox; khác: tick Việc có online guard và vùng chạm riêng | Không | Tạo mới | Dùng thẳng shadcn Checkbox như người dùng yêu cầu | bỏ chấm bên cạnh checkbox, sử dụng checkbox từ shadcn |
