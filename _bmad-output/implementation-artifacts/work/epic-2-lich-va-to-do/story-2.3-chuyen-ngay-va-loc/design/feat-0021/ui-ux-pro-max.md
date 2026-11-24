# Bằng chứng chạy ui-ux-pro-max (task tối ưu header /todo)

Công cụ: `uv run .claude/skills/ui-ux-pro-max/scripts/search.py "<truy vấn>" --domain ux -n 2` (ngày 2026-11-24). Nguồn: `ux-guidelines.csv`.

| Truy vấn | Kết quả chính | Áp dụng |
|---|---|---|
| layout shift stable header skeleton loading | Font Loading: "Reserve space" — giữ chỗ để không nhảy bố cục | Badge "Hôm nay" và cụm ‹ Hôm nay › luôn chiếm chỗ ở mọi ngày/bộ lọc (ẩn bằng `invisible`/mờ, không gỡ khỏi cây); header đứng yên khi tải, chỉ danh sách dùng Skeleton |
| segmented control date navigation touch target | Touch Target Size: iOS 44pt, web theo WCAG Target Size | Mọi nút ngày (‹, Hôm nay, ›), chip lọc và nút Thêm việc cao ≥ 44px; thanh pill desktop mỗi đoạn cao 44px |
| empty state dashed container call to action | Empty States: nêu thông điệp hữu ích và hành động | Khung nét đứt, icon trong khối nền dịu, tiêu đề, mô tả, nút "+ Thêm việc" |
| filter chips active state selected | Active State: làm nổi mục đang chọn bằng màu | Chip đang chọn nền `accent`, chữ `on-accent`, đậm |
| filter chips active state selected (kết quả 2) | Chip Collection Reflow: không ép mọi chip vào một hàng bị cắt; dùng wrap hoặc +n | Hàng chip xuống dòng khi chữ phóng 200% (mọi trạng thái cùng cách nên không gây nhảy giữa hôm nay/ngày khác). **Lệch nhẹ với UX-DR5 "cuộn ngang"**: ở độ rộng thường vẫn một hàng; chỉ wrap khi không đủ chỗ |
| eyebrow heading hierarchy typography | Heading Hierarchy: dùng thứ tự h1–h6, không lạm dụng heading để tạo kiểu | Eyebrow là chữ thường (`p`/`span`) in hoa bằng CSS, không phải heading; ngày là `h1`; khung trống `h2` |
| disabled state control opacity aria-disabled | Disabled States: giảm độ mờ, rõ là không bấm được | Ở chế độ lọc, cụm ngày giữ chỗ nhưng mờ 40%, `aria-disabled`, không nhận tiêu điểm/bấm |

Không áp dụng: gợi ý màu/phong cách của công cụ (token dự án thắng, theo DESIGN.md); mockup dùng token trong `src/app/globals.css`.
