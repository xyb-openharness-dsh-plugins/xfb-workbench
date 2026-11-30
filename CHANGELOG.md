# 变更记录

只增不删；每条写清"改了什么 + 为什么 + 用户可见结果"。版本号与 VERSION、package.json 三处必须一致。

## 0.1.0 — 2026-11-30

- 由社区脚手架 dsh-wb-cli@1.10.0-rc.64 (066fc2e+dirty) 初始化，仅有注册骨架与健康接口，无业务功能。

## 0.1.0 — 2026-11-30（M1–M7 业务交付）

- 按 `docs/g1-medical-spec.md` 重写 schema（17 张表、零判读列、冻结 SHA-256）、读写层、演示数据（`tsc-a` / `tsc-b`）、前端 8 页、疾病概要四段与临床试验粗筛；用户可见结果：可记录发作日记、mTOR 抑制剂核对台账、AML/SEGA 影像径与多器官年度监测。
- 新增 `research/tsc/` ClinicalTrials.gov 快照（5 条）与 `scripts/fetch-tsc-trials-2026.mjs`；新增 `docs/shots/` 四张实渲截图与 `scripts/verify-m2.mjs` 视觉探针。
