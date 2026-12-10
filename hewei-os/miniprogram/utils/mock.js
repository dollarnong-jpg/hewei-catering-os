/**
 * 演示数据：与原型一致。接后端时只需替换 utils/api.js 的实现，页面不用改。
 */

const store = {
  name: '霞姐瓦煲饭 · 天河店',
  shortName: '天河店',
  date: '12月9日 周二',
  weather: '☀ 24° 多云',
  status: '营业中'
}

const overview = [
  { label: '今日营业额', value: '8,652', tone: '' },
  { label: '食材成本率', value: '28.5%', tone: 'up' },
  { label: '来客数', value: '126', tone: '' },
  { label: '待办', value: '5', tone: 'warn' }
]

const quickTodos = [
  { label: '待审核订单', count: 2, unit: '单', hot: true, target: 'todo' },
  { label: '待收货', count: 1, unit: '单', hot: true, target: 'todo' },
  { label: '待审批', count: 3, unit: '项', hot: false, target: 'todo' },
  { label: '今日检查', count: 4, unit: '项', hot: false, target: 'qc' },
  { label: '证照到期', count: 1, unit: '人', hot: false, target: 'hr' }
]

const groups = [
  {
    key: 'order', icon: '订', title: '订货',
    items: [
      { label: '订货下单', target: 'order-new' },
      { label: '订货管理', target: 'order-list', dot: '2' },
      { label: '采购申请', target: 'order-apply' },
      { label: '原料及铺食材采购', target: 'purchase' }
    ]
  },
  {
    key: 'biz', icon: '营', title: '经营',
    items: [
      { label: '营收报表', target: 'revenue', dot: '!' },
      { label: '利润核算报表', target: 'profit' }
    ]
  },
  {
    key: 'fee', icon: '费', title: '费用',
    items: [
      { label: '费用申请', target: 'expense' },
      { label: '费用管理', target: 'todo' },
      { label: '考勤审批', target: 'attendance', dot: '3' }
    ]
  },
  {
    key: 'shop', icon: '店', title: '门店',
    items: [
      { label: '运营检查', target: 'qc' },
      { label: '周清洁计划', target: 'qc', dot: '4' },
      { label: '员工排班', target: 'schedule' }
    ]
  },
  {
    key: 'hr', icon: '人', title: '人事',
    items: [
      { label: '人事异动', target: 'hr' },
      { label: '健康证到期 1 人', target: 'hr' }
    ]
  },
  {
    key: 'study', icon: '学', title: '学习',
    items: [
      { label: '训练题库', target: 'quiz' },
      { label: '运营资料', target: 'docs' }
    ]
  }
]

const todoSections = [
  {
    title: '订货 · 2 项', note: '今日截止', noteTone: 'bad',
    items: [
      { av: '审', title: '订货单 OD20261209002', sub: '中央厨房 · 6 个品项 · ¥1,674.00', tag: '待审核', tagType: 'warn', target: 'order-list' },
      { av: '收', title: '到货单 RK20261209001', sub: '中央厨房 · 预计 14:30 送达', tag: '待收货', tagType: 'ok', target: 'order-list' }
    ]
  },
  {
    title: '审批 · 3 项', note: '', noteTone: '',
    items: [
      { av: '费', title: '费用申请 · 厨房排烟维修', sub: '陈小燕提交 · ¥806.00 · 昨天', tag: '待审批', tagType: 'warn', target: 'expense' },
      { av: '考', title: '补卡申请 · 李婷', sub: '12-08 下班漏打卡', tag: '待审批', tagType: 'warn', target: 'attendance' },
      { av: '考', title: '请假申请 · 周浩', sub: '12-12 事假 1 天', tag: '待审批', tagType: 'warn', target: 'attendance' }
    ]
  },
  {
    title: '今日检查 · 4 项', note: '22:00 前完成', noteTone: 'bad',
    items: [
      { av: '清', title: '周清洁计划 · 后厨地面', sub: '每周二 · 需拍照', tag: '未完成', tagType: 'bad', target: 'qc' },
      { av: '清', title: '周清洁计划 · 排烟罩', sub: '每周二 · 需拍照', tag: '未完成', tagType: 'bad', target: 'qc' }
    ]
  },
  {
    title: '人事 · 1 项', note: '', noteTone: '',
    items: [
      { av: '证', title: '陈小燕 · 健康证 12-21 到期', sub: '还剩 12 天，需重新体检', tag: '紧急', tagType: 'bad', target: 'hr' }
    ]
  }
]

const messages = [
  { av: '审', title: '费用申请已通过', sub: '区域经理 张伟 · 10:24', tag: '通过', tagType: 'ok' },
  { av: '警', title: '食材成本率超阈值', sub: '昨日 31.2%，超目标 2.7 个点 · 08:05', tag: '预警', tagType: 'bad' },
  { av: '通', title: '12 月新品培训已发布', sub: '总部运营部 · 昨天', tag: '通知', tagType: '' },
  { av: '单', title: '供应商已接单', sub: '中央厨房 · 昨天 17:20', tag: '接单', tagType: 'ok' }
]

const revenueInit = {
  gross: 9860,
  discount: 880,
  free: 328,
  bills: 98,
  guests: 126,
  refund: '120.00 / 2',
  pays: [
    { label: '现金', value: 1320 },
    { label: '微信', value: 3860 },
    { label: '支付宝', value: 1120 },
    { label: '美团团购', value: 1240 },
    { label: '抖音团购', value: 640 },
    { label: '会员卡', value: 472 }
  ],
  takeout: [
    { label: '美团外卖', text: '42 单 / 1,860.00' },
    { label: '淘宝闪购', text: '16 单 / 748.00' },
    { label: '京东外卖', text: '5 单 / 236.00' }
  ],
  remark: '午市暴雨，堂食少约 15 单；晚市正常'
}

const orderItems = [
  { id: 1, name: '丝苗米', spec: '25kg/袋 · 建议 6 袋', price: 128, qty: 6 },
  { id: 2, name: '广式腊肠', spec: '1kg/包 · 建议 8 包', price: 46, qty: 8 },
  { id: 3, name: '五花腊肉', spec: '1kg/包 · 建议 5 包', price: 42, qty: 5 },
  { id: 4, name: '菜心', spec: '5kg/箱 · 建议 3 箱', price: 35, qty: 4 },
  { id: 5, name: '煲仔酱油', spec: '5L/桶 · 建议 2 桶', price: 58, qty: 2 },
  { id: 6, name: '外卖打包盒', spec: '100 个/包 · 建议 4 包', price: 18, qty: 4 }
]

const orders = [
  { no: 'OD20261209002', status: '待审核', statusType: 'warn', meta: '中央厨房 · 6 个品项 · 明日 09:00 前送达', sub: '提交时间 12-09 21:08', total: '¥1,674.00' },
  { no: 'OD20261209001', status: '待审核', statusType: 'warn', meta: '中央厨房 · 3 个品项 · 明日 09:00 前送达', sub: '提交时间 12-09 16:40', total: '¥486.00' },
  { no: 'OD20261208003', status: '待收货', statusType: 'ok', meta: '中央厨房 · 8 个品项 · 预计今天 14:30 送达', sub: '已推送 ERP', total: '¥2,120.00' },
  { no: 'OD20261207002', status: '已完成', statusType: '', meta: '中央厨房 · 5 个品项 · 12-08 09:12 签收', sub: '', total: '¥1,905.00' }
]

const expense = {
  reason: '厨房排烟维修',
  date: '2026-12-09',
  details: [
    { category: '设备采购、维修', amount: '¥680.00', text: '排烟机电机 · 1 台 × 680.00' },
    { category: '清洁用品', amount: '¥126.00', text: '去油剂 · 6 瓶 × 21.00' }
  ],
  total: '¥806.00',
  flow: [
    { av: '店', title: '店长提交', sub: '12-09 21:32', tag: '待审批', tagType: 'warn' },
    { av: '区', title: '区域经理 · 张伟', sub: '金额 > 500 元需审批', tag: '未开始', tagType: '' },
    { av: '财', title: '财务复核 · 李敏', sub: '设备类需附发票', tag: '未开始', tagType: '' }
  ]
}

const hr = {
  stats: [
    { label: '本月入职', value: '3', unit: '人', alert: false },
    { label: '本月离职', value: '1', unit: '人', alert: false },
    { label: '本月离职率', value: '4.2', unit: '%', alert: false },
    { label: '健康证到期', value: '1', unit: '人', alert: true },
    { label: '合同到期', value: '2', unit: '人', alert: false },
    { label: '本月生日', value: '4', unit: '人', alert: false }
  ],
  pending: [
    { av: '陈', title: '陈小燕 · 服务员', sub: '健康证 12-21 到期，需重新体检', tag: '紧急', tagType: 'bad' },
    { av: '刘', title: '刘伟 · 厨师', sub: '劳动合同 12-31 到期，需续签', tag: '7 天', tagType: 'warn' },
    { av: '黄', title: '黄敏 · 收银', sub: '劳动合同 01-15 到期，需续签', tag: '30 天', tagType: '' }
  ],
  changes: [
    { av: '新', title: '入职 3 人', sub: '陈鹏、李婷、周浩 · 已开通账号', tag: '已归档', tagType: 'ok' },
    { av: '离', title: '离职 1 人', sub: '吴强 · 交接已完成', tag: '已归档', tagType: 'ok' }
  ],
  care: [
    { av: '🎂', title: '生日 4 人', sub: '12-11 王芳、12-18 陈鹏…', tag: '关怀', tagType: '' },
    { av: '★', title: '入职周年 2 人', sub: '12-05 李敏（3 年）、12-20 张伟（1 年）', tag: '关怀', tagType: '' }
  ]
}

const qc = {
  list: [
    { id: 1, name: '后厨地面 & 排水沟', note: '每日', checked: false },
    { id: 2, name: '排烟罩 & 油网', note: '每周二', checked: false },
    { id: 3, name: '冷库内壁与层架', note: '每周二', checked: false },
    { id: 4, name: '餐前餐后消毒记录', note: '每日', checked: false }
  ],
  checks: [
    { id: 5, name: '员工着装与健康证佩戴', note: '服务', checked: false },
    { id: 6, name: '出品温度与份量抽查', note: '品质', checked: false }
  ]
}

module.exports = {
  store, overview, quickTodos, groups, todoSections, messages,
  revenueInit, orderItems, orders, expense, hr, qc
}
