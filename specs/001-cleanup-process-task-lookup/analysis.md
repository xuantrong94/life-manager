Phân tích và gợi ý (Spec Kit làm rõ; phân tích viết trực tiếp, chưa chạy speckit-plan/tasks/analyze riêng):
1. Thứ tự: docs → bug → feat. Task docs tạo Epic 0 trong epics.md nên phải dùng --allow-unknown-story đúng một lần; hai task sau tạo sau khi story 0.2, 0.3 đã có.
2. Rủi ro không có git: gỡ docs/trinh-bay/ không khôi phục được. Giảm thiểu: chuyển (mv) sang thư mục tạm của phiên thay vì xóa hẳn, báo rõ đường dẫn; người dùng đã chủ động yêu cầu gỡ.
3. AGENTS.md là file duy nhất agent tự nạp: khi rút gọn phải giữ mỗi luật một dòng cộng link, không để agent mất luật.
4. Tách theo loại giữ đúng "mỗi task một loại"; bug và feat cùng sửa registry.py nên không chạy song song (luật 1 task in-progress đã bảo đảm).
5. features.md 42 dòng do script sinh, không ghi tay; kiểm lệch so với PRD, epics.md và task. Trạng thái in-progress/partial là trạng thái mới của riêng loại feat, cần mở rộng tập trạng thái hợp lệ.
6. Dòng registry suy ra từ task (loại feat) không phải khai báo trong mục 10 của từng task, nếu không mọi task có fr sẽ bị bắt lỗi "chưa khai báo".
7. Task cũ không có trường fr (hiện chưa có task nào): coi là fr rỗng; chỉ epic 1–6 bị bắt buộc.
8. Hậu tố @feature: tên trước @ là tên export; cho phép cùng tên ở file khác nhưng không cho trùng (tên, file); mục gần giống vẫn cần --distinct-reason.
9. AD liên quan: AD-5 (hàm tổng hợp theo feature), AD-6 (logic thuần) — không đổi; không đụng src/ vì chưa tồn tại.
