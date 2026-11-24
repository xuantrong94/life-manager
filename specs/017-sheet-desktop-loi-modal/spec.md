# Đặc tả: Sửa lỗi modal desktop (kéo xuống đáy, đóng hai nhịp)

**Thư mục spec**: `specs/017-sheet-desktop-loi-modal`
**Tạo ngày**: 2026-11-24
**Loại**: bug (Story 1.5, thành phần Sheet dùng chung; phủ UX-DR3)
**Đầu vào**: "tách 2 task: task lỗi modal; task update layout shift (không liên quan modal) … link related task … truy vết vị trí UI được update khác với design ban đầu"

## Phạm vi
- **Có:** (1) khung modal desktop ≥ 768px ôm nội dung, không kéo xuống đáy; (2) đóng đồng bộ khung + lớp phủ qua click ngoài, nút X, nút Hủy, Esc (fade ≤ 150ms, `prefers-reduced-motion` tức thì); sửa ở `src/components/ui/drawer.tsx` và `src/components/shared/Sheet.tsx` dùng chung.
- **Không:** thiết kế lại giao diện modal (chấm xanh, icon, "Gợi ý nhanh", chip "Ưu tiên cao", backdrop-blur, nhãn "Thẻ nhóm"): làm task giao diện riêng sau; không đổi hành vi mobile (< 768px).

## Truy vết
- `related`: `feat-0015:fixes` (tạo `drawer.tsx`, `Sheet.tsx`), `feat-0017:fixes` (TodoSheet; đóng task với ảnh chụp 1280 đã hiện lỗi mà không bị phát hiện).
- Nguồn bằng chứng: `evidence/` (ảnh 01, mô tả lỗi) và ảnh lúc đóng feat-0017.

## Yêu cầu
- **R1**: ở 768/1024/1280px khung modal có chiều cao vừa nội dung, không chạm đáy viewport, không vùng trắng dưới nút Lưu.
- **R2**: bốn cách đóng (click ngoài, X, Hủy, Esc) làm khung và lớp phủ biến mất cùng lúc, không trạng thái khung đứng yên.
- **R3**: mobile < 768px vẫn là bottom sheet (vuốt xuống đóng); nhập dở vẫn hỏi "Bỏ thay đổi?" ở mọi cách đóng.
- **R4**: nguyên nhân gốc được xác minh (tái hiện + đo) và ghi vào report.

## Tiêu chí thành công
- Ảnh chụp "sau" ở 768/1024/1280 (sáng, tối) không còn vùng trắng; số đo px ghi trong evidence/.
- Test đơn vị hồi quy cho phần đã xác minh; `pnpm test`, `lint`, `build`, `registry.py check`, `validate.py` xanh.

## Clarifications

### Session 2026-11-24 (2 vòng, bảng đầy đủ ở qa.md)
- Phạm vi: chỉ sửa lỗi hành vi; thiết kế lại modal làm task giao diện riêng sau.
- Tái hiện: desktop ≥ 768px, mọi trình duyệt; bằng chứng ở `specs/017-sheet-desktop-loi-modal/evidence/`.
- Nguyên nhân: xác minh rồi mới sửa (không tin giả thuyết trong bản nháp).
- Ảnh hưởng: sửa ở Sheet/drawer dùng chung; hiệu ứng đóng fade đồng bộ ≤ 150ms.
- Kiểm thử: không tải Chromium; test đơn vị + ảnh chụp tay ghi số đo; kịch bản: chiều cao ở 768/1024/1280, đóng đồng bộ bốn cách, mobile vẫn bottom sheet, nhập dở vẫn hỏi.
