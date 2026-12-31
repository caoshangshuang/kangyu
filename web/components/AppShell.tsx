"use client";

import Link from "next/link";
import { Accessibility, HeartPulse } from "lucide-react";
import { useEffect, useState } from "react";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [elder, setElder] = useState(false);

  useEffect(() => {
    setElder(localStorage.getItem("kangyu-elder") === "1");
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty("--font-scale", elder ? "1.25" : "1");
    localStorage.setItem("kangyu-elder", elder ? "1" : "0");
  }, [elder]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b border-line bg-white/80 backdrop-blur-xl">
        <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2 font-bold text-ink">
            <span className="grad-brand flex h-8 w-8 items-center justify-center rounded-xl text-white">
              <HeartPulse size={17} />
            </span>
            康语
          </Link>
          <div className="flex items-center gap-1 text-sm text-ink-2">
            <Link href="/home" className="rounded-full px-3 py-2 hover:bg-primary-50 hover:text-primary-700">
              家庭总览
            </Link>
            <Link href="/report" className="rounded-full px-3 py-2 hover:bg-primary-50 hover:text-primary-700">
              报告详情
            </Link>
            <Link href="/trend" className="rounded-full px-3 py-2 hover:bg-primary-50 hover:text-primary-700">
              趋势
            </Link>
            <button
              onClick={() => setElder((v) => !v)}
              title="适老模式"
              className={`ml-2 inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                elder
                  ? "border-primary-500 bg-primary-50 text-primary-700"
                  : "border-line text-ink-2 hover:border-primary-300"
              }`}
            >
              <Accessibility size={14} />
              适老
            </button>
          </div>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-line py-8 text-center text-xs text-ink-3">
        康语 · 把健康翻译成人话 · 本产品解读不构成医疗建议
      </footer>
    </div>
  );
}
