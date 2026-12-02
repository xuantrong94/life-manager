import { ChevronRight, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { getSummary as getMealsSummary } from "@/features/meals/queries";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

/** Thẻ Thực đơn tối kiểu mới trên Dashboard; rỗng cả món tối và danh sách đi chợ thì ẩn. */
export async function DinnerCard({
  userId,
  today,
}: {
  userId: string;
  today: string;
}) {
  const data = await getMealsSummary(userId, today);
  if (!data) return null;

  const title = data.roomName
    ? t("dashboard.dinner.roomTitle").replace("{room}", data.roomName)
    : t("dashboard.dinner.title");
  const dishes = data.dinnerDishes.join(", ");
  const shoppingLine = data.shopping
    ? t("dashboard.cards.meals.shoppingLine")
        .replace("{bought}", String(data.shopping.boughtItems))
        .replace("{total}", String(data.shopping.totalItems))
    : null;
  const href =
    data.scope === "room" ? "/meals/plan?scope=room" : "/meals/plan";

  return (
    <Link
      href={href}
      className={cn(
        "DinnerCard motion-fade-in flex min-h-16 items-center gap-3 rounded-card border border-hairline bg-card-green p-3 text-left transition-[border-color,opacity] duration-150 hover:border-field active:opacity-90 md:p-4",
        FOCUS_RING_OFFSET,
      )}
    >
      <UtensilsCrossed
        aria-hidden="true"
        className="size-5 shrink-0 text-ink-green"
        strokeWidth={1.75}
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-meta text-ink-primary">{title}</span>
        {dishes ? (
          <strong className="text-base font-semibold wrap-anywhere text-ink-primary">
            {dishes}
          </strong>
        ) : null}
        {shoppingLine ? (
          <span className="text-meta text-ink-primary tabular-nums">
            {shoppingLine}
          </span>
        ) : null}
      </span>
      <ChevronRight
        aria-hidden="true"
        className="size-5 shrink-0 text-ink-secondary"
        strokeWidth={1.75}
      />
    </Link>
  );
}
