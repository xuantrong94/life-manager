"use client";

import {
  Copy,
  EllipsisVertical,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Wallet,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import {
  useOnline,
  useRequireOnline,
} from "@/components/shared/OnlineProvider";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { StaggerItem } from "@/components/shared/StaggerItem";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  copyBudgetsFromPreviousMonthAction,
  removeBudgetAction,
  setBudgetAction,
} from "@/features/finance/actions";
import {
  type BudgetRow,
  type CategoryRecord,
  describeBudget,
} from "@/features/finance/logic";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import {
  notifyError,
  notifyInfo,
  notifyOffline,
  notifyUndo,
} from "@/lib/notify";
import { BudgetSheet } from "./BudgetSheet";
import {
  CATEGORY_COLOR_BG_CLASSES,
  CATEGORY_ICON_COMPONENTS,
} from "./CategorySheet";

type Props = {
  month: string;
  totalBudget: BudgetRow | null;
  categoryBudgets: BudgetRow[];
  previousHasBudgets: boolean;
  categories: CategoryRecord[];
};

function BudgetItemMenu({
  row,
  month,
  onEdit,
}: {
  row: BudgetRow;
  month: string;
  onEdit: (target: BudgetRow) => void;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const online = useOnline();
  const { blocked } = useRequireOnline();

  function handleRemove() {
    if (!online) {
      notifyOffline();
      return;
    }
    startTransition(async () => {
      const res = await removeBudgetAction({
        month,
        categoryId: row.categoryId,
      });
      if (!res.ok) {
        notifyError(res.error.message || t("finance.toasts.saveFailed"));
        return;
      }
      router.refresh();
      notifyUndo(t("finance.budgets.toasts.removed"), () => {
        if (!navigator.onLine) {
          notifyOffline();
          return;
        }
        startTransition(async () => {
          const restored = await setBudgetAction({
            month: res.data.month,
            categoryId: res.data.categoryId,
            limitVnd: res.data.previousLimitVnd,
            allowArchivedRestore: true,
          });
          if (!restored.ok) {
            notifyError(
              restored.error.message || t("finance.toasts.restoreFailed"),
            );
            return;
          }
          router.refresh();
        });
      });
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("finance.menu.optionsFor").replace("{name}", row.name)}
          data-budget-menu={row.categoryId ?? "total"}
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
        <DropdownMenuItem onSelect={() => onEdit(row)}>
          <Pencil
            aria-hidden="true"
            className="size-[18px] text-ink-secondary"
            strokeWidth={1.75}
          />
          <span>{t("finance.budgets.editAction")}</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="danger"
          aria-disabled={blocked || undefined}
          onSelect={(e) => {
            if (blocked) {
              e.preventDefault();
              notifyOffline();
              return;
            }
            handleRemove();
          }}
        >
          <Trash2
            aria-hidden="true"
            className="size-[18px]"
            strokeWidth={1.75}
          />
          <span>{t("finance.budgets.removeAction")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Danh sách Ngân sách tháng trên `/finance?tab=budgets` dựng trên shadcn Card và Button:
 * thẻ Tổng ngân sách, thẻ danh sách hạn mức theo danh mục chi, hỗ trợ sao chép tháng trước và hoàn tác khi bỏ hạn mức.
 */
export function BudgetList({
  month,
  totalBudget,
  categoryBudgets,
  previousHasBudgets,
  categories,
}: Props) {
  const router = useRouter();
  const [setOpen, setSetOpen] = useState(false);
  const [editing, setEditing] = useState<BudgetRow | null>(null);
  const [isCopying, startCopyTransition] = useTransition();

  const hasAnyBudget = totalBudget !== null || categoryBudgets.length > 0;

  const existingCategoryIds = new Set(
    categoryBudgets
      .map((b) => b.categoryId)
      .filter((id): id is string => id !== null),
  );
  const firstUnsetCategory = categories.find(
    (c) =>
      c.kind === "expense" &&
      c.archivedAt === null &&
      !existingCategoryIds.has(c.id),
  );
  const defaultNewCategoryId =
    totalBudget === null ? null : (firstUnsetCategory?.id ?? null);

  function handleCopyFromPrev() {
    startCopyTransition(async () => {
      const res = await copyBudgetsFromPreviousMonthAction({ month });
      if (!res.ok) {
        notifyError(res.error.message);
        return;
      }
      if (res.data.copiedCount === 0) {
        notifyInfo(t("finance.budgets.toasts.nothingToCopy"));
        return;
      }
      notifyInfo(
        t("finance.budgets.toasts.copied").replace(
          "{count}",
          String(res.data.copiedCount),
        ),
      );
      router.refresh();
    });
  }

  return (
    <div data-budget-list="" className="BudgetList flex flex-col gap-4">
      {!hasAnyBudget ? (
        <EmptyState
          icon={Wallet}
          title={t("finance.budgets.emptyTitle")}
          message={t("finance.budgets.emptyMessage")}
          titleAs="h2"
          action={
            <div className="flex flex-col items-center gap-2 sm:flex-row sm:flex-wrap sm:justify-center">
              <Button
                type="button"
                requiresOnline
                data-budget-set-btn=""
                onClick={() => setSetOpen(true)}
                className="cursor-pointer"
              >
                <Plus aria-hidden="true" strokeWidth={2} />
                <span>{t("finance.budgets.setButton")}</span>
              </Button>
              {previousHasBudgets ? (
                <Button
                  type="button"
                  variant="outline"
                  requiresOnline
                  disabled={isCopying}
                  data-budget-copy-btn=""
                  onClick={handleCopyFromPrev}
                  className="cursor-pointer border-field"
                >
                  <Copy aria-hidden="true" strokeWidth={1.75} />
                  <span>{t("finance.budgets.copyFromPrevButton")}</span>
                </Button>
              ) : null}
            </div>
          }
        />
      ) : (
        <>
          {totalBudget ? (
            <StaggerItem index={0}>
              <section aria-label={totalBudget.name} data-budget-total-card="">
                <Card className="gap-2 bg-card-blue p-4">
                  {(() => {
                    const desc = describeBudget(totalBudget);
                    return (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-[1rem] font-semibold text-ink-primary">
                              {totalBudget.name}
                            </h2>
                            <span
                              data-budget-status={desc.over ? "over" : "within"}
                              className={cn(
                                "text-[0.875rem] tabular-nums",
                                desc.over
                                  ? "font-semibold text-danger"
                                  : "font-medium text-ink-secondary",
                              )}
                            >
                              <span aria-hidden="true">
                                {desc.statusShortText}
                              </span>
                              <span className="sr-only">
                                {desc.statusFullText}
                              </span>
                            </span>
                          </div>
                          <BudgetItemMenu
                            row={totalBudget}
                            month={month}
                            onEdit={(target) => setEditing(target)}
                          />
                        </div>
                        <div>
                          <span className="sr-only">{desc.ariaLabel}</span>
                          <ProgressBar
                            value={totalBudget.spentVnd}
                            max={totalBudget.limitVnd}
                            label={desc.spentShortText}
                          />
                        </div>
                      </>
                    );
                  })()}
                </Card>
              </section>
            </StaggerItem>
          ) : null}

          {categoryBudgets.length > 0 ? (
            <StaggerItem index={1}>
              <Card className="gap-0 overflow-hidden py-0">
                <ul
                  data-budget-category-list=""
                  className="divide-y divide-hairline"
                >
                  {categoryBudgets.map((row) => {
                    const IconComp =
                      CATEGORY_ICON_COMPONENTS[row.icon] ?? Sparkles;
                    const bgClass =
                      CATEGORY_COLOR_BG_CLASSES[row.color] ?? "bg-card-green";
                    const desc = describeBudget(row);

                    return (
                      <li
                        key={row.id}
                        data-budget-row={row.categoryId ?? "total"}
                        className="flex min-h-[72px] items-center gap-3 py-3 pr-1.5 pl-4"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "grid size-10 shrink-0 place-items-center rounded-xl text-ink-primary",
                            bgClass,
                          )}
                        >
                          <IconComp
                            aria-hidden="true"
                            className="size-5"
                            strokeWidth={1.75}
                          />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <span className="truncate text-[0.9375rem] font-medium text-ink-primary">
                              {row.name}
                              {row.archived ? (
                                <span className="ml-1.5 text-[0.8125rem] font-normal text-ink-secondary">
                                  ({t("finance.budgets.archivedBadge")})
                                </span>
                              ) : null}
                            </span>
                            <span
                              data-budget-status={desc.over ? "over" : "within"}
                              className={cn(
                                "shrink-0 text-[0.875rem] tabular-nums",
                                desc.over
                                  ? "font-semibold text-danger"
                                  : "font-normal text-ink-secondary",
                              )}
                            >
                              <span aria-hidden="true">
                                {desc.statusShortText}
                              </span>
                              <span className="sr-only">
                                {desc.statusFullText}
                              </span>
                            </span>
                          </div>

                          <span className="sr-only">{desc.ariaLabel}</span>
                          <ProgressBar
                            value={row.spentVnd}
                            max={row.limitVnd}
                            label={desc.spentShortText}
                            tone={row.color}
                          />
                        </div>

                        <BudgetItemMenu
                          row={row}
                          month={month}
                          onEdit={(target) => setEditing(target)}
                        />
                      </li>
                    );
                  })}
                </ul>
              </Card>
            </StaggerItem>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Button
              type="button"
              variant="outline"
              requiresOnline
              data-budget-set-btn=""
              onClick={() => setSetOpen(true)}
              className="h-control-lg cursor-pointer rounded-pill border-field px-[clamp(0.375rem,calc(40px-1rem),1.5rem)] text-[0.9375rem] font-semibold sm:flex-[1_0_auto]"
            >
              <Plus aria-hidden="true" strokeWidth={2} />
              <span>{t("finance.budgets.setButton")}</span>
            </Button>

            {previousHasBudgets ? (
              <Button
                type="button"
                variant="outline"
                requiresOnline
                disabled={isCopying}
                data-budget-copy-btn=""
                onClick={handleCopyFromPrev}
                className="h-control-lg cursor-pointer rounded-pill border-field px-[clamp(0.375rem,calc(40px-1rem),1.5rem)] text-[0.9375rem] font-semibold sm:flex-[1_0_auto]"
              >
                <Copy aria-hidden="true" strokeWidth={1.75} />
                <span>{t("finance.budgets.copyFromPrevButton")}</span>
              </Button>
            ) : null}
          </div>
        </>
      )}

      <BudgetSheet
        open={setOpen}
        onOpenChange={setSetOpen}
        month={month}
        defaultCategoryId={defaultNewCategoryId}
        categories={categories}
      />

      <BudgetSheet
        open={Boolean(editing)}
        onOpenChange={(next) => {
          if (!next) setEditing(null);
        }}
        month={month}
        editingBudget={editing}
        categories={categories}
      />
    </div>
  );
}
