# 小结硬宝 TscPal · 结节性硬化症（TSC）患者与家属工作台

> 罕见病 · 结节性硬化症（Tuberous Sclerosis Complex, TSC · OMIM #191100 / #613254 · Orphanet ORPHA:805 · Issue #195）
> 本机 SQLite 优先、零临床裁定、私密记录三出口强制隔离（`is_private=1`）。
> 包名 `@xyb-community/tsc-workbench`，slug `tsc`；仓库目录沿用 `xfb-workbench`。

## 1. 疾病定位与双安全红线

- **红线 1：肾 AML 自发出血急症 + 婴儿痉挛神经急症**：突发腰腹剧痛、肉眼血尿、面色苍白、心慌头晕立即拨打 120 并出示急症卡；AML 大于 3 cm 出血风险升高，避免盲目抗凝与经皮穿刺活检；成串点头样抽动（婴儿痉挛）须 24–72 小时内就诊，氨己烯酸为一线首选并须监测视野/ERG；发作超过 5 分钟立即急诊。
- **红线 2：mTOR 抑制剂（依维莫司 / 西罗莫司）安全核对**：全血谷浓度目标 `5–15 ng/mL`（服药前采血）；禁强 CYP3A4 抑制剂与葡萄柚/西柚，避免强诱导剂；避免接种活疫苗；监测口腔溃疡（CTCAE）、感染、血脂、蛋白尿；治疗期及停药后 8 周内须有效避孕；严禁自行加减量。

## 2. 核心设计纪律（零自动临床裁定）

- 多器官年度监测矩阵各器官分卡分轴，只记事实，**不合成「TSC 严重度评分」**。
- 家族筛查仅使用受控三态（`已评估` / `未评估` / `不清楚`），不计算遗传概率。
- 药物/食物相互作用、疫苗与避孕核对只原话照录，不推荐、不调整剂量。
- 8 项核心指标：`seizures_month`、`stomatitis_grade` 为离散节点（`chartMode: 'dots'`，不连折线），其余 6 项连续曲线；缺测点不插值伪造。
- 4 条治疗泳道：`antiseizure`、`mtor_inhibitor`、`aml_sega_intervention`、`tand_development`；一图秀 `padR >= 168`，开关泳道不改 `path[d]`。
- 临床试验粗筛：健康志愿者 / 预防性疫苗试验硬排除 `pct: 0, tier: '硬性条件不满足'`；登记状态一律「未核实」；快照来自 ClinicalTrials.gov（`research/tsc/`，可由 `scripts/fetch-tsc-trials-2026.mjs` 复现）。

## 3. 双合成患者

- `tsc-a`：4 月龄 *TSC2* 新发变异，婴儿痉挛氨己烯酸治疗期。
- `tsc-b`：26 岁 *TSC1*，双肾多发 AML 依维莫司治疗期与孕前避孕核对。

## 4. 快速验证

```bash
export PATH="/opt/homebrew/bin:/Users/qinxiaoqiang/.nvm/versions/node/v22.19.0/bin:$PATH"
npm run build:version && npm run build
npm run check
npm test
npm run verify:m2
```

`npm run check` 首两项为双门禁：`node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`（未定义 CSS 类 ≤ 2）。

## 5. 界面实渲截图

- [01-dashboard-overview.png](docs/shots/01-dashboard-overview.png)
- [02-metrics-cards-flip.png](docs/shots/02-metrics-cards-flip.png)
- [03-timeline-chart.png](docs/shots/03-timeline-chart.png)
- [04-mobile-390.png](docs/shots/04-mobile-390.png)

## 疾病概要

### 定义
结节性硬化症（TSC）是由 *TSC1* 或 *TSC2* 致病性变异使 mTOR 通路过度激活引起的常染色体显性遗传多器官疾病，累及脑（皮质结节、SEGA、癫痫、婴儿痉挛）、肾（血管平滑肌脂肪瘤 AML）、肺（LAM）、心（横纹肌瘤）、皮肤与眼，并常伴 TAND 神经精神表现。

### 医学资料规范和指南情况
主要依据 NCBI GeneReviews（NBK1220）、2021 国际 TSC 诊断标准与监测管理建议（Northrup 等，Pediatr Neurol 2021;123:50-66）、依维莫司 EXIST-1/2/3 登记研究（ClinicalTrials.gov）；国内口径以医院发放的《罕见病诊疗指南》版本为准，本台未取得可核对原件链接，不写成「已取得」。

### 目前治疗全景概要
按受累器官与病情轻重排列手段类别：癫痫与婴儿痉挛（抗癫痫药物类别、生酮饮食、迷走神经刺激、癫痫外科评估）、SEGA 与肾 AML 的影像随访与 mTOR 通路抑制剂/介入/手术类别、mTOR 抑制剂安全监测、TAND 支持与遗传咨询；选哪一项需问主诊医生。

### 发展趋势
2009 年氨己烯酸获批婴儿痉挛；2010 年与 2012 年依维莫司获批 TSC 相关 SEGA 与肾 AML；2018 年依维莫司分散片获批 TSC 相关局灶性癫痫辅助治疗；2021 年国际 TSC 诊断与监测建议更新（均据二次来源转述，批件原件本台未取得）。
