/**
 * 供应商端演示数据。接后端时整份替换。
 */

const supplier = {
  name: '华南生鲜',
  code: 'S002',
  contact: '王磊',
  phone: '138****6621',
  level: 'A 级供应商',
  score: 88,
  since: '2023-06',
  categories: ['蔬菜', '水果', '豆制品']
}

const stats = [
  { label: '待接单', value: 3, unit: '单', hot: true, target: 'orders' },
  { label: '待发货', value: 2, unit: '单', hot: true, target: 'orders' },
  { label: '待对账', value: 1, unit: '笔', hot: false, target: 'recon' },
  { label: '本月供货', value: '42,860', unit: '元', hot: false, target: 'tip', tip: '本月供货额 42,860 元，环比 +9.2%' }
]

const performance = [
  { label: '到货及时率', value: '96.4%' },
  { label: '验收合格率', value: '99.1%' },
  { label: '报价响应', value: '2.1 小时' },
  { label: '综合评分', value: '88' }
]

const orders = [
  { no: 'PO2026120901', store: '天河店', items: 6, amount: '1,674.00', expect: '12-10 09:00', status: '待接单', time: '今天 21:08' },
  { no: 'PO2026120902', store: '越秀店', items: 4, amount: '1,120.00', expect: '12-10 09:00', status: '待接单', time: '今天 18:30' },
  { no: 'PO2026120903', store: '海珠店', items: 3, amount: '860.00', expect: '12-10 06:00', status: '待接单', time: '今天 17:12' },
  { no: 'PO2026120801', store: '荔湾店', items: 5, amount: '1,420.00', expect: '12-09 09:00', status: '待发货', time: '昨天 20:15' },
  { no: 'PO2026120802', store: '番禺店', items: 2, amount: '640.00', expect: '12-09 09:00', status: '待发货', time: '昨天 19:40' },
  { no: 'PO2026120701', store: '天河店', items: 6, amount: '1,580.00', expect: '12-08 09:00', status: '已发货', time: '12-07 20:10' },
  { no: 'PO2026120601', store: '海珠店', items: 4, amount: '920.00', expect: '12-07 09:00', status: '已完成', time: '12-06 19:30' }
]

const orderLines = {
  PO2026120901: [
    { name: '菜心', spec: '5kg/箱', qty: 4, unit: '箱', price: '35.00', amount: '140.00' },
    { name: '生菜', spec: '5kg/箱', qty: 3, unit: '箱', price: '28.00', amount: '84.00' },
    { name: '番茄', spec: '10kg/箱', qty: 2, unit: '箱', price: '62.00', amount: '124.00' },
    { name: '土豆', spec: '20kg/袋', qty: 3, unit: '袋', price: '76.00', amount: '228.00' },
    { name: '洋葱', spec: '10kg/袋', qty: 2, unit: '袋', price: '42.00', amount: '84.00' },
    { name: '生姜', spec: '5kg/箱', qty: 2, unit: '箱', price: '48.00', amount: '96.00' }
  ]
}

const quotes = [
  { no: 'RFQ2026120901', title: '12 月中旬蔬菜询价', items: 6, deadline: '12-10 18:00', status: '待报价' },
  { no: 'RFQ2026120801', title: '腊味补货询价', items: 3, deadline: '12-09 18:00', status: '已报价' },
  { no: 'RFQ2026120501', title: '包材年度询价', items: 8, deadline: '已截止', status: '已中标' }
]

const quoteLines = [
  { name: '菜心', spec: '5kg/箱', ref: '35.00', mine: '' },
  { name: '生菜', spec: '5kg/箱', ref: '28.00', mine: '' },
  { name: '番茄', spec: '10kg/箱', ref: '62.00', mine: '' },
  { name: '土豆', spec: '20kg/袋', ref: '76.00', mine: '' },
  { name: '洋葱', spec: '10kg/袋', ref: '42.00', mine: '' },
  { name: '生姜', spec: '5kg/箱', ref: '48.00', mine: '' }
]

const recons = [
  { period: '2026-11', amount: '42,860.00', diff: '-320.00', status: '待确认', date: '12-05' },
  { period: '2026-10', amount: '39,240.00', diff: '0.00', status: '已确认', date: '11-04' },
  { period: '2026-09', amount: '36,880.00', diff: '0.00', status: '已确认', date: '10-06' }
]

const products = [
  { name: '菜心', spec: '5kg/箱', price: '35.00', unit: '箱', updated: '12-01' },
  { name: '生菜', spec: '5kg/箱', price: '28.00', unit: '箱', updated: '12-01' },
  { name: '番茄', spec: '10kg/箱', price: '62.00', unit: '箱', updated: '11-28' },
  { name: '土豆', spec: '20kg/袋', price: '76.00', unit: '袋', updated: '11-28' },
  { name: '洋葱', spec: '10kg/袋', price: '42.00', unit: '袋', updated: '11-20' },
  { name: '生姜', spec: '5kg/箱', price: '48.00', unit: '箱', updated: '11-20' }
]

const qualifications = [
  { name: '营业执照', expire: '2028-05-20', status: '有效' },
  { name: '食品经营许可证', expire: '2027-03-15', status: '有效' },
  { name: '农产品检验报告', expire: '2026-12-31', status: '30 天内到期' },
  { name: '开户许可证', expire: '长期', status: '有效' }
]

module.exports = {
  supplier, stats, performance, orders, orderLines,
  quotes, quoteLines, recons, products, qualifications
}
