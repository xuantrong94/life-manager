"use client";

import * as React from "react";
import { Drawer as DrawerPrimitive } from "vaul";
import { cn } from "@/lib/cn";

export const DRAWER_OVERLAY_CLASS =
  "fixed inset-0 z-50 bg-black/40 md:!duration-150";

export const DRAWER_CONTENT_CLASS =
  "fixed inset-x-0 bottom-0 z-50 flex max-h-[90dvh] flex-col rounded-t-sheet border border-b-0 border-hairline bg-surface-base text-ink-primary outline-none md:inset-0 md:m-auto md:h-fit md:w-[27.5rem] md:max-w-[calc(100vw-2rem)] md:overflow-hidden md:rounded-sheet md:border-b md:!transform-none md:after:!hidden md:!duration-150 md:data-[state=open]:![animation-name:fadeIn] md:data-[state=closed]:![animation-name:fadeOut]";

function Drawer(props: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />;
}

/**
 * Ngăn kéo từ đáy theo token dự án. Dưới 768px là bottom sheet (vuốt xuống đóng);
 * từ 768px căn giữa như hộp thoại (CSS, không đổi cây React nên không mất nội dung),
 * ẩn đuôi ::after của vaul và đồng bộ hiệu ứng đóng/mở fade ≤ 150ms giữa khung và lớp phủ.
 */
function DrawerContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Overlay
        data-slot="drawer-overlay"
        className={DRAWER_OVERLAY_CLASS}
      />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        className={cn(DRAWER_CONTENT_CLASS, className)}
        {...props}
      >
        <DrawerPrimitive.Handle
          data-slot="drawer-handle"
          className="!my-2 !h-1 !w-10 !bg-field md:!hidden"
        />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPrimitive.Portal>
  );
}

function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("text-title", className)}
      {...props}
    />
  );
}

function DrawerDescription(
  props: React.ComponentProps<typeof DrawerPrimitive.Description>,
) {
  return (
    <DrawerPrimitive.Description data-slot="drawer-description" {...props} />
  );
}

export { Drawer, DrawerContent, DrawerDescription, DrawerTitle };
