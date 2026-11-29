"use client";

import { Check } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CARD_COLORS, type CardColor } from "@/lib/card-colors";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

type Props = {
  /** Nhãn hiện trên nhóm. */
  label: string;
  /** Tên nhóm cho trình đọc màn hình. */
  groupLabel: string;
  value: CardColor;
  onChange: (value: CardColor) => void;
};

/** Nhóm radio chọn một trong 6 màu thẻ; màu đang chọn có dấu ✓ và viền, không chỉ khác màu. */
export function ColorPicker({ label, groupLabel, value, onChange }: Props) {
  return (
    <div className="ColorPicker">
      <span className="mb-1.5 block text-sm font-medium text-ink-primary">
        {label}
      </span>
      <RadioGroup
        aria-label={groupLabel}
        value={value}
        onValueChange={(next) => onChange(next as CardColor)}
      >
        {(Object.keys(CARD_COLORS) as CardColor[]).map((key) => (
          <RadioGroupItem
            key={key}
            value={key}
            aria-label={t(`common.colors.${key}` as const)}
            className={cn(
              "rounded-full",
              CARD_COLORS[key],
              value === key
                ? "border-2 border-accent forced-colors:forced-color-adjust-none forced-colors:border-[Highlight] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]"
                : "border border-field",
            )}
          >
            {value === key ? (
              <Check aria-hidden="true" className="size-5" strokeWidth={2.25} />
            ) : null}
          </RadioGroupItem>
        ))}
      </RadioGroup>
    </div>
  );
}
