import { Bell, ChevronRight, LogOut } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/features/auth/actions";
import { ProfileForm } from "@/features/settings/components/ProfileForm";
import { ThemePicker } from "@/features/settings/components/ThemePicker";
import { getSettings } from "@/features/settings/queries";
import { requireUser } from "@/lib/auth";
import { t } from "@/lib/i18n/vi";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

function SettingsSkeleton() {
  return (
    <div role="status" aria-busy="true" className="flex flex-col gap-4">
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex flex-col gap-2.5 rounded-card border border-hairline p-4">
        <Skeleton className="h-4 w-3/10" />
        <Skeleton className="h-control-lg w-full rounded-xl" />
        <Skeleton className="h-3.5 w-1/2" />
      </div>
      <div className="flex flex-col gap-2.5 rounded-card border border-hairline p-4">
        <Skeleton className="h-4 w-3/10" />
        <Skeleton className="h-[3.375rem] w-7/10 rounded-pill" />
      </div>
    </div>
  );
}

async function SettingsContent() {
  const user = await requireUser();
  const settings = await getSettings(user.id);
  return (
    <div className="flex flex-col gap-4">
      <section
        aria-labelledby="settings-profile-heading"
        className="rounded-card border border-hairline p-4"
      >
        <h2
          id="settings-profile-heading"
          className="mb-3 text-title text-ink-primary"
        >
          {t("settings.profileTitle")}
        </h2>
        <ProfileForm initialName={user.name} email={user.email} />
      </section>
      <section
        aria-labelledby="settings-appearance-heading"
        className="rounded-card border border-hairline p-4"
      >
        <h2
          id="settings-appearance-heading"
          className="mb-3 text-title text-ink-primary"
        >
          {t("settings.appearanceTitle")}
        </h2>
        <ThemePicker initialTheme={settings.theme} />
      </section>
      <Link
        href="/settings/notifications"
        className="flex items-center gap-3 rounded-card border border-hairline p-4 transition-colors hover:bg-surface-subtle"
      >
        <Bell aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 text-ink-secondary" />
        <span className="min-w-0 flex-1">
          <span className="block text-title text-ink-primary">
            {t("settings.notificationsLink")}
          </span>
          <span className="block text-[0.8125rem] text-ink-secondary">
            {t("settings.notificationsLinkHint")}
          </span>
        </span>
        <ChevronRight aria-hidden="true" strokeWidth={1.75} className="size-5 shrink-0 text-ink-secondary" />
      </Link>
      <form action={logoutAction}>
        <Button
          type="submit"
          variant="outline"
          className="w-full cursor-pointer"
        >
          <LogOut aria-hidden="true" strokeWidth={1.75} />
          <span>{t("auth.logout")}</span>
        </Button>
      </form>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="SettingsPage max-w-[640px]">
      <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
        {t("settings.title")}
      </h1>
      <p className="text-base text-ink-secondary">{t("settings.subtitle")}</p>
      <FeedbackSlot className="mb-1" />
      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}
