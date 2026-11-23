import { ChevronRight, LogOut } from "lucide-react";
import Link from "next/link";
import { logoutAction } from "@/features/auth/actions";
import { MORE_CHILDREN } from "@/lib/navigation";
import { t } from "@/lib/i18n/vi";

const rowClass =
  "flex min-h-14 w-full items-center gap-3.5 border-t border-hairline px-4 text-base outline-none first:border-t-0 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent";

export default function MorePage() {
  return (
    <>
      <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em]">
        {t("nav.more")}
      </h1>
      <p className="mb-4 text-base text-ink-secondary">
        {t("nav.moreSubtitle")}
      </p>
      <ul className="overflow-hidden rounded-card border border-hairline">
        {MORE_CHILDREN.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.key}>
              <Link href={item.href} className={rowClass}>
                <Icon
                  aria-hidden="true"
                  className="size-[22px] text-ink-secondary"
                  strokeWidth={1.75}
                />
                <span className="flex-1">{t(item.label)}</span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-[18px] text-ink-secondary"
                  strokeWidth={1.75}
                />
              </Link>
            </li>
          );
        })}
        <li>
          <form action={logoutAction}>
            <button
              type="submit"
              className={`${rowClass} cursor-pointer text-danger`}
            >
              <LogOut
                aria-hidden="true"
                className="size-[22px]"
                strokeWidth={1.75}
              />
              <span className="flex-1 text-left">{t("auth.logout")}</span>
            </button>
          </form>
        </li>
      </ul>
    </>
  );
}
