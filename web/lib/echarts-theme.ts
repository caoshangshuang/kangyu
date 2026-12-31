/**
 * ECharts 康语主题 —— 按需引入（只注册趋势图用到的组件，显著减小体积）。
 * 色板取自《04-设计系统》第二节。
 */
import * as echarts from "echarts/core";
import { LineChart, type LineSeriesOption } from "echarts/charts";
import {
  GridComponent,
  MarkAreaComponent,
  MarkLineComponent,
  MarkPointComponent,
  TooltipComponent,
  type GridComponentOption,
  type MarkAreaComponentOption,
  type MarkLineComponentOption,
  type MarkPointComponentOption,
  type TooltipComponentOption,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { ComposeOption } from "echarts/core";

echarts.use([
  LineChart,
  GridComponent,
  TooltipComponent,
  MarkAreaComponent,
  MarkLineComponent,
  MarkPointComponent,
  CanvasRenderer,
]);

export type TrendOption = ComposeOption<
  | LineSeriesOption
  | GridComponentOption
  | TooltipComponentOption
  | MarkAreaComponentOption
  | MarkLineComponentOption
  | MarkPointComponentOption
>;

let registered = false;

export function registerKangyuTheme() {
  if (registered) return;
  registered = true;
  echarts.registerTheme("kangyu", {
    color: ["#0EA5A6", "#6366F1", "#F59E0B", "#10B981", "#F97316", "#38BDF8"],
    textStyle: {
      color: "#475569",
      fontFamily:
        '-apple-system, "PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", sans-serif',
    },
  });
}

export default echarts;
