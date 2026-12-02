"use client";

import { User, Users } from "lucide-react";
import { SegmentedNav } from "@/components/shared/Segmented";
import type { MealScope } from "@/features/meals/access";
import { t } from "@/lib/i18n/vi";

type Props = {
  scope: MealScope;
  privateHref: string;
  roomHref: string;
  hasRoom: boolean;
  roomName?: string | null;
};

/** Công tắc chuyển phạm vi Riêng tư | Phòng ở đầu Thực đơn tuần và Danh sách đi chợ (FR-48). */
export function ScopeSwitch({
  scope,
  privateHref,
  roomHref,
  hasRoom,
  roomName,
}: Props) {
  const roomLabel = hasRoom && roomName
    ? `${t("meals.room.scopeRoom")}: ${roomName}`
    : t("meals.room.scopeRoom");

  return (
    <div className="ScopeSwitch">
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
