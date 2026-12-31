"use client";

import { useEffect, useRef } from "react";
import * as echarts from "echarts";
import { registerKangyuTheme } from "@/lib/echarts-theme";
import type { TrendPoint } from "@/lib/mock-data";

interface Props {
  name: string;
  unit: string;
  points: TrendPoint[];
  refMin: number;
  refMax: number;
}

/**
 * 趋势图（04-设计系统 组件3 规范）：
 * 折线 + 参考范围带（markArea）+ 上下限虚线（markLine）+ 超标点标注（markPoint）。
 */
export default function TrendChart({ name, unit, points, refMin, refMax }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    registerKangyuTheme();
    const el = ref.current;
    if (!el) return;
    const chart = echarts.init(el, "kangyu");

    const values = points.map((p) => p.value);
    const min = Math.min(...values, refMin);
    const max = Math.max(...values, refMax);
    const pad = (max - min) * 0.15 || 1;

    const option: echarts.EChartsOption = {
      grid: { left: 52, right: 20, top: 44, bottom: 30 },
      tooltip: {
        trigger: "axis",
        formatter: (params: unknown) => {
          const list = params as Array<{ axisValue: string; data: { value: number } }>;
          const p = list[0];
          return `${p.axisValue} 年<br/>${name}: <b>${p.data.value}</b> ${unit}<br/>参考范围: ${refMin}–${refMax} ${unit}`;
        },
      },
      xAxis: {
        type: "category",
        data: points.map((p) => String(p.year)),
        axisLine: { lineStyle: { color: "#E2EFEF" } },
        axisLabel: { color: "#94A3B8" },
      },
      yAxis: {
        type: "value",
        name: unit,
        min: min - pad,
        max: max + pad,
        splitLine: { lineStyle: { color: "#EFF7F7" } },
        axisLabel: { color: "#94A3B8" },
      },
      series: [
        {
          name,
          type: "line",
          data: points.map((p) => ({
            value: p.value,
            itemStyle: {
              color: p.value > refMax || p.value < refMin ? "#F97316" : "#0EA5A6",
            },
          })),
          lineStyle: { color: "#0EA5A6", width: 3 },
          symbol: "circle",
          symbolSize: 10,
          smooth: false,
          markArea: {
            silent: true,
            itemStyle: { color: "rgba(153, 219, 219, 0.10)" },
            data: [[{ yAxis: refMin }, { yAxis: refMax }]],
          },
          markLine: {
            silent: true,
            symbol: "none",
            lineStyle: { type: "dashed", color: "#0EA5A6", opacity: 0.5 },
            data: [{ yAxis: refMax }, { yAxis: refMin }],
          },
          markPoint: {
            symbol: "pin",
            symbolSize: 34,
            itemStyle: { color: "#F97316" },
            data: points
              .filter((p) => p.value > refMax || p.value < refMin)
              .map((p) => ({ name: `${p.year} 年超标`, coord: [String(p.year), p.value] })),
          },
        },
      ],
    };
    chart.setOption(option);

    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(el);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, [name, unit, points, refMin, refMax]);

  return <div ref={ref} className="h-[300px] w-full" />;
}
