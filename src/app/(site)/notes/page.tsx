import { NotebookPen } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { t } from "@/lib/i18n/vi";

export default function Page() {
  return (
    <EmptyState
      icon={NotebookPen}
      title={t("nav.notes")}
      message={t("common.comingSoon")}
      titleAs="h1"
    />
  );
}
