"use client";

import type { LucideIcon } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/cn";

type Props<T extends string> = {
  /** Nhãn hiện trên nhóm. */
  label: string;
  /** Tên nhóm cho trình đọc màn hình. */
  groupLabel: string;
  options: readonly { value: T; label: string; icon: LucideIcon }[];
  value: T;
  onChange: (value: T) => void;
};

/** Nhóm radio chọn một biểu tượng; phím mũi tên đổi lựa chọn. */
export function IconPicker<T extends string>({
  label,
  groupLabel,
  options,
  value,
  onChange,
}: Props<T>) {
  return (
    <div className="IconPicker">
      <span className="mb-1.5 block text-sm font-medium text-ink-primary">
        {label}
      </span>
      <RadioGroup
        aria-label={groupLabel}
        value={value}
        onValueChange={(next) => onChange(next as T)}
      >
        {options.map(({ value: key, label: name, icon: Icon }) => (
          <RadioGroupItem
            key={key}
            value={key}
            aria-label={name}
            className={cn(
              "rounded-xl",
              value === key
                ? "border-2 border-accent bg-card-green forced-colors:forced-color-adjust-none forced-colors:border-[Highlight] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]"
                : "border border-field bg-surface-base hover:bg-surface-subtle",
            )}
          >
            <Icon
              aria-hidden="true"
              className="size-[22px]"
              strokeWidth={1.75}
            />
          </RadioGroupItem>
        ))}
      </RadioGroup>
    </div>
  );
}
