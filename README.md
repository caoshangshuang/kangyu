# 康语 kangyu · AI 家庭健康档案平台

> 把健康翻译成人话。第十七届全国大学生电子商务三创赛项目（2026–2027）。
> 设计规范见 [docs/04-设计系统.md](docs/04-设计系统.md)，整体方案见 [docs/01-选题定位书.md](docs/01-选题定位书.md)。

## 结构

```
kangyu/
├── web/          # Next.js 15 前端（Tailwind 4 设计令牌 + ECharts + framer-motion）
│   ├── app/      # landing / home / report / trend 四个页面（骨架版，mock 数据）
│   ├── components/health/  # 指标卡 / 分级徽章 / 趋势图
│   └── lib/      # grade.ts 分级规则 · mock-data.ts · echarts-theme.ts
├── server/       # FastAPI 后端
│   ├── app/engine/    # ✅ 分级引擎 + 趋势检测 + 人话三连（真实可用）
│   ├── app/pipeline/  # 解析流水线接口（OCR/LLM 为下一里程碑）
│   ├── app/dict/      # ✅ 指标字典（20 项，含别名/参考范围/人话解释/科室）
│   └── tests/         # ✅ 分级/趋势引擎测试（python -m tests.test_grading）
├── deploy/       # docker-compose + nginx（演示环境一键起）
├── design/logo/  # Logo VI 三稿（logo-preview.html 预览）
└── docs/         # 01–05 参赛文档副本（原件在上级 26-27三创赛/ 目录）
```

## 快速开始

**前端（需 Node 20+）**
```bash
cd web
npm install
npm run dev        # http://localhost:3000
```

**后端（需 Python 3.12+）**
```bash
cd server
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload    # http://localhost:8000/docs
```

**引擎测试**
```bash
cd server
python -m tests.test_grading
```

**演示环境（需 Docker）**
```bash
cd deploy
cp .env.example .env
docker compose up -d    # http://localhost
```

## 当前状态

- ✅ 骨架版四个页面（landing / 家庭总览 / 报告详情 / 趋势预警），mock 数据，`next build` 验证通过
- ✅ 分级引擎、趋势检测、解读模板、指标字典（后端真实实现，11 个测试通过，API 冒烟验证通过）
- ✅ /parse 真实流水线：文件上传 → PDF/TXT 提取 → LLM 优先/规则解析兜底 → 校验 → 分级 → 复核清单（5 个流水线测试通过）
- ⬜ 图片 OCR 接入（需腾讯云密钥或 PaddleOCR 部署）
- ⬜ 前端接真实 API（当前页面为 mock 数据）
- ⬜ 数据库 + 用户/家庭权限 —— 下一里程碑
- ⬜ 微信小程序 —— 省赛阶段
