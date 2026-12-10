import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { OnlineProvider } from "@/components/shared/OnlineProvider";
import { ThemeScript } from "@/components/shared/ThemeScript";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Life Manager",
  // iPhone chỉ cho nhận Web Push khi trang được Thêm vào Màn hình chính và mở như web app (FR-53).
  appleWebApp: { capable: true, title: "Life Manager", statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

// viewport-fit=cover để dùng env(safe-area-inset-*) ở tab bar iPhone.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${beVietnamPro.variable} h-full antialiased`}
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full flex flex-col">
        <OnlineProvider>{children}</OnlineProvider>
      </body>
    </html>
  );
}
