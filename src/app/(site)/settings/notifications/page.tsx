import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";
import { Skeleton } from "@/components/shared/Skeleton";
import { NotificationTypeList } from "@/features/notifications/components/NotificationTypeList";
import { WebPushCard } from "@/features/notifications/components/WebPushCard";
import { TelegramLinkCard } from "@/features/notifications/components/TelegramLinkCard";
import {
  getChannelView,
  getPrefsView,
  listPushDevices,
} from "@/features/notifications/queries";
import { isTelegramConfigured } from "@/features/notifications/telegram";
import {
  isWebPushConfigured,
  vapidPublicKey,
} from "@/features/notifications/webpush";
import { requireUser } from "@/lib/auth";
import { t } from "@/lib/i18n/vi";

function NotificationsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-4">
      <span className="sr-only">{t("notifications.telegram.loading")}</span>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex flex-col gap-2.5 rounded-card border border-hairline p-4"
        >
          <Skeleton className="h-4 w-3/10" />
          <Skeleton className="h-control-lg w-full rounded-xl" />
        </div>
      ))}
    </div>
  );
}

async function NotificationsContent() {
  const user = await requireUser();
  const [channel, prefs, devices] = await Promise.all([
    getChannelView(user.id),
    getPrefsView(user.id),
    listPushDevices(user.id),
  ]);
  return (
    <div className="flex flex-col gap-4">
      <TelegramLinkCard
        channel={channel}
        configured={isTelegramConfigured()}
      />
      <WebPushCard
        configured={isWebPushConfigured()}
        publicKey={vapidPublicKey()}
        devices={devices.map((d) => ({ ...d, createdAt: d.createdAt.toISOString() }))}
      />
      <NotificationTypeList initial={prefs} linked={channel.linked || devices.length > 0} />
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <div className="NotificationsPage max-w-[640px]">
      <Link
        href="/settings"
        className="inline-flex items-center gap-1 text-sm text-ink-secondary hover:text-ink-primary"
      >
        <ChevronLeft aria-hidden="true" strokeWidth={1.75} className="size-4" />
        {t("notifications.back")}
      </Link>
      <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
        {t("notifications.title")}
      </h1>
      <p className="text-base text-ink-secondary">
        {t("notifications.subtitle")}
      </p>
      <FeedbackSlot className="mb-1" />
      <Suspense fallback={<NotificationsSkeleton />}>
        <NotificationsContent />
      </Suspense>
    </div>
  );
}
