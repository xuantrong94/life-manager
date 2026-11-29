import { Sprout } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { habitTabHref } from "@/features/habits/schema";
import { t } from "@/lib/i18n/vi";

export default function HabitNotFound() {
  return (
    <div className="HabitNotFound mx-auto w-full max-w-[640px]">
      <EmptyState
        icon={Sprout}
        title={t("habits.detail.notFoundTitle")}
        message={t("habits.detail.notFoundMessage")}
        titleAs="h1"
        action={
          <Button asChild>
            <Link href={habitTabHref("list")}>
              {t("habits.detail.backToList")}
            </Link>
          </Button>
        }
      />
    </div>
  );
}
