import { z } from "zod";
import { NOTIFICATION_TYPE_IDS } from "./logic";

const HM = /^([01]\d|2[0-3]):([0-5]\d)$/;

export const setPrefSchema = z.object({
  type: z.enum(NOTIFICATION_TYPE_IDS, { error: "notifications.errors.invalid" }),
  enabled: z.boolean({ error: "notifications.errors.invalid" }),
  option: z.union([z.number(), z.string()]).optional(),
});

export const setQuietSchema = z.object({
  enabled: z.boolean({ error: "notifications.errors.invalid" }),
  start: z.string().regex(HM, "notifications.errors.invalid"),
  end: z.string().regex(HM, "notifications.errors.invalid"),
});
