"use client";

import {
  EllipsisVertical,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Sparkles,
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
import { setCategoryArchivedAction } from "@/features/finance/actions";
import type {
  CategoryKind,
  CategoryRecord,
} from "@/features/finance/logic";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo, notifyOffline } from "@/lib/notify";
import {
  CATEGORY_COLOR_BG_CLASSES,
  CATEGORY_ICON_COMPONENTS,
  CategorySheet,
} from "./CategorySheet";

type Props = {
  categories: CategoryRecord[];
};

/**
 * Danh sách Danh mục trên `/finance?tab=categories` dựng trên shadcn Card và Button.
 * Chia 2 nhóm Chi và Thu cùng nhóm Đã ẩn, giữ thao tác ẩn/hiện lại.
 */
export function CategoryList({ categories }: Props) {
  const [addOpen, setAddOpen] = useState(false);
  const [defaultKind, setDefaultKind] = useState<CategoryKind>("expense");
  const [editing, setEditing] = useState<CategoryRecord | null>(null);
  const [, startTransition] = useTransition();
  const online = useOnline();
  const { blocked } = useRequireOnline();

  const activeExpenses = categories.filter(
    (c) => c.archivedAt === null && c.kind === "expense",
  );
  const activeIncomes = categories.filter(
    (c) => c.archivedAt === null && c.kind === "income",
  );
  const archivedCategories = categories.filter((c) => c.archivedAt !== null);
  const hasAnyActive = activeExpenses.length > 0 || activeIncomes.length > 0;

  function openAddSheet(kind: CategoryKind = "expense") {
    setDefaultKind(kind);
    setAddOpen(true);
  }

  function handleToggleArchive(cat: CategoryRecord, nextArchived: boolean) {
    if (!online) {
      notifyOffline();
      return;
    }
    startTransition(async () => {
      const res = await setCategoryArchivedAction({
        id: cat.id,
        archived: nextArchived,
      });
      if (!res.ok) {
        notifyError(res.error.message || t("finance.toasts.saveFailed"));
        return;
      }
      const msgKey = nextArchived
        ? "finance.toasts.categoryArchived"
        : "finance.toasts.categoryRestored";
      notifyInfo(t(msgKey).replace("{name}", cat.name));
    });
  }

  function renderCategoryRow(cat: CategoryRecord, isArchived: boolean) {
    const IconComp = CATEGORY_ICON_COMPONENTS[cat.icon] ?? Sparkles;
    const bgClass = CATEGORY_COLOR_BG_CLASSES[cat.color] ?? "bg-card-green";
    const kindLabel = t(`finance.categories.kinds.${cat.kind}` as const);
    const subline = isArchived
      ? `${kindLabel} · ${t("finance.archivedSuffix")}`
      : kindLabel;

    return (
      <li
        key={cat.id}
        data-category-row={cat.id}
        data-archived={isArchived ? "true" : undefined}
        className="flex min-h-[60px] items-center gap-3 py-2 pr-1.5 pl-4"
      >
        <span
          aria-hidden="true"
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-xl text-ink-primary",
            bgClass,
          )}
        >
          <IconComp aria-hidden="true" className="size-5" strokeWidth={1.75} />
        </span>

        <Button
          type="button"
          variant="ghost"
          onClick={() => setEditing(cat)}
          className="h-auto min-h-control min-w-0 flex-1 cursor-pointer flex-col items-start justify-center gap-0 rounded-control px-2 py-1 text-left font-normal hover:bg-surface-subtle"
        >
          <span
            className={cn(
              "block w-full truncate text-[0.9375rem] font-medium",
              isArchived ? "text-ink-secondary" : "text-ink-primary",
            )}
          >
            {cat.name}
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
                cat.name,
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
            <DropdownMenuItem onSelect={() => setEditing(cat)}>
              <Pencil
                aria-hidden="true"
                className="size-[18px] text-ink-secondary"
                strokeWidth={1.75}
              />
              <span>{t("finance.menu.edit")}</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              aria-disabled={blocked || undefined}
              onSelect={(e) => {
                if (blocked) {
                  e.preventDefault();
                  notifyOffline();
                  return;
                }
                handleToggleArchive(cat, !isArchived);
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
    <div data-category-list="" className="CategoryList flex flex-col gap-4">
      <StaggerItem index={0}>
        <div>
          <h2 className="mb-2 text-[0.8125rem] font-semibold tracking-wide text-ink-secondary">
            {t("finance.categories.sections.expense")}
          </h2>
          {activeExpenses.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title={t("finance.categories.emptyExpenseTitle")}
              message={t("finance.categories.emptyExpenseMessage")}
              titleAs="p"
              action={
                <Button
                  type="button"
                  requiresOnline
                  onClick={() => openAddSheet("expense")}
                  className="cursor-pointer"
                >
                  <Plus aria-hidden="true" strokeWidth={2} />
                  <span>{t("finance.categories.addButton")}</span>
                </Button>
              }
            />
          ) : (
            <Card className="gap-0 overflow-hidden py-0">
              <ul className="divide-y divide-hairline">
                {activeExpenses.map((c) => renderCategoryRow(c, false))}
              </ul>
            </Card>
          )}
        </div>
      </StaggerItem>

      <StaggerItem index={1}>
        <div>
          <h2 className="mb-2 text-[0.8125rem] font-semibold tracking-wide text-ink-secondary">
            {t("finance.categories.sections.income")}
          </h2>
          {activeIncomes.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title={t("finance.categories.emptyIncomeTitle")}
              message={t("finance.categories.emptyIncomeMessage")}
              titleAs="p"
              action={
                <Button
                  type="button"
                  requiresOnline
                  onClick={() => openAddSheet("income")}
                  className="cursor-pointer"
                >
                  <Plus aria-hidden="true" strokeWidth={2} />
                  <span>{t("finance.categories.addButton")}</span>
                </Button>
              }
            />
          ) : (
            <Card className="gap-0 overflow-hidden py-0">
              <ul className="divide-y divide-hairline">
                {activeIncomes.map((c) => renderCategoryRow(c, false))}
              </ul>
            </Card>
          )}
        </div>
      </StaggerItem>

      {archivedCategories.length > 0 ? (
        <StaggerItem index={2}>
          <div>
            <h2 className="mb-2 text-[0.8125rem] font-semibold tracking-wide text-ink-secondary">
              {t("finance.archivedSection")}
            </h2>
            <Card className="gap-0 overflow-hidden py-0">
              <ul className="divide-y divide-hairline">
                {archivedCategories.map((c) => renderCategoryRow(c, true))}
              </ul>
            </Card>
          </div>
        </StaggerItem>
      ) : null}

      {hasAnyActive ? (
        <Button
          type="button"
          variant="outline"
          requiresOnline
          onClick={() => openAddSheet("expense")}
          className="h-control-lg w-full cursor-pointer rounded-pill border-field text-[0.9375rem] font-semibold"
        >
          <Plus aria-hidden="true" strokeWidth={2} />
          <span>{t("finance.categories.addButton")}</span>
        </Button>
      ) : null}

      <CategorySheet
        open={addOpen}
        onOpenChange={setAddOpen}
        defaultKind={defaultKind}
        existingCategories={categories}
      />

      <CategorySheet
        open={Boolean(editing)}
        onOpenChange={(next) => {
          if (!next) setEditing(null);
        }}
        category={editing}
        existingCategories={categories}
      />
    </div>
  );
}
