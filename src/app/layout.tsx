import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@fontsource-variable/noto-sans-sc";
import "@fontsource/zhi-mang-xing";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#08080d",
};

export const metadata: Metadata = {
  title: "车专 — 后端 / AI / 分布式系统",
  description:
    "个人技术博客，专注于后端架构、AI 基础设施与分布式系统工程。",
  icons: {
    icon: "/logo.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Immersive Translate adds a theme attribute to <html> before hydration.
    <html lang="zh-CN" className="dark" suppressHydrationWarning>
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} font-sans antialiased`}
      >
        <Navbar />
        {children}
      </body>
    </html>
  );
}
