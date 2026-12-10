import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { runNotifications } from "@/features/notifications/engine";

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = req.headers.get("authorization") ?? "";
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function handle(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const summary = await runNotifications();
  return NextResponse.json({ ok: true, ...summary });
}

/** Bộ kích hoạt ngoài (GitHub Actions cron) gọi route này theo giờ (FR-52). */
export const GET = handle;
export const POST = handle;
