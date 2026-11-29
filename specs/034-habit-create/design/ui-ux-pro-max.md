# ui-ux-pro-max — truy vấn và kết quả áp dụng (Story 4.1)

| Truy vấn (`--domain ux`) | Kết quả | Áp dụng trong mockup |
|---|---|---|
| `habit tracker form create habit target frequency` | Touch Target Size, Submit Feedback, Form Labels (High) | Vùng chạm 44px; nút Lưu có trạng thái đang lưu và toast sau khi lưu; mọi ô có nhãn hiện sẵn |
| `radio group icon color picker accessibility` | Color Only, Color Contrast, Error Messages (High) | Màu đang chọn có dấu ✓ và viền, không chỉ khác màu; chữ dùng ink trên nền pastel; lỗi được thông báo qua role=alert |
| `form numeric input validation error` | Focusable Error Summary, Input Labels (High), Input Types | Khối tóm tắt lỗi đầu form nhận focus, giữ lỗi dưới từng ô; ô số dùng bàn phím số |

## Thư viện biểu tượng
Mockup dùng SVG xuất từ `lucide-react` đã cài trong dự án (giấy phép ISC), một kiểu nét viền duy nhất, cỡ 22, nét 1.75; không còn icon vẽ tay. Theo `MASTER.md` ("one family", cấm trộn bộ icon) và `ARCHITECTURE-SPINE.md`. Tên icon: BookOpen, Droplet, Dumbbell, Moon, GraduationCap, Pencil, Heart, Sprout, Plus, Check, CircleAlert.
