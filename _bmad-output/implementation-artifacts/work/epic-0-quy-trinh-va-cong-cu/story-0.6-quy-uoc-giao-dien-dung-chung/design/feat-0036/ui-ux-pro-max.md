# ui-ux-pro-max — truy vấn và kết quả áp dụng

| Truy vấn (`--domain ux`) | Kết quả | Áp dụng |
|---|---|---|
| `selected state color not only` | Color Only (High), Color Contrast (High) | Tab/chip active đổi cả nền (khác biệt độ sáng) và khai `aria-*`; TabBar, SideNav có vạch chỉ báo ngoài sắc màu; chữ active dùng `on-accent` |
| `focus ring offset visible` | Focus States (High), Focus Not Obscured (High) | Ring `accent` có offset màu nền; hàng cuộn chừa chỗ cho vòng; bỏ `outline-none` thuần ở forced-colors |
| `chip label wraps nowrap overflow` | Compact Label Overflow (High), Overflow Hidden | Nhãn một dòng, không "…"; thiếu chỗ thì cả chip xuống hàng hoặc hàng cuộn ngang, không dùng overflow-hidden để cắt |
