import { userSettings } from "@/db/schema";
import { db } from "@/lib/db";
import { ownedBy } from "@/lib/ownership";
import { normalizeTheme, type Theme } from "./logic";

export type UserSettings = {
  theme: Theme;
};

/** Lấy cài đặt giao diện của người dùng; chưa có bản ghi thì trả mặc định `{ theme: "system" }` (AD-1). */
export async function getSettings(userId: string): Promise<UserSettings> {
  const [row] = await db
    .select({ theme: userSettings.theme })
    .from(userSettings)
    .where(ownedBy(userSettings, userId));
  return {
    theme: normalizeTheme(row?.theme),
  };
}
