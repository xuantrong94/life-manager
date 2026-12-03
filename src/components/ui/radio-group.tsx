"use client";

import * as React from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";

// radio-group của shadcn (new-york-v4): giữ API; bỏ chấm tròn mặc định vì nơi dùng tự vẽ nội dung từng lựa chọn,
// màu theo token của dự án và dùng `cn` sẵn có.
function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      className={cn("flex flex-wrap gap-2", className)}
      {...props}
    />
  );
}

function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      className={cn(
        "grid size-control shrink-0 cursor-pointer place-items-center text-ink-primary disabled:cursor-not-allowed disabled:opacity-50",
        FOCUS_RING_OFFSET,
        className,
      )}
      {...props}
    />
  );
}

export { RadioGroup, RadioGroupItem };
