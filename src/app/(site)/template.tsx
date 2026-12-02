import type { ReactNode } from "react";

/** Fade nhẹ 150ms cho vùng nội dung khi đổi trang; thanh bên và khung đứng yên. */
export default function SiteTemplate({ children }: { children: ReactNode }) {
  return <div className="motion-route-fade">{children}</div>;
}
