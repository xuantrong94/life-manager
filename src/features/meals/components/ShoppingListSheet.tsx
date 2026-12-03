"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { DatePicker } from "@/components/shared/DatePicker";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MealScope } from "@/features/meals/access";
import { createShoppingListAction } from "@/features/meals/actions";
import { addDays, startOfWeek } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";
import { useSheetNavigate } from "./useSheetNavigate";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scope?: MealScope;
  today: string;
};

/** Sheet tạo Danh sách đi chợ theo khoảng ngày (tối đa 14 ngày, chỉ lấy tuần đã duyệt). */
export function ShoppingListSheet({
  open,
  onOpenChange,
  scope = "private",
  today,
}: Props) {
  const navigate = useSheetNavigate(() => onOpenChange(false));
  const monday = startOfWeek(today);
  const sunday = addDays(monday, 6);
  const [name, setName] = useState("");
  const [dateFrom, setDateFrom] = useState(monday);
  const [dateTo, setDateTo] = useState(sunday);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit() {
    setError(null);
    startTransition(async () => {
      const res = await createShoppingListAction({
        scope,
        name,
        dateFrom,
        dateTo,
      });
      if (!res.ok) {
        setError(res.error.message);
        notifyError(res.error.message);
        return;
      }
      notifyInfo(t("meals.shopping.toasts.created"));
      navigate(`/meals/shopping/${res.data.listId}`);
    });
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={t("meals.shopping.createSheet.title")}
      className="ShoppingListSheet md:w-[32rem]"
      footer={
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1 cursor-pointer"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            {t("meals.shopping.createSheet.cancel")}
          </Button>
          <Button
            type="button"
            requiresOnline
            className="flex-1 cursor-pointer"
            onClick={handleSubmit}
            disabled={pending}
          >
            {pending ? (
              <Loader2
                aria-hidden="true"
                className="size-4 animate-spin motion-reduce:animate-none"
              />
            ) : null}
            <span>
              {pending
                ? t("meals.shopping.createSheet.creating")
                : t("meals.shopping.createSheet.submit")}
            </span>
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 px-4 py-3">
        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-control border border-danger/40 bg-card-pink px-3.5 py-2.5 text-sm text-danger"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="flex flex-col gap-3.5 rounded-card border border-hairline bg-surface-base p-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="shopping-list-name">
              {t("meals.shopping.createSheet.nameLabel")}
            </Label>
            <Input
              id="shopping-list-name"
              type="text"
              value={name}
              maxLength={80}
              placeholder={t("meals.shopping.createSheet.namePlaceholder")}
              onChange={(e) => setName(e.target.value)}
              data-autofocus=""
              className="bg-surface-subtle"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="shopping-date-from">
                {t("meals.shopping.createSheet.fromLabel")}
              </Label>
              <DatePicker
                id="shopping-date-from"
                value={dateFrom}
                onChange={setDateFrom}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="shopping-date-to">
                {t("meals.shopping.createSheet.toLabel")}
              </Label>
              <DatePicker
                id="shopping-date-to"
                value={dateTo}
                onChange={setDateTo}
              />
            </div>
          </div>

          <p className="text-meta text-ink-secondary">
            {t("meals.shopping.createSheet.hint")}
          </p>
        </div>
      </div>
    </Sheet>
  );
}
