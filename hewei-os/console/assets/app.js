/* 总部运营后台 · 零依赖单页应用 */
(function () {
  let D = window.SEED

  /* ---------------- 基础工具 ---------------- */
  const $ = (s, r) => (r || document).querySelector(s)
  const fmt = n => Number(n).toLocaleString('zh-CN')
  const esc = s => String(s??'').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

  const NAV = [
    { group: '概览', items: [{id:'pos',label:'点单收银',perm:'store'},{ id: 'dashboard', label: '经营驾驶舱', icon: '◈', perm: 'dash' }] },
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
    pos:'点单收银',dashboard:'经营概览', workbench: '门店工作台', stores: '门店管理', storemap: '门店地图', revenue: '营收日报', prod: '生产配送',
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

  const SUBTITLES = {pos:'堂食、外卖与自提 · 人民币元',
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
    expenses: '按单据审核与驳回',
    finance: '按门店及月份核对收支',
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
    AUTH.perms = ROLE_PERMS[acc.role] || []
    if(window.PRIVATE&&acc.role==='REGION_MANAGER')AUTH.perms=AUTH.perms.filter(x=>!['approval','log'].includes(x))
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
    orderStatus: '全部', invStore: '', mapRegion: '全部', wbStore: '',
    finStore: '', finMonth: ''
  }

  /* ---------------- 小部件 ---------------- */
  const STATUS_CLASS = {'待开工':'warn','待检查':'warn','生产中':'progress','已收款':'ok','已退款':'danger','已发车':'blue','在售':'ok','待发车':'warn','待接单':'warn','待发货':'warn','已发货':'blue','待收货':'blue','已复核':'ok','低于安全线':'danger',
    '待审核': 'warn', '已审核': 'ok', '已驳回': 'danger',
    '待确认': 'warn', '有差异': 'danger', '已确认': 'ok',
    '合作中': 'ok', '暂停': '',
    '待审批': 'warn', '已通过': 'ok', '生效': 'ok',
    '在途': 'blue', '已签收': 'ok', '已完成': 'ok', '差异待复盘': 'danger',
    '启用': 'ok', '未分派': 'warn', '分派中': 'blue',
    '已退回':'danger','待复核': 'warn', '整改中': 'danger', '待复查': 'warn',
    '已提交': 'ok', '待提交': 'warn',
    '已结账': 'ok', '待结账': 'warn',
    '在职': 'ok', '试用期': 'warn', '离职': '',
    '正常': 'ok', '30 天内到期': 'warn', '7 天内到期': 'danger', '已过期': 'danger',
    '已发放': 'ok', '待发放': 'warn',
    '通过': 'ok', '未通过': 'danger'
  }

  function tag(s) {
    return '<span class="tag ' + (STATUS_CLASS[s] || '') + '">' + esc(s) + '</span>'
  }

  function table(cols, rows, numCols) {
    const isNum = i => (numCols || []).indexOf(i) >= 0
    const head = cols.map((c, i) => '<th class="' + (isNum(i) ? 'num' : '') + '">' + c + '</th>').join('')
    const body = rows.length
      ? rows.map(r =>
          '<tr>' + r.map((v, i) => '<td class="' + (isNum(i) ? 'num' : '') + '">' + v + '</td>').join('') + '</tr>'
        ).join('')
      : '<tr><td colspan="' + cols.length + '" style="text-align:center;color:#8b93a1;padding:44px 12px;font-size:13px">' +
        '暂无记录</td></tr>'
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
    return '<div class="grid kpi-list" style="--cols:' + items.length + '">' +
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
      '<div style="color:var(--muted);font-size:12px">' + desc + '</div></div>' +
      '<button class="btn sm primary" data-act="go" data-page="' + page + '">' + btnText + '</button></div>'
  }

  /* ---------------- 演示数据的增删改 ---------------- */
  let modalDraft
  const lastForm=()=>['last-form',AUTH.role]
  function formId(key,idx){
    const r=MODULES[key].list()[idx]
    return ['form',AUTH.role,key,idx<0?null:r?.no||r?.code||r?.phone||JSON.stringify(r)]
  }
  let FORM_CTX=null
  function persist(){
    if(!window.PRIVATE||['HQ_ADMIN','MERCHANDISER'].includes(PRIVATE.role))D.dishes.forEach(d=>d.hasBom=D.boms.some(b=>b.dish===d.name))
    Space.save(D)
    if($("#modal").classList.contains("show"))modalDraft?.done()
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
      box.innerHTML = '<div style="color:var(--muted);font-size:12.5px;padding:4px 2px">' +
        '没有匹配的城市或区县。可以直接在地图上点选，或换个关键词。</div>'
      return
    }
    box.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:6px">' + list.map(function (x) {
      return '<button class="btn sm" type="button" data-act="geo-pick" data-name="' + esc(x[0]) +
        '" data-city="' + esc(x[1]) + '" data-lng="' + x[2] + '" data-lat="' + x[3] + '">' + esc(x[0]) + '</button>'
    }).join('') + '</div>'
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
      const draft = Drafts.get(formId(back.key,back.idx))
      if (draft) {
        draft.values.lng = p.lng
        draft.values.lat = p.lat
        if (!draft.values.address) draft.values.address = p.place || p.city
        if (!draft.values.region) draft.values.region = p.city
        Drafts.put(formId(back.key,back.idx),draft)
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
    const blob = new Blob([mime==='application/json'?text:'\ufeff'+text], { type: mime || 'text/plain;charset=utf-8' })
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
      '<div style="color:var(--muted);font-size:12px;margin-top:4px">共 ' + pts.length + ' 家门店 · ' +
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
      '<span style="color:var(--muted);font-size:12px;margin-left:auto">共 ' + D.stores.length + ' 家门店，' +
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
        '<span class="name">' + esc(b.dish) + '</span><br><span style="color:var(--muted);font-size:11px">' + esc(b.code) + '</span>',
        '<span class="tag ' + (b.scope === '门店版' ? 'warn' : (b.scope === '半成品' ? 'blue' : '')) + '">' + esc(b.scope) + '</span>',
        esc(b.version), esc(b.cost), esc(costRate(b)), esc(b.effective), tag(b.status)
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
        '<span class="name">' + esc(d.name) + '</span><br><span style="color:var(--muted);font-size:11px">' + esc(d.code) + '</span>',
        esc(d.cat), esc(d.price), esc(d.cost),
        !d.hasBom ? '<span class="tag danger">缺 BOM</span>' : esc(costRate(Rules.activeBom(D,d.name,day())||{dish:d.name,cost:d.cost})),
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

        { k: 'rate', label: '成本率', ph: '30.0%' },
        { k: 'status', label: '状态', type: 'select', options: ['营业中', '筹备中'] },
        { k: 'todo', label: '待办数', type: 'number' }
      ],
      cells: s => [
        '<span class="name">' + esc(s.name) + '</span><br><span style="color:var(--muted);font-size:11px">' + esc(s.code) + '</span>',
        esc(s.region),
        '<span class="tag ' + (s.type === '直营' ? 'blue' : '') + '">' + esc(s.type) + '</span>',
        esc(s.manager), esc(s.seats), '<span class="strong">' + money(storeRevenue(s)) + '</span>', esc(s.rate),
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
        '<span class="name">' + esc(s.name) + '</span><br><span style="color:var(--muted);font-size:11px">' + esc(s.code) + '</span>',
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
        { k: 'time', label: '日期', type:'date', required:true }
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
      '<button class="btn sm negative" data-act="del" data-mod="' + key + '" data-idx="' + idx + '">删除</button>'
  }

  function crudCard(key, title, sub, filters, cols, list, numCols, extraActions) {
    const mod = MODULES[key]
    mod.visible=list
    const rows = list.map(o => mod.cells(o).concat([rowOps(key, o)]))
    const actions = (extraActions || '') +
      '<button class="btn" data-act="export" data-mod="' + key + '">导出</button>' +
      '<button class="btn primary" data-act="new" data-mod="' + key + '">新建' + mod.name + '</button>'
    return card(title, sub, actions, (filters ? filterBar(filters) : '') +
      table(cols.concat(['操作']), rows, numCols))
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

  function saveDraft() {
    if (!FORM_CTX) return
    const {key,idx,id}=FORM_CTX
    const ok=Drafts.put(id,{values:collectForm(MODULES[key])})
    if(ok)Drafts.put(lastForm(),{key,idx,id})
    $('#formHint').textContent=ok?'草稿已自动保存到本机':'本次未保存'
  }
  function clearDraft() {
    Drafts.done(FORM_CTX.id)
    Drafts.put(lastForm(),null)
  }
  function tryCloseModal() {
    FORM_CTX=null
    closeModal()
    return true
  }

  function openForm(key, idx) {
    const mod = MODULES[key]
    const rec = Object.assign({}, idx >= 0 ? mod.list()[idx] : {})
    if(idx>=0&&(rec.posted&&key!=='transfers'||key==='transfers'&&rec.received))return toast('此单已过账，无法编辑')
    const id=formId(key,idx)
    let draft=Drafts.get(id)
    if(!draft&&!window.PRIVATE&&AUTH.role==='HQ_ADMIN'){
      try{
        const legacy=JSON.parse(localStorage.getItem(Space.key+'-draft'))
        if(legacy?.key===key&&legacy.idx===idx&&(idx<0||['code','no','phone'].some(k=>rec[k]&&legacy.values[k]===rec[k]))){
          draft=legacy
          if(Drafts.put(id,draft))localStorage.removeItem(Space.key+'-draft')
        }
      }catch{}
    }
    if(draft)Object.assign(rec,draft.values)
    if(idx<0&&mod.fields.some(f=>f.k==='no')&&!rec.no)rec.no=Ledger.id(key.slice(0,3).toUpperCase())
    const body = mod.fields.map(f => {
      const v = rec[f.k] != null ? rec[f.k] : f.type==='date' && ['time','date'].includes(f.k)?day():''
      let input
      if(f.type==='textarea'){
        input=`<textarea class="input" style="height:130px" rows="5" id="f_${f.k}" placeholder="${esc(f.ph)}">${esc(v)}</textarea>`
      }else if (f.type === 'select') {
        const opts = typeof f.options === 'function' ? f.options() : f.options
        input = '<select class="input" id="f_' + f.k + '">' +
          opts.map(o => '<option' + (String(v) === o ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>'
      } else if (f.type === 'geo') {
        input = '<div style="display:flex;gap:8px;align-items:center">' +
          '<input class="input" id="f_address" value="' + esc(rec.address || '') + '" placeholder="详细地址，例如：广州市天河区天河路 385 号">' +
          '<button class="btn sm" type="button" data-act="pick-geo">地图选点</button></div>' +
          '<div style="display:flex;gap:8px;margin-top:6px">' +
          '<input class="input" id="f_lng" value="' + esc(rec.lng || '') + '" placeholder="经度，如 113.324">' +
          '<input class="input" id="f_lat" value="' + esc(rec.lat || '') + '" placeholder="纬度，如 23.135">' +
          '</div>'
      } else {
        const t=['number','date','month','time'].includes(f.type)?f.type:'text'
        input = '<input class="input" id="f_' + f.k + '" type="' + t + '" value="' + esc(v) + '" placeholder="' + esc(f.ph || '') + '">'
      }
      const tag = f.type === 'geo' ? 'div' : 'label'
      return '<' + tag + ' class="field"><span>' + f.label +
        (f.required ? ' <b style="color:#bb2d22">*</b>' : '') + '</span>' + input + '</' + tag + '>'
    }).join('')
    openModal((idx >= 0 ? '编辑' : '新建') + mod.name,
      '<small role="status" class="draftStatus" id="formHint">'+(draft?'已恢复本机草稿 · 尚未提交':'')+'</small><div class="form-grid">' + body + '</div>',
      '<button class="btn" data-act="discard-form">放弃草稿</button><button class="btn" data-act="close-modal">稍后填写</button>' +
      '<button class="btn primary" data-act="save-form" data-mod="' + key + '" data-idx="' + idx + '">保存</button>')
    FORM_CTX={key,idx,id}
    const mb = $('#modalBody')
    mb.oninput = saveDraft
    mb.onchange = saveDraft
    const nameEl = $('#f_' + (mod.fields[0] && mod.fields[0].k))
    if(key==='transfers'&&rec.sent)for(const el of mb.querySelectorAll('input,select'))el.disabled=el.id!=='f_status'
    if(key==='stocktakes'&&rec.review)for(const el of mb.querySelectorAll('input,select'))el.disabled=!['f_status','f_counted'].includes(el.id)
    if (nameEl) nameEl.focus({preventScroll:true})
  }

  function saveForm(key, idx) {
    const mod = MODULES[key]
    const list = mod.list()
    const rec = idx >= 0 ? {...list[idx]} : {}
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
    if(list.some((x,i)=>i!==idx&&((rec.code&&x.code===rec.code)||(rec.no&&x.no===rec.no)||(['stores','suppliers','dishes'].includes(key)&&x.name===rec.name))))return toast('编码、名称或单号已存在')
    if(mod.fields.some(field=>field.type==='number'&&rec[field.k]!==''&&(!Number.isFinite(rec[field.k])||rec[field.k]<0)))return toast('请核对数字，不能为负数')
    if(['adjustments','requests','asks'].includes(key)&&!(rec.qty>0))return toast('数量须大于零')
    if(['payments','journal','invoices'].includes(key)&&!Ledger.validMoney(rec.amount))return toast('金额须大于零且不超过两位小数')
    const failure=prepareRecord(key,rec,list[idx],idx)
    if(failure)return toast(failure)
    if(key==='expenses'&&!Ledger.validMoney(rec.amount))return toast('请核对金额')
    if(key==='dishes'&&rec.status==='在售'&&!Ledger.validMoney(rec.price))return toast('在售菜品请填写有效售价')
    if(idx>=0&&['suppliers','dishes'].includes(key)&&rec.name!==list[idx].name){
      const field=key==='suppliers'?'supplier':'dish'
      for(const rows of Object.values(D).filter(Array.isArray))for(const x of rows){
        if(x[field]===list[idx].name)x[field]=rec.name
      }
    }
    if(key==='stores'&&idx>=0&&rec.name!==list[idx].name){
      for(const rows of Object.values(D).filter(Array.isArray))for(const x of rows){
        if(x.store===list[idx].name)x.store=rec.name
        if(x.to===list[idx].name)x.to=rec.name
        if(x.from===list[idx].name)x.from=rec.name
      }
    }
    if(key==='boms'&&!D.dishes.length)return toast('请先新建菜品')
    if (idx < 0) list.unshift(rec)
    else list[idx]=rec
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
    if(key==='asks'&&D.quotations.some(q=>q.ask===o.no)||key==='quotations'&&D.asks.some(a=>a.no===o.ask&&a.posted)||key==='payments'&&D.invoices.some(v=>v.ref===o.no))return toast('已有下游单据，不能删除')
    if(o.posted||o.sent||key==='expenses'&&Rules.locked(D,o.store,o.time)||key==='plans'&&D.orders.some(x=>x.plan===o.no))return toast('已过账或已有下游单据，不能删除')
    if(key==='members'&&D.wallet.some(x=>x.member===o.phone))return toast('会员已有余额流水，不能删除')
    if(key==='dishes'&&(D.boms.some(x=>x.dish===o.name)||D.sales.some(s=>s.lines.some(x=>x.code===o.code))))return toast('菜品已使用，请改为停售')
    if(key==='stores'&&Object.values(D).filter(Array.isArray).some(rows=>rows.some(x=>x.store===o.name||x.to===o.name||x.from===o.name)))return toast('该门店已关联单据，请先核对关联记录')
    if(key==='suppliers'&&D.orders.some(x=>x.supplier===o.name))return toast('已有采购单，请改为暂停合作')
    const label = o.dish || o.name || o.title || o.no || o.code || mod.name
    if (!window.confirm('确定删除「' + label + '」？')) return
    list.splice(idx, 1)
    persist()
    render()
    toast('已删除：' + label)
  }

  function setStatus(key, idx, status, note) {
    const o = MODULES[key].list()[idx]
    if(key==='expenses'&&Rules.locked(D,o.store,o.time))return toast('该月已结账')
    o.status = status
    persist()
    render()
    toast((o.no || o.name || MODULES[key].name) + '：' + (note || status))
  }

  function setListStatus(listName, idx, status, note) {
    const list = D[listName]
    if (!list || !list[idx]) return
    if(listName==='vouchers'){
      const v=list[idx]
      if(status==='待结账'&&!confirm('确认反结账并允许修改该月账目？'))return
      if(status==='已结账'&&D.revenueDays.some(r=>(r.store===v.store||v.store==='全部门店')&&r.date.startsWith(v.period)&&!Ledger.approved(r))&&!confirm('此月有未复核或已退回日报，未计入日报统计。结账后需要先反结账才能处理。仍要结账吗？'))return
      v.count=voucherCount(v.store,v.period)
      v.time=day()
    }
    list[idx].status = status
    persist()
    render()
    toast(note || ('已更新为：' + status))
  }

  function exportTable(name,button) {
    const tb = button?.closest('.card')?.querySelector('table')||document.querySelector('#view table')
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
      ['品项', o.item?o.item+' × '+o.qty+o.unit:o.items+' 项'], ['金额', o.amount + ' 元'],
      ['实收', o.receivedQty??'—'], ['验收说明',o.quality?o.quality+' · '+o.reason:'—'], ['应付', (o.payable??o.amount)+' 元'],
      ['说明',o.reason||'—'],['订货方案',D.schemes.find(s=>s.no===o.scheme)?.name||'—'],['提交时间', o.time], ['是否推 ERP', o.erp ? '已推送' : '未推送']
    ])
  }

  function detailRevenue(idx) {
    const r = D.revenueDays[idx]
    if (!r) return
    const kv = (k, v) => '<div class="kv"><span class="k">' + k + '</span><span class="v">' + esc(v == null || v === '' ? '—' : v) + '</span></div>'
    let html = '<div class="section-title">日报表汇总</div>' +
      kv('营业日期 / 天气', r.date + ' · ' + (r.weather || '—')) +
      kv('折前产品总收入', r.gross ?? '—') +
      kv('产品实收营业额', r.net ?? r.revenue) +
      kv('现金总收入', r.cashTotal ?? '—') +
      '<div class="section-title">基本信息</div>' +
      kv('账单数', r.bills != null ? r.bills : '—') +
      kv('账单均价', r.avgBill || '—') +
      kv('来客数', r.guests) +
      kv('客单价', r.avgGuest || '—') +
      kv('免单金额', r.free ?? '—') +
      kv('折扣金额', r.discount ?? '—') +
      kv('退单金额', r.refund ?? '—') +
      kv('退单数', r.refundCount != null ? r.refundCount : '—')
    if (r.pay) {
      html += '<div class="section-title">支付结构</div>' +
        kv('现金', fmt(r.pay.cash || 0)) + kv('微信', fmt(r.pay.wechat || 0)) +
        kv('支付宝', fmt(r.pay.alipay || 0)) + kv('美团团购', fmt(r.pay.meituan || 0)) +
        kv('抖音团购', fmt(r.pay.douyin || 0)) + kv('会员卡', fmt(r.pay.member || 0))
    }
    if (r.takeout) {
      html += '<div class="section-title">外卖收入</div>' +
        kv('美团外卖', (r.takeout.meituan?.orders || 0) + ' 单 · ' + fmt(r.takeout.meituan?.revenue || 0) + ' 元') +
        kv('淘宝外卖', (r.takeout.taobao?.orders || 0) + ' 单 · ' + fmt(r.takeout.taobao?.revenue || 0) + ' 元') +
        kv('京东外卖', (r.takeout.jd?.orders || 0) + ' 单 · ' + fmt(r.takeout.jd?.revenue || 0) + ' 元')
    }
    if (r.note) html += '<div class="section-title">备注</div><div style="color:var(--ink2);font-size:13px;line-height:1.8">' + esc(r.note) + '</div>'
    if (r.photos && r.photos.length) {
      html += '<div class="section-title">图片</div>' +
        r.photos.map(function (src) { return '<img src="' + esc(src) + '" style="width:100%;border-radius:8px;margin-bottom:8px">' }).join('')
    }
    html += '<div class="kv" style="margin-top:10px"><span class="k">状态</span><span class="v">' + esc(r.status) + '</span></div>'
    if(r.returnReason)html+=kv('退回原因',r.returnReason)
    if(r.receipt){
      const x=r.receipt
      html+=kv('小票检测',x.quality||[x.uncertain?'识别可信度低':'',x.date||'日期待核对',x.amount==null?'金额待核对':(x.totalOnly?'合计':'实收')+' ¥'+x.amount+(cents(x.amount)!==cents(r.net)?' · 金额不符':''),x.date&&x.date!==r.date?'日期不符':''].filter(Boolean).join(' · '))
    }
    for(const h of r.history||[])html+=kv(h.action?esc(h.action):'记录',[h.time,h.who,h.date,'¥'+h.net,h.reason].filter(Boolean).join(' · '))
    openDrawer(r.store+' · ' + r.date,html,reportButtons(r,idx,false))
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

  function genVouchers() {
    const period = todayStr(0).slice(0, 7)
    let n = 0
    D.stores.forEach(function (st, i) {
      const has = D.vouchers.filter(function (v) { return v.store === st.name && v.period === period })[0]
      if (!has) {
        D.vouchers.push({ period: period, store: st.name, count: Ledger.daily(D).filter(x=>x.store===st.name&&x.date.startsWith(period)).length+D.expenses.filter(x=>x.store===st.name&&x.status==='已通过'&&x.time.startsWith(period)).length, status: '待结账', time: '—' })
        n++
      }
      const voucher=D.vouchers.find(x=>x.store===st.name&&x.period===period)
      if(voucher.status==='待结账')voucher.count=voucherCount(st.name,period)
    })
    persist(); render()
    toast(n ? '已生成 ' + period + ' 凭证 ' + n + ' 家门店' : period + ' 凭证已存在')
  }

  function inspectDispatch() {
    let n = 0
    D.stores.forEach(function (st) {
      const has = D.inspections.filter(function (x) { return x.store === st.name && x.date===day() })[0]
      if (!has) {
        D.inspections.push({ store: st.name, type: 'QSC 巡检', score: 0, issues: 0, status: '待检查', date: todayStr(0) })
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
        D.stocktakes.push({ no: Ledger.id('ST'), store: st.name,
          wh: '原料仓', type: '月度全盘', diff: '0.00', status: '待审核' })
        n++
      }
    })
    persist(); render()
    toast(n ? '已下发 ' + n + ' 家门店的盘点任务' : '已有待审核盘点单')
  }

  function startRecon() {
    const period = todayStr(0).slice(0, 7)
    const sups = D.suppliers
    let n = 0
    sups.forEach(function (sp) {
      const has = D.recons.filter(function (r) { return r.supplier === sp.name && r.period === period })[0]
      if (!has) {
        D.recons.push({ supplier: sp.name, period: period, payable: money(sum(D.orders.filter(o=>o.supplier===sp.name&&o.status==='已完成'&&o.received?.startsWith(period)).map(o=>({...o,amount:o.payable??o.amount})),'amount')), diff: '0.00', status: '待确认', date: todayStr(0) })
        n++
      }
    })
    persist(); render()
    toast(n ? '已发起 ' + n + ' 家供应商对账' : '本期对账已发起')
  }

  function bomDiagnose() {
    const missing = D.dishes.filter(d=>!D.boms.some(b=>b.dish===d.name))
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
      D.boms.push({ code: Ledger.id('B'), dish: d.name, scope: '集团版', version: 'v1',
        cost: d.cost || '0.00', rate: d.rate || '—', effective: todayStr(0), status: '待审批' })
      d.hasBom = true
      n++
    })
    persist(); closeDrawer(); render()
    toast(n ? '已建 ' + n + ' 张草稿成本卡，待审批' : '没有需要补的菜品')
  }

  function bomImport() {
    openModal('批量建成本卡',
      '<div style="color:var(--ink2);font-size:13px;line-height:1.9">' +
      '为所有缺成本卡的菜品创建草稿卡（v1，待审批），' +
      '生成后可在「BOM 成本卡」里逐条编辑成本。</div>',
      '<button class="btn" data-act="close-modal">取消</button>' +
      '<button class="btn primary" data-act="bom-autocreate">一键生成草稿卡</button>')
  }

  function exportModule(key) {
    const mod = MODULES[key]
    const keys = mod.fields.map(f => f.k)
    const head = mod.fields.map(f => f.label)
    const rows = (mod.visible||mod.list()).map(o => keys.map(k => {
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

  const {day,cents,num} = Ledger
  const money = n => Number(n).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})
  const sum = (rows,field) => rows.reduce((a,x)=>a+cents(x[field]),0)/100
  const options=(items,v)=>items.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('')
  const ctl=(text,action,cls='')=>`<button class="btn ${cls}" data-act="${action}">${text}</button>`
  const jump=(text,page,cls='')=>`<button class="btn ${cls}" data-act="go" data-page="${page}">${text}</button>`
  const payNames={wechat:'微信支付',alipay:'支付宝',meituan:'美团团购',cash:'现金',member:'会员卡',douyin:'抖音团购'}
  const colors=['#295c45','#b3da78','#EF8B50','#859ac4','#649c7c','#ba88b9']
  function stats(rows){
    const net=sum(rows,'net'), guests=sum(rows,'guests'), bills=sum(rows,'bills')
    return [net,bills,guests,guests?net/guests:0]
  }
  function pathFor(points){
    return points.map(([x,y],i)=>{
      if(!i)return 'M'+x+' '+y
      const [a,b]=points[i-1],mid=(x+a)/2
      return `C${mid} ${b} ${mid} ${y} ${x} ${y}`
    }).join(' ')
  }
  function spark(values,i){
    const min=Math.min(...values),max=Math.max(...values)
    const path=pathFor(values.map((v,j)=>[j*100/(values.length-1),32-(v-min)*28/(max-min||1)]))
    return `<svg class="spark" viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fill${i}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".32"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="${path} L100 36 H0 Z" fill="url(#fill${i})"/><path d="${path}" stroke="currentColor" stroke-width="2" fill="none"/></svg>`
  }
  function trend(dates,series,previous){
    const max=Math.max(1,...series,...previous)
    const step=10**Math.floor(Math.log10(max/4))
    const ceiling=Math.ceil(max/4/step)*step*4
    const pts=arr=>arr.map((v,i)=>[i*700/(arr.length-1),200-200*v/ceiling])
    const now=pts(series),line=pathFor(now)
    return `<div class="plot">
      ${Array.from({length:5},(_,i)=>`<div class="tick" style="top:${25*i}%"><span>${fmt(ceiling*(4-i)/4)}</span></div>`).join('')}
      <svg viewBox="0 0 700 200" preserveAspectRatio="none" aria-label="实收营收对比图">
        <defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="#6aa56e" stop-opacity=".23"/><stop offset="1" stop-color="#6aa56e" stop-opacity=".01"/></linearGradient></defs>
        <path d="${line} L700 200 H0 Z" fill="url(#area)"/>
        <path d="${pathFor(pts(previous))}" fill="none" stroke="#adb9ac" stroke-width="2" stroke-dasharray="5 6"/>
        <path d="${line}" fill="none" stroke="#2a6849" stroke-width="2.5"/>
      </svg>
      ${now.map(([x,y],i)=>`<button class="pt" style="left:${x/7}%;top:${y/2}%" aria-label="${dates[i]} 实收 ${money(series[i])} 元"><span style="${y<104?'top:24px;bottom:auto;':''}${x<215?'left:-10px':x>485?'right:-10px':'left:50%;transform:translateX(-50%)'}">${dates[i]}<br>本期　¥${money(series[i])}<br>上期　¥${money(previous[i])}</span></button>${i%Math.ceil(dates.length/8)===0?`<label style="left:${x/7}%">${dates[i].slice(5).replace('-','/')}</label>`:''}`).join('')}
    </div>`
  }
  function insight(rows, dates) {
    const top = dates.map(date=>({date,value:sum(rows.filter(r=>r.date===date),'net')}))
      .sort((a,b)=>b.value-a.value)[0]
    const share = top.value && sum(rows,'net')>0 ? (100*top.value/sum(rows,'net')).toFixed(1) : 0
    const label = top.date.slice(5).replace('-','月')+'日'
    const note = share ? `<h3>${label}实收最高</h3>
        <p>当天实收 <b>¥${money(top.value)}</b>，占本期实收的 <b>${share}%</b>。</p>`
      : `<h3>${rows.length?'本期暂无实收':'等待第一笔营收'}</h3>
        <p>${rows.length?'核对本期日报和收银记录，或切换统计周期。':'选择门店填报日报或登记收银，查看每日营收变化。'}</p>`
    const action = share && can('daily') ? jump('查看门店日报 '+icon('ArrowRight',15),'daily','lime')
      : can('store') ? jump('进入门店工作台 '+icon('ArrowRight',15),'workbench','lime')
      : can('report') ? jump('查看报表 '+icon('ArrowRight',15),'reports','lime') : ''
    return `<section class="insight"><h2>${icon('Sparkles',18)} 经营洞察</h2>${note}${action}</section>`
  }

  function paymentMix(rows) {
    const amounts = Object.entries(payNames).map(([id,name],i)=>({
      name,color:colors[i],value:rows.reduce((a,r)=>a+cents(r.pay?.[id]),0)
    })).filter(x=>x.value>0)
    const total=amounts.reduce((s,x)=>s+x.value,0)
    if(!total)return emptyPanel('Wallet','暂无支付明细')
    let start=0
    const ring=amounts.map(x=>{const a=start;start+=100*x.value/total;return x.color+' '+a+'% '+start+'%'}).join(',')
    return `<div class="paymix"><div class="ring" style="background:conic-gradient(${ring})">
      <div><b>${amounts.length}</b>支付方式</div></div>
      <div>${amounts.map(x=>`<p><i style="background:${x.color}"></i>${x.name} <span>¥${money(x.value/100)}</span><b>${(x.value*100/total).toFixed(1)}%</b></p>`).join('')}</div></div>`
  }

  const emptyPanel = (glyph,text) => `<div class="no-data">${icon(glyph,26)}${text}</div>`

  function pageDashboard(){
    if(!D.org.name)return card('建立品牌','请先创建品牌，再录入门店',ctl('建立品牌','open-brand','primary'),'')
    if(!D.stores.length)return card('建立第一家门店','完成基础档案后即可订货和填报营收','',
      '<div class="card-b">'+stepRow(1,'门店资料','录入门店、负责人及区域','stores','新建门店')+stepRow(2,'菜单与成本','维护菜品与成本卡','products','维护菜品')+stepRow(3,'供应商资料','订货前建立供应商档案','suppliers','维护供应商')+'</div>')
    const n=state.days||7,all=Ledger.daily(D)
    const dates=Array.from({length:n},(_,i)=>day(n-1-i))
    const store=D.stores.some(s=>s.name===state.scope)?state.scope:'全部门店'
    const include=x=>store==='全部门店'||x.store===store
    const scope=all.filter(include)
    const daily=Array.from({length:n*2},(_,i)=>stats(scope.filter(x=>x.date===day(2*n-1-i))))
    const rows=scope.filter(x=>x.date>=dates[0]&&x.date<=day())
    const old=stats(scope.filter(x=>x.date>=day(2*n-1)&&x.date<dates[0]))
    const values=stats(rows)
    const kpis=values.map((v,i)=>{
      const has=rows.length&&(i!==3||values[2])
      const change=has&&old[i]?Number(((v/old[i]-1)*100).toFixed(1)):null
      const delta=change===null?'—':change===0?'持平':icon(change<0?'ArrowDownRight':'ArrowUpRight',14)+Math.abs(change).toFixed(1)+'%'
      return `<section class="metric m${i}">
        <div>${icon(['Wallet','ReceiptText','Users','CircleDollarSign'][i],16)}${['实收营业额','账单数','来客数','客单价'][i]}</div>
        <strong>${!has?'—':i===0||i===3?'<span>¥</span>'+money(v):fmt(v)}</strong>
        <small>较上期 <b class="${change<0?'minus':''}">${delta}</b></small>
        ${has?spark(daily.slice(n).map(x=>x[i]),i):''}</section>`
    }).join('')
    const tasks=[
      ['ReceiptText','营收待复核',D.revenueDays.filter(x=>['待复核','已提交'].includes(x.status)).length,'revenue'],
      ['Wallet','费用待审批',D.expenses.filter(x=>x.status==='待审批').length,'expenses'],
      ['Truck','采购待收货',D.orders.filter(Ledger.ready).length,'purchase'],
      ['ClipboardCheck','计划待审核',D.plans.filter(x=>x.status==='待审核').length,'plans']
    ].filter(t=>can(PAGE_PERMS[t[3]]))
    const rank=D.stores.map(s=>[s,...stats(rows.filter(x=>x.store===s.name))])
      .filter(([s])=>rows.some(x=>x.store===s.name)).sort((a,b)=>b[1]-a[1])
    const stock=Ledger.stock(D).filter(include)
    const low=stock.filter(x=>num(x.stock)<num(x.safe)).sort((a,b)=>a.stock/a.safe-b.stock/b.safe)
    const showPay=state.chart==='payments'
    const controls=`<div class="tools">
      <label>${icon('Store',16)}<select aria-label="筛选门店" id="scope">${options(['全部门店',...D.stores.map(s=>s.name)],store)}</select>${icon('ChevronDown',13)}</label>
      <label>${icon('CalendarDays',16)}<select aria-label="统计周期" id="days">${[7,14,30].map(x=>`<option value="${x}" ${n===x?'selected':''}>近 ${x} 天</option>`).join('')}</select>${icon('ChevronDown',13)}</label>
      ${can('store')?jump(icon('Plus',16)+' 开单收银','pos','primary'):''}</div>`
    const heading=(title,label,page)=>`<div class="heading"><h2>${title}</h2>${can(PAGE_PERMS[page])?jump(label+icon('ChevronRight',14),page,'plain'):''}</div>`
    return `<div class="dash">
      <div class="dashhead"><h1>经营概览</h1>${controls}</div>
      <div class="metrics">${kpis}</div>
      <div class="analysis">
        <section class="analysis-main"><div class="heading">
          <div class="chart-tabs"><button data-chart="trend" aria-pressed="${!showPay}">营收趋势</button>
          <button data-chart="payments" aria-pressed="${showPay}">支付构成</button></div>
          ${showPay?'<small>已填金额 · 人民币元</small>':'<div class="legend">本期 <i></i> 上期</div>'}</div>
          ${showPay?paymentMix(rows):rows.length?trend(dates,daily.slice(n).map(x=>x[0]),daily.slice(0,n).map(x=>x[0])):
            emptyPanel('ChartNoAxesCombined','所选期间暂无营收记录')}
        </section>
        ${insight(rows,dates)}
      </div>
      <div class="detail-panels">
        <section>${heading('门店营收排行','全部门店','stores')}
          ${rank.length?`<div class="leaderboard"><div><span>排名</span><span>门店</span><span>实收（元）</span><span>账单数</span></div>
          ${rank.slice(0,5).map(([s,v,b],i)=>`<div><span><em>${i+1}</em></span><strong>${esc(s.name)}</strong><span>${money(v)}</span><span>${fmt(b)}</span></div>`).join('')}</div>`:emptyPanel('Store','暂无可排名的门店')}
        </section>
        ${can('inventory')?`<section>${heading('库存预警','查库存','inventory')}
          ${low.length?`<div class="warnings">${low.slice(0,3).map(x=>`<div>
            <div><strong>${esc(x.material)}</strong><small>${esc(x.store)} · 余 ${esc(x.stock)} ${esc(x.unit)}</small></div>
            <span class="tag ${x.stock<=0?'danger':'warn'}">${x.stock<=0?'已缺货':'缺 '+(num(x.safe)-num(x.stock)).toLocaleString('zh-CN',{maximumFractionDigits:4})+' '+esc(x.unit)}</span>
          </div>`).join('')}</div>`:emptyPanel('PackageCheck',stock.length?'库存均在安全线以上':'暂无库存记录')}</section>`:''}
        ${tasks.length?`<section><div class="heading"><h2>今日待办</h2><small>全部门店</small></div>
          <div class="todos">${tasks.map(([ic,title,v,p])=>`<button data-act="go" data-page="${p}"><i>${icon(ic,16)}</i>${title}<b>${v}</b>${icon('ChevronRight',14)}</button>`).join('')}</div></section>`:''}
      </div>
      <small class="caption">按营业日期汇总，仅已复核日报计入统计，其他日期按有效收银流水汇总。上期为此前连续 ${n} 天。</small>
    </div>`
  }

  function storePicker(id,value){
    return `<select class="select" aria-label="选择门店" id="${id}">${options(D.stores.map(s=>s.name),value)}</select>`
  }
  const basket=new Map()
  const cartFields=['guests','pay','service','posMember','posCoupon']
  const cartId=()=>['cart',AUTH.role,wbCurrentStore()?.name]
  function restoreCart(){
    basket.clear()
    const saved=Drafts.get(cartId())
    for(const key of cartFields)state[key]=saved?.[key]
    for(const [code,qty] of saved?.items||[])basket.set(code,qty)
  }
  function saveCart(){
    Drafts.put(cartId(),{items:[...basket],...Object.fromEntries(cartFields.map(k=>[k,state[k]]))})
  }
  function selectStore(value){
    state.wbStore=value
    Drafts.put(['store',AUTH.role],value)
    restoreCart()
  }
  document.addEventListener('input',e=>{
    if(e.target.id==='guests'){state.guests=e.target.value;saveCart()}
  })
  function cart(){
    return Array.from(basket,([code,qty])=>{
      const dish=D.dishes.find(x=>x.code===code)
      return {...dish,qty,amount:cents(dish?.price)*qty/100}
    })
  }
  function pagePOS(){
    if(!D.stores.length)return pageDashboard()
    const st=wbCurrentStore().name
    const dishes=D.dishes.filter(x=>x.status==='在售'&&Ledger.validMoney(x.price))
    const items=cart()
    const receipts=D.sales.filter(x=>x.store===st)
    return `<div class="posgrid">${card('选择菜品',esc(st),storePicker('posStore',st),
      '<div class="menuitems">'+(dishes.map(x=>`<button data-add="${esc(x.code)}"><small>${esc(x.cat||'其他')}</small><strong>${esc(x.name)}</strong><b>¥${money(num(x.price))}</b>${icon('CirclePlus',20)}</button>`).join('')||jump('先添加在售菜品','products'))+'</div>')}
      ${card('本单明细','',ctl('清空','clear-cart','sm'),`<div class="cart">
        ${items.map(x=>`<div><span>${esc(x.name)}</span><button aria-label="减少一份" data-sub="${esc(x.code)}">−</button>${x.qty}<button aria-label="增加一份" data-add="${esc(x.code)}">+</button><b>¥${money(x.amount)}</b></div>`).join('')||'<p>选择菜品后在这里确认数量</p>'}
        <label>用餐方式<select id="service" class="select">${options(['堂食','外卖','自提'],state.service)}</select></label>
        <label>来客数<input id="guests" class="input" type="number" min="1" value="${esc(state.guests??1)}"></label>
        <label>已收款方式<select id="pay" class="select">${Object.entries(payNames).map(([k,v])=>`<option value="${k}" ${k===state.pay?'selected':''}>${v}</option>`).join('')}</select></label>
        ${ops.pos(st,items)}
        ${ctl('确认记账　¥'+money(ops.due(items)),'checkout','primary')}
        <small>仅登记已收款项，不发起支付。当天日报复核通过后以日报为准。</small></div>`)}</div>
      ${card('收银流水',esc(st),exportBtn('收银流水')+'<button class="btn" data-act="op-batch" data-key="sales">导入小票</button>',table(['单号','时间','渠道','品项','收款方式','实收（元）','状态','操作'],receipts.map(x=>[esc(x.no),esc(x.date+' '+x.time),esc(x.service),x.lines.map(l=>esc(l.name)+' × '+l.qty).join('<br>'),payNames[x.pay],money(x.amount),tag(x.status),x.status==='已退款'?'—':`<button class="btn sm negative" data-refund="${esc(x.no)}">登记退款</button>`]),[5]))}`
  }
  function checkout(){
    if(Rules.locked(D,wbCurrentStore().name,day()))return toast('该月已结账')
    const lines=cart(),guests=Number($('#guests').value)
    if(!lines.length||lines.some(x=>x.status!=='在售'||!x.amount))return toast('请选择在售菜品')
    if(!Number.isInteger(guests)||guests<1)return toast('请核对来客数')
    const amount=sum(lines,'amount'),store=wbCurrentStore().name
    const sale={no:Ledger.id('XS'),date:day(),time:new Date().toLocaleTimeString('zh-CN'),store,guests,lines,amount,
      pay:$('#pay').value,service:$('#service').value,status:'已收款'}
    if(!ops.postSale(sale))return
    D.sales.unshift(sale)
    persist();Drafts.done(cartId());basket.clear();state.guests=1;render();toast('已登记 ¥'+money(sale.amount))
  }
  function exportBtn(title){
    return `<button class="btn" data-act="export-table" data-name="${title}">${icon('Download',15)} 导出</button>`
  }
  function pageInventory(){
    const all=Ledger.stock(D)
    const store=state.invStore||'全部门店'
    const list=all.filter(x=>store==='全部门店'||x.store===store)
    const moves=D.movements.filter(x=>store==='全部门店'||x.store===store)
    const low=list.filter(x=>x.stock<x.safe).length
    return card('收发存',low+' 项低于安全线',
      `<select class="select" data-act="filter-inv">${options([...new Set(['全部门店',...D.stores.map(x=>x.name),...all.map(x=>x.store)])],store)}</select>`+
      exportBtn('收发存')+ctl('登记出入库','move','primary'),
      table(['门店','物料','单位','期初','入库','出库','结存','安全库存','状态'],list.map(x=>[esc(x.store),esc(x.material),esc(x.unit),x.begin,fmt(x.inbound),fmt(x.outbound),fmt(x.stock),x.safe,tag(x.stock<x.safe?'低于安全线':'正常')]),[3,4,5,6,7]))+
      card('库存流水','采购与配送签收自动入库','',table(['日期','门店','物料','变动','单位','来源'],moves.map(x=>[x.date,esc(x.store),esc(x.material),x.qty,esc(x.unit),esc(x.source)]),[3]))
  }
  function moveForm(){
    if(!D.stores.length)return toast('请先建立门店')
    openModal('登记出入库',`<div class="form-grid">
      <label class="field">门店${storePicker('moveStore',state.invStore)}</label>
      <label class="field">类型<select class="select" id="moveType">${options(['手工入库','领用出库','报损出库'])}</select></label>
      <label class="field">物料<input class="input" id="material" list="materials"><datalist id="materials">${options([...new Set(Ledger.stock(D).map(x=>x.material))])}</datalist></label>
      <label class="field">单位<input class="input" id="unit" value="kg"></label><label class="field">数量<input class="input" type="number" id="moveQty"></label>
      <label class="field">安全库存<input class="input" type="number" id="safe" placeholder="不填沿用原值"></label></div>`,
      ctl('取消','close-modal')+ctl('确认登记','save-move','primary'))
  }
  function saveMove(){
    const store=$('#moveStore').value, material=$('#material').value.trim(), unit=$('#unit').value.trim(), safe=$('#safe').value
    const type=$('#moveType').value, qty=+$('#moveQty').value
    if(!material||!unit||!(qty>0)||Number(safe)<0)return toast('请核对物料、单位和数量')
    const same=x=>x.store===store&&x.material===material&&x.unit===unit
    if(type!=='手工入库'&&!Rules.flag(D,'negativeStock')&&qty>(Ledger.stock(D).find(same)?.stock||0))return toast('结存不足，不能出库')
    if(safe!==''){
      let x=D.inventory.find(same)
      if(!x)D.inventory.push(x={store,material,unit,stock:0,inbound:0,outbound:0,begin:0})
      x.safe=Number(safe)
    }
    Ledger.move(D,store,material,unit,type==='手工入库'?qty:-qty,type)
    state.invStore=store;persist();closeModal();render();toast('库存已更新')
  }
  function pageFinance(){
    const store=state.finStore||'全部门店', month=state.finMonth||day().slice(0,7)
    const include=x=>store==='全部门店'||store===x.store
    const rows=Ledger.daily(D).filter(r=>r.date.startsWith(month)&&include(r))
    const costs=D.expenses.filter(x=>include(x)&&x.status==='已通过'&&String(x.time).startsWith(month))
    const rev=sum(rows,'net'),cost=sum(costs,'amount')
    const list=D.stores.filter(x=>store==='全部门店'||x.name===store).map(x=>{
      const stats=rows.filter(r=>r.store===x.name),fees=costs.filter(r=>r.store===x.name)
      const revenue=sum(stats,'net'),expense=sum(fees,'amount')
      return [esc(x.name),stats.length,money(revenue),money(expense),money(revenue-expense)]
    })
    return kpiRow([{label:'实收营收',value:money(rev),unit:'元'},{label:'已批费用',value:money(cost),unit:'元'},{label:'收支差额',value:money(rev-cost),unit:'元'}])+
      card('门店月度收支','人民币元',`<select class="select" data-act="filter-fin">${options(['全部门店',...D.stores.map(x=>x.name)],store)}</select>
      <input class="input" type="month" data-act="filter-month" value="${month}">`+exportBtn('门店核算')+'<a class="btn" href="downloads/禾味餐饮-运营数据模板.xlsx" download>运营模板</a>',
      table(['门店','有记录天数','实收营收','已批费用','收支差额'],list,[1,2,3,4])+
      '<div class="card-b">按营业日期及费用申请日期统计。缺少年份的旧费用不计入。差额未扣除未登记的原料、人工等成本，不能作为净利润。</div>')
  }
  function pageDaily(){
    const rows=Ledger.daily(D)
    return card('门店日报','按日与门店汇总，金额单位为人民币元',exportBtn('门店日报'),
      table(['日期','门店','来源','实收','来客数','账单数','客单价'],rows.map(r=>[esc(r.date),esc(r.store),r.pos?'收银流水':'营收日报',money(r.net),r.guests,r.bills,r.guests?money(r.net/r.guests):'—']),[3,4,5,6]))
  }
  function reportButtons(r,i,detail=true){
    const button=(action,text,style='',extra='')=>`<button class="btn sm ${style}" data-act="${action}-revenue" data-idx="${i}" ${extra}>${text}</button>`
    return (detail?button('detail','查看'):'')+button('edit','编辑')+(Ledger.pending(r)?
      button('approve','复核通过','primary','data-list="revenueDays"')+button('return','异议退回','negative'):'')
  }
  function decideReport(i,reason=null){
    const r=D.revenueDays[i]
    if(!r||!can('revenue'))return
    if(reason===null&&!confirm(r.store+' · '+r.date+' 实收 ¥'+(r.net??r.revenue)+(num(r.diff)?'，支付差异 ¥'+r.diff:'')+'。确认复核并计入统计？'))return
    const error=Ledger.review(D,r,window.PRIVATE?.login||AUTH.label,reason)
    if(error)return toast(error)
    persist();closeDrawer();closeModal();render()
    toast(reason===null?'复核通过，已计入统计':'已退回门店修改')
  }
  function pageRevenue(){
    const today=D.revenueDays.filter(x=>x.date===day()&&Ledger.approved(x))
    const rows=D.revenueDays.map((r,i)=>({r,i})).filter(({r})=>
      (!state.revStatus||(state.revStatus==='待复核'?Ledger.pending(r):state.revStatus==='已复核'?Ledger.approved(r):r.status===state.revStatus))&&
      (!state.revStore||r.store===state.revStore)&&(!state.revDate||r.date===state.revDate))
      .sort((a,b)=>Number(Ledger.pending(b.r))-Number(Ledger.pending(a.r))||b.r.date.localeCompare(a.r.date))
      .map(({r,i})=>[esc(r.date),esc(r.store),tag(r.status),reportButtons(r,i),money(num(r.net??r.revenue)),esc(r.diff??'—'),money(num(r.gross??r.revenue)),esc(r.guests),esc(r.returnReason)])
    const filters=`<select class="select" id="revStatus" aria-label="复核状态"><option value="">全部状态</option>${options(['待复核','已退回','已复核'],state.revStatus)}</select>
      <select class="select" id="revStore" aria-label="日报门店"><option value="">全部门店</option>${options(D.stores.map(x=>x.name),state.revStore)}</select>
      <input class="input" type="date" aria-label="营业日期" id="revDate" value="${esc(state.revDate)}">`
    return kpiRow([{label:'今日已复核实收',value:money(sum(today,'net')),unit:'元'},{label:'今日已复核来客数',value:sum(today,'guests'),unit:'人'},
      {label:'待复核日报',value:D.revenueDays.filter(Ledger.pending).length,unit:'条'},{label:'已退回日报',value:D.revenueDays.filter(r=>r.status==='已退回').length,unit:'条'}])+
      card('营收日报','复核通过后计入统计 · 人民币元',exportBtn('营收日报')+'<button class="btn" data-act="op-sample">下载模板</button><button class="btn" data-act="op-import">导入 Excel / CSV</button>'+jump('填报日报','workbench','primary'),filterBar(filters)+table(['日期','门店','状态','操作','实收','支付差异','折前收入','来客数','退回原因'],rows,[4,5,6,7]))
  }

  function todayStr(offset) {
    const d = new Date()
    d.setDate(d.getDate() - (offset || 0))
    const p2 = function (n) { return String(n).padStart(2, '0') }
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate())
  }

  function pageProd() {
    const w = D.workOrders || []
    const s = D.shipments || []
    const wRows = w.map(function (x) {
      return [esc(x.no), esc(x.product), esc(x.qty) + ' 份', esc(x.planDate), tag(x.status),
        x.status === '已完成' ? esc(x.output) + ' / 损耗 ' + esc(x.loss) : '—']
    })
    const sRows = s.map(function (x) {
      return [esc(x.no), esc(x.to), esc(x.product||'')+' × '+esc(x.items)+' 份', esc(x.ts), tag(x.status)]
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
        '<div style="color:var(--muted);font-size:13px;margin-bottom:18px">先新建一家门店，才能以门店身份订货、报营收。</div>' +
        '<button class="btn primary" data-act="go" data-page="stores">去新建门店</button></div></div>'
    }
    const st = D.stores.filter(function (x) { return x.name === state.wbStore })[0] || D.stores[0]
    const today = todayStr(0)
    const revs = Ledger.daily(D).filter(r=>r.store===st.name).map(r=>({...r,revenue:money(r.net),status:r.pos?'收银':r.status}))
    const todayRev = revs.filter(function (r) { return r.date === today })[0]
    const orders = D.orders.filter(function (o) { return o.store === st.name })
    const pending = orders.filter(function (o) { return Ledger.ready(o) })
    const exps = D.expenses.filter(function (e) { return e.store === st.name && e.status === '待审批' })
    const monthRev=sum(Ledger.daily(D).filter(r=>r.store===st.name&&r.date>=day(6)&&r.date<=day()),'net')
    const selector = '<select class="select" id="wbStore" data-act="wb-store">' +
      D.stores.map(function (x) { return '<option' + (x.name === st.name ? ' selected' : '') + '>' + esc(x.name) + '</option>' }).join('') +
      '</select>'

    const orderRows = orders.slice(0, 6).map(function (o, i) {
      return [esc(o.no), esc(o.supplier), esc(o.item?o.item+' × '+o.qty+o.unit:o.items), '<span class="strong">' + esc(o.amount) + '</span>', tag(o.status),
        Ledger.ready(o) ? '<button class="btn sm primary" data-act="wb-receive" data-idx="' + D.orders.indexOf(o) + '">确认收货</button>' : '—']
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
    card('门店快捷操作', st.name + ' · 门店业务录入',
      selector,
      '<div style="padding:16px 18px;display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="btn primary" data-act="wb-order">订货</button>' +
      '<button class="btn" data-act="wb-revenue">报营收</button>' +
      '<button class="btn" data-act="wb-expense">报费用</button>' +
      '<a class="btn" href="'+esc(Space.link('store/index.html'))+'">门店端</a>' +
      '<a class="btn" href="'+esc(Space.link('supplier/index.html'))+'">供应商端</a>' +
      '<a class="btn" href="'+esc(Space.link('factory/index.html'))+'">加工厂端</a>' +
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

  function storeRevenue(s){
    return sum(Ledger.daily(D).filter(r=>r.store===s.name&&r.date.startsWith(day().slice(0,7))),'net')
  }
  function pageStores() {
    let list = D.stores.slice()
    if (state.storeRegion !== '全部') list = list.filter(s => s.region === state.storeRegion)
    if (state.storeType !== '全部') list = list.filter(s => s.type === state.storeType)
    if (state.storeKeyword) {
      const k = state.storeKeyword.toLowerCase()
      list = list.filter(s => (s.name + s.code + s.manager).toLowerCase().indexOf(k) >= 0)
    }
    const revOf=storeRevenue
    const totalRev = list.reduce((s, x) => s + revOf(x), 0)
    const filters =
      '<select class="select" id="storeRegion" data-act="filter-region">' +
      ['全部',...new Set(D.stores.map(s=>s.region).filter(Boolean))].map(r => '<option ' + (state.storeRegion === r ? 'selected' : '') + '>' + esc(r) + '</option>').join('') + '</select>' +
      '<select class="select" id="storeType" data-act="filter-type">' +
      ['全部', '直营', '加盟'].map(r => '<option ' + (state.storeType === r ? 'selected' : '') + '>' + esc(r) + '</option>').join('') + '</select>' +
      '<input class="input grow" id="storeKeyword" placeholder="搜索门店名称 / 编码 / 店长" value="' + esc(state.storeKeyword) + '" data-act="filter-keyword">' +
      '<span style="color:var(--muted);font-size:12px;margin-left:auto">共 ' + list.length + ' 条</span>'
    return crudCard('stores', '门店列表', list.length + ' 家 · 本月合计 ' + fmt(totalRev) + ' 元',
      filters, ['门店', '区域', '类型', '店长', '座位', '本月营业额', '成本率', '状态', '待办'],
      list, [4, 5, 6, 8],
      '')
  }

  // 运营台账共用录入、编辑、导出及校验逻辑。
  const simpleBooks={
    payroll:['薪资登记','store 门店','period 月份','people 人数 number','gross 应发元 number','net 实发元 number','social 社保元 number','status 状态 待发放,已发放'],
    schedules:['排班','store 门店','date 排班日期 date','shift 班次','people 人数 number','hours 总工时 number','status 状态 待提交,已提交'],
    cleaning:['周清洁','store 门店','date 周起始日 date','total 任务数 number','done 完成数 number','overdue 逾期数 number'],
    attendanceRows:['考勤','store 门店','date 日期 date','should 应出勤 number','actual 实际出勤 number','late 迟到 number','leave 请假 number','abnormal 异常说明'],
    exams:['考试记录','name 姓名','bank 题库','score 分数 number','result 结果 通过,未通过','time 日期 date'],
    inspections:['巡检记录','store 门店','type 检查类型','score 得分 number','issues 问题数 number','status 状态 待检查,整改中,待复查,已完成','date 日期 date']
  }
  for(const [key,[name,...cols]] of Object.entries(simpleBooks)){
    const fields=cols.map(col=>{
      const [k,label,t]=col.split(' ')
      if(k==='store')return {k,label,type:'select',options:()=>D.stores.map(x=>x.name),required:true}
      return {k,label,required:k!=='abnormal',type:t?.includes(',')?'select':t,options:t?.split(',')}
    })
    MODULES[key]={name,fields,list:()=>D[key],cells:o=>fields.map(f=>f.k==='status'?tag(o.status):esc(o[f.k]??'—'))}
  }
  function book(key,sub='',actions=''){
    const mod=MODULES[key]
    return crudCard(key,mod.name,sub,null,mod.fields.map(f=>f.label),D[key],[],actions)
  }
  function pageInspections(){
    const done=D.inspections.filter(x=>x.status!=='待检查')
    return kpiRow([{label:'巡检记录',value:D.inspections.length,unit:'次'},
      {label:'平均得分',value:done.length?Math.round(sum(done,'score')/done.length):'—',unit:'分'},
      ...['整改中','待复查'].map(status=>({label:status,value:done.filter(x=>x.status===status).length,unit:'项'}))])+
      book('inspections','通过编辑记录复查结果',ctl('下发巡检任务','inspect-dispatch'))
  }
  function pageContracts(){
    const soon=k=>D.contracts.filter(x=>x[k]>=day()&&x[k]<=day(-30)).length
    const overdue=D.contracts.filter(x=>[x.health,x.contract].some(v=>v&&v<day())).length
    return kpiRow([{label:'30 天内合同到期',value:soon('contract'),unit:'人'},{label:'30 天内健康证到期',value:soon('health'),unit:'人'},{label:'已过期',value:overdue,unit:'人'}])+
       crudCard('contracts','合同与健康证','按到期日统计',null,['姓名','门店','合同到期','健康证到期','状态'],D.contracts)
  }
  function pageMargin(){
    const qty=new Map()
    for(const x of D.sales.filter(x=>x.status!=='已退款'&&x.date.startsWith(day().slice(0,7))))
      for(const line of x.lines)qty.set(line.code,(qty.get(line.code)||0)+line.qty)
    return card('菜品毛利','按当前菜单与成本估算，销量来自本月收银流水',exportBtn('菜品毛利'),
      table(['菜品','售价（元）','成本（元）','单份毛利（元）','毛利率','收银销量','毛利贡献（元）'],D.dishes.map(x=>{
        const bom=Rules.activeBom(D,x.name,day())
        const cost=bom?.cost??x.cost,price=num(x.price),q=qty.get(x.code)||0
        const complete=cost!=null&&cost!==''&&Number.isFinite(Number(cost)),gross=price-num(cost)
        return [esc(x.name),money(price),complete?money(cost):'—',complete?money(gross):'—',complete&&price?(100*gross/price).toFixed(1)+'%':'—',q,complete?money(gross*q):'—']
      }),[1,2,3,4,5,6]))
  }
  function pageReports(){
    const links=['daily','finance','margin','inventory','purchase','recons','revenue','expenses','attendance','payroll','campaigns'].filter(id=>can(PAGE_PERMS[id]))
    const low=Ledger.stock(D).filter(x=>x.stock<x.safe)
    const pending=D.stores.filter(s=>s.status==='营业中'&&!D.revenueDays.some(r=>r.store===s.name&&r.date===day()))
    const missing=D.dishes.filter(x=>!D.boms.some(b=>b.dish===x.name&&b.status==='生效'))
    return card('经营助手','按当前记录检查缺报、缺货和成本卡','',
      [['今日缺报',pending.map(x=>x.name),'revenue'],['建议补货',low.map(x=>x.store+' · '+x.material+' 缺 '+(x.safe-x.stock).toFixed(2)+x.unit),'inventory'],['缺生效成本卡',missing.map(x=>x.name),'boms']]
      .filter(x=>can(PAGE_PERMS[x[2]])).map(([title,items,id])=>`<div class="card-b"><b>${title} · ${items.length}</b>　${jump('查看',id,'sm')}<p>${items.map(esc).join('、')||'没有待处理项'}</p></div>`).join(''))+
      card('报表中心','进入对应报表可查看明细并导出 CSV','','<div class="menuitems">'+links.map(id=>jump(TITLES[id],id)).join('')+'</div>')
  }
  function pageDispatch(){
    const approved=D.plans.filter(p=>p.status==='已审核'&&Rules.planBalance(D,p).items>0).map(p=>{
      const rest=Rules.planBalance(D,p)
      return {...p,items:rest.items,amount:money(rest.cents/100)}
    })
    const queue=approved.map(p=>[esc(p.no),esc(p.store),esc(p.items),esc(p.amount),`<button class="btn primary sm" data-act="dispatch" data-no="${esc(p.no)}">分派</button>`])
    const board=D.dispatchBoard.map((x,i)=>[esc(x.store),esc(x.material),esc(x.qty),esc(x.supplier),tag(x.status),
      x.status==='未分派'?`<button class="btn sm" data-act="dispatch" data-no="line-${i}">分派</button>`:esc(x.order||'—')])
    return card('已审核计划','分派后生成采购订单',jump('采购计划','plans'),table(['计划单号','门店','剩余品项','剩余金额（元）','操作'],queue))+
      card('物料分派','历史待分派明细','',table(['门店','品项','数量','供应商','状态','采购单'],board))
  }
  function dispatchModal(no){
    const plan=D.plans.find(x=>x.no===no),line=no.startsWith('line-')?D.dispatchBoard[+no.slice(5)]:null
    const extra=plan||line?`<div class="form-grid"><label class="field">品项<input id="dItem" class="input" value="${esc(line?.material||plan?.item||'')}"></label>
    <label class="field">数量<input id="dQty" class="input" type="number" value="${parseFloat(line?.qty)||plan?.qty||1}"></label><label class="field">单位<input class="input" id="dUnit" value="${esc(line?.qty?.replace(/^[\d. ]+/,'')||plan?.unit||'份')}"></label>
    <label class="field">总金额（元）<input class="input" id="dAmount" value="${plan&&Rules.planBalance(D,plan).items===1?(Rules.planBalance(D,plan).cents/100).toFixed(2):''}"></label></div>`:''
    openModal('分派采购 · '+no,extra+(plan||line?schemeField('dispatchScheme',(plan||line).store):'')+`<label class="field">供应商<select class="select" id="dispatchSup">${options(D.suppliers.map(x=>x.name),line?.supplier)}</select></label>`,
    ctl('取消','close-modal')+`<button class="btn primary" data-act="confirm-dispatch" data-no="${esc(no)}">确认分派</button>`)
  }
  function assign(no){
    const supplier=$('#dispatchSup').value
    if(!supplier)return toast('请先建立供应商')
    if($('#dItem')){
      const plan=D.plans.find(x=>x.no===no),line=no.startsWith('line-')?D.dispatchBoard[+no.slice(5)]:null
      if(plan){
        const rest=Rules.planBalance(D,plan),cost=cents($('#dAmount').value)
        if(rest.items<=0||cost>rest.cents||(rest.items===1?cost!==rest.cents:cost>=rest.cents))return toast('请按剩余 '+rest.items+' 项、'+money(rest.cents/100)+' 元分派，末项应结清余额')
      }
      const error=Ledger.order(D,(plan||line).store,supplier,$('#dItem').value,$('#dQty').value,$('#dUnit').value,$('#dAmount').value,$('#dispatchScheme').value)
      if(error)return toast(error)
      if(line)Object.assign(line,{status:'已分派',supplier,order:D.orders[0].no})
      else D.orders[0].plan=no
    }else {
      const o=D.orders.find(x=>x.no===no)
      if(!o||o.status!=='待审核')return
      Object.assign(o,{status:Rules.flag(D,'poApprove')&&num(o.amount)>Rules.threshold(D)?'待区域审批':'待接单',supplier})
    }
    persist();closeModal();render();toast('已分派，请在采购订单中跟进')
  }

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
      '<button class="btn" data-act="op-batch" data-key="boms">导入配方</button><button class="btn" data-act="bom-import">批量建成本卡</button>')
  }

  function pageBoms() {
    const pending = D.boms.filter(b => b.status === '待审批').length
    const noBom = D.dishes.filter(d => !d.hasBom).length
    return crudCard('boms', 'BOM 成本卡',
      D.boms.length + ' 张成本卡' + (pending ? ' · ' + pending + ' 张待审批' : '') + (noBom ? ' · ' + noBom + ' 个菜品缺卡' : ''),
      null, ['菜品', '范围', '版本', '成本', '成本率', '生效日', '状态'], D.boms, [3, 4],
      '<button class="btn" data-act="op-batch" data-key="boms">导入配方</button><button class="btn" data-act="bom-diagnose">成本卡诊断</button>')
  }

  function pagePlans() {
    const pending = D.plans.filter(p => p.status === '待审核').length
    return crudCard('plans', '采购计划', '门店提交 · 审核后进入分派' + (pending ? ' · ' + pending + ' 单待审核' : ''),
      null, ['计划单号', '门店', '品项', '金额', '状态', '提交时间'], D.plans, [2, 3])
  }

  function pagePurchase() {
    const tabs = ['全部', '待审核','复核中','待接单','待发货','已发货','待收货','已完成','待区域审批','待总监审批','已驳回','已拒单','已取消']
    let list = D.orders.slice()
    if (state.orderStatus !== '全部') list = list.filter(o => o.status === state.orderStatus)
    const tabHtml = tabs.map(t => {
      const count = t === '全部' ? D.orders.length : D.orders.filter(o => o.status === t).length
      return '<button class="btn order-filter ' + (state.orderStatus === t ? 'primary' : '') + '" data-act="order-tab" data-status="' + t + '">' +
        t + ' ' + count + '</button>'
    }).join(' ')
    const rows = list.map(o => [
      '<span class="strong">' + esc(o.no) + '</span>', esc(o.store), esc(o.supplier), esc(o.item?o.item+' × '+o.qty+o.unit:o.items),
      '<span class="strong">' + o.amount + '</span>', tag(o.status),
      o.erp ? '<span class="tag ok">已推 ERP</span>' : '<span style="color:var(--muted)">—</span>',
      '<span style="color:var(--muted)">' + o.time + '</span>',
      orderActions(o)|| (o.status === '待审核'
        ? '<button class="btn sm primary" data-act="dispatch" data-no="' + o.no + '">分派</button>'
        : '<button class="btn sm" data-act="detail-order" data-idx="' + D.orders.indexOf(o) + '">查看</button>')
    ])
    return card('采购订单', '全部门店',
      '<button class="btn" data-act="export-table" data-name="采购订单">导出订单</button>',
      filterBar(tabHtml) + table(['单号', '门店', '供应商', '品项', '金额', '状态', 'ERP', '提交时间', '操作'], rows, [3, 4]))
  }

  function pageSuppliers() {
    const avg = Math.round(D.suppliers.reduce((a, s) => a + Number(s.score || 0), 0) / (D.suppliers.length || 1))
    return crudCard('suppliers', '供应商', D.suppliers.length + ' 家 · 平均评分 ' + avg,
      null, ['供应商', '类型', '结算方式', '账期', '评分', '状态'], D.suppliers, [3, 4])
  }

  function pageRecons() {
    const rows = D.recons.map((r, i) => [
      '<span class="name">' + esc(r.supplier) + '</span>', esc(r.period),
      '<span class="strong">' + r.payable + '</span>',
      r.diff === '0.00' ? '<span style="color:var(--muted)">0.00</span>' : '<span style="color:#bb2d22">' + r.diff + '</span>',
      tag(r.status), r.date,
      r.status === '待确认'
        ? '<button class="btn sm primary" data-act="status-list" data-list="recons" data-idx="' + i + '" data-status="已确认" data-next="已确认 ' + esc(r.supplier) + ' 的对账单">确认</button>'
        : '<button class="btn sm" data-act="detail-recon" data-idx="' + i + '">明细</button>'
    ])
    return tablePage('采购对账', '本月已签收采购单 · 按发起时金额核对',
      '<button class="btn" data-act="recon-start">发起对账</button>',
      null, ['供应商', '账期', '应付金额', '差异', '状态', '对账日', '操作'], rows, [2, 3])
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
      { label: '全部费用', value: fmt(total.toFixed(2)), unit: '元' },
      { label: '待审批', value: pending, unit: '笔', delta: pending ? '需处理' : '已清空', tone: pending ? 'warn' : 'up' },
      { label: '已通过', value: passed, unit: '笔' },
      { label: '已驳回', value: rejected, unit: '笔' }
    ]) + crudCard('expenses', '费用报销', '审批后按申请日期进入核算表',
      null, ['单号', '门店', '事由', '费用类别', '金额', '状态', '提交人', '日期'], D.expenses, [4])
  }

  function pageVouchers() {
    const rows = D.vouchers.map(v => [
      v.period, v.store, v.count, tag(v.status), v.time,
      v.status === '待结账'
        ? '<button class="btn sm primary" data-act="status-list" data-list="vouchers" data-idx="' + D.vouchers.indexOf(v) + '" data-status="已结账" data-next="已结账：' + v.store + '">结账</button>'
        : jump('查看收支','finance','sm')+(AUTH.role==='HQ_ADMIN'||AUTH.role==='FINANCE'?`<button class="btn sm negative" data-act="status-list" data-list="vouchers" data-idx="${D.vouchers.indexOf(v)}" data-status="待结账" data-next="已反结账">反结账</button>`:'')
    ])
    return tablePage('凭证月结', '按已登记营收日数及已批费用笔数生成汇总，仅供核对',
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
      {label:'本月入职',value:D.staff.filter(x=>x.join?.startsWith(day().slice(0,7))).length,unit:'人'},
      {label:'已离职',value:D.staff.filter(x=>x.status==='离职').length,unit:'人'}
    ]) + crudCard('staff', '员工档案', '在职、试用与离职',
      null, ['工号', '姓名', '门店', '岗位', '入职日', '状态'], D.staff)
  }

  function pageDocs() {
    return crudCard('docs', '资料库', '安全 / 制度 / 产品 / 管理 · ' + D.docs.length + ' 份',
      null, ['标题', '分类', '版本', '阅读率', '更新时间'], D.docs)
  }

  function pageQuizzes() {
    return crudCard('quizzes', '题库', '按岗位与场景分类 · ' + D.quizzes.length + ' 个题库',
      null, ['题库', '题数', '使用场景', '最近更新'], D.quizzes, [1])
  }

  function pageMembers() {
    return crudCard('members', '会员', '储值与最近消费 · 共 ' + D.members.length + ' 人',
      null, ['姓名', '手机号', '等级', '储值余额', '最近消费', '门店'], D.members, [3])
  }

  function pageCampaigns() {
    return crudCard('campaigns', '营销活动', '券、满减、团购与 ROI',
      null, ['活动', '类型', '时间', '核销量', '带动营业额', 'ROI'], D.campaigns, [3, 4, 5])
  }

  /* ================= 数据 ================= */
  function pageSettings(){
    if(window.PRIVATE)return card('独立工作区','登录账号 '+esc(PRIVATE.login),ctl('备份当前数据','backup','primary')+ctl('立即同步','sync-now'),'')+parameterPanel()
    return card('数据空间',Space.sample?'本机保存':'共享测试，请勿录入敏感资料',ctl('备份当前数据','backup','primary'),`
     <div class="card-b"><p>共享测试使用原有云数据库，独立演示和空白工作区均只保存在当前浏览器。</p>
      <p><a class="btn" href="?demo=1">独立演示</a> <a class="btn" href="?demo=1&blank=1">空白工作区</a> <a class="btn" href="?cloud=1">共享测试</a>
      ${Space.sample?ctl('清空当前本机空间','reset-demo'):ctl('立即同步','sync-now')}</p>
      ${localStorage.getItem('duoduo-demo-v3')?ctl('下载旧版浏览器备份','old-backup'):''}
     </div>`)+parameterPanel()
  }
  function parameterPanel(){return card('业务参数','保存偏好，部分规则仍需人工执行','', '<div class="card-b">'+D.params.map(p=>`<div class="kv"><span>${esc(p.label)}</span>${p.key==='autoErp'?'<small>待配置</small>':p.key==='revenueManual'?'<small>提交后复核</small>':`<button class="switch ${p.on?'on':''}" aria-label="${esc(p.label)}" data-act="toggle" data-key="${esc(p.key)}"></button>`}</div>`).join('')+'</div>')
  }

  function pageRoles() {
    const rows = D.roles.map(r => [
      '<span class="strong">' + esc(r.name) + '</span>',
      D.staff.filter(s=>s.role===r.name).length + ' 人',
      esc(r.scope), esc(r.perms),
      rowOps('roles', r)
    ])
    return card('角色权限', '功能 / 数据 / 字段三层',
      '<button class="btn primary" data-act="new" data-mod="roles">新增角色</button>',
      table(['角色', '人数', '数据范围', '权限', '操作'], rows, [1])) +
      '<div class="card"><div class="card-h"><h3>权限说明</h3></div><div class="card-b" style="color:var(--ink2);line-height:1.9">' +
      (window.PRIVATE?'独立工作区按服务端账号的岗位和范围授权，本页仅管理岗位说明。':'此页维护角色档案。试用版仅切换菜单，未启用独立账号及数据权限。') +
      '</div></div>'
  }

  function pageApprovals() {
    return crudCard('approvals', '审批流', '按单据类型配置条件与审批人',
      null, ['流程', '适用单据', '触发条件', '审批人', '状态'], D.approvals) +
      '<div class="card"><div class="card-b" style="color:var(--muted);font-size:12px;line-height:1.8">' +
      '采购订单按启用的金额条件执行，审批人含总监时需总部终审。其他流程按业务模块内置步骤执行。</div></div>'
  }

  function pageLogs() {
    const rows = D.logs.map(l => [
      '<span style="color:var(--muted)">' + esc(l.time) + '</span>', '<span class="name">' + esc(l.who) + '</span>',
      esc(l.action), esc(l.target), '<span style="color:var(--muted)">' + esc(l.ip) + '</span>'
    ])
    return tablePage('操作日志', '本空间操作记录',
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
    if(window.PRIVATE)return
    const acc = ACCOUNTS.find(a => a.phone === phone)
    toast('正在切换角色…')

    applyRole(acc)
    afterRoleChange()
    toast('当前岗位 · '+AUTH.label)
  }

  function afterRoleChange() {
    state.wbStore=Drafts.get(['store',AUTH.role])||''
    restoreCart()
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

  const PAGES = {
    dashboard: pageDashboard, pos:pagePOS,
    workbench: pageWorkbench, prod: pageProd, stores: pageStores, storemap: pageStoreMap, revenue: pageRevenue, inspections: pageInspections,
    cleaning: ()=>book('cleaning','按周记录'), schedules: ()=>book('schedules','按日期及班次录入'), attendance: ()=>book('attendanceRows','按日登记出勤'),
    products: pageProducts, boms: pageBoms, plans: pagePlans, dispatch: pageDispatch,
    purchase: pagePurchase, suppliers: pageSuppliers, recons: pageRecons,
    inventory: pageInventory, stocktakes: pageStocktakes, transfers: pageTransfers,
    expenses: pageExpenses, finance: pageFinance, vouchers: pageVouchers,
    staff: pageStaff, contracts: pageContracts, payroll: ()=>book('payroll','仅登记薪资，不执行转账'),
    docs: pageDocs, quizzes: pageQuizzes, exams: ()=>book('exams','按考试日期登记'),
    members: pageMembers, campaigns: pageCampaigns,
    margin: pageMargin, daily: pageDaily, reports: pageReports,
    settings: pageSettings, roles: pageRoles, approvals: pageApprovals, logs: pageLogs
  }

  const quick={dashboard:'LayoutDashboard',inbox:'ClipboardList',pos:'ShoppingCart',workbench:'Store',revenue:'ReceiptText',purchase:'Truck',inventory:'Boxes'}
  const navIcons=['','Building2','Package','Wallet','Users','BookOpen','Heart','ChartNoAxesCombined','Settings']
  function renderNav(){
    const link=id=>`<button class="nav-item ${state.page===id?'active':''}" ${state.page===id?'aria-current="page"':''} data-act="go" data-page="${id}">${icon(quick[id]||'CornerDownRight',quick[id]?18:14)}${TITLES[id]}</button>`
    $('#nav').innerHTML='<p>常用功能</p>'+Object.keys(quick).filter(id=>can(PAGE_PERMS[id])).map(link).join('')+
      '<p>业务管理</p>'+NAV.map((g,i)=>{
        const list=g.items.filter(it=>can(it.perm)&&!quick[it.id])
        if(!list.length)return ''
        return `<details ${list.some(it=>it.id===state.page)?'open':''}><summary>${icon(navIcons[i])}${['','门店运营','商品与供应链','财务核算','人事管理','培训考试','会员营销','数据分析','系统设置'][i]}${icon('ChevronDown',14)}</summary>${list.map(it=>link(it.id)).join('')}</details>`
      }).join('')
  }
  function render(){
    renderNav()
    $('.brand .name').textContent=D.org.name||'多多餐饮'
    $('.side-foot').innerHTML=icon('Building2')+`<div>${esc(D.org.region||'总部')} · ${D.stores.length} 家门店<small>多多餐饮管理系统</small></div>`
    $('#crumb').innerHTML=state.page==='dashboard'?'':`<h1>${esc(TITLES[state.page])}</h1><small>${esc(SUBTITLES[state.page]||'')}</small>`
    $('#view').innerHTML=can(PAGE_PERMS[state.page])?PAGES[state.page]()+ops.extra(state.page):'当前岗位没有此模块的权限'
  }
  document.addEventListener('click',e=>{
    const choice=e.target.closest('[data-chart]')
    if(choice){
      state.chart=choice.dataset.chart
      render()
      $('[data-chart][aria-pressed=true]').focus({preventScroll:true})
      return
    }
    const el=e.target.closest('[data-add],[data-sub],[data-refund]')
    if(!el)return
    if(el.dataset.refund){
      const sale=D.sales.find(x=>x.no===el.dataset.refund)
      if(sale&&Rules.locked(D,sale.store,sale.date))return toast('该月已结账')
      if(!sale||!confirm('确认已在外部完成退款 ¥'+money(sale.amount)+'？登记后不再计入收银汇总，已填日报需单独核对。'))return
      ops.reverse(sale)
      sale.status='已退款'
      persist()
    }else{
      const code=el.dataset.add||el.dataset.sub
      const qty=(basket.get(code)||0)+(el.dataset.add?1:-1)
      if(qty>0)basket.set(code,qty)
      else basket.delete(code)
      saveCart()
    }
    render()
  })
  document.addEventListener('change',e=>{
    const {id,value}=e.target
    if(['revStatus','revStore','revDate'].includes(id)){state[id]=value;render();return}
    if(id==='scope'){
      state.scope=value
      if(value!=='全部门店'&&value!==wbCurrentStore()?.name){selectStore(value)}
      render()
    }
    if(id==='days'){state.days=Number(value);render()}
    if(id==='wbStore'||id==='posStore'){selectStore(value);render()}
    if(cartFields.includes(id)){state[id]=value;if(id==='posMember')state.posCoupon='';saveCart()}
    if(id==='posMember'){state.posCoupon='';render()}
    if(id==='posCoupon')render()
  })
  document.addEventListener('keydown',e=>{
    if(command.open||!$('#login').hidden)return
    if(e.key==='Tab'&&$('.show[role=dialog]')){
      const controls=[...$('.show[role=dialog]').querySelectorAll('input,button,select,textarea,a[href]')].filter(x=>!x.disabled&&x.offsetWidth)
      if(e.shiftKey&&e.target===controls[0]){e.preventDefault();controls.at(-1)?.focus()}
      if(!e.shiftKey&&e.target===controls.at(-1)){e.preventDefault();controls[0]?.focus()}
    }
    if(e.key==='Escape'){document.body.classList.remove('nav-open');if($('#modal').classList.contains('show'))tryCloseModal();else if($('#drawer').classList.contains('show'))closeDrawer()}
    if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();showSearch()}
  })

  function go(page) {
    if (!Object.hasOwn(PAGES,page)) return
    state.page = page
    location.hash = page
    render()
    window.scrollTo(0, 0)
  }

  /* ---------------- 抽屉 / 弹窗 / 提示 ---------------- */
  function openDrawer(title, bodyHtml, footHtml) {
    $('#drawerBody').scrollTop=0
    $('#drawerTitle').textContent = title
    $('#drawerBody').innerHTML = bodyHtml
    $('#drawerFoot').innerHTML = footHtml || '<button class="btn" data-act="close-drawer">关闭</button>'
    $('#drawer').classList.add('show')
    $('#overlay').classList.add('show')
    $('.app').inert=true
    $('#drawerClose').focus({preventScroll:true})
  }

  function closeDrawer() {
    $('#drawer').classList.remove('show')
    if(!$('.show[role=dialog]')){ $('#overlay').classList.remove('show');$('.app').inert=false }
  }

  function openModal(title, bodyHtml, footHtml, reference='') {
    const mb=$('#modalBody')
    mb.oninput=mb.onchange=null
    modalDraft=null
    $('#modalBody').scrollTop=0
    $('#modalTitle').textContent = title
    $('#modalBody').innerHTML = bodyHtml
    $('#modalFoot').innerHTML = footHtml
    if(!mb.querySelector('#formHint,#wr_date,#geoQuery')){
      modalDraft=Drafts.bind(mb,['modal',AUTH.role,title,reference])
    }
    $('#modal').classList.add('show')
    $('#overlay').classList.add('show')
    $('.app').inert=true
    $('#modal .close').focus({preventScroll:true})
  }

  function closeModal() {
    $('#modal').classList.remove('show')
    if(!$('.show[role=dialog]')){ $('#overlay').classList.remove('show');$('.app').inert=false }
  }

  let toastTimer
  function toast(msg) {
    const el = $('#toast')
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600)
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
      '<div class="kv"><span class="k">营业额</span><span class="v">' + money(storeRevenue(s)) + ' 元</span></div>' +
      '<div class="kv"><span class="k">食材成本率</span><span class="v">' + s.rate + '</span></div>' +
      '<div class="kv"><span class="k">待办事项</span><span class="v">' + (s.todo || 0) + ' 项</span></div>' +
      '<div class="section-title">近 7 天实收</div>'+lineChart([6,5,4,3,2,1,0].map(i=>sum(Ledger.daily(D).filter(r=>r.store===s.name&&r.date===day(i)),'net')),[6,5,4,3,2,1,0].map(i=>day(i).slice(5))),
      '<button class="btn" data-act="close-drawer">关闭</button><button class="btn primary" data-act="enter-store" data-name="'+esc(s.name)+'">进入门店</button>')
  }

  function dishDrawer(code){
    const dish=D.dishes.find(d=>d.code===code)
    if(!dish)return
    const card=Rules.activeBom(D,dish.name,day())||D.boms.find(x=>x.dish===dish.name)
    if(card)return bomView(card.code)
    openDrawer(dish.name,'<div class="empty">尚未建成本卡</div>',`<button class="btn primary" data-act="copy-bom" data-code="${esc(code)}">创建成本卡</button>`)
  }
  function bomView(code){
    const b=D.boms.find(x=>x.code===code)
    if(!b)return
    const dish=D.dishes.find(x=>x.name===b.dish)
    const lines=(b.recipe||[]).map(x=>[esc(x.material),x.qty+' '+esc(x.unit),x.rate+'%',x.gross,x.price,money(x.amount)])
    openDrawer(b.dish+' · '+code, [['版本',b.version],['范围',b.store||b.scope],['生效日期',b.effective],['状态',b.status],['成本（元）',b.cost],['成本率',costRate(b)]].map(([k,v])=>`<div class="kv"><span>${k}</span><b>${esc(v??'—')}</b></div>`).join('')+
      (lines.length?table(['物料','净用量','净料率','毛用量','进价','金额'],lines,[1,2,3,4,5]):'<div class="empty">仅登记汇总成本，可编辑添加配方。</div>'),
      `<button class="btn" data-act="edit" data-mod="boms" data-idx="${D.boms.indexOf(b)}">编辑</button>`+(dish?`<button class="btn primary" data-act="copy-bom" data-source="${esc(code)}" data-code="${esc(dish.code)}">另存新版本</button>`:''))
  }

  /* ---------------- 事件 ---------------- */
  document.addEventListener('click', function (e) {
    const el = e.target.closest('[data-act]')
    if (!el) return
    const act = el.dataset.act

    if(ops.handle(act,el))return
    if (act === 'go') {
      if(el.dataset.page==='purchase')state.orderStatus='全部'
      if(el.dataset.page==='inventory')state.invStore=''
      go(el.dataset.page)
      document.body.classList.remove('nav-open')
      return
    }
    if(act==='copy-bom'){
      const dish=D.dishes.find(d=>d.code===el.dataset.code)
      closeDrawer();openForm('boms',-1)
      $('#f_code').value=Ledger.id('B')
      $('#f_dish').value=dish.name
      $('#f_status').value='待审批'
      const src=D.boms.find(x=>x.code===el.dataset.source)
      $('#f_cost').value=src?.cost??dish.cost
      $('#f_recipeText').value=src?.recipeText||''
      saveDraft()
      $('#f_version').value='v'+(1+D.boms.filter(x=>x.dish===dish.name).length)
      return
    }
    if (act === 'new') { openForm(el.dataset.mod, -1); return }
    if (act === 'edit') { closeDrawer();openForm(el.dataset.mod, Number(el.dataset.idx)); return }
    if (act === 'del') { delRec(el.dataset.mod, Number(el.dataset.idx)); return }
    if (act === 'save-form') { saveForm(el.dataset.mod, Number(el.dataset.idx)); return }
    if (act === 'export') { exportModule(el.dataset.mod); return }
    if(act==='reset-demo'&&confirm('确定清空当前本机空间？建议先下载备份。'))return Space.reset()
    if(act==='backup'||act==='old-backup')return downloadText('餐饮备份-'+day()+'.json',act==='backup'?JSON.stringify(D):localStorage.getItem('duoduo-demo-v3'),'application/json')
    if(act==='sync-now')return Space.sync().then(ok=>toast(ok?'同步完成':'未同步，请保留本机数据'))
    if(act==='move')return moveForm()
    if(act==='save-move')return saveMove()
    if(act==='clear-cart'){Drafts.put(cartId(),null);restoreCart();render();return}
    if(act==='checkout')return checkout()
    if(act==='enter-store'){selectStore(el.dataset.name);closeDrawer();go('workbench');return}
    if(act==='open-brand')return startOnboarding()
    if (act === 'save-brand') { saveBrand(); return }

    if (act === 'export-table') { exportTable(el.dataset.name,el); return }
    if (act === 'detail-order') { detailOrder(Number(el.dataset.idx)); return }
    if(act==='approve-revenue')return decideReport(+el.dataset.idx)
    if(act==='edit-revenue'||act==='return-revenue'){
      const r=D.revenueDays[+el.dataset.idx]
      if(!r||!can('revenue'))return
      closeDrawer()
      if(act==='edit-revenue')return wbRevenueForm(r)
      openModal('异议退回 · '+r.store+' · '+r.date,
        '<label class="field"><span>退回原因（必填，门店可见）</span><textarea class="input" rows="4" id="returnReason"></textarea></label>',
        '<button class="btn" data-act="close-modal">取消</button><button class="btn primary" data-act="confirm-return" data-idx="'+el.dataset.idx+'">确认退回</button>',r.revision)
      return
    }
    if(act==='confirm-return')return decideReport(+el.dataset.idx,$('#returnReason').value)
    if (act === 'detail-revenue') { detailRevenue(Number(el.dataset.idx)); return }
    if (act === 'detail-inspection') { detailInspection(Number(el.dataset.idx)); return }
    if (act === 'detail-recon') { detailRecon(Number(el.dataset.idx)); return }
    
    if (act === 'gen-vouchers') { genVouchers(); return }
    if (act === 'inspect-dispatch') { inspectDispatch(); return }
    if (act === 'stocktake-dispatch') { stocktakeDispatch(); return }
    if (act === 'recon-start') { startRecon(); return }
    if (act === 'bom-diagnose') { bomDiagnose(); return }
    if (act === 'bom-autocreate') { closeModal();bomAutoCreate(); return }
    if (act === 'bom-import') { bomImport(); return }
    if (act === 'wb-store') return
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
    if (act === 'map-region')return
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
    if(act==='confirm-dispatch')return assign(el.dataset.no)
    if (act === 'close-drawer') { closeDrawer(); return }
    if(act==='discard-form'&&FORM_CTX){
      if(confirm('确认放弃本机草稿？')){Drafts.put(FORM_CTX.id,null);Drafts.put(lastForm(),null);tryCloseModal()}
      return
    }
    if (act === 'close-modal') { tryCloseModal(); return }
    if (act === 'toggle') {
      el.classList.toggle('on')
      const p = D.params.find(x => x.key === el.dataset.key)
      if (p) p.on = el.classList.contains('on')
      toast(p.label + '：' + (p.on ? '已开启' : '已关闭'))
      persist();return
    }
    if (act === 'toast') { toast(el.dataset.msg || '操作完成'); return }
  })

  document.addEventListener('change', function (e) {
    const el = e.target.closest('[data-act]')
    if (!el) return
    const act = el.dataset.act
    if(act==='map-region'){state.mapRegion=el.value;render();return}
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

  // 搜索内容只限当前岗位可访问的页面、动作与记录。
  const command=$('#command'), search=$('#globalSearch'), matches=$('#matches')
  function showSearch(){
    if(!$('#login').hidden||document.querySelector('.modal.show,.drawer.show'))return
    document.body.classList.remove('nav-open')
    search.value=''
    findResults()
    command.showModal()
    search.focus()
  }
  function findResults(){
    const q=search.value.trim().toLowerCase()
    const found=[]
    const add=(name,desc,glyph,run,keywords='')=>{
      if((name+' '+keywords).toLowerCase().includes(q))found.push({name,desc,glyph,run})
    }
    const shortcuts=[
      ['开单收银','pos',()=>go('pos')],['新建门店','stores',()=>openForm('stores',-1)],
      ['新建菜品','products',()=>openForm('dishes',-1)],['填报营收','workbench',wbRevenueForm],
      ['登记出入库','inventory',moveForm],['提交费用','workbench',wbExpenseForm]
    ]
    for(const [name,id,fn] of shortcuts){
      if(can(PAGE_PERMS[id])&&(D.stores.length||id==='stores'||id==='products'))
        add(name,'快捷操作','CirclePlus',fn)
    }
    if(q){
      if(can('store'))for(const s of D.stores)add(s.name,'门店 · '+s.code,'Store',()=>storeDrawer(s.code),s.code)
      if(can('product'))for(const d of D.dishes)add(d.name,'菜品 · '+d.code,'Utensils',()=>{
        state.dishKeyword=d.code;state.dishCat='全部';state.onlyNoBom=false;go('products')
      },d.code)
      if(can('purchase'))D.orders.forEach((o,i)=>add(o.no,'采购 · '+o.store,'Truck',()=>detailOrder(i)))
    }
    for(const id of allowedPages())add(TITLES[id],'前往页面',quick[id]||'ArrowRight',()=>go(id))
    matches.replaceChildren()
    for(const entry of found.slice(0,30)){
      const button=document.createElement('button')
      button.innerHTML=icon(entry.glyph,17)+'<span>'+esc(entry.name)+'</span><small>'+esc(entry.desc)+'</small>'
      button.onclick=()=>{command.close();entry.run()}
      matches.append(button)
    }
    if(!found.length)matches.innerHTML='<p class="empty">没有匹配项，试试名称、编码或采购单号</p>'
  }
  $('#findBtn').onclick=showSearch
  $('#cancelSearch').onclick=()=>command.close()
  command.addEventListener('click',e=>{if(e.target===command)command.close()})
  search.oninput=findResults
  command.onkeydown=e=>{
    if(e.isComposing)return
    const buttons=Array.from(matches.querySelectorAll('button'))
    if(e.key==='Enter'&&e.target===search)buttons[0]?.click()
    if(!['ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault()
    const next=buttons.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)
    ;(buttons[next]||search).focus()
  }

  window.addEventListener('hashchange', function () {
    const p = location.hash.replace('#', '')
    if ($('#login').hidden && Object.hasOwn(PAGES,p) && p !== state.page) { state.page = p; render() }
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
      schemeField('woScheme',st.name)+
      '<label class="field"><span>品项</span><input class="input" id="wo_item" placeholder="例如：腊味瓦煲饭原料"></label>' +
      '<label class="field"><span>供应商</span><select class="input" id="wo_sup">' +
      sups.map(function (x) { return '<option>' + esc(x) + '</option>' }).join('') + '</select></label>' +
      '<label class="field"><span>单位</span><input class="input" id="wo_unit" value="份"></label><label class="field"><span>数量</span><input class="input" id="wo_qty" type="number" value="2"></label>' +
      '<label class="field"><span>总金额（元）</span><input class="input" id="wo_amt" placeholder="例如：1,280.00"></label>' +
      '</div>',
      '<button class="btn" data-act="close-modal">取消</button>' +
      '<button class="btn primary" data-act="save-wb-order">提交订货</button>')
  }

  function saveWbOrder() {
    const st = wbCurrentStore()
    const item = $('#wo_item').value.trim()
    if (!item) { toast('请填写品项'); return }
    const err=Ledger.order(D,st.name,$('#wo_sup').value,item,$('#wo_qty').value,$('#wo_unit').value,$('#wo_amt').value,$('#woScheme').value)
    if(err)return toast(err)
    persist();closeModal();render();toast('已提交，'+D.orders[0].status)
  }
  function wbReceive(idx){
    if(!Ledger.receive(D,D.orders[idx]))return
    persist();render();toast('已确认收货')
  }

  let reportForm
  function wbRevenueForm(record) {
    const st = record?.store?{name:record.store}:wbCurrentStore()
    if (!st) { toast('请先新建门店'); return }
    const f = (label, id, ph, type) => '<label class="field"><span>' + label + '</span>' +
      '<input class="input" id="' + id + '" type="' + (type || 'text') + '" placeholder="' + (ph || '') + '"></label>'
    openModal((record?.store?'编辑营收日报 · ':'门店报营收 · ') + st.name,
      '<div class="form-grid">' +
      '<label class="field"><span>营业日期</span><input class="input" id="wr_date" type="date" value="' + todayStr(0) + '"></label>' +
      '<label class="field"><span>天气</span><select class="input" id="wr_weather"><option>晴</option><option>阴</option><option>雨</option><option>雪</option><option>其他</option></select></label>' +
      f('折前产品总收入', 'wr_gross', '0.00') + f('产品实收营业额（必填）', 'wr_net', '零营收可填 0') +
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
    reportForm=ReportForm({d:D,store:st.name,prefix:'wr_',who:window.PRIVATE?.login||AUTH.label,toast,date:record?.date})
  }

  function saveWbRevenue() {
    const error=reportForm.submit()
    if(error)return toast(error)
    persist();reportForm.done();closeModal();render()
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
    if(Rules.locked(D,st.name,day()))return toast('该月已结账')
    if(!Ledger.validMoney($('#we_amt').value))return toast('请核对报销金额')
    D.expenses.unshift({
      no:Ledger.id('FY'),
      store: st.name, reason: reason, cat: $('#we_cat').value.trim() || '其他',
      amount: $('#we_amt').value.trim() || '0.00', status: '待审批', who: '店长', time: day()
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
      '<input class="input" id="b_month" type="month" value="' + day().slice(0,7) + '"></label>' +
      '</div>' +
      '<div style="color:var(--muted);font-size:12.5px;line-height:1.9;margin-top:8px">' +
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
      month: $('#b_month').value || day().slice(0,7)
    }
    persist()
    closeModal()
    go('stores')
    toast('品牌「' + name + '」已创建 · 下一步：新建第一家门店')
  }

  const ops=Operations({get:()=>D,NAV,PAGES,PAGE_PERMS,TITLES,SUBTITLES,MODULES,AUTH,state,can,go,render,persist,card,table,book,tag,esc,money,fmt,options,ctl,jump,exportBtn,kpiRow,toast,openModal,closeModal,openDrawer,closeDrawer,openForm,downloadText,storePicker,bomView,activeStore:wbCurrentStore})
  const {orderActions,prepareRecord,schemeField,voucherCount,costRate}=ops
  const compact=matchMedia('(max-width:680px)')
  function placeRole(){
    const role=$('#roleSwitch')
    if(compact.matches)$('.sidebar').append(role)
    else $('.top-right').append(role)
  }
  compact.addEventListener('change',placeRole)
  placeRole()
  $('#menuBtn').onclick=()=>document.body.classList.toggle('nav-open')
  $('#navMask').onclick=()=>document.body.classList.remove('nav-open')
  $('#portals').innerHTML=['','store/','supplier/','factory/'].map((path,i)=>
    `<a class="${i?'':'active'}" href="${esc(Space.link(path+'index.html'))}">${icon(['Building2','Store','Truck','Factory'][i],17)}${['总部','门店','供应商','加工厂'][i]}</a>`).join('')
  $('.find').insertAdjacentHTML('afterbegin',icon('Search',17))
  $('.query').insertAdjacentHTML('afterbegin',icon('Search',20))
  $('.login-logo').append($('.brand svg').cloneNode(true))
  if(!/Mac|iPhone|iPad/.test(navigator.platform))$('kbd').textContent='Ctrl K'
  $('#roleIcon').innerHTML=icon('CircleUserRound',22)
  $('#menuBtn').innerHTML=icon('Menu')
  $('#loginAccount').innerHTML=ACCOUNTS.map(a=>`<option value="${a.phone}">${a.label}</option>`).join('')
  async function start(){
    const account=window.PRIVATE?{label:PRIVATE.login,role:PRIVATE.role}:ACCOUNTS.find(x=>x.phone===$('#loginAccount').value)
    if(!Space.sample){
      try{await API.login(account.phone,$('#loginPwd').value)}
      catch(e){$('.login-tip').textContent='登录未成功，请检查连接和密码';return}
    }
    applyRole(account)
    D=Space.load()
    Space.watch(data=>{D=data;if($('#login').hidden)render()},text=>{
      setConn(text.includes('未同步')||text.includes('冲突')?'bad':Space.sample?'demo':'ok',text)
    })
    const ok=await Space.sync()
    if(!ok&&!Space.read().base){
      $('.login-tip').textContent='暂时无法读取共享数据，请稍后重试或使用独立演示。'
      $('#login').hidden=false
      return
    }
    $('#login').hidden=true
    $('.app').inert=false
    state.wbStore=Drafts.get(['store',AUTH.role])||''
    restoreCart()
    renderRoleSwitch()
    const page=location.hash.slice(1)
    state.page=Object.hasOwn(PAGES,page)&&can(PAGE_PERMS[page])?page:'dashboard'
    render()
    if(!D.org.name&&AUTH.role==='HQ_ADMIN')startOnboarding()
    else{
      const last=Drafts.get(lastForm())
      if(last&&MODULES[last.key]&&Drafts.get(last.id)){
        const i=last.idx<0?-1:MODULES[last.key].list().findIndex((r,i)=>formId(last.key,i)[3]===last.id[3])
        if(i>=0||last.idx<0)openForm(last.key,i)
      }
    }
  }
  $('#loginForm').onsubmit=async e=>{
    e.preventDefault()
    $('.login-btn').disabled=true
    try{await start()}finally{$('.login-btn').disabled=false}
  }
  if(window.PRIVATE){
    $('#roleSwitch').hidden=true
    const logout=document.createElement('a')
    logout.textContent=PRIVATE.login+' · 退出'
    logout.href='/logout'
    $('.top-right').append(logout)
    if(PRIVATE.role!=='HQ_ADMIN')$('#portals').replaceChildren()
    $('.login-sub').textContent='独立工作区'
    $('.login-tip').textContent=''
    start()
  }
  else if(Space.sample)start()
  else $('#login').hidden=false
})()
