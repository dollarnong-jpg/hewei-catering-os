/* 总部运营后台 · 零依赖单页应用 */
(function () {
  const D = window.DATA

  /* ---------------- 基础工具 ---------------- */
  const $ = (s, r) => (r || document).querySelector(s)
  const fmt = n => Number(n).toLocaleString('zh-CN')
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

  const NAV = [
    { group: '概览', items: [{ id: 'dashboard', label: '经营驾驶舱', icon: '◈', perm: 'dash' }] },
    { group: '门店运营', items: [
      { id: 'stores', label: '门店管理', icon: '▤', perm: 'store' },
      { id: 'revenue', label: '营收日报', icon: '▥', perm: 'revenue' },
      { id: 'inspections', label: '运营检查', icon: '✓', perm: 'ops' },
      { id: 'cleaning', label: '周清洁', icon: '⌗', perm: 'ops' },
      { id: 'schedules', label: '排班', icon: '◷', perm: 'ops' },
      { id: 'attendance', label: '考勤', icon: '◫', perm: 'ops' }
    ] },
    { group: '供应链', items: [
      { id: 'products', label: '菜品档案', icon: '☰', perm: 'product' },
      { id: 'boms', label: 'BOM 成本卡', icon: '≡', perm: 'bom' },
      { id: 'plans', label: '采购计划', icon: '▦', perm: 'purchase' },
      { id: 'dispatch', label: '分派看板', icon: '⇉', badge: 2, perm: 'purchase' },
      { id: 'purchase', label: '采购订单', icon: '⇄', perm: 'purchase' },
      { id: 'suppliers', label: '供应商', icon: '⌂', perm: 'supplier' },
      { id: 'recons', label: '采购对账', icon: '⁂', perm: 'recon' },
      { id: 'inventory', label: '收发存', icon: '▣', perm: 'inventory' },
      { id: 'stocktakes', label: '盘点', icon: '▧', perm: 'stocktake' },
      { id: 'transfers', label: '调拨', icon: '⇋', perm: 'transfer' }
    ] },
    { group: '财务', items: [
      { id: 'expenses', label: '费用报销', icon: '¥', perm: 'expense' },
      { id: 'finance', label: '门店核算', icon: '◈', perm: 'finance' },
      { id: 'vouchers', label: '凭证月结', icon: '▤', perm: 'voucher' }
    ] },
    { group: '人事', items: [
      { id: 'staff', label: '员工档案', icon: '☺', perm: 'staff' },
      { id: 'contracts', label: '合同与健康证', icon: '✎', perm: 'contract' },
      { id: 'payroll', label: '薪资', icon: '￥', perm: 'payroll' }
    ] },
    { group: '培训', items: [
      { id: 'docs', label: '资料库', icon: '▤', perm: 'doc' },
      { id: 'quizzes', label: '题库', icon: '☰', perm: 'quiz' },
      { id: 'exams', label: '考试记录', icon: '✓', perm: 'exam' }
    ] },
    { group: '会员', items: [
      { id: 'members', label: '会员', icon: '☺', perm: 'member' },
      { id: 'campaigns', label: '营销活动', icon: '✦', perm: 'campaign' }
    ] },
    { group: '数据', items: [
      { id: 'margin', label: '菜品毛利', icon: '◔', perm: 'margin' },
      { id: 'daily', label: '门店日报', icon: '◷', perm: 'daily' },
      { id: 'reports', label: '报表中心', icon: '▦', perm: 'report' }
    ] },
    { group: '系统', items: [
      { id: 'settings', label: '业务参数', icon: '⚙', perm: 'setting' },
      { id: 'roles', label: '角色权限', icon: '⚿', perm: 'role' },
      { id: 'approvals', label: '审批流', icon: '⇥', perm: 'approval' },
      { id: 'logs', label: '操作日志', icon: '☰', perm: 'log' }
    ] }
  ]

  const TITLES = {
    dashboard: '经营驾驶舱', stores: '门店管理', revenue: '营收日报',
    inspections: '运营检查', cleaning: '周清洁', schedules: '排班', attendance: '考勤',
    products: '菜品档案', boms: 'BOM 成本卡', plans: '采购计划', dispatch: '分派看板',
    purchase: '采购订单', suppliers: '供应商', recons: '采购对账',
    inventory: '收发存', stocktakes: '盘点', transfers: '调拨',
    expenses: '费用报销', finance: '门店核算', vouchers: '凭证月结',
    staff: '员工档案', contracts: '合同与健康证', payroll: '薪资',
    docs: '资料库', quizzes: '题库', exams: '考试记录',
    members: '会员', campaigns: '营销活动',
    margin: '菜品毛利', daily: '门店日报', reports: '报表中心',
    settings: '业务参数', roles: '角色权限', approvals: '审批流', logs: '操作日志'
  }

  const SUBTITLES = {
    dashboard: '华南大区 · 12 家门店 · 数据更新至 20:40',
    stores: '门店档案、营业状态与本月经营',
    revenue: '门店填报的营收日报与总部复核',
    inspections: 'QSC 巡检、食安专项与整改闭环',
    cleaning: '周清洁计划完成情况',
    schedules: '门店排班与人效',
    attendance: '出勤、迟到与异常',
    products: '菜品档案、售价与成本率',
    boms: '成本卡版本、净料率与生效期',
    plans: '门店提交的采购计划与审核',
    dispatch: '未分派明细 · 按供应商分派',
    purchase: '订货、分派、订单与供应商协同',
    suppliers: '供应商档案、账期与绩效',
    recons: '供应商对账单与差异处理',
    inventory: '收发存、批次与安全库存',
    stocktakes: '盘点单、差异与复盘',
    transfers: '调拨单与在途',
    expenses: '11 类费用与审批流',
    finance: '月度核算表与附加值',
    vouchers: '凭证生成与月结',
    staff: '在职、试用与离职',
    contracts: '合同与健康证到期提醒',
    payroll: '月度工资与社保',
    docs: '安全 / 制度 / 产品 / 管理资料',
    quizzes: '按岗位分类的题库',
    exams: '考试成绩与通过率',
    members: '储值、等级与最近消费',
    campaigns: '券、满减、团购与 ROI',
    margin: '菜品毛利与贡献分析',
    daily: '按日汇总的门店经营数据',
    reports: '全部报表入口',
    settings: '业务参数与变更留痕',
    roles: '功能、数据与字段权限',
    approvals: '审批流程与条件配置',
    logs: '操作审计'
  }

  const ACCOUNTS = [
    { role: 'HQ_ADMIN', label: '集团管理员', phone: '13800000001' },
    { role: 'REGION_MANAGER', label: '区域经理', phone: '13800000008' },
    { role: 'PURCHASER', label: '采购员', phone: '13800000005' },
    { role: 'MERCHANDISER', label: '商品部', phone: '13800000006' },
    { role: 'FINANCE', label: '财务', phone: '13800000007' }
  ]

  const AUTH = { role: 'HQ_ADMIN', label: '集团管理员', name: '', perms: ['*'] }

  // 与后端 security.py 的 ROLE_PERMS 保持一致；离线演示时用它控制菜单
  const ROLE_PERMS = {
    HQ_ADMIN: ['*'],
    REGION_MANAGER: ['dash', 'store', 'revenue', 'ops', 'purchase', 'supplier',
                     'recon', 'inventory', 'stocktake', 'transfer', 'expense',
                     'margin', 'daily', 'report', 'approval', 'log'],
    PURCHASER: ['dash', 'purchase', 'supplier', 'recon', 'inventory',
                'stocktake', 'transfer', 'product', 'report'],
    MERCHANDISER: ['dash', 'product', 'bom', 'margin', 'report'],
    FINANCE: ['dash', 'expense', 'finance', 'voucher', 'recon', 'payroll',
              'margin', 'daily', 'report']
  }

  function applyRole(acc) {
    if (!acc) return
    AUTH.role = acc.role
    AUTH.label = acc.label
    AUTH.perms = ROLE_PERMS[acc.role] || ['*']
  }

  const PAGE_PERMS = {}
  NAV.forEach(g => g.items.forEach(it => { PAGE_PERMS[it.id] = it.perm }))

  function can(perm) {
    if (!perm) return true
    if (!AUTH.perms) return true
    return AUTH.perms.indexOf('*') >= 0 || AUTH.perms.indexOf(perm) >= 0
  }

  function allowedPages() {
    return Object.keys(PAGES).filter(p => can(PAGE_PERMS[p]))
  }

  const state = {
    page: 'dashboard',
    storeRegion: '全部', storeType: '全部', storeKeyword: '',
    dishCat: '全部', dishKeyword: '', onlyNoBom: false,
    orderStatus: '全部', invStore: '天河店',
    finStore: '天河店', finMonth: '2026-11'
  }

  /* ---------------- 小部件 ---------------- */
  const STATUS_CLASS = {
    '待审核': 'warn', '已审核': 'ok', '已驳回': 'danger',
    '待确认': 'warn', '有差异': 'danger', '已确认': 'ok',
    '合作中': 'ok', '暂停': '',
    '待审批': 'warn', '已通过': 'ok', '生效': 'ok',
    '在途': 'blue', '已签收': 'ok', '已完成': 'ok', '差异待复盘': 'danger',
    '启用': 'ok', '未分派': 'warn', '分派中': 'blue',
    '待复核': 'warn', '整改中': 'danger', '待复查': 'warn',
    '已提交': 'ok', '待提交': 'warn',
    '已结账': 'ok', '待结账': 'warn',
    '在职': 'ok', '试用期': 'warn', '离职': '',
    '正常': 'ok', '30 天内到期': 'warn', '7 天内到期': 'danger', '已过期': 'danger',
    '已发放': 'ok', '待发放': 'warn',
    '通过': 'ok', '未通过': 'danger'
  }

  function tag(s) {
    return '<span class="tag ' + (STATUS_CLASS[s] || '') + '">' + s + '</span>'
  }

  function table(cols, rows, numCols) {
    const isNum = i => (numCols || []).indexOf(i) >= 0
    const head = cols.map((c, i) => '<th class="' + (isNum(i) ? 'num' : '') + '">' + c + '</th>').join('')
    const body = rows.map(r =>
      '<tr>' + r.map((v, i) => '<td class="' + (isNum(i) ? 'num' : '') + '">' + v + '</td>').join('') + '</tr>'
    ).join('')
    return '<div class="table-wrap"><table><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>'
  }

  function card(title, sub, actions, body) {
    return '<div class="card"><div class="card-h"><h3>' + title + '</h3>' +
      (sub ? '<span class="sub">' + sub + '</span>' : '') +
      '<div class="right">' + (actions || '') + '</div></div>' + body + '</div>'
  }

  function filterBar(html) {
    return '<div style="padding:14px 18px"><div class="filters">' + html + '</div></div>'
  }

  function kpiRow(items) {
    return '<div class="grid" style="grid-template-columns:repeat(' + items.length + ',1fr);margin-bottom:16px">' +
      items.map(k => '<div class="kpi"><div class="label">' + k.label + '</div>' +
        '<div class="value">' + k.value + (k.unit ? '<small>' + k.unit + '</small>' : '') + '</div>' +
        (k.delta ? '<div class="delta ' + (k.tone || '') + '">' + k.delta + '</div>' : '') + '</div>').join('') +
      '</div>'
  }

  function tablePage(title, sub, actions, filters, cols, rows, numCols) {
    return card(title, sub, actions, (filters ? filterBar(filters) : '') + table(cols, rows, numCols))
  }

  function btn(text, msg, primary) {
    return '<button class="btn sm ' + (primary ? 'primary' : '') + '" data-act="toast" data-msg="' + msg + '">' + text + '</button>'
  }

  /* ---------------- 图表 ---------------- */
  function lineChart(values, labels) {
    const w = 760, h = 240, pl = 52, pr = 16, pt = 18, pb = 30
    const max = Math.max.apply(null, values)
    const min = Math.min.apply(null, values)
    const lo = min - (max - min) * 0.35
    const hi = max + (max - min) * 0.12
    const X = i => pl + (w - pl - pr) * i / (values.length - 1)
    const Y = v => pt + (h - pt - pb) * (1 - (v - lo) / (hi - lo))
    const pts = values.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1))
    const area = 'M ' + X(0).toFixed(1) + ',' + (h - pb) + ' L ' + pts.join(' L ') +
      ' L ' + X(values.length - 1).toFixed(1) + ',' + (h - pb) + ' Z'

    let grid = ''
    for (let i = 0; i <= 3; i++) {
      const y = pt + (h - pt - pb) * i / 3
      const val = Math.round(hi - (hi - lo) * i / 3)
      grid += '<line class="grid-line" x1="' + pl + '" y1="' + y + '" x2="' + (w - pr) + '" y2="' + y + '"/>'
      grid += '<text x="' + (pl - 8) + '" y="' + (y + 3) + '" text-anchor="end">' + (val / 1000).toFixed(0) + 'k</text>'
    }

    let xlab = ''
    labels.forEach((l, i) => {
      if (i % 5 === 0 || i === labels.length - 1) {
        xlab += '<text x="' + X(i) + '" y="' + (h - 8) + '" text-anchor="middle">' + l + '</text>'
      }
    })

    return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '">' +
      '<defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#b4442b" stop-opacity="0.22"/>' +
      '<stop offset="100%" stop-color="#b4442b" stop-opacity="0.02"/>' +
      '</linearGradient></defs>' + grid +
      '<path d="' + area + '" fill="url(#ga)"/>' +
      '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#b4442b" stroke-width="2" stroke-linejoin="round"/>' +
      xlab + '</svg>'
  }

  function donut(items) {
    const size = 168, r = size / 2 - 16, cx = size / 2, cy = size / 2
    const C = 2 * Math.PI * r
    const total = items.reduce((s, i) => s + i.value, 0)
    let acc = 0
    const segs = items.map(it => {
      const len = C * it.value / total
      const seg = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + it.color +
        '" stroke-width="18" stroke-dasharray="' + len + ' ' + (C - len) +
        '" stroke-dashoffset="' + (-acc) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>'
      acc += len
      return seg
    }).join('')
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' + segs + '</svg>'
  }

  /* ================= 概览 ================= */
  function pageDashboard() {
    const kpi = D.kpi.map(k =>
      '<div class="kpi"><div class="label">' + k.label + '</div>' +
      '<div class="value">' + k.value + '<small>' + k.unit + '</small></div>' +
      '<div class="delta ' + k.tone + '">' + k.delta + '</div></div>'
    ).join('')

    const cost = [
      { label: '食材', value: 30.8, color: '#b4442b' },
      { label: '人工', value: 18.2, color: '#d4714f' },
      { label: '房租', value: 5.8, color: '#e0a08c' },
      { label: '能源与营运', value: 8.9, color: '#c9ced8' },
      { label: '包装', value: 2.2, color: '#e6e9ee' }
    ]
    const legend = cost.map(c =>
      '<div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:12px">' +
      '<span><i style="display:inline-block;width:8px;height:8px;border-radius:2px;background:' + c.color +
      ';margin-right:7px"></i>' + c.label + '</span><span style="color:#4a5160">' + c.value.toFixed(1) + '%</span></div>'
    ).join('')

    const maxRev = Math.max.apply(null, D.ranking.map(r => parseFloat(r.revenue)))
    const bars = D.ranking.slice(0, 8).map((r, i) =>
      '<div class="bar-row"><span class="lbl">' + (i + 1) + '. ' + r.name + '</span>' +
      '<span class="track"><span class="fill" style="width:' + (parseFloat(r.revenue) / maxRev * 100).toFixed(1) + '%"></span></span>' +
      '<span class="val">' + r.revenue + '万</span></div>'
    ).join('')

    const alerts = D.alerts.map(a =>
      '<div class="alert-item ' + a.level + '"><span class="bar"></span>' +
      '<div class="txt"><div class="t">' + a.title + '</div><div class="s">' + a.store + ' · ' + a.time + '</div></div>' +
      '<div class="v">' + a.value + '</div></div>'
    ).join('')

    return '<div class="grid grid-5" style="margin-bottom:16px">' + kpi + '</div>' +
      '<div class="grid grid-3-1">' +
        '<div class="card"><div class="card-h"><h3>营业额趋势</h3><span class="sub">近 30 天 · 单位：元</span></div>' +
          '<div class="card-b" style="padding:10px 8px 4px">' + lineChart(D.trend.revenue, D.trend.labels) + '</div></div>' +
        '<div class="card"><div class="card-h"><h3>成本结构</h3><span class="sub">占营业额</span></div>' +
          '<div class="card-b" style="display:flex;gap:18px;align-items:center">' +
          '<div>' + donut(cost) + '</div><div style="flex:1">' + legend + '</div></div></div>' +
      '</div>' +
      '<div class="grid grid-2">' +
        '<div class="card"><div class="card-h"><h3>门店营业额排名</h3><span class="sub">本月</span>' +
          '<div class="right"><button class="btn sm" data-act="go" data-page="stores">全部门店</button></div></div>' +
          '<div class="card-b"><div class="bars">' + bars + '</div></div></div>' +
        '<div class="card"><div class="card-h"><h3>异常预警</h3><span class="sub">5 条</span>' +
          '<div class="right"><button class="btn sm" data-act="toast" data-msg="已全部标记已读">全部标记已读</button></div></div>' +
          '<div class="card-b tight">' + alerts + '</div></div>' +
      '</div>'
  }

  /* ================= 门店运营 ================= */
  function pageStores() {
    let list = D.stores.slice()
    if (state.storeRegion !== '全部') list = list.filter(s => s.region === state.storeRegion)
    if (state.storeType !== '全部') list = list.filter(s => s.type === state.storeType)
    if (state.storeKeyword) {
      const k = state.storeKeyword.toLowerCase()
      list = list.filter(s => (s.name + s.code + s.manager).toLowerCase().indexOf(k) >= 0)
    }
    const rows = list.map(s => [
      '<span class="name">' + s.name + '</span><br><span style="color:#8b93a1;font-size:11px">' + s.code + '</span>',
      s.region,
      '<span class="tag ' + (s.type === '直营' ? 'blue' : '') + '">' + s.type + '</span>',
      s.manager, s.seats, '<span class="strong">' + s.revenue + '</span>', s.rate,
      '<span class="dot ' + (s.status === '营业中' ? 'ok' : 'warn') + '"></span>' + s.status,
      s.todo ? '<span class="tag warn">' + s.todo + '</span>' : '—'
    ])
    const totalRev = list.reduce((s, x) => s + parseInt(x.revenue.replace(/,/g, ''), 10), 0)
    const filters =
      '<select class="select" id="storeRegion" data-act="filter-region">' +
      ['全部', '广州', '佛山'].map(r => '<option ' + (state.storeRegion === r ? 'selected' : '') + '>' + r + '</option>').join('') + '</select>' +
      '<select class="select" id="storeType" data-act="filter-type">' +
      ['全部', '直营', '加盟'].map(r => '<option ' + (state.storeType === r ? 'selected' : '') + '>' + r + '</option>').join('') + '</select>' +
      '<input class="input grow" id="storeKeyword" placeholder="搜索门店名称 / 编码 / 店长" value="' + esc(state.storeKeyword) + '" data-act="filter-keyword">' +
      '<span style="color:#8b93a1;font-size:12px;margin-left:auto">共 ' + list.length + ' 条</span>'
    return card('门店列表', list.length + ' 家 · 本月合计 ' + fmt(totalRev) + ' 元',
      '<button class="btn" data-act="toast" data-msg="新增门店：填写编码、区域、结算主体后开通">新增门店</button>' +
      '<button class="btn" data-act="toast" data-msg="已导出 Excel">导出</button>',
      filterBar(filters) + table(['门店', '区域', '类型', '店长', '座位', '本月营业额', '成本率', '状态', '待办'], rows, [4, 5, 6, 8]))
  }

  function pageRevenue() {
    const rows = D.revenueDays.map(r => [
      r.date, r.store, '<span class="strong">' + r.revenue + '</span>', r.guests, r.net,
      r.diff === '0.00' ? '<span style="color:#8b93a1">0.00</span>' : '<span style="color:#bb2d22">' + r.diff + '</span>',
      tag(r.status),
      r.status === '待复核' ? btn('复核', '已复核 ' + r.store + ' ' + r.date, true) : btn('查看', '查看日报明细')
    ])
    const sum = D.revenueDays.reduce((s, r) => s + parseInt(r.revenue.replace(/,/g, ''), 10), 0)
    return kpiRow([
      { label: '今日营业额', value: '18,780', unit: '元', delta: '+5.2%', tone: 'up' },
      { label: '今日来客数', value: 241, unit: '人' },
      { label: '待复核日报', value: 2, unit: '条', delta: '需处理', tone: 'warn' },
      { label: '支付差异', value: 2, unit: '条', delta: '合计 -140 元', tone: 'down' }
    ]) + tablePage('营收日报', '门店填报 · 总部复核',
      '<button class="btn" data-act="toast" data-msg="已导出营收日报">导出</button>',
      '共 ' + D.revenueDays.length + ' 条 · 合计 ' + fmt(sum) + ' 元',
      ['日期', '门店', '营业额', '来客数', '实收', '支付差异', '状态', '操作'], rows, [2, 3, 4, 5])
  }

  function pageInspections() {
    const rows = D.inspections.map(i => [
      i.store, i.type,
      '<span class="strong" style="color:' + (i.score < 80 ? '#bb2d22' : '#15181e') + '">' + i.score + '</span>',
      i.issues, tag(i.status), i.date,
      i.status === '整改中' ? btn('派整改', '已向 ' + i.store + ' 派发整改单', true) : btn('查看', '查看巡检记录')
    ])
    const avg = Math.round(D.inspections.reduce((s, i) => s + i.score, 0) / D.inspections.length)
    return kpiRow([
      { label: '本月巡检', value: D.inspections.length, unit: '次' },
      { label: '平均得分', value: avg, unit: '分' },
      { label: '整改中', value: 2, unit: '家', delta: '番禺、从化', tone: 'down' },
      { label: '待复查', value: 1, unit: '家' }
    ]) + tablePage('运营检查', 'QSC 巡检与食安专项',
      '<button class="btn primary" data-act="toast" data-msg="已下发本月巡检任务">下发巡检任务</button>',
      null, ['门店', '检查类型', '得分', '问题数', '状态', '日期', '操作'], rows, [2, 3])
  }

  function pageCleaning() {
    const rows = D.cleaning.map(c => [
      c.store, c.total, c.done, c.overdue,
      '<span class="strong" style="color:' + (parseFloat(c.rate) < 80 ? '#bb2d22' : '#1f8a4c') + '">' + c.rate + '</span>',
      '<span style="display:inline-block;width:90px;height:6px;background:#f1f3f6;border-radius:3px;vertical-align:2px">' +
      '<span style="display:block;height:100%;border-radius:3px;background:' + (parseFloat(c.rate) < 80 ? '#bb2d22' : '#b4442b') +
      ';width:' + c.rate + '"></span></span>'
    ])
    return tablePage('周清洁计划', '本周 · 按门店统计完成率',
      '<button class="btn" data-act="toast" data-msg="已导出清洁完成率">导出</button>',
      null, ['门店', '任务数', '已完成', '超时', '完成率', ''], rows, [1, 2, 3])
  }

  function pageSchedules() {
    const rows = D.schedules.map(s => [
      s.store, s.people + ' 人', s.hours + ' 小时', '<span class="strong">' + s.eff + '</span> 元/人/天',
      tag(s.status),
      s.status === '待提交' ? btn('催交', '已提醒 ' + s.store + ' 提交排班', true) : btn('查看', '查看排班表')
    ])
    return tablePage('排班', '按门店汇总 · 人效为元/人/天',
      '<button class="btn" data-act="toast" data-msg="已按历史营业额生成建议班表">自动排班</button>',
      null, ['门店', '人数', '总工时', '人效', '状态', '操作'], rows, [1, 2, 3])
  }

  function pageAttendance() {
    const rows = D.attendanceRows.map(a => [
      a.store, a.should, a.actual,
      '<span style="color:' + (a.late ? '#bb2d22' : '#15181e') + '">' + a.late + '</span>',
      a.leave,
      a.abnormal ? '<span class="tag danger">' + a.abnormal + '</span>' : '—'
    ])
    return tablePage('考勤', '本月出勤汇总',
      '<button class="btn" data-act="toast" data-msg="已导出考勤表">导出</button>',
      null, ['门店', '应出勤', '实际出勤', '迟到', '请假', '异常'], rows, [1, 2, 3, 4, 5])
  }

  /* ================= 供应链 ================= */
  function pageProducts() {
    let list = D.dishes.slice()
    if (state.dishCat !== '全部') list = list.filter(d => d.cat === state.dishCat)
    if (state.dishKeyword) {
      const k = state.dishKeyword.toLowerCase()
      list = list.filter(d => (d.name + d.code).toLowerCase().indexOf(k) >= 0)
    }
    if (state.onlyNoBom) list = list.filter(d => !d.hasBom)
    const rows = list.map(d => [
      '<span class="name">' + d.name + '</span><br><span style="color:#8b93a1;font-size:11px">' + d.code + '</span>',
      d.cat, d.price, d.cost,
      d.rate === '—' ? '<span class="tag danger">缺 BOM</span>' : d.rate,
      fmt(d.sales), tag(d.status)
    ])
    const cats = ['全部'].concat(Array.from(new Set(D.dishes.map(d => d.cat))))
    const filters =
      '<select class="select" id="dishCat" data-act="filter-cat">' +
      cats.map(c => '<option ' + (state.dishCat === c ? 'selected' : '') + '>' + c + '</option>').join('') + '</select>' +
      '<input class="input grow" id="dishKeyword" placeholder="搜索菜品名称 / 编码" value="' + esc(state.dishKeyword) + '" data-act="filter-dish">' +
      '<label style="display:flex;align-items:center;gap:6px;color:#4a5160;font-size:12px">' +
      '<input type="checkbox" id="onlyNoBom" data-act="filter-nobom" ' + (state.onlyNoBom ? 'checked' : '') + '> 只看缺 BOM</label>'
    return card('菜品档案', D.dishes.length + ' 个菜品 · 1 个缺成本卡',
      '<button class="btn" data-act="toast" data-msg="使用《BOM导入模板》批量导入">批量导入 BOM</button>' +
      '<button class="btn primary" data-act="toast" data-msg="新建菜品：先建档，再维护成本卡">新建菜品</button>',
      filterBar(filters) + table(['菜品', '分类', '售价', '成本', '成本率', '月销量', '状态'], rows, [2, 3, 4, 5]))
  }

  function pageBoms() {
    const rows = D.boms.map(b => [
      '<span class="name">' + b.dish + '</span><br><span style="color:#8b93a1;font-size:11px">' + b.code + '</span>',
      '<span class="tag ' + (b.scope === '门店版' ? 'warn' : (b.scope === '半成品' ? 'blue' : '')) + '">' + b.scope + '</span>',
      b.version, b.cost, b.rate, b.effective, tag(b.status),
      b.code === 'B001' ? '<button class="btn sm primary" data-act="dish" data-code="D001">查看成本卡</button>'
        : '<button class="btn sm" data-act="toast" data-msg="成本卡 ' + b.code + '：' + b.dish + '">查看</button>'
    ])
    return card('BOM 成本卡', '5 张成本卡 · 1 张待审批',
      '<button class="btn" data-act="toast" data-msg="诊断结果：3 个菜品缺 BOM，1 个用量异常">成本卡诊断</button>' +
      '<button class="btn primary" data-act="toast" data-msg="新建成本卡：选择菜品后录入配方">新建成本卡</button>',
      table(['菜品', '范围', '版本', '成本', '成本率', '生效日', '状态', '操作'], rows, [3, 4]))
  }

  function pagePlans() {
    const rows = D.plans.map(p => [
      '<span class="name">' + p.no + '</span>', p.store, p.items,
      '<span class="strong">' + p.amount + '</span>', tag(p.status), p.time,
      p.status === '待审核' ? '<button class="btn sm primary" data-act="toast" data-msg="计划单 ' + p.no + ' 已审核通过">审核</button>'
        : '<span style="color:#8b93a1">—</span>'
    ])
    return tablePage('采购计划', '门店提交 · 审核后进入分派',
      '<button class="btn" data-act="toast" data-msg="已导出采购计划">导出</button>',
      null, ['计划单号', '门店', '品项', '金额', '状态', '提交时间', '操作'], rows, [2, 3])
  }

  function pageDispatch() {
    const rows = D.dispatchBoard.map(d => [
      d.store, d.material, d.qty, d.expect, d.supplier, tag(d.status),
      d.status === '未分派'
        ? '<button class="btn sm primary" data-act="dispatch" data-no="' + d.store + ' · ' + d.material + '">分派</button>'
        : '<button class="btn sm" data-act="toast" data-msg="查看分派明细">查看</button>'
    ])
    return kpiRow([
      { label: '待分派', value: 3, unit: '条', delta: '今日截止', tone: 'warn' },
      { label: '分派中', value: 1, unit: '条' },
      { label: '今日已分派', value: 12, unit: '条' },
      { label: '待确认到货', value: 4, unit: '单' }
    ]) + card('分派看板', '按门店与品项分派给供应商',
      '<button class="btn primary" data-act="toast" data-msg="已按默认供应商一键分派 3 条">一键分派</button>',
      table(['门店', '物料', '数量', '期望到货', '当前供应商', '状态', '操作'], rows, [2]))
  }

  function pagePurchase() {
    const tabs = ['全部', '待审核', '复核中', '待收货', '已完成']
    let list = D.orders.slice()
    if (state.orderStatus !== '全部') list = list.filter(o => o.status === state.orderStatus)
    const tabHtml = tabs.map(t => {
      const count = t === '全部' ? D.orders.length : D.orders.filter(o => o.status === t).length
      return '<button class="btn ' + (state.orderStatus === t ? 'primary' : '') + '" data-act="order-tab" data-status="' + t + '">' +
        t + ' ' + count + '</button>'
    }).join(' ')
    const rows = list.map(o => [
      '<span class="strong">' + o.no + '</span>', o.store, o.supplier, o.items,
      '<span class="strong">' + o.amount + '</span>', tag(o.status),
      o.erp ? '<span class="tag ok">已推 ERP</span>' : '<span style="color:#8b93a1">—</span>',
      '<span style="color:#8b93a1">' + o.time + '</span>',
      o.status === '待审核'
        ? '<button class="btn sm primary" data-act="dispatch" data-no="' + o.no + '">分派</button>'
        : '<button class="btn sm" data-act="toast" data-msg="查看订单 ' + o.no + '">查看</button>'
    ])
    return card('采购订单', '全部门店',
      '<button class="btn" data-act="toast" data-msg="已生成分派汇总表">分派汇总</button>',
      filterBar(tabHtml) + table(['单号', '门店', '供应商', '品项', '金额', '状态', 'ERP', '提交时间', '操作'], rows, [3, 4]))
  }

  function pageSuppliers() {
    const rows = D.suppliers.map(s => [
      '<span class="name">' + s.name + '</span><br><span style="color:#8b93a1;font-size:11px">' + s.code + '</span>',
      '<span class="tag ' + (s.type === '内部' ? 'blue' : '') + '">' + s.type + '</span>',
      s.settle, s.credit + ' 天', '<span class="strong">' + s.score + '</span>', tag(s.status),
      btn('查看', '供应商 ' + s.name + ' 的档案与绩效')
    ])
    return tablePage('供应商', D.suppliers.length + ' 家 · 平均评分 88',
      '<button class="btn" data-act="toast" data-msg="供应商准入：上传资质后审批">新增供应商</button>',
      null, ['供应商', '类型', '结算方式', '账期', '评分', '状态', '操作'], rows, [3, 4])
  }

  function pageRecons() {
    const rows = D.recons.map(r => [
      '<span class="name">' + r.supplier + '</span>', r.period,
      '<span class="strong">' + r.payable + '</span>',
      r.diff === '0.00' ? '<span style="color:#8b93a1">0.00</span>' : '<span style="color:#bb2d22">' + r.diff + '</span>',
      tag(r.status), r.date,
      r.status === '待确认' ? btn('确认', '已确认 ' + r.supplier + ' 的对账单', true) : btn('明细', '查看对账明细')
    ])
    return tablePage('采购对账', '供应商发起 · 采购确认',
      '<button class="btn" data-act="toast" data-msg="已发起对账">发起对账</button>',
      null, ['供应商', '账期', '应付金额', '差异', '状态', '对账日', '操作'], rows, [2, 3])
  }

  function pageInventory() {
    const low = D.inventory.filter(i => i.status !== '正常').length
    const rows = D.inventory.map(i => {
      const short = i.stock < i.safe
      return [
        '<span class="name">' + i.material + '</span>', i.unit, i.begin, i.inbound, i.outbound,
        '<span class="strong" style="color:' + (short ? '#bb2d22' : '#15181e') + '">' + i.stock + '</span>',
        i.safe, tag(i.status === '正常' ? '已完成' : i.status)
      ]
    })
    return kpiRow([
      { label: '在用物料', value: D.inventory.length, unit: '种' },
      { label: '低于安全线', value: low, unit: '种', delta: '需补货', tone: 'down' },
      { label: '库存金额', value: '86,420', unit: '元' },
      { label: '周转天数', value: '6.8', unit: '天' }
    ]) + card('收发存', state.invStore + ' · 2026-12',
      '<select class="select" id="invStore" data-act="filter-inv">' +
      ['天河店', '越秀店', '海珠店'].map(s => '<option ' + (state.invStore === s ? 'selected' : '') + '>' + s + '</option>').join('') +
      '</select><button class="btn" data-act="toast" data-msg="已导出收发存明细">导出</button>',
      table(['物料', '单位', '期初', '入库', '出库', '结存', '安全库存', '状态'], rows, [2, 3, 4, 5, 6]))
  }

  function pageStocktakes() {
    const rows = D.stocktakes.map(s => [
      '<span class="name">' + s.no + '</span>', s.store, s.wh, s.type,
      '<span style="color:' + (s.diff.indexOf('-') === 0 ? '#bb2d22' : '#1f8a4c') + ';font-weight:600">' + s.diff + '</span>',
      tag(s.status),
      s.status === '待审核' ? btn('审核', '盘点单 ' + s.no + ' 已审核', true) : btn('明细', '查看盘点明细')
    ])
    return tablePage('盘点单', '月度全盘与循环盘点',
      '<button class="btn primary" data-act="toast" data-msg="已下发本月盘点任务到 12 家门店">下发盘点任务</button>',
      null, ['盘点单', '门店', '仓库', '类型', '差异金额', '状态', '操作'], rows, [4])
  }

  function pageTransfers() {
    const rows = D.transfers.map(t => [
      '<span class="name">' + t.no + '</span>', t.from, t.to, t.items, tag(t.status), t.time,
      btn('查看', '查看调拨单 ' + t.no)
    ])
    return tablePage('调拨单', '中央厨房 → 门店 · 门店间调拨',
      '<button class="btn primary" data-act="toast" data-msg="新建调拨：选择调出仓与调入仓">新建调拨</button>',
      null, ['调拨单', '调出方', '调入方', '品项', '状态', '时间', '操作'], rows, [3])
  }

  /* ================= 财务 ================= */
  function pageExpenses() {
    const rows = D.expenses.map(e => [
      '<span class="name">' + e.no + '</span>', e.store, e.reason, e.cat,
      '<span class="strong">' + e.amount + '</span>', tag(e.status), e.who, e.time,
      e.status === '待审批' ? btn('审批', '已审批 ' + e.no, true) : btn('查看', '查看费用明细')
    ])
    const total = D.expenses.reduce((s, e) => s + parseFloat(e.amount), 0)
    return kpiRow([
      { label: '本月费用', value: fmt(total.toFixed(2)), unit: '元' },
      { label: '待审批', value: 2, unit: '笔', delta: '需处理', tone: 'warn' },
      { label: '已通过', value: 2, unit: '笔' },
      { label: '已驳回', value: 1, unit: '笔' }
    ]) + tablePage('费用报销', '11 类费用 · 审批后进核算表',
      '<button class="btn" data-act="toast" data-msg="已导出费用明细">导出</button>',
      null, ['单号', '门店', '事由', '费用类别', '金额', '状态', '提交人', '日期', '操作'], rows, [4])
  }

  function pageFinance() {
    const p = D.pnl
    const sections = p.sections.map(sec =>
      '<div class="section-title">' + sec.title + '</div>' +
      sec.rows.map(r =>
        '<div class="kv"><span class="k">' + r.label + '</span>' +
        '<span class="v">' + fmt(r.value) + ' <span style="color:#8b93a1;font-weight:400;margin-left:10px">' + r.pct + '</span></span></div>'
      ).join('')
    ).join('')
    const summary = p.summary.map(s =>
      '<div class="kpi" style="margin-bottom:12px"><div class="label">' + s.label + '</div>' +
      '<div class="value">' + fmt(s.value) + '<small>元</small></div>' +
      '<div class="delta">占营业额 ' + s.pct + ' · ' + s.note + '</div></div>'
    ).join('')
    return '<div class="grid grid-3-1">' +
      '<div class="card"><div class="card-h"><h3>门店月度核算表</h3><span class="sub">' + p.store + ' · ' + p.month + '</span>' +
        '<div class="right">' +
        '<select class="select" id="finStore" data-act="filter-fin">' +
        D.stores.slice(0, 6).map(s => '<option ' + (state.finStore === s.name ? 'selected' : '') + '>' + s.name + '</option>').join('') + '</select>' +
        '<select class="select" id="finMonth" data-act="filter-month">' +
        ['2026-11', '2026-10', '2026-09'].map(m => '<option ' + (state.finMonth === m ? 'selected' : '') + '>' + m + '</option>').join('') + '</select>' +
        '<button class="btn" data-act="toast" data-msg="核算表已导出 PDF">导出</button></div></div>' +
        '<div class="card-b" style="max-width:760px">' + sections + '</div></div>' +
      '<div><div class="card"><div class="card-h"><h3>附加值</h3></div><div class="card-b">' + summary + '</div></div>' +
        '<div class="card"><div class="card-h"><h3>人均与工时</h3></div><div class="card-b">' +
        '<div class="kv"><span class="k">在岗人数</span><span class="v">12 人</span></div>' +
        '<div class="kv"><span class="k">总工时</span><span class="v">2,496 小时</span></div>' +
        '<div class="kv"><span class="k">人均附加值</span><span class="v">8,128 元</span></div>' +
        '<div class="kv"><span class="k">单位时间附加值</span><span class="v">59.9 元/小时</span></div>' +
        '</div></div></div></div>'
  }

  function pageVouchers() {
    const rows = D.vouchers.map(v => [
      v.period, v.store, v.count, tag(v.status), v.time,
      v.status === '待结账' ? btn('结账', '已发起结账：' + v.store, true) : btn('查看', '查看凭证')
    ])
    return tablePage('凭证月结', '按门店生成凭证 · 结账后禁改',
      '<button class="btn primary" data-act="toast" data-msg="已生成 2026-11 全部凭证">生成凭证</button>',
      null, ['期间', '门店', '凭证数', '状态', '结账时间', '操作'], rows, [2])
  }

  /* ================= 人事 ================= */
  function pageStaff() {
    const rows = D.staff.map(s => [
      s.code, '<span class="name">' + s.name + '</span>', s.store, s.role, s.join, tag(s.status),
      btn('查看', '员工 ' + s.name + ' 的档案')
    ])
    return kpiRow([
      { label: '在职', value: 126, unit: '人' },
      { label: '试用期', value: 8, unit: '人' },
      { label: '本月入职', value: 3, unit: '人', delta: '+3', tone: 'up' },
      { label: '本月离职', value: 1, unit: '人', delta: '离职率 4.2%', tone: 'down' }
    ]) + tablePage('员工档案', '在职、试用与离职',
      '<button class="btn primary" data-act="toast" data-msg="新增员工：录入基本信息并开通账号">新增员工</button>' +
      '<button class="btn" data-act="toast" data-msg="已导出员工花名册">导出</button>',
      null, ['工号', '姓名', '门店', '岗位', '入职日', '状态', '操作'], rows)
  }

  function pageContracts() {
    const rows = D.contracts.map(c => [
      '<span class="name">' + c.name + '</span>', c.store, c.contract, c.health, tag(c.status),
      btn('处理', '处理 ' + c.name + ' 的合同/健康证')
    ])
    return kpiRow([
      { label: '30 天内合同到期', value: 2, unit: '人' },
      { label: '30 天内健康证到期', value: 1, unit: '人', delta: '陈小燕', tone: 'down' },
      { label: '已过期', value: 1, unit: '人', delta: '需立即处理', tone: 'down' },
      { label: '证照齐全率', value: '96.2', unit: '%' }
    ]) + tablePage('合同与健康证', '到期前 30 天自动提醒',
      '<button class="btn" data-act="toast" data-msg="已发送到期提醒">发送提醒</button>',
      null, ['姓名', '门店', '合同到期', '健康证到期', '状态', '操作'], rows)
  }

  function pagePayroll() {
    const rows = D.payroll.map(p => [
      p.store, p.people + ' 人', '<span class="strong">' + p.gross + '</span>', p.net, p.social, tag(p.status),
      p.status === '待发放' ? btn('发放', '已提交 ' + p.store + ' 工资发放', true) : btn('查看', '查看工资表')
    ])
    return tablePage('薪资', '2026-11 · 含社保',
      '<button class="btn" data-act="toast" data-msg="已导入考勤与排班数据">重新核算</button>',
      null, ['门店', '人数', '应发', '实发', '社保', '状态', '操作'], rows, [1, 2, 3, 4])
  }

  /* ================= 培训 ================= */
  function pageDocs() {
    const rows = D.docs.map(d => [
      '<span class="name">' + d.title + '</span>',
      '<span class="tag ' + (d.cat === '安全' ? 'danger' : (d.cat === '产品' ? 'blue' : '')) + '">' + d.cat + '</span>',
      d.version, d.read, d.updated, btn('管理', '编辑资料：' + d.title)
    ])
    return tablePage('资料库', '安全 / 制度 / 产品 / 管理',
      '<button class="btn primary" data-act="toast" data-msg="上传资料：支持 PDF 与图片">上传资料</button>',
      null, ['标题', '分类', '版本', '阅读率', '更新时间', '操作'], rows)
  }

  function pageQuizzes() {
    const rows = D.quizzes.map(q => [
      '<span class="name">' + q.name + '</span>', q.count + ' 题', q.scope, q.updated,
      btn('管理题目', '编辑题库：' + q.name)
    ])
    return tablePage('题库', '按岗位与场景分类',
      '<button class="btn primary" data-act="toast" data-msg="新建题库：支持模板导入">新建题库</button>',
      null, ['题库', '题数', '使用场景', '最近更新', '操作'], rows, [1])
  }

  function pageExams() {
    const rows = D.exams.map(e => [
      e.name, e.bank,
      '<span class="strong" style="color:' + (e.score < 80 ? '#bb2d22' : '#1f8a4c') + '">' + e.score + '</span>',
      tag(e.result), e.time
    ])
    return kpiRow([
      { label: '本月考试', value: 48, unit: '人次' },
      { label: '通过率', value: '82.4', unit: '%' },
      { label: '未通过', value: 8, unit: '人次', delta: '需补考', tone: 'down' },
      { label: '待考', value: 12, unit: '人次' }
    ]) + tablePage('考试记录', '成绩自动写入员工档案',
      '<button class="btn" data-act="toast" data-msg="已导出成绩单">导出</button>',
      null, ['姓名', '题库', '得分', '结果', '时间'], rows, [2])
  }

  /* ================= 会员 ================= */
  function pageMembers() {
    const rows = D.members.map(m => [
      '<span class="name">' + m.name + '</span>', m.phone,
      '<span class="tag ' + (m.level === '金卡' ? 'warn' : (m.level === '银卡' ? 'blue' : '')) + '">' + m.level + '</span>',
      '<span class="strong">' + m.balance + '</span>', m.last, m.store, btn('详情', '会员 ' + m.name + ' 的消费明细')
    ])
    return kpiRow([
      { label: '会员总数', value: '1,286', unit: '人' },
      { label: '本月新增', value: 38, unit: '人', delta: '+38', tone: 'up' },
      { label: '储值余额', value: '46,920', unit: '元' },
      { label: '会员消费占比', value: '31.4', unit: '%' }
    ]) + tablePage('会员', '储值与最近消费',
      '<button class="btn" data-act="toast" data-msg="已导出会员名单">导出</button>',
      null, ['姓名', '手机号', '等级', '储值余额', '最近消费', '门店', '操作'], rows, [3])
  }

  function pageCampaigns() {
    const rows = D.campaigns.map(c => [
      '<span class="name">' + c.name + '</span>', c.type, c.period, c.used, '<span class="strong">' + c.revenue + '</span>',
      '<span style="color:' + (parseFloat(c.roi) >= 2.5 ? '#1f8a4c' : '#15181e') + ';font-weight:600">' + c.roi + '</span>',
      btn('复盘', '查看活动 ' + c.name + ' 的完整复盘')
    ])
    return tablePage('营销活动', '券、满减、团购与 ROI',
      '<button class="btn primary" data-act="toast" data-msg="新建活动：选券种与适用门店">新建活动</button>',
      null, ['活动', '类型', '时间', '核销量', '带动营业额', 'ROI', '操作'], rows, [3, 4, 5])
  }

  /* ================= 数据 ================= */
  function pageMargin() {
    const maxContrib = Math.max.apply(null, D.margin.map(m => parseInt(m.contrib.replace(/,/g, ''), 10)))
    const rows = D.margin.map(m => [
      '<span class="name">' + m.dish + '</span>',
      m.price.toFixed(2), m.cost.toFixed(2), m.gross.toFixed(2), m.rate, fmt(m.qty),
      '<span class="strong">' + m.contrib + '</span>',
      '<span style="display:inline-block;width:80px;height:6px;background:#f1f3f6;border-radius:3px;vertical-align:2px">' +
      '<span style="display:block;height:100%;border-radius:3px;background:#b4442b;width:' +
      (parseInt(m.contrib.replace(/,/g, ''), 10) / maxContrib * 100).toFixed(0) + '%"></span></span>'
    ])
    return tablePage('菜品毛利', '本月 · 按贡献毛利排序',
      '<button class="btn" data-act="toast" data-msg="已导出菜品毛利表">导出</button>',
      null, ['菜品', '售价', '成本', '毛利', '毛利率', '销量', '贡献毛利', ''], rows, [1, 2, 3, 4, 5, 6])
  }

  function pageDaily() {
    const rows = D.daily.map(d => [
      d.date, '<span class="strong">' + d.revenue + '</span>', d.guests, d.avg, d.rate, d.takeout
    ])
    return kpiRow([
      { label: '今日营业额', value: '9,860', unit: '元', delta: '+6.8%', tone: 'up' },
      { label: '来客数', value: 126, unit: '人' },
      { label: '客单价', value: '78.25', unit: '元' },
      { label: '外卖占比', value: '32', unit: '%' }
    ]) + tablePage('门店日报', '天河店 · 近 5 天',
      '<button class="btn" data-act="toast" data-msg="已导出日报">导出</button>',
      null, ['日期', '营业额', '来客数', '客单价', '成本率', '外卖占比'], rows, [1, 2, 3, 4, 5])
  }

  function pageReports() {
    const cards = D.reports.map(r =>
      '<div class="card" style="margin-bottom:0;cursor:pointer" data-act="toast" data-msg="打开报表：' + r.name + '">' +
      '<div class="card-b"><div style="display:flex;justify-content:space-between;align-items:center">' +
      '<span style="font-size:13px;font-weight:600">' + r.name + '</span>' +
      '<span class="tag">' + r.tag + '</span></div>' +
      '<div style="color:#8b93a1;font-size:12px;margin-top:6px;line-height:1.6">' + r.desc + '</div></div></div>'
    ).join('')
    return '<div class="grid" style="grid-template-columns:repeat(4,1fr)">' + cards + '</div>' +
      '<div style="color:#8b93a1;font-size:12px;margin-top:18px">报表可按门店、区域、时间维度组合筛选，支持导出 Excel 与定时推送到企微。</div>'
  }

  /* ================= 系统 ================= */
  function logRow(text, who, time) {
    return '<div class="kv"><span class="k">' + text + '</span>' +
      '<span class="v" style="font-weight:400;color:#8b93a1">' + who + ' · ' + time + '</span></div>'
  }

  function pageSettings() {
    const groups = {}
    D.params.forEach(p => { (groups[p.group] = groups[p.group] || []).push(p) })
    const paramHtml = Object.keys(groups).map(g =>
      '<div class="section-title">' + g + '</div>' +
      groups[g].map(p =>
        '<div class="kv" style="align-items:center;padding:12px 0;border-bottom:1px solid #f0f2f5">' +
        '<div><div style="color:#15181e">' + p.label + '</div>' +
        '<div style="color:#8b93a1;font-size:11.5px;margin-top:2px">' + p.desc + '</div></div>' +
        '<div class="switch ' + (p.on ? 'on' : '') + '" data-act="toggle" data-key="' + p.key + '"></div></div>'
      ).join('')
    ).join('')
    return '<div class="grid grid-2">' +
      '<div class="card"><div class="card-h"><h3>业务参数</h3><span class="sub">改动即时生效，留痕可查</span></div>' +
      '<div class="card-b">' + paramHtml + '</div></div>' +
      '<div class="card"><div class="card-h"><h3>最近变更</h3><span class="sub">参数变更留痕</span></div>' +
      '<div class="card-b">' +
      logRow('关闭「门店允许负库存」', '张伟', '12-08 16:20') +
      logRow('开启「成本卡变更需审批」', '陈晓', '12-05 10:12') +
      logRow('调整「盘点差异超 5% 需复盘」阈值', '李敏', '11-28 09:40') +
      logRow('新增「供应商可主动发起对账」', '张伟', '11-20 14:05') +
      '</div></div></div>'
  }

  function pageRoles() {
    const counts = { '集团管理员': 2, '区域经理': 6, '采购员': 3, '商品部': 4, '财务': 2, '门店店长': 12 }
    const rows = D.roles.map(r => [
      '<span class="strong">' + r.name + '</span>',
      (counts[r.name] || 0) + ' 人',
      r.scope, r.perms,
      btn('配置', '配置角色：' + r.name)
    ])
    return tablePage('角色权限', '功能 / 数据 / 字段三层',
      '<button class="btn primary" data-act="toast" data-msg="新增角色：先选权限模板">新增角色</button>',
      null, ['角色', '人数', '数据范围', '权限', '操作'], rows, [1]) +
      '<div class="card"><div class="card-h"><h3>权限说明</h3></div><div class="card-b" style="color:#4a5160;line-height:1.9">' +
      '功能权限：菜单与按钮，决定能看到什么。<br>' +
      '数据权限：按组织树（集团 / 区域 / 门店）与品类、供应商范围。<br>' +
      '字段权限：成本价、供应商底价、毛利等敏感字段单独授权，店长默认看不到进价。' +
      '</div></div>'
  }

  function pageApprovals() {
    const rows = D.approvals.map(a => [
      '<span class="name">' + a.name + '</span>', a.doc, a.cond, a.approver, tag(a.status),
      btn('编辑', '编辑流程 ' + a.name)
    ])
    return card('审批流', '按单据类型配置条件与审批人',
      '<button class="btn primary" data-act="toast" data-msg="新建流程：选择单据类型与条件">新建流程</button>',
      table(['流程', '适用单据', '触发条件', '审批人', '状态', '操作'], rows) +
      '<div class="card-b" style="border-top:1px solid #f0f2f5;color:#8b93a1;font-size:12px;line-height:1.8">' +
      '条件支持金额、差异率、品类、门店类型；审批人支持指定人、角色、上级三种方式。</div>')
  }

  function pageLogs() {
    const rows = D.logs.map(l => [
      '<span style="color:#8b93a1">' + l.time + '</span>', '<span class="name">' + l.who + '</span>',
      l.action, l.target, '<span style="color:#8b93a1">' + l.ip + '</span>'
    ])
    return tablePage('操作日志', '全量操作审计 · 保留 180 天',
      '<button class="btn" data-act="toast" data-msg="已导出日志">导出</button>',
      null, ['时间', '操作人', '动作', '对象', 'IP'], rows)
  }


  /* ---------------- 后端同步 ---------------- */
  const SUPPLIER_NAMES = {
    S001: '中央厨房', S002: '华南生鲜', S003: '顺发粮油', S004: '粤包材', S005: '清源清洁'
  }

  function renderRoleSwitch() {
    const el = $('#roleSwitch')
    if (!el) return
    el.innerHTML = ACCOUNTS.map(a =>
      '<option value="' + a.phone + '"' + (a.role === AUTH.role ? ' selected' : '') + '>' +
      a.label + '</option>'
    ).join('')
  }

  async function switchRole(phone) {
    const acc = ACCOUNTS.find(a => a.phone === phone)
    toast('正在切换角色…')

    if (window.API && API.isDemo()) {
      applyRole(acc)
      afterRoleChange()
      toast('已切换为「' + AUTH.label + '」')
      return
    }

    const ok = await syncRemote(phone)
    if (ok) {
      await syncExtras()
      render()
      toast('已切换为「' + AUTH.label + '」')
    } else if (acc) {
      // 后端连不上时退回本地权限，保证演示可继续
      applyRole(acc)
      afterRoleChange()
      toast('已切换为「' + AUTH.label + '」（演示数据）')
    }
  }

  function afterRoleChange() {
    renderRoleSwitch()
    if (!can(PAGE_PERMS[state.page])) {
      const first = allowedPages()[0]
      if (first) {
        state.page = first
        location.hash = first
      }
    }
    render()
  }

  function setConn(cls, text) {
    const el = $('#conn')
    if (!el) return
    el.className = 'conn' + (cls ? ' ' + cls : '')
    el.textContent = text
  }

  async function syncRemote(phone) {
    if (!window.API) {
      setConn('bad', '未加载 api.js')
      return
    }
    setConn('', '连接中…')
    try {
      const login = await API.login(phone)
      if (login && login.user) {
        const acc = ACCOUNTS.find(a => a.role === login.user.role)
        AUTH.role = login.user.role
        AUTH.label = acc ? acc.label : login.user.role
        AUTH.name = login.user.name
        AUTH.perms = login.user.permissions || ['*']
        renderRoleSwitch()
        if (!can(PAGE_PERMS[state.page])) {
          const first = allowedPages()[0]
          if (first) {
            state.page = first
            location.hash = first
          }
        }
      }
      const safe = p => API.get(p).catch(() => null)
      const [dash, stores, orders, pnl, params] = await Promise.all([
        safe('/hq/dashboard'),
        safe('/hq/stores'),
        safe('/hq/orders'),
        safe('/hq/finance/pnl?storeCode=GZ001&month=2026-11'),
        safe('/hq/params')
      ])

      if (dash) D.kpi = dash.kpi
      if (dash) D.ranking = dash.ranking.map(r => ({
        name: r.name,
        region: '广州',
        revenue: r.revenue,
        rate: Number(r.costRate),
        delta: ''
      }))
      if (dash) D.alerts = dash.alerts.map(a => Object.assign({ time: '' }, a))

      if (stores) D.stores = stores.list.map(s => ({
        code: s.code, name: s.name, region: s.region, type: s.type,
        manager: s.manager, seats: s.seats, revenue: s.monthRevenue,
        rate: s.costRate + '%', status: s.status, todo: s.todo
      }))

      if (orders) D.orders = orders.list.map(o => ({
        no: o.no,
        store: o.storeName || o.storeCode,
        supplier: SUPPLIER_NAMES[o.supplierCode] || o.supplierCode,
        items: o.items,
        amount: o.total,
        status: o.statusText,
        time: o.createdAt,
        erp: o.erpPushed
      }))

      if (pnl) D.pnl = Object.assign({}, D.pnl, {
        store: '天河店',
        month: pnl.month,
        sections: pnl.sections.map(sec => ({
          title: sec.title,
          rows: sec.rows.map(r => ({
            label: r.label,
            value: Number(r.value),
            pct: r.pct,
            strong: r.strong
          }))
        })),
        summary: [
          {
            label: '结算收益 U',
            value: Number(pnl.settlementProfit),
            pct: pnl.ratios.settlementRate + '%',
            note: '收入 − 成本 − 费用（不含人工）'
          },
          {
            label: '经营利益 V',
            value: Number(pnl.operatingProfit),
            pct: pnl.ratios.operatingRate + '%',
            note: '结算收益 − 人工费'
          }
        ]
      })

      if (params) D.params = params.list.map(p => ({
        key: p.key, label: p.label, desc: p.description, on: p.value, group: p.group
      }))

      render()
      setConn('ok', '已连接后端')
      return true
    } catch (e) {
      setConn('bad', '未连接后端 · 演示数据')
      console.warn('[api] sync failed:', e && e.message)
      return false
    }
  }


  /* ---------------- 其余页面的后端同步 ---------------- */
  const STORE_NAMES = {
    GZ001: '天河店', GZ002: '越秀店', GZ003: '海珠店', GZ004: '荔湾店',
    GZ005: '白云店', GZ006: '番禺店', GZ007: '花都店', GZ008: '增城店',
    GZ009: '黄埔店', GZ010: '南沙店', GZ011: '从化店', FS001: '佛山南海店'
  }
  const EXPENSE_STATUS = { PENDING: '待审批', APPROVED: '已通过', REJECTED: '已驳回' }

  async function syncExtras() {
    try {
      const [
        staff, contracts, payroll, docs, quizzes, exams, members, campaigns,
        inspections, cleaning, schedules, attendance, expenses, suppliers,
        recons, stocktakes, transfers, vouchers, plans, margin, daily, dishes, boms
      ] = await Promise.all([
        API.get('/hq/staff').catch(() => null), API.get('/hq/contracts').catch(() => null), API.get('/hq/payroll').catch(() => null),
        API.get('/hq/docs').catch(() => null), API.get('/hq/quizzes').catch(() => null), API.get('/hq/exams').catch(() => null),
        API.get('/hq/members').catch(() => null), API.get('/hq/campaigns').catch(() => null), API.get('/hq/inspections').catch(() => null),
        API.get('/hq/cleaning').catch(() => null), API.get('/hq/schedules').catch(() => null), API.get('/hq/attendance').catch(() => null),
        API.get('/hq/expenses').catch(() => null), API.get('/hq/suppliers').catch(() => null), API.get('/hq/recons').catch(() => null),
        API.get('/hq/stocktakes').catch(() => null), API.get('/hq/transfers').catch(() => null), API.get('/hq/vouchers').catch(() => null),
        API.get('/hq/plans').catch(() => null), API.get('/hq/margin').catch(() => null), API.get('/hq/daily').catch(() => null),
        API.get('/hq/dishes').catch(() => null), API.get('/hq/boms').catch(() => null)
      ])

      if (staff) D.staff = staff.list.map(s => ({
        code: s.code, name: s.name, store: s.storeName, role: s.role,
        join: s.joinDate, status: s.status
      }))

      if (contracts) D.contracts = contracts.list.map(c => ({
        name: c.name, store: STORE_NAMES[c.storeCode] || c.storeCode,
        contract: c.contractEnd, health: c.healthEnd, status: c.status
      }))

      if (payroll) D.payroll = payroll.list.map(p => ({
        store: p.storeName, people: p.people, gross: p.gross,
        net: p.net, social: p.social, status: p.status
      }))

      if (docs) D.docs = docs.list.map(d => ({
        title: d.title, cat: d.category, version: d.version,
        read: d.readRate, updated: d.updated
      }))

      if (quizzes) D.quizzes = quizzes.list.map(q => ({
        name: q.name, count: q.count, scope: q.scope, updated: q.updated
      }))

      if (exams) D.exams = exams.list.map(e => ({
        name: e.name, bank: e.bank, score: e.score, result: e.result, time: e.ts
      }))

      if (members) D.members = members.list.map(m => ({
        name: m.name, phone: m.phone, level: m.level, balance: m.balance,
        last: m.lastVisit, store: STORE_NAMES[m.storeCode] || m.storeCode
      }))

      if (campaigns) D.campaigns = campaigns.list.map(c => ({
        name: c.name, type: c.type, period: c.period,
        used: c.used, revenue: c.revenue, roi: c.roi
      }))

      if (inspections) D.inspections = inspections.list.map(i => ({
        store: STORE_NAMES[i.storeCode] || i.storeCode, type: i.type,
        score: i.score, issues: i.issues, status: i.status, date: i.ts
      }))

      if (cleaning) D.cleaning = cleaning.list.map(c => ({
        store: STORE_NAMES[c.storeCode] || c.storeCode, total: c.total,
        done: c.done, overdue: c.overdue, rate: c.rate + '%'
      }))

      if (schedules) D.schedules = schedules.list.map(s => ({
        store: STORE_NAMES[s.storeCode] || s.storeCode, people: s.people,
        hours: s.hours, eff: s.eff, status: s.status
      }))

      if (attendance) D.attendanceRows = attendance.list.map(a => ({
        store: STORE_NAMES[a.storeCode] || a.storeCode, should: a.should,
        actual: a.actual, late: a.late, leave: a.leaveDays, abnormal: a.abnormal
      }))

      if (expenses) D.expenses = expenses.list.map(e => ({
        no: e.no, store: e.storeName, reason: e.reason, cat: e.category,
        amount: e.amount, status: EXPENSE_STATUS[e.status] || e.status,
        who: e.who, time: e.date
      }))

      if (suppliers) D.suppliers = suppliers.list.map(s => ({
        code: s.code, name: s.name, type: s.type, settle: s.settle,
        credit: s.creditDays, score: s.score, status: s.status
      }))

      if (recons) D.recons = recons.list.map(r => ({
        supplier: r.supplierName, period: r.period, payable: r.payable,
        diff: r.diff, status: r.status, date: r.date
      }))

      if (stocktakes) D.stocktakes = stocktakes.list.map(s => ({
        no: s.no, store: STORE_NAMES[s.storeCode] || s.storeCode,
        wh: s.warehouse, type: s.type, diff: s.diff, status: s.status
      }))

      if (transfers) D.transfers = transfers.list.map(t => ({
        no: t.no, from: t.fromWh, to: t.toWh, items: t.items,
        status: t.status, time: t.ts
      }))

      if (vouchers) D.vouchers = vouchers.list.map(v => ({
        period: v.period, store: v.storeCode === 'ALL' ? '全部门店' : (STORE_NAMES[v.storeCode] || v.storeCode),
        count: v.vcount, status: v.status, time: v.ts || '—'
      }))

      if (plans) D.plans = plans.list.map(p => ({
        no: p.no, store: p.storeName, items: p.items,
        amount: p.amount, status: p.status, time: p.time
      }))

      if (margin) D.margin = margin.list.map(m => ({
        dish: m.dish, price: Number(m.price), cost: Number(m.cost),
        gross: Number(m.gross), rate: m.rate, qty: m.qty, contrib: m.contrib
      }))

      if (daily) D.daily = daily.list.map(d => ({
        date: d.date, revenue: d.revenue, guests: d.guests,
        avg: d.avg, rate: d.costRate, takeout: d.takeout
      }))

      if (dishes) D.dishes = dishes.list.map(d => ({
        code: d.code, name: d.name, cat: d.category, price: d.price,
        cost: d.cost, rate: d.rate === '0' ? '—' : (d.rate + '%'),
        sales: d.sales, status: d.status, hasBom: d.hasBom
      }))

      if (boms) D.boms = boms.list.map(b => ({
        code: b.code, dish: b.dish, scope: b.scope, version: b.version,
        cost: b.cost, rate: b.rate + '%', effective: b.effective, status: b.status
      }))

      render()
      return true
    } catch (e) {
      console.warn('[api] extras failed:', e && e.message)
      return false
    }
  }

  /* ---------------- 路由 ---------------- */
  const PAGES = {
    dashboard: pageDashboard,
    stores: pageStores, revenue: pageRevenue, inspections: pageInspections,
    cleaning: pageCleaning, schedules: pageSchedules, attendance: pageAttendance,
    products: pageProducts, boms: pageBoms, plans: pagePlans, dispatch: pageDispatch,
    purchase: pagePurchase, suppliers: pageSuppliers, recons: pageRecons,
    inventory: pageInventory, stocktakes: pageStocktakes, transfers: pageTransfers,
    expenses: pageExpenses, finance: pageFinance, vouchers: pageVouchers,
    staff: pageStaff, contracts: pageContracts, payroll: pagePayroll,
    docs: pageDocs, quizzes: pageQuizzes, exams: pageExams,
    members: pageMembers, campaigns: pageCampaigns,
    margin: pageMargin, daily: pageDaily, reports: pageReports,
    settings: pageSettings, roles: pageRoles, approvals: pageApprovals, logs: pageLogs
  }

  function renderNav() {
    const groups = NAV.map(g => {
      const items = g.items.filter(it => can(it.perm))
      if (!items.length) return ''
      return '<div class="nav-group"><div class="nav-label">' + g.group + '</div>' +
        items.map(it =>
          '<div class="nav-item ' + (state.page === it.id ? 'active' : '') + '" data-act="go" data-page="' + it.id + '">' +
          '<span class="ico">' + it.icon + '</span><span>' + it.label + '</span>' +
          (it.badge ? '<span class="badge">' + it.badge + '</span>' : '') + '</div>'
        ).join('') + '</div>'
    }).join('')
    $('#nav').innerHTML = groups || '<div class="nav-label" style="padding:16px 12px">当前角色无可用菜单</div>'
  }

  function render() {
    renderNav()
    const perm = PAGE_PERMS[state.page]
    if (!can(perm)) {
      const first = allowedPages()[0]
      $('#crumb').innerHTML = '<b>无访问权限</b>当前角色：' + AUTH.label
      $('#view').innerHTML =
        '<div class="card"><div class="card-b" style="text-align:center;padding:64px 24px">' +
        '<div style="font-size:15px;font-weight:600;margin-bottom:8px">没有「' +
        (TITLES[state.page] || state.page) + '」的访问权限</div>' +
        '<div style="color:#8b93a1;font-size:12.5px;line-height:1.8">当前登录角色是 <b>' +
        AUTH.label + '</b>，该页面不在授权范围内。<br>如需访问，请切换角色或联系管理员授权。</div>' +
        (first ? '<button class="btn primary" style="margin-top:18px" data-act="go" data-page="' +
          first + '">前往「' + TITLES[first] + '」</button>' : '') +
        '</div></div>'
      return
    }
    $('#crumb').innerHTML = '<b>' + TITLES[state.page] + '</b>' + (SUBTITLES[state.page] || '')
    $('#view').innerHTML = PAGES[state.page]()
  }

  function go(page) {
    if (!PAGES[page]) return
    state.page = page
    location.hash = page
    render()
    window.scrollTo(0, 0)
  }

  /* ---------------- 抽屉 / 弹窗 / 提示 ---------------- */
  function openDrawer(title, bodyHtml, footHtml) {
    $('#drawerTitle').textContent = title
    $('#drawerBody').innerHTML = bodyHtml
    $('#drawerFoot').innerHTML = footHtml || '<button class="btn" data-act="close-drawer">关闭</button>'
    $('#drawer').classList.add('show')
    $('#overlay').classList.add('show')
  }

  function closeDrawer() {
    $('#drawer').classList.remove('show')
    $('#overlay').classList.remove('show')
  }

  function openModal(title, bodyHtml, footHtml) {
    $('#modalTitle').textContent = title
    $('#modalBody').innerHTML = bodyHtml
    $('#modalFoot').innerHTML = footHtml
    $('#modal').classList.add('show')
    $('#overlay').classList.add('show')
  }

  function closeModal() {
    $('#modal').classList.remove('show')
    $('#overlay').classList.remove('show')
  }

  let toastTimer
  function toast(msg) {
    const el = $('#toast')
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => el.classList.remove('show'), 1800)
  }

  function storeDrawer(code) {
    const s = D.stores.find(x => x.code === code)
    if (!s) return
    openDrawer(s.name + ' · ' + s.code,
      '<div class="section-title">基本信息</div>' +
      '<div class="kv"><span class="k">区域 / 类型</span><span class="v">' + s.region + ' · ' + s.type + '</span></div>' +
      '<div class="kv"><span class="k">店长</span><span class="v">' + s.manager + '</span></div>' +
      '<div class="kv"><span class="k">座位数</span><span class="v">' + s.seats + '</span></div>' +
      '<div class="kv"><span class="k">营业状态</span><span class="v">' + s.status + '</span></div>' +
      '<div class="section-title">本月经营</div>' +
      '<div class="kv"><span class="k">营业额</span><span class="v">' + s.revenue + ' 元</span></div>' +
      '<div class="kv"><span class="k">食材成本率</span><span class="v">' + s.rate + '</span></div>' +
      '<div class="kv"><span class="k">待办事项</span><span class="v">' + (s.todo || 0) + ' 项</span></div>' +
      '<div class="section-title">近 7 天营业额</div>' +
      '<div style="padding:6px 0">' + lineChart([18600, 21200, 19800, 23400, 26100, 32800, 29600],
        ['12-03', '12-04', '12-05', '12-06', '12-07', '12-08', '12-09']) + '</div>',
      '<button class="btn" data-act="close-drawer">关闭</button>' +
      '<button class="btn primary" data-act="toast" data-msg="已打开该店的门店工作台">进入门店</button>')
  }

  function dishDrawer(code) {
    const d = D.dishes.find(x => x.code === code)
    if (!d) return
    if (!d.hasBom) {
      openDrawer(d.name + ' · ' + d.code,
        '<div class="empty">该菜品还没有成本卡，无法计算毛利。</div>' +
        '<div class="kv"><span class="k">售价</span><span class="v">' + d.price + ' 元</span></div>' +
        '<div class="kv"><span class="k">月销量</span><span class="v">' + fmt(d.sales) + ' 份</span></div>',
        '<button class="btn" data-act="close-drawer">关闭</button>' +
        '<button class="btn primary" data-act="toast" data-msg="已创建草稿 BOM，版本 v1">创建成本卡</button>')
      return
    }
    const b = D.bom
    const rows = b.lines.map(l => [l.material, l.qty, l.netRate, l.gross, l.price, '<span class="strong">' + l.amount + '</span>'])
    openDrawer(b.dish + ' · 成本卡',
      '<div class="filters" style="margin-bottom:14px">' +
      '<span class="tag blue">' + b.version + '</span><span class="tag">' + b.scope + '</span>' +
      '<div class="grow"></div><span style="color:#8b93a1;font-size:12px">售价 ' + b.price + ' 元</span></div>' +
      '<div style="border:1px solid #e6e9ee;border-radius:8px;overflow:hidden">' +
      table(['物料', '净用量', '净料率', '毛用量', '单价', '金额'], rows, [1, 2, 3, 4, 5]) + '</div>' +
      '<div class="kv" style="margin-top:12px;font-size:13px"><span class="k">合计成本</span>' +
      '<span class="v">' + b.total + ' 元 · 成本率 ' + b.rate + '</span></div>' +
      '<div style="color:#8b93a1;font-size:12px;line-height:1.8;margin-top:10px">' +
      '毛用量 = 净用量 ÷ 净料率；成本 = 毛用量 × 期间均价。成本卡有版本与生效期，修改只影响生效日之后的理论耗用。</div>',
      '<button class="btn" data-act="close-drawer">关闭</button>' +
      '<button class="btn primary" data-act="toast" data-msg="已另存为新版本，待商品部审批">另存新版本</button>')
  }

  function dispatchModal(no) {
    openModal('分派：' + no,
      '<div class="field"><label>供应商</label>' +
      '<select class="select"><option>中央厨房（默认）</option><option>华南生鲜</option><option>顺发粮油</option></select></div>' +
      '<div class="field"><label>期望到货</label><input class="input" value="2026-12-10 09:00"></div>' +
      '<div class="field"><label>备注</label><input class="input" placeholder="选填"></div>',
      '<button class="btn" data-act="close-modal">取消</button>' +
      '<button class="btn primary" data-act="confirm-dispatch" data-no="' + no + '">确认分派</button>')
  }

  /* ---------------- 事件 ---------------- */
  document.addEventListener('click', function (e) {
    const el = e.target.closest('[data-act]')
    if (!el) return
    const act = el.dataset.act

    if (act === 'go') { go(el.dataset.page); return }
    if (act === 'store') { storeDrawer(el.dataset.code); return }
    if (act === 'dish') { dishDrawer(el.dataset.code); return }
    if (act === 'order-tab') { state.orderStatus = el.dataset.status; render(); return }
    if (act === 'dispatch') { dispatchModal(el.dataset.no); return }
    if (act === 'confirm-dispatch') {
      const no = el.dataset.no
      closeModal()
      if (!window.API || API.isDemo()) {
        const o = D.orders.find(x => x.no === no)
        if (o) { o.status = '待接单'; o.supplier = '中央厨房' }
        render()
        toast('已分派：' + no + '（演示）')
        return
      }
      API.post('/hq/orders/' + no + '/dispatch', { supplierCode: 'S001' })
        .then(() => {
          toast('已分派：' + no)
          return API.get('/hq/orders')
        })
        .then(res => {
          D.orders = res.list.map(o => ({
            no: o.no,
            store: o.storeName || o.storeCode,
            supplier: SUPPLIER_NAMES[o.supplierCode] || o.supplierCode,
            items: o.items,
            amount: o.total,
            status: o.statusText,
            time: o.createdAt,
            erp: o.erpPushed
          }))
          render()
        })
        .catch(e => toast('分派失败：' + (e.message || '')))
      return
    }
    if (act === 'close-drawer') { closeDrawer(); return }
    if (act === 'close-modal') { closeModal(); return }
    if (act === 'toggle') {
      el.classList.toggle('on')
      const p = D.params.find(x => x.key === el.dataset.key)
      if (p) p.on = el.classList.contains('on')
      toast(p.label + '：' + (p.on ? '已开启' : '已关闭'))
      if (window.API && !API.isDemo()) {
        API.put('/hq/params/' + el.dataset.key, { value: p.on }).catch(() => {
          toast('后端未连接，仅本地生效')
        })
      }
      return
    }
    if (act === 'toast') { toast(el.dataset.msg || '操作完成'); return }
  })

  document.addEventListener('change', function (e) {
    const el = e.target.closest('[data-act]')
    if (!el) return
    const act = el.dataset.act
    if (act === 'filter-region') { state.storeRegion = el.value; render() }
    if (act === 'filter-type') { state.storeType = el.value; render() }
    if (act === 'filter-cat') { state.dishCat = el.value; render() }
    if (act === 'filter-nobom') { state.onlyNoBom = el.checked; render() }
    if (act === 'filter-inv') { state.invStore = el.value; render() }
    if (act === 'filter-fin') { state.finStore = el.value; render() }
    if (act === 'filter-month') { state.finMonth = el.value; render() }
  })

  document.addEventListener('input', function (e) {
    const el = e.target.closest('[data-act]')
    if (!el) return
    const act = el.dataset.act
    if (act !== 'filter-keyword' && act !== 'filter-dish') return
    if (act === 'filter-keyword') state.storeKeyword = el.value
    if (act === 'filter-dish') state.dishKeyword = el.value
    render()
    const again = document.getElementById(el.id)
    if (again) {
      again.focus()
      const v = again.value
      again.value = ''
      again.value = v
    }
  })

  $('#overlay').addEventListener('click', function () { closeDrawer(); closeModal() })
  $('#drawerClose').addEventListener('click', closeDrawer)

  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'roleSwitch') {
      switchRole(e.target.value)
    }
  })

  $('#globalSearch').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return
    const v = e.target.value.trim()
    if (!v) return
    const hit = D.stores.find(s => s.name.indexOf(v) >= 0 || s.code.indexOf(v) >= 0)
    if (hit) {
      state.storeKeyword = v
      go('stores')
      toast('已筛选门店：' + v)
    } else {
      toast('未找到「' + v + '」，可尝试门店名或编码')
    }
  })

  window.addEventListener('hashchange', function () {
    const p = location.hash.replace('#', '')
    if (PAGES[p] && p !== state.page) { state.page = p; render() }
  })

  function showLogin() {
    const box = $('#login')
    const sel = $('#loginAccount')
    if (!box || !sel) return
    sel.innerHTML = ACCOUNTS.map(a =>
      '<option value="' + a.phone + '">' + a.label + '（' + a.phone + '）</option>'
    ).join('')
    box.hidden = false
    $('#loginForm').addEventListener('submit', function (e) {
      e.preventDefault()
      const phone = sel.value
      if ($('#loginPwd').value !== '123456') {
        toast('密码错误，演示密码为 123456')
        return
      }
      applyRole(ACCOUNTS.find(a => a.phone === phone))
      box.hidden = true
      renderRoleSwitch()
      const wanted = location.hash.replace('#', '')
      state.page = (PAGES[wanted] && can(PAGE_PERMS[wanted])) ? wanted
                 : (allowedPages()[0] || 'dashboard')
      location.hash = state.page
      render()
      toast('欢迎，' + AUTH.label)
    })
  }

  const initial = location.hash.replace('#', '')
  if (PAGES[initial]) state.page = initial

  if (window.API && API.isDemo()) {
    setConn('demo', '演示模式')
    showLogin()
  } else {
    render()
    syncRemote().then(() => syncExtras())
  }
})()
