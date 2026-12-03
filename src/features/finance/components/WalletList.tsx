"use client";

import {
  Banknote,
  CreditCard,
  EllipsisVertical,
  Eye,
  EyeOff,
  Landmark,
  Pencil,
  Plus,
  Wallet,
} from "lucide-react";
import { useState, useTransition } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  useOnline,
  useRequireOnline,
} from "@/components/shared/OnlineProvider";
import { StaggerItem } from "@/components/shared/StaggerItem";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { setWalletArchivedAction } from "@/features/finance/actions";
import {
  canArchiveWallet,
  type WalletKind,
  type WalletRecord,
} from "@/features/finance/logic";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo, notifyOffline } from "@/lib/notify";
import { WalletSheet } from "./WalletSheet";

type Props = {
  wallets: WalletRecord[];
};

const KIND_BG_CLASSES: Record<WalletKind, string> = {
  cash: "bg-card-green",
  bank: "bg-card-blue",
  other: "bg-card-purple",
};

function WalletKindIcon({ kind }: { kind: WalletKind }) {
  if (kind === "bank") {
    return (
      <Landmark aria-hidden="true" className="size-5" strokeWidth={1.75} />
    );
  }
  if (kind === "other") {
    return (
      <CreditCard aria-hidden="true" className="size-5" strokeWidth={1.75} />
    );
  }
  return <Banknote aria-hidden="true" className="size-5" strokeWidth={1.75} />;
}

/**
 * Danh sách Ví trên tab Ví của `/finance?tab=wallets` dựng trên shadcn Card và Button.
 * Chia nhóm đang hoạt động và Đã ẩn, chặn ẩn Ví hoạt động cuối cùng.
 */
export function WalletList({ wallets }: Props) {
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<WalletRecord | null>(null);
  const [, startTransition] = useTransition();
  const online = useOnline();
  const { blocked } = useRequireOnline();

  const activeWallets = wallets.filter((w) => w.archivedAt === null);
  const archivedWallets = wallets.filter((w) => w.archivedAt !== null);

  function handleToggleArchive(wallet: WalletRecord, nextArchived: boolean) {
    if (!online) {
      notifyOffline();
      return;
    }
    if (nextArchived && !canArchiveWallet(wallets, wallet.id)) {
      notifyError(t("finance.errors.cannotArchiveLastWallet"));
      return;
    }
    startTransition(async () => {
      const res = await setWalletArchivedAction({
        id: wallet.id,
        archived: nextArchived,
      });
      if (!res.ok) {
        notifyError(res.error.message || t("finance.toasts.saveFailed"));
        return;
      }
      const msgKey = nextArchived
        ? "finance.toasts.walletArchived"
        : "finance.toasts.walletRestored";
      notifyInfo(t(msgKey).replace("{name}", wallet.name));
    });
  }

  function renderWalletRow(wallet: WalletRecord, isArchived: boolean) {
    const kindLabel = t(`finance.wallets.kinds.${wallet.kind}` as const);
    const subline = isArchived
      ? `${kindLabel} · ${t("finance.archivedSuffix")}`
      : kindLabel;
    const canArchive = isArchived || canArchiveWallet(wallets, wallet.id);

    return (
      <li
        key={wallet.id}
        data-wallet-row={wallet.id}
        data-archived={isArchived ? "true" : undefined}
        className="flex min-h-[60px] items-center gap-3 py-2 pr-1.5 pl-4"
      >
        <span
          aria-hidden="true"
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-xl text-ink-primary",
            KIND_BG_CLASSES[wallet.kind],
          )}
        >
          <WalletKindIcon kind={wallet.kind} />
        </span>

        <Button
          type="button"
          variant="ghost"
          onClick={() => setEditing(wallet)}
          className="h-auto min-h-control min-w-0 flex-1 cursor-pointer flex-col items-start justify-center gap-0 rounded-control px-2 py-1 text-left font-normal hover:bg-surface-subtle"
        >
          <span
            className={cn(
              "block w-full truncate text-[0.9375rem] font-medium",
              isArchived ? "text-ink-secondary" : "text-ink-primary",
            )}
          >
            {wallet.name}
          </span>
          <span className="mt-0.5 block w-full truncate text-meta text-ink-secondary">
            {subline}
          </span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("finance.menu.optionsFor").replace(
                "{name}",
                wallet.name,
              )}
              className="size-control shrink-0 cursor-pointer rounded-full text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
            >
              <EllipsisVertical
                aria-hidden="true"
                className="size-5"
                strokeWidth={1.75}
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => setEditing(wallet)}>
              <Pencil
                aria-hidden="true"
                className="size-[18px] text-ink-secondary"
                strokeWidth={1.75}
              />
              <span>{t("finance.menu.edit")}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              aria-disabled={blocked || !canArchive || undefined}
              onSelect={(e) => {
                if (blocked) {
                  e.preventDefault();
                  notifyOffline();
                  return;
                }
                if (!canArchive) {
                  e.preventDefault();
                  notifyError(t("finance.errors.cannotArchiveLastWallet"));
                  return;
                }
                handleToggleArchive(wallet, !isArchived);
              }}
            >
              {isArchived ? (
                <Eye
                  aria-hidden="true"
                  className="size-[18px] text-ink-secondary"
                  strokeWidth={1.75}
                />
              ) : (
                <EyeOff
                  aria-hidden="true"
                  className="size-[18px] text-ink-secondary"
                  strokeWidth={1.75}
                />
              )}
              <span>
                {isArchived
                  ? t("finance.menu.restore")
                  : t("finance.menu.archive")}
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </li>
    );
  }

  return (
    <div data-wallet-list="" className="WalletList flex flex-col gap-4">
      {activeWallets.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title={t("finance.wallets.emptyTitle")}
          message={t("finance.wallets.emptyMessage")}
          titleAs="h2"
          action={
            <Button
              type="button"
              requiresOnline
              onClick={() => setAddOpen(true)}
              className="cursor-pointer"
            >
              <Plus aria-hidden="true" strokeWidth={2} />
              <span>{t("finance.wallets.addButton")}</span>
            </Button>
          }
        />
      ) : (
        <StaggerItem index={0}>
          <Card className="gap-0 overflow-hidden py-0">
            <ul className="divide-y divide-hairline">
              {activeWallets.map((w) => renderWalletRow(w, false))}
            </ul>
          </Card>
        </StaggerItem>
      )}

      {archivedWallets.length > 0 ? (
        <StaggerItem index={1}>
          <div>
            <h2 className="mb-2 text-[0.8125rem] font-semibold tracking-wide text-ink-secondary">
              {t("finance.archivedSection")}
            </h2>
            <Card className="gap-0 overflow-hidden py-0">
              <ul className="divide-y divide-hairline">
                {archivedWallets.map((w) => renderWalletRow(w, true))}
              </ul>
            </Card>
          </div>
        </StaggerItem>
      ) : null}

      {activeWallets.length > 0 ? (
        <Button
          type="button"
          variant="outline"
          requiresOnline
          onClick={() => setAddOpen(true)}
          className="h-control-lg w-full cursor-pointer rounded-pill border-field text-[0.9375rem] font-semibold"
        >
          <Plus aria-hidden="true" strokeWidth={2} />
          <span>{t("finance.wallets.addButton")}</span>
        </Button>
      ) : null}

      <WalletSheet
        open={addOpen}
        onOpenChange={setAddOpen}
        existingWallets={wallets}
      />

      <WalletSheet
        open={Boolean(editing)}
        onOpenChange={(next) => {
          if (!next) setEditing(null);
        }}
        wallet={editing}
        existingWallets={wallets}
      />
    </div>
  );
}
