"use client";

import { useState, useTransition } from "react";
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
      className="ShoppingListSheet"
      footer={
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            {t("meals.shopping.createSheet.cancel")}
          </Button>
          <Button
            type="button"
            requiresOnline
            className="flex-1"
            onClick={handleSubmit}
            disabled={pending}
          >
            {pending
              ? t("meals.shopping.createSheet.creating")
              : t("meals.shopping.createSheet.submit")}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 px-4 py-3">
        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-danger px-3 py-2 text-sm text-danger"
          >
            {error}
          </p>
        ) : null}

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
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="shopping-date-from">
              {t("meals.shopping.createSheet.fromLabel")}
            </Label>
            <Input
              id="shopping-date-from"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="shopping-date-to">
              {t("meals.shopping.createSheet.toLabel")}
            </Label>
            <Input
              id="shopping-date-to"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
        </div>

        <p className="text-[0.8125rem] text-ink-secondary">
          {t("meals.shopping.createSheet.hint")}
        </p>
      </div>
    </Sheet>
  );
}
