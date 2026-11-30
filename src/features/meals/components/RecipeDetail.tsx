"use client";

import {
  ChevronLeft,
  Copy,
  EllipsisVertical,
  ExternalLink,
  Pencil,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  deleteRecipeAction,
  restoreRecipeAction,
} from "@/features/meals/actions";
import { estimateRecipeCalories } from "@/features/meals/calories";
import {
  type RecipeIngredient,
  type RecipeRecord,
  splitSteps,
} from "@/features/meals/logic";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import {
  notifyError,
  notifyInfo,
  notifyOffline,
  notifyUndo,
} from "@/lib/notify";
import { CalorieCard } from "./CalorieCard";
import { recipeTimeText } from "./RecipeLibrary";
import { RecipeSheet } from "./RecipeSheet";
import { useSheetNavigate } from "./useSheetNavigate";

const amount = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 3 });

const amountText = (item: RecipeIngredient) =>
  item.toTaste
    ? t("meals.toTaste")
    : `${amount.format(item.qty ?? 0)} ${item.unit}`;

function Ingredients({
  title,
  items,
}: {
  title: string;
  items: RecipeIngredient[];
}) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="mb-1 text-lg font-semibold text-ink-primary">{title}</h2>
      <ul>
        {items.map((item, i) => (
          <li
            key={i}
            className="flex flex-wrap justify-between gap-x-3 border-t border-hairline py-2 text-ink-primary"
          >
            <span className="min-w-0 wrap-anywhere">{item.name}</span>
            <span className="ml-auto tabular-nums wrap-anywhere">
              {amountText(item)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

type Props = { recipe: RecipeRecord; usedTags: string[] };

/** Trang chi tiết Công thức: ai cũng xem và sao chép được, người tạo sửa và xóa (Story 5.1). */
export function RecipeDetail({ recipe, usedTags }: Props) {
  const router = useRouter();
  const [sheet, setSheet] = useState({ open: false, copy: false, key: 0 });
  const [pending, startTransition] = useTransition();
  const { blocked } = useRequireOnline();
  const menuRef = useRef<HTMLButtonElement>(null);
  const navigate = useSheetNavigate(() =>
    setSheet((s) => ({ ...s, open: false })),
  );
  const openSheet = (copy: boolean) =>
    setSheet((s) => ({ open: true, copy, key: s.key + 1 }));

  function restore() {
    if (!navigator.onLine) {
      notifyOffline();
      return;
    }
    // Chạy từ toast, trang chi tiết có thể đã rời đi.
    void (async () => {
      try {
        const res = await restoreRecipeAction({ id: recipe.id });
        if (!res.ok) {
          notifyError(res.error.message);
          return;
        }
        if (res.data.linkRemoved) notifyInfo(t("meals.toasts.linkRemoved"));
        router.refresh();
      } catch {
        notifyError(t("meals.toasts.restoreFailed"));
      }
    })();
  }

  function remove() {
    if (blocked) {
      notifyOffline();
      return;
    }
    startTransition(async () => {
      try {
        const res = await deleteRecipeAction({ id: recipe.id });
        if (!res.ok) {
          notifyError(res.error.message);
          return;
        }
        router.replace("/meals");
        notifyUndo(t("meals.toasts.deleted"), restore);
      } catch {
        notifyError(t("meals.toasts.saveFailed"));
      }
    });
  }

  const icon = "size-[18px] text-ink-secondary";
  const meta = [
    t(`meals.dishTypes.${recipe.dishType}` as const),
    t("meals.servingsLong").replace("{n}", String(recipe.servings)),
    recipeTimeText(recipe),
    t(`meals.efforts.${recipe.effort}` as const),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="RecipeDetail mx-auto flex w-full max-w-[640px] flex-col gap-2.5">
      <div className="flex min-h-11 items-center justify-between gap-2">
        <Link
          href="/meals"
          className={cn(
            "inline-flex min-h-11 items-center gap-1 rounded-md pr-2 text-[0.9375rem] whitespace-nowrap text-ink-primary hover:underline",
            FOCUS_RING_OFFSET,
          )}
        >
          <ChevronLeft
            aria-hidden="true"
            className="size-5"
            strokeWidth={1.75}
          />
          {t("meals.backToList")}
        </Link>
        {recipe.isMine ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                ref={menuRef}
                type="button"
                disabled={pending}
                aria-label={t("meals.detail.options")}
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
              <DropdownMenuItem onSelect={() => openSheet(false)}>
                <Pencil aria-hidden="true" className={icon} />
                <span>{t("meals.detail.edit")}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => openSheet(true)}>
                <Copy aria-hidden="true" className={icon} />
                <span>{t("meals.detail.copy")}</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="danger"
                aria-disabled={blocked || undefined}
                onSelect={remove}
              >
                <Trash2 aria-hidden="true" className="size-[18px]" />
                <span>{t("meals.detail.delete")}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
      <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] wrap-anywhere text-ink-primary">
        {recipe.name}
      </h1>
      <p className="text-[0.8125rem] text-ink-secondary">{meta}</p>
      <div className="flex flex-wrap gap-1.5">
        <Badge>{t(`meals.keeps.${recipe.keeps}` as const)}</Badge>
        {recipe.tags.map((tag) => (
          <Badge
            key={tag}
            className="max-w-full whitespace-normal wrap-anywhere"
          >
            {tag}
          </Badge>
        ))}
      </div>
      <CalorieCard
        estimate={estimateRecipeCalories(recipe.ingredients, recipe.servings)}
        servings={recipe.servings}
        amountText={amountText}
      />
      <Ingredients
        title={t("meals.detail.mainIngredients")}
        items={recipe.ingredients.filter((x) => x.kind === "main")}
      />
      <Ingredients
        title={t("meals.detail.seasonings")}
        items={recipe.ingredients.filter((x) => x.kind === "seasoning")}
      />
      <section>
        <h2 className="mb-1 text-lg font-semibold text-ink-primary">
          {t("meals.detail.steps")}
        </h2>
        <ol className="flex list-decimal flex-col gap-1 pl-6 text-ink-primary">
          {splitSteps(recipe.steps).map((step, i) => (
            <li key={i} className="wrap-anywhere">
              {step}
            </li>
          ))}
        </ol>
      </section>
      {recipe.sourceUrl ? (
        <p className="wrap-anywhere text-ink-primary">
          {t("meals.detail.source")}{" "}
          <a
            href={recipe.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 max-w-full items-center gap-1 text-accent underline underline-offset-2"
          >
            <span className="min-w-0 wrap-anywhere">
              {recipe.sourceUrl.replace(/^https?:\/\//, "")}
            </span>
            <ExternalLink aria-hidden="true" className="size-4 shrink-0" />
            <span className="sr-only">{t("meals.detail.newTab")}</span>
          </a>
        </p>
      ) : null}
      {recipe.isMine ? null : (
        <Button
          type="button"
          requiresOnline
          onClick={() => openSheet(true)}
          className="cursor-pointer"
        >
          {t("meals.detail.copy")}
        </Button>
      )}
      <RecipeSheet
        key={sheet.key}
        open={sheet.open}
        onOpenChange={(open) => setSheet((s) => ({ ...s, open }))}
        recipe={recipe}
        copy={sheet.copy}
        usedTags={usedTags}
        onNavigate={navigate}
        onCreated={(id) => navigate(`/meals/recipes/${id}`)}
        fallbackFocus={() => menuRef.current}
      />
    </article>
  );
}
