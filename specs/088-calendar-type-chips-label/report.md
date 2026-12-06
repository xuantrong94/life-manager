## Đã làm
- `CalendarTypeChips` thay hàng chip bằng nhóm `fieldset` có `legend` "Hiển thị:" (ink-secondary, 14px) và mỗi loại một shadcn `Checkbox` 20px + nhãn trong `label` cao ≥ 44px; logic `?types=` (giữ `view`, `date`, cho tắt hết, `aria-busy`) không đổi.
- `vi.ts`: thêm `calendar.types.legend`, gỡ `calendar.types.groupLabel` không còn dùng.
- DESIGN.md: thêm ngoại lệ checkbox cho bộ lọc loại Mục lịch ở mục "Trạng thái active" và cạnh quy tắc dùng chip.

## Kiểm thử
- Vitest 389/389, tsc, eslint, `next build` đạt. Không có test/e2e nào tìm chip lọc theo `aria-pressed`.
- Trình duyệt (Cốc Cốc, bản build cổng 3100, DB local) ở 390/768/1280, mỗi độ rộng PASS: nhóm có tên "Hiển thị:", hai checkbox `aria-checked`, không còn `aria-pressed`, nhãn cùng hàng, hàng ≥ 44px, chạm nhãn tắt Sự kiện → `?types=finance` và lịch ẩn Sự kiện, tải lại giữ trạng thái, Space tắt Hóa đơn → `?types=none`, vòng focus, câu nhắc trong chi tiết ngày khi tắt hết, bật lại, chữ 200%, trang Ghi chú không đổi, không lỗi console.
- Ảnh chụp: `design/feat-0090/screens/` gồm feat-0090-{390,768,1280}-{light,dark}.png và state-none-*.png.

## Lệch kế hoạch
- Không. Code-review do agent tự rà soát diff (không chạy bộ reviewer song song).

## Việc còn lại
- Không có.
