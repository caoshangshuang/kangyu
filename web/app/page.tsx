"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  FileText,
  MessageCircle,
  Share2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import Button from "@/components/ui/Button";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 30 } },
};

const FEATURES = [
  { icon: Camera, title: "智能上传解析", desc: "拍照 / 相册 / PDF，任意格式报告秒级结构化，异常项分级高亮" },
  { icon: MessageCircle, title: "康语解读", desc: "每个异常项翻译成大白话三连：是什么 / 多严重 / 建议挂哪科" },
  { icon: TrendingUp, title: "趋势预警", desc: "跨年曲线 + 参考范围带，连续恶化的指标自动触发预警" },
  { icon: Users, title: "家庭空间", desc: "邀请码建家庭，子女代管父母档案，一份档案全家共用" },
  { icon: Share2, title: "解读分享卡", desc: "一键生成大字号解读卡，发到家庭群，长辈不看 App 也能懂" },
  { icon: FileText, title: "年度健康报告", desc: "一年健康变化一页看懂，精美 PDF 可打印可收藏" },
];

const STEPS = [
  { n: "01", title: "拍照上传", desc: "把爸妈的体检报告拍下来，纸质电子都行" },
  { n: "02", title: "康语解读", desc: "30 秒内指标结构化，异常项翻译成人话" },
  { n: "03", title: "趋势预警", desc: "多年报告连成曲线，恶化趋势自动提醒复查" },
];

export default function Landing() {
  return (
    <div className="relative overflow-hidden">
      {/* 背景光晕 */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[780px] -translate-x-1/2 rounded-full bg-primary-500/15 blur-3xl" />
        <div className="absolute top-64 -right-40 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute top-96 -left-40 h-80 w-80 rounded-full bg-sky-accent/10 blur-3xl" />
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative mx-auto max-w-5xl px-5 pt-20 pb-16 text-center"
      >
        {/* Hero */}
        <motion.div variants={item} className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-primary-200 bg-white/70 px-4 py-1.5 text-xs text-primary-700 backdrop-blur">
          <Sparkles size={13} />
          AI 家庭健康档案平台
        </motion.div>
        <motion.h1 variants={item} className="mx-auto mt-6 max-w-2xl text-4xl leading-tight font-bold text-ink sm:text-5xl">
          把健康翻译成
          <span className="grad-text">人话</span>
        </motion.h1>
        <motion.p variants={item} className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink-2">
          把一家人散落多年的体检报告，变成一份看得懂、会预警、能对比的 AI 健康档案。
          拍照上传 30 秒出解读，三年趋势一眼看穿。
        </motion.p>
        <motion.div variants={item} className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button href="/home">
            体验 Demo <ArrowRight size={15} />
          </Button>
          <Button href="/trend" variant="secondary">
            查看趋势预警
          </Button>
        </motion.div>

        {/* 数据条 */}
        <motion.div variants={item} className="mx-auto mt-14 grid max-w-2xl grid-cols-3 gap-4">
          {[
            ["6 亿+", "年度健康体检人次"],
            ["78%", "老年慢病患病率"],
            ["3.2 亿", "60 岁以上人口"],
          ].map(([num, label]) => (
            <div key={label} className="rounded-card border border-line bg-surface/80 px-4 py-4 shadow-card backdrop-blur">
              <p className="font-num text-2xl font-bold text-primary-600">{num}</p>
              <p className="mt-1 text-xs text-ink-3">{label}</p>
            </div>
          ))}
        </motion.div>
        <motion.p variants={item} className="mt-3 text-[11px] text-ink-3">
          * 数据口径以商业计划书核实版本为准
        </motion.p>
      </motion.div>

      {/* 功能六宫格 */}
      <div className="relative mx-auto max-w-5xl px-5 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          <h2 className="text-center text-2xl font-bold text-ink">六个功能，一条完整链路</h2>
          <p className="mt-2 text-center text-sm text-ink-3">从看不懂到看得懂，从单次报告到连续档案</p>
        </motion.div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: i * 0.05, type: "spring", stiffness: 300, damping: 30 }}
              className="rounded-card border border-line bg-surface p-5 shadow-card transition-shadow hover:shadow-card-hover"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                <f.icon size={19} />
              </span>
              <h3 className="mt-3 font-semibold text-ink">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* 三步 */}
      <div className="relative border-y border-line bg-surface/70">
        <div className="mx-auto max-w-5xl px-5 py-16">
          <h2 className="text-center text-2xl font-bold text-ink">三步，让爸妈的报告有人管</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="rounded-card border border-line bg-white p-5 text-center shadow-card">
                <p className="font-num text-sm font-bold tracking-widest text-primary-400">{s.n}</p>
                <h3 className="mt-2 font-semibold text-ink">{s.title}</h3>
                <p className="mt-1.5 text-sm text-ink-2">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 定价 + 信任 */}
      <div className="mx-auto max-w-5xl px-5 py-16">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-card border border-line bg-surface p-6 shadow-card">
            <h3 className="font-semibold text-ink">免费版</h3>
            <p className="mt-1 text-sm text-ink-2">1 位成员 · 每年 3 份报告 · 基础解读</p>
            <p className="font-num mt-4 text-3xl font-bold text-ink">¥0</p>
          </div>
          <div className="grad-brand rounded-card p-6 text-white shadow-card">
            <h3 className="font-semibold">家庭版</h3>
            <p className="mt-1 text-sm text-white/85">全家档案 · 无限报告 · 深度解读 · 年度报告 · 复查提醒</p>
            <p className="font-num mt-4 text-3xl font-bold">¥99<span className="text-sm font-normal text-white/75"> / 年</span></p>
          </div>
        </div>
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-ink-3">
          <ShieldCheck size={15} className="text-primary-500" />
          不做诊断 · 不吓人 · 敏感数据加密存储 · 解读不构成医疗建议
        </div>
      </div>
    </div>
  );
}
