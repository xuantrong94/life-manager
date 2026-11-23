---
id: feat-0013
type: feat
epic: "1"
story: "1.4"
title: "Cách ly dữ liệu giữa người dùng"
description: "Khuôn truy vấn và Server Action (requireUser, ownedBy, ActionResult), test cách ly hai tài khoản trên Postgres thật và luật ESLint cấm db ngoài queries/actions."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: 120feb8d
blocked_by: []
blocked_reason: ""
related: [feat-0010:follows]
fr: [FR-2]
phu: [AR3, AR4, NFR-3]
created: 2026-11-23 15:53
closed: 2026-11-23 15:58
closed_by: agent
speckit_dir: specs/010-data-isolation
---

# feat-0013 — Cách ly dữ liệu giữa người dùng

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Khuôn truy vấn và Server Action (requireUser, ownedBy, ActionResult), test cách ly hai tài khoản trên Postgres thật và luật ESLint cấm db ngoài queries/actions.

## 2. Yêu cầu thô
Tạo task tiếp theo (Story 1.4 — Cách ly dữ liệu giữa người dùng, Epic 1).

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Khuôn truy vấn và Server Action gồm những gì (task không có giao diện, ui no)? | Kiểu ActionResult và hàm ok, fail ở src/lib; helper chọn dữ liệu theo user (ownedBy) ở src/lib; tài liệu mẫu có code docs/khuon-feature.md cho queries.ts và actions.ts; không tạo sẵn bảng nghiệp vụ (user_settings thuộc Story 1.6) |
| 1 | Dữ liệu và cách ly người dùng | Dùng bảng nào để kiểm A không đọc hay ghi được bản ghi của B khi chưa có bảng nghiệp vụ? | Bảng thử tạo lúc chạy test trong database riêng, không nằm trong migration (không vi phạm AD-9) |
| 1 | Kiểm thử | Chạy test cách ly thế nào khi cần Postgres thật? | Lệnh riêng pnpm test:db, không nằm trong pnpm test |
| 1 | Kiểm thử | Kiểm không có db.select() ngoài queries.ts và actions.ts bằng cách nào? | Luật ESLint chủ động cấm import @/lib/db ngoài queries.ts, actions.ts, auth.ts |
| 2 | Lỗi và ca biên | Ca biên nào phải xử lý trong khuôn và có test? | Cả bốn: chưa đăng nhập gọi action trả ok false với thông báo tiếng Việt; đoán id người khác báo không tìm thấy giống id không tồn tại; ghi hoặc xóa bản ghi người khác 0 dòng bị đổi và xóa user thì dữ liệu cascade, của người khác nguyên vẹn; id không phải UUID bị Zod từ chối trước khi chạm DB và gọi chéo feature truyền userId tường minh |
| 2 | Tái sử dụng registry | fn:requireUser giữ nguyên, action auth dùng AuthFormState riêng: mã mới đặt ở đâu? | Hai file src/lib: action-result.ts (ActionResult, ok, fail) và ownership.ts (ownedBy); giữ nguyên action auth |
| 2 | Kiểm thử | requireUser đọc cookie qua next/headers nên không chạy được trong Vitest: giả danh hai tài khoản thế nào? | vi.mock requireUser trả user A hoặc B; truy vấn chạy thật trên Postgres |
| 2 | Phụ thuộc và rủi ro | test:db cần Docker nên dễ bị bỏ quên: quy định thế nào? | Ghi vào khuôn: task nào đụng queries.ts hoặc actions.ts phải chạy test:db và ghi kết quả vào report |

## 4. Phân tích và gợi ý
Phân tích: (1) chưa có bảng nghiệp vụ nên chứng minh cách ly cần bảng thử; tạo bằng SQL lúc chạy test trong database riêng `life_manager_test` (suy từ DATABASE_URL), không đụng migration nên không vi phạm AD-9; (2) `requireUser()` gọi `next/headers` nên test mock `@/lib/auth`; phần đọc cookie của Better Auth đã được kiểm tay ở feat-0010; (3) `test:db` cần Docker: globalSetup tạo DB, chạy migration thật bằng migrator của drizzle, dọn sau test, báo rõ nếu Docker chưa bật; `pnpm test` không đổi và không cần Docker; (4) ESLint `no-restricted-imports` bắt mọi cách dùng db (select, insert, update, delete), tốt hơn regex db.select; ngoại lệ bằng override theo đường dẫn; một test Vitest chạy ESLint API trên đoạn mã mẫu để khóa hành vi luật; (5) đoán id của người khác trả "không tìm thấy" như id không tồn tại để không lộ bản ghi; ghi/xóa dùng điều kiện user_id nên 0 dòng bị đổi; (6) `requireUser` ném Error UNAUTHENTICATED; `safeAction` bắt đúng lỗi này và trả `{ ok: false }` tiếng Việt, mọi lỗi khác để Next xử lý; so khớp theo chuỗi thông báo để không sửa auth.ts; (7) gọi chéo feature: hàm query nhận userId tường minh (AD-1), `ownedBy(table, userId)` nhận userId rõ ràng; (8) khuôn là tài liệu có code trong docs, không tạo thư mục feature rỗng; (9) rủi ro: test:db dễ bị bỏ quên nên ghi vào khuôn và checklist; chưa cưỡng chế bằng script đóng task (người dùng chọn mức này); (10) không thêm phụ thuộc; dùng `@next/env` có sẵn theo Next để nạp .env cho cấu hình Vitest.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:requireUser (active, src/lib/auth.ts) | dùng làm bước đầu của mọi query và action trong khuôn | giống hoàn toàn | cao | Tái sử dụng | không sửa auth.ts; khuôn gọi requireUser và bắt lỗi UNAUTHENTICATED ở safeAction | Hai file src/lib: action-result.ts (ActionResult, ok, fail) và ownership.ts (ownedBy); giữ nguyên action auth |
| act:loginAction, act:registerAction, act:logoutAction (active) | khuôn Server Action chung với ActionResult | khác: action auth có redirect và AuthFormState riêng cho form | cao | Tái sử dụng | giữ nguyên action auth, chỉ làm mẫu cho feature mới | Hai file src/lib: action-result.ts (ActionResult, ok, fail) và ownership.ts (ownedBy); giữ nguyên action auth |
| tbl:users (active, src/db/schema.ts) | bảng thử có khóa ngoại tới users trong test | giống: dùng users làm chủ sở hữu; khác: bảng thử không nằm trong schema thật | cao | Tái sử dụng | chỉ tham chiếu users; bảng thử tạo lúc chạy test | Bảng thử tạo lúc chạy test trong database riêng, không nằm trong migration |
| Không có mục nào khớp ActionResult, ownedBy, safeAction, idSchema, cách ly, isolation | ActionResult, ok, fail, safeAction, ownedBy, ownedById, idSchema | không có hàm tương đương trong registry | cao | Tạo mới | đăng ký mục mới tại src/lib/action-result.ts và src/lib/ownership.ts, thêm hai dòng vào locations.md | Hai file src/lib: action-result.ts (ActionResult, ok, fail) và ownership.ts (ownedBy); giữ nguyên action auth |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: khuôn dùng chung + bộ kiểm thử cách ly + luật ESLint + tài liệu mẫu; không đổi UI, DB thật, migration, auth. Vị trí theo docs/project-state/locations.md (thêm hai dòng cho action-result.ts và ownership.ts).
1. `src/lib/action-result.ts`: `type ActionResult<T>` = `{ ok: true; data: T } | { ok: false; error: { message: string } }`; `ok(data)`, `fail(message)`; `safeAction(fn)` gọi `requireUser()`, bắt lỗi UNAUTHENTICATED (so khớp thông báo, không sửa auth.ts) trả `fail(t("common.errors.sessionExpired"))`.
2. `src/lib/ownership.ts`: `ownedBy(table, userId)` = eq(table.userId, userId); `ownedById(table, userId, id)` = and(ownedBy, eq(table.id, id)); `idSchema` = Zod uuid với thông báo qua vi.ts.
3. `src/lib/i18n/vi.ts`: khóa `common.errors.sessionExpired`, `notFound`, `invalidId`, `generic`.
4. `eslint.config.mjs`: `no-restricted-imports` cấm `@/lib/db` (và đường dẫn tương đối tới lib/db) cho `src/**`; override tắt cho `src/features/**/queries.ts`, `src/features/**/actions.ts`, `src/lib/auth.ts`, `src/db/**`, `tests/**`.
5. `vitest.db.config.ts` + `tests/db/setup.ts`: nạp .env bằng `@next/env`; suy DATABASE_URL của `life_manager_test`; tạo DB, chạy migration thật bằng migrator của drizzle, dọn sau test, báo rõ nếu Docker chưa bật; script `pnpm test:db`. `pnpm test` không đổi.
6. `tests/db/harness.ts` (dùng lại cho epic sau): tạo hai user A và B, `asUser()` điều khiển `vi.mock("@/lib/auth")`, tạo bảng thử có user_id (khóa ngoại users, on delete cascade) bằng SQL lúc chạy; `tests/db/isolation.test.ts` kiểm: đọc, đoán id, sửa, xóa của người khác (0 dòng đổi, báo không tìm thấy giống id không tồn tại), id không phải UUID bị Zod từ chối trước khi chạm DB, chưa đăng nhập gọi action trả ok false, gọi chéo truyền userId tường minh, xóa user thì dữ liệu cascade và của người khác nguyên vẹn.
7. `tests/unit/action-result.test.ts` (không DB): ok, fail, safeAction với requireUser mock; `tests/unit/eslint-db-rule.test.ts`: ESLint API xác nhận lỗi khi import @/lib/db ở logic.ts và không lỗi ở queries.ts.
8. `docs/khuon-feature.md`: ví dụ queries.ts và actions.ts đầy đủ (requireUser, ownedBy, Zod, ActionResult, revalidatePath), quy tắc gọi chéo feature, quy định chạy `pnpm test:db` và ghi kết quả vào report khi đụng queries.ts/actions.ts; liên kết từ docs/index.md và quy-trinh-task.md.
9. Registry (khi in-progress): add fn:ok, fn:fail, fn:safeAction, type:ActionResult, fn:ownedBy, fn:ownedById, const:idSchema; locations.md thêm hai dòng.
10. Kiểm: pnpm test, pnpm test:db (Docker bật), lint, build, tsc, registry check, validate.
Không làm: bảng nghiệp vụ, migration, đổi action auth hay requireUser, cưỡng chế test:db bằng close_task.py, thêm phụ thuộc.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt 120feb8d — nguyên văn người dùng: «duyệt 120feb8d» (2026-11-23 15:53)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho khuôn truy vấn và Server Action, khi một feature mới được viết, thì dùng đúng `requireUser()` + `ownedBy` và trả `ActionResult` với `message` tiếng Việt theo `docs/khuon-feature.md`.
- Cho hai tài khoản A và B trên Postgres thật, khi A đọc, đoán id, sửa hoặc xóa bản ghi của B, thì không đọc hay ghi được, báo không tìm thấy giống id không tồn tại, dữ liệu của B nguyên vẹn; khi xóa user thì dữ liệu của họ cascade và của người khác không đổi.
- Cho người chưa đăng nhập gọi action, khi bị từ chối, thì trả `{ ok: false }` với thông báo tiếng Việt, không ném lỗi thô; id không phải UUID bị Zod từ chối trước khi chạm DB.
- Cho mã nguồn, khi chạy `pnpm lint`, thì báo lỗi nếu import `@/lib/db` ngoài `queries.ts`, `actions.ts`, `auth.ts` (và `src/db`, `tests`); có test khóa hành vi luật này.
- `pnpm test` không cần Docker; `pnpm test:db` tự tạo database thử, chạy migration, chạy test, dọn và báo rõ nếu Docker chưa bật.
- `pnpm test`, `pnpm test:db`, `pnpm lint`, `pnpm build`, `registry.py check`, `validate.py` xanh; test cách ly có thể dùng lại cho các epic sau.

## 9. Checklist
- [x] src/lib/action-result.ts (ActionResult, ok, fail, safeAction) + khóa chữ trong vi.ts
- [x] src/lib/ownership.ts (ownedBy, ownedById, idSchema)
- [x] Luật ESLint no-restricted-imports cho @/lib/db và override cho queries.ts, actions.ts, auth.ts, src/db, tests
- [x] vitest.db.config.ts, tests/db/setup.ts, script pnpm test:db (tạo DB thử, migration thật, dọn, báo rõ khi Docker tắt)
- [x] tests/db/harness.ts dùng lại được + tests/db/isolation.test.ts (đọc, đoán id, sửa, xóa, UUID sai, chưa đăng nhập, gọi chéo, cascade)
- [x] tests/unit/action-result.test.ts và tests/unit/eslint-db-rule.test.ts
- [x] docs/khuon-feature.md (ví dụ queries.ts, actions.ts, quy tắc gọi chéo, quy định chạy test:db) và liên kết từ docs/index.md, quy-trinh-task.md
- [x] Registry: add fn:ok, fn:fail, fn:safeAction, type:ActionResult, fn:ownedBy, fn:ownedById, const:idSchema; locations.md thêm hai dòng
- [x] Kiểm: pnpm test, pnpm test:db, lint, build, tsc, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ fn:ok
+ fn:fail
+ fn:safeAction
+ type:ActionResult
+ fn:ownedBy
+ fn:ownedById
+ const:idSchema

## 11. Nhật ký task
- 2026-11-23 15:53 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 15:56 · started · ready → in-progress
- 2026-11-23 15:58 · review · in-progress → review
- 2026-11-23 15:58 · done · Khuôn truy vấn/Server Action (requireUser, ownedBy, ActionResult), test cách ly hai tài khoản trên Postgres thật, luật ESLint cấm db ngoài queries/actions

## 12. Kết quả và Report
Đã làm: src/lib/action-result.ts (ActionResult, ok, fail, safeAction), src/lib/ownership.ts (ownedBy, ownedById, idSchema), khóa common.errors.* trong vi.ts; luật ESLint no-restricted-imports cấm import @/lib/db ngoài queries.ts, actions.ts, auth.ts, src/db (đã thử bằng file vi phạm thật); pnpm test:db (vitest.db.config.mts, tests/db/global-setup.ts tạo database life_manager_test, chạy migration thật, dọn sau test, báo rõ khi Docker tắt), tests/db/harness.ts dùng lại được, tests/db/isolation.test.ts (11 test trên Postgres thật: đọc, đoán id, sửa, xóa, UUID sai, chưa đăng nhập, gọi chéo truyền userId, cascade khi xóa user, đối chứng không lọc thì thấy cả hai); tests/unit/action-result.test.ts và eslint-db-rule.test.ts; docs/khuon-feature.md (ví dụ queries.ts, actions.ts, luật, quy định chạy test:db) liên kết từ docs/index.md và quy-trinh-task.md; locations.md thêm hai dòng; registry thêm 7 mục. Kiểm thử: pnpm test 28 test xanh (không cần Docker), pnpm test:db 11 test xanh trên Postgres thật, lint, tsc, build, registry check, validate xanh. Kiểm đột biến: bỏ điều kiện user_id khỏi ownedById thì 4 test cách ly đỏ, khôi phục thì xanh; tắt Docker thì test:db báo rõ cách bật; database thử bị xóa sau test (chỉ còn life_manager). Lệch kế hoạch: (1) @next/env không resolve được dưới pnpm nên vitest.db.config.mts tự đọc .env (không thêm phụ thuộc); (2) ownedById bị registry báo tương tự ownedBy, đã ghi --distinct-reason; (3) safeAction so khớp lỗi UNAUTHENTICATED theo thuộc tính message (không dùng instanceof) để không phụ thuộc môi trường chạy; (4) một lỗi trong test của chính task: beforeEach trả về hàm mock bị Vitest coi là teardown, đã sửa. Việc còn lại: test:db chưa được cưỡng chế bởi close_task.py (người dùng chọn chỉ ghi vào khuôn); phần requireUser đọc cookie vẫn chỉ kiểm tay ở feat-0010 vì test dùng vi.mock; chưa chạy bmad-code-review đa tác tử; chưa có bảng nghiệp vụ thật nên khuôn mới được chứng minh trên bảng thử.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát: không phát hiện mở; chưa chạy bmad-code-review đa tác tử

