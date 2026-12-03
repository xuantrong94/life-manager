import * as React from "react";
import { cn } from "@/lib/cn";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-control-lg w-full rounded-lg border border-field bg-surface-subtle px-3.5 text-base text-ink-primary outline-none transition-colors placeholder:text-ink-secondary focus:border-accent focus:bg-surface-base focus:ring-2 focus:ring-accent aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-70",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
