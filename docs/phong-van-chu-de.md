---
title: Chủ đề phỏng vấn bắt buộc
status: draft
created: 2026-11-23
---

# Chủ đề phỏng vấn bắt buộc

Nguồn duy nhất cho độ sâu phỏng vấn tối thiểu (Spec Kit làm rõ). `new_task.py` đọc khối JSON bên dưới và từ chối tạo task khi `qa` thiếu số vòng hoặc thiếu chủ đề. Mô tả quy trình: [quy-trinh-task.md](quy-trinh-task.md).

## Cách ghi `qa`
Bảng bốn cột, mỗi câu hỏi một dòng, **trả lời bằng lời của người dùng**:

```text
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Có làm cả quên mật khẩu không? | Không |
```

- Cột **Chủ đề** phải trùng tên chủ đề bên dưới (không phân biệt hoa thường).
- Chủ đề không liên quan: ghi `Không áp dụng: <lý do>` ở ô trả lời (người dùng đã đồng ý).
- Số vòng là số giá trị khác nhau ở cột **Vòng**. Mỗi vòng là một lượt hỏi người dùng thật và nhận trả lời.
- Task có giao diện (`--ui yes`) cộng thêm chủ đề và số vòng của mục `ui`.

## Chủ đề theo loại
| Loại | Vòng tối thiểu | Chủ đề bắt buộc |
|---|---|---|
| feat | 2 | Phạm vi và loại trừ; Tái sử dụng registry; Dữ liệu và cách ly người dùng; Lỗi và ca biên; Kiểm thử; Phụ thuộc và rủi ro |
| bug | 2 | Tái hiện; Nguyên nhân; Phạm vi ảnh hưởng; Kiểm thử hồi quy |
| docs | 1 | Đối tượng đọc; Nguồn sự thật; Phạm vi và loại trừ |
| ui (cộng thêm) | 3 | Bố cục; Trạng thái lỗi, rỗng, tải; Truy cập; Chế độ sáng tối; Nội dung chữ; Tài nguyên và banner; Duyệt thiết kế |

```json
{
  "feat": {"rounds": 2, "topics": ["Phạm vi và loại trừ", "Tái sử dụng registry", "Dữ liệu và cách ly người dùng", "Lỗi và ca biên", "Kiểm thử", "Phụ thuộc và rủi ro"]},
  "bug": {"rounds": 2, "topics": ["Tái hiện", "Nguyên nhân", "Phạm vi ảnh hưởng", "Kiểm thử hồi quy"]},
  "docs": {"rounds": 1, "topics": ["Đối tượng đọc", "Nguồn sự thật", "Phạm vi và loại trừ"]},
  "ui": {"rounds": 3, "topics": ["Bố cục", "Trạng thái lỗi, rỗng, tải", "Truy cập", "Chế độ sáng tối", "Nội dung chữ", "Tài nguyên và banner", "Duyệt thiết kế"]}
}
```
