"use client";

import { CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo, notifyOffline } from "@/lib/notify";
import {
  removePushSubscriptionAction,
  savePushSubscriptionAction,
  sendTestPushAction,
} from "../actions";
import type { PushDevice } from "../queries";
import {
  currentSubscription,
  detectPushEnv,
  endpointKeyOf,
  subscribeThisDevice,
} from "../webpush-client";

type View = "load" | "nocfg" | "unsupported" | "ios" | "denied" | "off" | "on";

const LINK_BUTTON =
  "cursor-pointer text-sm text-ink-secondary underline underline-offset-2 hover:text-ink-primary disabled:cursor-not-allowed disabled:opacity-50";

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(iso));
}

/** Thẻ Web Push: bật/tắt trên thiết bị này, danh sách thiết bị khác, các trạng thái hỗ trợ (Story 9.2, FR-53). */
export function WebPushCard({
  devices,
  configured,
  publicKey,
}: {
  devices: (Omit<PushDevice, "createdAt"> & { createdAt: string })[];
  configured: boolean;
  publicKey: string | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [view, setView] = useState<View>("load");
  const [myKey, setMyKey] = useState<string | null>(null);
  const { blocked } = useRequireOnline(true);

  useEffect(() => {
    let cancelled = false;
    async function detect() {
      if (!configured) return setView("nocfg");
      const env = detectPushEnv();
      if (env === "ios-install") return setView("ios");
      if (env === "unsupported") return setView("unsupported");
      if (env === "denied") return setView("denied");
      const sub = await currentSubscription();
      const key = sub ? await endpointKeyOf(sub.endpoint) : null;
      if (cancelled) return;
      setMyKey(key);
      setView(key && devices.some((d) => d.key === key) ? "on" : "off");
    }
    void detect();
    return () => {
      cancelled = true;
    };
  }, [configured, devices]);

  function guard(run: () => void) {
    if (blocked) {
      notifyOffline();
      return;
    }
    run();
  }

  function enable() {
    guard(() =>
      startTransition(async () => {
        if (!publicKey) return;
        try {
          const sub = await subscribeThisDevice(publicKey);
          if (sub === "denied") {
            setView("denied");
            return;
          }
          const json = sub.toJSON();
          const res = await savePushSubscriptionAction({
            endpoint: sub.endpoint,
            p256dh: json.keys?.p256dh ?? "",
            auth: json.keys?.auth ?? "",
            userAgent: navigator.userAgent,
          });
          if (!res.ok) {
            notifyError(res.error.message);
            return;
          }
          router.refresh();
        } catch {
          notifyError(t("notifications.webpush.subscribeFailed"));
        }
      }),
    );
  }

  function remove(id: string, isHere: boolean) {
    guard(() =>
      startTransition(async () => {
        const res = await removePushSubscriptionAction(id);
        if (!res.ok) {
          notifyError(res.error.message);
          return;
        }
        if (isHere) {
          const sub = await currentSubscription();
          await sub?.unsubscribe();
          setMyKey(null);
        }
        router.refresh();
      }),
    );
  }

  function sendTest() {
    guard(() =>
      startTransition(async () => {
        const res = await sendTestPushAction();
        if (!res.ok) {
          notifyError(res.error.message);
          router.refresh();
          return;
        }
        notifyInfo(t("notifications.webpush.testSent"), { kind: "success" });
      }),
    );
  }

  const here = devices.find((d) => d.key === myKey);
  const others = devices.filter((d) => d.key !== myKey);

  return (
    <section
      aria-labelledby="notif-webpush-heading"
      className="WebPushCard rounded-card border border-hairline p-4"
    >
      <h2 id="notif-webpush-heading" className="mb-3 text-title text-ink-primary">
        {t("notifications.webpush.title")}
      </h2>
      {view === "load" ? (
        <p role="status" className="text-sm text-ink-secondary">
          {t("notifications.webpush.loading")}
        </p>
      ) : view === "nocfg" ? (
        <p className="text-sm text-ink-secondary">{t("notifications.webpush.notConfigured")}</p>
      ) : view === "unsupported" ? (
        <p className="text-sm text-ink-secondary">{t("notifications.webpush.unsupported")}</p>
      ) : view === "denied" ? (
        <p role="alert" className="text-sm text-danger">
          {t("notifications.webpush.denied")}
        </p>
      ) : view === "ios" ? (
        <div className="flex flex-col gap-2">
          <div role="status" className="rounded-control bg-card-yellow px-3 py-2 text-sm text-ink-primary">
            <p className="font-semibold">{t("notifications.webpush.iosTitle")}</p>
            <ol className="mt-2 list-decimal pl-5">
              <li>{t("notifications.webpush.iosStep1")}</li>
              <li>{t("notifications.webpush.iosStep2")}</li>
              <li>{t("notifications.webpush.iosStep3")}</li>
              <li>{t("notifications.webpush.iosStep4")}</li>
            </ol>
          </div>
          <p className="text-[0.8125rem] text-ink-secondary">{t("notifications.webpush.iosHint")}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {view === "off" ? (
            <>
              <Button
                type="button"
                className="w-full cursor-pointer"
                disabled={pending}
                onClick={enable}
              >
                {t("notifications.webpush.enable")}
              </Button>
              <p className="text-[0.8125rem] text-ink-secondary">
                {t("notifications.webpush.enableHint")}
              </p>
            </>
          ) : (
            <>
              <p
                role="status"
                className="flex items-center gap-2 rounded-control bg-card-green px-3 py-2 text-sm text-ink-primary"
              >
                <CheckCircle2
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-4 shrink-0 text-accent"
                />
                {t("notifications.webpush.enabled")}
              </p>
              <div className="flex gap-4">
                <button type="button" className={LINK_BUTTON} disabled={pending} onClick={sendTest}>
                  {t("notifications.webpush.sendTest")}
                </button>
                {here ? (
                  <button
                    type="button"
                    className={LINK_BUTTON}
                    disabled={pending}
                    onClick={() => remove(here.id, true)}
                  >
                    {t("notifications.webpush.disableHere")}
                  </button>
                ) : null}
              </div>
            </>
          )}
          {others.length > 0 ? (
            <div className="mt-2">
              <p className="text-[0.8125rem] text-ink-secondary">
                {t("notifications.webpush.otherDevices")}
              </p>
              <ul>
                {others.map((d) => (
                  <li
                    key={d.id}
                    className="flex items-center justify-between gap-3 border-t border-hairline py-2.5 text-sm first:mt-1"
                  >
                    <span className="min-w-0">
                      <span className="block text-ink-primary">{d.label}</span>
                      <span className="block text-[0.8125rem] text-ink-secondary">
                        {t("notifications.webpush.registeredOn").replace("{date}", formatDate(d.createdAt))}
                      </span>
                    </span>
                    <button
                      type="button"
                      className={LINK_BUTTON}
                      aria-label={`${t("notifications.webpush.disable")} ${d.label}`}
                      disabled={pending}
                      onClick={() => remove(d.id, false)}
                    >
                      {t("notifications.webpush.disable")}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
