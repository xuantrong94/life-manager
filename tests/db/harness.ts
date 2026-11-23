/**
 * Bộ dụng cụ kiểm tra cách ly dữ liệu (FR-2), dùng lại cho các epic sau:
 * - `createUser` tạo người dùng thật trong database thử;
 * - `session` + `requireUserMock` giả danh người dùng cho `vi.mock("@/lib/auth")`;
 * - `isoNotes` là bảng thử có user_id (khóa ngoại users, on delete cascade), tạo bằng `createIsoTable()` lúc chạy test.
 * Khi một feature có bảng thật, copy `isolation.test.ts` và thay bảng, query, action bằng của feature đó.
 */
import { randomUUID } from "node:crypto";
import { pgTable, text, uuid } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "@/db/schema";
import { db } from "@/lib/db";

export type TestUser = { id: string; email: string; name: string };

export const session: { user: TestUser | null } = { user: null };

/** Thay cho requireUser(): ném đúng UNAUTHENTICATED khi chưa đăng nhập. */
export function requireUserMock(): Promise<TestUser> {
  if (!session.user) return Promise.reject(new Error("UNAUTHENTICATED"));
  return Promise.resolve(session.user);
}

export function asUser(user: TestUser | null): void {
  session.user = user;
}

export async function createUser(label: string): Promise<TestUser> {
  const email = `${label}-${randomUUID().slice(0, 8)}@example.com`;
  const [row] = await db
    .insert(users)
    .values({ email, name: `Người dùng ${label}` })
    .returning({ id: users.id, email: users.email, name: users.name });
  return row;
}

export const isoNotes = pgTable("iso_notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
});

export async function createIsoTable(): Promise<void> {
  await db.execute(sql`
    create table if not exists iso_notes (
      id uuid primary key default gen_random_uuid(),
      user_id uuid not null references users(id) on delete cascade,
      title text not null
    )`);
}
