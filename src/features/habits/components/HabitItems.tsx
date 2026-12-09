"use client";

import {
  EllipsisVertical,
  ListTodo,
  Pencil,
  Plus,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { ChevronToggle } from "@/components/shared/motion-icons";
import {
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  deleteHabitItemAction,
  restoreHabitItemAction,
  setHabitItemStatusAction,
} from "@/features/habits/actions";
import {
  groupHabitItems,
  HABIT_ITEM_STATUSES,
  type HabitItem,
  type HabitItemStatus,
  isHabitItemOverdue,
} from "@/features/habits/logic";
import { formatWeekdayDayMonth } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyOffline, notifyUndo } from "@/lib/notify";
import { HabitItemSheet } from "./HabitItemSheet";

type Props = {
  habitId: string;
  items: HabitItem[];
  /** Hôm nay theo múi giờ người dùng. */
  today: string;
};

type Change =
  | { type: "status"; id: string; status: HabitItemStatus }
  | { type: "remove"; id: string };

/** Ngày hạn; khác năm hiện tại thì ghi thêm năm. */
function formatDue(date: string, today: string): string {
  const text = formatWeekdayDayMonth(date);
  const year = date.slice(0, 4);
  return year === today.slice(0, 4) ? text : `${text}/${year}`;
}

/** Thẻ Bài tập của Thói quen mẫu Học tập (Story 4.5, FR-30). */
export function HabitItems({ habitId, items, today }: Props) {
  const [shown, applyChange] = useOptimistic(
    items,
    (current, change: Change) =>
      change.type === "remove"
        ? current.filter((item) => item.id !== change.id)
        : current.map((item) =>
            item.id === change.id ? { ...item, status: change.status } : item,
          ),
  );
  const [sheet, setSheet] = useState<{
    open: boolean;
    item: HabitItem | null;
  }>({ open: false, item: null });
  const [, startTransition] = useTransition();
  const { blocked } = useRequireOnline();
  /** Phần tử cần nhận lại tiêu điểm sau khi hàng chuyển nhóm hoặc bị gỡ. */
  const focusRef = useRef<string | null>(null);
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const selector = focusRef.current;
    if (!selector) return;
    focusRef.current = null;
    // Menu trả tiêu điểm về nút cũ trước; đợi một nhịp rồi mới chuyển.
    setTimeout(
      () => rootRef.current?.querySelector<HTMLElement>(selector)?.focus(),
      0,
    );
  }, [shown]);

  const { open, done } = groupHabitItems(shown);

  function changeStatus(item: HabitItem, status: HabitItemStatus) {
    if (blocked) {
      notifyOffline();
      return;
    }
    if (status === item.status) return;
    focusRef.current = `[data-item-status="${item.id}"]`;
    startTransition(async () => {
      applyChange({ type: "status", id: item.id, status });
      try {
        const res = await setHabitItemStatusAction({ id: item.id, status });
        if (!res.ok) notifyError(res.error.message);
      } catch {
        notifyError(t("habits.items.toasts.saveFailed"));
      }
    });
  }

  function restore(id: string) {
    if (!navigator.onLine) {
      notifyOffline();
      return;
    }
    startTransition(async () => {
      try {
        const res = await restoreHabitItemAction({ id });
        if (!res.ok) notifyError(res.error.message);
      } catch {
        notifyError(t("habits.items.toasts.restoreFailed"));
      }
    });
  }

  function remove(item: HabitItem) {
    if (blocked) {
      notifyOffline();
      return;
    }
    focusRef.current = "[data-item-add]";
    startTransition(async () => {
      applyChange({ type: "remove", id: item.id });
      try {
        const res = await deleteHabitItemAction({ id: item.id });
        if (!res.ok) {
          notifyError(res.error.message);
          return;
        }
        notifyUndo(t("habits.items.toasts.deleted"), () => restore(item.id));
      } catch {
        notifyError(t("habits.items.toasts.saveFailed"));
      }
    });
  }

  const addButton = (variant: "default" | "outline") => (
    <Button
      type="button"
      variant={variant}
      requiresOnline
      data-item-add=""
      onClick={() => setSheet({ open: true, item: null })}
      // Chữ phóng to thì đệm ngang co lại để nhãn một dòng không làm tràn thẻ.
      className="cursor-pointer px-[clamp(0.375rem,calc(32px-1rem),1rem)] text-[0.9375rem]"
    >
      <Plus aria-hidden="true" strokeWidth={2} />
      <span>{t("habits.items.addButton")}</span>
    </Button>
  );

  const row = (item: HabitItem) => {
    const overdue = isHabitItemOverdue(item, today);
    const statusText = t(`habits.items.statuses.${item.status}` as const);
    return (
      <li
        key={item.id}
        className="flex items-start gap-2 border-t border-hairline pt-2.5"
      >
        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
          <p className="max-w-full font-semibold wrap-anywhere text-ink-primary">
            {item.title}
          </p>
          {overdue && item.dueDate ? (
            <p className="flex items-start gap-1 text-[0.8125rem] font-semibold text-danger">
              <TriangleAlert
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0"
                strokeWidth={2}
              />
              <span>
                {t("habits.items.overdue").replace(
                  "{date}",
                  formatDue(item.dueDate, today),
                )}
              </span>
            </p>
          ) : (
            <p className="text-[0.8125rem] text-ink-secondary">
              {item.dueDate
                ? t("habits.items.due").replace(
                    "{date}",
                    formatDue(item.dueDate, today),
                  )
                : t("habits.items.noDue")}
            </p>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                data-item-status={item.id}
                aria-label={t("habits.items.statusFor")
                  .replace("{title}", item.title)
                  .replace("{status}", statusText)}
                className="min-h-control cursor-pointer gap-1.5 px-4 text-[0.9375rem] font-normal [&_svg]:size-4"
              >
                {statusText}
                <ChevronToggle />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuRadioGroup
                value={item.status}
                onValueChange={(v) => changeStatus(item, v as HabitItemStatus)}
              >
                {HABIT_ITEM_STATUSES.map((status) => (
                  <DropdownMenuRadioItem key={status} value={status}>
                    {t(`habits.items.statuses.${status}` as const)}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              data-item-menu={item.id}
              aria-label={t("habits.items.optionsFor").replace(
                "{title}",
                item.title,
              )}
              className="grid size-control shrink-0 cursor-pointer place-items-center rounded-full text-ink-secondary outline-none hover:bg-surface-subtle hover:text-ink-primary focus-visible:ring-2 focus-visible:ring-accent"
            >
              <EllipsisVertical
                aria-hidden="true"
                className="size-5"
                strokeWidth={1.75}
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => setSheet({ open: true, item })}>
              <Pencil
                aria-hidden="true"
                className="size-[18px] text-ink-secondary"
                strokeWidth={1.75}
              />
              <span>{t("habits.items.edit")}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="danger"
              aria-disabled={blocked || undefined}
              onSelect={() => remove(item)}
            >
              <Trash2
                aria-hidden="true"
                className="size-[18px]"
                strokeWidth={1.75}
              />
              <span>{t("habits.items.delete")}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </li>
    );
  };

  return (
    <section
      ref={rootRef}
      className="HabitItems flex flex-col gap-2.5 rounded-card border border-hairline bg-surface-base p-[clamp(0.25rem,calc(30px-1rem),0.875rem)]"
    >
      <div className="flex min-h-control-lg flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-ink-primary">
          {t("habits.items.title")}
        </h2>
        {shown.length > 0 ? addButton("outline") : null}
      </div>
      {shown.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title={t("habits.items.emptyTitle")}
          message={t("habits.items.emptyMessage")}
          action={addButton("default")}
        />
      ) : null}
      {open.length > 0 ? (
        <ul className="flex flex-col gap-2.5">{open.map(row)}</ul>
      ) : null}
      {done.length > 0 ? (
        <>
          <h3 className="text-[0.8125rem] font-semibold text-ink-secondary">
            {t("habits.items.doneGroup").replace("{n}", String(done.length))}
          </h3>
          <ul className="flex flex-col gap-2.5">{done.map(row)}</ul>
        </>
      ) : null}
      <HabitItemSheet
        open={sheet.open}
        onOpenChange={(next) => setSheet((s) => ({ ...s, open: next }))}
        habitId={habitId}
        item={sheet.item}
        // Sửa thì về nút ⋯ của hàng (hàng có thể đã chuyển nhóm); thêm thì về nút Thêm.
        fallbackFocus={() =>
          rootRef.current?.querySelector<HTMLElement>(
            sheet.item
              ? `[data-item-menu="${sheet.item.id}"]`
              : "[data-item-add]",
          ) ?? null
        }
      />
    </section>
  );
}
