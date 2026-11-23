Vị trí: scripts/work/validate.py (công cụ quy trình). Tái sử dụng: validate_all, c.ROOT. Không đổi registry.
1. Hàm `ui_token_errors()` trong validate.py: đọc front matter DESIGN.md (đường dẫn glob `_bmad-output/planning-artifacts/ux-designs/*/DESIGN.md`) và toàn bộ design-system/life-manager/MASTER.md; lấy tập mã `#RRGGBB` (không phân biệt hoa thường); lỗi nếu mã có ở DESIGN mà thiếu ở MASTER ("MASTER.md thiếu #…") hoặc ngược lại. Thiếu một trong hai file: bỏ qua (không lỗi) để dự án khác/thư mục tạm không đỏ.
2. Gọi trong `validate_all` (chạy kèm registry check như hiện nay).
3. Test trong test_workflow.py: thư mục tạm có DESIGN.md và MASTER.md mẫu: khớp → xanh; sửa một mã → lỗi nêu mã; thiếu file → bỏ qua.
4. docs/quy-trinh-task.md: thêm một dòng nêu validate.py cũng kiểm token giao diện (một câu, link).
Task thuộc epic 0: fr: [].
