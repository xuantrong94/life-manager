# Feature Specification: Biểu đồ thu chi và đồng hồ ngân sách (Story 7.3)

**Created**: 2026-12-02

**Status**: Draft

## Clarifications

### Session 2026-12-02

- Q: Thư viện? → A: shadcn chart (recharts)
- Q: Chuỗi số? → A: Tổng chi cộng dồn theo ngày
- Q: Tuần vắt hai tháng? → A: Tính cả tuần; hạn mức chia theo tháng hiện tại
- Q: Nhãn đồng hồ? → A: Hai mức Trong hạn mức, Vượt ngân sách
- Q: Chưa đặt ngân sách? → A: Lời mời đặt; biểu đồ vẫn vẽ, không có đường hạn mức
- Q: Trống hẳn? → A: Ẩn cả hàng
- Q: Tab? → A: Mặc định Tuần này, không nhớ
- Q: Vị trí? → A: Ngay dưới bốn thẻ
- Q: Duyệt mockup? → A: Ưng, giữ nguyên

## User Scenarios & Testing

1. **Given** ngân sách 10.000.000đ và đã chi 10.800.000đ, **Then** đồng hồ 108%, "Vượt ngân sách", dòng "Vượt 800.000đ".
2. **Given** tháng 31 ngày, hạn mức 10.000.000đ, **Then** hạn mức tuần là 2.258.065đ.
3. **Given** chưa từng có giao dịch và chưa đặt ngân sách, **Then** không có hàng biểu đồ.
