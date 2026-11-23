---
id: {id}
type: {type}
epic: "{epic}"
story: "{story}"
title: "{title}"
description: "{description}"
status: ready
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: {ui}
approval: {approval}
blocked_by: [{blocked_by}]
blocked_reason: ""
related: [{related}]
fr: [{fr}]
phu: [{phu}]
created: {created}
closed:
closed_by:
speckit_dir: {speckit_dir}
---

# {id} — {title}

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
{description}

## 2. Yêu cầu thô
{raw}

## 3. Làm rõ (phỏng vấn của Spec Kit)
{qa}

## 4. Phân tích và gợi ý
{analysis}

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

{dup}

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

{tech}

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

{design}

## 7. Xác nhận của người dùng
{confirmation}

## 8. Phạm vi và tiêu chí chấp nhận
{criteria}

## 9. Checklist
{checklist}

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

{registry_changes}

## 11. Nhật ký task
- {created} · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.

## 12. Kết quả và Report
_Chưa hoàn thành. Điền khi đóng task: đã làm gì, kiểm thử, lệch so với kế hoạch, việc còn lại._

### Kết quả code-review
_Chưa review._
