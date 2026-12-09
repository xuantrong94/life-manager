/**
 * Log server khi lời gọi AI hoặc luồng quanh nó lỗi (bug-0102). Production chỉ ghi mã;
 * dev ghi thêm thông điệp, stack và câu AI trả. Không ghi khóa API hay câu người dùng nhập (NFR-3).
 */
export type AiFailure = {
  scope:
    | "assistant.analyze"
    | "assistant.run"
    | "assistant.write"
    | "meals.suggest"
    | "meals.plan";
  step: string;
  kind: "blocked" | "truncated" | "badFormat" | "failed";
  startedAt?: number;
  error?: unknown;
  finishReason?: string;
  blockReason?: string;
  /** Câu AI trả, chỉ được ghi ở dev. */
  reply?: string;
  /** Chuỗi phải che nếu lọt vào thông điệp hay câu trả (câu người dùng nhập). */
  secrets?: string[];
};

const REPLY_LIMIT = 2000;
/** Các trường của câu AI trả lặp lại lời người dùng. */
const ECHO_KEYS = new Set(["source", "title", "content"]);

type ErrorLike = {
  name?: unknown;
  message?: unknown;
  stack?: unknown;
  status?: unknown;
  code?: unknown;
  cause?: unknown;
};

/** Lỗi và các `cause` của nó (Drizzle bọc mã database, fetch bọc mã mạng). */
function errorChain(error: unknown): ErrorLike[] {
  const chain: ErrorLike[] = [];
  let current = error;
  while (current != null && chain.length < 4) {
    const item: ErrorLike =
      typeof current === "object"
        ? (current as ErrorLike)
        : { message: String(current) };
    chain.push(item);
    current = item.cause;
  }
  return chain;
}

function errorCode(chain: ErrorLike[]): string | number | undefined {
  for (const { status, code } of chain) {
    for (const value of [status, code]) {
      if (typeof value === "number") return value;
      if (typeof value === "string" && /^[\w.-]{1,40}$/.test(value)) {
        return value;
      }
    }
  }
  return undefined;
}

function hideEchoes(reply: string): string {
  try {
    return JSON.stringify(JSON.parse(reply), (key, value) =>
      ECHO_KEYS.has(key) ? "<ẩn>" : value,
    );
  } catch {
    return reply;
  }
}

export function logAiFailure(
  failure: AiFailure,
  env: Record<string, string | undefined> = process.env,
): void {
  try {
    const { scope, step, kind, startedAt, finishReason, blockReason } = failure;
    const chain = errorChain(failure.error);
    const record: Record<string, unknown> = {
      scope,
      step,
      kind,
      error: chain.map((e) => e.name).filter(Boolean)[0],
      code: errorCode(chain),
      finishReason,
      blockReason,
      ms: startedAt === undefined ? undefined : Date.now() - startedAt,
    };

    if (env.NODE_ENV !== "production") {
      const hidden = [
        [env.GEMINI_API_KEY, "<khóa>"],
        ...(failure.secrets ?? []).map((s) => [s.trim(), "<câu nhập>"]),
      ];
      const clean = (text: string) =>
        hidden.reduce(
          (out, [value, mask]) =>
            value
              ? out
                  .replaceAll(value, mask!)
                  .replaceAll(JSON.stringify(value).slice(1, -1), mask!)
              : out,
          // Lỗi database của Drizzle kèm tham số câu lệnh, có thể chứa dữ liệu người dùng.
          text.replace(/\bparams:[\s\S]*?(?=\n\s+at |$)/g, "params: <ẩn>"),
        );
      if (chain.length) {
        record.message = chain
          .map((e) => clean(String(e.message ?? "")))
          .join(" <- ");
        const stack = chain[0].stack;
        if (typeof stack === "string") record.stack = clean(stack);
      }
      if (failure.reply) {
        const reply = scope.startsWith("assistant.")
          ? hideEchoes(failure.reply)
          : failure.reply;
        record.reply = clean(reply).slice(0, REPLY_LIMIT);
      }
    }

    console.error("[ai]", JSON.stringify(record));
  } catch {
    // Ghi log không được làm hỏng luồng chính.
  }
}
