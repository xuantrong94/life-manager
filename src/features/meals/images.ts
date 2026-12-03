// Xử lý ảnh công thức ở máy chủ: ký HMAC đường dẫn nháp, tải ảnh an toàn, tạo bản thu nhỏ bằng sharp (Story 5.13).
import crypto from "node:crypto";
import sharp from "sharp";
import {
  type AllowedImageMime,
  fetchPublicImage,
  fetchPublicPage,
  IMAGE_MAX_BYTES,
  RECIPE_BOT_AGENT,
} from "@/lib/safe-fetch";
import { RECIPE_MAX_IMAGES, robotsAllows } from "./logic";

export const RECIPE_IMAGE_MAX_BYTES = IMAGE_MAX_BYTES; // 2 MB mỗi ảnh
export const RECIPE_TOTAL_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB mỗi công thức
const IMAGE_MAX_PIXELS = 25_000_000;
const THUMB_WIDTH = 320;
const DOWNLOAD_CONCURRENCY = 5;
const DOWNLOAD_TOTAL_TIMEOUT_MS = 25_000;
const ROBOTS_MAX_BYTES = 500 * 1024;
const TOKEN_TTL_MS = 2 * 60 * 60 * 1000; // 2 giờ

function hmacSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("Thiếu BETTER_AUTH_SECRET để ký đường dẫn ảnh.");
  }
  return "dev-recipe-image-hmac-secret";
}

type TokenPayload = {
  u: string; // userId
  r: string; // image url
  e: number; // expiresAt ms
};

/** Ký URL ảnh nguồn gắn với userId và hạn dùng để trình duyệt không tự chèn URL lạ. */
export function signImageToken(
  userId: string,
  url: string,
  nowMs = Date.now(),
): string {
  const payload: TokenPayload = { u: userId, r: url, e: nowMs + TOKEN_TTL_MS };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", hmacSecret())
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}

/** Kiểm chữ ký, người dùng và hạn dùng của token ảnh; hợp lệ trả về URL gốc, sai trả null. */
export function verifyImageToken(
  userId: string,
  token: string,
  nowMs = Date.now(),
): string | null {
  if (!token || typeof token !== "string") return null;
  const dot = token.indexOf(".");
  if (dot <= 0 || dot === token.length - 1) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto
    .createHmac("sha256", hmacSecret())
    .update(body)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (
    sigBuf.length !== expBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expBuf)
  ) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as Partial<TokenPayload>;
    if (
      typeof parsed.u !== "string" ||
      typeof parsed.r !== "string" ||
      typeof parsed.e !== "number"
    ) {
      return null;
    }
    if (parsed.u !== userId || parsed.e < nowMs) return null;
    return parsed.r;
  } catch {
    return null;
  }
}

/** Giới hạn tần suất xem trước ảnh theo người dùng để không biến route preview thành proxy mở. */
const previewHits = new Map<string, number[]>();
const PREVIEW_WINDOW_MS = 5 * 60 * 1000;
const PREVIEW_MAX_HITS = 120;

export function allowPreviewHit(userId: string, nowMs = Date.now()): boolean {
  const cutoff = nowMs - PREVIEW_WINDOW_MS;
  const list = (previewHits.get(userId) ?? []).filter((ts) => ts > cutoff);
  if (list.length >= PREVIEW_MAX_HITS) {
    previewHits.set(userId, list);
    return false;
  }
  list.push(nowMs);
  previewHits.set(userId, list);
  return true;
}

/** Kiểm robots.txt của máy chủ ảnh (có cache theo origin trong cùng đợt tải). */
export async function checkImageRobots(
  url: URL,
  signal: AbortSignal,
  cache?: Map<string, Promise<string | null>>,
): Promise<boolean> {
  const origin = url.origin;
  let robotsPromise = cache?.get(origin);
  if (!robotsPromise) {
    robotsPromise = (async () => {
      const res = await fetchPublicPage(new URL("/robots.txt", url).href, {
        signal,
        maxBytes: ROBOTS_MAX_BYTES,
      });
      if (!res.ok) return null;
      if (res.status >= 200 && res.status < 300) return res.body;
      if ([401, 403, 429].includes(res.status) || res.status >= 500) {
        return null;
      }
      return res.status >= 400 ? "" : null;
    })();
    cache?.set(origin, robotsPromise);
  }
  const body = await robotsPromise;
  if (body === null) return false;
  if (body === "") return true;
  return robotsAllows(body, url.pathname + url.search, RECIPE_BOT_AGENT);
}

export type ProcessedImage = {
  data: Buffer;
  thumb: Buffer;
  mime: AllowedImageMime;
  width: number;
  height: number;
  bytes: number;
};

/** Kiểm giải mã ảnh qua sharp (giới hạn số pixel đầu vào) và tạo bản thu nhỏ 320px WebP. */
export async function processImageBuffer(
  raw: Buffer,
  mime: AllowedImageMime,
): Promise<ProcessedImage | null> {
  try {
    const img = sharp(raw, { limitInputPixels: IMAGE_MAX_PIXELS });
    const meta = await img.metadata();
    if (
      !meta.width ||
      !meta.height ||
      meta.width <= 0 ||
      meta.height <= 0 ||
      !["jpeg", "png", "webp"].includes(meta.format ?? "")
    ) {
      return null;
    }
    const thumb = await sharp(raw, { limitInputPixels: IMAGE_MAX_PIXELS })
      .rotate()
      .resize({ width: THUMB_WIDTH, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
    return {
      data: raw,
      thumb,
      mime,
      width: meta.width,
      height: meta.height,
      bytes: raw.length,
    };
  } catch {
    return null;
  }
}

export type DownloadedImageBatch =
  | { ok: false; invalidToken: true }
  | {
      ok: true;
      /** Ánh xạ token -> ảnh đã xử lý thành công (token thiếu trong map nghĩa là tải thất bại hoặc vượt trần). */
      images: Map<string, ProcessedImage>;
      droppedCount: number;
    };

/**
 * Xác thực mọi token ảnh từ bản nháp, tải song song có trần ngoài transaction DB,
 * kiểm robots.txt + SSRF + magic bytes + sharp + trần 40 ảnh và 10 MB tổng.
 */
export async function downloadSignedImages(
  userId: string,
  tokens: string[],
  options: { existingCount?: number; existingBytes?: number } = {},
): Promise<DownloadedImageBatch> {
  const uniqueTokens = [...new Set(tokens)];
  const verified = new Map<string, string>();
  for (const token of uniqueTokens) {
    const url = verifyImageToken(userId, token);
    if (!url) return { ok: false, invalidToken: true };
    verified.set(token, url);
  }

  const images = new Map<string, ProcessedImage>();
  if (uniqueTokens.length === 0) {
    return { ok: true, images, droppedCount: 0 };
  }

  const signal = AbortSignal.timeout(DOWNLOAD_TOTAL_TIMEOUT_MS);
  const robotsCache = new Map<string, Promise<string | null>>();
  const rawResults = new Map<string, ProcessedImage | null>();

  let cursor = 0;
  async function worker() {
    while (cursor < uniqueTokens.length) {
      const idx = cursor;
      cursor += 1;
      const token = uniqueTokens[idx];
      const url = verified.get(token)!;
      if (signal.aborted) {
        rawResults.set(token, null);
        continue;
      }
      const res = await fetchPublicImage(url, {
        signal,
        maxBytes: RECIPE_IMAGE_MAX_BYTES,
        allow: (u) => checkImageRobots(u, signal, robotsCache),
      });
      if (!res.ok) {
        rawResults.set(token, null);
        continue;
      }
      const processed = await processImageBuffer(res.body, res.mime);
      rawResults.set(token, processed);
    }
  }

  const workerCount = Math.min(DOWNLOAD_CONCURRENCY, uniqueTokens.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));

  let usedCount = options.existingCount ?? 0;
  let usedBytes = options.existingBytes ?? 0;
  let droppedCount = 0;

  for (const token of uniqueTokens) {
    const item = rawResults.get(token) ?? null;
    if (!item) {
      droppedCount += 1;
      continue;
    }
    if (
      usedCount + 1 > RECIPE_MAX_IMAGES ||
      usedBytes + item.bytes > RECIPE_TOTAL_IMAGE_BYTES
    ) {
      droppedCount += 1;
      continue;
    }
    usedCount += 1;
    usedBytes += item.bytes;
    images.set(token, item);
  }

  return { ok: true, images, droppedCount };
}
