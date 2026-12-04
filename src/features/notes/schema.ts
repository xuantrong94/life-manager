import { z } from "zod";
import { idSchema } from "@/lib/ownership";
import { NOTE_CONTENT_MAX, NOTE_TITLE_MAX } from "./constants";

export const saveNoteSchema = z.object({
  id: idSchema,
  title: z.string().trim().min(1).max(NOTE_TITLE_MAX),
  contentMd: z.string().max(NOTE_CONTENT_MAX).default(""),
});

export type SaveNoteInput = z.infer<typeof saveNoteSchema>;
