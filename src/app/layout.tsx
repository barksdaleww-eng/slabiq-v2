import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const viewport: Viewport = {
  themeColor: "#0a0f1e",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: { default: "SlabIQ — Know What Your Cards Are Worth", template: "%s | SlabIQ" },
  description: "Real eBay sold data + Claude AI predictions for sports cards. Search any player instantly.",
  applicationName: "SlabIQ",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "SlabIQ" },
  formatDetection: { telephone: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.className}>
      <body className="min-h-svh bg-[#0a0f1e] text-slate-100 antialiased flex flex-col">
        <main className="flex-1 bottom-nav-offset">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
