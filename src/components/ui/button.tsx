"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "inline-flex min-h-control-lg items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 sm:px-6 text-sm sm:text-base font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base disabled:pointer-events-none disabled:opacity-70 aria-disabled:cursor-not-allowed aria-disabled:opacity-70 [&_svg]:size-[18px] sm:[&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-accent text-on-accent hover:opacity-90",
        outline:
          "border border-field bg-transparent text-ink-primary hover:bg-surface-subtle",
        ghost: "bg-transparent text-ink-primary hover:bg-surface-subtle",
        danger: "bg-danger text-surface-base hover:opacity-90",
      },
      size: {
        default: "",
        icon: "min-h-control size-control p-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  requiresOnline = false,
  onClick,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Nút ghi dữ liệu: mất mạng thì aria-disabled (vẫn focus được), bấm hiện toast và không chạy hành động. */
    requiresOnline?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";
  const { blocked, guard } = useRequireOnline(requiresOnline);
  return (
    <Comp
      data-slot="button"
      aria-disabled={blocked || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      onClick={guard(onClick)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
