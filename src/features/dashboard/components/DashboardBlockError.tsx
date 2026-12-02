"use client";

import { useRouter } from "next/navigation";
import { Component, type ReactNode } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

type ErrorProps = {
  /** Nhãn tên khối (ví dụ "To-do", "Thu chi", "Lịch"). */
  blockLabel: string;
  /** Tiêu đề khối hiển thị phía trên khung lỗi (nếu có). */
  heading?: string;
  onRetry?: () => void;
  className?: string;
};

/** Khung lỗi riêng cho từng khối trên Dashboard kèm nút "Thử lại" (một khối lỗi không làm sập khối khác). */
export function DashboardBlockError({
  blockLabel,
  heading,
  onRetry,
  className,
}: ErrorProps) {
  const router = useRouter();

  function handleRetry() {
    if (onRetry) {
      onRetry();
    } else {
      router.refresh();
    }
  }

  return (
    <section
      className={cn(
        "DashboardBlockError flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4",
        className,
      )}
    >
      {heading ? (
        <h2 className="text-base font-semibold text-ink-primary">{heading}</h2>
      ) : null}
      <div
        role="alert"
        className="rounded-lg border border-danger px-3 py-2.5 text-sm text-ink-primary"
      >
        <p className="font-semibold">
          {t("dashboard.error.title").replace("{block}", blockLabel)}
        </p>
        <p className="text-ink-secondary">{t("dashboard.error.message")}</p>
      </div>
      <div>
        <Button type="button" onClick={handleRetry}>
          {t("dashboard.error.retry")}
        </Button>
      </div>
    </section>
  );
}

type BoundaryProps = {
  blockLabel: string;
  heading?: string;
  children: ReactNode;
  className?: string;
};

type BoundaryState = {
  hasError: boolean;
};

class BlockErrorBoundaryInner extends Component<
  BoundaryProps & { onReset: () => void },
  BoundaryState
> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <DashboardBlockError
          blockLabel={this.props.blockLabel}
          heading={this.props.heading}
          className={this.props.className}
          onRetry={() => {
            this.setState({ hasError: false });
            this.props.onReset();
          }}
        />
      );
    }
    return this.props.children;
  }
}

/** Error Boundary bọc từng khối Dashboard; bấm Thử lại đặt lại trạng thái lỗi và làm mới dữ liệu máy chủ. */
export function DashboardBlockBoundary({
  blockLabel,
  heading,
  children,
  className,
}: BoundaryProps) {
  const router = useRouter();
  return (
    <BlockErrorBoundaryInner
      blockLabel={blockLabel}
      heading={heading}
      className={className}
      onReset={() => router.refresh()}
    >
      {children}
    </BlockErrorBoundaryInner>
  );
}

/** Khung chờ dùng chung cho các khối trên Dashboard (Suspense fallback). */
export function DashboardBlockSkeleton({
  blockLabel,
  heightClass = "h-36",
  className,
}: {
  blockLabel: string;
  heightClass?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      className={cn(
        "DashboardBlockSkeleton flex flex-col gap-2 rounded-card border border-hairline bg-surface-base p-4",
        className,
      )}
    >
      <span className="sr-only">
        {t("dashboard.loadingBlock").replace("{block}", blockLabel)}
      </span>
      <Skeleton className="h-5 w-32 rounded-md" />
      <Skeleton className={cn("w-full rounded-xl", heightClass)} />
    </div>
  );
}
