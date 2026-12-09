"use client";

import { Check } from "lucide-react";
import { ChevronToggle } from "@/components/shared/motion-icons";
import Link from "next/link";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import {
  type ComponentProps,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  FOCUS_RING_OFFSET,
  SEGMENT_TRACK,
  segmentStateClass,
} from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { type SegmentLayout, segmentLayout } from "@/lib/segmented";

// Phần dùng chung của SegmentedNav và SegmentedField: đo chỗ trống, lớp của từng dạng, nút mở dropdown.

const SEGMENT_TAB =
  "rounded-full inline-flex min-h-control min-w-control cursor-pointer items-center justify-center gap-1.5 px-3 sm:px-3.5 text-sm sm:text-[0.9375rem] [&_svg]:size-[18px] [&_svg]:shrink-0";

const SEGMENT_CELL =
  "rounded-[10px] flex min-h-[3.5rem] sm:min-h-[4.75rem] min-w-0 cursor-pointer flex-col items-center justify-center gap-1 sm:gap-1.5 px-1.5 py-1.5 sm:py-2 text-center text-sm leading-snug wrap-anywhere [&_svg]:size-5 sm:[&_svg]:size-[22px] [&_svg]:shrink-0";

/** 3 mục: 3 cột nếu đủ chỗ, không thì 2; 4 mục: 2 cột. Quá hẹp (chữ to) thì 1 cột. */
function segmentGridClass(count: number): string {
  return cn(
    "grid w-full rounded-[12px] sm:rounded-[14px]",
    SEGMENT_TRACK,
    count === 3
      ? "grid-cols-[repeat(auto-fit,minmax(min(100%,max(6.5rem,calc(33.333%_-_0.25rem))),1fr))]"
      : "grid-cols-[repeat(auto-fit,minmax(min(100%,max(7rem,calc(50%_-_0.25rem))),1fr))]",
  );
}

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Đo một hàng ẩn chứa đủ mọi mục rồi chọn dạng hiển thị. Trước khi đo (render ở máy chủ):
 * ít mục là tabs được xuống dòng, từ 5 mục là dropdown.
 */
function useSegmentLayout(count: number): {
  rootRef: RefObject<HTMLDivElement | null>;
  sizerRef: RefObject<HTMLDivElement | null>;
  layout: SegmentLayout;
  measured: boolean;
} {
  const rootRef = useRef<HTMLDivElement>(null);
  const sizerRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<SegmentLayout | null>(null);

  useIsoLayoutEffect(() => {
    const root = rootRef.current;
    const sizer = sizerRef.current;
    if (!root || !sizer) return;
    const wideQuery = window.matchMedia("(min-width: 768px)");
    const measure = () => {
      // Đang bị ẩn (trang giữ lại, sheet đang đóng) thì không đo được.
      if (root.clientWidth === 0) return;
      const fits = sizer.offsetWidth <= root.clientWidth + 1;
      setState(segmentLayout(count, fits, wideQuery.matches));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    observer.observe(sizer);
    wideQuery.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      wideQuery.removeEventListener("change", measure);
    };
  }, [count]);

  return {
    rootRef,
    sizerRef,
    layout: state ?? segmentLayout(count, true, false),
    measured: state !== null,
  };
}

/** Hàng đo: ẩn, không chiếm chỗ, không làm trang cuộn ngang, trình đọc màn hình bỏ qua. */
function SegmentSizer({
  sizerRef,
  items,
}: {
  sizerRef: RefObject<HTMLDivElement | null>;
  items: ReactNode[];
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none invisible absolute inset-x-0 top-0 h-0 overflow-hidden"
    >
      <div ref={sizerRef} className={cn("flex w-max", SEGMENT_TRACK)}>
        {items.map((item, i) => (
          <span key={i} className={cn(SEGMENT_TAB, "whitespace-nowrap")}>
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function SegmentDropdownButton({
  icon,
  text,
  placeholder,
  invalid,
  className,
  ...props
}: Omit<ComponentProps<"button">, "children"> & {
  icon?: ReactNode;
  text?: string;
  placeholder?: string;
  invalid?: boolean;
}) {
  return (
    <button
      type="button"
      className={cn(
        "SegmentDropdownButton flex min-h-control-lg w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-field bg-surface-base px-3.5 text-left text-sm sm:text-base text-ink-primary aria-disabled:cursor-not-allowed aria-disabled:opacity-70 [&_svg]:size-[18px] sm:[&_svg]:size-5 [&_svg]:shrink-0",
        invalid && "border-danger",
        FOCUS_RING_OFFSET,
        className,
      )}
      {...props}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        {text ? icon : null}
        <span className={cn("wrap-anywhere", !text && "text-ink-secondary")}>
          {text ?? placeholder}
        </span>
      </span>
      <ChevronToggle />
    </button>
  );
}

export type SegmentedNavItem = {
  key: string;
  label: string;
  href: string;
  /** Phần tử icon Lucide: dùng trong lưới và dropdown (và trong tabs nếu `tabIcons`). */
  icon: ReactNode;
};

type NavProps = {
  /** Tên nhóm cho trình đọc màn hình. */
  label: string;
  /** Nhãn nhìn thấy của dropdown, để người dùng biết đang ở nhóm nào. */
  menuLabel?: string;
  items: SegmentedNavItem[];
  activeKey: string | null;
  /** false: giữ vị trí cuộn khi chuyển. */
  scroll?: boolean;
  tabIcons?: boolean;
  /** Căn thanh tabs sang phải trong chỗ còn lại. */
  alignEnd?: boolean;
  /** Tên component dùng nó, gắn vào phần tử gốc (AD-10). */
  className?: string;
};

/** Nhóm chuyển trang: link thật, mục đang mở có aria-current; tự chọn tabs, lưới hoặc dropdown. */
export function SegmentedNav({
  label,
  menuLabel,
  items,
  activeKey,
  scroll,
  tabIcons = false,
  alignEnd = false,
  className,
}: NavProps) {
  const { rootRef, sizerRef, layout, measured } = useSegmentLayout(
    items.length,
  );
  const active = items.find((item) => item.key === activeKey);

  return (
    <nav aria-label={label} className={cn("SegmentedNav", className)}>
      <div
        ref={rootRef}
        data-layout={layout}
        className={cn(
          "relative flex w-full min-w-0 flex-col",
          alignEnd && "items-end",
        )}
      >
        <SegmentSizer
          sizerRef={sizerRef}
          items={items.map((item) => (
            <>
              {tabIcons ? item.icon : null}
              {item.label}
            </>
          ))}
        />
        {layout === "dropdown" ? (
          <>
            {menuLabel ? (
              <span className="mb-1.5 text-sm font-medium text-ink-primary">
                {menuLabel}
              </span>
            ) : null}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SegmentDropdownButton
                  icon={active?.icon}
                  text={active?.label}
                  placeholder={menuLabel ?? label}
                  aria-label={`${menuLabel ?? label}: ${active?.label ?? ""}`}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="max-h-[var(--radix-dropdown-menu-content-available-height)] w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto"
              >
                {items.map((item) => {
                  const selected = item.key === activeKey;
                  return (
                    <DropdownMenuItem key={item.key} asChild>
                      <Link
                        href={item.href}
                        scroll={scroll}
                        aria-current={selected ? "page" : undefined}
                        className={cn(
                          "[&_svg]:size-5 [&_svg]:shrink-0",
                          selected && "font-semibold",
                        )}
                      >
                        {item.icon}
                        <span className="flex-1 wrap-anywhere">
                          {item.label}
                        </span>
                        {selected ? <Check aria-hidden="true" /> : null}
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <ul
            className={
              layout === "grid"
                ? segmentGridClass(items.length)
                : cn(
                    "flex w-fit max-w-full",
                    !measured && "flex-wrap",
                    SEGMENT_TRACK,
                    "rounded-[1.375rem] sm:rounded-[1.75rem]",
                  )
            }
          >
            {items.map((item) => {
              const selected = item.key === activeKey;
              return (
                <li key={item.key} className="flex min-w-0">
                  <Link
                    href={item.href}
                    scroll={scroll}
                    aria-current={selected ? "page" : undefined}
                    className={cn(
                      layout === "grid"
                        ? cn(SEGMENT_CELL, "w-full")
                        : cn(SEGMENT_TAB, "whitespace-nowrap"),
                      segmentStateClass(selected),
                    )}
                  >
                    {layout === "grid" || tabIcons ? item.icon : null}
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </nav>
  );
}

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  /** Phần tử icon Lucide: dùng trong lưới và dropdown (và trong tabs nếu `tabIcons`). */
  icon: ReactNode;
};

type FieldProps<T extends string> = {
  /** Tên nhóm cho trình đọc màn hình; nhãn nhìn thấy do nơi dùng đặt phía trên. */
  label: string;
  options: readonly SegmentedOption<T>[];
  /** null: chưa chọn. */
  value: T | null;
  onChange: (value: T) => void;
  /** id của phần tử gốc: khối tóm tắt lỗi đưa tiêu điểm tới đây. */
  id?: string;
  invalid?: boolean;
  describedBy?: string;
  /** Không đổi được: các mục khác bị khóa, mục đang chọn vẫn giữ. */
  locked?: boolean;
  /** Đang chặn ghi (mất mạng): vẫn focus được, chọn thì gọi `onBlocked`. */
  blocked?: boolean;
  onBlocked?: () => void;
  tabIcons?: boolean;
  /** Chữ trên dropdown khi chưa chọn. */
  placeholder?: string;
  className?: string;
};

/** Lựa chọn một trong biểu mẫu: radio thật (phím mũi tên đổi); tự chọn tabs, lưới hoặc dropdown. */
export function SegmentedField<T extends string>({
  label,
  options,
  value,
  onChange,
  id,
  invalid,
  describedBy,
  locked = false,
  blocked = false,
  onBlocked,
  tabIcons = false,
  placeholder,
  className,
}: FieldProps<T>) {
  const { rootRef, sizerRef, layout, measured } = useSegmentLayout(
    options.length,
  );
  const selected = options.find((option) => option.value === value);

  function choose(next: string) {
    if (blocked) {
      onBlocked?.();
      return;
    }
    if (!locked) onChange(next as T);
  }

  return (
    <div
      ref={rootRef}
      id={id}
      tabIndex={id ? -1 : undefined}
      data-layout={layout}
      className={cn(
        "SegmentedField relative flex w-full min-w-0 flex-col rounded-[12px] sm:rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-accent",
        className,
      )}
    >
      <SegmentSizer
        sizerRef={sizerRef}
        items={options.map((option) => (
          <>
            {tabIcons ? option.icon : null}
            {option.label}
          </>
        ))}
      />
      {layout === "dropdown" ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SegmentDropdownButton
              icon={selected?.icon}
              text={selected?.label}
              placeholder={placeholder ?? label}
              invalid={invalid}
              aria-label={`${label}: ${selected?.label ?? placeholder ?? ""}`}
              aria-describedby={describedBy}
              aria-disabled={blocked || undefined}
              disabled={locked}
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="z-[55] max-h-[var(--radix-dropdown-menu-content-available-height)] w-[var(--radix-dropdown-menu-trigger-width)] overflow-y-auto"
          >
            <DropdownMenuRadioGroup value={value ?? ""} onValueChange={choose}>
              {options.map((option) => (
                <DropdownMenuRadioItem key={option.value} value={option.value}>
                  <span className="flex min-w-0 flex-1 items-center gap-2.5 [&_svg]:size-5 [&_svg]:shrink-0">
                    {option.icon}
                    <span className="wrap-anywhere">{option.label}</span>
                  </span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <RadioGroupPrimitive.Root
          aria-label={label}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          aria-disabled={blocked || undefined}
          value={value ?? ""}
          onValueChange={choose}
          className={cn(
            layout === "grid"
              ? segmentGridClass(options.length)
              : cn(
                  "flex w-fit max-w-full",
                  !measured && "flex-wrap",
                  SEGMENT_TRACK,
                  "rounded-[1.375rem] sm:rounded-[1.75rem]",
                ),
            invalid && "border-danger",
          )}
        >
          {options.map((option) => {
            const checked = option.value === value;
            return (
              <RadioGroupPrimitive.Item
                key={option.value}
                value={option.value}
                disabled={locked && !checked}
                className={cn(
                  layout === "grid"
                    ? SEGMENT_CELL
                    : cn(SEGMENT_TAB, "whitespace-nowrap"),
                  "disabled:cursor-default",
                  segmentStateClass(checked),
                )}
              >
                {layout === "grid" || tabIcons ? option.icon : null}
                <span>{option.label}</span>
              </RadioGroupPrimitive.Item>
            );
          })}
        </RadioGroupPrimitive.Root>
      )}
    </div>
  );
}
