# Plan: Thực đơn: Công thức, Gợi ý món, Hồ sơ sức khỏe theo kiểu mới

## Tóm tắt

Làm mới giao diện Thư viện, Chi tiết, biểu mẫu Công thức, Gợi ý món và Hồ sơ sức khỏe theo mockup, giữ nguyên hành vi.

## Kỹ thuật

- Component sửa: `RecipeLibrary`, `RecipeDetail`, `CalorieCard`, `IngredientCalorie`, `RecipeSheet`, `RecipeImportPanel`, `DishSuggest`, `HealthProfileForm` trong `src/features/meals/components/`; trang `/meals`, `/meals/recipes/[id]`, `/meals/suggest`, `/meals/health` trong `src/app/(site)/meals/`.
- Dùng `src/components/ui/*` (shadcn) và `src/components/shared/*` sẵn có. Không đổi hành vi thành phần dùng chung đang phục vụ trang khác.
- Đọc hướng dẫn trong `node_modules/next/dist/docs/` trước khi thêm khung chờ (Suspense hoặc `loading.tsx`).
- Không migration, không đổi Server Action, truy vấn hay logic thuần.
- Component nhỏ mới (nếu cần) đặt trong thư mục trên và đăng ký registry.
- Chỉ đổi giao diện: giữ nguyên hành vi, dữ liệu, truy vấn, Server Action, quyền theo người tạo và theo Phòng (AD-1). Không migration.
- Vùng nội dung theo mockup trong `design/`; giữ `AppShell` (thanh bên, thanh trên, tab điện thoại) hiện có. Chỗ mockup thiếu dựng theo `docs/dac-ta-ui-thuc-don.md` cùng phong cách.
- Mỗi màn có khung xương khi tải; nút gửi bị khóa kèm chỉ báo khi đang xử lý; có trạng thái rỗng và lỗi theo đặc tả; mất mạng dùng dải báo chung và chặn ghi; Hoàn tác như hiện tại.
- Chỉ dùng token màu dự án, sáng và tối đạt tương phản 4,5:1; vùng chạm ≥ 44px; dùng được bằng bàn phím; nút chỉ có icon có nhãn; tôn trọng giảm chuyển động.
- Một nút chính mỗi màn; hành động trong thẻ là liên kết chữ gọn.
- Chuỗi giao diện ở `src/lib/i18n/vi.ts`, giữ chuỗi hiện có; không đưa dữ liệu mẫu, nhãn M1/M2 hay chú thích dành cho người xem mockup vào app.
- Không tải ảnh, font, CSS từ nguồn ngoài của mockup; không thêm banner hay ảnh minh họa; không chép mã mockup (CDN Tailwind, script nội tuyến).
- Hành vi có trong đặc tả mà app chưa có: không làm ở task này, liệt kê trong report để lập task riêng.

## Thứ tự

- Làm đầu tiên.
- Làm từng màn, kiểm 390px trước rồi 768px và 1280px.
