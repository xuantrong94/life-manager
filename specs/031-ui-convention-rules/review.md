# Kết quả bmad-code-review docs-0035 (5/5 lớp chạy xong, 2026-11-26)

## Cần người dùng quyết (đã chốt theo đề xuất, đã áp dụng)
- D1 (medium) TabBar không giữ nổi một dòng ở 375px + chữ 200%; thanh bên 96px tương tự; chưa rõ thẻ/hàng bấm được có tính là "nút". [blind, edge]
- D2 (medium) Rule shadcn chưa nói áp dụng cho component cũ khi sửa hay không. [blind, edge]
- D3 (medium) Component A có gốc là component B: tên B đứng trước, A không đứng đầu. [blind, edge]
- D4 (medium) Skeleton: số hàng, rỗng, lỗi chưa biết trước nên "không khối nào nhảy" không đạt được. [blind, edge]
- D5 (medium) Thanh bên: active (bg-card-green) và hover (bg-card-green/60) gần như giống nhau khi bỏ chữ đậm. [blind, edge]
- D6 (medium) Vòng focus accent chìm trên nền accent đặc; forced-colors làm mất nền, vạch, vòng chấm. [blind, edge]
- D7 (low) DESIGN.md có câu "Nhãn nút quá dài thì viết ngắn lại" chưa được người dùng xác nhận. [acceptance]

## Bản vá rõ ràng (đã áp dụng)
- P1 (medium) bmad-task/SKILL.md còn "AD-1…9" (mục 7 checklist đã tick sớm). [blind, acceptance, gap]
- P2 (medium) Tóm tắt AD-10 trong hiến chương làm mất ngoại lệ class gốc. [acceptance]
- P3 (low) Câu cấm "…" cũ (DESIGN.md, MASTER.md) có thể hiểu là cho cắt chữ trên nút. [blind, gap]
- P4 (low) MASTER.md Primary button ghi "white text" thay vì on-accent. [blind]
- P5 (low) Câu skeleton cũ (DESIGN.md "Nên", UX-DR10) chưa dẫn tới mục Skeleton. [blind]
- P6 (medium) Lớp ui-conventions: không đọc spec_file, đường dẫn tương đối, câu về ngoại lệ mơ hồ, không xử lý file không đọc được, bỏ sót lỗi do không sửa (class gốc, skeleton), không báo phần ảnh chưa kiểm. [blind, edge, acceptance, gap]
- P7 (low) Ngày updated của DESIGN.md, EXPERIENCE.md, ARCHITECTURE-SPINE.md, epics.md chưa đổi. [blind]

## Để sau
- W1 (medium) bmad-build: lớp rà soát và subagent thực hiện không nhận rule UI (bmad-task vẫn chạy bmad-code-review).
- W2 (medium) Chưa có kiểm tự động cho đường dẫn và id lớp trong _bmad/custom/*.toml (ngoài phạm vi task).
- W3 (low) Story 0.6 chưa liệt kê các task sửa mã cho khớp rule.

## Loại
- Quy tắc active chưa nói tới toggle/tab không phải viên thuốc: low, chưa có thành phần nào gây lỗi.
- AD-10 chưa nói provider, portal, page.tsx: low, ngoại lệ "không render DOM" đủ cho dùng thường ngày.
- Lớp ui-conventions không có điều kiện `when`: low, diff không có UI thì lớp tự báo.
- "validate.py chưa có mốc so sánh": sai, 5 lỗi này đã xuất hiện trước khi sửa tài liệu.
