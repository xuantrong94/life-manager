import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { parseStartCommand } from "@/features/notifications/link";
import { consumeLinkCode } from "@/features/notifications/queries";
import {
  sendTelegramMessage,
  TELEGRAM_TEXT,
} from "@/features/notifications/telegram";

function secretOk(req: Request): boolean {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret) return false;
  const a = Buffer.from(req.headers.get("x-telegram-bot-api-secret-token") ?? "");
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Webhook của bot: nhận `/start <mã>` để gắn cuộc trò chuyện với tài khoản (FR-52). */
export async function POST(req: Request) {
  if (!secretOk(req)) return NextResponse.json({ ok: false }, { status: 401 });
  let update: unknown;
  try {
    update = await req.json();
  } catch {
    return NextResponse.json({ ok: true });
  }
  const msg = (update as { message?: { text?: unknown; chat?: { id?: unknown; type?: unknown } } })
    ?.message;
  const chatId = msg?.chat?.id;
  // Chỉ nhận chat riêng với bot, tránh gắn nhóm.
  if (
    (typeof chatId !== "number" && typeof chatId !== "string") ||
    msg?.chat?.type !== "private"
  ) {
    return NextResponse.json({ ok: true });
  }
  const cmd = parseStartCommand(msg?.text);
  if (cmd === null) return NextResponse.json({ ok: true });
  const chat = String(chatId);
  if (cmd === "bare") {
    await sendTelegramMessage(chat, TELEGRAM_TEXT.start());
    return NextResponse.json({ ok: true });
  }
  const userId = await consumeLinkCode(cmd, chat);
  await sendTelegramMessage(
    chat,
    userId ? TELEGRAM_TEXT.linkSuccess() : TELEGRAM_TEXT.linkFail(),
  );
  return NextResponse.json({ ok: true });
}
