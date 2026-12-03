# Đối chiếu mockup Thực đơn với đặc tả userflow

Ngày: 03/12/2026. Đặc tả: `docs/dac-ta-ui-thuc-don.md`. Mockup gốc: 32 tệp `code.html`; bản đã xóa nhãn M1, M2… nằm ở các tệp `design/mockup-*.html` của `specs/072-meals-ui-redesign`, `specs/073-meals-ui-week-plan`, `specs/074-meals-ui-shopping-room`.

## Đã có

- 8 màn S1–S8, mỗi màn có bản desktop và mobile.
- Hộp thoại: M1 (nhập tay, từ link, lỗi link, trùng công thức), M2 (ghi đè), M3, M4 (2 bước, ghi đè, hoàn tác), M5–M12, M13 (chỉ tham gia phòng và xóa phòng).

## Còn thiếu: màn và bố cục

| Màn | Thiếu |
|---|---|
| S5 desktop | Chỉ hiện 4 ngày (T2–T5), chưa đủ 7 ngày; chưa có menu của từng món, nút thêm món |
| S5 mobile | Chế độ "Cả tuần" chỉ có 3 ngày dạng tóm tắt; thiếu chuyển tuần, Duyệt / Lập lại / Tùy chọn / Xóa tuần, menu của món (M5–M8 chưa có chỗ mở, trừ "+ Thêm món") |
| S8 | Trạng thái chưa có phòng (tạo / tham gia); góc nhìn thành viên có nút "Rời phòng" |
| S2 | Góc nhìn không phải người tạo, có nút "Sao chép công thức" trên mobile |

## Còn thiếu: trạng thái và hộp thoại

| Chỗ | Thiếu |
|---|---|
| Mọi màn | Đang tải (skeleton), nút đang xử lý |
| S1 | Thư viện rỗng (đã có: không có kết quả, mất mạng) |
| S3 | Đang hỏi AI, AI chưa bật, hết lượt, không có kết quả, lỗi |
| S4 | Hồ sơ trống, tóm tắt lỗi, xác nhận xóa hồ sơ |
| S5 | Nhãn "Công thức đã xóa", "Món lặp", dải chỉ đọc, tuần rỗng, toast hoàn tác khi xóa món |
| S6 | Menu Đổi tên / Xóa, danh sách rỗng, ghi chú nút tạo bị khóa, toast hoàn tác |
| S7 | Menu Sửa / Xóa của dòng, "Hủy nhận", dải cảnh báo đồng bộ, "Còn thiếu X" |
| M1 | Tóm tắt lỗi biểu mẫu |
| M4 | Đang tạo nháp, dải lỗi |
| M13 | Đổi mã phòng, xóa thành viên, chuyển chủ phòng, rời phòng, xóa hồ sơ sức khỏe, lỗi khi nhập mã |

## Điểm lệch với app hoặc quyết định đã chốt

| Mockup | App / quyết định |
|---|---|
| Bước làm có nút "Thêm ảnh" tải từ máy | Đã chốt ảnh chỉ lấy từ link (hồ sơ 071) |
| Không có nút đổi thứ tự bước | Đặc tả công thức mới cần tách bước |
| Thư viện và chi tiết không có ảnh đại diện | Hồ sơ 071 có lưu thumbnail |
| Loại món: Món canh, mặn, xào, chay, Ăn sáng, Món phụ/Salad | App: Cơm tinh bột, Món mặn, Canh, Rau, Món một tô, Ăn phụ |
| Mục tiêu AI: Nhanh gọn, Ít dầu mỡ, Giàu đạm, Tiết kiệm | App: Giảm cân, Tăng cơ, Ăn thanh đạm, Nấu nhanh |
| Tab link nhắc "video" | App không đọc video |
| Mỗi thẻ gợi ý ở S3 có nút đặc màu nhấn | Quy ước: một nút chính mỗi màn, trong thẻ dùng liên kết chữ |
| Số lượt "Còn 4/5" | Số mẫu; app: nhập link 20/ngày, AI gợi ý 10/ngày |

## Không đưa vào app

Chú thích dành cho người xem mockup ("Chế độ: Thêm / Sửa / Sao chép", "Nếu AI lỗi hoặc hết lượt:", tab trưng bày của các hộp thoại) và khung điều hướng rút gọn ở các trang hộp thoại; app giữ `AppShell` hiện có.
