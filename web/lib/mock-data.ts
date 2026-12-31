/**
 * 骨架版演示数据（下一里程碑替换为 /api/v1 的真实数据）。
 * 数据原型：王建国 2023–2025 三年体检报告（脱敏演示）。
 */
import type { GradeLevel } from "./grade";

export interface IndicatorItem {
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

export const REPORT_INDICATORS: IndicatorItem[] = [
  { code: "TC", name: "总胆固醇", abbr: "TC", value: 5.72, unit: "mmol/L", refMin: 2.8, refMax: 5.2, level: "high", confidence: 0.95 },
  { code: "TG", name: "甘油三酯", abbr: "TG", value: 1.98, unit: "mmol/L", refMin: 0.4, refMax: 1.7, level: "high", confidence: 0.95 },
  { code: "LDL", name: "低密度脂蛋白", abbr: "LDL", value: 3.36, unit: "mmol/L", refMin: 2.1, refMax: 3.1, level: "high", confidence: 0.9 },
  { code: "HDL", name: "高密度脂蛋白", abbr: "HDL", value: 1.05, unit: "mmol/L", refMin: 1.0, refMax: null, level: "normal", confidence: 0.95 },
  { code: "GLU", name: "空腹血糖", abbr: "GLU", value: 6.1, unit: "mmol/L", refMin: 3.9, refMax: 6.1, level: "normal", confidence: 0.9 },
  { code: "UA", name: "尿酸", abbr: "UA", value: 452, unit: "μmol/L", refMin: 208, refMax: 428, level: "high", confidence: 0.85 },
  { code: "ALT", name: "谷丙转氨酶", abbr: "ALT", value: 52, unit: "U/L", refMin: 9, refMax: 50, level: "mild", confidence: 0.9 },
  { code: "SBP", name: "收缩压", abbr: "SBP", value: 138, unit: "mmHg", refMin: 90, refMax: 139, level: "normal", confidence: 0.95 },
  { code: "HGB", name: "血红蛋白", abbr: "HGB", value: 142, unit: "g/L", refMin: 130, refMax: 175, level: "normal", confidence: 0.95 },
  { code: "BMI", name: "体质指数", abbr: "BMI", value: 24.6, unit: "kg/m²", refMin: 18.5, refMax: 23.9, level: "high", confidence: 0.95 },
];

export interface Member {
  name: string;
  role: string;
  age: number;
  lastReport: string;
  abnormal: number;
  color: string;
}

export const FAMILY: { name: string; score: number; members: Member[] } = {
  name: "老王家",
  score: 72,
  members: [
    { name: "王建国", role: "父亲", age: 62, lastReport: "2025-11-08", abnormal: 3, color: "#0EA5A6" },
    { name: "李秀兰", role: "母亲", age: 60, lastReport: "2025-10-21", abnormal: 1, color: "#6366F1" },
    { name: "王小雨", role: "我", age: 31, lastReport: "2025-09-15", abnormal: 0, color: "#38BDF8" },
  ],
};

export interface TrendPoint {
  year: number;
  value: number;
}

export const TC_TREND: {
  name: string;
  unit: string;
  refMin: number;
  refMax: number;
  points: TrendPoint[];
  alert: { message: string } | null;
} = {
  name: "总胆固醇",
  unit: "mmol/L",
  refMin: 2.8,
  refMax: 5.2,
  points: [
    { year: 2023, value: 5.1 },
    { year: 2024, value: 5.4 },
    { year: 2025, value: 5.72 },
  ],
  alert: {
    message:
      "总胆固醇已连续 3 年上升，2025 年超出参考范围（>5.2 mmol/L），建议复查心血管内科。",
  },
};

export const INTERPRETATION = {
  indicator: "总胆固醇（TC）",
  what: "这项指标叫总胆固醇，简单说就是血液里的“油”有多少。",
  severity: "5.72 mmol/L，偏高了一点。单看今年不用慌，但已经连续 3 年在涨，趋势要留意。",
  action: "建议挂心血管内科复查，控制油炸和动物内脏，3 个月后再测一次。",
  disclaimer: "本解读仅供健康管理参考，不构成医疗诊断，请以医生意见为准。",
};
