# Feature Specification: Phân tích bằng AI khi luật không chắc (Story 8.2)

**Feature Branch**: `093-smart-input-ai-parse`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "tạo một input có tính năng voice to text, xử lý các thao tác nhanh"

## Clarifications

### Session 2026-12-08

- Q: Giới hạn lượt? → A: 50 lượt/24h, bảng mới
- Q: Gửi gì? → A: Cả câu, một lượt
- Q: Thông báo gửi AI? → A: Không cần
- Q: Kiểm thử? → A: Chỉ client giả
- Q: Lỗi AI? → A: Trả kết quả luật kèm lý do
- Q: Tái sử dụng? → A: Lớp riêng theo mẫu Thực đơn
- Q: AI trả giá trị lạ? → A: Bỏ trường đó

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Nói tự nhiên vẫn được hiểu (Priority: P1)

**Independent Test**: Vitest với client AI giả cho nhánh thành công và mọi nhánh lỗi; test:db cho giới hạn lượt và cách ly.

## Requirements *(mandatory)*

- **FR-001**: AI MUST chỉ được gọi khi có ít nhất một bản nháp `confident: false`.
- **FR-002**: Action MUST NOT ghi dữ liệu nghiệp vụ; chỉ ghi lượt gọi AI.
