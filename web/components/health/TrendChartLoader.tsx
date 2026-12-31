"use client";

import dynamic from "next/dynamic";
import type { TrendPoint } from "@/lib/mock-data";

// 图表懒加载（客户端包装）：页面秒开，ECharts 后台加载，骨架屏过渡
const TrendChart = dynamic(() => import("./TrendChart"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[300px] w-full items-center justify-center rounded-xl bg-primary-50/50">
      <p className="text-sm text-ink-3">趋势图加载中…</p>
    </div>
  ),
});

interface Props {
  name: string;
  unit: string;
  points: TrendPoint[];
  refMin: number;
  refMax: number;
}

export default function TrendChartLoader(props: Props) {
  return <TrendChart {...props} />;
}
