"use client";

import { useState } from "react";
import { MessageCircle, ShieldCheck } from "lucide-react";
import IndicatorCard from "@/components/health/IndicatorCard";
import { INTERPRETATION, REPORT_INDICATORS } from "@/lib/mock-data";

const FILTERS = [
  { key: "all", label: "全部" },
  { key: "normal", label: "正常" },
  { key: "mild", label: "边缘" },
  { key: "high", label: "偏高" },
  { key: "critical", label: "显著异常" },
] as const;

export default function ReportPage() {
  const [filter, setFilter] = useState<string>("all");
  const list =
    filter === "all"
      ? REPORT_INDICATORS
      : REPORT_INDICATORS.filter((i) => i.level === filter);

  const abnormalCount = REPORT_INDICATORS.filter((i) => i.level !== "normal").length;
  const reviewCount = REPORT_INDICATORS.filter((i) => i.confidence < 0.9).length;

  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      {/* 报告头 */}
      <section className="rounded-card border border-line bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-ink">王建国 · 2025 年度体检报告</h1>
            <p className="mt-1 text-sm text-ink-3">河北医科大学第一医院 · 2025-11-08 · 演示数据</p>
          </div>
          <div className="flex gap-2">
            <span className="rounded-full bg-high/10 px-3 py-1 text-xs font-medium text-high">
              {abnormalCount} 项异常
            </span>
            {reviewCount > 0 && (
              <span className="rounded-full border border-dashed border-ink-3 px-3 py-1 text-xs text-ink-2">
                {reviewCount} 项待核对
              </span>
            )}
          </div>
        </div>

        {/* 分级筛选 */}
        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                filter === f.key
                  ? "bg-ink text-white"
                  : "border border-line bg-white text-ink-2 hover:border-primary-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {/* 指标卡列表 */}
      <section className="mt-6 grid gap-3 sm:grid-cols-2">
        {list.map((i) => (
          <IndicatorCard key={i.code} {...i} />
        ))}
      </section>

      {/* 康语解读 */}
      <section className="mt-6 rounded-card border border-line bg-surface p-5 shadow-card">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
            <MessageCircle size={16} />
          </span>
          <h2 className="font-bold text-ink">康语解读 · {INTERPRETATION.indicator}</h2>
        </div>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink-2">
          <p>
            <b className="text-ink">是什么：</b>
            {INTERPRETATION.what}
          </p>
          <p>
            <b className="text-ink">多严重：</b>
            {INTERPRETATION.severity}
          </p>
          <p>
            <b className="text-ink">怎么办：</b>
            {INTERPRETATION.action}
          </p>
        </div>
        <p className="mt-4 flex items-center gap-1.5 border-t border-line pt-3 text-xs text-ink-3">
          <ShieldCheck size={13} className="text-primary-500" />
          {INTERPRETATION.disclaimer}
        </p>
      </section>
    </div>
  );
}
