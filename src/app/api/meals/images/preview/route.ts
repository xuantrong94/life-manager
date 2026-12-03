import {
  allowPreviewHit,
  checkImageRobots,
  RECIPE_IMAGE_MAX_BYTES,
  verifyImageToken,
} from "@/features/meals/images";
import { requireUser } from "@/lib/auth";
import { fetchPublicImage } from "@/lib/safe-fetch";

const PREVIEW_TIMEOUT_MS = 10_000;

/** Tải hộ ảnh xem trước ở bản nháp lấy từ link (đã ký HMAC), không lưu DB, chống SSRF và giới hạn tần suất. */
export async function GET(request: Request) {
  let user: Awaited<ReturnType<typeof requireUser>>;
  try {
    user = await requireUser();
  } catch {
    return new Response(null, { status: 401 });
  }

  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";
  const targetUrl = verifyImageToken(user.id, token);
  if (!targetUrl) {
    return new Response(null, { status: 403 });
  }

  if (!allowPreviewHit(user.id)) {
    return new Response(null, { status: 429 });
  }

  const signal = AbortSignal.timeout(PREVIEW_TIMEOUT_MS);
  const res = await fetchPublicImage(targetUrl, {
    signal,
    maxBytes: RECIPE_IMAGE_MAX_BYTES,
    allow: (u) => checkImageRobots(u, signal),
  });

  if (!res.ok) {
    const status = res.reason === "blocked" || res.reason === "denied" ? 403 : 502;
    return new Response(null, { status });
  }

  return new Response(new Uint8Array(res.body), {
    status: 200,
    headers: {
      "Content-Type": res.mime,
      "Content-Length": String(res.body.length),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=300",
    },
  });
}
