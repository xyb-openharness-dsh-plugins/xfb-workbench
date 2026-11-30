/* 结节性硬化症（TSC · 小结硬宝 TscPal · Issue #195）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是患者/家属视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * TSC 数据层红线（0 判读列）：
 *   A. 全库 17 张表不设任何判读类、风险分层推算类、严重度评分类或入选资格类列名；
 *   B. 红线 1（肾 AML 自发出血急症 + 婴儿痉挛神经急症）与红线 2（mTOR 抑制剂谷浓度 / CYP3A4 与西柚 / 活疫苗 / 孕期避孕）仅记录客观事实与原话照录，工作台绝不推算；
 *   C. 核心指标（seizures_month、everolimus_trough、aml_max_mm、sega_max_mm、egfr、tchol、upcr 及 stomatitis_grade 离散节点）仅存客观测量值与自带参考区间；
 *   D. 临床试验匹配仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与指标定义（2） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key        TEXT PRIMARY KEY,
  name               TEXT NOT NULL,
  age_years          INTEGER,
  meta               TEXT,            -- 侧栏第二行（如 TSC2 变异 · 氨己烯酸治疗期）
  headline           TEXT,            -- 看板顶部客观事实摘要
  gene_variant_text  TEXT,            -- 基因变异与遗传学背景原话（如 TSC2 c.5024C>T / TSC1 致病变异）
  anchor_date        TEXT,            -- 本轮随访或治疗锚点（YYYY-MM-DD，无则 NULL）
  anchor_label       TEXT,            -- 锚点说明
  action_plan        TEXT,            -- 医生随访计划【原话照录】，界面不生成；无则 NULL
  dash_keys          TEXT,            -- JSON 数组：看板快捷卡键序
  created_on         TEXT,
  is_demo            INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- 指标分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'abs',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 CTCAE 条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

/* ---------- 二、核心化验与测量观测（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD 或 YYYY-MM-DD HH:MM，未知则 NULL
  care_phase    TEXT,            -- 基线评估 / 治疗起始期 / 剂量调整期 / 稳定随访期
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 报告自带参考下限
  ref_high      REAL,            -- 报告自带参考上限
  method        TEXT,            -- MRI测量 / 超声 / 液相色谱串联质谱 / 免疫法 / 发作日记 / 患者自录
  org           TEXT,            -- 检验机构或「患者自录」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、TSC 专属临床实体（2） ---------- */

/* 1. 多器官随访事实（发作日记与 EEG / 影像监测 / 肾事件 / mTOR 安全核对 / TAND 台账 / 家族三态） */
CREATE TABLE IF NOT EXISTS tsc_followups (
  id                        INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key               TEXT NOT NULL REFERENCES subjects(profile_key),
  followup_date             TEXT NOT NULL,   -- 记录日期 YYYY-MM-DD
  event_kind                TEXT NOT NULL,   -- seizure_eeg / organ_imaging / renal_event / mtor_safety / tand_screen / family_screening
  organ_or_site             TEXT,            -- 器官/部位/亲属关系（如 脑 / 双肾 / 肺 / 心脏 / 母亲）
  imaging_modality          TEXT,            -- 头颅MRI / 腹部MRI / 胸部HRCT / 心超 / 视频EEG / ERG（无则 NULL）
  emergency_card_carried    INTEGER NOT NULL DEFAULT 0, -- 0=未登记 / 1=已登记携带 AML 出血急症卡（仅客观标记）
  vaccine_note              TEXT,            -- 疫苗接种登记原话（灭活/活疫苗类型、日期；无则 NULL）
  interaction_check_note    TEXT,            -- 药物/食物相互作用核对登记原话（CYP3A4 抑制剂/诱导剂/西柚；无则 NULL）
  contraception_note        TEXT,            -- 避孕与孕前核对登记原话（停药后 8 周内避孕；无则 NULL）
  family_assessed           TEXT,            -- 已评估 / 未评估 / 不清楚（受控三态，无则 NULL）
  verbatim_text             TEXT,            -- 患者原话 / 影像或 EEG 报告原文摘录 / 医嘱原话
  org                       TEXT,
  note                      TEXT,
  is_private                INTEGER NOT NULL DEFAULT 0,
  ver                       INTEGER NOT NULL DEFAULT 1,
  superseded_by             INTEGER,
  created_on                TEXT
);

/* 2. 4 条治疗与监测泳道：antiseizure / mtor_inhibitor / aml_sega_intervention / tand_development */
CREATE TABLE IF NOT EXISTS treatment_courses (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key      TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind      TEXT NOT NULL,     -- antiseizure / mtor_inhibitor / aml_sega_intervention / tand_development / other
  title            TEXT NOT NULL,     -- 简短标签（用于一图秀泳道）
  regimen_text     TEXT,              -- 完整方案原话（如 依维莫司 10 mg qd / 氨己烯酸 50→100 mg/kg/d）
  start_date       TEXT NOT NULL,
  end_date         TEXT,              -- NULL 表示进行中
  dose_count       INTEGER,           -- 处置次数或周期数
  cycle_label      TEXT,              -- 阶段关联（如 起始期 / 维持期 / 年度监测）
  safety_note      TEXT,              -- 视野监测 / 谷浓度 / 相互作用 / 活疫苗备注
  status_text      TEXT,              -- 进行中 / 已完成 / 暂停 / 未启用
  org              TEXT,
  note             TEXT,
  is_private       INTEGER NOT NULL DEFAULT 0,
  ver              INTEGER NOT NULL DEFAULT 1,
  superseded_by    INTEGER,
  created_on       TEXT
);

/* ---------- 四、私密感受、门诊复诊准备与临床试验（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / seizure_worry / pregnancy_worry / family
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 照护疲劳 / 发作恐惧 / 备孕焦虑 / 家族遗传沟通
  body          TEXT NOT NULL,
  author        TEXT,            -- 患者 / 家属自述
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / checklist / redline
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 红线1 AML出血与婴儿痉挛 / 红线2 mTOR核对）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（8） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- 基因检测报告 / 头颅MRI / 腹部MRI / 视频EEG / 血药谷浓度与血脂
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_tsc_followups_profile ON tsc_followups(profile_key, followup_date);
CREATE INDEX IF NOT EXISTS idx_treatments_profile ON treatment_courses(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
