| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:Sheet (active, src/components/shared/Sheet.tsx) | sửa hành vi desktop trong Sheet và drawer | giống: cùng component; khác: chỉ sửa lỗi, không thêm tính năng hay đổi giao diện | cao | Tái sử dụng | sửa tại chỗ để mọi sheet (Todo, QuickAdd, các story sau) cùng được sửa | Sửa ở Sheet/drawer dùng chung (Recommended) |
| cmp:TodoSheet, cmp:QuickAddSheet (active) | kiểm lại sau khi sửa | giống: dùng Sheet; khác: không đổi mã của chúng trừ khi cần | trung bình | Tái sử dụng | không tạo biến thể riêng cho từng sheet | Sửa ở Sheet/drawer dùng chung (Recommended) |
