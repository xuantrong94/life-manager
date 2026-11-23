"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { users, userSettings } from "@/db/schema";
import { type ActionResult, fail, ok, safeAction } from "@/lib/action-result";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { THEME_COOKIE } from "./constants";
import type { Theme } from "./logic";
import { profileSchema, themeSchema } from "./schema";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

async function setThemeCookie(theme: Theme) {
  try {
    const store = await cookies();
    store.set(THEME_COOKIE, theme, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: COOKIE_MAX_AGE,
      secure: process.env.NODE_ENV === "production",
    });
  } catch {
    // Bỏ qua khi chạy trong môi trường test không có request context.
  }
}

async function revalidateSiteLayout() {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Bỏ qua khi chạy ngoài phạm vi request của Next.js (test:db).
  }
}

function readNameInput(input: unknown): unknown {
  if (input instanceof FormData) {
    const v = input.get("name");
    return { name: typeof v === "string" ? v : "" };
  }
  if (typeof input === "string") {
    return { name: input };
  }
  return input;
}

/** Cập nhật tên hiển thị của người dùng đang đăng nhập (AD-1, AD-2). */
export async function updateProfileAction(
  input: unknown,
): Promise<ActionResult<{ name: string }>> {
  return safeAction(async (user) => {
    const parsed = profileSchema.safeParse(readNameInput(input));
    if (!parsed.success) return fail(t("settings.errors.nameLength"));
    try {
      const [updated] = await db
        .update(users)
        .set({ name: parsed.data.name, updatedAt: new Date() })
        .where(eq(users.id, user.id))
        .returning({ name: users.name });
      if (!updated) return fail(t("settings.errors.saveFailed"));
      await revalidateSiteLayout();
      return ok({ name: updated.name });
    } catch {
      return fail(t("settings.errors.saveFailed"));
    }
  });
}

/** Lưu giao diện sáng/tối/hệ thống vào user_settings (upsert theo user_id) và đặt cookie lm-theme. */
export async function updateThemeAction(
  input: unknown,
): Promise<ActionResult<{ theme: Theme }>> {
  return safeAction(async (user) => {
    const parsed = themeSchema.safeParse(input);
    if (!parsed.success) return fail(t("settings.errors.saveFailed"));
    const theme = parsed.data;
    try {
      await db
        .insert(userSettings)
        .values({ userId: user.id, theme })
        .onConflictDoUpdate({
          target: userSettings.userId,
          set: { theme, updatedAt: new Date() },
        });
      await setThemeCookie(theme);
      return ok({ theme });
    } catch {
      return fail(t("settings.errors.saveFailed"));
    }
  });
}
