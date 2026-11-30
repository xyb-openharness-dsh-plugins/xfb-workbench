# 独立只读审计报告（AUDIT-REPORT）

- **项目名称**：`@xyb-community/tsc-workbench`（小结硬宝 TscPal · 结节性硬化症多器官工作台 · Issue #195）
- **版本**：`0.1.0`
- **审计目录**：`/Users/qinxiaoqiang/Downloads/xfb-workbench`
- **审计角色**：`auditor-b5`（Track B 独立 Auditor · 金鱼盲审）
- **审计日期**：`2026-11-30`
- **审计结论**：**PASS（`[audit-pass]`，双门禁、单测、浏览器探针、前任词条与 TODO 清零、双红线/离散散点/翻转卡防透叠/padR 留白/健康受试者硬排除、Schema 逐字节一致与四张实渲截图肉眼核验全部通过）**

---

## 一、执行环境与命令门禁核验

在独立环境中执行：

```bash
export PATH="/opt/homebrew/bin:/Users/qinxiaoqiang/.nvm/versions/node/v22.19.0/bin:$PATH"
cd /Users/qinxiaoqiang/Downloads/xfb-workbench
```

| 门禁命令 | 核验结果 | 关键证据与输出摘要 |
| --- | --- | --- |
| `npm run check` | **PASS（exit 0）** | 确认 `package.json` `scripts.check` 首两项为 `node scripts/check-frontend-syntax.mjs . && node scripts/check-css-classes.mjs .`；28 个 JS 文件语法全部通过；使用 **98 个 CSS 类、未定义 0 类（`<= 2`）**；宿主注册契约（`customFrame=true · businessSide=left · businessWidth=0.65`）、激活烟测、静态引用、断言强度、`check-derivative-leftovers.mjs`（84 文件 0 命中）、`check-trial-snapshot.mjs`（5/5 通过）、`check-primer-links.mjs`（28 项结构通过）、AI 面板契约、资料目录闸门、临床试验四段链路与匹配契约、患者建档闸门、Schema 禁词与 SHA-256、占位符与文案红线（0 命中）、`ui-parity`、路由前缀同源（`tsc-workbench` / `tsc` / `/tsc/`）及末尾 15 项单测全部通过。 |
| `npm test` | **PASS（15/15）** | SQLite 演示种子播种 + 3 组 8 指标 + 新建/写入/删除闭环、`dsh/index.js` 静态契约、`identity` 常量一致、MinerU 密钥 `0600` 落盘与 `32MB` 限制及冲突去重、随包白名单、三出口私密隔离强制排除 `is_private=1`、Schema 逐字节与冻结 SHA-256 一致、17 张 TSC 规范表零判读列、HTTP 层 `/api/health` 与 `/api/bootstrap` 及 `413` 守卫、`TrialMatch` 健康志愿者硬排除 `pct=0`、`TrialMatch` 真实登记研究对照、`ui-parity` 10 件一致，共 **15/15 通过，0 失败**。 |
| `npm run verify:m2` | **PASS（17/17）** | 8/8 一级路由（`dashboard` / `metrics` / `timeline` / `treatment` / `care` / `trials` / `records` / `visits`）渲染正常且零横向溢出；3D 翻转等待 `>= 750ms`（实测 `800ms`）且 `.flip-front`/`.flip-back` 显式 `backface-visibility: hidden`；svg.chart 右侧留白 `padR = 188 >= 168`；一图秀开关泳道曲线 `path[d]` 坐标完全不变（4 条泳道）；末端标签完整不裁切；离散指标 `seizures_month` 仅绘制圆点不连折线（`chartMode: dots`）；临床试验健康志愿者硬排除 `0%` / `硬性条件不满足`；390×844 移动端横向 0 溢出；双红线（AML 出血/婴儿痉挛 + mTOR 核对）显性呈现；0 控制台错误。 |

---

## 二、源码、医学红线与数据库审计明细

1. **前任疾病词条与 TODO 残留清零（含首轮退回闭环复核）**：
   - 首轮独立审计扫描检出 `prototypes/v0.1/app.js:692` 与 `public/app.js:692` 的搜索输入框占位符残留高林综合征词条（`Patidegib / Vismodegib / SUFU`），已于留言板 `#67` 退回 `@builder-b5`。
   - `@builder-b5` 在 `#68` 完成修复，替换为 TSC 对应词条（`TSC / Everolimus / Sirolimus / Vigabatrin / TSC1 / TSC2`）并同步 `public/app.js`。
   - 复审扫描全仓业务代码、样式、配置、文档、Schema 与测试（排除门禁自检字典与历史批次模板）：前任疾病词条（Gorlin / Progeria / Sepsis 等）残留 **0 处**，`TODO / FIXME / 待补` 残留 **0 处**。
2. **Schema 与持久化层合规性**：
   - `schema/0001_initial.sql` 与 `schema/schema.sql` 逐字节一致，SHA-256 均为 `fa8604e5aa83889f4ded7721c522e3876df9d9571ad6e2e499dede1d5aafad00`，与 `schema/freeze-contract.md` 完全一致。
   - 共 **17 张规范化表，0 判读列**（无 `diagnosis`、`risk_level`、`eligible`、`severity`、`suitability`、`match_score`、`is_conclusion` 等临床裁定字段）；`lib/privacy.mjs` 在看板摘要、复诊导出与 AI 对话草稿三出口统一过滤 `is_private=1` 记录。
3. **双安全红线完整落地**：
   - **红线 1（肾 AML 自发出血急症 + 婴儿痉挛神经急症）**：
     - 肾血管平滑肌脂肪瘤（AML）>3 cm 或动脉瘤样扩张伴自发出血高风险（急诊影像、介入栓塞/保肾手术评估、绝对避免盲目穿刺活检与非必要抗凝）。
     - 婴儿痉挛（West 综合征）神经急症：氨己烯酸（Vigabatrin）作为一线首选靶向治疗，用药期间严密监测视野与基线 ERG，警惕成串点头样发作，一旦复发即刻联系神经专科。
   - **红线 2（mTOR 抑制剂依维莫司/西罗莫司安全核对）**：
     - 靶向全血谷浓度维持在 5–15 ng/mL 治疗窗；
     - 绝对避免联用强 CYP3A4 抑制剂（如酮康唑、伊曲康唑、克拉霉素）及诱导剂（如利福平、卡马西平），禁食西柚及西柚制品；
     - 服药期间严禁接种活疫苗（减毒活疫苗）；
     - 定期监测血清总胆固醇、甘油三酯、尿蛋白/肌酐比（UPCR）及口腔溃疡（按 CTCAE 分级对症处置与抗感染）；
     - 育龄期女性治疗期间及停药后至少 8 周内严格落实高效避孕措施。
4. **前端视觉与交互硬指标**：
   - **双合成患者档案**：`tsc-a`（安安·4 月龄 TSC2 杂合致病变异伴心肌横纹肌瘤、室管膜下结节与婴儿痉挛氨己烯酸治疗期）与 `tsc-b`（林悦·26 岁 TSC1 肾 AML 破裂栓塞术后依维莫司长期治疗与孕前避孕核对期）。
   - **离散指标散点模式（`chartMode: 'dots'`）**：6 项连续指标（`everolimus_trough`、`aml_max_mm`、`sega_max_mm`、`egfr`、`tchol`、`upcr`）采用 `chartMode: 'curve'`；2 项离散节点（`seizures_month` 每月癫痫发作次数、`stomatitis_grade` 口腔溃疡 CTCAE 分级）显式声明 `chartMode: 'dots'`，一图秀与指标卡仅绘制圆点、不连折线。
   - **3D 翻转指标卡防透叠**：`prototypes/v0.1/style.css` 与 `public/style.css` 中 `.flip-front`（第 855 行）、`.flip-back`（第 856 行）及 `.flip-face`（第 473 行）均显式声明 `backface-visibility: hidden; -webkit-backface-visibility: hidden;`，翻转动画 `>= 750ms`（实测 800ms），正背面翻转零透叠。
   - **一图秀 `padR >= 168` 与错行泳道**：`prototypes/v0.1/app.js` 与 `public/app.js` 中设置 `padR = 188`（`>= 168`），配合 `shortTitle` 与双向避让排布使右侧末端标签完整无截断、无重叠；顶部 4 条治疗泳道（`antiseizure`、`mtor_inhibitor`、`aml_sega_intervention`、`tand_development`）错行绘制，切换泳道开关不改变连续曲线 `path[d]` 坐标。
   - **临床试验健康受试者硬性排除**：`TrialMatch.matchTrial` 对健康志愿者或预防性疫苗临床试验强制返回 `{ pct: 0, tier: '硬性条件不满足' }`（单测与浏览器探针均显式验证通过）。

---

## 三、截图墙 `read_file` 视觉肉眼验收结论

审计员已通过 `read_file` 逐张审阅生成的四张实渲截图，确认外观端正且对齐家族两栏视觉基线：

1. [01-dashboard-overview.png](file:///Users/qinxiaoqiang/Downloads/xfb-workbench/docs/shots/01-dashboard-overview.png)：左侧栏品牌标识「小结硬宝 TscPal」、档案切换器与 8 项一级导航清晰；右侧 `安安（4月龄·TSC2 婴儿痉挛治疗期）` 头卡（含「急症卡未登记」、「距离点第 116 天」、「私密隔离 1 条」徽章、主诊医生随访计划原话照录）、3 张关键指标卡（`每月癫痫发作次数 0 次/月 · 本月0次`、`SEGA 最大径 6 mm · 参考内`、`最大肾 AML 径 0 mm · 参考内`）及底部「TSC 安全双红线核对」（红线 1 肾 AML 出血 + 婴儿痉挛急症；红线 2 mTOR 抑制剂安全核对）横幅排版整洁，无文字裁切或重叠。
2. [02-metrics-cards-flip.png](file:///Users/qinxiaoqiang/Downloads/xfb-workbench/docs/shots/02-metrics-cards-flip.png)：「每月癫痫发作次数 · 最近记录」卡片 3D 翻转至背面后，4 次历史测量明细（`2026-11-10 0次/月`、`2026-10-13 0次/月`、`2026-09-15 3次/月`、`2026-08-25 21次/月`）与说明清晰可读，正面折线与数值零透叠、零镜像反字、零越界。
3. [03-timeline-chart.png](file:///Users/qinxiaoqiang/Downloads/xfb-workbench/docs/shots/03-timeline-chart.png)：患者 `林悦（26岁·TSC1 双肾 AML 依维莫司治疗与孕前核对期）`；上方 8 个指标胶囊排布整齐；顶部 4 条治疗泳道（左乙拉西坦 500mg bid、依维莫司 10mg qd、AML MRI 每 6 月 + 栓塞史、心理门诊与生育遗传咨询）分行错位展示；连续曲线（依维莫司谷浓度、最大 AML 径、总胆固醇、尿蛋白肌酐比）与橙色离散散点（发作次数 0 次/月，严格无连线）层次分明；右侧 `padR = 188` 留白充足，5 行末端标签完整显示且防重叠排布，底部 5 个时间刻度完整，零裁切、零贴边、零重叠。
4. [04-mobile-390.png](file:///Users/qinxiaoqiang/Downloads/xfb-workbench/docs/shots/04-mobile-390.png)：390×844 窄屏视口下顶栏、档案选择与主导航自适应单列堆叠，无横向溢出或边缘裁切。
