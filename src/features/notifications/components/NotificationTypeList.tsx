"use client";

import { useId, useState, useTransition } from "react";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo, notifyOffline } from "@/lib/notify";
import { setNotificationPrefAction, setQuietHoursAction } from "../actions";
import {
  getTypeDef,
  type NotificationOption,
  type NotificationType,
} from "../logic";
import type { PrefsView, TypePref } from "../queries";
import { NotificationSwitch } from "./NotificationSwitch";

const SELECT_CLASS =
  "h-control cursor-pointer rounded-control border border-field bg-surface-base px-2 text-sm text-ink-primary disabled:cursor-not-allowed disabled:opacity-50";

const CARD = "rounded-card border border-hairline p-4";

function optionText(type: NotificationType, value: NotificationOption): string {
  if (type === "event_upcoming" || type === "todo_time") {
    if (value === 0) return t("notifications.types.leadNow");
    return value === 60
      ? t("notifications.types.leadHour")
      : t("notifications.types.leadOption").replace("{n}", String(value));
  }
  return String(value);
}

type TypeKey = `notifications.types.${NotificationType}.${"label" | "description" | "optionLabel"}`;
const key = (type: NotificationType, part: "label" | "description" | "optionLabel") =>
  `notifications.types.${type}.${part}` as TypeKey;

/** Danh mục loại thông báo (công tắc + tùy chọn, lưu ngay) và giờ yên lặng (Story 9.1, FR-52). */
export function NotificationTypeList({
  initial,
  linked,
}: {
  initial: PrefsView;
  linked: boolean;
}) {
  const [types, setTypes] = useState<TypePref[]>(initial.types);
  const [quiet, setQuiet] = useState(initial.quiet);
  const [, startTransition] = useTransition();
  const { blocked } = useRequireOnline(true);
  const uid = useId();

  function saveType(next: TypePref, prev: TypePref) {
    if (blocked) {
      notifyOffline();
      return;
    }
    setTypes((cur) => cur.map((x) => (x.type === next.type ? next : x)));
    startTransition(async () => {
      const res = await setNotificationPrefAction({
        type: next.type,
        enabled: next.enabled,
        option: next.option,
      });
      if (!res.ok) {
        setTypes((cur) => cur.map((x) => (x.type === prev.type ? prev : x)));
        notifyError(res.error.message);
        return;
      }
      notifyInfo(t("notifications.saved"), { kind: "success" });
    });
  }

  function saveQuiet(next: typeof quiet) {
    if (blocked) {
      notifyOffline();
      return;
    }
    const prev = quiet;
    setQuiet(next);
    startTransition(async () => {
      const res = await setQuietHoursAction(next);
      if (!res.ok) {
        setQuiet(prev);
        notifyError(res.error.message);
        return;
      }
      notifyInfo(t("notifications.saved"), { kind: "success" });
    });
  }

  return (
    <>
      <section
        aria-labelledby={`${uid}-types`}
        className={cn("NotificationTypeList", CARD)}
      >
        <h2 id={`${uid}-types`} className="mb-3 text-title text-ink-primary">
          {t("notifications.types.title")}
        </h2>
        <ul className="flex flex-col">
          {types.map((p) => {
            const def = getTypeDef(p.type);
            const selectId = `${uid}-${p.type}`;
            return (
              <li
                key={p.type}
                className="flex items-start justify-between gap-3 border-t border-hairline py-3 first:border-t-0 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-ink-primary">
                    {t(key(p.type, "label"))}
                  </p>
                  <p className="text-[0.8125rem] text-ink-secondary">
                    {t(key(p.type, "description"))}
                  </p>
                  <div
                    className={cn(
                      "mt-2 flex items-center gap-2 text-sm text-ink-secondary",
                      !p.enabled && "opacity-50",
                    )}
                  >
                    <span id={selectId}>{t(key(p.type, "optionLabel"))}</span>
                    <Select
                      value={String(p.option)}
                      disabled={!p.enabled}
                      onValueChange={(raw) => {
                        const option =
                          def.optionKey === "leadMinutes" ? Number(raw) : raw;
                        saveType({ ...p, option }, p);
                      }}
                    >
                      <SelectTrigger aria-labelledby={selectId} size="sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {def.options.map((o) => (
                          <SelectItem key={o} value={String(o)}>
                            {optionText(p.type, o)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <NotificationSwitch
                  checked={p.enabled}
                  label={t(key(p.type, "label"))}
                  onCheckedChange={(enabled) => saveType({ ...p, enabled }, p)}
                />
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-[0.8125rem] text-ink-secondary">
          {linked
            ? t("notifications.types.hint")
            : t("notifications.types.noChannel")}
        </p>
      </section>
      <section
        aria-labelledby={`${uid}-quiet`}
        className={CARD}
      >
        <h2 id={`${uid}-quiet`} className="mb-3 text-title text-ink-primary">
          {t("notifications.quiet.title")}
        </h2>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold text-ink-primary">
              {t("notifications.quiet.label")}
            </p>
            <div
              className={cn(
                "mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-secondary",
                !quiet.enabled && "opacity-50",
              )}
            >
              <label htmlFor={`${uid}-qs`}>{t("notifications.quiet.from")}</label>
              <input
                id={`${uid}-qs`}
                type="time"
                className={SELECT_CLASS}
                disabled={!quiet.enabled}
                value={quiet.start}
                onChange={(e) =>
                  e.target.value && saveQuiet({ ...quiet, start: e.target.value })
                }
              />
              <label htmlFor={`${uid}-qe`}>{t("notifications.quiet.to")}</label>
              <input
                id={`${uid}-qe`}
                type="time"
                className={SELECT_CLASS}
                disabled={!quiet.enabled}
                value={quiet.end}
                onChange={(e) =>
                  e.target.value && saveQuiet({ ...quiet, end: e.target.value })
                }
              />
            </div>
          </div>
          <NotificationSwitch
            checked={quiet.enabled}
            label={t("notifications.quiet.label")}
            onCheckedChange={(enabled) => saveQuiet({ ...quiet, enabled })}
          />
        </div>
        <p className="mt-3 text-[0.8125rem] text-ink-secondary">
          {t("notifications.quiet.hint")}
        </p>
      </section>
    </>
  );
}
