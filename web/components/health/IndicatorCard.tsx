import { GRADE_META, type GradeLevel } from "@/lib/grade";
import GradeBadge from "./GradeBadge";

interface Props {
  code: string;
  name: string;
  abbr: string;
  value: number;
  unit: string;
  refMin: number | null;
  refMax: number | null;
  level: GradeLevel;
  confidence: number;
}

/** 参考范围文案（支持 a–b / ≥a / ≤b） */
function refText(refMin: number | null, refMax: number | null, unit: string): string {
  if (refMin != null && refMax != null) return `参考范围 ${refMin}–${refMax} ${unit}`;
  if (refMin != null) return `参考范围 ≥ ${refMin} ${unit}`;
  if (refMax != null) return `参考范围 ≤ ${refMax} ${unit}`;
  return "参考范围未提供";
}

export default function IndicatorCard({
  name,
  abbr,
  value,
  unit,
  refMin,
  refMax,
  level,
  confidence,
}: Props) {
  const color = GRADE_META[level].color;

  // 参考范围条：域 = [refMin − 25%跨度, refMax + 25%跨度]
  let bar: { refLeft: number; refWidth: number; valueLeft: number } | null = null;
  if (refMin != null && refMax != null) {
    const span = refMax - refMin;
    const lo = refMin - span * 0.25;
    const hi = refMax + span * 0.25;
    const pct = (v: number) => Math.min(100, Math.max(0, ((v - lo) / (hi - lo)) * 100));
    bar = {
      refLeft: pct(refMin),
      refWidth: pct(refMax) - pct(refMin),
      valueLeft: pct(value),
    };
  }

  return (
    <div
      className="relative overflow-hidden rounded-card border border-line bg-surface p-4 shadow-card transition-shadow hover:shadow-card-hover"
      style={{ borderLeft: `3px solid ${color}` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-ink">
            {name}
            <span className="ml-1.5 text-xs font-normal text-ink-3">{abbr}</span>
          </p>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="font-num text-[26px] font-bold leading-8" style={{ color }}>
              {value.toFixed(2)}
            </span>
            <span className="text-xs text-ink-3">{unit}</span>
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <GradeBadge level={level} />
          {confidence < 0.9 && (
            <span className="rounded-full border border-dashed border-ink-3 px-2 py-0.5 text-[10px] text-ink-2">
              待核对
            </span>
          )}
        </div>
      </div>

      {bar && (
        <div className="mt-3">
          <div className="relative h-2 rounded-full bg-line">
            <div
              className="absolute h-2 rounded-full bg-primary-200"
              style={{ left: `${bar.refLeft}%`, width: `${bar.refWidth}%` }}
            />
            <div
              className="absolute -top-[3px] h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-white shadow"
              style={{ left: `${bar.valueLeft}%`, backgroundColor: color }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-ink-3">{refText(refMin, refMax, unit)}</p>
        </div>
      )}
    </div>
  );
}
