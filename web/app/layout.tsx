import type { Metadata } from "next";
import "./globals.css";
import AppShell from "@/components/AppShell";
import QueryProvider from "@/components/QueryProvider";

export const metadata: Metadata = {
  title: "康语 · 把健康翻译成人话",
  description:
    "AI 家庭健康档案平台——拍照上传体检报告，30 秒看懂，三年趋势一眼预警。",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>
        <QueryProvider>
          <AppShell>{children}</AppShell>
        </QueryProvider>
      </body>
    </html>
  );
}
