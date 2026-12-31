/** ECharts 康语主题 —— 色板取自《04-设计系统》第二节。 */
import * as echarts from "echarts";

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
