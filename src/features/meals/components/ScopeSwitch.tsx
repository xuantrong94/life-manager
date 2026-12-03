"use client";

import { User, Users } from "lucide-react";
import { SegmentedNav } from "@/components/shared/Segmented";
import type { MealScope } from "@/features/meals/access";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

type Props = {
  scope: MealScope;
  privateHref: string;
  roomHref: string;
  hasRoom: boolean;
  roomName?: string | null;
  className?: string;
};

/** Công tắc chuyển phạm vi Riêng tư | Phòng ở đầu Thực đơn tuần và Danh sách đi chợ. */
export function ScopeSwitch({
  scope,
  privateHref,
  roomHref,
  hasRoom,
  roomName,
  className,
}: Props) {
  const roomLabel =
    hasRoom && roomName
      ? `${t("meals.room.scopeRoom")}: ${roomName}`
      : t("meals.room.scopeRoom");

  return (
    <div className={cn("ScopeSwitch min-w-0", className)}>
      <SegmentedNav
        label={t("meals.room.scopeLabel")}
        activeKey={scope}
        tabIcons
        items={[
          {
            key: "private",
            label: t("meals.room.scopePrivate"),
            href: privateHref,
            icon: <User aria-hidden="true" strokeWidth={1.75} />,
          },
          {
            key: "room",
            label: roomLabel,
            href: hasRoom ? roomHref : "/meals/room",
            icon: <Users aria-hidden="true" strokeWidth={1.75} />,
          },
        ]}
      />
    </div>
  );
}
