import { Settings } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { t } from "@/lib/i18n/vi";

export default function Page() {
  return (
    <EmptyState
      icon={Settings}
      title={t("nav.settings")}
      message={t("common.comingSoon")}
      titleAs="h1"
    />
  );
}
