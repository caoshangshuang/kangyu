/**
 * 分级规则 —— 与后端 server/app/engine/grading.py 保持阈值一致（修改时两处同步）。
 *
 * 偏离度 = |值 − 最近边界| / 参考区间宽度（单边参考范围用边界值绝对值作宽度）
 *   ≤ 0        → 正常
 *   < 10%      → 边缘
 *   10% – 50%  → 偏高
 *   > 50%      → 显著异常
 *   趋势恶化（连续 ≥2 年同向偏离 + 最近一年超范围）→ 上调一级
 */

export type GradeLevel = "normal" | "mild" | "high" | "critical";

export const GRADE_META: Record<GradeLevel, { label: string; color: string }> = {
  normal: { label: "正常", color: "#10B981" },
  mild: { label: "边缘", color: "#F59E0B" },
  high: { label: "偏高", color: "#F97316" },
  critical: { label: "显著异常", color: "#EF4444" },
};

export function gradeValue(
  value: number,
  refMin: number | null,
  refMax: number | null,
  trendWorsening = false,
): { level: GradeLevel; deviation: number } {
  let dev = 0;
  if (refMin != null && refMax != null) {
    if (value < refMin) dev = (refMin - value) / (refMax - refMin);
    else if (value > refMax) dev = (value - refMax) / (refMax - refMin);
  } else if (refMin != null && value < refMin) {
    dev = (refMin - value) / (Math.abs(refMin) || 1);
  } else if (refMax != null && value > refMax) {
    dev = (value - refMax) / (Math.abs(refMax) || 1);
  }
  let level: GradeLevel =
    dev <= 0 ? "normal" : dev < 0.1 ? "mild" : dev < 0.5 ? "high" : "critical";
  if (trendWorsening && level !== "critical") {
    level = level === "normal" ? "mild" : level === "mild" ? "high" : "critical";
  }
  return { level, deviation: dev };
}
