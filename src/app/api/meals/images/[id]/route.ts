import { getRecipeImage } from "@/features/meals/queries";
import { requireUser } from "@/lib/auth";

/** Trả ảnh đã lưu của công thức (ảnh gốc hoặc bản thu nhỏ `?size=thumb`). Cần đăng nhập; ẩn ảnh công thức đã xóa với người khác người tạo. */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  let user: Awaited<ReturnType<typeof requireUser>>;
  try {
    user = await requireUser();
  } catch {
    return new Response(null, { status: 401 });
  }

  const { id } = await context.params;
  const row = await getRecipeImage(user.id, id);
  if (!row) {
    return new Response(null, { status: 404 });
  }

  const url = new URL(request.url);
  const wantThumb = url.searchParams.get("size") === "thumb";
  const useThumb = wantThumb && row.thumb !== null;
  const body = useThumb ? row.thumb! : row.data;
  const contentType = useThumb ? "image/webp" : row.mime;

  return new Response(new Uint8Array(body), {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(body.length),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=86400",
    },
  });
}
