# Bug Specification: Lời gọi AI lỗi mà log server không cho biết nguyên nhân

**Feature Branch**: `101-ai-error-logging`

**Created**: 2026-12-08

**Status**: Draft

**Input**: User description: "sửa tại code để nhận rõ log"

## Clarifications

### Session 2026-12-08

- Q: Còn hiện thông báo cũ sau khi migrate? → A: Đúng, y như cũ
- Q: Mức log? → A: phân biệt dev mode và prod mode
- Q: Phạm vi? → A: Cả món ăn
- Q: Đổi thông báo trên màn hình? → A: Chỉ sửa log
- Q: Chi tiết ở dev? → A: Lỗi + câu AI trả
- Q: Xong khi nào? → A: Log chỉ ra lỗi
- Q: Kiểm thử? → A: Unit + DB test
