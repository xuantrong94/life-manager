**Đã làm:** thêm `src/lib/active-style.ts`; tab, chip và nút chọn viên thuốc dùng nền accent đặc, bỏ ✓, không đổi weight; vòng on-accent cho chấm màu; vạch chỉ báo TabBar và SideNav; ring offset và forced-colors; nút có chữ một dòng; nút "Hôm nay" cùng độ đậm; class gốc cho component được sửa. Sửa thêm tràn ngang ở chữ 200% (thanh chuyển ngày To-do, thanh tháng Thu chi, trạng thái rỗng, nút Ngân sách; nhãn "Sao chép từ tháng trước" rút thành "Chép tháng trước"). Sửa hai chỗ skeleton lệch (hàng chip Lịch, tiêu đề Thu chi).

**Kiểm thử:** vitest 130/130; test:db 64/64; tsc, eslint, next build, registry check, validate đạt. Trình duyệt ở 375px: 11 trang không cuộn ngang ở chữ 100% và 200%; các sheet không tràn; đổi lựa chọn không đổi cỡ chip; focus bàn phím trên tab Thu chi và thanh tab dưới. forced-colors giả lập bằng Cốc Cốc (nhân Chromium) chạy ẩn, hồ sơ tạm. Ảnh chụp thật 390/768/1280 sáng, tối trong screens/ (ảnh chính chụp lại sau lượt sửa review); skeleton so ảnh sáng ở 390/768/1280 trong screens/skeleton/.

**Lệch kế hoạch và ngoại lệ:**
- Chip chứa tên người dùng đặt (danh mục, ví) được xuống dòng khi rộng hơn cả hàng; người dùng chọn "Cho xuống dòng khi quá rộng (Recommended)".
- Mockup: người dùng trả lời "bỏ qua phần làm mockup". Mockup KHÔNG được ghi là đã duyệt riêng; câu mẫu ở mục 6b nói "đã được người dùng duyệt" là chữ của template.
- Phê duyệt: mục 7 trích nhầm tin chuyển tiếp lúc 08:30. Bản ghi người dùng tự gõ là lúc 2026-11-26 08:29, phiên 3731d12f-…, nguyên văn "commit riêng hai task docs-0035 và feat-0034 / duyệt 065557df".
- Định dạng lại bằng Prettier làm diff lớn hơn phần thay đổi thực.

**Việc còn lại:**
- Hook `approve_hook.py` ghi cả tin nhắn từ agent và thông báo hệ thống có chứa mã thành phê duyệt (đã thấy bản ghi 07:51 và 08:12 trước khi người dùng gõ): cần task bug.
- Chữ 200%: nút "Chép tháng trước" ở trạng thái rỗng còn lấn viền khung (đo bằng nút chèn thử), không cuộn ngang trang; một chip ngày lẻ xuống hàng có thể giãn hết hàng. Nút Ngân sách khi đã có dữ liệu tháng trước chưa kiểm bằng dữ liệu thật.
- Skeleton phần thân ở Cài đặt, To-do và theo từng tab Thu chi vốn khác bố cục trang đã tải (có từ trước).
- Chưa có test render cho vạch chỉ báo TabBar/SideNav.
