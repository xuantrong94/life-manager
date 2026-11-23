---
title: Khuôn feature — truy vấn và Server Action
status: draft
created: 2026-11-23
---

# Khuôn feature: truy vấn và Server Action

Mọi feature mới (`src/features/<khu vực>/`) dùng đúng hai khuôn dưới đây để **mỗi người dùng chỉ thấy và sửa dữ liệu của mình** (AD-1, AD-2; FR-2). Mã dùng chung: [`src/lib/action-result.ts`](../src/lib/action-result.ts), [`src/lib/ownership.ts`](../src/lib/ownership.ts), `requireUser()` ở [`src/lib/auth.ts`](../src/lib/auth.ts). Vị trí file: [locations.md](project-state/locations.md).

## Luật
1. Chỉ `queries.ts`, `actions.ts` (và `src/lib/auth.ts`, `src/db/`) được import `@/lib/db`. `pnpm lint` báo lỗi ở chỗ khác.
2. Mọi hàm bắt đầu bằng `requireUser()` (query) hoặc `safeAction(...)` (action, đã gọi `requireUser()`).
3. Mọi `where` có `ownedBy(bảng, user.id)` hoặc `ownedById(bảng, user.id, id)`. Không tự viết `eq(bảng.userId, …)`.
4. Id từ client kiểm bằng `idSchema` (UUID) trước khi chạm DB.
5. Id của người khác và id không tồn tại cho **cùng** kết quả (`notFound`), không lộ bản ghi có tồn tại.
6. Gọi chéo feature: hàm query nhận `userId` tường minh (xem `listNotesFor` trong `tests/db/isolation.test.ts`); không import `components/` hay hàm nội bộ của feature khác.
7. Chữ hiển thị qua `src/lib/i18n/vi.ts` (khóa `common.errors.*` có sẵn: `sessionExpired`, `notFound`, `invalidId`, `generic`).

## Khuôn truy vấn (`queries.ts`)
```ts
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { ownedBy, ownedById } from "@/lib/ownership";
import { notes } from "@/db/schema";

export async function listNotes() {
  const user = await requireUser();
  return db.select().from(notes).where(ownedBy(notes, user.id));
}

export async function getNote(id: string) {
  const user = await requireUser();
  const [row] = await db.select().from(notes).where(ownedById(notes, user.id, id));
  return row ?? null; // người khác hay không tồn tại đều là null
}

/** Gọi chéo feature: userId truyền tường minh. */
export async function listNotesFor(userId: string) {
  return db.select().from(notes).where(ownedBy(notes, userId));
}
```

## Khuôn Server Action (`actions.ts`)
```ts
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { fail, ok, safeAction } from "@/lib/action-result";
import { t } from "@/lib/i18n/vi";
import { idSchema, ownedById } from "@/lib/ownership";
import { notes } from "@/db/schema";

const renameInput = z.object({ id: idSchema, title: z.string().trim().min(1) });

export function renameNote(input: unknown) {
  return safeAction(async (user) => {
    const parsed = renameInput.safeParse(input);
    if (!parsed.success) return fail(t("common.errors.invalidId"));
    const rows = await db
      .update(notes)
      .set({ title: parsed.data.title })
      .where(ownedById(notes, user.id, parsed.data.id))
      .returning({ id: notes.id });
    if (rows.length === 0) return fail(t("common.errors.notFound"));
    revalidatePath("/notes");
    return ok(rows[0]);
  });
}
```
Kết quả luôn là `{ ok: true, data } | { ok: false, error: { message } }` với `message` tiếng Việt. Chưa đăng nhập thì `safeAction` trả `ok: false` (`sessionExpired`), không ném lỗi thô. Action đăng nhập/đăng ký (`features/auth`) có `redirect` và `AuthFormState` riêng, không dùng khuôn này.

## Kiểm thử cách ly (`pnpm test:db`)
- `pnpm test:db` cần Docker (`docker compose up -d --wait`): tự tạo database `life_manager_test`, chạy migration thật, chạy `tests/db/**`, rồi xóa database. `pnpm test` không cần Docker.
- Khi một feature có bảng thật, copy [`tests/db/isolation.test.ts`](../tests/db/isolation.test.ts), thay bảng, query và action bằng của feature; dùng `createUser`, `asUser` trong [`tests/db/harness.ts`](../tests/db/harness.ts) để giả danh hai người dùng. `requireUser` được `vi.mock`; việc Better Auth đọc cookie được kiểm tay ở feat-0010.
- **Quy định:** task nào thêm hoặc sửa `queries.ts`/`actions.ts` phải chạy `pnpm test:db` và ghi kết quả vào report của task. Script đóng task chưa cưỡng chế, nên đây là kỷ luật của agent và người duyệt.
