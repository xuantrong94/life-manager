# Prompt tạo icon nhóm thực phẩm (Danh sách đi chợ)

Dùng cho công cụ tạo icon/vector bạn chọn (Recraft, Illustrator, Figma AI, v.v.). Cần **6 icon cùng một bộ**.

## Quy cách chung (dán kèm mọi prompt)
```text
Simple line icon, single color, outline style, rounded line caps and joins, uniform 2px stroke on a 24x24 grid, no fill, no gradient, no shadow, no text, no background, flat vector, minimalist, consistent with the Lucide icon set, centered with 2px padding, clean geometry, suitable for a mobile grocery shopping app.
```

## Nội dung từng icon
| Tệp (đặt ở `public/icons/shopping/`) | Nhóm | Prompt thêm vào phần quy cách chung |
|---|---|---|
| `vegetable.svg` | Rau củ | A leafy bunch of green vegetables with a carrot, simple outline |
| `meat.svg` | Thịt | A pork or beef cut (steak with a bone), simple outline |
| `seafood.svg` | Cá và hải sản | A whole fish with a small shrimp beside it, simple outline |
| `egg_dairy.svg` | Trứng và sữa | An egg next to a milk carton, simple outline |
| `staple.svg` | Gạo, bột, đậu | A rice bowl or a sack of rice with a few grains, simple outline |
| `other.svg` | Khác | A shopping basket, simple outline |

## Yêu cầu tệp bàn giao
- SVG, `viewBox="0 0 24 24"`, nét dùng `stroke="currentColor"` và `fill="none"` để đổi màu theo sáng tối bằng token.
- Không có màu cố định, không văn bản, không nền; tên tệp đúng bảng trên.
- Nếu công cụ chỉ xuất PNG: xuất 96×96 nền trong suốt rồi chuyển SVG; cần nét một màu đen để tôi đổi sang `currentColor`.

## Khi có icon
Đã nhận ngày 2026-12-02: 6 tệp SVG lưu ở `design/icons/`. Task chép vào `public/icons/shopping/`.
