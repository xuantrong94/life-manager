| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi ảnh hưởng | Task lỗi modal gồm phạm vi nào? (bản nháp trộn sửa lỗi với thiết kế lại modal) | Chỉ sửa lỗi hành vi (Recommended): khung desktop ôm nội dung và đóng đồng bộ; giữ giao diện hiện tại; thiết kế lại modal làm task giao diện riêng sau. |
| 1 | Tái hiện | Lỗi 2 (đóng hai nhịp) và lỗi 1 (kéo xuống đáy) xảy ra ở đâu? | Desktop ≥ 768px, mọi trình duyệt (Recommended). |
| 1 | Nguyên nhân | Nguyên nhân trong bản nháp là giả thuyết chưa xác minh; xử lý thế nào? | Xác minh rồi mới sửa (Recommended). |
| 1 | Phạm vi ảnh hưởng | Component nào dùng Sheet/drawer; sửa ở đâu? (TodoSheet, QuickAddSheet, trang /dev/components) | Sửa ở Sheet/drawer dùng chung (Recommended). |
| 2 | Kiểm thử hồi quy | Đo bố cục thật bằng cách nào? | Không tải, chỉ test đơn vị + ảnh chụp tay. |
| 2 | Tái hiện | Bằng chứng lỗi lưu ở đâu? | specs/<thư mục>/evidence/ + ghi vào task (Recommended). |
| 2 | Phạm vi ảnh hưởng | Hiệu ứng khi đóng modal desktop mong muốn? | Fade ngắn đồng bộ ≤150ms (Recommended). |
| 2 | Kiểm thử hồi quy | Test hồi quy phải phủ kịch bản nào? | Chiều cao ôm nội dung ở 768/1024/1280; đóng đồng bộ bốn cách; mobile < 768px vẫn là bottom sheet; nhập dở vẫn hỏi "Bỏ thay đổi?". |
