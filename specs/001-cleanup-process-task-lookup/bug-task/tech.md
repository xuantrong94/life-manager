Vị trí chuẩn: scripts/work/registry.py (công cụ quy trình); dữ liệu: docs/project-state/*.md chỉ qua registry.py.
Tái sử dụng: registry.py (FILES, STATUS, add/remove, scan_src, check), test_workflow.py (lớp Registry).
Thay đổi:
1. Thêm loại `type:` (ghi ở constants.md; nhãn "Kiểu dùng chung"); check xác minh mục active `type:` còn export `type|interface <Tên>`; không bắt buộc đăng ký mọi type được export.
2. Id có hậu tố `@<feature>`: tên trước @ là tên export; khi kiểm tra, khớp theo (tên, file); `add` cho phép cùng tên ở file khác nếu id có @; trùng (tên, file) vẫn bị từ chối; mục gần giống vẫn cần --distinct-reason.
3. Mục planned không bị check đòi export; mục planned có id không hợp lệ cho loại fn/const/cmp/act bị `check` cảnh báo (để không chuyển nhầm).
4. Dữ liệu registry: gỡ (remove) 10 mục sai, thêm 17 mục đúng (liệt kê ở mục 10), dùng registry.py add --status planned / remove.
5. Bổ sung test cho: type active, hậu tố @, promote planned → active với id mới, check xanh với mã giả.
Không đụng src/ (chưa có). Không đổi định dạng các loại hiện có.
