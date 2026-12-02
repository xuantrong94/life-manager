"use client";

import {
  Check,
  ChevronLeft,
  Copy,
  MoreVertical,
  RefreshCw,
} from "lucide-react";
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

function GroupIcon({ group }: { group: ShoppingGroup }) {
  const url = `url(/icons/shopping/${group}.svg)`;
  return (
    <span
      aria-hidden="true"
      className="inline-block size-6 shrink-0 bg-ink-secondary"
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
    if (isRoomList && !canToggleBought(item.claimedBy, currentUserId, isRoomOwner)) {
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
      notifyInfo(
        t("meals.room.toasts.claimed").replace("{name}", item.name),
      );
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
      notifyInfo(
        t("meals.room.toasts.released").replace("{name}", item.name),
      );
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
      setDeletedMealCount(res.data.deletedMealCount);
      setUnapprovedMealCount(res.data.unapprovedMealCount);
      router.refresh();
      if (!removeStale && res.data.staleItems.length > 0) {
        setStaleConfirm(res.data.staleItems);
      } else {
        notifyInfo(t("meals.shopping.toasts.refreshed"));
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
      notifyInfo(t("meals.shopping.toasts.copied"));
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
      !isRoomList || canToggleBought(item.claimedBy, currentUserId, isRoomOwner);
    const isClaimedByMe = item.claimedBy === currentUserId;
    const showClaimBtn = isRoomList && !item.bought && canClaimItem(item.claimedBy);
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
        className="flex min-h-14 items-center gap-2.5 border-t border-hairline py-2"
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
            "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full disabled:opacity-50",
            !canTick && "opacity-45",
            FOCUS_RING_OFFSET,
          )}
        >
          <span
            className={cn(
              "grid size-6 place-items-center rounded-md border",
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

        <div className="flex min-w-0 flex-1 flex-col">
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
              <Badge variant="outline" className="text-xs">
                {t("meals.shopping.manualTag")}
              </Badge>
            ) : null}
            {claimChipText ? (
              <Badge
                variant="outline"
                className={cn(
                  "text-xs",
                  isClaimedByMe
                    ? "border-accent/50 bg-accent-soft text-accent"
                    : "border-field text-ink-secondary",
                )}
              >
                {claimChipText}
              </Badge>
            ) : null}
          </div>

          {item.bought && item.boughtQty !== null ? (
            <span className="text-[0.8125rem] text-ink-secondary">
              {t("meals.shopping.boughtQtyLabel").replace(
                "{qty}",
                formatShoppingQty(item.boughtQty, item.unit),
              )}
            </span>
          ) : qtyLabel ? (
            <span className="text-[0.8125rem] text-ink-secondary">
              {qtyLabel}
            </span>
          ) : null}

          {shortfall !== null ? (
            <span className="text-[0.8125rem] font-semibold text-domain-orange">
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
                  className="min-h-11 rounded-pill px-3 text-xs"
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
                  className="min-h-11 rounded-pill px-3 text-xs"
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
                "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary disabled:opacity-50",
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
    <div className="ShoppingListView mx-auto flex w-full max-w-[640px] flex-col gap-3">
      <Link
        href={shoppingPageHref(isRoomList ? "room" : "private")}
        className={cn(
          "inline-flex min-h-11 items-center gap-1 self-start text-[0.9375rem] text-ink-primary hover:underline",
          FOCUS_RING_OFFSET,
        )}
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
        <span>{t("meals.shopping.backLists")}</span>
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] wrap-anywhere text-ink-primary">
          {list.name}
        </h1>
        {isRoomList && room ? (
          <Badge
            variant="outline"
            className="border-accent/40 bg-accent-soft text-accent"
          >
            {room.name}
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-[0.8125rem] text-ink-secondary tabular-nums">
          {t("meals.shopping.progress")
            .replace("{bought}", String(boughtCount))
            .replace("{total}", String(totalCount))}
        </span>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-hairline">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {warningParts.length > 0 ? (
        <div
          role="status"
          className="rounded-lg border border-hairline bg-surface-subtle px-3 py-2 text-[0.8125rem] text-ink-primary"
        >
          {warningParts.join(" ")}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          requiresOnline
          disabled={pending}
          onClick={() => handleRefresh(false)}
          className="flex-1 sm:flex-none"
        >
          <RefreshCw aria-hidden="true" className="size-4" />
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
          className="flex-1 sm:flex-none"
        >
          <Copy aria-hidden="true" className="size-4" />
          <span>{t("meals.shopping.copy")}</span>
        </Button>
      </div>

      {/* Nhóm Cần mua */}
      {groupedToBuy.length === 0 ? (
        <p className="rounded-card border border-hairline bg-surface-subtle p-4 text-center text-sm text-ink-secondary">
          {t("meals.shopping.empty.noItems")}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {groupedToBuy.map(({ group, items }) => (
            <section
              key={group}
              className="flex flex-col rounded-card border border-hairline bg-surface-base px-3.5 py-2.5"
            >
              <h2 className="flex items-center gap-2 py-1.5 text-sm font-semibold text-ink-primary">
                <GroupIcon group={group} />
                <span>{t(`meals.shopping.groups.${group}` as const)}</span>
              </h2>
              <ul>{items.map(renderItemRow)}</ul>
            </section>
          ))}
        </div>
      )}

      {/* Nhóm Đã mua (gập được) */}
      {bought.length > 0 ? (
        <details
          open
          className="rounded-card border border-hairline bg-surface-base px-3.5 py-2"
        >
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-ink-primary">
            {t("meals.shopping.boughtHeading").replace(
              "{n}",
              String(bought.length),
            )}
          </summary>
          <ul>{bought.map(renderItemRow)}</ul>
        </details>
      ) : null}

      <Button
        type="button"
        variant="outline"
        requiresOnline
        onClick={() =>
          setItemSheet((s) => ({ open: true, item: null, key: s.key + 1 }))
        }
        className="w-full"
      >
        {t("meals.shopping.addItem")}
      </Button>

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
              className="flex-1"
              onClick={() => setStaleConfirm([])}
            >
              {t("meals.shopping.staleConfirm.keep")}
            </Button>
            <Button
              type="button"
              requiresOnline
              className="flex-1"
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
