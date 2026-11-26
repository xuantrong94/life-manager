Nguyên văn người dùng: "tôi đã thêm một vài lưu ý ở temp/comments.md
hãy tư vấn sắp xếp vào các rule hoặc quy định dự án"; "Nền accent đặc"; "Bắt đầu làm rõ".

Nội dung temp/comments.md:

````markdown
# Các vấn đề cần fix & cải thiện

## Ưu tiên sử dụng shadcn components

- phát hiện các component không sử dụng component của shadcn mà tự khai báo riêng
- yêu cầu sử dụng component của shadcn để đồng bộ toàn dự án

## Quy ước đặt tên component với tailwindcss

class của element cấp cao nhất của mỗi component mới cần được bắt đầu bằng chính tên của component đó  
ví dụ:
return (<div className="NewComponent flex ..."><></></div>)

## Tab/Chip & Active

Active tab/chip hiện tại có vấn đề layout shift do có sự thay đổi kích thước, quy định:
- Không thêm icon check ✓ ở active tab/chip
- Không thay đổi font-weight của content
- Sử dụng đổi màu border / background / color để thể hiện tình trạng active
- Yêu cầu đồng bộ toàn dự án

## Tab / Chip / Button text

Yêu cầu white-space: nowrap, không cho phép text xuống hàng

## Skeleton

Dựa trên giao diện ở trạng thái hoàn thành để thiết kế, tránh layout shift
````
