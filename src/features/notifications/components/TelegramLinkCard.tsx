"use client";

import { CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo, notifyOffline } from "@/lib/notify";
import {
  createTelegramLinkAction,
  sendTestNotificationAction,
  unlinkTelegramAction,
} from "../actions";
import type { ChannelView } from "../queries";

const POLL_MS = 3000;

const LINK_BUTTON =
  "cursor-pointer text-sm text-ink-secondary underline underline-offset-2 hover:text-ink-primary disabled:cursor-not-allowed disabled:opacity-50";

/** Thẻ Telegram: chưa liên kết, đang chờ Start, đã liên kết, bot bị chặn (Story 9.1, FR-52). */
export function TelegramLinkCard({
  channel,
  configured,
}: {
  channel: ChannelView;
  configured: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [url, setUrl] = useState<string | null>(null);
  const { blocked } = useRequireOnline(true);
  const waiting = channel.state === "waiting";
  // Liên kết lại từ trạng thái bị chặn: trạng thái chỉ đổi khi người dùng bấm Start.
  const polling = waiting || (channel.state === "blocked" && url !== null);

  // Chờ người dùng bấm Start trong Telegram: làm mới định kỳ để thấy "Đã liên kết".
  useEffect(() => {
    if (!polling) return;
    const id = setInterval(() => router.refresh(), POLL_MS);
    return () => clearInterval(id);
  }, [polling, router]);

  function guard(run: () => void) {
    if (blocked) {
      notifyOffline();
      return;
    }
    run();
  }

  function link() {
    guard(() =>
      startTransition(async () => {
        const res = await createTelegramLinkAction();
        if (!res.ok) {
          notifyError(res.error.message);
          return;
        }
        setUrl(res.data.url);
        window.open(res.data.url, "_blank", "noopener,noreferrer");
        router.refresh();
      }),
    );
  }

  function unlink() {
    guard(() =>
      startTransition(async () => {
        const res = await unlinkTelegramAction();
        if (!res.ok) {
          notifyError(res.error.message);
          return;
        }
        setUrl(null);
        router.refresh();
      }),
    );
  }

  function sendTest() {
    guard(() =>
      startTransition(async () => {
        const res = await sendTestNotificationAction();
        if (!res.ok) {
          notifyError(res.error.message);
          router.refresh();
          return;
        }
        notifyInfo(t("notifications.telegram.testSent"), { kind: "success" });
      }),
    );
  }

  return (
    <section
      aria-labelledby="notif-telegram-heading"
      className="TelegramLinkCard rounded-card border border-hairline p-4"
    >
      <h2
        id="notif-telegram-heading"
        className="mb-3 text-title text-ink-primary"
      >
        {t("notifications.telegram.title")}
      </h2>
      {!configured ? (
        <p className="text-sm text-ink-secondary">
          {t("notifications.telegram.notConfigured")}
        </p>
      ) : channel.state === "linked" ? (
        <div className="flex flex-col gap-2">
          <p
            role="status"
            className="flex items-center gap-2 rounded-control bg-card-green px-3 py-2 text-sm text-ink-primary"
          >
            <CheckCircle2
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-4 shrink-0 text-accent"
            />
            {t("notifications.telegram.linked")}
          </p>
          <div className="flex gap-4">
            <button
              type="button"
              className={LINK_BUTTON}
              disabled={pending}
              onClick={sendTest}
            >
              {t("notifications.telegram.sendTest")}
            </button>
            <button
              type="button"
              className={LINK_BUTTON}
              disabled={pending}
              onClick={unlink}
            >
              {t("notifications.telegram.unlink")}
            </button>
          </div>
        </div>
      ) : channel.state === "waiting" ? (
        <div className="flex flex-col gap-2">
          <p role="status" className="text-base text-ink-primary">
            {t("notifications.telegram.waiting")}
          </p>
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-control-lg w-full items-center justify-center rounded-control bg-accent px-4 text-sm font-semibold text-on-accent"
            >
              {t("notifications.telegram.reopen")}
            </a>
          ) : null}
          <p className="text-[0.8125rem] text-ink-secondary">
            {t("notifications.telegram.codeExpires")}{" "}
            <button
              type="button"
              className={LINK_BUTTON}
              disabled={pending}
              onClick={link}
            >
              {t("notifications.telegram.newCode")}
            </button>
          </p>
        </div>
      ) : channel.state === "blocked" ? (
        <div className="flex flex-col gap-2">
          <p role="alert" className="text-sm text-danger">
            {t("notifications.telegram.blocked")}
          </p>
          <Button
            type="button"
            className="w-full cursor-pointer"
            disabled={pending}
            onClick={link}
          >
            {t("notifications.telegram.relink")}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            className="w-full cursor-pointer"
            disabled={pending}
            onClick={link}
          >
            {t("notifications.telegram.link")}
          </Button>
          <p className="text-[0.8125rem] text-ink-secondary">
            {t("notifications.telegram.linkHint")}
          </p>
        </div>
      )}
    </section>
  );
}
