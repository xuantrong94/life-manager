"use client";

import {
  CalendarRange,
  ChefHat,
  Plus,
  SearchX,
  ShoppingBasket,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import { Chip } from "@/components/shared/Chip";
import { ChipRow } from "@/components/shared/ChipRow";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { normalizeRecipeText, type RecipeRecord } from "@/features/meals/logic";
import {
  RECIPE_NAME_MAX,
  recipeListHref,
  type RecipeView,
} from "@/features/meals/schema";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { RecipeSheet } from "./RecipeSheet";
import { useSheetNavigate } from "./useSheetNavigate";

const SEARCH_DELAY_MS = 300;

/** "60 phút (đứng bếp 20)"; thiếu cả hai thì rỗng. */
export function recipeTimeText(recipe: RecipeRecord): string {
  const { totalMinutes, activeMinutes } = recipe;
  return [
    totalMinutes
      ? t("meals.totalMinutes").replace("{n}", String(totalMinutes))
      : null,
    activeMinutes
      ? t(totalMinutes ? "meals.activeIn" : "meals.activeOnly").replace(
          "{n}",
          String(activeMinutes),
        )
      : null,
  ]
    .filter(Boolean)
    .join(" ");
}

/** "Món mặn · 4 suất · 60 phút (đứng bếp 20) · Vừa". */
function summary(recipe: RecipeRecord): string {
  return [
    t(`meals.dishTypes.${recipe.dishType}` as const),
    t("meals.servingsShort").replace("{n}", String(recipe.servings)),
    recipeTimeText(recipe),
    t(`meals.efforts.${recipe.effort}` as const),
  ]
    .filter(Boolean)
    .join(" · ");
}

type Props = {
  items: RecipeRecord[];
  hasMore: boolean;
  tags: string[];
  view: RecipeView;
  /** Số lượt lấy từ link còn lại. */
  importRemaining: number;
};

/** Thư viện Công thức dùng chung ở /meals: tìm, lọc, xem thêm (Story 5.1, FR-34). */
export function RecipeLibrary({
  items,
  hasMore,
  tags,
  view,
  importRemaining,
}: Props) {
  const router = useRouter();
  const [loading, startTransition] = useTransition();
  const [query, setQuery] = useState(view.q);
  /** Bộ lọc vừa chọn, kể cả khi máy chủ chưa trả về: bấm nhanh hai chip không mất cái trước. */
  const [next, setNext] = useOptimistic(view);
  /** `?q` do chính ô tìm gửi đi, và `?q` đã thấy: URL đổi từ nơi khác thì ô tìm đổi theo. */
  const [sentQ, setSentQ] = useState(view.q);
  const [seenQ, setSeenQ] = useState(view.q);
  if (view.q !== seenQ) {
    setSeenQ(view.q);
    if (view.q !== sentQ) {
      setSentQ(view.q);
      setQuery(view.q);
    }
  }
  const [sheet, setSheet] = useState({ open: false, key: 0 });
  const [remaining, setRemaining] = useState(importRemaining);
  const [seenRemaining, setSeenRemaining] = useState(importRemaining);
  // Máy chủ gửi số mới (ví dụ sau khi lượt cũ hết hạn) thì dùng số đó.
  if (importRemaining !== seenRemaining) {
    setSeenRemaining(importRemaining);
    setRemaining(importRemaining);
  }
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const navigate = useSheetNavigate(() =>
    setSheet((s) => ({ ...s, open: false })),
  );
  const filtered = Boolean(view.q || view.tag || view.mine);

  useEffect(() => () => clearTimeout(timer.current), []);

  function go(patch: Partial<RecipeView>) {
    clearTimeout(timer.current);
    const target = {
      ...next,
      q: normalizeRecipeText(query),
      page: 1,
      ...patch,
    };
    setSentQ(target.q);
    startTransition(() => {
      setNext(target);
      router.replace(recipeListHref(target), { scroll: false });
    });
  }

  function search(value: string) {
    setQuery(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => go({ q: normalizeRecipeText(value) }),
      SEARCH_DELAY_MS,
    );
  }

  function clear() {
    setQuery("");
    go({ q: "", tag: "", mine: false });
  }

  const addButton = (
    <Button
      type="button"
      requiresOnline
      onClick={() => setSheet((s) => ({ open: true, key: s.key + 1 }))}
      className="cursor-pointer px-[clamp(0.375rem,calc(32px-1rem),1rem)] text-[0.9375rem]"
    >
      <Plus aria-hidden="true" strokeWidth={2} />
      <span>{t("meals.add")}</span>
    </Button>
  );
  const chip = "h-11 px-4 text-[0.9375rem] whitespace-nowrap before:inset-0";
  // Thẻ đang lọc luôn có chip để bỏ được, kể cả khi không nằm trong 20 thẻ đầu.
  const sameTag = (a: string, b: string) =>
    a.toLocaleLowerCase("vi-VN") === b.toLocaleLowerCase("vi-VN");
  const chipTags =
    view.tag && !tags.some((tag) => sameTag(tag, view.tag))
      ? [view.tag, ...tags]
      : tags;
  const isEmptyLibrary = items.length === 0 && !filtered;

  return (
    <div className="RecipeLibrary mx-auto flex w-full max-w-[640px] flex-col gap-2.5">
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-2">
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("meals.title")}
        </h1>
        {isEmptyLibrary ? null : addButton}
      </div>
      <Button asChild variant="outline" className="w-full justify-center">
        <Link href="/meals/plan">
          <CalendarRange aria-hidden="true" />
          {t("meals.plan.entry")}
        </Link>
      </Button>
      <Button asChild variant="outline" className="w-full justify-center">
        <Link href="/meals/shopping">
          <ShoppingBasket aria-hidden="true" />
          {t("meals.shopping.entry")}
        </Link>
      </Button>
      <Button asChild variant="outline" className="w-full justify-center">
        <Link href="/meals/room">
          <Users aria-hidden="true" />
          {t("meals.room.openRoom")}
        </Link>
      </Button>
      <Button asChild variant="outline" className="w-full justify-center">
        <Link href="/meals/health">{t("meals.health.entry")}</Link>
      </Button>
      <Button asChild variant="outline" className="w-full justify-center">
        <Link href="/meals/suggest">
          <Sparkles aria-hidden="true" />
          {t("meals.suggest.entry")}
        </Link>
      </Button>
      {isEmptyLibrary ? (
        <EmptyState
          icon={ChefHat}
          title={t("meals.emptyTitle")}
          message={t("meals.emptyMessage")}
          titleAs="h2"
          action={addButton}
        />
      ) : (
        <>
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              go({});
            }}
          >
            <Label htmlFor="recipe-search" className="mb-1.5 block">
              {t("meals.searchLabel")}
            </Label>
            <Input
              id="recipe-search"
              type="search"
              value={query}
              maxLength={RECIPE_NAME_MAX}
              autoComplete="off"
              placeholder={t("meals.searchPlaceholder")}
              onChange={(e) => search(e.target.value)}
            />
          </form>
          <ChipRow label={t("meals.filtersLabel")}>
            <Chip
              selected={!next.mine && !next.tag}
              onSelect={() => go({ mine: false, tag: "" })}
              className={chip}
            >
              {t("meals.all")}
            </Chip>
            <Chip
              selected={next.mine}
              onSelect={() => go({ mine: !next.mine })}
              className={chip}
            >
              {t("meals.mine")}
            </Chip>
            {chipTags.map((tag) => (
              <Chip
                key={tag}
                selected={sameTag(tag, next.tag)}
                onSelect={() => go({ tag: sameTag(tag, next.tag) ? "" : tag })}
                className={chip}
              >
                {tag}
              </Chip>
            ))}
          </ChipRow>
          <div aria-live="polite" aria-busy={loading || undefined}>
            {items.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title={t("meals.noResultTitle")}
                message={t("meals.noResultMessage")}
                titleAs="h2"
                action={
                  <Button type="button" variant="outline" onClick={clear}>
                    {t("meals.clearFilters")}
                  </Button>
                }
              />
            ) : (
              <ul className="flex flex-col gap-2.5">
                {items.map((recipe) => (
                  <li key={recipe.id}>
                    <Link
                      href={`/meals/recipes/${recipe.id}`}
                      className={cn(
                        "flex flex-col gap-2 rounded-card border border-hairline bg-surface-base p-3.5 hover:bg-surface-subtle",
                        FOCUS_RING_OFFSET,
                      )}
                    >
                      <span className="font-semibold wrap-anywhere text-ink-primary">
                        {recipe.name}
                      </span>
                      <span className="text-[0.8125rem] text-ink-secondary">
                        {summary(recipe)}
                      </span>
                      <span className="flex flex-wrap gap-1.5">
                        {recipe.isMine ? (
                          <Badge>{t("meals.mine")}</Badge>
                        ) : null}
                        <Badge>
                          {t(`meals.keeps.${recipe.keeps}` as const)}
                        </Badge>
                        {recipe.tags.map((tag) => (
                          <Badge
                            key={tag}
                            className="max-w-full whitespace-normal wrap-anywhere"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {hasMore ? (
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => go({ page: view.page + 1 })}
              className="cursor-pointer self-center"
            >
              {t("meals.loadMore")}
            </Button>
          ) : null}
        </>
      )}
      <RecipeSheet
        key={sheet.key}
        open={sheet.open}
        onOpenChange={(open) => setSheet((s) => ({ ...s, open }))}
        recipe={null}
        usedTags={tags}
        onNavigate={navigate}
        linkImport={{ remaining, onRemaining: setRemaining }}
      />
    </div>
  );
}
