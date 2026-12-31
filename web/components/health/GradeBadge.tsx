import { GRADE_META, type GradeLevel } from "@/lib/grade";
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<GradeLevel, LucideIcon> = {
  normal: CheckCircle2,
  mild: AlertTriangle,
  high: TrendingUp,
  critical: AlertOctagon,
};

export default function GradeBadge({ level }: { level: GradeLevel }) {
  const meta = GRADE_META[level];
  const Icon = ICONS[level];
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium"
      style={{ backgroundColor: `${meta.color}1F`, color: meta.color }}
    >
      <Icon size={13} strokeWidth={2.5} />
      {meta.label}
    </span>
  );
}
