**Đã làm:** thêm AD-10 (shadcn, class gốc); quy tắc trạng thái active và chữ tab/chip/nút trong DESIGN.md (kèm token on-accent); tiêu chí Skeleton trong EXPERIENCE.md; đồng bộ MASTER.md, hiến chương 1.3.0, AGENTS.md, locations.md; bmad-build và bmad-code-review nạp rule, thêm lớp ui-conventions; Story 0.6.

**Kiểm thử:** tìm câu mâu thuẫn và "AD-1…9" trong tài liệu và skill; đọc được TOML của bmad-code-review; script resolve cấu hình thấy phần ghi đè; registry.py check chạy khi code dở của feat-0034 được cất bằng git stash.

**Lệch kế hoạch:** thêm vạch chỉ báo cho TabBar và SideNav, ngoại lệ nowrap cho TabBar/thanh bên thu gọn, phạm vi shadcn, class gốc lồng nhau, chi tiết skeleton, focus và forced-colors (người dùng chốt khi thực hiện); sửa thêm docs/ngu-canh-ui-ux-pro-max.md và bmad-task/SKILL.md. Không chạy lại 5 lớp rà soát sau khi vá; lớp ui-conventions bản đã sửa chưa chạy thử. speckit-analyze được đối chiếu gọn, ghi trong analysis.md.

**Việc còn lại:** sửa mã cho khớp rule (task của Story 0.6); bmad-build chưa chắc truyền rule cho lớp rà soát và agent thực hiện; chưa có kiểm tự động cho _bmad/custom/*.toml. Chi tiết: specs/031-ui-convention-rules/review.md.
