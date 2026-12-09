"use client";

import { Check, ChevronLeft, Copy, Info, MoreVertical } from "lucide-react";
import {
  ChevronToggle,
  RefreshSpin,
  Spinner,
} from "@/components/shared/motion-icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { useOnline } from "@/components/shared/OnlineProvider";
import { Badge } from "@/components/ui/badge";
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
import type { MyRoom } from "@/features/meals/access";
import {
  claimShoppingItemAction,
  deleteShoppingItemAction,
  refreshShoppingListAction,
  releaseShoppingItemAction,
  toggleShoppingItemAction,
} from "@/features/meals/actions";
import type {
  ShoppingItemRecord,
  ShoppingListDetail,
} from "@/features/meals/queries";
import {
  canClaimItem,
  canReleaseClaim,
  canToggleBought,
} from "@/features/meals/room";
import { shoppingPageHref } from "@/features/meals/schema";
import {
  formatShoppingQty,
  SHOPPING_GROUPS,
  type ShoppingGroup,
  shoppingToText,
} from "@/features/meals/shopping";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";
import { ShoppingItemSheet } from "./ShoppingItemSheet";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

function GroupIcon({ group }: { group: ShoppingGroup }) {
  const url = `url(/icons/shopping/${group}.svg)`;
  return (
    <span
      aria-hidden="true"
      className="inline-block size-5 shrink-0 bg-accent"
      style={{
        maskImage: url,
        WebkitMaskImage: url,
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
        maskSize: "contain",
        WebkitMaskSize: "contain",
      }}
    />
  );
}

type Props = {
  list: ShoppingListDetail;
  initialDeletedMealCount: number;
  initialUnapprovedMealCount: number;
  currentUserId: string;
  room: MyRoom | null;
};

/** Chi tiết Danh sách đi chợ: nhóm Cần mua có icon SVG theo token, nhóm Đã mua gập được, Cập nhật & Sao chép. */
export function ShoppingListView({
  list,
  initialDeletedMealCount,
  initialUnapprovedMealCount,
  currentUserId,
  room,
}: Props) {
  const isRoomList = list.roomId !== null;
  const isRoomOwner = Boolean(room?.isOwner);
  const router = useRouter();
  const online = useOnline();
  const [pending, startTransition] = useTransition();
  // Mỗi lần làm mới xong, icon xoay đúng một vòng.
  const [refreshTurns, setRefreshTurns] = useState(0);
  const [itemSheet, setItemSheet] = useState<{
    open: boolean;
    item: ShoppingItemRecord | null;
    key: number;
  }>({ open: false, item: null, key: 0 });
  const [staleConfirm, setStaleConfirm] = useState<
    { id: string; name: string }[]
  >([]);
  const [deletedMealCount, setDeletedMealCount] = useState(
    initialDeletedMealCount,
  );
  const [unapprovedMealCount, setUnapprovedMealCount] = useState(
    initialUnapprovedMealCount,
  );

  const toBuy = useMemo(
    () => list.items.filter((i) => !i.bought),
    [list.items],
  );
  const bought = useMemo(
    () => list.items.filter((i) => i.bought),
    [list.items],
  );

  const groupedToBuy = useMemo(() => {
    const map = new Map<ShoppingGroup, ShoppingItemRecord[]>();
    for (const item of toBuy) {
      const arr = map.get(item.group);
      if (arr) arr.push(item);
      else map.set(item.group, [item]);
    }
    return SHOPPING_GROUPS.map((g) => ({
      group: g,
      items: map.get(g) ?? [],
    })).filter((g) => g.items.length > 0);
  }, [toBuy]);

  const totalCount = list.items.length;
  const boughtCount = bought.length;
  const pct = totalCount > 0 ? Math.round((boughtCount / totalCount) * 100) : 0;

  function handleToggle(item: ShoppingItemRecord) {
    if (
      isRoomList &&
      !canToggleBought(item.claimedBy, currentUserId, isRoomOwner)
    ) {
      notifyInfo(
        item.claimedBy && item.claimedByName
          ? t("meals.room.claimedByOther").replace("{name}", item.claimedByName)
          : t("meals.room.onlyClaimerCanTick"),
      );
      return;
    }
    startTransition(async () => {
      const res = await toggleShoppingItemAction({
        itemId: item.id,
        bought: !item.bought,
      });
      if (!res.ok) {
        notifyError(res.error.message);
        return;
      }
      router.refresh();
    });
  }

  function handleClaim(item: ShoppingItemRecord) {
    startTransition(async () => {
      const res = await claimShoppingItemAction({ itemId: item.id });
      if (!res.ok) {
        notifyError(res.error.message);
        router.refresh();
        return;
      }
      notifyInfo(t("meals.room.toasts.claimed").replace("{name}", item.name));
      router.refresh();
    });
  }

  function handleRelease(item: ShoppingItemRecord) {
    startTransition(async () => {
      const res = await releaseShoppingItemAction({ itemId: item.id });
      if (!res.ok) {
        notifyError(res.error.message);
        router.refresh();
        return;
      }
      notifyInfo(t("meals.room.toasts.released").replace("{name}", item.name));
      router.refresh();
    });
  }

  function handleDeleteItem(item: ShoppingItemRecord) {
    startTransition(async () => {
      const res = await deleteShoppingItemAction({ itemId: item.id });
      if (!res.ok) {
        notifyError(res.error.message);
        return;
      }
      notifyInfo(
        t("meals.shopping.toasts.deletedItem").replace("{name}", item.name),
      );
      router.refresh();
    });
  }

  function handleRefresh(removeStale: boolean) {
    setStaleConfirm([]);
    startTransition(async () => {
      const res = await refreshShoppingListAction({
        listId: list.id,
        removeStale,
      });
      if (!res.ok) {
        notifyError(res.error.message);
        return;
      }
      setRefreshTurns((n) => n + 1);
      setDeletedMealCount(res.data.deletedMealCount);
      setUnapprovedMealCount(res.data.unapprovedMealCount);
      router.refresh();
      if (!removeStale && res.data.staleItems.length > 0) {
        setStaleConfirm(res.data.staleItems);
      } else {
        notifyInfo(t("meals.shopping.toasts.refreshed"), { kind: "updated" });
      }
    });
  }

  async function handleCopy() {
    const labels: Record<ShoppingGroup, string> = {
      vegetable: t("meals.shopping.groups.vegetable"),
      meat: t("meals.shopping.groups.meat"),
      seafood: t("meals.shopping.groups.seafood"),
      egg_dairy: t("meals.shopping.groups.egg_dairy"),
      staple: t("meals.shopping.groups.staple"),
      other: t("meals.shopping.groups.other"),
    };
    const text = shoppingToText(list.items, labels);
    if (!text) {
      notifyInfo(t("meals.shopping.toasts.nothingToCopy"));
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      notifyInfo(t("meals.shopping.toasts.copied"), { kind: "copied" });
    } catch {
      notifyError(t("meals.shopping.errors.failed"));
    }
  }

  const warningParts = [
    deletedMealCount > 0
      ? t("meals.shopping.warnings.deletedMeals").replace(
          "{n}",
          String(deletedMealCount),
        )
      : null,
    unapprovedMealCount > 0
      ? t("meals.shopping.warnings.unapprovedMeals").replace(
          "{n}",
          String(unapprovedMealCount),
        )
      : null,
  ].filter(Boolean);

  function renderItemRow(item: ShoppingItemRecord) {
    const qtyLabel = formatShoppingQty(item.qty, item.unit);
    const shortfall =
      item.bought &&
      item.qty !== null &&
      item.boughtQty !== null &&
      item.qty > item.boughtQty
        ? item.qty - item.boughtQty
        : null;
    const canTick =
      !isRoomList ||
      canToggleBought(item.claimedBy, currentUserId, isRoomOwner);
    const isClaimedByMe = item.claimedBy === currentUserId;
    const showClaimBtn =
      isRoomList && !item.bought && canClaimItem(item.claimedBy);
    const showReleaseBtn =
      isRoomList &&
      !item.bought &&
      canReleaseClaim(item.claimedBy, currentUserId, isRoomOwner);
    const claimChipText =
      isRoomList && item.claimedBy
        ? item.bought
          ? isClaimedByMe
            ? t("meals.room.myBoughtChip")
            : t("meals.room.boughtByChip").replace(
                "{name}",
                item.claimedByName ?? "",
              )
          : isClaimedByMe
            ? t("meals.room.myClaimChip")
            : t("meals.room.claimingChip").replace(
                "{name}",
                item.claimedByName ?? "",
              )
        : null;

    return (
      <li
        key={item.id}
        className="flex min-h-14 items-center gap-2.5 border-t border-hairline py-2.5 first:border-t-0"
      >
        <button
          type="button"
          role="checkbox"
          aria-checked={item.bought}
          aria-label={item.name}
          aria-disabled={!canTick || !online || pending}
          disabled={!online || pending}
          onClick={() => handleToggle(item)}
          className={cn(
            "grid size-control shrink-0 cursor-pointer place-items-center rounded-full disabled:opacity-50",
            !canTick && "opacity-45",
            FOCUS_RING_OFFSET,
          )}
        >
          <span
            className={cn(
              "grid size-6 place-items-center rounded-md border transition-colors",
              item.bought
                ? "border-accent bg-accent text-on-accent"
                : "border-field bg-surface-base",
            )}
          >
            {item.bought ? (
              <Check aria-hidden="true" className="size-4" strokeWidth={2.5} />
            ) : null}
          </span>
        </button>

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={cn(
                "text-[0.9375rem] font-semibold wrap-anywhere",
                item.bought
                  ? "text-ink-secondary line-through"
                  : "text-ink-primary",
              )}
            >
              {item.name}
            </span>
            {item.source === "manual" ? (
              <Badge className="bg-surface-subtle text-xs text-ink-secondary">
                {t("meals.shopping.manualTag")}
              </Badge>
            ) : null}
            {claimChipText ? (
              <Badge
                className={cn(
                  "text-xs",
                  isClaimedByMe
                    ? "bg-card-green text-ink-green"
                    : "bg-surface-subtle text-ink-secondary",
                )}
              >
                {claimChipText}
              </Badge>
            ) : null}
          </div>

          {item.bought && item.boughtQty !== null ? (
            <span className="text-meta tabular-nums text-ink-secondary">
              {t("meals.shopping.boughtQtyLabel").replace(
                "{qty}",
                formatShoppingQty(item.boughtQty, item.unit),
              )}
            </span>
          ) : qtyLabel ? (
            <span className="text-meta tabular-nums text-ink-secondary">
              {qtyLabel}
            </span>
          ) : null}

          {shortfall !== null ? (
            <span className="text-meta font-semibold tabular-nums text-ink-orange">
              {t("meals.shopping.shortfallLabel").replace(
                "{qty}",
                formatShoppingQty(shortfall, item.unit),
              )}
            </span>
          ) : null}

          {showClaimBtn || showReleaseBtn ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {showClaimBtn ? (
                <Button
                  type="button"
                  variant="outline"
                  requiresOnline
                  disabled={pending}
                  onClick={() => handleClaim(item)}
                  className="min-h-control cursor-pointer rounded-pill border-accent/40 bg-card-green px-3.5 text-xs text-ink-green hover:opacity-90"
                >
                  {t("meals.room.claimAction")}
                </Button>
              ) : null}
              {showReleaseBtn ? (
                <Button
                  type="button"
                  variant="outline"
                  requiresOnline
                  disabled={pending}
                  onClick={() => handleRelease(item)}
                  className="min-h-control cursor-pointer rounded-pill px-3.5 text-xs"
                >
                  {isClaimedByMe
                    ? t("meals.room.releaseAction")
                    : t("meals.room.ownerReleaseAction")}
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={t("meals.shopping.itemMenu").replace(
                "{name}",
                item.name,
              )}
              disabled={!online || pending}
              className={cn(
                "grid size-control shrink-0 cursor-pointer place-items-center rounded-full text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink-primary disabled:opacity-50",
                FOCUS_RING_OFFSET,
              )}
            >
              <MoreVertical aria-hidden="true" className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onSelect={() =>
                setItemSheet((s) => ({ open: true, item, key: s.key + 1 }))
              }
            >
              {t("meals.shopping.editItem")}
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="danger"
              onSelect={() => handleDeleteItem(item)}
            >
              {t("meals.shopping.deleteItem")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </li>
    );
  }

  return (
    <div className="ShoppingListView flex w-full flex-col gap-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Link
            href={shoppingPageHref(isRoomList ? "room" : "private")}
            className={cn(
              "inline-flex min-h-control items-center gap-1 self-start rounded-control pr-2.5 text-[0.9375rem] font-medium text-ink-primary transition-colors hover:bg-surface-subtle",
              FOCUS_RING_OFFSET,
            )}
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
            <span>{t("meals.shopping.backLists")}</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] wrap-anywhere text-ink-primary">
              {list.name}
            </h1>
            {isRoomList && room ? (
              <Badge className="bg-card-purple text-ink-purple">
                {room.name}
              </Badge>
            ) : null}
          </div>
          <FeedbackSlot />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            aria-busy={pending}
            type="button"
            variant="outline"
            requiresOnline
            disabled={pending}
            onClick={() => handleRefresh(false)}
            className="min-h-control cursor-pointer px-4 text-sm"
          >
            {pending ? (
              <Spinner size={16} />
            ) : (
              <RefreshSpin turns={refreshTurns} className="size-4" />
            )}
            <span>
              {pending
                ? t("meals.shopping.refreshing")
                : t("meals.shopping.refresh")}
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleCopy}
            className="min-h-control cursor-pointer px-4 text-sm"
          >
            <Copy aria-hidden="true" className="size-4" />
            <span>{t("meals.shopping.copy")}</span>
          </Button>
        </div>
      </header>

      {/* Thanh tiến độ tổng + nút chính Thêm món mua ngoài */}
      <section className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex flex-1 flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 text-sm font-semibold tabular-nums text-ink-green">
            <span>
              {t("meals.shopping.progress")
                .replace("{bought}", String(boughtCount))
                .replace("{total}", String(totalCount))}
            </span>
            <span>{pct}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-hairline">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <Button
          type="button"
          requiresOnline
          onClick={() =>
            setItemSheet((s) => ({ open: true, item: null, key: s.key + 1 }))
          }
          className="w-full shrink-0 cursor-pointer px-5 text-sm sm:w-auto"
        >
          {t("meals.shopping.addItem")}
        </Button>
      </section>

      {warningParts.length > 0 ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-card border border-hairline bg-card-orange px-4 py-3 text-meta text-ink-primary"
        >
          <Info
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-ink-orange"
          />
          <span>{warningParts.join(" ")}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Cột trái: Cần mua theo nhóm */}
        <div className="flex flex-col gap-3.5 lg:col-span-7">
          {groupedToBuy.length === 0 ? (
            <p className="rounded-card border border-dashed border-field bg-surface-subtle p-6 text-center text-sm text-ink-secondary">
              {t("meals.shopping.empty.noItems")}
            </p>
          ) : (
            groupedToBuy.map(({ group, items }) => (
              <section
                key={group}
                className="flex flex-col rounded-card border border-hairline bg-surface-base px-4 py-3"
              >
                <h2 className="flex items-center gap-2 pb-2 text-sm font-semibold text-accent">
                  <GroupIcon group={group} />
                  <span>{t(`meals.shopping.groups.${group}` as const)}</span>
                </h2>
                <ul>{items.map(renderItemRow)}</ul>
              </section>
            ))
          )}
        </div>

        {/* Cột phải: Đã mua (gập được) */}
        <div className="lg:col-span-5">
          {bought.length > 0 ? (
            <details
              open
              className="group rounded-card border border-hairline bg-surface-base px-4 py-3"
            >
              <summary
                className={cn(
                  "flex min-h-control cursor-pointer list-none items-center justify-between gap-2 rounded-control font-semibold text-ink-primary [&::-webkit-details-marker]:hidden",
                  FOCUS_RING_OFFSET,
                )}
              >
                <span>
                  {t("meals.shopping.boughtHeading").replace(
                    "{n}",
                    String(bought.length),
                  )}
                </span>
                <ChevronToggle className="size-4 shrink-0 text-ink-secondary" />
              </summary>
              <ul className="mt-1">{bought.map(renderItemRow)}</ul>
            </details>
          ) : null}
        </div>
      </div>

      <ShoppingItemSheet
        key={itemSheet.key}
        open={itemSheet.open}
        onOpenChange={(open) => setItemSheet((s) => ({ ...s, open }))}
        listId={list.id}
        item={itemSheet.item}
        onSaved={() => router.refresh()}
      />

      <Dialog
        open={staleConfirm.length > 0}
        onOpenChange={(open) => {
          if (!open) setStaleConfirm([]);
        }}
      >
        <DialogContent role="alertdialog">
          <DialogTitle>
            {t("meals.shopping.staleConfirm.title").replace(
              "{n}",
              String(staleConfirm.length),
            )}
          </DialogTitle>
          <DialogDescription>
            {t("meals.shopping.staleConfirm.body").replace(
              "{names}",
              staleConfirm.map((s) => s.name).join(", "),
            )}
          </DialogDescription>
          <div className="mt-1 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 cursor-pointer"
              onClick={() => setStaleConfirm([])}
            >
              {t("meals.shopping.staleConfirm.keep")}
            </Button>
            <Button
              type="button"
              requiresOnline
              className="flex-1 cursor-pointer"
              onClick={() => handleRefresh(true)}
            >
              {t("meals.shopping.staleConfirm.remove").replace(
                "{n}",
                String(staleConfirm.length),
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
