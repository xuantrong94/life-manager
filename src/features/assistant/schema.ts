import { z } from "zod";

export const MAX_COMMAND_LENGTH = 500;
export const MAX_COMMAND_ITEMS = 10;
export const MAX_ASSISTANT_ASKS_PER_DAY = 50;

export const commandInputSchema = z.object({
  text: z
    .string({ error: "assistant.errors.emptyText" })
    .trim()
    .min(1, "assistant.errors.emptyText")
    .max(MAX_COMMAND_LENGTH, "assistant.errors.textTooLong"),
  /** Ngày dùng khi câu không nói ngày (ngày đang xem trên trang). */
  defaultDate: z.iso
    .date("common.errors.generic")
    .refine((d) => d >= "2000-01-01" && d <= "2100-12-31", {
      message: "common.errors.generic",
    }),
  /** Ví dùng gần nhất, do trình duyệt nhớ; chỉ dùng khi thuộc người đăng nhập. */
  lastWalletId: z.string().max(64).nullish(),
});

const text = z.string().nullish();

/** Một thao tác do AI đề xuất; mọi trường còn phải qua `resolveCommandItems` và Zod của action. */
export const aiItemSchema = z.object({
  kind: z.enum(["transaction", "event", "todo", "habit", "note"]),
  source: text,
  title: text,
  direction: z.enum(["expense", "income"]).nullish(),
  amount: z.number().nullish(),
  category: text,
  wallet: text,
  habit: text,
  value: z.number().nullish(),
  date: text,
  endDate: text,
  startTime: text,
  endTime: text,
  content: text,
});

export const aiResultSchema = z.object({ items: z.array(aiItemSchema) });

export type AiItem = z.infer<typeof aiItemSchema>;
export type CommandKind = AiItem["kind"];

/** Đủ dữ liệu để gọi action xóa hoặc hoàn tác sẵn có. */
export type CommandUndo =
  | { type: "transaction" | "event" | "todo" | "note" | "habitLog"; id: string }
  | { type: "habitCheck"; habitId: string };

/** Ba phần hiển thị của một mục: nhãn loại, dòng chính, dòng phụ (đủ cả giá trị mặc định). */
export type CommandLabel = {
  tag: string;
  title: string;
  details: string;
};

export type SavedCommandItem = CommandLabel & {
  kind: CommandKind;
  id: string;
  href: string;
  undo: CommandUndo;
};

export type SkippedCommandItem = {
  source: string;
  reason: string;
  /** Đã có sẵn nên không cần gửi lại (không giữ đoạn này trong ô). */
  done?: boolean;
};

export type CommandErrorReason =
  "missingKey" | "limit" | "blocked" | "truncated" | "badFormat" | "failed";

export type CommandResult =
  | {
      status: "ok";
      saved: SavedCommandItem[];
      skipped: SkippedCommandItem[];
    }
  | { status: "error"; reason: CommandErrorReason };
