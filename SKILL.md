---
name: tsc-workbench
description: 小结硬宝 TscPal（结节性硬化症 TSC 工作台 · Issue #195）：肾 AML 自发出血与婴儿痉挛急症提示、mTOR 抑制剂谷浓度/CYP3A4/西柚/活疫苗/避孕核对、8 项指标一图秀（2 项离散 dots）、多器官年度监测矩阵与临床试验粗筛。
---

# 小结硬宝 TscPal Skill

- 包名：`@xyb-community/tsc-workbench`（仓库目录 `xfb-workbench`）
- 插件 ID：`tsc-main`（`API_PREFIX`: `tsc`）
- 数据层：`schema/0001_initial.sql`（17 张表，零判读列，三出口私密隔离 `lib/privacy.mjs`）
- 双红线：① 肾 AML 自发出血急症 + 婴儿痉挛神经急症；② mTOR 抑制剂谷浓度 5–15 ng/mL、禁强 CYP3A4 抑制剂与西柚、避免活疫苗、停药后 8 周内避孕
- 零判读：不输出诊断、严重度评分、遗传概率、用药或剂量建议
- 验证命令：`npm run check && npm test && npm run verify:m2`
