Phân tích và gợi ý:
1. Hai task cùng Story 0.4; Story 0.4 chưa có trong epics.md nên task docs (tạo trước) dùng --allow-unknown-story một lần rồi tự thêm story.
2. Chuyển thư mục .claude/skills/<tên> sang .claude/skills-disabled/<tên> không bị hook chặn (.claude/ nằm trong vùng cho phép) và đảo ngược được; không dùng xóa vì chưa có git.
3. Kiểm tra hex so tập mã trong front matter của DESIGN.md với toàn MASTER.md (hiện cùng 32 mã); không so tên token vì MASTER dùng bảng khác DESIGN. Mở rộng validate.py, không tạo script mới.
4. Rủi ro: bộ cài ui-ux-pro-max-cli init có thể cài lại sáu skill khi chạy lại; ghi vào hướng dẫn bật/tắt.
5. Task epic 0 giữ fr: [] theo luật đã chốt.
