# Feature Specification: Đưa thư viện SVG animation vào app (12 icon động + Spinner)

**Feature Branch**: `089-svg-micro-animations` · **Created**: 2026-12-06 · **Status**: Draft (thiết kế đã duyệt, chờ mã phê duyệt)

## Clarifications
### Session 2026-12-06
- Q: Phạm vi? → A: Chia 2 task; task này đưa thư viện vào `src` và áp dụng 12 icon động + Spinner; thay toast là task sau (090)
- Q: Kỹ thuật? → A: CSS trước, framer-motion chỉ khi cần
- Q: Hình vẽ? → A: Vẽ hình mới (nét 1.75, đầu bo tròn), mockup đã duyệt
- Q: Spinner? → A: Thay toàn bộ ~20 chỗ `Loader2`/`LoaderCircle` + `animate-spin`
- Q: Checkbox? → A: Checkbox shadcn dùng nét ✓ tự vẽ cho mọi nơi
- Q: Ca biên? → A: Lỗi/Hoàn tác thì chạy ngược về trạng thái cũ; bấm liên tiếp lấy trạng thái cuối

## Requirements
- **FR-001**: Có bộ component SVG động dùng chung trong `src/components/shared/motion-icons/` (nguồn: `design-system/life-manager/svg-animation/`).
- **FR-002**: 12 vị trí dùng icon động: checkbox, vòng Thói quen, hóa đơn đã trả, đồng hồ ngân sách, nút +, Sáng/Tối, trạng thái lưu Ghi chú, làm mới, chevron, ghim/ẩn hiện, AI đang xử lý; cộng Spinner chung.
- **FR-003**: 150/200/250ms ease-out, tôn trọng `prefers-reduced-motion`, không xê dịch bố cục, không hiệu ứng thưởng; không áp dụng cho error/skeleton/rỗng.
- **FR-004**: DESIGN.md và MASTER.md ghi mục "SVG animation vi mô" và ngoại lệ bộ nét riêng đứng cạnh lucide.
