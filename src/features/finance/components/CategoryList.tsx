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
import { Button } from "@/components/ui/button";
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
 * Danh sách Danh mục trên tab Danh mục của `/finance` (Story 3.1, FR-19):
 * - Chia hai nhóm đang hoạt động `"CHI"` và `"THU"`, cùng nhóm `"ĐÃ ẨN"` ở cuối (nếu có)
 * - Mỗi hàng hiển thị ô biểu tượng màu token (`card-*`) + tên + loại (`Chi` / `Thu`) + menu `⋯` (`Sửa`, `Ẩn` / `Hiện lại`)
 * - Nút `"+ Thêm danh mục"` mở `CategorySheet`.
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
        className="flex min-h-[60px] items-center gap-3 border-t border-hairline py-2 pr-1 pl-3 first:border-t-0"
      >
        <span
          aria-hidden="true"
          className={`grid size-10 shrink-0 place-items-center rounded-xl text-ink-primary ${bgClass}`}
        >
          <IconComp
            aria-hidden="true"
            className="size-[22px]"
            strokeWidth={1.75}
          />
        </span>

        <button
          type="button"
          onClick={() => setEditing(cat)}
          className="min-w-0 flex-1 cursor-pointer rounded-control py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <p
            className={`truncate text-base font-medium ${
              isArchived ? "text-ink-secondary" : "text-ink-primary"
            }`}
          >
            {cat.name}
          </p>
          <p className="mt-0.5 truncate text-[0.8125rem] text-ink-secondary">
            {subline}
          </p>
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={t("finance.menu.optionsFor").replace(
                "{name}",
                cat.name,
              )}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-ink-secondary outline-none hover:bg-surface-subtle hover:text-ink-primary focus-visible:ring-2 focus-visible:ring-accent"
            >
              <EllipsisVertical
                aria-hidden="true"
                className="size-5"
                strokeWidth={1.75}
              />
            </button>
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
    <div data-category-list="">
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
          <ul className="overflow-hidden rounded-card border border-hairline">
            {activeExpenses.map((c) => renderCategoryRow(c, false))}
          </ul>
        )}
      </div>

      <div className="mt-4">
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
          <ul className="overflow-hidden rounded-card border border-hairline">
            {activeIncomes.map((c) => renderCategoryRow(c, false))}
          </ul>
        )}
      </div>

      {archivedCategories.length > 0 ? (
        <div className="mt-4">
          <h2 className="mb-2 text-[0.8125rem] font-semibold tracking-wide text-ink-secondary">
            {t("finance.archivedSection")}
          </h2>
          <ul className="overflow-hidden rounded-card border border-hairline">
            {archivedCategories.map((c) => renderCategoryRow(c, true))}
          </ul>
        </div>
      ) : null}

      {hasAnyActive ? (
        <Button
          type="button"
          variant="outline"
          requiresOnline
          onClick={() => openAddSheet("expense")}
          className="mt-4 h-12 w-full cursor-pointer rounded-pill border-field text-[0.9375rem] font-semibold"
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
