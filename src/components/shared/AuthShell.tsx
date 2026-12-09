import Image from "next/image";
import type { ReactNode } from "react";
import { t } from "@/lib/i18n/vi";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

/**
 * Khung trang xác thực: mobile banner tràn viền 180px bo góc dưới 24px;
 * từ 768px chia đôi (banner nửa trái, form căn giữa nửa phải).
 * Nền pastel giữ chỗ nên khi ảnh chưa tải/lỗi bố cục không dịch.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <div className="h-[180px] shrink-0 overflow-hidden rounded-b-3xl bg-card-green md:h-auto md:min-h-dvh md:w-1/2 md:rounded-none">
        <Image
          src="/auth/banner-wide.webp"
          alt={t("auth.bannerAlt")}
          width={1024}
          height={474}
          priority
          sizes="(min-width: 768px) 50vw, 100vw"
          className="auth-banner-img h-full w-full object-cover object-right"
        />
      </div>
      <main className="flex flex-1 justify-center px-4 py-6 md:w-1/2 md:items-center md:py-8">
        <div className="flex w-full max-w-[400px] flex-col gap-3.5">
          {/* Khe dự phòng cho trang đăng nhập/đăng ký (không giữ chỗ). */}
          <FeedbackSlot priority="shell" />
          {children}
        </div>
      </main>
    </div>
  );
}
