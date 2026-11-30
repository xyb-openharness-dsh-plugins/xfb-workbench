# Schema 冻结契约（小结硬宝 TscPal · 结节性硬化症 TSC · Issue #195）

- 冻结迁移文件：`schema/0001_initial.sql`
- 全量镜像文件：`schema/schema.sql`
- SHA-256：`fa8604e5aa83889f4ded7721c522e3876df9d9571ad6e2e499dede1d5aafad00`
- 冻结日期：`2026-11-30`

## 不可变契约

1. `0001_initial.sql` 冻结后禁止原地修改，后续变更只能新增 `0002_*.sql` 增量迁移。
2. `schema/schema.sql` 必须与 `schema/0001_initial.sql` 保持逐字节一致。
3. 全库 17 张表严禁出现任何判读类、风险分层推算类、严重度评分类或入选资格类列名（零 `diagnosis` / `risk_level` / `eligible` / `severity` / `suitability` / `match_score` / `is_conclusion` / `tsc_score`）；肾 AML 自发出血急症、婴儿痉挛神经急症与 mTOR 抑制剂谷浓度 / CYP3A4 与西柚 / 活疫苗 / 孕期避孕核对仅原话照录与客观测量。
4. 所有私密敏感表均带 `is_private` 字段（`feelings_logs` 缺省为 `1`），看板摘要 / 复诊导出 / AI 对话上下文三出口共享 `lib/privacy.mjs` 强制隔离。
