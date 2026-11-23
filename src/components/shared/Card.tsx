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
  /** Số nổi bật; bỏ trống thì hiện "Chưa có dữ liệu" (không hiện 0 gây hiểu lầm). */
  value?: string;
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
  progress,
  href,
}: Props) {
  const body = (
    <>
      <div className="flex items-center gap-2 text-title text-ink-primary">
        <Icon
          aria-hidden="true"
          className={`size-[22px] shrink-0 ${AREA_ICON[area]}`}
          strokeWidth={1.75}
        />
        <span>{title}</span>
      </div>
      {tagline ? <p className="text-meta text-ink-primary">{tagline}</p> : null}
      {value ? (
        <p className="mt-1 text-number text-ink-primary tabular-nums">
          {value}
        </p>
      ) : (
        <p className="mt-1.5 text-sm text-ink-primary">{t("common.noData")}</p>
      )}
      {progress && value ? (
        <div className="mt-auto pt-2">
          <ProgressBar {...progress} tone={area} />
        </div>
      ) : null}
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
