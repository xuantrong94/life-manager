import { requireUser } from "@/lib/auth";
import { t } from "@/lib/i18n/vi";

/** Kết quả của mọi Server Action ghi dữ liệu (AD-2). `message` là chữ tiếng Việt cho người dùng. */
export type ActionResult<T> =
  { ok: true; data: T } | { ok: false; error: { message: string } };

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail(message: string): ActionResult<never> {
  return { ok: false, error: { message } };
}

type SessionUser = Awaited<ReturnType<typeof requireUser>>;

/**
 * Bước đầu của mọi Server Action (AD-1): lấy người dùng đã xác thực rồi chạy `fn`.
 * Chưa đăng nhập thì trả `{ ok: false }` tiếng Việt thay vì ném lỗi thô; lỗi khác để Next xử lý.
 */
export async function safeAction<T>(
  fn: (user: SessionUser) => Promise<ActionResult<T>>,
): Promise<ActionResult<T>> {
  let user: SessionUser;
  try {
    user = await requireUser();
  } catch (e) {
    // requireUser ném Error("UNAUTHENTICATED"); so khớp theo thông báo để không sửa auth.ts.
    if ((e as { message?: unknown } | null)?.message === "UNAUTHENTICATED") {
      return fail(t("common.errors.sessionExpired"));
    }
    throw e;
  }
  return fn(user);
}
