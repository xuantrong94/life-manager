# Feature Specification: Sửa lockfile khiến Vercel không cài được sharp (bug, Story 5.13)

**Created**: 2026-12-04

**Status**: Draft

## Clarifications

### Session 2026-12-04

- Q: Lỗi "Can't resolve 'sharp'" tái hiện được bằng cài sạch frozen-lockfile. Phía bạn lỗi xảy ra thế nào? → A: Vercel build main
- Q: pnpm-lock.yaml (commit e163f37) ghi sharp thiếu đuôi (@types/node@20.19.43) nên sharp không được cài. Bạn ghi nhận thế nào? → A: Đồng ý nguyên nhân
- Q: Bug task sửa lockfile sharp nên gồm gì? → A: Sửa một dòng + test (Recommended)
- Q: Kiểm hồi quy thế nào trước khi đóng task? → A: Cài sạch + build (Recommended)
- Q: Sửa xong, bạn muốn làm đến đâu để Vercel build lại? → A: Commit và push (Recommended)

## User Scenarios & Testing

Vercel cài thư viện từ bản sạch rồi build nhánh main thành công.

## Requirements

- FR-001: `pnpm install --frozen-lockfile` trên bản sạch cài được `sharp`.
- FR-002: Có test báo lỗi khi dependency trong `importers` của lockfile trỏ tới bản không tồn tại trong `snapshots`.

## Success Criteria

- Cài sạch, `require('sharp')`, `next build` và Vitest đạt.
