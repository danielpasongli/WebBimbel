import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/lib/utils";

// Plus Jakarta Sans: huruf buatan Indonesia, tegas tapi ramah untuk produk pendidikan.
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: `${BRAND.name} — Bimbel SKD CPNS & Kedinasan`, template: `%s · ${BRAND.short}` },
  description: "Belajar terarah dan try out SKD bertimer dengan skor per subtes dan pembahasan.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#2557eb" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={sans.variable}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
