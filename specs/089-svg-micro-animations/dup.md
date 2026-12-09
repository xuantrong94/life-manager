| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:BudgetGauge | Cung đồng hồ dùng GaugeArc | Giống: cung vẽ một lần 250ms; khác: keyframe riêng lm-gauge-draw | Cần | Mở rộng | Giữ BudgetGauge, chỉ thay phần SVG và gỡ keyframe riêng | BudgetGauge dùng GaugeArc, gỡ lm-gauge-draw |
| cmp:TodoCheckbox | Nét ✓ tự vẽ khi tick | Giống: hộp kiểm Việc trên shadcn Checkbox; khác: thêm animation | Cần | Tái sử dụng | Đổi ở ui/checkbox nên TodoCheckbox tự hưởng, không sửa logic | Checkbox shadcn dùng CheckDraw cho mọi nơi |
| cmp:MotionProvider | Chuyển động icon | Giống: tôn trọng giảm chuyển động; khác: MotionProvider bọc framer-motion, icon mới dùng CSS | Không | Tái sử dụng | Giữ nguyên; icon động không cần framer | CSS trước, framer khi cần (Recommended) |
| cmp:Skeleton | Chỉ báo đang tải | Giống: trạng thái chờ; khác: Skeleton giữ chỗ nội dung, Spinner cho nút/thao tác | Không | Tạo mới | Spinner chưa có trong registry; Skeleton giữ nguyên | Toàn bộ 20 chỗ (Recommended) |
| cmp:ThemeToggle, cmp:QuickAddButton, cmp:NoteEditor, cmp:HabitToday | Gắn icon động | Giống: giữ hành vi; khác: icon tĩnh → động | Cần | Mở rộng | Chỉ thay icon, logic giữ nguyên | Cả 12 vị trí |
