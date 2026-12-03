"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { SEGMENT_TRACK } from "@/lib/active-style";
import { cn } from "@/lib/cn";

// Tabs của shadcn (new-york-v4) trên gói radix-ui sẵn có: giữ API, màu theo token và kiểu thanh chọn của dự án.

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col", className)}
      {...props}
    />
  );
}

function TabsList({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "flex w-fit max-w-full flex-wrap",
        SEGMENT_TRACK,
        // Một hàng thì tròn như viên thuốc; xuống dòng (chữ to) thì thành khung bo lớn, không méo.
        "rounded-[1.375rem] sm:rounded-[1.75rem]",
        className,
      )}
      {...props}
    />
  );
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex min-h-control min-w-control cursor-pointer rounded-full items-center justify-center px-3 sm:px-4 text-sm sm:text-[0.9375rem] whitespace-nowrap disabled:cursor-default",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("outline-none data-[state=inactive]:hidden", className)}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger };
