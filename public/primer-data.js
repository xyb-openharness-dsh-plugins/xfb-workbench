/* TscPal · 结节性硬化症（Tuberous Sclerosis Complex, TSC）患者与家属工作台 · 原型 v0.1
 * 疾病概要数据（window.DISEASE_PRIMER）—— 36 号四段固定，顺序不可变。
 * ------------------------------------------------------------------
 * 三层信息边界（docs/36-DISEASE-PRIMER.md §2.2）：本概要整体属第 ② 层（解释）。
 *   - 不生成一句针对个人的判断，不替读者选方案；
 *   - 治疗全景只写「手段类别」，不写具体药名、剂量、疗程、疗效排序、手术指征；
 *   - 本病种没有病期与线序（多器官并行受累），按 36 号 §2.2 登记的第二句口径排列：
 *     按受累器官与病情轻重。本仓在 docs/g1-medical-spec.md 登记了这一选择。
 *   - 「选哪一个」的固定出口原话同时写在 landscape.exit 与 landscape.points 两处。
 *
 * 发展趋势（36 号 §2.3）只写已发生的事实，每条带日期或版本号；不写展望与推荐。
 * 没拿到原件的写 original:false + secondaryUrl；页码不明写「页码待核」，不编。
 * ------------------------------------------------------------------
 */
window.DISEASE_PRIMER = {
  brand: '小结硬宝 TscPal',
  name: '结节性硬化症',
  en: 'Tuberous sclerosis complex（TSC；OMIM #191100 TSC1 / #613254 TSC2；Orphanet ORPHA:805）',
  updated: '2026-11-30',

  sections: [
    /* ---------- ① 定义 ---------- */
    {
      id: 'definition',
      title: '定义',
      intro:
        '结节性硬化症（tuberous sclerosis complex，TSC）是一种常染色体显性遗传的多器官疾病，'
        + '由 TSC1 或 TSC2 基因的致病性变异引起。变异使 mTOR 信号通路过度激活，'
        + '脑、肾、肺、心、皮肤、眼等多个器官可以长出良性的错构瘤样病变。'
        + '同一个家庭里，有人只有皮肤改变，有人以癫痫和神经精神问题为主，表现差别可以很大。',
      points: [
        '名称与编号：Tuberous sclerosis complex（TSC），OMIM #191100（TSC1）/ #613254（TSC2），Orphanet ORPHA:805；已列入我国《第一批罕见病目录》。',
        '病因：TSC1（9q34，hamartin）与 TSC2（16p13.3，tuberin）共同组成复合体，抑制 Rheb–mTORC1 通路；复合体失活后 mTORC1 持续激活，细胞生长失控。',
        '遗传方式：常染色体显性；约三分之二为新发变异，其余来自一位受累父母。因此「父母没症状」不等于「不是遗传来的」；约 10%–15% 的人常规检测查不到变异。',
        '神经系统：皮质结节、室管膜下结节、室管膜下巨细胞星形细胞瘤（SEGA）；癫痫在多数患者中出现，婴儿痉挛多在 1 岁内起病。',
        '神经精神表现（TAND）：智力发育、孤独症谱系、注意力、焦虑抑郁、睡眠等问题，按 TAND 清单每年回顾。',
        '肾脏：肾血管平滑肌脂肪瘤（AML）随年龄增多，较大的 AML 存在自发出血的可能；另可见肾囊肿与远期肾功能下降。',
        '肺、心、皮肤与眼：成年女性可出现淋巴管肌瘤病（LAM）；心脏横纹肌瘤多见于胎儿与婴儿期；皮肤可见色素脱失斑、面部血管纤维瘤、甲周纤维瘤，口腔可见牙釉质点状凹陷，眼底可见视网膜错构瘤。',
        '时间线特点：心脏横纹肌瘤与婴儿痉挛出现得早，面部血管纤维瘤、肾 AML 与 LAM 多在儿童后期到成年才逐渐明显；「现在查不出来」不代表以后不会有，随访节点本身是这件事的一部分。',
        '本台只记录「发作几次、影像径多少毫米、谷浓度多少、哪天做过什么检查」，不替任何人判断严重程度，也不计算预后或遗传概率。'
      ],
      sources: [
        { org: 'NCBI GeneReviews', doc: 'Tuberous Sclerosis Complex（NBK1220）',
          version: 'GeneReviews 条目；本台未取得其版本页原件，更新日期待核',
          original: true, kind: 'fulltext',
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK1220/', page: '页码待核' },
        { org: 'MedlinePlus Genetics（NIH）', doc: 'Tuberous sclerosis complex',
          version: '页面更新日期待核', original: true, kind: 'fulltext',
          url: 'https://medlineplus.gov/genetics/condition/tuberous-sclerosis-complex/', page: '页码待核' },
        { org: 'PubMed（Northrup 等，Pediatr Neurol 2021;123:50-66）',
          doc: 'Updated International Tuberous Sclerosis Complex Diagnostic Criteria and Surveillance and Management Recommendations',
          version: '2021', original: false,
          secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Updated+International+Tuberous+Sclerosis+Complex+Diagnostic+Criteria+and+Surveillance+and+Management+Recommendations',
          note: '未取得原件，据 PubMed 检索入口（本台未逐页核对）' }
      ]
    },

    /* ---------- ② 医学资料规范和指南情况 ---------- */
    {
      id: 'evidence',
      title: '医学资料规范和指南情况',
      intro:
        '本台里出现的「该记什么、该在什么时候复查」，都应能追到下面某一份文件。'
        + '没拿到原件的行，在表里如实标出并给可点的二次来源；只给检索入口的，不写成「已取得」。'
        + '「本台用途」写这一行支撑本台哪一块内容，不是对文件本身的评价。',
      table: {
        head: ['机构 / 出处', '文件', '版本 / 年份', '原件', '本台的用途'],
        rows: [
          ['NCBI GeneReviews',
            'Tuberous Sclerosis Complex（NBK1220）',
            '条目持续更新；本台未取得版本页原件，更新日期待核',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://www.ncbi.nlm.nih.gov/books/NBK1220/' },
            '基因与多器官表型背景、遗传方式与监测框架的背景'],
          ['MedlinePlus Genetics（NIH）',
            'Tuberous sclerosis complex',
            '页面更新日期待核',
            { text: '原件已取得 · 打开全文 ↗', kind: 'fulltext',
              url: 'https://medlineplus.gov/genetics/condition/tuberous-sclerosis-complex/' },
            '面向公众的通俗表述参照（用词可读性），不作临床依据'],
          ['PubMed（期刊）',
            'Updated International TSC Diagnostic Criteria and Surveillance and Management Recommendations. Pediatr Neurol 2021;123:50-66',
            '2021',
            { text: '未取得原件，据二次来源 ↗', original: false,
              secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Updated+International+Tuberous+Sclerosis+Complex+Diagnostic+Criteria+and+Surveillance+and+Management+Recommendations' },
            '多器官年度监测矩阵（脑 / 肾 / 肺 / 心 / 皮肤 / 眼 / TAND）的频率口径；本台只复述节点，不判定'],
          ['ClinicalTrials.gov',
            'EXIST-1（NCT00789828）· 依维莫司用于 TSC 相关 SEGA 的登记研究',
            '登记记录；状态以官方页为准',
            { text: '登记原页已取得 · 打开登记页 ↗', kind: 'registry',
              url: 'https://clinicaltrials.gov/study/NCT00789828' },
            '依维莫司谷浓度目标与 SEGA 监测指标设置的背景'],
          ['ClinicalTrials.gov',
            'EXIST-2（NCT00790400）· 依维莫司用于 TSC 相关肾 AML 的登记研究',
            '登记记录；状态以官方页为准',
            { text: '登记原页已取得 · 打开登记页 ↗', kind: 'registry',
              url: 'https://clinicaltrials.gov/study/NCT00790400' },
            '肾 AML 最大径指标与 mTOR 抑制剂安全指标（口腔溃疡、血脂、尿蛋白）设置的背景']
        ]
      },
      points: [
        '指南给的是「通常怎么做」，不是「你该怎么做」；本台引用时一律带机构、文件名与版本/年份。',
        '同一份文件换版本，条目会变。所以引用都标版本；标不出原件的，写「未取得原件，据二次来源」。',
        '本台不做「哪份指南更好」的比较，只说明它在本文里被用来支撑哪一句。',
        '国内口径（国家卫生健康委《罕见病诊疗指南》结节性硬化症一章）本台未取得可核对的原件链接，因此不在表里写成「已取得」；使用国内口径时请以医院发放的版本为准。'
      ],
      sources: [
        { org: 'ClinicalTrials.gov', doc: 'NCT00789828（EXIST-1）',
          version: '登记记录', original: true, kind: 'registry',
          url: 'https://clinicaltrials.gov/study/NCT00789828', page: '登记页' },
        { org: 'ClinicalTrials.gov', doc: 'NCT00790400（EXIST-2）',
          version: '登记记录', original: true, kind: 'registry',
          url: 'https://clinicaltrials.gov/study/NCT00790400', page: '登记页' }
      ]
    },

    /* ---------- ③ 目前治疗全景概要 ---------- */
    {
      id: 'landscape',
      title: '目前治疗全景概要',
      arrangement: '按受累器官与病情轻重排列',
      ordering: {
        mode: 'source-order',
        note: '按受累器官与病情轻重排列，不排先后优劣',
        rationale: '本病种为多器官并行受累，没有病期与线序；各器官的手段类别按 GeneReviews 与 2021 国际共识的器官顺序原样呈现，不自行排序。',
        sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK1220/'
      },
      intro:
        '下面按「受累器官 / 问题」分组，列出指南与文献里出现过的手段类别。这是「世上大致有哪些办法」的一张地图：'
        + '不含具体药名、剂量、疗程、疗效排序与手术指征，也不排先后优劣——那些属于处方与医生判断。'
        + '同一个人的不同问题往往同时被管，这不是「选一条路」，而是「几条线同时管」。',
      groups: [
        {
          label: '癫痫与婴儿痉挛',
          points: [
            '抗癫痫药物类别：婴儿痉挛与局灶性发作各有相应的药物类别；用哪一类、用多久、是否需要定期查视野或血药浓度，全部由神经科医生决定。',
            '非药物类别：生酮饮食、迷走神经刺激、癫痫外科评估等，属于药物控制不理想时讨论的路径类别。',
            '发作日记与 EEG：记录发作类型与次数、做脑电图属于「把事实说清楚」的类别，不属处置行为。',
            '婴儿痉挛被神经科视为需要尽快就诊的情形；本台只提醒「尽早联系医生」，不替任何人判断是不是。'
          ]
        },
        {
          label: '脑：SEGA 与脑积水',
          points: [
            '影像随访类别：头颅 MRI 的间隔由神经科与神经外科按年龄与病灶变化安排。',
            'mTOR 通路抑制剂类药物、外科切除、脑脊液分流属于同一问题下的不同手段类别；具体选哪种由多学科团队判断。'
          ]
        },
        {
          label: '肾脏：血管平滑肌脂肪瘤（AML）与肾功能',
          points: [
            '影像随访类别：腹部 MRI 或超声，用于看最大径变化；间隔由泌尿外科/肾内科安排。',
            '药物类别：mTOR 通路抑制剂用于部分较大或增长的 AML；是否使用由专科决定。',
            '介入与手术类别：选择性动脉栓塞、保留肾单位手术，属于出血或较大病灶情形下由泌尿外科/介入科评估的类别。',
            '指南里的两条否定性表述：典型含脂 AML 一般不建议经皮穿刺活检（出血风险）；需要抗凝或抗血小板药时须先告知肾科/介入团队。本台照抄这个事实，不据此替任何人决定。'
          ]
        },
        {
          label: 'mTOR 抑制剂的安全监测类别',
          points: [
            '血药谷浓度：起始、调整或合用其他药物后按医生安排抽血复测，服药前采血；超出目标范围时联系开药医生，不自行加减量。',
            '药物与食物相互作用：一些抗真菌药、大环内酯类抗生素、抗癫痫药与葡萄柚/西柚会改变药物浓度，用药前请出示清单让医生/药师核对。',
            '疫苗：避免接种活疫苗，灭活疫苗尽量在开始治疗前完成；具体接种安排由医生与防疫门诊决定。',
            '不良反应监测类别：口腔溃疡、感染、血脂、血糖、蛋白尿、血常规；程度分级与是否暂停由医生判断。',
            '生育：治疗期及停药后一段时间内需有效避孕，备孕前由神经、泌尿、妇产与遗传联合制定计划；本台只记录核对事实。'
          ]
        },
        {
          label: '神经精神与发育（TAND）',
          points: [
            'TAND 清单每年回顾属于随访类别；早期干预、康复、孤独症与注意力问题的行为与教育支持、心理支持属于支持类别。',
            '睡眠与情绪问题的评估归神经科、精神科与心理门诊。'
          ]
        },
        {
          label: '肺、心、皮肤与眼',
          points: [
            '肺：成年女性及有症状者的胸部 HRCT 与肺功能随访类别；LAM 相关药物类别由呼吸科判断。',
            '心脏：婴幼儿心超与心电图随访类别，多数横纹肌瘤会自行缩小。',
            '皮肤与口腔：面部血管纤维瘤有外用药、激光与手术类别；口腔与牙科每半年检查属于随访类别。',
            '眼科：每年检查眼底；使用氨己烯酸者另需视野或 ERG/OCT 监测，由眼科安排。'
          ]
        },
        {
          label: '遗传咨询与家族',
          points: [
            '遗传咨询转诊属于常规路径：常染色体显性，家族成员的评估安排由遗传咨询门诊给出。',
            '本台只记录「谁在哪一年做过什么」，不计算任何遗传概率，也不回答「会不会传给下一代」。'
          ]
        }
      ],
      exit: '以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。',
      points: [
        '以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。',
        '同一问题常有几类手段并行或交替，本台不排先后，也不评价优劣。',
        '肾 AML 自发出血与婴儿痉挛的急症提示、mTOR 抑制剂的核对清单，见本台「双红线」页；那里只列事实与联系医生的提醒。'
      ],
      sources: [
        { org: 'NCBI GeneReviews', doc: 'Tuberous Sclerosis Complex（NBK1220）',
          version: 'GeneReviews 条目；更新日期待核', original: true, kind: 'fulltext',
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK1220/', page: '页码待核' },
        { org: 'PubMed（Northrup 等，Pediatr Neurol 2021;123:50-66）',
          doc: 'Updated International TSC Diagnostic Criteria and Surveillance and Management Recommendations',
          version: '2021', original: false,
          secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Updated+International+Tuberous+Sclerosis+Complex+Diagnostic+Criteria+and+Surveillance+and+Management+Recommendations',
          note: '未取得原件，据 PubMed 检索入口' }
      ]
    },

    /* ---------- ④ 发展趋势 ---------- */
    {
      id: 'trend',
      title: '发展趋势',
      intro:
        '这一段只登记「已经发生的事」：指南与监管文件的版本更替、批件、分类体系的更新。'
        + '每条都带日期或版本号；没拿到原件的写清是据二次来源。不写预测、不写推荐、不评价好坏。',
      points: [
        '2009-08：美国 FDA 批准氨己烯酸用于婴儿痉挛（据公开监管信息转述；批件原件本台未取得）。',
        '2010-10-29：美国 FDA 批准依维莫司用于 TSC 相关 SEGA（据 EXIST-1 登记页与监管公开信息转述；批件原件本台未取得）。',
        '2012-04-26：美国 FDA 批准依维莫司用于 TSC 相关肾 AML（据 EXIST-2 登记页与监管公开信息转述；批件原件本台未取得）。',
        '2013：第二届国际 TSC 共识会议诊断标准与监测建议在 Pediatr Neurol 刊出（据 2021 更新版参考文献标注，原文本台未取得）。',
        '2018-04：美国 FDA 批准依维莫司分散片用于 TSC 相关局灶性癫痫的辅助治疗（据监管公开信息转述；批件原件本台未取得）。',
        '2021：Pediatr Neurol 2021;123:50-66 刊出更新版国际 TSC 诊断标准与监测管理建议（据 PubMed 检索入口，原文本台未取得）。'
      ],
      sources: [
        { org: 'ClinicalTrials.gov', doc: 'NCT00789828（EXIST-1）',
          version: '登记记录', original: true, kind: 'registry',
          url: 'https://clinicaltrials.gov/study/NCT00789828', page: '登记页' },
        { org: 'ClinicalTrials.gov', doc: 'NCT00790400（EXIST-2）',
          version: '登记记录', original: true, kind: 'registry',
          url: 'https://clinicaltrials.gov/study/NCT00790400', page: '登记页' },
        { org: 'PubMed（Northrup 等，Pediatr Neurol 2021;123:50-66）',
          doc: 'Updated International TSC Diagnostic Criteria and Surveillance and Management Recommendations',
          version: '2021', original: false,
          secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/?term=Updated+International+Tuberous+Sclerosis+Complex+Diagnostic+Criteria+and+Surveillance+and+Management+Recommendations',
          note: '未取得原件，据 PubMed 检索入口' }
      ]
    }
  ]
};
