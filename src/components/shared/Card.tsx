import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { ProgressBar, type AreaTone } from "./ProgressBar";

const AREA_BG: Record<AreaTone, string> = {
  blue: "bg-card-blue",
  green: "bg-card-green",
  purple: "bg-card-purple",
  orange: "bg-card-orange",
  yellow: "bg-card-yellow",
  pink: "bg-card-pink",
};

const AREA_ICON: Record<AreaTone, string> = {
  blue: "text-ink-blue",
  green: "text-ink-green",
  purple: "text-ink-purple",
  orange: "text-ink-orange",
  yellow: "text-ink-yellow",
  pink: "text-ink-pink",
};

type Props = {
  area: AreaTone;
  icon: LucideIcon;
  title: string;
  /** Biến thể thẻ: "kpi" (mặc định) hoặc "step" (thẻ bước hướng dẫn có ô biểu tượng 48px, mô tả, dòng liên kết). */
  variant?: "kpi" | "step";
  description?: string;
  actionLabel?: string;
  tagline?: string;
  /** Số nổi bật; bỏ trống (cùng không có `details`) thì hiện "Chưa có dữ liệu". */
  value?: string;
  /** Các dòng chi tiết phụ (ví dụ chi tháng này, món bữa tối, hóa đơn sắp đến hạn). */
  details?: readonly string[];
  /** Nhãn liên kết chữ gọn khi thẻ rỗng (ví dụ "Mở Thực đơn"). */
  emptyActionLabel?: string;
  progress?: { value: number; max: number; label: string };
  /** Cả thẻ là vùng chạm (liên kết). */
  href?: string;
  className?: string;
};

/** Thẻ tổng quan pastel theo khu vực (KPI hoặc thẻ bước hướng dẫn). Chữ luôn ink-primary; màu khu vực chỉ ở icon và thanh tiến độ. */
export function Card({
  area,
  icon: Icon,
  title,
  variant = "kpi",
  description,
  actionLabel,
  tagline,
  value,
  details,
  emptyActionLabel,
  progress,
  href,
  className,
}: Props) {
  if (variant === "step") {
    const stepBody = (
      <>
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center rounded-[12px] bg-surface-base"
        >
          <Icon
            className={`size-[26px] ${AREA_ICON[area]}`}
            strokeWidth={1.75}
          />
        </span>
        <h3 className="text-base font-semibold wrap-anywhere text-ink-primary">
          {title}
        </h3>
        {description ? (
          <p className="text-[0.9375rem] leading-normal text-ink-primary">
            {description}
          </p>
        ) : null}
        {actionLabel ? (
          <span className="mt-auto inline-flex min-h-control items-center gap-1 text-sm font-semibold whitespace-nowrap text-ink-primary">
            <span>{actionLabel}</span>
            <span aria-hidden="true" className="text-base leading-none">
              ›
            </span>
          </span>
        ) : null}
      </>
    );

    const stepCls = cn(
      "Card flex flex-col items-start gap-2 rounded-card border border-hairline p-4 text-left transition-[border-color,opacity] duration-150",
      AREA_BG[area],
      href &&
        "outline-none hover:border-field active:opacity-90 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base",
      className,
    );

    return href ? (
      <Link href={href} className={stepCls}>
        {stepBody}
      </Link>
    ) : (
      <div className={stepCls}>{stepBody}</div>
    );
  }

  const hasContent = Boolean(value) || Boolean(details && details.length > 0);
  const body = (
    <>
      <div className="flex items-center justify-between gap-2 text-sm font-semibold text-ink-primary">
        <span className="wrap-anywhere">{title}</span>
        <Icon
          aria-hidden="true"
          className={`size-5 shrink-0 ${AREA_ICON[area]}`}
          strokeWidth={1.75}
        />
      </div>
      {tagline ? <p className="text-meta text-ink-primary">{tagline}</p> : null}
      {hasContent ? (
        <>
          {value ? (
            <p className="text-number font-bold text-ink-primary tabular-nums">
              {value}
            </p>
          ) : null}
          {progress && value ? (
            <div className="mt-auto pt-1.5">
              <ProgressBar {...progress} tone={area} />
            </div>
          ) : null}
          {details && details.length > 0 ? (
            <div
              className={cn(
                "flex flex-col gap-0.5",
                !(progress && value) && "mt-auto pt-1",
              )}
            >
              {details.map((line, i) => (
                <p
                  key={i}
                  className="text-meta leading-snug text-ink-primary tabular-nums wrap-anywhere"
                >
                  {line}
                </p>
              ))}
            </div>
          ) : null}
        </>
      ) : (
        <div className="mt-1.5 flex flex-1 flex-col justify-between gap-2">
          <p className="text-sm text-ink-primary">{t("common.noData")}</p>
          {emptyActionLabel ? (
            <span className="inline-flex min-h-control items-center gap-1 text-sm font-semibold text-accent">
              <span>{emptyActionLabel}</span>
              <span aria-hidden="true" className="text-base leading-none">
                ›
              </span>
            </span>
          ) : null}
        </div>
      )}
    </>
  );
  const cls = cn(
    "Card flex min-h-[136px] flex-col gap-1.5 rounded-card border border-hairline p-3 text-left transition-[border-color,opacity] duration-150 md:p-4",
    AREA_BG[area],
    href &&
      "outline-none hover:border-field active:opacity-90 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base",
    className,
  );
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
