# Feature Specification: Chuẩn bị deploy Vercel — sửa lỗi cài thư viện trên bản sạch

**Feature Branch**: `051-vercel-install-fix`

**Created**: 2026-12-01

**Status**: Draft

**Input**: "public app với vercel git@github.com:xuantrong94/life-manager.git" — sau đó: "Tạo task"

## Clarifications

### Session 2026-12-01

- Q: Lỗi cần sửa? → A: `pnpm install --frozen-lockfile` trên bản sạch dừng với ERR_PNPM_IGNORED_BUILDS (esbuild)
- Q: Giá trị cho esbuild? → A: true
- Q: Phạm vi? → A: Sửa esbuild, kèm tài liệu deploy `docs/trien-khai-vercel.md`, đủ để làm theo
- Q: Đổi phiên bản pnpm, thư viện, sharp, unrs-resolver? → A: Giữ nguyên
- Q: Kiểm thử? → A: Bản sạch: cài frozen-lockfile, next build, vitest
- Q: Story? → A: 6.11 (AR2); deploy thật và kiểm trình duyệt không nằm trong task

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cài thư viện trên máy sạch (Priority: P1)
1. **Given** bản sao sạch của mã nguồn, **When** chạy `pnpm install --frozen-lockfile`, **Then** lệnh thành công.

### User Story 2 - Làm theo tài liệu để deploy (Priority: P2)
1. **Given** chủ dự án mở tài liệu deploy, **When** làm theo thứ tự, **Then** biết cần push, tạo database, đặt biến môi trường, chạy migration và kiểm tra gì.

### Edge Cases
- Vercel không chạy được pnpm 12: tài liệu nêu cách dùng Corepack; đổi phiên bản pnpm là task khác.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: `pnpm-workspace.yaml` đặt `esbuild: true`; không đổi dòng khác, `package.json`, `pnpm-lock.yaml`.
- **FR-002**: `docs/trien-khai-vercel.md` hướng dẫn push, tạo project Vercel và database Neon, biến môi trường (chỉ tên và cách tạo), Corepack, migration, kiểm tra sau deploy, cảnh báo đăng ký tự do; có liên kết từ `docs/index.md`.
- **FR-003**: Tài liệu không chứa giá trị bí mật.

## Success Criteria *(mandatory)*
- **SC-001**: Trên bản sạch, cài frozen-lockfile, next build và vitest đều đạt.

## Assumptions
- Push, tạo project, nhập biến môi trường và deploy do chủ dự án quyết định, nằm ngoài task.
