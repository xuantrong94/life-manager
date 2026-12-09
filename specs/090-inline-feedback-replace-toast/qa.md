| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Phạm vi đợt SVG animation đầu tiên: làm cả 12 vị trí trong một task, hay chia nhỏ? | Cả 12 vị trí |
| 1 | Phụ thuộc và rủi ro | SVG animation nên dựng bằng cách nào? | CSS trước, framer khi cần (Recommended) |
| 1 | Duyệt thiết kế | Hình vẽ SVG lấy từ đâu khi chưa đổi hệ icon? | Vẽ hình mới luôn |
| 1 | Phụ thuộc và rủi ro | Cập nhật DESIGN.md thế nào để không lệch luật? | Thêm mục trong cùng task (Recommended) |
| 2 | Tái sử dụng registry | Thay Loader2/LoaderCircle (20 chỗ animate-spin) bằng Spinner mới ở đâu? | Toàn bộ 20 chỗ (Recommended) |
| 2 | Bố cục | Vòng tiến độ ghi nhận Thói quen đặt ở đâu? | Thay nút check ở hàng Hôm nay (Recommended) |
| 2 | Lỗi và ca biên | Khi thao tác lỗi hoặc bị hoàn lại (mất mạng, Server Action lỗi, bấm Hoàn tác), animation xử lý thế nào? | Chạy ngược về trạng thái cũ (Recommended) |
| 2 | Kiểm thử | Kiểm thử cho task này gồm gì? | Vitest component (Recommended) |
| 3 | Duyệt thiết kế | Phong cách nét cho bộ hình mới (12 icon động)? | Nét mảnh 1.75, đầu bo tròn (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Trạng thái chờ/lỗi/rỗng và bố cục: xác nhận các luật sau? | Không animation ở error/skeleton/rỗng, Kích thước icon cố định, không xê dịch bố cục, Sparkles chỉ chạy khi AI đang xử lý |
| 3 | Truy cập | Truy cập và sáng/tối: xác nhận? | SVG aria-hidden, nhãn nằm trên nút, Màu qua currentColor/token, Reduced-motion: hiện ngay trạng thái cuối |
| 3 | Chế độ sáng tối | Màu của icon ở chế độ tối và forced-colors lấy từ đâu? | Màu qua currentColor/token |
| 3 | Dữ liệu và cách ly người dùng | Task không đổi DB/Server Action, không thêm thư viện; đồng ý ghi 'Dữ liệu và cách ly người dùng: Không áp dụng'? | Không áp dụng: chỉ đổi giao diện, không đổi DB hay Server Action (người dùng chọn "Đồng ý (Recommended)") |
| 4 | Phạm vi và loại trừ | Task thay thế bao gồm những phần nào của thư viện? | Chia 2 task (Recommended) |
| 4 | Bố cục | Khi thao tác đóng Sheet/chuyển trang ngay sau khi lưu (không còn chỗ hiện tại chỗ), phản hồi hiện ở đâu? | InlineFeedback ở trang đích (Recommended) |
| 4 | Lỗi và ca biên | Lỗi (notifyError, 105 chỗ) xử lý thế nào? | Tại chỗ: nút Thử lại + dòng role=alert (Recommended) |
| 4 | Tái sử dụng registry | Thay theo cách nào để ít rủi ro? | Giữ API notify*, đổi nơi hiển thị (Recommended) |
| 5 | Bố cục | Khe phản hồi (InlineFeedback) của mỗi trang đặt ở đâu? | Ngay dưới tiêu đề trang, giữ chỗ (Recommended) |
| 5 | Lỗi và ca biên | Ca biên: đang đếm ngược Hoàn tác mà người dùng chuyển trang thì sao? | Phản hồi đi theo sang trang mới (Recommended) |
| 5 | Tái sử dụng registry | Registry: dùng lại và gỡ những gì? | notify.ts giữ tên hàm, đổi ruột (Recommended), Gỡ sonner + <Toaster> sau task B, BudgetGauge dùng GaugeArc, gỡ lm-gauge-draw, Checkbox shadcn dùng CheckDraw cho mọi nơi |
| 5 | Kiểm thử | Kiểm thử cho hai task? | Vitest component + hook (Recommended) |
| 6 | Duyệt thiết kế | Đã xem mockup (trang To-do và thư viện 12 icon + phản hồi). Duyệt thiết kế? | Duyệt cả hai mockup |
| 6 | Nội dung chữ | Chuỗi cho phản hồi lấy từ đâu? | Dùng lại *.toasts.* trong vi.ts (Recommended) |
| 6 | Tài nguyên và banner | Task có cần ảnh, banner hay tài nguyên ngoài không? | Không áp dụng: toàn bộ là SVG nội tuyến trong component, OfflineBanner giữ nguyên (người dùng chọn "Không áp dụng (Recommended)") |
| 6 | Phụ thuộc và rủi ro | Phụ thuộc và rủi ro: xác nhận các điểm sau? | DESIGN.md + MASTER.md cập nhật trong mỗi task |
