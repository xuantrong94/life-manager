"use client";

import {
  ChevronLeft,
  Info,
  MoreVertical,
  ShoppingBasket,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { useOnline } from "@/components/shared/OnlineProvider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MealScope, MyRoom } from "@/features/meals/access";
import {
  deleteShoppingListAction,
  renameShoppingListAction,
  restoreShoppingListAction,
} from "@/features/meals/actions";
import type { ShoppingListSummary } from "@/features/meals/queries";
import { planPageHref, shoppingPageHref } from "@/features/meals/schema";
import { SHOPPING_MAX_LISTS } from "@/features/meals/shopping";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo, notifyUndo } from "@/lib/notify";
import { ScopeSwitch } from "./ScopeSwitch";
import { ShoppingListSheet } from "./ShoppingListSheet";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

function shortRange(from: string, to: string): string {
  const [, m1, d1] = from.split("-").map(Number);
  const [, m2, d2] = to.split("-").map(Number);
  if (from === to) return `${d1}/${m1}`;
  return `${d1}/${m1} – ${d2}/${m2}`;
}

type Props = {
  lists: readonly ShoppingListSummary[];
  hasAnyApprovedPlan: boolean;
  today: string;
  scope: MealScope;
  room: MyRoom | null;
  requestedRoomMissing: boolean;
};

/** Trang /meals/shopping: liệt kê các Danh sách đi chợ (tối đa 10), tạo mới, đổi tên, xóa có Hoàn tác 6 giây. */
export function ShoppingListsView({
  lists,
  hasAnyApprovedPlan,
  today,
  scope,
  room,
  requestedRoomMissing,
}: Props) {
  const router = useRouter();
  const online = useOnline();
  const [pending, startTransition] = useTransition();
  const [createSheet, setCreateSheet] = useState({ open: false, key: 0 });
  const [renameTarget, setRenameTarget] = useState<ShoppingListSummary | null>(
    null,
  );
  const [renameText, setRenameText] = useState("");

  function handleRename() {
    if (!renameTarget) return;
    const target = renameTarget;
    setRenameTarget(null);
    startTransition(async () => {
      const res = await renameShoppingListAction({
        listId: target.id,
        name: renameText,
      });
      if (!res.ok) {
        notifyError(res.error.message);
        return;
      }
      notifyInfo(t("meals.shopping.toasts.renamed"), { kind: "updated" });
      router.refresh();
    });
  }

  function handleDelete(list: ShoppingListSummary) {
    startTransition(async () => {
      const res = await deleteShoppingListAction({ listId: list.id });
      if (!res.ok) {
        notifyError(res.error.message);
        return;
      }
      const snapshot = res.data.snapshot;
      router.refresh();
      notifyUndo(
        t("meals.shopping.toasts.deletedList").replace("{name}", list.name),
        () => {
          startTransition(async () => {
            const undoRes = await restoreShoppingListAction(snapshot);
            if (!undoRes.ok) {
              notifyError(undoRes.error.message);
              return;
            }
            notifyInfo(t("meals.shopping.toasts.restoredList"), {
              kind: "undone",
            });
            router.refresh();
          });
        },
      );
    });
  }

  const createDisabled =
    lists.length >= SHOPPING_MAX_LISTS || !hasAnyApprovedPlan;

  return (
    <div className="ShoppingListsView flex w-full flex-col gap-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Link
            href="/meals"
            className={cn(
              "inline-flex min-h-control items-center gap-1 self-start rounded-control pr-2.5 text-[0.9375rem] font-medium text-ink-primary transition-colors hover:bg-surface-subtle",
              FOCUS_RING_OFFSET,
            )}
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
            <span>{t("meals.shopping.backMeals")}</span>
          </Link>
          <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] text-ink-primary">
            {t("meals.shopping.title")}
          </h1>
          <FeedbackSlot />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            asChild
            variant="outline"
            className="min-h-control rounded-pill px-4 text-sm"
          >
            <Link href="/meals/room">
              <Users aria-hidden="true" className="size-4" />
              <span>
                {room ? t("meals.room.manageRoom") : t("meals.room.openRoom")}
              </span>
            </Link>
          </Button>
          {lists.length > 0 ? (
            <Button
              type="button"
              requiresOnline
              disabled={createDisabled}
              onClick={() =>
                setCreateSheet((s) => ({ open: true, key: s.key + 1 }))
              }
              className="cursor-pointer px-5 text-sm"
            >
              {t("meals.shopping.createButton")}
            </Button>
          ) : null}
        </div>
      </header>

      <ScopeSwitch
        scope={scope}
        hasRoom={Boolean(room)}
        roomName={room?.name}
        privateHref={shoppingPageHref("private")}
        roomHref={shoppingPageHref("room")}
        className="self-start"
      />

      {requestedRoomMissing ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-hairline bg-surface-subtle px-4 py-3.5"
        >
          <div className="flex min-w-0 items-start gap-2.5">
            <Info
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-accent"
            />
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-semibold text-ink-primary">
                {t("meals.room.noRoomBannerTitle")}
              </p>
              <p className="text-meta text-ink-secondary">
                {t("meals.room.noRoomBannerBody")}
              </p>
            </div>
          </div>
          <Button
            asChild
            variant="outline"
            className="min-h-control rounded-pill px-4 text-sm"
          >
            <Link href="/meals/room">{t("meals.room.noRoomBannerCta")}</Link>
          </Button>
        </div>
      ) : null}

      {lists.length === 0 ? (
        !hasAnyApprovedPlan ? (
          <EmptyState
            icon={ShoppingBasket}
            title={t("meals.shopping.empty.noApprovedTitle")}
            message={t("meals.shopping.empty.noApprovedMessage")}
            titleAs="h2"
            action={
              <Button asChild>
                <Link href={planPageHref({ scope }, today)}>
                  {t("meals.shopping.empty.openPlan")}
                </Link>
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={ShoppingBasket}
            title={t("meals.shopping.empty.noListsTitle")}
            message={t("meals.shopping.empty.noListsMessage")}
            titleAs="h2"
            action={
              <Button
                type="button"
                requiresOnline
                onClick={() =>
                  setCreateSheet((s) => ({ open: true, key: s.key + 1 }))
                }
                className="cursor-pointer"
              >
                {t("meals.shopping.createButton")}
              </Button>
            }
          />
        )
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {lists.map((list) => {
              const pct =
                list.totalItems > 0
                  ? Math.round((list.boughtItems / list.totalItems) * 100)
                  : 0;
              return (
                <li
                  key={list.id}
                  className="relative flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-5 transition-colors hover:border-accent"
                >
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={`/meals/shopping/${list.id}`}
                      className={cn(
                        "flex min-w-0 flex-1 flex-col gap-1 rounded-control after:absolute after:inset-0 after:rounded-card",
                        FOCUS_RING_OFFSET,
                      )}
                    >
                      <span className="text-base font-semibold wrap-anywhere text-ink-primary">
                        {list.name}
                      </span>
                      <span className="text-meta tabular-nums text-ink-secondary">
                        {t("meals.shopping.listMeta")
                          .replace(
                            "{range}",
                            shortRange(list.dateFrom, list.dateTo),
                          )
                          .replace("{count}", String(list.totalItems))}
                      </span>
                    </Link>

                    <div className="flex shrink-0 items-center gap-1">
                      <span className="text-sm font-semibold tabular-nums text-ink-green">
                        {list.boughtItems}/{list.totalItems}
                      </span>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <button
                            type="button"
                            aria-label={t("meals.shopping.listMenu").replace(
                              "{name}",
                              list.name,
                            )}
                            disabled={!online || pending}
                            className={cn(
                              "relative z-10 grid size-control shrink-0 cursor-pointer place-items-center rounded-full text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink-primary disabled:opacity-50",
                              FOCUS_RING_OFFSET,
                            )}
                          >
                            <MoreVertical
                              aria-hidden="true"
                              className="size-4"
                            />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onSelect={() => {
                              setRenameTarget(list);
                              setRenameText(list.name);
                            }}
                          >
                            {t("meals.shopping.rename")}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant="danger"
                            onSelect={() => handleDelete(list)}
                          >
                            {t("meals.shopping.deleteList")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-hairline">
                      <div
                        className="h-full rounded-full bg-accent transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-meta tabular-nums text-ink-secondary">
                      {t("meals.shopping.progress")
                        .replace("{bought}", String(list.boughtItems))
                        .replace("{total}", String(list.totalItems))}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          {lists.length >= SHOPPING_MAX_LISTS ? (
            <p className="text-meta text-ink-secondary">
              {t("meals.shopping.errors.limitReached")}
            </p>
          ) : null}
        </>
      )}

      <ShoppingListSheet
        key={createSheet.key}
        open={createSheet.open}
        onOpenChange={(open) => setCreateSheet((s) => ({ ...s, open }))}
        scope={scope}
        today={today}
      />

      <Dialog
        open={renameTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRenameTarget(null);
        }}
      >
        <DialogContent>
          <DialogTitle>{t("meals.shopping.renameDialog.title")}</DialogTitle>
          <DialogDescription>{renameTarget?.name}</DialogDescription>
          <div className="flex flex-col gap-1.5 py-2">
            <Label htmlFor="rename-shopping-list">
              {t("meals.shopping.renameDialog.label")}
            </Label>
            <Input
              id="rename-shopping-list"
              type="text"
              value={renameText}
              maxLength={80}
              onChange={(e) => setRenameText(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 cursor-pointer"
              onClick={() => setRenameTarget(null)}
            >
              {t("meals.shopping.renameDialog.cancel")}
            </Button>
            <Button
              type="button"
              requiresOnline
              className="flex-1 cursor-pointer"
              onClick={handleRename}
            >
              {t("meals.shopping.renameDialog.save")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
