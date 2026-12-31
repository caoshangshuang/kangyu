import Link from "next/link";
import { AlertTriangle, ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import TrendChartLoader from "@/components/health/TrendChartLoader";
import { TC_TREND } from "@/lib/mock-data";

const INDICATORS = ["总胆固醇", "甘油三酯", "空腹血糖", "尿酸"];

export default function TrendPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <section className="rounded-card border border-line bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-ink">趋势预警 · 王建国</h1>
            <p className="mt-1 text-sm text-ink-3">2023–2025 三年报告对比 · 演示数据</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {INDICATORS.map((name, i) => (
              <span
                key={name}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                  i === 0 ? "bg-primary-500 text-white" : "border border-line bg-white text-ink-2"
                }`}
              >
                {name}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <TrendChartLoader
            name={TC_TREND.name}
            unit={TC_TREND.unit}
            points={TC_TREND.points}
            refMin={TC_TREND.refMin}
            refMax={TC_TREND.refMax}
          />
        </div>
      </section>

      {TC_TREND.alert && (
        <section className="mt-4 flex items-start gap-3 rounded-card border border-critical/20 bg-critical/5 p-4">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-critical" />
          <div>
            <p className="text-sm font-semibold text-ink">预警：趋势恶化</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-2">{TC_TREND.alert.message}</p>
            <p className="mt-2 text-xs text-ink-3">慢病都是渐变，单份报告看不出，连续记录才预警。</p>
          </div>
        </section>
      )}

      <section className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-card border border-line bg-surface p-5 shadow-card">
          <h2 className="text-sm font-semibold text-ink-2">年度对比摘要</h2>
          <div className="mt-4 space-y-3">
            <p className="flex items-center gap-2 text-sm text-ink">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-normal/10 text-normal">
                <TrendingDown size={15} />
              </span>
              3 项指标改善（血压、血糖、肝功能）
            </p>
            <p className="flex items-center gap-2 text-sm text-ink">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-critical/10 text-critical">
                <TrendingUp size={15} />
              </span>
              1 项指标恶化（总胆固醇）
            </p>
          </div>
        </div>
        <div className="rounded-card border border-line bg-surface p-5 shadow-card">
          <h2 className="text-sm font-semibold text-ink-2">怎么办</h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-2">
            总胆固醇连续 3 年上升，建议挂心血管内科复查，控制油炸和动物内脏，3 个月后再测一次。
          </p>
          <Link
            href="/report"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 hover:text-primary-700"
          >
            查看完整解读 <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
