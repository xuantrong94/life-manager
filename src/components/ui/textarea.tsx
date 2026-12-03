import * as React from "react";
import { cn } from "@/lib/cn";

// Textarea của shadcn (new-york-v4): giữ API, thay lớp màu bằng token của dự án (giống Input) và dùng `cn` sẵn có.
export function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-[4.5rem] sm:min-h-[5.5rem] w-full rounded-lg border border-field bg-surface-subtle px-3.5 py-2 sm:py-2.5 text-base text-ink-primary outline-none transition-colors placeholder:text-ink-secondary focus:border-accent focus:bg-surface-base focus:ring-2 focus:ring-accent aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-70",
        className,
      )}
      {...props}
    />
  );
}
