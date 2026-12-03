import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { cache } from "react";
import { db } from "@/lib/db";
import * as schema from "@/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.users,
      session: schema.sessions,
      account: schema.accounts,
      verification: schema.verifications,
    },
  }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  advanced: {
    database: { generateId: "uuid" },
    defaultCookieAttributes: { httpOnly: true, sameSite: "lax" },
    useSecureCookies: process.env.NODE_ENV === "production",
  },
  plugins: [nextCookies()],
});

const getCachedUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("UNAUTHENTICATED");
  return session.user;
});

/** Lấy người dùng đã xác thực ở server (khử trùng trong cùng request); ném lỗi nếu chưa đăng nhập (AD-1). */
export async function requireUser() {
  return getCachedUser();
}
