import { z } from "zod";

export const profileSchema = z.object({
  name: z
    .string({ error: "settings.errors.nameLength" })
    .trim()
    .min(1, "settings.errors.nameLength")
    .max(80, "settings.errors.nameLength"),
});

export const themeSchema = z.enum(["light", "dark", "system"], {
  error: "settings.errors.saveFailed",
});
