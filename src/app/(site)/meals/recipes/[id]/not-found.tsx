import { ChefHat } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/vi";

export default function RecipeNotFound() {
  return (
    <div className="RecipeNotFound mx-auto w-full max-w-[640px]">
      <EmptyState
        icon={ChefHat}
        title={t("meals.notFoundTitle")}
        message={t("meals.notFoundMessage")}
        titleAs="h1"
        action={
          <Button asChild>
            <Link href="/meals">{t("meals.backToLibrary")}</Link>
          </Button>
        }
      />
    </div>
  );
}
