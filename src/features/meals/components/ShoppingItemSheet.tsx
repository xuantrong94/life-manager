"use client";

import { AlertCircle, Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { Chip } from "@/components/shared/Chip";
import { ChipRow } from "@/components/shared/ChipRow";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { saveShoppingItemAction } from "@/features/meals/actions";
import type { ShoppingItemRecord } from "@/features/meals/queries";
import {
  SHOPPING_GROUPS,
  type ShoppingGroup,
  shoppingGroup,
} from "@/features/meals/shopping";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listId: string;
  item?: ShoppingItemRecord | null;
  onSaved: () => void;
};

/** Sheet thêm mới (source=manual) hoặc sửa một mục trong Danh sách đi chợ. */
export function ShoppingItemSheet({
  open,
  onOpenChange,
  listId,
  item,
  onSaved,
}: Props) {
  const [name, setName] = useState(item?.name ?? "");
  const [qtyText, setQtyText] = useState(
    item?.qty !== null && item?.qty !== undefined ? String(item.qty) : "",
  );
  const [unit, setUnit] = useState(item?.unit ?? "");
  const [group, setGroup] = useState<ShoppingGroup>(item?.group ?? "other");
  const [groupTouched, setGroupTouched] = useState(Boolean(item));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleNameChange(value: string) {
    setName(value);
    if (!groupTouched && value.trim().length > 1) {
      setGroup(shoppingGroup(value));
    }
  }

  function handleSubmit() {
    setError(null);
    const trimmedQty = qtyText.trim().replace(",", ".");
    let qty: number | null = null;
    if (trimmedQty !== "") {
      const num = Number(trimmedQty);
      if (!Number.isFinite(num) || !(num > 0)) {
        setError(t("meals.shopping.errors.qty"));
        return;
      }
      qty = num;
    }

    startTransition(async () => {
      const res = await saveShoppingItemAction({
        listId,
        itemId: item?.id,
        name,
        qty,
        unit: qty === null ? "" : unit,
        group,
      });
      if (!res.ok) {
        setError(res.error.message);
        notifyError(res.error.message);
        return;
      }
      notifyInfo(t("meals.shopping.toasts.savedItem"));
      onOpenChange(false);
      onSaved();
    });
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={
        item
          ? t("meals.shopping.itemSheet.editTitle")
          : t("meals.shopping.itemSheet.addTitle")
      }
      className="ShoppingItemSheet md:w-[32rem]"
      footer={
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1 cursor-pointer"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            {t("meals.shopping.itemSheet.cancel")}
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
                ? t("meals.shopping.itemSheet.saving")
                : t("meals.shopping.itemSheet.save")}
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
            <Label htmlFor="shopping-item-name">
              {t("meals.shopping.itemSheet.nameLabel")}
            </Label>
            <Input
              id="shopping-item-name"
              type="text"
              value={name}
              maxLength={80}
              placeholder={t("meals.shopping.itemSheet.namePlaceholder")}
              onChange={(e) => handleNameChange(e.target.value)}
              data-autofocus=""
              className="bg-surface-subtle"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="shopping-item-qty">
                {t("meals.shopping.itemSheet.qtyLabel")}
              </Label>
              <Input
                id="shopping-item-qty"
                type="text"
                inputMode="decimal"
                value={qtyText}
                onChange={(e) => setQtyText(e.target.value)}
                className="bg-surface-subtle"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="shopping-item-unit">
                {t("meals.shopping.itemSheet.unitLabel")}
              </Label>
              <Input
                id="shopping-item-unit"
                type="text"
                value={unit}
                maxLength={20}
                placeholder={t("meals.shopping.itemSheet.unitPlaceholder")}
                onChange={(e) => setUnit(e.target.value)}
                className="bg-surface-subtle"
              />
            </div>
          </div>

          <div className="border-t border-hairline pt-3">
            <fieldset className="flex flex-col gap-2 border-0 p-0">
              <legend className="mb-1.5 text-sm font-semibold text-ink-primary">
                {t("meals.shopping.itemSheet.groupLabel")}
              </legend>
              <ChipRow label={t("meals.shopping.itemSheet.groupLabel")}>
                {SHOPPING_GROUPS.map((g) => (
                  <Chip
                    key={g}
                    selected={group === g}
                    onSelect={() => {
                      setGroup(g);
                      setGroupTouched(true);
                    }}
                    className="h-control px-3.5 text-[0.9375rem] whitespace-nowrap before:inset-0"
                  >
                    {t(`meals.shopping.groups.${g}` as const)}
                  </Chip>
                ))}
              </ChipRow>
            </fieldset>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
