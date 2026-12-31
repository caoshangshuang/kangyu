import Link from "next/link";
import { AlertTriangle, Bell, Camera, ChevronRight } from "lucide-react";
import { FAMILY } from "@/lib/mock-data";

const C = 2 * Math.PI * 52;

export default function HomePage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      {/* 家庭健康总览卡 */}
      <section className="grad-brand relative overflow-hidden rounded-card p-6 text-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-sm text-white/85">{FAMILY.name} · 家庭健康档案</p>
            <h1 className="mt-1 text-2xl font-bold">早上好，今天也替爸妈看一眼</h1>
            <div className="mt-4 space-y-2 text-sm text-white/90">
              <p className="flex items-center gap-2">
                <Bell size={14} className="shrink-0" />
                王建国 · 总胆固醇连续 3 年上升，建议本月复查
              </p>
              <p className="flex items-center gap-2">
                <Bell size={14} className="shrink-0" />
                李秀兰 · 2025 年度体检报告已归档，1 项指标待关注
              </p>
            </div>
          </div>
          <div className="relative h-32 w-32 shrink-0">
            <svg viewBox="0 0 120 120" className="h-full w-full">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="10" />
              <circle
                cx="60" cy="60" r="52" fill="none" stroke="#fff" strokeWidth="10"
                strokeLinecap="round" strokeDasharray={`${C * 0.72} ${C}`}
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-num text-3xl font-bold leading-none">{FAMILY.score}</span>
              <span className="mt-1 text-[11px] text-white/85">家庭健康指数</span>
            </div>
          </div>
        </div>
      </section>

      {/* 成员卡片 */}
      <section className="mt-6">
        <h2 className="text-lg font-bold text-ink">家庭成员</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {FAMILY.members.map((m) => (
            <Link
              key={m.name}
              href="/report"
              className="group rounded-card border border-line bg-surface p-5 shadow-card transition-shadow hover:shadow-card-hover"
            >
              <div className="flex items-center justify-between">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-full text-base font-bold text-white"
                  style={{ backgroundColor: m.color }}
                >
                  {m.name[0]}
                </span>
                <ChevronRight size={16} className="text-ink-3 transition-transform group-hover:translate-x-0.5" />
              </div>
              <p className="mt-3 font-semibold text-ink">
                {m.name}
                <span className="ml-1.5 text-xs font-normal text-ink-3">
                  {m.role} · {m.age} 岁
                </span>
              </p>
              <p className="mt-1 text-xs text-ink-3">最近报告 {m.lastReport}</p>
              <div className="mt-3 flex items-center gap-1.5 text-xs">
                {m.abnormal > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-critical/10 px-2 py-0.5 font-medium text-critical">
                    <AlertTriangle size={11} />
                    {m.abnormal} 项异常待关注
                  </span>
                ) : (
                  <span className="inline-flex items-center rounded-full bg-normal/10 px-2 py-0.5 font-medium text-normal">
                    全部正常
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 悬浮上传按钮 */}
      <Link
        href="/report"
        className="grad-brand fixed right-6 bottom-6 z-40 flex h-14 items-center gap-2 rounded-full px-6 text-sm font-semibold text-white shadow-card"
      >
        <Camera size={17} />
        上传报告
      </Link>
    </div>
  );
}
