"use client";

import Link from "next/link";
import { Card } from "@/components/shared/Card";
import type { AreaTone } from "@/components/shared/ProgressBar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t, type ViKey } from "@/lib/i18n/vi";
import { NAV_ITEMS, type NavItem } from "@/lib/navigation";

const ALL_NAV: NavItem[] = [...NAV_ITEMS.primary, ...NAV_ITEMS.secondary];

function findNav(key: string): NavItem {
  return ALL_NAV.find((item) => item.key === key) ?? NAV_ITEMS.primary[0];
}

const GUIDE_STEPS: readonly {
  navKey: string;
  area: AreaTone;
  titleKey: ViKey;
  descKey: ViKey;
  actionKey: ViKey;
  href: string;
}[] = [
  {
    navKey: "todo",
    area: "blue",
    titleKey: "dashboard.guide.steps.todo.title",
    descKey: "dashboard.guide.steps.todo.desc",
    actionKey: "dashboard.guide.steps.todo.action",
    href: "/todo",
  },
  {
    navKey: "finance",
    area: "green",
    titleKey: "dashboard.guide.steps.budget.title",
    descKey: "dashboard.guide.steps.budget.desc",
    actionKey: "dashboard.guide.steps.budget.action",
    href: "/finance?tab=budgets",
  },
  {
    navKey: "habits",
    area: "purple",
    titleKey: "dashboard.guide.steps.habit.title",
    descKey: "dashboard.guide.steps.habit.desc",
    actionKey: "dashboard.guide.steps.habit.action",
    href: "/habits",
  },
];

const GUIDE_AREAS: readonly {
  navKey: string;
  descKey: ViKey;
  tintClass: string;
  withLink: boolean;
}[] = [
  {
    navKey: "home",
    descKey: "dashboard.guide.areas.home",
    tintClass: "bg-card-green text-ink-primary",
    withLink: false,
  },
  {
    navKey: "calendar",
    descKey: "dashboard.guide.areas.calendar",
    tintClass: "bg-card-blue text-ink-primary",
    withLink: true,
  },
  {
    navKey: "todo",
    descKey: "dashboard.guide.areas.todo",
    tintClass: "bg-card-blue text-ink-primary",
    withLink: true,
  },
  {
    navKey: "finance",
    descKey: "dashboard.guide.areas.finance",
    tintClass: "bg-card-green text-ink-primary",
    withLink: true,
  },
  {
    navKey: "habits",
    descKey: "dashboard.guide.areas.habits",
    tintClass: "bg-card-purple text-ink-primary",
    withLink: true,
  },
  {
    navKey: "meals",
    descKey: "dashboard.guide.areas.meals",
    tintClass: "bg-card-orange text-ink-primary",
    withLink: true,
  },
];

/** Hướng dẫn sử dụng độc lập cho người dùng mới (3 bước bắt đầu nhanh + accordion 6 khu vực); có thể nhúng vào popup sau này. */
export function UserGuide({ className }: { className?: string }) {
  return (
    <div className={cn("UserGuide flex flex-col gap-5", className)}>
      <section className="flex flex-col gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink-primary">
            {t("dashboard.guide.title")}
          </h2>
          <p className="mt-0.5 text-meta text-ink-secondary">
            {t("dashboard.guide.subtitle")}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {GUIDE_STEPS.map((step) => {
            const nav = findNav(step.navKey);
            return (
              <Card
                key={step.navKey}
                variant="step"
                area={step.area}
                icon={nav.icon}
                title={t(step.titleKey)}
                description={t(step.descKey)}
                actionLabel={t(step.actionKey)}
                href={step.href}
              />
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold text-ink-primary">
          {t("dashboard.guide.areasTitle")}
        </h2>

        <Accordion
          type="single"
          collapsible
          defaultValue="home"
          className="overflow-hidden rounded-card border border-hairline bg-surface-base"
        >
          {GUIDE_AREAS.map((area) => {
            const nav = findNav(area.navKey);
            const Icon = nav.icon;
            const label = t(nav.label);
            return (
              <AccordionItem key={area.navKey} value={area.navKey}>
                <AccordionTrigger>
                  <span className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-[10px]",
                        area.tintClass,
                      )}
                    >
                      <Icon className="size-[22px]" strokeWidth={1.75} />
                    </span>
                    <span>{label}</span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="px-4 md:pl-[68px]">
                  <p className="leading-relaxed text-ink-primary">
                    {t(area.descKey)}
                  </p>
                  {area.withLink ? (
                    <Link
                      href={nav.href}
                      className={cn(
                        "mt-1 inline-flex min-h-control items-center gap-1 rounded-md text-sm font-semibold text-accent hover:underline",
                        FOCUS_RING_OFFSET,
                      )}
                    >
                      <span>
                        {t("dashboard.guide.openArea").replace("{area}", label)}
                      </span>
                      <span aria-hidden="true" className="text-base leading-none">
                        ›
                      </span>
                    </Link>
                  ) : null}
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </section>
    </div>
  );
}
