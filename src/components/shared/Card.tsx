import type { LucideIcon } from "lucide-react";
import Link from "next/link";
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
  tagline?: string;
  /** Số nổi bật; bỏ trống (cùng không có `details`) thì hiện "Chưa có dữ liệu" (không hiện 0 gây hiểu lầm). */
  value?: string;
  /** Các dòng chi tiết phụ (ví dụ thu nhập tháng, món bữa tối, tiến độ đi chợ). */
  details?: readonly string[];
  /** Nhãn liên kết chữ gọn khi thẻ rỗng (ví dụ "Mở Thu chi"). */
  emptyActionLabel?: string;
  progress?: { value: number; max: number; label: string };
  /** Cả thẻ là vùng chạm (liên kết). */
  href?: string;
};

/** Thẻ tổng quan pastel theo khu vực. Chữ luôn ink-primary; màu khu vực chỉ ở icon và thanh tiến độ. */
export function Card({
  area,
  icon: Icon,
  title,
  tagline,
  value,
  details,
  emptyActionLabel,
  progress,
  href,
}: Props) {
  const hasContent = Boolean(value) || Boolean(details && details.length > 0);
  const body = (
    <>
      <div className="flex items-center gap-2 text-title text-ink-primary">
        <Icon
          aria-hidden="true"
          className={`size-[22px] shrink-0 ${AREA_ICON[area]}`}
          strokeWidth={1.75}
        />
        <span className="wrap-anywhere">{title}</span>
      </div>
      {tagline ? <p className="text-meta text-ink-primary">{tagline}</p> : null}
      {hasContent ? (
        <>
          {value ? (
            <p className="mt-1 text-number text-ink-primary tabular-nums">
              {value}
            </p>
          ) : null}
          {progress && value ? (
            <div className="pt-1.5">
              <ProgressBar {...progress} tone={area} />
            </div>
          ) : null}
          {details && details.length > 0 ? (
            <div className="mt-1 flex flex-col gap-0.5">
              {details.map((line, i) => (
                <p
                  key={i}
                  className="text-[0.8125rem] leading-snug text-ink-primary tabular-nums wrap-anywhere"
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
            <span className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent">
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
  const cls = `flex min-h-33 flex-col gap-1 rounded-card border border-hairline p-4 text-left ${AREA_BG[area]}`;
  return href ? (
    <Link
      href={href}
      className={`${cls} outline-none focus-visible:ring-2 focus-visible:ring-accent`}
    >
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
