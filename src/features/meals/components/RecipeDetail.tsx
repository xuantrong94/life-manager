"use client";

import {
  ChevronLeft,
  Clock,
  Copy,
  EllipsisVertical,
  ExternalLink,
  ImageIcon,
  Pencil,
  Refrigerator,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Spinner } from "@/components/shared/motion-icons";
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
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

const amount = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 3 });

const amountText = (item: RecipeIngredient) =>
  item.toTaste
    ? t("meals.toTaste")
    : `${amount.format(item.qty ?? 0)} ${item.unit}`;

type Props = { recipe: RecipeRecord; usedTags: string[] };

function RecipePhoto({
  src,
  alt,
  priority = false,
  className,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  const [state, setState] = useState<"loading" | "loaded" | "error">("loading");
  return (
    <div
      className={cn(
        "relative aspect-4/3 w-full overflow-hidden rounded-control border border-hairline bg-surface-subtle",
        className,
      )}
    >
      {state === "loading" ? (
        <div
          aria-label={t("meals.detail.imageLoading")}
          className="absolute inset-0 animate-pulse bg-surface-subtle motion-reduce:animate-none"
        />
      ) : null}
      {state === "error" ? (
        <div className="flex size-full flex-col items-center justify-center gap-1.5 p-3 text-center text-meta text-ink-secondary">
          <ImageIcon aria-hidden="true" className="size-5" strokeWidth={1.75} />
          <span>{t("meals.detail.imageError")}</span>
        </div>
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
          className={cn(
            "size-full object-cover transition-opacity duration-200 motion-reduce:transition-none",
            state === "loaded" ? "opacity-100" : "opacity-0",
          )}
        />
      )}
    </div>
  );
}

/** Trang chi tiết Công thức: ai cũng xem và sao chép được, người tạo sửa và xóa. */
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
        if (res.data.linkRemoved)
          notifyInfo(t("meals.toasts.linkRemoved"), { kind: "deleted" });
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
  const mainIngredients = recipe.ingredients.filter((x) => x.kind === "main");
  const seasonings = recipe.ingredients.filter((x) => x.kind === "seasoning");
  const steps = recipe.steps;
  const KeepsIcon = recipe.keeps === "keeps" ? Refrigerator : Clock;

  return (
    <article className="RecipeDetail flex w-full flex-col gap-5">
      <div className="flex min-h-control flex-wrap items-center justify-between gap-2">
        <Link
          href="/meals"
          className={cn(
            "inline-flex min-h-control items-center gap-1 rounded-control pr-2.5 text-[0.9375rem] font-medium whitespace-nowrap text-ink-primary transition-colors hover:bg-surface-subtle",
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
          <>
            <div className="hidden items-center gap-2 sm:flex">
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => openSheet(false)}
                className="min-h-control cursor-pointer px-4 text-sm"
              >
                <Pencil aria-hidden="true" className="size-4" />
                <span>{t("meals.detail.edit")}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => openSheet(true)}
                className="min-h-control cursor-pointer px-4 text-sm"
              >
                <Copy aria-hidden="true" className="size-4" />
                <span>{t("meals.detail.copy")}</span>
              </Button>
              <Button
                aria-busy={pending}
                type="button"
                variant="outline"
                requiresOnline
                disabled={pending}
                onClick={remove}
                className="min-h-control cursor-pointer border-danger/40 px-4 text-sm text-danger hover:bg-card-pink"
              >
                {pending ? (
                  <Spinner size={16} />
                ) : (
                  <Trash2 aria-hidden="true" className="size-4" />
                )}
                <span>{t("meals.detail.delete")}</span>
              </Button>
            </div>

            <div className="sm:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    ref={menuRef}
                    type="button"
                    disabled={pending}
                    aria-label={t("meals.detail.options")}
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
            </div>
          </>
        ) : null}
      </div>

      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] wrap-anywhere text-ink-primary">
            {recipe.name}
          </h1>
          {recipe.isMine ? (
            <Badge className="bg-card-green text-ink-green">
              {t("meals.mine")}
            </Badge>
          ) : null}
        </div>
        <FeedbackSlot />
        <p className="text-[0.9375rem] tabular-nums text-ink-secondary">
          {meta}
        </p>
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <Badge className="inline-flex items-center gap-1 bg-surface-subtle text-ink-secondary">
            <KeepsIcon
              aria-hidden="true"
              className="size-3.5 shrink-0"
              strokeWidth={1.75}
            />
            {t(`meals.keeps.${recipe.keeps}` as const)}
          </Badge>
          {recipe.tags.map((tag) => (
            <Badge
              key={tag}
              className="max-w-full bg-surface-subtle whitespace-normal wrap-anywhere text-ink-secondary"
            >
              {tag}
            </Badge>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-5">
          {recipe.thumbnailImageId ? (
            <RecipePhoto
              src={`/api/meals/images/${recipe.thumbnailImageId}`}
              alt={t("meals.detail.thumbnailAlt").replace("{name}", recipe.name)}
              priority
              className="rounded-card"
            />
          ) : null}

          <CalorieCard
            estimate={estimateRecipeCalories(
              recipe.ingredients,
              recipe.servings,
            )}
            servings={recipe.servings}
            amountText={amountText}
          />

          <section className="flex flex-col gap-4 rounded-card border border-hairline bg-surface-base p-5">
            {mainIngredients.length > 0 ? (
              <div>
                <h2 className="mb-2 text-title text-ink-primary">
                  {t("meals.detail.mainIngredients")}
                </h2>
                <ul className="divide-y divide-hairline">
                  {mainIngredients.map((item, i) => (
                    <li
                      key={i}
                      className="flex flex-wrap justify-between gap-x-3 py-2.5 text-[0.9375rem] text-ink-primary"
                    >
                      <span className="min-w-0 wrap-anywhere">{item.name}</span>
                      <span className="ml-auto font-medium tabular-nums wrap-anywhere text-ink-secondary">
                        {amountText(item)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {seasonings.length > 0 ? (
              <div
                className={
                  mainIngredients.length > 0
                    ? "border-t border-hairline pt-4"
                    : undefined
                }
              >
                <h2 className="mb-2 text-base font-semibold text-ink-primary">
                  {t("meals.detail.seasonings")}
                </h2>
                <ul className="divide-y divide-hairline">
                  {seasonings.map((item, i) => (
                    <li
                      key={i}
                      className="flex flex-wrap justify-between gap-x-3 py-2.5 text-[0.9375rem] text-ink-primary"
                    >
                      <span className="min-w-0 wrap-anywhere">{item.name}</span>
                      <span className="ml-auto font-medium tabular-nums wrap-anywhere text-ink-secondary">
                        {amountText(item)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-7">
          <section className="flex flex-col gap-4 rounded-card border border-hairline bg-surface-base p-5">
            <h2 className="text-title text-ink-primary">
              {t("meals.detail.steps")}
            </h2>
            <ol className="flex flex-col gap-6">
              {steps.map((step, i) => {
                const paragraphs = step.text
                  ? step.text
                      .split("\n")
                      .map((p) => p.trim())
                      .filter(Boolean)
                  : [];
                return (
                  <li key={i} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-control bg-surface-subtle text-sm font-semibold tabular-nums text-ink-primary"
                    >
                      {i + 1}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
                      {step.title ? (
                        <h3 className="text-[0.9375rem] font-semibold wrap-anywhere text-ink-primary">
                          {step.title}
                        </h3>
                      ) : null}
                      {paragraphs.map((para, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-[0.9375rem] leading-relaxed wrap-anywhere text-ink-primary"
                        >
                          {para}
                        </p>
                      ))}
                      {step.imageIds.length > 0 ? (
                        <div
                          className={cn(
                            "mt-1.5 grid gap-2",
                            step.imageIds.length === 1
                              ? "max-w-[360px] grid-cols-1"
                              : "grid-cols-1 sm:grid-cols-2",
                          )}
                        >
                          {step.imageIds.map((imgId, imgIdx) => (
                            <RecipePhoto
                              key={imgId}
                              src={`/api/meals/images/${imgId}`}
                              alt={t("meals.detail.stepImageAlt")
                                .replace("{step}", String(i + 1))
                                .replace("{img}", String(imgIdx + 1))}
                            />
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>

            {recipe.sourceUrl ? (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4 text-meta text-ink-secondary">
                <span>{t("meals.detail.source")}</span>
                <a
                  href={recipe.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "inline-flex min-h-control max-w-full items-center gap-1.5 rounded-control font-medium text-accent underline underline-offset-2",
                    FOCUS_RING_OFFSET,
                  )}
                >
                  <span className="min-w-0 wrap-anywhere">
                    {recipe.sourceUrl.replace(/^https?:\/\//, "")}
                  </span>
                  <ExternalLink
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  />
                  <span className="sr-only">{t("meals.detail.newTab")}</span>
                </a>
              </div>
            ) : null}
          </section>

          {recipe.isMine ? null : (
            <div className="flex justify-end">
              <Button
                type="button"
                requiresOnline
                onClick={() => openSheet(true)}
                className="w-full cursor-pointer sm:w-auto"
              >
                <Copy aria-hidden="true" className="size-4" />
                <span>{t("meals.detail.copy")}</span>
              </Button>
            </div>
          )}
        </div>
      </div>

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
