/* 总部运营后台 · 零依赖单页应用 */
(function () {
  let D = window.SEED

  /* ---------------- 基础工具 ---------------- */
  const $ = (s, r) => (r || document).querySelector(s)
  const fmt = n => Number(n).toLocaleString('zh-CN')
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

  const NAV = [
    { group: '概览', items: [{ id: 'dashboard', label: '经营驾驶舱', icon: '◈', perm: 'dash' }] },
    { group: '门店运营', items: [
      { id: 'workbench', label: '门店工作台', icon: '▣', perm: 'store' },
      { id: 'stores', label: '门店管理', icon: '▤', perm: 'store' },
      { id: 'storemap', label: '门店地图', icon: '◉', perm: 'store' },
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
      { id: 'transfers', label: '调拨', icon: '⇋', perm: 'transfer' },
      { id: 'prod', label: '生产配送', icon: '▦', perm: 'purchase' }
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
    dashboard: '经营驾驶舱', workbench: '门店工作台', stores: '门店管理', storemap: '门店地图', revenue: '营收日报', prod: '生产配送',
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
    workbench: '以门店身份订货、收货、报营收、报费用',
    prod: '中央厨房生产工单与配送单',
    stores: '门店档案、营业状态与本月经营',
    storemap: '门店分布 · 按区域查看与导出',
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
    orderStatus: '全部', invStore: '天河店', mapRegion: '全部', wbStore: '',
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
    const body = rows.length
      ? rows.map(r =>
          '<tr>' + r.map((v, i) => '<td class="' + (isNum(i) ? 'num' : '') + '">' + v + '</td>').join('') + '</tr>'
        ).join('')
      : '<tr><td colspan="' + cols.length + '" style="text-align:center;color:#8b93a1;padding:44px 12px;font-size:13px">' +
        '还没有数据 · 点击右上角的「新建」开始录入</td></tr>'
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

  function stepRow(no, title, desc, page, btnText) {
    return '<div style="display:flex;align-items:center;gap:14px;padding:14px 16px;border:1px solid #e6e9ee;border-radius:10px">' +
      '<div style="width:28px;height:28px;border-radius:50%;background:#17352a;color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;flex:0 0 auto">' + no + '</div>' +
      '<div style="flex:1"><div style="font-weight:600;color:#17352a">' + title + '</div>' +
      '<div style="color:#8b93a1;font-size:12px">' + desc + '</div></div>' +
      '<button class="btn sm primary" data-act="go" data-page="' + page + '">' + btnText + '</button></div>'
  }

  function btn(text, msg, primary) {
    return '<button class="btn sm ' + (primary ? ' primary' : '') + '" data-act="toast" data-msg="' + msg + '">' + text + '</button>'
  }

  /* ---------------- 演示数据的增删改 ---------------- */
  const LS_KEY = 'duoduo-demo-v3'
  const DRAFT_KEY = 'duoduo-draft'
  let FORM_CTX = null

  let syncTimer = null
  let backendDown = false
  const DIRTY_KEY = 'duoduo-dirty'

  // 按业务主键合并多台设备的数据，避免互相覆盖
  const MERGE_KEYS = {
    stores: ['code'], dishes: ['code'], boms: ['code'], suppliers: ['code'], staff: ['code'],
    plans: ['no'], stocktakes: ['no'], transfers: ['no'], expenses: ['no'], orders: ['no'],
    revenueDays: ['store', 'date'], members: ['name', 'phone'], campaigns: ['name'],
    quizzes: ['name'], docs: ['title'], contracts: ['name', 'store'], roles: ['name'],
    approvals: ['name'], schedules: ['store'], attendanceRows: ['store'],
    inspections: ['store', 'date'], cleaning: ['store'], vouchers: ['store', 'period'],
    payroll: ['store'], dispatchBoard: ['store', 'material'], recons: ['supplier', 'period'],
    inventory: ['material'], margin: ['dish'], daily: ['date'], logs: ['ts', 'who'],
    workOrders: ['no'], shipments: ['no']
  }

  function mergeStates(server, local) {
    const out = Object.assign({}, server || {})
    if (local && local.org && local.org.name) out.org = local.org
    Object.keys(MERGE_KEYS).forEach(function (name) {
      const keys = MERGE_KEYS[name]
      const map = {}
      ;((server && server[name]) || []).forEach(function (x) {
        map[JSON.stringify(keys.map(function (k) { return x[k] }))] = x
      })
      ;((local && local[name]) || []).forEach(function (x) {
        map[JSON.stringify(keys.map(function (k) { return x[k] }))] = x
      })
      out[name] = Object.keys(map).map(function (k) { return map[k] })
    })
    ;['params', 'reports'].forEach(function (k) {
      if (!out[k] || !out[k].length) {
        const v = local && local[k]
        if (v && v.length) out[k] = v
      }
    })
    return out
  }

  function markDirty() { try { localStorage.setItem(DIRTY_KEY, '1') } catch (e) {} }
  function markClean() { try { localStorage.setItem(DIRTY_KEY, '0') } catch (e) {} }
  function isDirty() { try { return localStorage.getItem(DIRTY_KEY) === '1' } catch (e) { return false } }

  function persist() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(D)) } catch (e) {}
    markDirty()
    if (window.API && !API.isDemo() && !backendDown) {
      clearTimeout(syncTimer)
      syncTimer = setTimeout(pushState, 500)
    }
  }

  function pushState() {
    return API.putState(JSON.stringify(D)).then(function () {
      markClean()
      try { localStorage.setItem('duoduo-sync-at', new Date().toLocaleTimeString('zh-CN')) } catch (e) {}
      setConn('ok', API.SUPABASE ? '云数据库 · 已同步' : '已连接后端 · 已同步')
      return true
    }).catch(function () {
      setConn('bad', '未同步 · 稍后自动重试')
      return false
    })
  }

  async function loadRemoteState() {
    try {
      const s = await API.getState()
      const payload = (s && s.payload) || ''
      let server = null
      try { server = payload ? JSON.parse(payload) : null } catch (e) { server = null }
      const hasLocal = !!(D && D.org && D.org.name)
      if (!server && !hasLocal) return

      const merged = mergeStates(server || {}, D || {})
      D = Object.assign(window.BLANK(), merged)
      try { localStorage.setItem(LS_KEY, JSON.stringify(D)) } catch (e) {}

      // 与服务器不同就回写（本地新数据、或另一台设备的数据）
      if (!server || JSON.stringify(merged) !== JSON.stringify(server)) {
        await pushState()
      } else {
        markClean()
      }
    } catch (e) {}
  }

  function restore() {
    try {
      const raw = localStorage.getItem(LS_KEY)
      if (!raw) return false
      const saved = JSON.parse(raw)
      ;['params', 'roles', 'reports', 'approvals'].forEach(function (k) {
        if (!saved[k] || !saved[k].length) delete saved[k]
      })
      D = Object.assign(window.BLANK(), saved)
      return true
    } catch (e) { return false }
  }

  /* ---------------- 地图 ---------------- */
  const AMAP_TILE = 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}'
  const AMAP_OPTS = { subdomains: ['1', '2', '3', '4'], maxZoom: 18, attribution: '© 高德地图' }

  const PLACES = [
    ['广州市天河区', '广州', 113.3612, 23.1247], ['广州市越秀区', '广州', 113.2668, 23.1286],
    ['广州市海珠区', '广州', 113.3172, 23.0838], ['广州市荔湾区', '广州', 113.2442, 23.1259],
    ['广州市白云区', '广州', 113.2731, 23.1573], ['广州市番禺区', '广州', 113.3842, 22.9376],
    ['广州市花都区', '广州', 113.2204, 23.4036], ['广州市增城区', '广州', 113.8107, 23.2905],
    ['广州市黄埔区', '广州', 113.4595, 23.1066], ['广州市南沙区', '广州', 113.6080, 22.7713],
    ['广州市从化区', '广州', 113.5867, 23.5488],
    ['佛山市禅城区', '佛山', 113.1220, 23.0090], ['佛山市南海区', '佛山', 113.1570, 23.0360],
    ['佛山市顺德区', '佛山', 113.2930, 22.8050], ['佛山市三水区', '佛山', 112.8970, 23.1560],
    ['佛山市高明区', '佛山', 112.8930, 22.8990],
    ['深圳市福田区', '深圳', 114.0550, 22.5210], ['深圳市罗湖区', '深圳', 114.1310, 22.5480],
    ['深圳市南山区', '深圳', 113.9300, 22.5330], ['深圳市宝安区', '深圳', 113.8840, 22.5550],
    ['深圳市龙岗区', '深圳', 114.2460, 22.7200],
    ['东莞市', '东莞', 113.7510, 23.0200], ['中山市', '中山', 113.3920, 22.5170],
    ['珠海市', '珠海', 113.5530, 22.2250], ['惠州市', '惠州', 114.4120, 23.0790],
    ['江门市', '江门', 113.0810, 22.5790], ['肇庆市', '肇庆', 112.4650, 23.0470],
    ['北京市', '北京', 116.4070, 39.9040], ['上海市', '上海', 121.4730, 31.2300],
    ['天津市', '天津', 117.2000, 39.0840], ['重庆市', '重庆', 106.5510, 29.5630],
    ['成都市', '成都', 104.0660, 30.5720], ['杭州市', '杭州', 120.1550, 30.2740],
    ['南京市', '南京', 118.7970, 32.0600], ['苏州市', '苏州', 120.5850, 31.2990],
    ['武汉市', '武汉', 114.3050, 30.5930], ['长沙市', '长沙', 112.9380, 28.2280],
    ['郑州市', '郑州', 113.6250, 34.7460], ['西安市', '西安', 108.9480, 34.2630],
    ['济南市', '济南', 117.1200, 36.6510], ['青岛市', '青岛', 120.3830, 36.0670],
    ['沈阳市', '沈阳', 123.4290, 41.7960], ['大连市', '大连', 121.6150, 38.9140],
    ['哈尔滨市', '哈尔滨', 126.5340, 45.8030], ['长春市', '长春', 125.3240, 43.8870],
    ['石家庄市', '石家庄', 114.5140, 38.0420], ['太原市', '太原', 112.5490, 37.8570],
    ['呼和浩特市', '呼和浩特', 111.6700, 40.8180], ['合肥市', '合肥', 117.2270, 31.8200],
    ['福州市', '福州', 119.2960, 26.0740], ['厦门市', '厦门', 118.0890, 24.4790],
    ['南昌市', '南昌', 115.8580, 28.6820], ['南宁市', '南宁', 108.3660, 22.8170],
    ['南宁市青秀区', '南宁', 108.4940, 22.7860], ['南宁市兴宁区', '南宁', 108.3660, 22.8600],
    ['南宁市江南区', '南宁', 108.2730, 22.7810], ['南宁市西乡塘区', '南宁', 108.3060, 22.8330],
    ['南宁市良庆区', '南宁', 108.3930, 22.7440], ['南宁市邕宁区', '南宁', 108.4870, 22.7580],
    ['南宁市武鸣区', '南宁', 108.2740, 23.1580],
    ['柳州市', '柳州', 109.4150, 24.3250], ['桂林市', '桂林', 110.2900, 25.2740],
    ['北海市', '北海', 109.1200, 21.4810], ['玉林市', '玉林', 110.1550, 22.6310],
    ['梧州市', '梧州', 111.2790, 23.4770], ['钦州市', '钦州', 108.6540, 21.9800],
    ['贵港市', '贵港', 109.5980, 23.1110], ['百色市', '百色', 106.6160, 23.9020],
    ['海口市', '海口', 110.1990, 20.0440], ['贵阳市', '贵阳', 106.6300, 26.6470],
    ['昆明市', '昆明', 102.8330, 24.8800], ['拉萨市', '拉萨', 91.1140, 29.6450],
    ['兰州市', '兰州', 103.8340, 36.0610], ['西宁市', '西宁', 101.7780, 36.6170],
    ['银川市', '银川', 106.2300, 38.4870], ['乌鲁木齐市', '乌鲁木齐', 87.6170, 43.7920],
    ['香港特别行政区', '香港', 114.1690, 22.3190], ['澳门特别行政区', '澳门', 113.5490, 22.1990],
    ['台北市', '台北', 121.5650, 25.0330]
  ]

  function searchPlaces(q) {
    const k = String(q || '').trim()
    if (!k) return []
    return PLACES.filter(function (x) {
      return x[0].indexOf(k) >= 0 || x[1].indexOf(k) >= 0
    }).slice(0, 8)
  }

  const CITY_POINTS = [
    { name: '广州', lng: 113.264, lat: 23.129 },
    { name: '佛山', lng: 113.122, lat: 23.028 },
    { name: '深圳', lng: 114.057, lat: 22.543 },
    { name: '东莞', lng: 113.751, lat: 23.020 },
    { name: '南宁', lng: 108.366, lat: 22.817 },
    { name: '长沙', lng: 112.938, lat: 28.228 },
    { name: '武汉', lng: 114.305, lat: 30.593 },
    { name: '上海', lng: 121.473, lat: 31.230 },
    { name: '杭州', lng: 120.155, lat: 30.274 },
    { name: '北京', lng: 116.407, lat: 39.904 },
    { name: '成都', lng: 104.066, lat: 30.572 },
    { name: '西安', lng: 108.948, lat: 34.263 }
  ]

  function loadLeaflet() {
    if (window.L) return Promise.resolve(window.L)
    if (window.__leafletLoading) return window.__leafletLoading
    window.__leafletLoading = new Promise(function (resolve, reject) {
      const css = document.createElement('link')
      css.rel = 'stylesheet'
      css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      document.head.appendChild(css)
      const js = document.createElement('script')
      js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      js.onload = function () { resolve(window.L) }
      js.onerror = function () { reject(new Error('地图组件加载失败')) }
      document.head.appendChild(js)
    })
    return window.__leafletLoading
  }

  function nearestCity(lng, lat) {
    let best = CITY_POINTS[0], bd = Infinity
    CITY_POINTS.forEach(function (c) {
      const d = Math.pow(c.lng - lng, 2) + Math.pow(c.lat - lat, 2)
      if (d < bd) { bd = d; best = c }
    })
    return best
  }

  function openGeoPicker() {
    saveDraft()
    window.__geoReturn = FORM_CTX ? { key: FORM_CTX.key, idx: FORM_CTX.idx } : null
    FORM_CTX = null
    window.__picked = null
    openModal('地图选点',
      '<div style="display:flex;gap:8px;margin-bottom:8px">' +
      '<input class="input" id="geoQuery" placeholder="搜索城市或区县，例如：南宁 / 天河区" autocomplete="off">' +
      '<button class="btn" type="button" data-act="geo-search">搜索</button></div>' +
      '<div id="geoResults" style="margin-bottom:8px"></div>' +
      '<div id="pickMap" style="height:300px;border-radius:8px;overflow:hidden;background:#eef2f0"></div>' +
      '<div id="pickInfo" style="margin-top:10px;font-size:12.5px;color:#4a5160;line-height:1.7">' +
      '搜索地址后地图会自动定位，也可以直接点地图或拖动标记微调。</div>',
      '<button class="btn" data-act="geo-back">返回</button>' +
      '<button class="btn primary" data-act="confirm-geo">使用这个位置</button>')
    setTimeout(function () {
      loadLeaflet().then(function (L) {
        const start = [23.129, 113.264]
        const map = L.map('pickMap').setView(start, 5)
        L.tileLayer(AMAP_TILE, AMAP_OPTS).addTo(map)
        const marker = L.marker(start, { draggable: true }).addTo(map)
        function update(lat, lng, place) {
          marker.setLatLng([lat, lng])
          const city = nearestCity(lng, lat)
          window.__picked = { lat: lat.toFixed(6), lng: lng.toFixed(6), city: city.name, place: place || '' }
          const info = $('#pickInfo')
          if (info) info.innerHTML = '已选：<b>' + (place || city.name) + '</b> · 纬度 ' +
            lat.toFixed(6) + ' · 经度 ' + lng.toFixed(6)
        }
        window.__pickUpdate = update
        map.on('click', function (e) { update(e.latlng.lat, e.latlng.lng) })
        marker.on('dragend', function () { const q = marker.getLatLng(); update(q.lat, q.lng) })
        window.__pickMap = map
        setTimeout(function () { map.invalidateSize() }, 150)
        const q = $('#geoQuery')
        if (q) q.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') { e.preventDefault(); geoSearch() }
        })
      }).catch(function () {
        const box = $('#pickMap')
        if (box) box.innerHTML = '<div style="padding:24px;color:#8b93a1;font-size:13px;line-height:1.9">' +
          '地图组件需要联网加载，当前不可用。<br>可以直接填写下面的经纬度，或稍后重试。</div>'
      })
    }, 0)
  }

  function geoSearch() {
    const q = $('#geoQuery')
    const box = $('#geoResults')
    if (!q || !box) return
    const list = searchPlaces(q.value)
    if (!list.length) {
      box.innerHTML = '<div style="color:#8b93a1;font-size:12.5px;padding:4px 2px">' +
        '没有匹配的城市或区县。可以直接在地图上点选，或换个关键词。</div>'
      return
    }
    box.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:6px">' + list.map(function (x) {
      return '<button class="btn sm" type="button" data-act="geo-pick" data-name="' + esc(x[0]) +
        '" data-city="' + esc(x[1]) + '" data-lng="' + x[2] + '" data-lat="' + x[3] + '">' + esc(x[0]) + '</button>'
    }).join('') + '</div>'
    decorateTips()
  }

  function backToForm() {
    const back = window.__geoReturn
    if (back && MODULES[back.key]) openForm(back.key, back.idx)
    else closeModal()
  }

  function confirmGeo() {
    const p = window.__picked
    if (!p) { toast('请先在地图上点一个位置'); return }
    const back = window.__geoReturn
    if (back && MODULES[back.key]) {
      const draft = readDraft()
      if (draft) {
        draft.values.lng = p.lng
        draft.values.lat = p.lat
        if (!draft.values.address) draft.values.address = p.place || p.city
        if (!draft.values.region) draft.values.region = p.city
        try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)) } catch (e) {}
      }
      window.__geoReturn = null
      openForm(back.key, back.idx)
      toast('已选点：' + p.city)
      return
    }
    if ($('#f_lng')) $('#f_lng').value = p.lng
    if ($('#f_lat')) $('#f_lat').value = p.lat
    closeModal()
    toast('已选点：' + p.city)
  }

  function downloadText(filename, text, mime) {
    const blob = new Blob(['\ufeff' + text], { type: mime || 'text/plain;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(function () { URL.revokeObjectURL(a.href) }, 1000)
  }

  function exportMapCSV() {
    const lines = [['门店', '编码', '区域', '地址', '经度', '纬度'].join(',')]
    D.stores.forEach(function (x) {
      lines.push([x.name, x.code, x.region || '', x.address || '', x.lng || '', x.lat || '']
        .map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"' }).join(','))
    })
    downloadText('门店坐标-' + new Date().toISOString().slice(0, 10) + '.csv', lines.join('\n'), 'text/csv;charset=utf-8')
    toast('已导出门店坐标 CSV')
  }

  function exportMapPage() {
    const pts = D.stores
      .filter(function (x) { return x.lng && x.lat && !isNaN(parseFloat(x.lng)) })
      .map(function (x) {
        return { name: x.name, region: x.region || '', address: x.address || '', lng: parseFloat(x.lng), lat: parseFloat(x.lat) }
      })
    const html = '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">' +
      '<title>' + esc(D.org.name || '门店地图') + ' · 门店分布</title>' +
      '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">' +
      '<style>body{margin:0;font:14px -apple-system,"PingFang SC",sans-serif}#map{height:100vh}' +
      '.head{position:absolute;z-index:999;left:16px;top:16px;background:#fff;padding:10px 16px;border-radius:10px;' +
      'box-shadow:0 6px 20px rgba(0,0,0,.12)}h1{margin:0;font-size:16px;color:#17352a}</style></head><body>' +
      '<div class="head"><h1>' + esc(D.org.name || '门店地图') + ' · 门店分布</h1>' +
      '<div style="color:#8b93a1;font-size:12px;margin-top:4px">共 ' + pts.length + ' 家门店 · ' +
      new Date().toISOString().slice(0, 10) + '</div></div><div id="map"></div>' +
      '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"><\/script><script>' +
      'var pts=' + JSON.stringify(pts) + ';' +
      'var m=L.map("map").setView([23.13,113.26],5);' +
      'L.tileLayer("https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",{subdomains:["1","2","3","4"],maxZoom:18,attribution:"© 高德地图"}).addTo(m);' +
      'pts.forEach(function(p){L.marker([p.lat,p.lng]).addTo(m).bindPopup("<b>"+p.name+"</b><br>"+p.region+"<br>"+p.address)});' +
      'if(pts.length>1){m.fitBounds(pts.map(function(p){return [p.lat,p.lng]}),{padding:[40,40]})}' +
      '<\/script></body></html>'
    downloadText('门店地图-' + new Date().toISOString().slice(0, 10) + '.html', html, 'text/html;charset=utf-8')
    toast('已导出地图展示页，双击即可打开')
  }

  function pageStoreMap() {
    const regions = ['全部'].concat(Array.from(new Set(D.stores.map(function (x) { return x.region || '未设置' }))))
    const filter = '<select class="select" id="mapRegion" data-act="map-region">' +
      regions.map(function (r) { return '<option' + (state.mapRegion === r ? ' selected' : '') + '>' + esc(r) + '</option>' }).join('') +
      '</select>' +
      '<span style="color:#8b93a1;font-size:12px;margin-left:auto">共 ' + D.stores.length + ' 家门店，' +
      D.stores.filter(function (x) { return x.lng && x.lat }).length + ' 家已定位</span>'
    setTimeout(initStoreMap, 0)
    return card('门店地图', '按区域查看门店分布 · 可导出展示',
      '<button class="btn" data-act="export-map">导出坐标 CSV</button>' +
      '<button class="btn primary" data-act="export-map-page">导出展示页</button>',
      filterBar(filter) +
      '<div id="storeMap" style="height:480px;border-radius:10px;overflow:hidden;background:#eef2f0"></div>' +
      '<div style="padding:10px 18px;color:#8b93a1;font-size:11.5px">地图 © 高德地图 · 需要联网加载</div>')
  }

  function initStoreMap() {
    const box = $('#storeMap')
    if (!box) return
    loadLeaflet().then(function (L) {
      if (window.__storeMap) { try { window.__storeMap.remove() } catch (e) {} window.__storeMap = null }
      const map = L.map('storeMap').setView([23.13, 113.26], 5)
      L.tileLayer(AMAP_TILE, AMAP_OPTS).addTo(map)
      const list = D.stores.filter(function (x) {
        return x.lng && x.lat && !isNaN(parseFloat(x.lng)) &&
          (state.mapRegion === '全部' || (x.region || '未设置') === state.mapRegion)
      })
      list.forEach(function (x) {
        L.marker([parseFloat(x.lat), parseFloat(x.lng)]).addTo(map)
          .bindPopup('<b>' + esc(x.name) + '</b><br>' + esc(x.region || '') + ' · ' + esc(x.manager || '') +
            '<br>' + esc(x.address || '未填写地址'))
      })
      if (list.length > 1) {
        map.fitBounds(list.map(function (x) { return [parseFloat(x.lat), parseFloat(x.lng)] }), { padding: [40, 40] })
      } else if (list.length === 1) {
        map.setView([parseFloat(list[0].lat), parseFloat(list[0].lng)], 12)
      }
      window.__storeMap = map
      setTimeout(function () { map.invalidateSize() }, 150)
    }).catch(function () {
      box.innerHTML = '<div style="padding:28px;color:#8b93a1;font-size:13px;line-height:1.9">' +
        '地图组件需要联网加载，当前不可用。<br>门店坐标仍可导出 CSV。</div>'
    })
  }

  function resetDemo() {
    if (!window.confirm('确定清空所有业务数据，从零开始？本地改动会丢失。')) return
    try { localStorage.removeItem(LS_KEY) } catch (e) {}
    location.reload()
  }

  function loadSeed() {
    if (!window.confirm('载入完整演示数据？会覆盖当前数据。')) return
    try { localStorage.setItem(LS_KEY, JSON.stringify(window.SEED)) } catch (e) {}
    location.reload()
  }

  const MODULES = {
    boms: {
      name: '成本卡', list: () => D.boms,
      fields: [
        { k: 'code', label: '成本卡编码', ph: 'B006', required: true },
        { k: 'dish', label: '菜品 / 半成品', type: 'select', options: () => D.dishes.length ? D.dishes.map(d => d.name) : ['请先到菜品档案新建菜品'] },
        { k: 'scope', label: '范围', type: 'select', options: ['集团版', '门店版', '半成品'] },
        { k: 'version', label: '版本', ph: 'v1' },
        { k: 'cost', label: '成本（元）', type: 'number', ph: '0.00' },
        { k: 'rate', label: '成本率', ph: '28.5%' },
        { k: 'effective', label: '生效日', type: 'date' },
        { k: 'status', label: '状态', type: 'select', options: ['生效', '待审批', '停用'] }
      ],
      cells: b => [
        '<span class="name">' + esc(b.dish) + '</span><br><span style="color:#8b93a1;font-size:11px">' + esc(b.code) + '</span>',
        '<span class="tag ' + (b.scope === '门店版' ? 'warn' : (b.scope === '半成品' ? 'blue' : '')) + '">' + esc(b.scope) + '</span>',
        esc(b.version), esc(b.cost), esc(b.rate), esc(b.effective), tag(b.status)
      ],
      extraRowOps: o => '<button class="btn sm primary" data-act="bom-view" data-code="' + esc(o.code) + '">成本卡</button>'
    },
    dishes: {
      name: '菜品', list: () => D.dishes,
      fields: [
        { k: 'code', label: '菜品编码', ph: 'D008', required: true },
        { k: 'name', label: '菜品名称', required: true },
        { k: 'cat', label: '分类', ph: '煲仔饭' },
        { k: 'price', label: '售价（元）', type: 'number' },
        { k: 'cost', label: '成本（元）', type: 'number' },
        { k: 'rate', label: '成本率', ph: '—' },
        { k: 'sales', label: '月销量', type: 'number' },
        { k: 'status', label: '状态', type: 'select', options: ['在售', '停售'] }
      ],
      cells: d => [
        '<span class="name">' + esc(d.name) + '</span><br><span style="color:#8b93a1;font-size:11px">' + esc(d.code) + '</span>',
        esc(d.cat), esc(d.price), esc(d.cost),
        d.rate === '—' ? '<span class="tag danger">缺 BOM</span>' : esc(d.rate),
        fmt(d.sales), tag(d.status)
      ]
    },
    stores: {
      name: '门店', list: () => D.stores,
      fields: [
        { k: 'code', label: '门店编码', ph: 'GZ013', required: true },
        { k: 'name', label: '门店名称', required: true },
        { k: 'region', label: '区域', ph: '例如：广州' },
        { k: 'geo', label: '地址与地图', type: 'geo' },
        { k: 'type', label: '类型', type: 'select', options: ['直营', '加盟'] },
        { k: 'manager', label: '店长' },
        { k: 'seats', label: '座位数', type: 'number' },
        { k: 'revenue', label: '本月营业额' },
        { k: 'rate', label: '成本率', ph: '30.0%' },
        { k: 'status', label: '状态', type: 'select', options: ['营业中', '筹备中'] },
        { k: 'todo', label: '待办数', type: 'number' }
      ],
      cells: s => [
        '<span class="name">' + esc(s.name) + '</span><br><span style="color:#8b93a1;font-size:11px">' + esc(s.code) + '</span>',
        esc(s.region),
        '<span class="tag ' + (s.type === '直营' ? 'blue' : '') + '">' + esc(s.type) + '</span>',
        esc(s.manager), esc(s.seats), '<span class="strong">' + esc(s.revenue) + '</span>', esc(s.rate),
        '<span class="dot ' + (s.status === '营业中' ? 'ok' : 'warn') + '"></span>' + esc(s.status),
        s.todo ? '<span class="tag warn">' + esc(s.todo) + '</span>' : '—'
      ],
      extraRowOps: (o, idx) => '<button class="btn sm" data-act="store" data-code="' + esc(o.code) + '">详情</button>'
    },
    suppliers: {
      name: '供应商', list: () => D.suppliers,
      fields: [
        { k: 'code', label: '编码', ph: 'S006', required: true },
        { k: 'name', label: '供应商名称', required: true },
        { k: 'type', label: '类型', type: 'select', options: ['内部', '食材', '粮油', '包材', '清洁'] },
        { k: 'settle', label: '结算方式', ph: '月结 30 天' },
        { k: 'credit', label: '账期（天）', type: 'number' },
        { k: 'score', label: '评分', type: 'number' },
        { k: 'status', label: '状态', type: 'select', options: ['合作中', '暂停'] }
      ],
      cells: s => [
        '<span class="name">' + esc(s.name) + '</span><br><span style="color:#8b93a1;font-size:11px">' + esc(s.code) + '</span>',
        '<span class="tag ' + (s.type === '内部' ? 'blue' : '') + '">' + esc(s.type) + '</span>',
        esc(s.settle), esc(s.credit) + ' 天',
        '<span class="strong">' + esc(s.score) + '</span>', tag(s.status)
      ]
    },
    plans: {
      name: '采购计划', list: () => D.plans,
      fields: [
        { k: 'no', label: '计划单号', ph: 'PP2026121003', required: true },
        { k: 'store', label: '门店', required: true },
        { k: 'items', label: '品项数', type: 'number' },
        { k: 'amount', label: '金额', ph: '1,200.00' },
        { k: 'status', label: '状态', type: 'select', options: ['待审核', '已审核', '已驳回'] },
        { k: 'time', label: '提交时间', ph: '今天 21:08' }
      ],
      cells: p => [
        '<span class="name">' + esc(p.no) + '</span>', esc(p.store), esc(p.items),
        '<span class="strong">' + esc(p.amount) + '</span>', tag(p.status), esc(p.time)
      ],
      extraRowOps: (o, idx) => o.status === '待审核'
        ? '<button class="btn sm primary" data-act="set-status" data-mod="plans" data-idx="' + idx + '" data-status="已审核" data-next="已审核，进入分派">审核</button>'
        : ''
    },
    stocktakes: {
      name: '盘点单', list: () => D.stocktakes,
      fields: [
        { k: 'no', label: '盘点单号', ph: 'ST2026121001', required: true },
        { k: 'store', label: '门店', required: true },
        { k: 'wh', label: '仓库', type: 'select', options: ['原料仓', '包材仓'] },
        { k: 'type', label: '类型', type: 'select', options: ['月度全盘', '循环盘点'] },
        { k: 'diff', label: '差异金额', ph: '0.00' },
        { k: 'status', label: '状态', type: 'select', options: ['待审核', '已完成', '差异待复盘'] }
      ],
      cells: s => [esc(s.no), esc(s.store), esc(s.wh), esc(s.type),
        '<span class="strong">' + esc(s.diff) + '</span>', tag(s.status)]
    },
    transfers: {
      name: '调拨单', list: () => D.transfers,
      fields: [
        { k: 'no', label: '调拨单号', ph: 'TR2026121001', required: true },
        { k: 'from', label: '调出方', required: true },
        { k: 'to', label: '调入方', required: true },
        { k: 'items', label: '品项数', type: 'number' },
        { k: 'status', label: '状态', type: 'select', options: ['在途', '已签收'] },
        { k: 'time', label: '时间', ph: '12-10 08:20' }
      ],
      cells: t => [esc(t.no), esc(t.from) + ' → ' + esc(t.to), esc(t.items), tag(t.status), esc(t.time)]
    },
    expenses: {
      name: '费用报销', list: () => D.expenses,
      fields: [
        { k: 'no', label: '单号', ph: 'FY2026121001', required: true },
        { k: 'store', label: '门店', required: true },
        { k: 'reason', label: '事由', required: true },
        { k: 'cat', label: '类别', ph: '设备采购、维修' },
        { k: 'amount', label: '金额', ph: '800.00' },
        { k: 'status', label: '状态', type: 'select', options: ['待审批', '已通过', '已驳回'] },
        { k: 'who', label: '申请人' },
        { k: 'time', label: '日期', ph: '12-10' }
      ],
      cells: e => [esc(e.no), esc(e.store), esc(e.reason), esc(e.cat),
        '<span class="strong">' + esc(e.amount) + '</span>', tag(e.status), esc(e.who), esc(e.time)],
      extraRowOps: (o, idx) => o.status === '待审批'
        ? '<button class="btn sm primary" data-act="set-status" data-mod="expenses" data-idx="' + idx + '" data-status="已通过" data-next="已通过">通过</button>' +
          '<button class="btn sm" data-act="set-status" data-mod="expenses" data-idx="' + idx + '" data-status="已驳回" data-next="已驳回">驳回</button>'
        : ''
    },
    staff: {
      name: '员工', list: () => D.staff,
      fields: [
        { k: 'code', label: '工号', ph: 'E030', required: true },
        { k: 'name', label: '姓名', required: true },
        { k: 'store', label: '门店', required: true },
        { k: 'role', label: '岗位', ph: '服务员' },
        { k: 'join', label: '入职日期', type: 'date' },
        { k: 'status', label: '状态', type: 'select', options: ['在职', '试用期', '离职'] }
      ],
      cells: s => [esc(s.code), '<span class="name">' + esc(s.name) + '</span>', esc(s.store),
        esc(s.role), esc(s.join), tag(s.status)]
    },
    members: {
      name: '会员', list: () => D.members,
      fields: [
        { k: 'name', label: '姓名', required: true },
        { k: 'phone', label: '手机号', ph: '138****0000' },
        { k: 'level', label: '等级', type: 'select', options: ['金卡', '银卡', '普卡'] },
        { k: 'balance', label: '储值余额', ph: '0' },
        { k: 'last', label: '最近到店', ph: '今天 12:20' },
        { k: 'store', label: '所属门店' }
      ],
      cells: m => ['<span class="name">' + esc(m.name) + '</span>', esc(m.phone),
        '<span class="tag ' + (m.level === '金卡' ? 'warn' : (m.level === '银卡' ? 'blue' : '')) + '">' + esc(m.level) + '</span>',
        '<span class="strong">' + esc(m.balance) + '</span>', esc(m.last), esc(m.store)]
    },
    quizzes: {
      name: '题库', list: () => D.quizzes,
      fields: [
        { k: 'name', label: '题库名称', required: true },
        { k: 'count', label: '题目数', type: 'number' },
        { k: 'scope', label: '适用范围', ph: '月度考核' },
        { k: 'updated', label: '更新时间', type: 'date' }
      ],
      cells: q => ['<span class="name">' + esc(q.name) + '</span>', esc(q.count) + ' 题', esc(q.scope), esc(q.updated)]
    },
    docs: {
      name: '资料', list: () => D.docs,
      fields: [
        { k: 'title', label: '资料标题', required: true },
        { k: 'cat', label: '分类', type: 'select', options: ['安全', '产品', '运营', '人事'] },
        { k: 'version', label: '版本', ph: 'v1' },
        { k: 'read', label: '阅读率', ph: '0%' },
        { k: 'updated', label: '更新时间', type: 'date' }
      ],
      cells: d => ['<span class="name">' + esc(d.title) + '</span>',
        '<span class="tag ' + (d.cat === '安全' ? 'warn' : (d.cat === '产品' ? 'blue' : '')) + '">' + esc(d.cat) + '</span>',
        esc(d.version), esc(d.read), esc(d.updated)]
    },
    contracts: {
      name: '合同', list: () => D.contracts,
      fields: [
        { k: 'name', label: '员工', required: true },
        { k: 'store', label: '门店' },
        { k: 'contract', label: '合同到期日', type: 'date' },
        { k: 'health', label: '健康证到期日', type: 'date' },
        { k: 'status', label: '状态', type: 'select', options: ['正常', '30 天内到期', '7 天内到期', '已过期'] }
      ],
      cells: c => ['<span class="name">' + esc(c.name) + '</span>', esc(c.store), esc(c.contract), esc(c.health), tag(c.status)]
    },
    campaigns: {
      name: '活动', list: () => D.campaigns,
      fields: [
        { k: 'name', label: '活动名称', required: true },
        { k: 'type', label: '类型', type: 'select', options: ['满减', '会员价', '券', '团购'] },
        { k: 'period', label: '活动期', ph: '12-10 ~ 12-12' },
        { k: 'used', label: '核销量' },
        { k: 'revenue', label: '带动营业额' },
        { k: 'roi', label: 'ROI' }
      ],
      cells: c => ['<span class="name">' + esc(c.name) + '</span>',
        '<span class="tag blue">' + esc(c.type) + '</span>', esc(c.period), esc(c.used), esc(c.revenue), esc(c.roi)]
    },
    approvals: {
      name: '审批流程', list: () => D.approvals,
      fields: [
        { k: 'name', label: '流程名称', required: true },
        { k: 'doc', label: '适用单据', ph: '采购订单' },
        { k: 'cond', label: '触发条件', ph: '金额 > 5,000' },
        { k: 'approver', label: '审批人', ph: '区域经理 → 财务' },
        { k: 'status', label: '状态', type: 'select', options: ['启用', '停用'] }
      ],
      cells: a => ['<span class="strong">' + esc(a.name) + '</span>', esc(a.doc), esc(a.cond), esc(a.approver), tag(a.status)]
    },
    roles: {
      name: '角色', list: () => D.roles,
      fields: [
        { k: 'name', label: '角色名称', required: true },
        { k: 'scope', label: '数据范围', ph: '全部数据' },
        { k: 'perms', label: '功能权限', ph: '审批、查看' }
      ],
      cells: r => ['<span class="name">' + esc(r.name) + '</span>', esc(r.scope), esc(r.perms)]
    }
  }

  function rowOps(key, o) {
    const mod = MODULES[key]
    const idx = mod.list().indexOf(o)
    return (mod.extraRowOps ? mod.extraRowOps(o, idx) : '') +
      '<button class="btn sm" data-act="edit" data-mod="' + key + '" data-idx="' + idx + '">编辑</button>' +
      '<button class="btn sm" data-act="del" data-mod="' + key + '" data-idx="' + idx + '">删除</button>'
  }

  function crudCard(key, title, sub, filters, cols, list, numCols, extraActions) {
    const mod = MODULES[key]
    const rows = list.map(o => mod.cells(o).concat([rowOps(key, o)]))
    const actions = (extraActions || '') +
      '<button class="btn" data-act="export" data-mod="' + key + '">导出</button>' +
      '<button class="btn primary" data-act="new" data-mod="' + key + '">新建' + mod.name + '</button>'
    return card(title, sub, actions, (filters ? filterBar(filters) : '') +
      table(cols.concat(['操作']), rows, numCols))
  }

  function collectValues(mod, rec) {
    const o = {}
    mod.fields.forEach(function (f) {
      if (f.type === 'geo') {
        o.address = rec.address == null ? '' : String(rec.address)
        o.lng = rec.lng == null ? '' : String(rec.lng)
        o.lat = rec.lat == null ? '' : String(rec.lat)
      } else {
        o[f.k] = rec[f.k] == null ? '' : String(rec[f.k])
      }
    })
    return o
  }

  function collectForm(mod) {
    const o = {}
    mod.fields.forEach(function (f) {
      if (f.type === 'geo') {
        o.address = $('#f_address') ? $('#f_address').value : ''
        o.lng = $('#f_lng') ? $('#f_lng').value : ''
        o.lat = $('#f_lat') ? $('#f_lat').value : ''
      } else {
        const el = $('#f_' + f.k)
        o[f.k] = el ? el.value : ''
      }
    })
    return o
  }

  function readDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      return raw ? JSON.parse(raw) : null
    } catch (e) { return null }
  }

  function saveDraft() {
    if (!FORM_CTX) return
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({
        key: FORM_CTX.key,
        idx: FORM_CTX.idx,
        values: collectForm(MODULES[FORM_CTX.key])
      }))
    } catch (e) {}
  }

  function clearDraft() {
    try { localStorage.removeItem(DRAFT_KEY) } catch (e) {}
  }

  function formDirty() {
    if (!FORM_CTX) return false
    if (FORM_CTX.fromDraft) return true
    const mod = MODULES[FORM_CTX.key]
    return JSON.stringify(collectForm(mod)) !== JSON.stringify(FORM_CTX.initial)
  }

  function tryCloseModal() {
    if (FORM_CTX && formDirty()) {
      if (!window.confirm('表单还没保存，确定放弃填写？')) return false
    }
    clearDraft()
    FORM_CTX = null
    closeModal()
    return true
  }

  function openForm(key, idx) {
    const mod = MODULES[key]
    const rec = Object.assign({}, idx >= 0 ? mod.list()[idx] : {})
    const draft = readDraft()
    const fromDraft = !!(draft && draft.key === key && draft.idx === idx)
    if (fromDraft) Object.assign(rec, draft.values)
    const body = mod.fields.map(f => {
      const v = rec[f.k] != null ? rec[f.k] : ''
      let input
      if (f.type === 'select') {
        const opts = typeof f.options === 'function' ? f.options() : f.options
        input = '<select class="input" id="f_' + f.k + '">' +
          opts.map(o => '<option' + (String(v) === o ? ' selected' : '') + '>' + o + '</option>').join('') + '</select>'
      } else if (f.type === 'geo') {
        input = '<div style="display:flex;gap:8px;align-items:center">' +
          '<input class="input" id="f_address" value="' + esc(rec.address || '') + '" placeholder="详细地址，例如：广州市天河区天河路 385 号">' +
          '<button class="btn sm" type="button" data-act="pick-geo">地图选点</button></div>' +
          '<div style="display:flex;gap:8px;margin-top:6px">' +
          '<input class="input" id="f_lng" value="' + esc(rec.lng || '') + '" placeholder="经度，如 113.324">' +
          '<input class="input" id="f_lat" value="' + esc(rec.lat || '') + '" placeholder="纬度，如 23.135">' +
          '</div>'
      } else {
        const t = f.type === 'number' ? 'number' : (f.type === 'date' ? 'date' : 'text')
        input = '<input class="input" id="f_' + f.k + '" type="' + t + '" value="' + esc(v) + '" placeholder="' + esc(f.ph || '') + '">'
      }
      const tag = f.type === 'geo' ? 'div' : 'label'
      return '<' + tag + ' class="field"><span>' + f.label +
        (f.required ? ' <b style="color:#bb2d22">*</b>' : '') + '</span>' + input + '</' + tag + '>'
    }).join('')
    openModal((idx >= 0 ? '编辑' : '新建') + mod.name,
      '<div class="form-grid">' + body + '</div>',
      '<button class="btn" data-act="close-modal">取消</button>' +
      '<button class="btn primary" data-act="save-form" data-mod="' + key + '" data-idx="' + idx + '">保存</button>')
    FORM_CTX = { key: key, idx: idx, initial: collectValues(mod, rec), fromDraft: fromDraft }
    const mb = $('#modalBody')
    mb.oninput = saveDraft
    mb.onchange = saveDraft
    const nameEl = $('#f_' + (mod.fields[0] && mod.fields[0].k))
    if (nameEl) setTimeout(function () { try { nameEl.focus() } catch (e) {} }, 30)
  }

  function saveForm(key, idx) {
    const mod = MODULES[key]
    const list = mod.list()
    const rec = idx >= 0 ? list[idx] : {}
    const vals = collectForm(mod)
    for (const f of mod.fields) {
      if (f.type === 'geo') {
        rec.address = vals.address.trim()
        rec.lng = vals.lng.trim()
        rec.lat = vals.lat.trim()
        continue
      }
      const val = (vals[f.k] || '').trim()
      if (f.required && !val) { toast('请填写：' + f.label); return }
      rec[f.k] = f.type === 'number' && val !== '' ? Number(val) : val
    }
    if (idx < 0) list.unshift(rec)
    persist()
    clearDraft()
    FORM_CTX = null
    closeModal()
    render()
    toast((idx >= 0 ? '已保存：' : '已新建：') + (rec.dish || rec.name || rec.title || rec.no || mod.name))
  }

  function delRec(key, idx) {
    const mod = MODULES[key]
    const list = mod.list()
    const o = list[idx]
    const label = o.dish || o.name || o.title || o.no || o.code || mod.name
    if (!window.confirm('确定删除「' + label + '」？')) return
    list.splice(idx, 1)
    persist()
    render()
    toast('已删除：' + label)
  }

  function setStatus(key, idx, status, note) {
    const o = MODULES[key].list()[idx]
    o.status = status
    persist()
    render()
    toast((o.no || o.name || MODULES[key].name) + '：' + (note || status))
  }

  function setListStatus(listName, idx, status, note) {
    const list = D[listName]
    if (!list || !list[idx]) return
    list[idx].status = status
    persist()
    render()
    toast(note || ('已更新为：' + status))
  }

  function exportTable(name) {
    const tb = document.querySelector('#view table')
    if (!tb) { toast('当前页面没有表格'); return }
    const rows = Array.prototype.map.call(tb.querySelectorAll('tr'), function (tr) {
      return Array.prototype.map.call(tr.querySelectorAll('th,td'), function (c) {
        return '"' + c.innerText.replace(/\s+/g, ' ').trim().replace(/"/g, '""') + '"'
      }).join(',')
    })
    downloadText((name || '表格') + '-' + todayStr(0) + '.csv', rows.join('\n'), 'text/csv;charset=utf-8')
    toast('已导出 ' + (name || '表格') + '.csv')
  }

  function showRecord(title, pairs, extraFoot) {
    openDrawer(title,
      pairs.map(function (x) {
        return '<div class="kv"><span class="k">' + esc(x[0]) + '</span><span class="v">' + esc(x[1]) + '</span></div>'
      }).join(''),
      '<button class="btn" data-act="close-drawer">关闭</button>' + (extraFoot || ''))
  }

  function detailOrder(idx) {
    const o = D.orders[idx]
    if (!o) return
    showRecord('采购订单 · ' + o.no, [
      ['门店', o.store], ['供应商', o.supplier], ['状态', o.status],
      ['品项', o.items + ' 项'], ['金额', o.amount + ' 元'],
      ['提交时间', o.time], ['是否推 ERP', o.erp ? '已推送' : '未推送']
    ])
  }

  function detailRevenue(idx) {
    const r = D.revenueDays[idx]
    if (!r) return
    const kv = (k, v) => '<div class="kv"><span class="k">' + k + '</span><span class="v">' + esc(v == null || v === '' ? '—' : v) + '</span></div>'
    let html = '<div class="section-title">日报表汇总</div>' +
      kv('营业日期 / 天气', r.date + ' · ' + (r.weather || '—')) +
      kv('折前产品总收入', r.gross || '—') +
      kv('产品实收营业额', r.net || r.revenue) +
      kv('现金总收入', r.cashTotal || '—') +
      '<div class="section-title">基本信息</div>' +
      kv('账单数', r.bills != null ? r.bills : '—') +
      kv('账单均价', r.avgBill || '—') +
      kv('来客数', r.guests) +
      kv('客单价', r.avgGuest || '—') +
      kv('免单金额', r.free || '—') +
      kv('折扣金额', r.discount || '—') +
      kv('退单金额', r.refund || '—') +
      kv('退单数', r.refundCount != null ? r.refundCount : '—')
    if (r.pay) {
      html += '<div class="section-title">支付结构</div>' +
        kv('现金', fmt(r.pay.cash || 0)) + kv('微信', fmt(r.pay.wechat || 0)) +
        kv('支付宝', fmt(r.pay.alipay || 0)) + kv('美团团购', fmt(r.pay.meituan || 0)) +
        kv('抖音团购', fmt(r.pay.douyin || 0)) + kv('会员卡', fmt(r.pay.member || 0))
    }
    if (r.takeout) {
      html += '<div class="section-title">外卖收入</div>' +
        kv('美团外卖', (r.takeout.meituan.orders || 0) + ' 单 · ' + fmt(r.takeout.meituan.revenue || 0) + ' 元') +
        kv('淘宝外卖', (r.takeout.taobao.orders || 0) + ' 单 · ' + fmt(r.takeout.taobao.revenue || 0) + ' 元') +
        kv('京东外卖', (r.takeout.jd.orders || 0) + ' 单 · ' + fmt(r.takeout.jd.revenue || 0) + ' 元')
    }
    if (r.note) html += '<div class="section-title">备注</div><div style="color:#4a5160;font-size:13px;line-height:1.8">' + esc(r.note) + '</div>'
    if (r.photos && r.photos.length) {
      html += '<div class="section-title">图片</div>' +
        r.photos.map(function (src) { return '<img src="' + src + '" style="width:100%;border-radius:8px;margin-bottom:8px">' }).join('')
    }
    html += '<div class="kv" style="margin-top:10px"><span class="k">状态</span><span class="v">' + esc(r.status) + '</span></div>'
    openDrawer('营收日报 · ' + r.date, html,
      '<button class="btn" data-act="close-drawer">关闭</button>')
  }

  function detailInspection(idx) {
    const x = D.inspections[idx]
    if (!x) return
    showRecord('巡检记录 · ' + x.store, [
      ['检查类型', x.type], ['得分', x.score + ' 分'], ['问题数', x.issues],
      ['状态', x.status], ['日期', x.date]
    ])
  }

  function detailRecon(idx) {
    const r = D.recons[idx]
    if (!r) return
    showRecord('对账 · ' + r.supplier, [
      ['供应商', r.supplier], ['账期', r.period], ['应付金额', r.payable + ' 元'],
      ['差异', r.diff + ' 元'], ['状态', r.status], ['对账日', r.date]
    ])
  }

  function detailReport(idx) {
    const r = D.reports[idx]
    if (!r) return
    openDrawer('报表 · ' + r.name,
      '<div class="kv"><span class="k">说明</span><span class="v" style="font-weight:400">' + esc(r.desc) + '</span></div>' +
      '<div class="kv"><span class="k">分类</span><span class="v">' + esc(r.tag) + '</span></div>' +
      '<div class="empty" style="margin-top:14px">报表数据按当前门店与时间维度实时生成，点下方按钮导出。</div>',
      '<button class="btn" data-act="close-drawer">关闭</button>' +
      '<button class="btn primary" data-act="export-table" data-name="' + esc(r.name) + '">导出</button>')
  }

  function markAlertsRead() {
    D.alerts = []
    persist(); render(); toast('预警已全部标记为已读')
  }

  function dispatchAll() {
    let n = 0
    D.dispatchBoard.forEach(function (x) { if (x.status === '未分派') { x.status = '分派中'; n++ } })
    persist(); render()
    toast(n ? '已分派 ' + n + ' 条' : '没有待分派的明细')
  }

  function autoSchedule() {
    let n = 0
    D.stores.forEach(function (st) {
      const has = D.schedules.filter(function (x) { return x.store === st.name })[0]
      if (!has) {
        D.schedules.push({ store: st.name, people: 6, hours: 288, eff: '420', status: '已提交' }); n++
      } else if (has.status === '待提交') { has.status = '已提交'; n++ }
    })
    persist(); render()
    toast(n ? '已生成 ' + n + ' 家门店的排班' : '排班都已完成')
  }

  function genVouchers() {
    const period = todayStr(0).slice(0, 7)
    let n = 0
    D.stores.forEach(function (st, i) {
      const has = D.vouchers.filter(function (v) { return v.store === st.name && v.period === period })[0]
      if (!has) {
        D.vouchers.push({ period: period, store: st.name, count: 60 + i * 7, status: '待结账', time: '—' })
        n++
      }
    })
    persist(); render()
    toast(n ? '已生成 ' + period + ' 凭证 ' + n + ' 家门店' : period + ' 凭证已存在')
  }

  function inspectDispatch() {
    let n = 0
    D.stores.forEach(function (st) {
      const has = D.inspections.filter(function (x) { return x.store === st.name })[0]
      if (!has) {
        D.inspections.push({ store: st.name, type: 'QSC 巡检', score: 0, issues: 0, status: '待复查', date: todayStr(0) })
        n++
      }
    })
    persist(); render()
    toast(n ? '已下发 ' + n + ' 家门店的巡检任务' : '各门店已有巡检记录')
  }

  function stocktakeDispatch() {
    let n = 0
    D.stores.forEach(function (st, i) {
      const has = D.stocktakes.filter(function (x) { return x.store === st.name && x.status === '待审核' })[0]
      if (!has) {
        D.stocktakes.push({ no: 'ST' + todayStr(0).replace(/-/g, '') + (50 + i), store: st.name,
          wh: '原料仓', type: '月度全盘', diff: '0.00', status: '待审核' })
        n++
      }
    })
    persist(); render()
    toast(n ? '已下发 ' + n + ' 家门店的盘点任务' : '已有待审核盘点单')
  }

  function startRecon() {
    const period = todayStr(0).slice(0, 7)
    const sups = D.suppliers.length ? D.suppliers : [{ name: '中央厨房' }]
    let n = 0
    sups.forEach(function (sp) {
      const has = D.recons.filter(function (r) { return r.supplier === sp.name && r.period === period })[0]
      if (!has) {
        D.recons.push({ supplier: sp.name, period: period, payable: '0.00', diff: '0.00', status: '待确认', date: todayStr(0) })
        n++
      }
    })
    persist(); render()
    toast(n ? '已发起 ' + n + ' 家供应商对账' : '本期对账已发起')
  }

  function bomDiagnose() {
    const missing = D.dishes.filter(function (d) { return !d.hasBom })
    const rows = D.boms.map(function (b) {
      return '<div class="kv"><span class="k">' + esc(b.dish) + '</span><span class="v">' + esc(b.version) + ' · ' + esc(b.status) + '</span></div>'
    }).join('')
    openDrawer('成本卡诊断',
      '<div class="section-title">缺成本卡的菜品（' + missing.length + '）</div>' +
      (missing.length ? missing.map(function (d) {
        return '<div class="kv"><span class="k">' + esc(d.name) + '</span><span class="v" style="color:#bb2d22">缺 BOM</span></div>'
      }).join('') : '<div class="empty">所有菜品都有成本卡</div>') +
      '<div class="section-title">现有成本卡（' + D.boms.length + '）</div>' + (rows || '<div class="empty">暂无</div>'),
      '<button class="btn" data-act="close-drawer">关闭</button>' +
      (missing.length ? '<button class="btn primary" data-act="bom-autocreate">为缺失菜品建草稿卡</button>' : ''))
  }

  function bomAutoCreate() {
    let n = 0
    D.dishes.forEach(function (d, i) {
      if (d.hasBom) return
      D.boms.push({ code: 'B' + String(900 + i), dish: d.name, scope: '集团版', version: 'v1',
        cost: d.cost || '0.00', rate: d.rate || '—', effective: todayStr(0), status: '待审批' })
      d.hasBom = true
      n++
    })
    persist(); closeDrawer(); render()
    toast(n ? '已建 ' + n + ' 张草稿成本卡，待审批' : '没有需要补的菜品')
  }

  function bomImport() {
    openModal('批量导入 BOM',
      '<div style="color:#4a5160;font-size:13px;line-height:1.9">' +
      '演示环境不上传文件。可以先用这里的一键生成：为所有缺成本卡的菜品创建草稿卡（v1，待审批），' +
      '生成后可在「BOM 成本卡」里逐条编辑成本和配方。</div>',
      '<button class="btn" data-act="close-modal">取消</button>' +
      '<button class="btn primary" data-act="bom-autocreate">一键生成草稿卡</button>')
  }

  function exportModule(key) {
    const mod = MODULES[key]
    const keys = mod.fields.map(f => f.k)
    const head = mod.fields.map(f => f.label)
    const rows = mod.list().map(o => keys.map(k => {
      const v = o[k] == null ? '' : String(o[k])
      return '"' + v.replace(/"/g, '""') + '"'
    }).join(','))
    const csv = '﻿' + [head.join(',')].concat(rows).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = mod.name + '-' + new Date().toISOString().slice(0, 10) + '.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    toast('已导出 ' + mod.name + '.csv')
  }

  /* ---------------- 图表 ---------------- */
  function lineChart(values, labels) {
    if (!values || values.length < 2) {
      return '<div style="height:240px;display:flex;align-items:center;justify-content:center;color:#8b93a1;font-size:13px">' +
        '暂无趋势数据 · 录入营收后显示</div>'
    }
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
    if (!D.stores.length) {
      return '<div class="card"><div class="card-b" style="padding:40px 32px">' +
        '<div style="font-size:18px;font-weight:700;color:#17352a;margin-bottom:8px">开始使用 ' +
        (D.org.name ? esc(D.org.name) : '') + '</div>' +
        '<div style="color:#6b7a74;font-size:13.5px;line-height:1.9;max-width:640px">' +
        '系统还没有门店，所以看不到经营数据。按下面的顺序录入，首页会自动生成经营看板。</div>' +
        '<div style="margin-top:22px;display:grid;gap:12px;max-width:680px">' +
        stepRow('1', '新建门店', '填写门店编码、名称、区域、店长', 'stores', '去建门店') +
        stepRow('2', '建菜品与成本卡', '先建菜品档案，再录 BOM 成本卡', 'products', '去建菜品') +
        stepRow('3', '维护供应商', '采购、订货、对账都要用到', 'suppliers', '去建供应商') +
        stepRow('4', '录入员工', '排班、考勤、薪资的前提', 'staff', '去录员工') +
        stepRow('5', '一键生成模拟数据', '给现有门店补上营收、订单、费用，方便直接试用', 'workbench', '去生成') +
        '</div></div></div>'
    }
    const sumOf = function (name) {
      return D.revenueDays.filter(function (r) { return r.store === name })
        .reduce(function (a, r) { return a + (parseInt(String(r.revenue).replace(/,/g, ''), 10) || 0) }, 0)
    }
    const revTotal = D.stores.reduce(function (a, x) {
      return a + (parseInt(String(x.revenue || '').replace(/,/g, ''), 10) || sumOf(x.name))
    }, 0)
    const pendingCnt = D.expenses.filter(function (e) { return e.status === '待审批' }).length +
      D.orders.filter(function (o) { return o.status === '待收货' }).length
    const kpi = [
      { label: '本月营业额', value: revTotal ? (revTotal / 10000).toFixed(2) : '0', unit: '万', delta: revTotal ? '按门店汇总' : '待录入', tone: revTotal ? 'up' : 'flat' },
      { label: '在营门店', value: D.stores.filter(function (x) { return x.status === '营业中' }).length, unit: '家', delta: '共 ' + D.stores.length + ' 家', tone: 'flat' },
      { label: '待审批费用', value: D.expenses.filter(function (e) { return e.status === '待审批' }).length, unit: '笔', delta: '需处理', tone: 'warn' },
      { label: '待收货订单', value: D.orders.filter(function (o) { return o.status === '待收货' }).length, unit: '单', delta: '需处理', tone: 'warn' },
      { label: '异常待处理', value: pendingCnt, unit: '项', delta: pendingCnt ? '需处理' : '暂无', tone: pendingCnt ? 'warn' : 'flat' }
    ].map(k =>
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

    const alerts = D.alerts.map(a =>
      '<div class="alert-item ' + a.level + '"><span class="bar"></span>' +
      '<div class="txt"><div class="t">' + a.title + '</div><div class="s">' + a.store + ' · ' + a.time + '</div></div>' +
      '<div class="v">' + a.value + '</div></div>'
    ).join('')

    const trendRows = D.revenueDays.slice().reverse()
    const trendLabels = trendRows.map(function (r) { return r.date.slice(5) })
    const trendVals = trendRows.map(function (r) { return parseInt(String(r.revenue).replace(/,/g, ''), 10) || 0 })
    const ranking = D.ranking.length ? D.ranking : D.stores
      .map(function (x) { return { name: x.name, revenue: ((parseInt(String(x.revenue || '').replace(/,/g, ''), 10) || sumOf(x.name)) / 10000).toFixed(1) } })
      .sort(function (a, b) { return parseFloat(b.revenue) - parseFloat(a.revenue) })
    const maxRev = Math.max.apply(null, [0.1].concat(ranking.map(function (r) { return parseFloat(r.revenue) })))
    const bars = ranking.slice(0, 8).map(function (r, i) {
      return '<div class="bar-row"><span class="lbl">' + (i + 1) + '. ' + esc(r.name) + '</span>' +
        '<span class="track"><span class="fill" style="width:' + Math.max(2, parseFloat(r.revenue) / maxRev * 100).toFixed(1) + '%"></span></span>' +
        '<span class="val">' + esc(r.revenue) + '万</span></div>'
    }).join('')

    return '<div class="grid grid-5" style="margin-bottom:16px">' + kpi + '</div>' +
      '<div class="grid grid-3-1">' +
        '<div class="card"><div class="card-h"><h3>营业额趋势</h3><span class="sub">近 30 天 · 单位：元</span></div>' +
          '<div class="card-b" style="padding:10px 8px 4px">' + lineChart(trendVals, trendLabels) + '</div></div>' +
        '<div class="card"><div class="card-h"><h3>成本结构</h3><span class="sub">占营业额</span></div>' +
          (trendVals.length
            ? '<div class="card-b" style="display:flex;gap:18px;align-items:center">' +
              '<div>' + donut(cost) + '</div><div style="flex:1">' + legend + '</div></div>'
            : '<div class="card-b"><div class="empty">录入营收和费用后，这里显示成本结构</div></div>') + '</div>' +
      '</div>' +
      '<div class="grid grid-2">' +
        '<div class="card"><div class="card-h"><h3>门店营业额排名</h3><span class="sub">本月</span>' +
          '<div class="right"><button class="btn sm" data-act="go" data-page="stores">全部门店</button></div></div>' +
          '<div class="card-b">' + (ranking.length
            ? '<div class="bars">' + bars + '</div>'
            : '<div class="empty">还没有门店营业额 · 录入营收后显示排名</div>') + '</div></div>' +
        '<div class="card"><div class="card-h"><h3>异常预警</h3><span class="sub">' + D.alerts.length + ' 条</span>' +
          '<div class="right"><button class="btn sm" data-act="mark-alerts-read">全部标记已读</button></div></div>' +
          '<div class="card-b tight">' + alerts + '</div></div>' +
      '</div>'
  }

  /* ================= 门店运营 ================= */
  function todayStr(offset) {
    const d = new Date()
    d.setDate(d.getDate() - (offset || 0))
    const p2 = function (n) { return String(n).padStart(2, '0') }
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate())
  }

  function seedStoreData() {
    if (!D.stores.length) { toast('请先新建门店'); return }
    if (!D.suppliers.length) {
      D.suppliers.push({ code: 'S001', name: '中央厨房', type: '内部', settle: '月结 30 天', credit: 30, score: 95, status: '合作中' })
      D.suppliers.push({ code: 'S002', name: '华南生鲜', type: '食材', settle: '周结', credit: 7, score: 88, status: '合作中' })
    }
    if (!D.dishes.length) {
      D.dishes.push({ code: 'D001', name: '腊味瓦煲饭', cat: '煲仔饭', price: '22.00', cost: '6.27', rate: '28.5%', sales: 0, status: '在售', hasBom: true })
      D.dishes.push({ code: 'D002', name: '香菇滑鸡瓦煲饭', cat: '煲仔饭', price: '22.00', cost: '6.05', rate: '27.5%', sales: 0, status: '在售', hasBom: true })
      D.boms.push({ code: 'B001', dish: '腊味瓦煲饭', scope: '集团版', version: 'v1', cost: '6.27', rate: '28.5%', effective: todayStr(0), status: '生效' })
      D.boms.push({ code: 'B002', dish: '香菇滑鸡瓦煲饭', scope: '集团版', version: 'v1', cost: '6.05', rate: '27.5%', effective: todayStr(0), status: '生效' })
    }
    D.stores.forEach(function (st, si) {
      const name = st.name
      if (!D.revenueDays.some(function (r) { return r.store === name })) {
        for (let i = 0; i < 7; i++) {
          const rev = 8000 + ((si * 37 + i * 53) % 40) * 100
          D.revenueDays.push({
            date: todayStr(i), store: name, revenue: fmt(rev),
            guests: 90 + (i * 7) % 50, net: fmt(Math.round(rev * 0.88)),
            diff: i === 2 ? '-20.00' : '0.00', status: i === 1 ? '待复核' : '已提交'
          })
        }
      }
      if (!D.orders.some(function (o) { return o.store === name })) {
        D.orders.push({ no: 'PO' + todayStr(0).replace(/-/g, '') + (10 + si) + '1', store: name,
          supplier: '中央厨房', items: 3, amount: '1,280.00', status: '待收货', time: '今天 09:01', erp: false })
        D.orders.push({ no: 'PO' + todayStr(0).replace(/-/g, '') + (10 + si) + '2', store: name,
          supplier: '华南生鲜', items: 4, amount: '860.00', status: '已完成', time: '昨天 18:20', erp: true })
      }
      if (!D.expenses.some(function (e) { return e.store === name })) {
        D.expenses.push({ no: 'FY' + todayStr(0).replace(/-/g, '') + (20 + si), store: name,
          reason: '门店日常维修', cat: '设备采购、维修', amount: '320.00', status: '待审批', who: '店长', time: todayStr(1).slice(5) })
      }
      if (!D.staff.some(function (x) { return x.store === name })) {
        D.staff.push({ code: 'E9' + si + '1', name: '店长·' + name, store: name, role: '店长', join: '2025-03-01', status: '在职' })
        D.staff.push({ code: 'E9' + si + '2', name: '员工·' + name, store: name, role: '服务员', join: '2025-08-15', status: '试用期' })
      }
      if (!D.stocktakes.some(function (x) { return x.store === name })) {
        D.stocktakes.push({ no: 'ST' + todayStr(0).replace(/-/g, '') + (30 + si), store: name, wh: '原料仓',
          type: '月度全盘', diff: '0.00', status: '待审核' })
      }
      if (!D.dispatchBoard.some(function (x) { return x.store === name })) {
        D.dispatchBoard.push({ store: name, material: '丝苗米', qty: '6 袋', expect: todayStr(0) + ' 09:00', supplier: '中央厨房', status: '未分派' })
        D.dispatchBoard.push({ store: name, material: '广式腊肠', qty: '8 包', expect: todayStr(0) + ' 09:00', supplier: '中央厨房', status: '未分派' })
      }
      if (!D.schedules.some(function (x) { return x.store === name })) {
        D.schedules.push({ store: name, people: 6, hours: 288, eff: '420', status: '待提交' })
      }
      if (!D.attendanceRows.some(function (x) { return x.store === name })) {
        D.attendanceRows.push({ store: name, should: 6, actual: 6, late: 0, leave: 0, abnormal: '' })
      }
    })
    D.org.stores = D.stores.length
    persist()
    render()
    toast('已为 ' + D.stores.length + ' 家门店生成模拟数据')
  }

  function pageProd() {
    const w = D.workOrders || []
    const s = D.shipments || []
    const wRows = w.map(function (x) {
      return [esc(x.no), esc(x.product), esc(x.qty) + ' 份', esc(x.planDate), tag(x.status),
        x.status === '已完成' ? esc(x.output) + ' / 损耗 ' + esc(x.loss) : '—']
    })
    const sRows = s.map(function (x) {
      return [esc(x.no), esc(x.to), esc(x.items) + ' 项', esc(x.ts), tag(x.status)]
    })
    return kpiRow([
      { label: '待开工', value: w.filter(function (x) { return x.status === '待开工' }).length, unit: '单' },
      { label: '生产中', value: w.filter(function (x) { return x.status === '生产中' }).length, unit: '单' },
      { label: '待发车', value: s.filter(function (x) { return x.status === '待发车' }).length, unit: '单' },
      { label: '已完成工单', value: w.filter(function (x) { return x.status === '已完成' }).length, unit: '单' }
    ]) +
      card('生产工单', '来自加工厂端 · 共 ' + w.length + ' 单', '',
        table(['工单号', '产品', '数量', '计划日期', '状态', '产出/损耗'], wRows, [2])) +
      card('配送单', '加工厂 → 门店 · 共 ' + s.length + ' 单', '',
        table(['配送单', '门店', '品项', '日期', '状态'], sRows, [2]))
  }

  function pageWorkbench() {
    if (!D.stores.length) {
      return '<div class="card"><div class="card-b" style="padding:40px 32px;text-align:center">' +
        '<div style="font-size:16px;font-weight:600;margin-bottom:8px">还没有门店</div>' +
        '<div style="color:#8b93a1;font-size:13px;margin-bottom:18px">先新建一家门店，才能以门店身份订货、报营收。</div>' +
        '<button class="btn primary" data-act="go" data-page="stores">去新建门店</button></div></div>'
    }
    const st = D.stores.filter(function (x) { return x.name === state.wbStore })[0] || D.stores[0]
    const today = todayStr(0)
    const revs = D.revenueDays.filter(function (r) { return r.store === st.name })
    const todayRev = revs.filter(function (r) { return r.date === today })[0]
    const orders = D.orders.filter(function (o) { return o.store === st.name })
    const pending = orders.filter(function (o) { return o.status === '待收货' })
    const exps = D.expenses.filter(function (e) { return e.store === st.name && e.status === '待审批' })
    const monthRev = revs.reduce(function (a, r) { return a + (parseInt(String(r.revenue).replace(/,/g, ''), 10) || 0) }, 0)

    const selector = '<select class="select" id="wbStore" data-act="wb-store">' +
      D.stores.map(function (x) { return '<option' + (x.name === st.name ? ' selected' : '') + '>' + esc(x.name) + '</option>' }).join('') +
      '</select>'

    const orderRows = orders.slice(0, 6).map(function (o, i) {
      return [esc(o.no), esc(o.supplier), esc(o.items), '<span class="strong">' + esc(o.amount) + '</span>', tag(o.status),
        o.status === '待收货' ? '<button class="btn sm primary" data-act="wb-receive" data-idx="' + D.orders.indexOf(o) + '">确认收货</button>' : '—']
    })

    const revRows = revs.slice(0, 6).map(function (r) {
      return [r.date, '<span class="strong">' + r.revenue + '</span>', r.guests, r.net, tag(r.status)]
    })

    return kpiRow([
      { label: '今日营业额', value: todayRev ? todayRev.revenue : '—', unit: todayRev ? '元' : '', delta: st.name, tone: 'flat' },
      { label: '近 7 天营业额', value: fmt(monthRev), unit: '元' },
      { label: '待收货订单', value: pending.length, unit: '单', delta: pending.length ? '需处理' : '已清空', tone: pending.length ? 'warn' : 'up' },
      { label: '待审批费用', value: exps.length, unit: '笔' }
    ]) +
    card('门店快捷操作', st.name + ' · 以门店身份模拟操作',
      selector,
      '<div style="padding:16px 18px;display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="btn primary" data-act="wb-order">订货</button>' +
      '<button class="btn" data-act="wb-revenue">报营收</button>' +
      '<button class="btn" data-act="wb-expense">报费用</button>' +
      '<button class="btn" data-act="seed-store">生成模拟数据</button>' +
      '<a class="btn" href="../store/index.html" target="_blank" style="text-decoration:none;text-align:center">门店端（手机网页版）</a>' +
      '<a class="btn" href="../supplier/index.html" target="_blank" style="text-decoration:none;text-align:center">供应商端（网页版）</a>' +
      '<a class="btn" href="../factory/index.html" target="_blank" style="text-decoration:none;text-align:center">加工厂端（网页版）</a>' +
      '</div>') +
    '<div class="grid grid-2">' +
      '<div class="card"><div class="card-h"><h3>本店订单</h3><span class="sub">待收货可直接确认</span>' +
      '<div class="right"><button class="btn sm" data-act="go" data-page="purchase">全部订单</button></div></div>' +
      '<div class="card-b">' + table(['单号', '供应商', '品项', '金额', '状态', '操作'], orderRows, [2, 3]) + '</div></div>' +
      '<div class="card"><div class="card-h"><h3>本店营收</h3><span class="sub">最近填报</span>' +
      '<div class="right"><button class="btn sm" data-act="go" data-page="revenue">全部日报</button></div></div>' +
      '<div class="card-b">' + table(['日期', '营业额', '来客数', '实收', '状态'], revRows, [1, 2, 3]) + '</div></div>' +
    '</div>'
  }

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
      s.manager, s.seats, '<span class="strong">' + (revOf(s) ? fmt(revOf(s)) : '—') + '</span>', s.rate || '—',
      '<span class="dot ' + (s.status === '营业中' ? 'ok' : 'warn') + '"></span>' + s.status,
      s.todo ? '<span class="tag warn">' + s.todo + '</span>' : '—'
    ])
    function revOf(x) {
      const n = parseInt(String(x.revenue || '').replace(/,/g, ''), 10) || 0
      if (n) return n
      return D.revenueDays.filter(function (r) { return r.store === x.name })
        .reduce(function (a, r) { return a + (parseInt(String(r.revenue).replace(/,/g, ''), 10) || 0) }, 0)
    }
    const totalRev = list.reduce((s, x) => s + revOf(x), 0)
    const filters =
      '<select class="select" id="storeRegion" data-act="filter-region">' +
      ['全部', '广州', '佛山'].map(r => '<option ' + (state.storeRegion === r ? 'selected' : '') + '>' + r + '</option>').join('') + '</select>' +
      '<select class="select" id="storeType" data-act="filter-type">' +
      ['全部', '直营', '加盟'].map(r => '<option ' + (state.storeType === r ? 'selected' : '') + '>' + r + '</option>').join('') + '</select>' +
      '<input class="input grow" id="storeKeyword" placeholder="搜索门店名称 / 编码 / 店长" value="' + esc(state.storeKeyword) + '" data-act="filter-keyword">' +
      '<span style="color:#8b93a1;font-size:12px;margin-left:auto">共 ' + list.length + ' 条</span>'
    return crudCard('stores', '门店列表', list.length + ' 家 · 本月合计 ' + fmt(totalRev) + ' 元',
      filters, ['门店', '区域', '类型', '店长', '座位', '本月营业额', '成本率', '状态', '待办'],
      list, [4, 5, 6, 8],
      '<button class="btn" data-act="seed-store">为本店生成模拟数据</button>')
  }

  function pageRevenue() {
    const rows = D.revenueDays.map((r, i) => [
      r.date, r.store, '<span class="strong">' + r.revenue + '</span>', r.guests, r.net,
      r.diff === '0.00' ? '<span style="color:#8b93a1">0.00</span>' : '<span style="color:#bb2d22">' + r.diff + '</span>',
      tag(r.status),
      r.status === '待复核'
        ? '<button class="btn sm primary" data-act="status-list" data-list="revenueDays" data-idx="' + i + '" data-status="已复核" data-next="已复核 ' + r.store + ' ' + r.date + '">复核</button>'
        : '<button class="btn sm" data-act="detail-revenue" data-idx="' + i + '">查看</button>'
    ])
    const sum = D.revenueDays.reduce((s, r) => s + parseInt(r.revenue.replace(/,/g, ''), 10), 0)
    const pending = D.revenueDays.filter(r => r.status === '待复核').length
    const diffRows = D.revenueDays.filter(r => r.diff !== '0.00')
    const diffSum = diffRows.reduce((s, r) => s + parseFloat(r.diff.replace(/,/g, '')), 0)
    const today = D.revenueDays.filter(r => r.date === D.revenueDays[0].date)
    const todayRev = today.reduce((s, r) => s + parseInt(r.revenue.replace(/,/g, ''), 10), 0)
    const todayGuests = today.reduce((s, r) => s + Number(r.guests), 0)
    return kpiRow([
      { label: '今日营业额', value: fmt(todayRev), unit: '元', delta: '+5.2%', tone: 'up' },
      { label: '今日来客数', value: todayGuests, unit: '人' },
      { label: '待复核日报', value: pending, unit: '条', delta: pending ? '需处理' : '已清空', tone: pending ? 'warn' : 'up' },
      { label: '支付差异', value: diffRows.length, unit: '条', delta: '合计 ' + diffSum.toFixed(2) + ' 元', tone: diffRows.length ? 'down' : 'up' }
    ]) + tablePage('营收日报', '门店填报 · 总部复核',
      '<button class="btn" data-act="export-table" data-name="营收日报">导出</button>',
      '共 ' + D.revenueDays.length + ' 条 · 合计 ' + fmt(sum) + ' 元',
      ['日期', '门店', '营业额', '来客数', '实收', '支付差异', '状态', '操作'], rows, [2, 3, 4, 5])
  }

  function pageInspections() {
    const rows = D.inspections.map((i, k) => [
      i.store, i.type,
      '<span class="strong" style="color:' + (i.score < 80 ? '#bb2d22' : '#15181e') + '">' + i.score + '</span>',
      i.issues, tag(i.status), i.date,
      i.status === '整改中'
        ? '<button class="btn sm primary" data-act="status-list" data-list="inspections" data-idx="' + k + '" data-status="待复查" data-next="已向 ' + i.store + ' 派发整改单">派整改</button>'
        : '<button class="btn sm" data-act="detail-inspection" data-idx="' + k + '">查看</button>'
    ])
    const avg = Math.round(D.inspections.reduce((s, i) => s + i.score, 0) / D.inspections.length)
    return kpiRow([
      { label: '本月巡检', value: D.inspections.length, unit: '次' },
      { label: '平均得分', value: avg, unit: '分' },
      { label: '整改中', value: 2, unit: '家', delta: '番禺、从化', tone: 'down' },
      { label: '待复查', value: 1, unit: '家' }
    ]) + tablePage('运营检查', 'QSC 巡检与食安专项',
      '<button class="btn primary" data-act="inspect-dispatch">下发巡检任务</button>',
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
      '<button class="btn" data-act="export-table" data-name="周清洁">导出</button>',
      null, ['门店', '任务数', '已完成', '超时', '完成率', ''], rows, [1, 2, 3])
  }

  function pageSchedules() {
    const rows = D.schedules.map(s => [
      s.store, s.people + ' 人', s.hours + ' 小时', '<span class="strong">' + s.eff + '</span> 元/人/天',
      tag(s.status),
      s.status === '待提交' ? btn('催交', '已提醒 ' + s.store + ' 提交排班', true) : btn('查看', '查看排班表')
    ])
    return tablePage('排班', '按门店汇总 · 人效为元/人/天',
      '<button class="btn" data-act="auto-schedule">自动排班</button>',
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
      '<button class="btn" data-act="export-table" data-name="考勤">导出</button>',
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
    const cats = ['全部'].concat(Array.from(new Set(D.dishes.map(d => d.cat))))
    const filters =
      '<select class="select" id="dishCat" data-act="filter-cat">' +
      cats.map(c => '<option ' + (state.dishCat === c ? 'selected' : '') + '>' + c + '</option>').join('') + '</select>' +
      '<input class="input grow" id="dishKeyword" placeholder="搜索菜品名称 / 编码" value="' + esc(state.dishKeyword) + '" data-act="filter-dish">' +
      '<label style="display:flex;align-items:center;gap:6px;color:#4a5160;font-size:12px">' +
      '<input type="checkbox" id="onlyNoBom" data-act="filter-nobom" ' + (state.onlyNoBom ? 'checked' : '') + '> 只看缺 BOM</label>'
    return crudCard('dishes', '菜品档案', D.dishes.length + ' 个菜品 · ' + D.dishes.filter(d => !d.hasBom).length + ' 个缺成本卡',
      filters, ['菜品', '分类', '售价', '成本', '成本率', '月销量', '状态'], list, [2, 3, 4, 5],
      '<button class="btn" data-act="bom-import">批量导入 BOM</button>')
  }

  function pageBoms() {
    const pending = D.boms.filter(b => b.status === '待审批').length
    const noBom = D.dishes.filter(d => !d.hasBom).length
    return crudCard('boms', 'BOM 成本卡',
      D.boms.length + ' 张成本卡' + (pending ? ' · ' + pending + ' 张待审批' : '') + (noBom ? ' · ' + noBom + ' 个菜品缺卡' : ''),
      null, ['菜品', '范围', '版本', '成本', '成本率', '生效日', '状态'], D.boms, [3, 4],
      '<button class="btn" data-act="bom-diagnose">成本卡诊断</button>')
  }

  function pagePlans() {
    const pending = D.plans.filter(p => p.status === '待审核').length
    return crudCard('plans', '采购计划', '门店提交 · 审核后进入分派' + (pending ? ' · ' + pending + ' 单待审核' : ''),
      null, ['计划单号', '门店', '品项', '金额', '状态', '提交时间'], D.plans, [2, 3])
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
      '<button class="btn primary" data-act="dispatch-all">一键分派</button>',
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
        : '<button class="btn sm" data-act="detail-order" data-idx="' + D.orders.indexOf(o) + '">查看</button>'
    ])
    return card('采购订单', '全部门店',
      '<button class="btn" data-act="export-table" data-name="采购订单">分派汇总</button>',
      filterBar(tabHtml) + table(['单号', '门店', '供应商', '品项', '金额', '状态', 'ERP', '提交时间', '操作'], rows, [3, 4]))
  }

  function pageSuppliers() {
    const avg = Math.round(D.suppliers.reduce((a, s) => a + Number(s.score || 0), 0) / (D.suppliers.length || 1))
    return crudCard('suppliers', '供应商', D.suppliers.length + ' 家 · 平均评分 ' + avg,
      null, ['供应商', '类型', '结算方式', '账期', '评分', '状态'], D.suppliers, [3, 4])
  }

  function pageRecons() {
    const rows = D.recons.map((r, i) => [
      '<span class="name">' + r.supplier + '</span>', r.period,
      '<span class="strong">' + r.payable + '</span>',
      r.diff === '0.00' ? '<span style="color:#8b93a1">0.00</span>' : '<span style="color:#bb2d22">' + r.diff + '</span>',
      tag(r.status), r.date,
      r.status === '待确认'
        ? '<button class="btn sm primary" data-act="status-list" data-list="recons" data-idx="' + i + '" data-status="已确认" data-next="已确认 ' + r.supplier + ' 的对账单">确认</button>'
        : '<button class="btn sm" data-act="detail-recon" data-idx="' + i + '">明细</button>'
    ])
    return tablePage('采购对账', '供应商发起 · 采购确认',
      '<button class="btn" data-act="recon-start">发起对账</button>',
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
      '</select><button class="btn" data-act="export-table" data-name="收发存">导出</button>',
      table(['物料', '单位', '期初', '入库', '出库', '结存', '安全库存', '状态'], rows, [2, 3, 4, 5, 6]))
  }

  function pageStocktakes() {
    return crudCard('stocktakes', '盘点单', '月度全盘与循环盘点',
      null, ['盘点单', '门店', '仓库', '类型', '差异金额', '状态'], D.stocktakes, [4],
      '<button class="btn" data-act="stocktake-dispatch">下发盘点任务</button>')
  }

  function pageTransfers() {
    return crudCard('transfers', '调拨单', '中央厨房 → 门店 · 门店间调拨',
      null, ['调拨单', '调出方', '调入方', '品项', '状态', '时间'], D.transfers, [3])
  }

  /* ================= 财务 ================= */
  function pageExpenses() {
    const total = D.expenses.reduce((s, e) => s + parseFloat(String(e.amount).replace(/,/g, '') || 0), 0)
    const pending = D.expenses.filter(e => e.status === '待审批').length
    const passed = D.expenses.filter(e => e.status === '已通过').length
    const rejected = D.expenses.filter(e => e.status === '已驳回').length
    return kpiRow([
      { label: '本月费用', value: fmt(total.toFixed(2)), unit: '元' },
      { label: '待审批', value: pending, unit: '笔', delta: pending ? '需处理' : '已清空', tone: pending ? 'warn' : 'up' },
      { label: '已通过', value: passed, unit: '笔' },
      { label: '已驳回', value: rejected, unit: '笔' }
    ]) + crudCard('expenses', '费用报销', '11 类费用 · 审批后进核算表',
      null, ['单号', '门店', '事由', '费用类别', '金额', '状态', '提交人', '日期'], D.expenses, [4])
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
        '<button class="btn" data-act="export-table" data-name="门店核算">导出</button></div></div>' +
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
      v.status === '待结账'
        ? '<button class="btn sm primary" data-act="status-list" data-list="vouchers" data-idx="' + D.vouchers.indexOf(v) + '" data-status="已结账" data-next="已结账：' + v.store + '">结账</button>'
        : '<button class="btn sm" data-act="toast" data-msg="查看凭证">查看</button>'
    ])
    return tablePage('凭证月结', '按门店生成凭证 · 结账后禁改',
      '<button class="btn primary" data-act="gen-vouchers">生成凭证</button>',
      null, ['期间', '门店', '凭证数', '状态', '结账时间', '操作'], rows, [2])
  }

  /* ================= 人事 ================= */
  function pageStaff() {
    const active = D.staff.filter(s => s.status === '在职').length
    const prob = D.staff.filter(s => s.status === '试用期').length
    return kpiRow([
      { label: '在职', value: active, unit: '人' },
      { label: '试用期', value: prob, unit: '人' },
      { label: '本月入职', value: 3, unit: '人', delta: '+3', tone: 'up' },
      { label: '本月离职', value: 1, unit: '人', delta: '离职率 4.2%', tone: 'down' }
    ]) + crudCard('staff', '员工档案', '在职、试用与离职',
      null, ['工号', '姓名', '门店', '岗位', '入职日', '状态'], D.staff)
  }

  function pageContracts() {
    const soon = D.contracts.filter(c => c.status !== '正常').length
    return kpiRow([
      { label: '30 天内合同到期', value: 2, unit: '人' },
      { label: '30 天内健康证到期', value: 1, unit: '人', delta: '陈小燕', tone: 'down' },
      { label: '已过期', value: 1, unit: '人', delta: '需立即处理', tone: 'down' },
      { label: '证照齐全率', value: '96.2', unit: '%' }
    ]) + crudCard('contracts', '合同与健康证', '到期前 30 天自动提醒' + (soon ? ' · ' + soon + ' 人待处理' : ''),
      null, ['姓名', '门店', '合同到期', '健康证到期', '状态'], D.contracts,
      null, '<button class="btn" data-act="toast" data-msg="已发送到期提醒">发送提醒</button>')
  }

  function payrollImport() {
    let n = 0
    D.stores.forEach(function (st) {
      const has = D.payroll.filter(function (x) { return x.store === st.name })[0]
      if (has) return
      const people = D.staff.filter(function (x) { return x.store === st.name }).length || 6
      const gross = people * 6800
      D.payroll.push({ store: st.name, people: people, gross: fmt(gross),
        net: fmt(Math.round(gross * 0.84)), social: fmt(Math.round(gross * 0.16)), status: '待发放' })
      n++
    })
    persist(); render()
    toast(n ? '已生成 ' + n + ' 家门店薪资' : '薪资已存在')
  }

  function pagePayroll() {
    const rows = D.payroll.map(p => [
      p.store, p.people + ' 人', '<span class="strong">' + p.gross + '</span>', p.net, p.social, tag(p.status),
      p.status === '待发放' ? btn('发放', '已提交 ' + p.store + ' 工资发放', true) : btn('查看', '查看工资表')
    ])
    return tablePage('薪资', '2026-11 · 含社保',
      '<button class="btn" data-act="payroll-import">重新核算</button>',
      null, ['门店', '人数', '应发', '实发', '社保', '状态', '操作'], rows, [1, 2, 3, 4])
  }

  /* ================= 培训 ================= */
  function pageDocs() {
    return crudCard('docs', '资料库', '安全 / 制度 / 产品 / 管理 · ' + D.docs.length + ' 份',
      null, ['标题', '分类', '版本', '阅读率', '更新时间'], D.docs)
  }

  function pageQuizzes() {
    return crudCard('quizzes', '题库', '按岗位与场景分类 · ' + D.quizzes.length + ' 个题库',
      null, ['题库', '题数', '使用场景', '最近更新'], D.quizzes, [1])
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
      '<button class="btn" data-act="export-table" data-name="考试记录">导出</button>',
      null, ['姓名', '题库', '得分', '结果', '时间'], rows, [2])
  }

  /* ================= 会员 ================= */
  function pageMembers() {
    return crudCard('members', '会员', '储值与最近消费 · 共 ' + D.members.length + ' 人',
      null, ['姓名', '手机号', '等级', '储值余额', '最近消费', '门店'], D.members, [3])
  }

  function pageCampaigns() {
    return crudCard('campaigns', '营销活动', '券、满减、团购与 ROI',
      null, ['活动', '类型', '时间', '核销量', '带动营业额', 'ROI'], D.campaigns, [3, 4, 5])
  }

  /* ================= 数据 ================= */
  function pageMargin() {
    const maxContrib = Math.max.apply(null, [1].concat(D.margin.map(m => parseInt(String(m.contrib).replace(/,/g, ''), 10) || 0)))
    const rows = D.margin.map(m => [
      '<span class="name">' + m.dish + '</span>',
      m.price.toFixed(2), m.cost.toFixed(2), m.gross.toFixed(2), m.rate, fmt(m.qty),
      '<span class="strong">' + m.contrib + '</span>',
      '<span style="display:inline-block;width:80px;height:6px;background:#f1f3f6;border-radius:3px;vertical-align:2px">' +
      '<span style="display:block;height:100%;border-radius:3px;background:#b4442b;width:' +
      (parseInt(m.contrib.replace(/,/g, ''), 10) / maxContrib * 100).toFixed(0) + '%"></span></span>'
    ])
    return tablePage('菜品毛利', '本月 · 按贡献毛利排序',
      '<button class="btn" data-act="export-table" data-name="菜品毛利">导出</button>',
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
      '<button class="btn" data-act="export-table" data-name="门店日报">导出</button>',
      null, ['日期', '营业额', '来客数', '客单价', '成本率', '外卖占比'], rows, [1, 2, 3, 4, 5])
  }

  function pageReports() {
    const cards = D.reports.map((r, i) =>
      '<div class="card" style="margin-bottom:0;cursor:pointer" data-act="detail-report" data-idx="' + i + '">' +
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
      '</div></div></div>' +
      '<div class="card" style="margin-top:16px"><div class="card-h"><h3>后端连接</h3>' +
      '<span class="sub">' + (window.API && API.SUPABASE ? 'Supabase 云数据库' : (window.API && !API.isDemo() ? '已连接 ' + esc(API.BASE) : '演示模式 · 数据仅在本浏览器')) + '</span>' +
      '<div class="right">' +
      '<button class="btn" data-act="sync-now">立即同步</button>' +
      '<button class="btn" data-act="connect-api">连接后端</button>' +
      (window.API && !API.isDemo() ? '<button class="btn" data-act="disconnect-api">断开</button>' : '') +
      '</div></div>' +
      '<div class="card-b" style="color:#4a5160;line-height:1.9">' +
      '连接后登录、数据读写都走后端，换设备也能看到同一份数据。<br>' +
      '地址形如 <code>https://你的codespace-8080.app.github.dev/api/v1</code>（用 Codespaces 时自动生成）。' +
      '</div></div>' +
      '<div class="card" style="margin-top:16px"><div class="card-h"><h3>演示数据</h3>' +
      '<span class="sub">你在本页的增删改会保存在这台电脑的浏览器里</span>' +
      '<div class="right">' +
      '<button class="btn" data-act="seed-store">为本店生成模拟数据</button>' +
      '<button class="btn" data-act="load-seed">载入演示数据</button>' +
      '<button class="btn" data-act="reset-demo">清空所有数据</button></div></div>' +
      '<div class="card-b" style="color:#4a5160;line-height:1.9">' +
      '你的增删改会保存在这台电脑的浏览器里，刷新不会丢。<br>' +
      '「清空所有数据」会回到空白系统，从建品牌重新开始；「载入演示数据」会填满示例门店与单据。' +
      '</div></div>'
  }

  function pageRoles() {
    const counts = { '集团管理员': 2, '区域经理': 6, '采购员': 3, '商品部': 4, '财务': 2, '门店店长': 12 }
    const rows = D.roles.map(r => [
      '<span class="strong">' + esc(r.name) + '</span>',
      (counts[r.name] || 0) + ' 人',
      esc(r.scope), esc(r.perms),
      rowOps('roles', r)
    ])
    return card('角色权限', '功能 / 数据 / 字段三层',
      '<button class="btn primary" data-act="new" data-mod="roles">新增角色</button>',
      table(['角色', '人数', '数据范围', '权限', '操作'], rows, [1])) +
      '<div class="card"><div class="card-h"><h3>权限说明</h3></div><div class="card-b" style="color:#4a5160;line-height:1.9">' +
      '功能权限：菜单与按钮，决定能看到什么。<br>' +
      '数据权限：按组织树（集团 / 区域 / 门店）与品类、供应商范围。<br>' +
      '字段权限：成本价、供应商底价、毛利等敏感字段单独授权，店长默认看不到进价。' +
      '</div></div>'
  }

  function pageApprovals() {
    return crudCard('approvals', '审批流', '按单据类型配置条件与审批人',
      null, ['流程', '适用单据', '触发条件', '审批人', '状态'], D.approvals) +
      '<div class="card"><div class="card-b" style="color:#8b93a1;font-size:12px;line-height:1.8">' +
      '条件支持金额、差异率、品类、门店类型；审批人支持指定人、角色、上级三种方式。</div></div>'
  }

  function pageLogs() {
    const rows = D.logs.map(l => [
      '<span style="color:#8b93a1">' + l.time + '</span>', '<span class="name">' + l.who + '</span>',
      l.action, l.target, '<span style="color:#8b93a1">' + l.ip + '</span>'
    ])
    return tablePage('操作日志', '全量操作审计 · 保留 180 天',
      '<button class="btn" data-act="export-table" data-name="操作日志">导出</button>',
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
    workbench: pageWorkbench, prod: pageProd, stores: pageStores, storemap: pageStoreMap, revenue: pageRevenue, inspections: pageInspections,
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
          '<div class="nav-item ' + (state.page === it.id ? 'active' : '') + '" data-act="go" data-page="' + it.id + '"' +
          ' data-tip="' + esc(it.label + '：' + (SUBTITLES[it.id] || TITLES[it.id] || '')) + '">' +
          '<span class="ico">' + it.icon + '</span><span>' + it.label + '</span>' +
          (it.badge ? '<span class="badge">' + it.badge + '</span>' : '') + '</div>'
        ).join('') + '</div>'
    }).join('')
    $('#nav').innerHTML = groups || '<div class="nav-label" style="padding:16px 12px">当前角色无可用菜单</div>'
  }

  function render() {
    renderNav()
    const bn = $('.brand .name')
    if (bn) bn.textContent = D.org.name || '总部运营后台'
    const logo = $('.brand .logo')
    if (logo) logo.textContent = String(D.org.short || D.org.name || '多').slice(0, 1)
    const foot = $('.side-foot')
    if (foot) foot.innerHTML = (D.org.region || '未设置区域') + ' · ' + D.stores.length + ' 家门店<br>' +
      (D.org.month ? '启用月份 ' + D.org.month : '待建立基础资料')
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
    const sub = state.page === 'dashboard'
      ? (D.org.region || '未设置区域') + ' · ' + D.stores.length + ' 家门店' + (D.org.month ? ' · ' + D.org.month : '')
      : (SUBTITLES[state.page] || '')
    $('#crumb').innerHTML = '<b>' + TITLES[state.page] + '</b>' + sub
    $('#view').innerHTML = PAGES[state.page]()
    decorateTips()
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
    decorateTips()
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
    decorateTips()
  }

  function closeModal() {
    $('#modal').classList.remove('show')
    $('#overlay').classList.remove('show')
  }

  /* ---------------- 悬停提示 ---------------- */
  const TIP_BY_ACT = {
    new: '新建一条记录，填写后点「保存」',
    edit: '修改这条记录的字段',
    del: '删除这条记录',
    export: '把当前列表导出为 CSV 文件',
    'save-form': '保存并关闭表单',
    'status-list': '处理这条记录并更新状态',
    'set-status': '审批通过或驳回这条记录',
    'close-modal': '关闭，不保存',
    'close-drawer': '关闭详情',
    toggle: '点击开启或关闭这个参数',
    dispatch: '把这条明细分派给供应商',
    'confirm-dispatch': '确认分派，供应商会收到订单',
    'bom-view': '查看这张成本卡的配方与成本',
    'reset-demo': '清空所有业务数据，回到空白系统',
    'load-seed': '载入完整演示数据（会覆盖当前数据）',
    go: '打开这个页面',
    toast: '点击执行该操作',
    dish: '查看菜品详情与成本卡',
    store: '查看门店详情'
  }

  function decorateTips() {
    document.querySelectorAll('[data-act]').forEach(el => {
      if (el.dataset.tip) return
      const act = el.dataset.act
      let tip = TIP_BY_ACT[act] || ''
      if (!tip && act.indexOf('filter-') === 0) tip = '按这个条件筛选列表'
      if ((act === 'new' || act === 'export') && el.dataset.mod && MODULES[el.dataset.mod]) {
        tip = (act === 'new' ? '新建' : '导出') + MODULES[el.dataset.mod].name + (act === 'new' ? '：填写后点保存' : '为 CSV')
      }
      if (act === 'edit' && el.dataset.mod && MODULES[el.dataset.mod]) tip = '编辑这条' + MODULES[el.dataset.mod].name
      if (act === 'del' && el.dataset.mod && MODULES[el.dataset.mod]) tip = '删除这条' + MODULES[el.dataset.mod].name
      if (tip) el.dataset.tip = tip
    })
  }

  function showTip(el) {
    const t = $('#tip')
    if (!t) return
    t.textContent = el.dataset.tip
    t.classList.add('show')
    const r = el.getBoundingClientRect()
    const w = t.offsetWidth
    const h = t.offsetHeight
    let x, y
    if (el.closest('.sidebar')) {
      x = r.right + 12
      y = r.top + r.height / 2 - h / 2
    } else {
      x = r.left + r.width / 2 - w / 2
      x = Math.max(8, Math.min(x, window.innerWidth - w - 8))
      y = r.top - h - 8
      if (y < 8) y = r.bottom + 8
    }
    t.style.left = x + 'px'
    t.style.top = y + 'px'
  }

  function hideTip() {
    const t = $('#tip')
    if (t) t.classList.remove('show')
  }

  document.addEventListener('mouseover', function (e) {
    const el = e.target.closest('[data-tip]')
    if (el) showTip(el)
  })
  document.addEventListener('mouseout', function (e) {
    if (e.target.closest('[data-tip]')) hideTip()
  })
  window.addEventListener('scroll', hideTip, true)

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

  function bomView(code) {
    const b = D.boms.find(x => x.code === code)
    if (!b) return
    const d = D.dishes.find(x => x.name === b.dish)
    if (d && d.hasBom && D.bom && D.bom.code !== code) {
      // 只有示例成本卡有完整配方；其它卡片给出结构说明
    }
    if (d && d.hasBom && (D.bom.code === code || b.code === 'B001')) { dishDrawer(d.code); return }
    openDrawer(b.dish + ' · ' + b.code,
      '<div class="section-title">成本卡</div>' +
      '<div class="kv"><span class="k">范围</span><span class="v">' + esc(b.scope) + '</span></div>' +
      '<div class="kv"><span class="k">版本</span><span class="v">' + esc(b.version) + '</span></div>' +
      '<div class="kv"><span class="k">成本</span><span class="v">' + esc(b.cost) + ' 元 · 成本率 ' + esc(b.rate) + '</span></div>' +
      '<div class="kv"><span class="k">生效日</span><span class="v">' + esc(b.effective) + '</span></div>' +
      '<div class="kv"><span class="k">状态</span><span class="v">' + esc(b.status) + '</span></div>' +
      '<div class="section-title">配方明细</div>' +
      '<div class="empty">这张演示成本卡没有录入物料行。新建成本卡后，可在此维护"净用量 ÷ 净料率 = 毛用量"。</div>',
      '<button class="btn" data-act="close-drawer">关闭</button>' +
      '<button class="btn primary" data-act="edit" data-mod="boms" data-idx="' + D.boms.indexOf(b) + '">编辑</button>')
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

    if (act === 'go') {
      go(el.dataset.page)
      document.body.classList.remove('nav-open')
      return
    }
    if (act === 'new') { openForm(el.dataset.mod, -1); return }
    if (act === 'edit') { openForm(el.dataset.mod, Number(el.dataset.idx)); return }
    if (act === 'del') { delRec(el.dataset.mod, Number(el.dataset.idx)); return }
    if (act === 'save-form') { saveForm(el.dataset.mod, Number(el.dataset.idx)); return }
    if (act === 'export') { exportModule(el.dataset.mod); return }
    if (act === 'reset-demo') { resetDemo(); return }
    if (act === 'load-seed') { loadSeed(); return }
    if (act === 'sync-now') {
      toast('正在同步到云端…')
      pushState().then(function (ok) { toast(ok ? '已同步到云端' : '同步失败，网络恢复后会自动重试') })
      return
    }
    if (act === 'connect-api') {
      const cur = window.API && !API.isDemo() ? API.BASE : ''
      const u = window.prompt('填写后端地址，例如 https://xxx-8080.app.github.dev', cur)
      if (u === null) return
      if (!u.trim()) { API.clearBase(); toast('已切回演示模式'); setTimeout(function () { location.reload() }, 500); return }
      const base = API.setBase(u)
      toast('已保存：' + base + '，正在重连')
      setTimeout(function () { location.reload() }, 600)
      return
    }
    if (act === 'disconnect-api') {
      API.clearBase()
      toast('已切回演示模式')
      setTimeout(function () { location.reload() }, 500)
      return
    }
    if (act === 'save-brand') { saveBrand(); return }
    if (act === 'seed-store') { seedStoreData(); return }
    if (act === 'export-table') { exportTable(el.dataset.name); return }
    if (act === 'detail-order') { detailOrder(Number(el.dataset.idx)); return }
    if (act === 'detail-revenue') { detailRevenue(Number(el.dataset.idx)); return }
    if (act === 'detail-inspection') { detailInspection(Number(el.dataset.idx)); return }
    if (act === 'detail-recon') { detailRecon(Number(el.dataset.idx)); return }
    if (act === 'detail-report') { detailReport(Number(el.dataset.idx)); return }
    if (act === 'mark-alerts-read') { markAlertsRead(); return }
    if (act === 'dispatch-all') { dispatchAll(); return }
    if (act === 'auto-schedule') { autoSchedule(); return }
    if (act === 'gen-vouchers') { genVouchers(); return }
    if (act === 'payroll-import') { payrollImport(); return }
    if (act === 'inspect-dispatch') { inspectDispatch(); return }
    if (act === 'stocktake-dispatch') { stocktakeDispatch(); return }
    if (act === 'recon-start') { startRecon(); return }
    if (act === 'bom-diagnose') { bomDiagnose(); return }
    if (act === 'bom-autocreate') { bomAutoCreate(); return }
    if (act === 'bom-import') { bomImport(); return }
    if (act === 'wb-store') { state.wbStore = el.value; render(); return }
    if (act === 'wb-order') { wbOrderForm(); return }
    if (act === 'wb-revenue') { wbRevenueForm(); return }
    if (act === 'wb-expense') { wbExpenseForm(); return }
    if (act === 'wb-receive') { wbReceive(Number(el.dataset.idx)); return }
    if (act === 'save-wb-order') { saveWbOrder(); return }
    if (act === 'save-wb-revenue') { saveWbRevenue(); return }
    if (act === 'save-wb-expense') { saveWbExpense(); return }
    if (act === 'pick-geo') { openGeoPicker(); return }
    if (act === 'confirm-geo') { confirmGeo(); return }
    if (act === 'geo-back') { backToForm(); return }
    if (act === 'geo-search') { geoSearch(); return }
    if (act === 'geo-pick') {
      const lat = parseFloat(el.dataset.lat)
      const lng = parseFloat(el.dataset.lng)
      if (window.__pickMap) {
        window.__pickUpdate(lat, lng, el.dataset.name)
        window.__pickMap.setView([lat, lng], 14)
      }
      const info = $('#pickInfo')
      if (info) info.innerHTML = '已选：<b>' + el.dataset.name + '</b> · 纬度 ' + lat.toFixed(6) + ' · 经度 ' + lng.toFixed(6)
      window.__picked = { lat: lat.toFixed(6), lng: lng.toFixed(6), city: el.dataset.city, place: el.dataset.name }
      return
    }
    if (act === 'map-region') { state.mapRegion = el.value; render(); return }
    if (act === 'export-map') { exportMapCSV(); return }
    if (act === 'export-map-page') { exportMapPage(); return }
    if (act === 'status-list') {
      setListStatus(el.dataset.list, Number(el.dataset.idx), el.dataset.status, el.dataset.next)
      return
    }
    if (act === 'set-status') {
      setStatus(el.dataset.mod, Number(el.dataset.idx), el.dataset.status, el.dataset.next)
      return
    }
    if (act === 'store') { storeDrawer(el.dataset.code); return }
    if (act === 'dish') { dishDrawer(el.dataset.code); return }
    if (act === 'bom-view') { bomView(el.dataset.code); return }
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
    if (act === 'close-modal') { tryCloseModal(); return }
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

  $('#overlay').addEventListener('click', function () {
    closeDrawer()
    if ($('#modal').classList.contains('show')) {
      if (FORM_CTX) tryCloseModal()
      else closeModal()
    }
  })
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

  function wbCurrentStore() {
    return D.stores.filter(function (x) { return x.name === state.wbStore })[0] || D.stores[0]
  }

  function wbOrderForm() {
    const st = wbCurrentStore()
    if (!st) { toast('请先新建门店'); return }
    const sups = D.suppliers.length ? D.suppliers.map(function (x) { return x.name }) : ['中央厨房']
    openModal('门店订货 · ' + st.name,
      '<div class="form-grid">' +
      '<label class="field"><span>品项</span><input class="input" id="wo_item" placeholder="例如：腊味瓦煲饭原料"></label>' +
      '<label class="field"><span>供应商</span><select class="input" id="wo_sup">' +
      sups.map(function (x) { return '<option>' + esc(x) + '</option>' }).join('') + '</select></label>' +
      '<label class="field"><span>数量</span><input class="input" id="wo_qty" type="number" value="2"></label>' +
      '<label class="field"><span>金额</span><input class="input" id="wo_amt" placeholder="例如：1,280.00"></label>' +
      '</div>',
      '<button class="btn" data-act="close-modal">取消</button>' +
      '<button class="btn primary" data-act="save-wb-order">提交订货</button>')
  }

  function saveWbOrder() {
    const st = wbCurrentStore()
    const item = $('#wo_item').value.trim()
    if (!item) { toast('请填写品项'); return }
    const amt = $('#wo_amt').value.trim() || '0.00'
    D.orders.unshift({
      no: 'PO' + todayStr(0).replace(/-/g, '') + String(Date.now()).slice(-4),
      store: st.name, supplier: $('#wo_sup').value, items: Number($('#wo_qty').value) || 1,
      amount: amt, status: '待收货', time: '刚刚', erp: false
    })
    persist(); closeModal(); render()
    toast('已提交订货，等待收货')
  }

  function wbReceive(idx) {
    if (!D.orders[idx]) return
    D.orders[idx].status = '已完成'
    persist(); render()
    toast('已确认收货：' + D.orders[idx].no)
  }

  function wbRevenueForm() {
    const st = wbCurrentStore()
    if (!st) { toast('请先新建门店'); return }
    const f = (label, id, ph, type) => '<label class="field"><span>' + label + '</span>' +
      '<input class="input" id="' + id + '" type="' + (type || 'text') + '" placeholder="' + (ph || '') + '"></label>'
    openModal('门店报营收 · ' + st.name,
      '<div class="form-grid">' +
      '<label class="field"><span>营业日期</span><input class="input" id="wr_date" type="date" value="' + todayStr(0) + '"></label>' +
      '<label class="field"><span>天气</span><select class="input" id="wr_weather"><option>晴</option><option>阴</option><option>雨</option><option>雪</option><option>其他</option></select></label>' +
      f('折前产品总收入', 'wr_gross', '0.00') + f('产品实收营业额', 'wr_net', '0.00') +
      f('现金总收入', 'wr_cashtotal', '0.00') + f('账单数', 'wr_bills', '0', 'number') +
      f('来客数', 'wr_guests', '0', 'number') + f('免单金额', 'wr_free', '0.00') +
      f('折扣金额', 'wr_discount', '0.00') + f('退单金额', 'wr_refund', '0.00') +
      f('退单数', 'wr_refundcnt', '0', 'number') + f('现金', 'wr_pay_cash', '0.00') +
      f('微信', 'wr_pay_wechat', '0.00') + f('支付宝', 'wr_pay_alipay', '0.00') +
      f('美团团购', 'wr_pay_meituan', '0.00') + f('抖音团购', 'wr_pay_douyin', '0.00') +
      f('会员卡', 'wr_pay_member', '0.00') +
      f('美团外卖单量', 'wr_tm_orders', '0', 'number') + f('美团外卖收入', 'wr_tm_rev', '0.00') +
      f('淘宝外卖单量', 'wr_tb_orders', '0', 'number') + f('淘宝外卖收入', 'wr_tb_rev', '0.00') +
      f('京东外卖单量', 'wr_jd_orders', '0', 'number') + f('京东外卖收入', 'wr_jd_rev', '0.00') +
      '</div>' +
      '<label class="field" style="display:block;margin-top:12px"><span>备注（影响营业额因素、特殊事件、事故等）</span>' +
      '<textarea class="input" id="wr_note" rows="3" style="width:100%;box-sizing:border-box"></textarea></label>',
      '<button class="btn" data-act="close-modal">取消</button>' +
      '<button class="btn primary" data-act="save-wb-revenue">提交日报</button>')
  }

  function saveWbRevenue() {
    const st = wbCurrentStore()
    const g = function (id) { const el = $('#wr_' + id); return el ? el.value.trim() : '' }
    const num = function (x) { return parseFloat(String(x || '').replace(/,/g, '')) || 0 }
    const net = g('net')
    if (!net) { toast('请填写产品实收营业额'); return }
    const bills = num(g('bills')), guests = num(g('guests'))
    const gross = num(g('gross')) || num(net)
    D.revenueDays.unshift({
      date: g('date') || todayStr(0), weather: g('weather'), store: st.name,
      revenue: fmt(num(net)), net: fmt(num(net)), guests: guests,
      gross: fmt(gross), cashTotal: fmt(num(g('cashtotal'))), bills: bills,
      avgBill: bills ? (gross / bills).toFixed(2) : '0.00',
      avgGuest: guests ? (num(net) / guests).toFixed(2) : '0.00',
      free: fmt(num(g('free'))), discount: fmt(num(g('discount'))),
      refund: fmt(num(g('refund'))), refundCount: num(g('refundcnt')),
      pay: { cash: num(g('pay_cash')), wechat: num(g('pay_wechat')), alipay: num(g('pay_alipay')),
        meituan: num(g('pay_meituan')), douyin: num(g('pay_douyin')), member: num(g('pay_member')) },
      takeout: {
        meituan: { orders: num(g('tm_orders')), revenue: num(g('tm_rev')) },
        taobao: { orders: num(g('tb_orders')), revenue: num(g('tb_rev')) },
        jd: { orders: num(g('jd_orders')), revenue: num(g('jd_rev')) }
      },
      note: g('note'), photos: [], diff: '0.00', status: '已提交'
    })
    persist(); closeModal(); render()
    toast('已提交营收日报，总部可复核')
  }

  function wbExpenseForm() {
    const st = wbCurrentStore()
    if (!st) { toast('请先新建门店'); return }
    openModal('门店报费用 · ' + st.name,
      '<div class="form-grid">' +
      '<label class="field"><span>事由</span><input class="input" id="we_reason" placeholder="例如：厨房排烟维修"></label>' +
      '<label class="field"><span>类别</span><input class="input" id="we_cat" value="设备采购、维修"></label>' +
      '<label class="field"><span>金额</span><input class="input" id="we_amt" placeholder="例如：806.00"></label>' +
      '</div>',
      '<button class="btn" data-act="close-modal">取消</button>' +
      '<button class="btn primary" data-act="save-wb-expense">提交申请</button>')
  }

  function saveWbExpense() {
    const st = wbCurrentStore()
    const reason = $('#we_reason').value.trim()
    if (!reason) { toast('请填写事由'); return }
    D.expenses.unshift({
      no: 'FY' + todayStr(0).replace(/-/g, '') + String(Date.now()).slice(-4),
      store: st.name, reason: reason, cat: $('#we_cat').value.trim() || '其他',
      amount: $('#we_amt').value.trim() || '0.00', status: '待审批', who: '店长', time: todayStr(0).slice(5)
    })
    persist(); closeModal(); render()
    toast('已提交费用申请，等待总部审批')
  }

  function startOnboarding() {
    openModal('第一步 · 建立品牌',
      '<div class="form-grid">' +
      '<label class="field"><span>品牌名称 <b style="color:#bb2d22">*</b></span>' +
      '<input class="input" id="b_name" placeholder="例如：多多餐饮"></label>' +
      '<label class="field"><span>品牌简称</span>' +
      '<input class="input" id="b_short" placeholder="例如：多多"></label>' +
      '<label class="field"><span>所在区域</span>' +
      '<input class="input" id="b_region" placeholder="例如：广州"></label>' +
      '<label class="field"><span>启用月份</span>' +
      '<input class="input" id="b_month" type="month" value="2026-12"></label>' +
      '</div>' +
      '<div style="color:#8b93a1;font-size:12.5px;line-height:1.9;margin-top:8px">' +
      '品牌是系统最上层：门店、菜品、供应商、员工都会挂在品牌下。<br>' +
      '建好品牌后，下一步是新建第一家门店。' +
      '</div>',
      '<button class="btn primary" data-act="save-brand">创建品牌，下一步建门店</button>')
  }

  function saveBrand() {
    const name = $('#b_name').value.trim()
    if (!name) { toast('请填写品牌名称'); $('#b_name').focus(); return }
    D.org = {
      name: name,
      short: $('#b_short').value.trim() || name,
      region: $('#b_region').value.trim() || '未设置',
      stores: D.stores.length,
      online: D.stores.filter(x => x.status === '营业中').length,
      month: $('#b_month').value || '2026-12'
    }
    persist()
    closeModal()
    go('stores')
    toast('品牌「' + name + '」已创建 · 下一步：新建第一家门店')
  }

  function showLogin() {
    const box = $('#login')
    const sel = $('#loginAccount')
    if (!box || !sel) return
    sel.innerHTML = ACCOUNTS.map(a =>
      '<option value="' + a.phone + '">' + a.label + '（' + a.phone + '）</option>'
    ).join('')
    box.hidden = false
    $('#loginForm').addEventListener('submit', async function (e) {
      e.preventDefault()
      const phone = sel.value
      const pwd = $('#loginPwd').value
      if (window.API && !API.isDemo()) {
        try {
          const r = await API.login(phone, pwd)
          const u = (r && r.user) || {}
          const acc = ACCOUNTS.filter(function (a) { return a.role === u.role })[0] || ACCOUNTS[0]
          AUTH.role = u.role || acc.role
          AUTH.label = acc.label
          AUTH.name = u.name || ''
          AUTH.perms = u.permissions || ['*']
          await loadRemoteState()
          setConn('ok', API.SUPABASE ? '云数据库' : '已连接后端')
        } catch (err) {
          backendDown = true
          setConn('bad', '后端未连接 · 演示模式')
          if (pwd !== '123456') {
            toast('后端暂时不可用；演示密码为 123456')
            return
          }
          applyRole(ACCOUNTS.filter(function (a) { return a.phone === phone })[0])
          toast('后端不可用，已进入演示模式（数据仅本机）')
        }
      } else {
        if (pwd !== '123456') { toast('密码错误，演示密码为 123456'); return }
        applyRole(ACCOUNTS.filter(function (a) { return a.phone === phone })[0])
      }
      box.hidden = true
      renderRoleSwitch()
      const wanted = location.hash.replace('#', '')
      state.page = (PAGES[wanted] && can(PAGE_PERMS[wanted])) ? wanted
                 : (allowedPages()[0] || 'dashboard')
      location.hash = state.page
      render()
      if (!D.org.name) {
        startOnboarding()
      } else {
        const d = readDraft()
        if (d && MODULES[d.key]) {
          openForm(d.key, d.idx)
          toast('已恢复上次未保存的填写')
        } else {
          toast('欢迎，' + AUTH.label)
        }
      }
    })
  }

  window.addEventListener('beforeunload', function (e) {
    if (FORM_CTX && formDirty()) { e.preventDefault(); e.returnValue = '' }
  })

  setInterval(function () {
    if (isDirty() && window.API && !API.isDemo() && !backendDown) pushState()
  }, 30000)

  window.addEventListener('online', function () {
    if (window.API && !API.isDemo() && isDirty()) pushState()
  })
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && window.API && !API.isDemo() && isDirty()) pushState()
  })

  const menuBtn = $('#menuBtn')
  if (menuBtn) menuBtn.addEventListener('click', function () { document.body.classList.toggle('nav-open') })
  const navMask = $('#navMask')
  if (navMask) navMask.addEventListener('click', function () { document.body.classList.remove('nav-open') })

  const initial = location.hash.replace('#', '')
  if (PAGES[initial]) state.page = initial

  if (!restore()) D = window.BLANK()

  if (window.API && API.isDemo()) {
    setConn('demo', '演示模式')
    showLogin()
  } else if (window.API) {
    setConn('', '等待登录')
    showLogin()
  } else {
    render()
  }
})()
