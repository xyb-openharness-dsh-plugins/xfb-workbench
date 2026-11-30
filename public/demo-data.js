/* TscPal · 结节性硬化症（TSC）患者与家属工作台 · 合成演示数据（window.DEMO_DATA）
 * 严格对齐 docs/g1-medical-spec.md（零自动临床裁定）：
 *   - 8 项核心指标（6 连续 curve + 2 离散 dots：seizures_month、stomatitis_grade）
 *   - 4 条治疗与监测泳道（antiseizure、mtor_inhibitor、aml_sega_intervention、tand_development）
 *   - 双合成档案：tsc-a（4 月龄 TSC2 婴儿痉挛氨己烯酸治疗期）与 tsc-b（26 岁 TSC1 双肾多发 AML 依维莫司治疗期）
 *   - 缺测点不插值伪造：没有测量的日期不写行（显式 null ≠ 0）
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-30'

  var METRIC_GROUPS = [
    { key: 'neuro_core', title: '1. 神经系统：癫痫发作与 SEGA（发作次数 / SEGA 最大径）' },
    { key: 'renal_core', title: '2. 肾脏：AML 与肾功能（最大 AML 径 / eGFR）' },
    { key: 'mtor_safety', title: '3. mTOR 抑制剂安全（谷浓度 / 总胆固醇 / 尿蛋白 / 口腔溃疡分级）' },
  ]

  var METRIC_DEFS = [
    {
      key: 'seizures_month', title: '每月癫痫发作次数', shortTitle: '发作次数', category: 'neuro_core', unit: '次/月', decimals: 0,
      chartMode: 'dots', changeMode: 'abs', color: '#b45309', ctcaeTerm: null,
      note: '离散节点，不连折线；痉挛按簇计。'
    },
    {
      key: 'everolimus_trough', title: '依维莫司全血谷浓度', shortTitle: '依维莫司谷浓度', category: 'mtor_safety', unit: 'ng/mL', decimals: 1,
      chartMode: 'curve', changeMode: 'abs', color: '#2b5f8c', ctcaeTerm: null,
      note: '红线 2 核心：服药前采血；报告自带目标 5–15 ng/mL。超出范围仅提示联系开药医生，严禁自行加减量或漏服后补双倍。'
    },
    {
      key: 'aml_max_mm', title: '最大肾 AML 径', shortTitle: '最大AML径', category: 'renal_core', unit: 'mm', decimals: 0,
      chartMode: 'curve', changeMode: 'abs', color: '#a8422c', ctcaeTerm: null,
      note: '红线 1：影像报告测得的最大肾血管平滑肌脂肪瘤径；仅记测量值，不自动判断出血风险或干预指征。'
    },
    {
      key: 'sega_max_mm', title: 'SEGA 最大径', shortTitle: 'SEGA最大径', category: 'neuro_core', unit: 'mm', decimals: 0,
      chartMode: 'curve', changeMode: 'abs', color: '#1f6a52', ctcaeTerm: null,
      note: '头颅 MRI 报告中室管膜下巨细胞星形细胞瘤最大径；头痛、呕吐、嗜睡等症状请及时联系神经外科。'
    },
    {
      key: 'egfr', title: '估算肾小球滤过率 (eGFR)', shortTitle: 'eGFR', category: 'renal_core', unit: 'mL/min/1.73m²', decimals: 0,
      chartMode: 'curve', changeMode: 'abs', color: '#6b4c9a', ctcaeTerm: null,
      note: '多发 AML 与保肾监测的肾功能事实记录；婴儿期不适用，按报告单位原样录入。'
    },
    {
      key: 'tchol', title: '血清总胆固醇', shortTitle: '总胆固醇', category: 'mtor_safety', unit: 'mmol/L', decimals: 1,
      chartMode: 'curve', changeMode: 'abs', color: '#b96d1b', ctcaeTerm: 'Cholesterol high',
      note: 'mTOR 抑制剂相关血脂监测；儿童与成人参考区间不同，以检验报告自带区间为准。'
    },
    {
      key: 'upcr', title: '尿蛋白/肌酐比', shortTitle: '尿蛋白肌酐比', category: 'mtor_safety', unit: 'mg/g', decimals: 0,
      chartMode: 'curve', changeMode: 'abs', color: '#2b7a78', ctcaeTerm: 'Proteinuria',
      note: 'mTOR 抑制剂蛋白尿与肾损害监测事实记录；超出报告参考区间请联系肾内科或开药医生。'
    },
    {
      key: 'stomatitis_grade', title: '口腔溃疡 CTCAE 分级', shortTitle: 'CTCAE分级', category: 'mtor_safety', unit: '级', decimals: 0,
      chartMode: 'dots', changeMode: 'abs', color: '#be123c', ctcaeTerm: 'Oral mucositis',
      note: '离散节点（0–4 级），不连折线。'
    },
  ]

  function L(metricKey, date, carePhase, value, unit, refLow, refHigh, method, org) {
    return { metricKey: metricKey, date: date, carePhase: carePhase, value: value, unit: unit, refLow: refLow, refHigh: refHigh, method: method, org: org }
  }

  var ORG_A = '演示儿童医院'
  var ORG_B = '演示大学附属第一医院'

  var profiles = [
    {
      id: 'tsc-a',
      name: '安安（4月龄 · TSC2 婴儿痉挛治疗期）',
      ageYears: 0,
      tag: 'TSC2 c.5024C>T · 氨己烯酸治疗期',
      headline: '4 月龄 TSC2 新发致病变异婴儿；胎儿期发现心脏横纹肌瘤，3 月龄起婴儿痉挛，已起始氨己烯酸，治疗 3 周后痉挛簇消失，基线 ERG 与视野监测已登记。',
      geneVariantText: 'TSC2 杂合致病性变异（c.5024C>T，p.Pro1675Leu，新发，父母检测未检出）；色素脱失斑 4 处；头颅 MRI 多发皮质结节与室管膜下结节。',
      anchorDate: '2026-08-06',
      anchorLabel: '氨己烯酸起始日',
      actionPlan: '1) 氨己烯酸 50 mg/kg/d 起始，第 2 周加至 100 mg/kg/d，按医嘱分 2 次；2) 治疗期定期眼科 ERG/视野评估；3) 家长须识别成串点头样发作并立即联系神经科；4) 暂未使用 mTOR 抑制剂，如将来启用须与疫苗计划交叉核对，避开活疫苗。',
      dashKeys: ['seizures_month', 'sega_max_mm', 'aml_max_mm'],
      isDemo: true,
      followups: [
        { followupDate: '2026-08-02', eventKind: 'seizure_eeg', organOrSite: '脑', imagingModality: '视频EEG', verbatimText: '【报告原文】睡眠期视频脑电图见高度失律图形，睡醒后记录到成串点头样痉挛。', org: ORG_A + ' 神经科' },
        { followupDate: '2026-08-04', eventKind: 'organ_imaging', organOrSite: '脑', imagingModality: '头颅MRI', verbatimText: '【报告原文】多发皮质结节及室管膜下结节；室间孔旁室管膜下结节最大径约 6 mm。', org: ORG_A + ' 放射科' },
        { followupDate: '2026-08-04', eventKind: 'organ_imaging', organOrSite: '心脏', imagingModality: '心脏超声', verbatimText: '【报告原文】左室多发横纹肌瘤，最大径约 9 mm，未见流出道梗阻。', org: ORG_A + ' 心内科' },
        { followupDate: '2026-08-04', eventKind: 'organ_imaging', organOrSite: '双肾', imagingModality: '腹部超声', verbatimText: '【报告原文】双肾基线超声未见肾血管平滑肌脂肪瘤（最大径记 0 mm）。', org: ORG_A + ' 超声科' },
        { followupDate: '2026-08-06', eventKind: 'seizure_eeg', organOrSite: '眼', imagingModality: 'ERG', verbatimText: '【医嘱原话】氨己烯酸起始前完成基线眼科 ERG 评估，治疗期按眼科安排复评。', org: ORG_A + ' 眼科' },
        { followupDate: '2026-09-15', eventKind: 'seizure_eeg', organOrSite: '脑', verbatimText: '家长已完成痉挛识别与急症就诊训练；治疗 3 周后痉挛簇记录为 3 次/月，随后连续为 0。', org: '家属登记' },
        { followupDate: '2026-08-10', eventKind: 'mtor_safety', organOrSite: '药物与疫苗', vaccineNote: '当前未使用 mTOR 抑制剂；常规免疫计划中的活疫苗接种时间需在启用 mTOR 抑制剂前与医生核对。', interactionCheckNote: '当前未使用 mTOR 抑制剂，谷浓度不记录。', verbatimText: '主诊医生原话：如将来启用 mTOR 抑制剂，须与疫苗计划交叉核对，避开活疫苗。', org: ORG_A + ' 神经科' },
        { followupDate: '2026-11-10', eventKind: 'tand_screen', organOrSite: '发育', verbatimText: '早期干预随访：月龄相应的追视与社交微笑已登记，TAND 清单待满 1 岁后按年回顾。', org: ORG_A + ' 发育行为门诊' },
        { followupDate: '2026-09-01', eventKind: 'family_screening', organOrSite: '父亲', familyAssessed: '已评估', verbatimText: '基因检测未检出 TSC2 致病性变异。', org: ORG_A + ' 遗传咨询' },
        { followupDate: '2026-09-01', eventKind: 'family_screening', organOrSite: '母亲', familyAssessed: '已评估', verbatimText: '基因检测未检出 TSC2 致病性变异。', org: ORG_A + ' 遗传咨询' },
      ],
      treatments: [
        { courseKind: 'antiseizure', title: '氨己烯酸 50→100 mg/kg/d', regimenText: '氨己烯酸 50 mg/kg/d 起始，第 2 周加至 100 mg/kg/d，分 2 次口服；基线 ERG 与治疗期视野监测', startDate: '2026-08-06', endDate: null, cycleLabel: '婴儿痉挛治疗期', safetyNote: '红线 1：不可逆视野缺损风险，须按眼科安排定期复评', statusText: '进行中', org: ORG_A + ' 神经科' },
        { courseKind: 'mtor_inhibitor', title: 'mTOR 抑制剂（未启用）', regimenText: '当前未使用 mTOR 抑制剂；如将来启用须与疫苗计划交叉核对', startDate: '2026-08-04', endDate: '2026-11-30', cycleLabel: '未启用', safetyNote: '红线 2：避免活疫苗；谷浓度不记录', statusText: '未启用', org: ORG_A + ' 神经科' },
        { courseKind: 'aml_sega_intervention', title: '心超横纹肌瘤随访 + MRI SEN/SEGA', regimenText: '心超横纹肌瘤随访；头颅 MRI 随访室管膜下结节与 SEGA；基线腹部超声', startDate: '2026-08-04', endDate: '2026-11-30', cycleLabel: '年度监测', safetyNote: '婴儿期不记录 eGFR', statusText: '进行中', org: ORG_A + ' 放射科/心内科' },
        { courseKind: 'tand_development', title: '早期干预与遗传咨询', regimenText: '早期干预随访、家长痉挛识别训练、父母遗传咨询（检测均未检出变异）', startDate: '2026-08-10', endDate: null, cycleLabel: '发育随访', safetyNote: '满 1 岁后启动 TAND 清单年度回顾', statusText: '进行中', org: ORG_A + ' 发育行为门诊' },
      ],
      labs: [
        L('seizures_month', '2026-08-04', '起始前基线', 38, '次/月', 0, 0, '发作日记（按簇计）', '家属自录'),
        L('seizures_month', '2026-08-25', '氨己烯酸加量后', 21, '次/月', 0, 0, '发作日记（按簇计）', '家属自录'),
        L('seizures_month', '2026-09-15', '治疗第 6 周', 3, '次/月', 0, 0, '发作日记（按簇计）', '家属自录'),
        L('seizures_month', '2026-10-13', '稳定随访', 0, '次/月', 0, 0, '发作日记（按簇计）', '家属自录'),
        L('seizures_month', '2026-11-10', '稳定随访', 0, '次/月', 0, 0, '发作日记（按簇计）', '家属自录'),
        L('sega_max_mm', '2026-08-04', '基线 MRI', 6, 'mm', 0, 10, '头颅MRI测量', ORG_A + ' 放射科'),
        L('sega_max_mm', '2026-11-10', '复查 MRI', 6, 'mm', 0, 10, '头颅MRI测量', ORG_A + ' 放射科'),
        L('aml_max_mm', '2026-08-04', '基线超声', 0, 'mm', 0, 30, '腹部超声测量', ORG_A + ' 超声科'),
      ],
      meds: [
        { name: '氨己烯酸（vigabatrin）', schedule: '50 mg/kg/d 起始，第 2 周 100 mg/kg/d，分 2 次口服（按医嘱）', since: '2026-08-06', note: '红线 1：须按眼科安排监测视野/ERG，家长不得自行调整剂量' },
      ],
      visitPrep: [
        { kind: 'redline', content: '向急诊与儿科出示：婴儿痉挛为神经急症，出现成串点头样抽动 24–72 小时内就诊；发作超过 5 分钟或连续发作不醒立即急诊。', sourceRef: '红线 1 · 婴儿痉挛', selectedForExport: true, addedOn: '2026-11-10' },
        { kind: 'redline', content: '核对氨己烯酸治疗期眼科 ERG/视野复评日期，并确认如将来启用 mTOR 抑制剂前的疫苗接种安排（避开活疫苗）。', sourceRef: '红线 1/2 · 视野与疫苗', selectedForExport: true, addedOn: '2026-11-10' },
        { kind: 'question', content: '痉挛簇已连续两个月为 0，氨己烯酸的疗程评估与 EEG 复查时间是否可以在下次门诊讨论？', sourceRef: '发作日记', selectedForExport: true, addedOn: '2026-11-12' },
        { kind: 'checklist', content: '携带发作日记、2026-08-04 头颅 MRI 与心超报告、基线 ERG 报告及基因检测报告原件。', sourceRef: '门诊资料清单', selectedForExport: true, addedOn: '2026-11-12' },
      ],
      feelings: [
        { kind: 'seizure_worry', notedOn: '2026-11-08', topic: '发作恐惧', body: '每次看到孩子睡醒后手臂抖一下，还是会心跳加速；有了发作日记和急症清单后踏实了一些。', author: '家长自述', private: true },
      ],
      reports: [
        { reportKey: 'RPT-T-01', title: '胚系基因检测报告（TSC2 c.5024C>T）', kind: '基因检测报告', reportedOn: '2026-08-20', sourceState: '原件已登记', keyFinding: '检出 TSC2 杂合致病性变异 c.5024C>T（p.Pro1675Leu），父母验证未检出。' },
        { reportKey: 'RPT-T-02', title: '头颅 MRI 复查（SEN/SEGA）', kind: '头颅MRI', reportedOn: '2026-11-10', sourceState: '原件已登记', keyFinding: '室间孔旁室管膜下结节最大径约 6 mm，与 2026-08-04 比较未见增大。' },
      ],
      docs: [
        { name: 'TSC2 基因检测报告原件.pdf', docType: '基因检测报告', docDate: '2026-08-20', state: '已核对' },
        { name: '2026-11-10_头颅MRI报告.pdf', docType: '影像报告', docDate: '2026-11-10', state: '已核对' },
      ],
      hospitals: [
        { name: '演示儿童医学中心', dept: '神经科 / 眼科 / 心内科 MDT', contact: '随访档案号 TSC-A01' },
      ],
      savedTrials: [
        { nctId: 'NCT04987463', recordId: 'ctv:NCT04987463', tierLabel: '字段都对得上', matchedCount: 4, checkedCount: 4, unknownCount: 0, statusNote: '登记状态，未核实' },
      ],
    },
    {
      id: 'tsc-b',
      name: '林悦（26岁 · TSC1 双肾 AML 依维莫司治疗期）',
      ageYears: 26,
      tag: 'TSC1 致病变异 · 依维莫司治疗与孕前核对期',
      headline: '26 岁 TSC1 女性，双肾多发 AML（最大左肾 46 mm→37 mm），依维莫司 10 mg qd 治疗中；已登记谷浓度、药物/西柚相互作用核对、避孕与活疫苗核对，计划约 1 年后备孕。',
      geneVariantText: 'TSC1 杂合致病性变异；面部血管纤维瘤（外用西罗莫司凝胶）；胸部 HRCT 见少量薄壁囊腔，肺功能正常（LAM 随访）；22 岁左侧 AML 出血行选择性动脉栓塞。',
      anchorDate: '2026-04-20',
      anchorLabel: '依维莫司起始日',
      actionPlan: '1) 依维莫司 10 mg qd，起始/调整/合用其他药物后 1–2 周复测谷浓度，稳定后每 3–6 个月复测；2) 随身携带 AML 出血急症卡，牙科/妇科用药前告知勿盲目抗凝；3) 用药前出示药物清单，禁强 CYP3A4 抑制剂与葡萄柚；4) 避免活疫苗；治疗期及停药后 8 周内有效避孕，备孕前联合门诊制定计划。',
      dashKeys: ['everolimus_trough', 'aml_max_mm', 'tchol', 'upcr'],
      isDemo: true,
      followups: [
        { followupDate: '2022-03-15', eventKind: 'renal_event', organOrSite: '左肾', emergencyCardCarried: false, imagingModality: '急诊增强CT', verbatimText: '【病史原话】22 岁左侧 AML 自发出血，急诊行选择性动脉栓塞，术后恢复。', org: ORG_B + ' 介入科' },
        { followupDate: '2026-04-20', eventKind: 'organ_imaging', organOrSite: '双肾', imagingModality: '腹部MRI', verbatimText: '【报告原文】双肾多发 AML，最大者位于左肾，最大径约 46 mm。', org: ORG_B + ' 放射科' },
        { followupDate: '2026-06-10', eventKind: 'renal_event', organOrSite: '双肾', emergencyCardCarried: true, verbatimText: '随身携带「AML 出血急症卡」；已告知牙科与妇科勿盲目使用抗凝药；本阶段无出血事件。', org: '患者自录' },
        { followupDate: '2026-06-20', eventKind: 'organ_imaging', organOrSite: '肺', imagingModality: '胸部HRCT', verbatimText: '【报告原文】双肺少量薄壁囊腔，肺功能检查未见异常（LAM 随访）。', org: ORG_B + ' 呼吸科' },
        { followupDate: '2026-08-19', eventKind: 'mtor_safety', organOrSite: '药物相互作用核对', interactionCheckNote: '外院拟开伊曲康唑（强 CYP3A4 抑制剂）治疗阴道念珠菌，经药物清单核对后改为局部用药。', verbatimText: '用药清单出示后，医生将口服伊曲康唑改为局部外用药。', org: ORG_B + ' 药学门诊' },
        { followupDate: '2026-09-23', eventKind: 'mtor_safety', organOrSite: '食物相互作用核对', interactionCheckNote: '谷浓度 16.8 ng/mL，回顾发现近期饮用西柚汁；停饮后复测回落。', verbatimText: '患者原话：9 月前后喝过几次西柚汁，医生要求停饮后复测。', org: ORG_B + ' 药学门诊' },
        { followupDate: '2026-11-04', eventKind: 'mtor_safety', organOrSite: '疫苗与避孕核对', vaccineNote: '流感灭活疫苗已接种；医生提醒避免活疫苗。', contraceptionNote: '当前宫内节育器避孕；停药后 8 周内继续避孕；计划约 1 年后备孕，备孕前须泌尿/妇产/神经联合门诊制定停药与 AML 监测计划。', verbatimText: '医嘱原话：备孕前先来联合门诊，不要自行停药。', org: ORG_B + ' 联合门诊' },
        { followupDate: '2026-10-08', eventKind: 'tand_screen', organOrSite: '情绪', verbatimText: 'TAND 清单回顾：焦虑情绪明显，已转心理门诊随访。', org: ORG_B + ' 心理门诊' },
        { followupDate: '2026-10-08', eventKind: 'family_screening', organOrSite: '母亲', familyAssessed: '已评估', verbatimText: '母亲有面部血管纤维瘤，已在遗传门诊登记。', org: ORG_B + ' 遗传咨询' },
        { followupDate: '2026-10-08', eventKind: 'family_screening', organOrSite: '未来子女', familyAssessed: '不清楚', verbatimText: '已了解胚胎植入前遗传学检测（PGT）选项，后代再发情况由遗传咨询门诊解释。', org: ORG_B + ' 遗传咨询' },
      ],
      treatments: [
        { courseKind: 'antiseizure', title: '左乙拉西坦 500 mg bid', regimenText: '左乙拉西坦 500 mg 每日 2 次（非酶诱导剂，与依维莫司无明显浓度干扰，由医生核对）', startDate: '2024-01-10', endDate: null, cycleLabel: '维持期', safetyNote: '与 mTOR 抑制剂交叉核对：避免换用酶诱导剂', statusText: '进行中', org: ORG_B + ' 神经科' },
        { courseKind: 'mtor_inhibitor', title: '依维莫司 10 mg qd', regimenText: '依维莫司 10 mg qd；谷浓度监测；拦截伊曲康唑与葡萄柚', startDate: '2026-04-20', endDate: null, cycleLabel: '治疗期', safetyNote: '红线 2：谷浓度 5–15 ng/mL 核对；口腔溃疡 CTCAE 分级记录；避免活疫苗；停药后 8 周内避孕', statusText: '进行中', org: ORG_B + ' 泌尿外科/药学门诊' },
        { courseKind: 'aml_sega_intervention', title: 'AML MRI 每 6 月 + 栓塞史', regimenText: '腹部 MRI 每 6 个月随访 AML；2022 年左侧 AML 出血栓塞史；头颅 MRI SEGA 随访', startDate: '2022-03-15', endDate: null, cycleLabel: '年度监测', safetyNote: '红线 1：出血急症卡随身携带；避免盲目抗凝', statusText: '进行中', org: ORG_B + ' 泌尿外科/介入科' },
        { courseKind: 'tand_development', title: '心理门诊与生育遗传咨询', regimenText: '焦虑情绪心理门诊随访；生育遗传咨询（PGT 选项已了解）', startDate: '2026-10-08', endDate: null, cycleLabel: '年度回顾', safetyNote: '备孕前联合门诊制定计划', statusText: '进行中', org: ORG_B + ' 心理/遗传门诊' },
      ],
      labs: [
        L('everolimus_trough', '2026-06-10', '起始后 7 周', 7.2, 'ng/mL', 5, 15, '液相色谱串联质谱', ORG_B + ' 检验科'),
        L('everolimus_trough', '2026-07-15', '稳定期', 9.8, 'ng/mL', 5, 15, '液相色谱串联质谱', ORG_B + ' 检验科'),
        L('everolimus_trough', '2026-08-19', '稳定期', 11.5, 'ng/mL', 5, 15, '液相色谱串联质谱', ORG_B + ' 检验科'),
        L('everolimus_trough', '2026-09-23', '核对相互作用', 16.8, 'ng/mL', 5, 15, '液相色谱串联质谱', ORG_B + ' 检验科'),
        L('everolimus_trough', '2026-11-04', '停饮西柚后', 10.4, 'ng/mL', 5, 15, '液相色谱串联质谱', ORG_B + ' 检验科'),
        L('aml_max_mm', '2026-06-10', '基线 MRI', 46, 'mm', 0, 30, '腹部MRI测量', ORG_B + ' 放射科'),
        L('aml_max_mm', '2026-08-19', '治疗 4 个月', 41, 'mm', 0, 30, '腹部MRI测量', ORG_B + ' 放射科'),
        L('aml_max_mm', '2026-11-04', '治疗 6 个月', 37, 'mm', 0, 30, '腹部MRI测量', ORG_B + ' 放射科'),
        L('sega_max_mm', '2026-06-10', '基线 MRI', 8, 'mm', 0, 10, '头颅MRI测量', ORG_B + ' 放射科'),
        L('sega_max_mm', '2026-11-04', '复查 MRI', 8, 'mm', 0, 10, '头颅MRI测量', ORG_B + ' 放射科'),
        L('egfr', '2026-06-10', '治疗期', 88, 'mL/min/1.73m²', 90, 120, 'CKD-EPI', ORG_B + ' 检验科'),
        L('egfr', '2026-07-15', '治疗期', 86, 'mL/min/1.73m²', 90, 120, 'CKD-EPI', ORG_B + ' 检验科'),
        L('egfr', '2026-08-19', '治疗期', 87, 'mL/min/1.73m²', 90, 120, 'CKD-EPI', ORG_B + ' 检验科'),
        L('egfr', '2026-09-23', '治疗期', 85, 'mL/min/1.73m²', 90, 120, 'CKD-EPI', ORG_B + ' 检验科'),
        L('egfr', '2026-11-04', '治疗期', 86, 'mL/min/1.73m²', 90, 120, 'CKD-EPI', ORG_B + ' 检验科'),
        L('tchol', '2026-06-10', '治疗期', 4.9, 'mmol/L', 0, 5.2, '酶法', ORG_B + ' 检验科'),
        L('tchol', '2026-07-15', '治疗期', 5.4, 'mmol/L', 0, 5.2, '酶法', ORG_B + ' 检验科'),
        L('tchol', '2026-08-19', '治疗期', 5.8, 'mmol/L', 0, 5.2, '酶法', ORG_B + ' 检验科'),
        L('tchol', '2026-09-23', '治疗期', 6.1, 'mmol/L', 0, 5.2, '酶法', ORG_B + ' 检验科'),
        L('tchol', '2026-11-04', '饮食调整后', 5.7, 'mmol/L', 0, 5.2, '酶法', ORG_B + ' 检验科'),
        L('upcr', '2026-06-10', '治疗期', 110, 'mg/g', 0, 150, '免疫比浊法', ORG_B + ' 检验科'),
        L('upcr', '2026-07-15', '治疗期', 135, 'mg/g', 0, 150, '免疫比浊法', ORG_B + ' 检验科'),
        L('upcr', '2026-08-19', '治疗期', 160, 'mg/g', 0, 150, '免疫比浊法', ORG_B + ' 检验科'),
        L('upcr', '2026-09-23', '治疗期', 182, 'mg/g', 0, 150, '免疫比浊法', ORG_B + ' 检验科'),
        L('upcr', '2026-11-04', '治疗期', 150, 'mg/g', 0, 150, '免疫比浊法', ORG_B + ' 检验科'),
        L('stomatitis_grade', '2026-06-10', '治疗期', 0, '级', 0, 0, 'CTCAE v5.0', ORG_B + ' 泌尿外科'),
        L('stomatitis_grade', '2026-07-15', '治疗期', 2, '级', 0, 0, 'CTCAE v5.0', ORG_B + ' 泌尿外科'),
        L('stomatitis_grade', '2026-08-19', '漱口液后', 1, '级', 0, 0, 'CTCAE v5.0', ORG_B + ' 泌尿外科'),
        L('stomatitis_grade', '2026-09-23', '治疗期', 1, '级', 0, 0, 'CTCAE v5.0', ORG_B + ' 泌尿外科'),
        L('stomatitis_grade', '2026-11-04', '治疗期', 0, '级', 0, 0, 'CTCAE v5.0', ORG_B + ' 泌尿外科'),
        L('seizures_month', '2026-06-10', '维持期', 0, '次/月', 0, 0, '发作日记', '患者自录'),
        L('seizures_month', '2026-07-15', '维持期', 0, '次/月', 0, 0, '发作日记', '患者自录'),
        L('seizures_month', '2026-08-19', '维持期', 1, '次/月', 0, 0, '发作日记', '患者自录'),
        L('seizures_month', '2026-09-23', '维持期', 0, '次/月', 0, 0, '发作日记', '患者自录'),
        L('seizures_month', '2026-11-04', '维持期', 0, '次/月', 0, 0, '发作日记', '患者自录'),
      ],
      meds: [
        { name: '依维莫司（everolimus）', schedule: '10 mg 口服 每日 1 次（按医嘱，服药前采血测谷浓度）', since: '2026-04-20', note: '红线 2：禁强 CYP3A4 抑制剂与葡萄柚；避免活疫苗；治疗期及停药后 8 周内避孕' },
        { name: '左乙拉西坦', schedule: '500 mg 口服 每日 2 次', since: '2024-01-10', note: '非酶诱导剂，换药前须与依维莫司交叉核对' },
        { name: '西罗莫司凝胶（外用）', schedule: '面部血管纤维瘤外用（按医嘱）', since: '2025-06-01', note: '外用制剂，仍请在药物清单中登记' },
      ],
      visitPrep: [
        { kind: 'redline', content: '向牙科/妇科/急诊出示：TSC 双肾多发 AML 且既往出血栓塞，突发腰腹剧痛、肉眼血尿、头晕心慌立即拨打 120；用抗凝或抗血小板药前须告知泌尿外科/介入团队。', sourceRef: '红线 1 · AML 出血急症', selectedForExport: true, addedOn: '2026-11-04' },
        { kind: 'redline', content: '依维莫司用药清单核对：任何新开药物（抗真菌药、大环内酯类抗生素、抗癫痫药、中草药）先让医生/药师核对 CYP3A4；禁葡萄柚/西柚；避免活疫苗。', sourceRef: '红线 2 · mTOR 核对', selectedForExport: true, addedOn: '2026-11-04' },
        { kind: 'question', content: '计划约 1 年后备孕：停药时机、停药后 8 周避孕期以及 AML 在孕期的监测安排，是否可预约泌尿/妇产/神经联合门诊？', sourceRef: '孕前核对', selectedForExport: true, addedOn: '2026-11-05' },
        { kind: 'checklist', content: '携带近 3 次谷浓度报告、2026-04 与 2026-11 腹部 MRI 报告、血脂与尿蛋白化验单及疫苗接种记录。', sourceRef: '门诊资料清单', selectedForExport: true, addedOn: '2026-11-05' },
      ],
      feelings: [
        { kind: 'pregnancy_worry', notedOn: '2026-11-06', topic: '备孕焦虑', body: '想要孩子，又担心停药后肿瘤变大、孕期出血，也担心孩子会遗传，晚上经常睡不着。', author: '患者自述', private: true },
        { kind: 'feel', notedOn: '2026-10-20', topic: '照护疲劳', body: '口腔溃疡那阵子吃饭都疼，现在好多了，但每次抽血测浓度还是有点紧张。', author: '患者自述', private: true },
      ],
      reports: [
        { reportKey: 'RPT-T-11', title: '腹部 MRI 复查（双肾 AML）', kind: '腹部MRI', reportedOn: '2026-11-04', sourceState: '原件已登记', keyFinding: '双肾多发 AML，左肾最大径约 37 mm，较 2026-06-10 的 46 mm 缩小。' },
        { reportKey: 'RPT-T-12', title: '依维莫司全血谷浓度报告', kind: '血药谷浓度与血脂', reportedOn: '2026-11-04', sourceState: '原件已登记', keyFinding: '谷浓度 10.4 ng/mL（报告自带目标 5–15 ng/mL）。' },
      ],
      docs: [
        { name: '2026-11-04_腹部MRI报告.pdf', docType: '影像报告', docDate: '2026-11-04', state: '已核对' },
        { name: '2026-11-04_依维莫司谷浓度报告.pdf', docType: '血药浓度报告', docDate: '2026-11-04', state: '已核对' },
      ],
      hospitals: [
        { name: '演示大学附属第一医院', dept: '泌尿外科 / 神经科 / 呼吸科 联合门诊', contact: '随访档案号 TSC-B02' },
      ],
      savedTrials: [
        { nctId: 'NCT06160310', recordId: 'ctv:NCT06160310', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 0, statusNote: '登记状态，未核实' },
      ],
    },
  ]

  var TRIAL_STUDIES = [
    {
      nctId: 'NCT00789828',
      title: 'Efficacy and Safety of Everolimus (RAD001) in Patients of All Ages With SEGA Associated With TSC (EXIST-1)',
      rawStudyType: 'INTERVENTIONAL', phase: 'Phase 3', overallStatus: 'COMPLETED',
      hasChinaSite: false, healthyVolunteers: false, snapshotDate: '2026-11-30',
      url: 'https://clinicaltrials.gov/study/NCT00789828',
      conditions: ['Tuberous Sclerosis', 'Subependymal Giant Cell Astrocytoma']
    },
    {
      nctId: 'NCT00790400',
      title: 'Efficacy and Safety of RAD001 in Patients Aged 18 and Over With Angiomyolipoma Associated With TSC or Sporadic LAM (EXIST-2)',
      rawStudyType: 'INTERVENTIONAL', phase: 'Phase 3', overallStatus: 'COMPLETED',
      hasChinaSite: false, healthyVolunteers: false, snapshotDate: '2026-11-30',
      url: 'https://clinicaltrials.gov/study/NCT00790400',
      conditions: ['Tuberous Sclerosis Complex (TSC)', 'Lymphangioleiomyomatosis (LAM)']
    },
    {
      nctId: 'NCT04987463',
      title: 'Efficacy and Safety of Rapamycin Versus Vigabatrin in the Prevention of Tuberous Sclerosis Complex Symptoms in Infants',
      rawStudyType: 'INTERVENTIONAL', phase: 'Phase 2/Phase 3', overallStatus: 'RECRUITING',
      hasChinaSite: false, healthyVolunteers: false, snapshotDate: '2026-11-30',
      url: 'https://clinicaltrials.gov/study/NCT04987463',
      conditions: ['Tuberous Sclerosis Complex', 'Epilepsy']
    },
    {
      nctId: 'NCT06160310',
      title: 'Tuberous Sclerosis Complex and Lymphangioleiomyomatosis Pregnancy Registry (TSC-LAM Registry)',
      rawStudyType: 'OBSERVATIONAL', phase: 'N/A', overallStatus: 'RECRUITING',
      hasChinaSite: false, healthyVolunteers: false, snapshotDate: '2026-11-30',
      url: 'https://clinicaltrials.gov/study/NCT06160310',
      conditions: ['Tuberous Sclerosis Complex', 'Lymphangioleiomyomatosis', 'Pregnancy']
    },
    {
      nctId: 'NCT00000000',
      title: '（合成示例）Phase 1 Pharmacokinetics Study of Oral mTOR Inhibitor in Healthy Volunteers',
      rawStudyType: 'INTERVENTIONAL', phase: 'Phase 1', overallStatus: 'RECRUITING',
      hasChinaSite: false, healthyVolunteers: true, acceptsHealthyVolunteersOnly: true, snapshotDate: '2026-11-30',
      url: 'https://clinicaltrials.gov/search?cond=Healthy%20Volunteers',
      conditions: ['Healthy Volunteers']
    }
  ]

  global.DEMO_DATA = {
    TODAY: TODAY,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_STUDIES: TRIAL_STUDIES,
    profiles: profiles,
  }
})(typeof window !== 'undefined' ? window : globalThis)
