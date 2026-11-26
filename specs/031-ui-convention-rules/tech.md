Chỉ sửa tài liệu và cấu hình agent; không tạo, đổi mục registry.

- `_bmad-output/planning-artifacts/architecture/architecture-life-manager-2026-11-22/ARCHITECTURE-SPINE.md`: thêm AD-10 (shadcn và ngoại lệ; class gốc trùng tên component).
- `_bmad-output/planning-artifacts/ux-designs/ux-life-manager-2026-11-22/DESIGN.md`: trạng thái active (tab, chip, TabBar, SideNav, chấm màu), nowrap, token on-accent chế độ sáng.
- `…/ux-life-manager-2026-11-22/EXPERIENCE.md`: tiêu chí skeleton ở trạng thái "Đang tải".
- `design-system/life-manager/MASTER.md`: đồng bộ, gỡ câu trái, thêm checklist trước bàn giao.
- `.specify/memory/constitution.md` (1.3.0), `AGENTS.md`, `docs/project-state/locations.md`: dẫn tới nguồn chính.
- `_bmad/custom/bmad-build.toml`, `_bmad/custom/bmad-code-review.toml`: nạp nguồn rule.
- `_bmad-output/planning-artifacts/epics.md`: Story 0.6 (đã thêm khi làm rõ, theo trả lời của người dùng).

Nội dung rule:
1. shadcn: bắt buộc; thứ tự tra components/ui, components/shared, shadcn CLI; component shared dựng trên component nền shadcn nếu có. Ngoại lệ: input ẩn, bên trong components/ui, shadcn không đáp ứng (ghi lý do trong task). Tab điều hướng bằng URL dùng Link với kiểu shadcn.
2. Class gốc: phần tử cấp cao nhất có tên component (PascalCase) đứng đầu className; gốc là component khác thì truyền qua className; miễn fragment, component không render DOM, components/ui. Không dùng class này để viết CSS. Áp dụng cho component mới và khi sửa.
3. Active: tab/chip dạng viên thuốc dùng nền, viền accent và chữ on-accent; không ✓; không đổi font-weight, độ dày viền, padding, icon; giữ aria-pressed/selected/current. Chấm màu có vòng viền on-accent không chiếm chỗ. TabBar đổi màu chữ và icon sang accent; SideNav giữ nền nhạt; cả hai không đổi font-weight.
4. nowrap: chữ tab, chip, nút không xuống dòng; thiếu chỗ thì hàng cuộn ngang hoặc cả phần tử xuống hàng; không "…", không cuộn ngang cả trang; kiểm 375px và chữ 200%.
5. Skeleton: khớp bố cục, kích thước, khoảng cách, breakpoint của giao diện đã tải xong; phần tĩnh không chờ dữ liệu hiển thị thật; mỗi tab/view khác bố cục có skeleton riêng; đổi giao diện thì cập nhật skeleton cùng task; so ảnh đang tải và đã tải ở 390/768/1280.
