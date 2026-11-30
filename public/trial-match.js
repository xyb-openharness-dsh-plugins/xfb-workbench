/* 罕见病 #39 · 结节性硬化症（TSC）临床试验粗筛纯函数（小结硬宝 TscPal · 仅展示层计算）
 * 红线约束：
 *   1. 判据只来自快照真实字段（title/conditions/studyType/overallStatus/hasChinaSite/healthyVolunteers）；未结构化项标 '?' 不进已对照分母；
 *   2. 可对照项不足 2 条不出百分数（pct = null，归入「需补充信息」）；
 *   3. 待确认（'?'）按 0 符合计，不进已对照分母；
 *   4. 受试人群红线：健康人群 / 预防性疫苗试验一律判「硬性条件不满足」（pct: 0, tier: '硬性条件不满足'）；
 *   5. 符合度 pct 只在展示层计算，不称"入选资格"或"疗效预测"；
 *   6. 登记状态一律标注「未核实，以官方登记页与主诊医生为准 · 快照 2026-11-30」。
 */
;(function (global) {
  'use strict'

  var RELEVANT = /\btsc\b|tuberous\s+sclerosis|tsc1|tsc2|subependymal\s+giant|\bsega\b|angiomyolipoma|lymphangioleiomyomatosis|\blam\b|结节性硬化|血管平滑肌脂肪瘤|室管膜下巨细胞/i

  function items(facts, prefs) {
    var out = []
    var title = String((facts && (facts.fullTitle || facts.title)) || '')
    var conds = Array.isArray(facts && facts.conditions) ? facts.conditions.join(' / ') : String((facts && facts.conditions) || '')
    var haystack = title + ' ' + conds
    var rawType = String((facts && (facts.rawStudyType || facts.studyType)) || '')
    var status = String((facts && (facts.overallStatus || facts.status)) || '')
    var hasChina = Boolean(facts && facts.hasChinaSite)
    var prefType = prefs && prefs.type ? String(prefs.type) : 'all'
    var prefRegion = prefs && prefs.region ? String(prefs.region) : 'all'
    var prefPhase = prefs && prefs.phase ? String(prefs.phase) : 'all'

    /* ① 疾病相关性（硬性条件） */
    var relOk = Boolean(facts && facts.isTscSpecific) || RELEVANT.test(haystack)
    out.push({
      state: relOk ? '✓' : '✕',
      label: '与本台疾病相关（结节性硬化症 TSC / TSC1 / TSC2 / SEGA / 肾 AML / LAM）',
      hard: true,
      got: '题目「' + (title.length > 48 ? title.slice(0, 48) + '…' : title) + '」',
      req: '登记题目或适应症字段包含 Tuberous Sclerosis / TSC / SEGA / Angiomyolipoma / LAM 相关词条'
    })

    /* ①b 受试人群红线：健康人群 / 预防性疫苗试验不是结节性硬化症患者研究 */
    var healthyPop = Boolean(facts && facts.healthyVolunteers) || Boolean(facts && facts.acceptsHealthyVolunteersOnly) ||
      /healthy\s+(volunteer|participant|female|male|adult|child|subject|women|men)s?|健康(人群|志愿者|受试者)/i.test(haystack + ' ' + title)
    var prophVaccine = /vaccin|疫苗/i.test(haystack + ' ' + title) &&
      /immunogenicity|prophylactic|preventive|phase\s*1\s*healthy|免疫原性|预防性/i.test(haystack + ' ' + title) &&
      !/\btsc\b|tuberous\s+sclerosis/i.test(title)
    if (healthyPop || prophVaccine) {
      out.push({
        state: '✕',
        label: '受试人群为结节性硬化症患者（非健康志愿者 / 预防性疫苗试验）',
        hard: true,
        got: '题目/入排字段提示：接受健康志愿者或属于预防性疫苗研究',
        req: '本台只对照结节性硬化症（TSC）的癫痫、SEGA、肾 AML、LAM 治疗或随访研究；健康志愿者或预防性疫苗试验硬性排除'
      })
    }

    /* ② 研究类型偏好 */
    if (prefType !== 'all') {
      var wantInterv = prefType === 'interventional'
      var isInterv = /INTERVENTIONAL|干预|介入/i.test(rawType)
      var isObs = /OBSERVATIONAL|观察/i.test(rawType)
      var typeKnown = isInterv || isObs
      out.push({
        state: !typeKnown ? '?' : ((wantInterv && isInterv) || (!wantInterv && isObs) ? '✓' : '✕'),
        label: '研究类型与偏好一致',
        hard: false,
        got: rawType ? '快照字段 studyType：「' + rawType + '」' : '快照未填 studyType（待核原登记页）',
        req: '建档偏好：' + (wantInterv ? '干预性研究（INTERVENTIONAL）' : '观察性研究（OBSERVATIONAL）')
      })
    } else if (rawType) {
      out.push({
        state: /INTERVENTIONAL|OBSERVATIONAL|干预|观察/i.test(rawType) ? '✓' : '?',
        label: '已登记明确研究类型',
        hard: false,
        got: '快照字段 studyType：「' + rawType + '」',
        req: '登记库具备明确研究类型字段'
      })
    }

    /* ③ 地区/中国中心偏好 */
    if (prefRegion === 'china') {
      out.push({
        state: hasChina ? '✓' : '✕',
        label: '登记信息含中国/港澳台研究中心',
        hard: false,
        got: hasChina ? '快照地区字段含中国/港澳台中心（待核实地开组状态）' : '快照地区字段未见中国中心',
        req: '建档偏好：优先查看含中国/港澳台中心的登记研究'
      })
    }

    /* ④ 临床阶段偏好（mTOR 抑制剂与癫痫干预 vs 自然病程与登记队列） */
    if (prefPhase === 'targeted') {
      var mTarg = /everolimus|sirolimus|mtor|rapamycin|vigabatrin|cannabidiol|ganaxolone|epilepsy|seizure|依维莫司|西罗莫司|氨己烯酸|癫痫/i.test(haystack)
      out.push({
        state: mTarg ? '✓' : '?',
        label: '登记词条涉及 mTOR 抑制剂、抗癫痫干预或外用西罗莫司等治疗干预',
        hard: false,
        got: mTarg ? '标题/适应症含 mTOR 抑制剂、抗癫痫药物或外用制剂词条' : '快照摘要未结构化标注干预类别，标为待确认',
        req: '档案关注 mTOR 抑制剂或抗癫痫治疗研究，以方案原文为准'
      })
    } else if (prefPhase === 'surveillance') {
      var mSurv = /registry|natural\s+history|surveillance|tosca|mri|pediatric|随访|队列|监测/i.test(haystack)
      out.push({
        state: mSurv ? '✓' : '?',
        label: '登记词条涉及自然病程队列、多器官监测或登记注册研究',
        hard: false,
        got: mSurv ? '标题/适应症含登记队列或多器官监测词条' : '快照摘要未结构化标注随访队列阶段，标为待确认',
        req: '档案关注长期多器官随访与登记队列，以方案原文为准'
      })
    }

    /* ⑤ 招募状态 */
    if (status) {
      var activeSt = /RECRUITING|ENROLLING|NOT_YET_RECRUITING|招募中/i.test(status)
      var closedSt = /COMPLETED|TERMINATED|WITHDRAWN|SUSPENDED|已完成|已终止/i.test(status)
      out.push({
        state: activeSt ? '✓' : (closedSt ? '✕' : '?'),
        label: '登记状态为正在招募或即将招募',
        hard: false,
        got: '快照字段 overallStatus：「' + status + '」（登记状态，未实地核实）',
        req: '优先对照 RECRUITING / NOT_YET_RECRUITING 状态研究'
      })
    } else {
      out.push({
        state: '?',
        label: '登记状态为正在招募或即将招募',
        hard: false,
        got: '快照未附招募状态字段',
        req: '需赴官方登记页确认当前招募状态'
      })
    }

    return out
  }

  function matchTrial(facts, prefs) {
    var ev = items(facts, prefs)
    var hardFail = ev.some(function (x) { return x.hard && x.state === '✕' })
    var checked = ev.filter(function (x) { return x.state !== '?' })
    var matched = checked.filter(function (x) { return x.state === '✓' })
    var unknown = ev.filter(function (x) { return x.state === '?' })
    var pct = null
    var tier = '需补充信息'

    if (hardFail) {
      pct = 0
      tier = '硬性条件不满足'
    } else if (checked.length < 2) {
      pct = null
      tier = '需补充信息'
    } else {
      pct = Math.round((matched.length / checked.length) * 100)
      if (pct >= 80 && !ev.some(function (x) { return x.state === '✕' })) tier = '字段都对得上'
      else if (pct >= 50) tier = '部分对得上'
      else tier = '需补充信息'
    }

    return {
      pct: pct,
      tier: tier,
      matchedCount: matched.length,
      checkedCount: checked.length,
      unknownCount: unknown.length,
      evidence: ev,
      statusNote: '登记状态，未核实；不是入组资格，以官方登记页与主诊医生为准 · 快照 2026-11-30'
    }
  }

  var api = { matchTrial: matchTrial }
  global.TrialMatch = api
  if (typeof module !== 'undefined' && module.exports) module.exports = api
})(typeof window !== 'undefined' ? window : globalThis)
