/**
 * 中央厨房演示数据。接后端时整份替换。
 */

const factory = {
  name: '中央厨房',
  code: 'F001',
  manager: '周建国',
  lines: 2,
  staff: 18
}

const stats = [
  { label: '今日计划', value: 12, unit: '项', target: 'plans' },
  { label: '已完成', value: 9, unit: '项', target: 'orders' },
  { label: '待配送', value: 3, unit: '单', target: 'ship' },
  { label: '平均得率', value: '96.2', unit: '%', target: 'tip', tip: '标准得率 95%，本月最好 98.1%' }
]

const todayWork = [
  { label: '领料待办', value: 2, unit: '单', target: 'orders' },
  { label: '报工待办', value: 1, unit: '单', target: 'orders' },
  { label: '半成品临期', value: 2, unit: '批', target: 'stock' }
]

const plans = [
  { product: '煲仔酱油', qty: '120 L', source: '6 家门店', due: '今日 10:00', status: '待领料' },
  { product: '腌制排骨', qty: '80 kg', source: '4 家门店', due: '今日 14:00', status: '生产中' },
  { product: '腊味料包', qty: '200 包', source: '8 家门店', due: '今日 09:00', status: '已完工' },
  { product: '高汤底', qty: '150 L', source: '6 家门店', due: '今日 16:00', status: '待领料' }
]

const workorders = [
  { no: 'MO2026120901', product: '煲仔酱油', qty: '120 L', status: '待领料', plan: '12-09 10:00', progress: 0 },
  { no: 'MO2026120902', product: '腌制排骨', qty: '80 kg', status: '生产中', plan: '12-09 14:00', progress: 60 },
  { no: 'MO2026120903', product: '腊味料包', qty: '200 包', status: '已完工', plan: '12-09 09:00', progress: 100 },
  { no: 'MO2026120904', product: '高汤底', qty: '150 L', status: '待领料', plan: '12-09 16:00', progress: 0 }
]

const materials = {
  MO2026120901: [
    { name: '生抽', need: '72 L', picked: '72', unit: 'L' },
    { name: '老抽', need: '24 L', picked: '24', unit: 'L' },
    { name: '冰糖', need: '18 kg', picked: '18', unit: 'kg' },
    { name: '香料包', need: '6 kg', picked: '6', unit: 'kg' }
  ],
  MO2026120902: [
    { name: '猪肋排', need: '92 kg', picked: '', unit: 'kg' },
    { name: '腌料', need: '8 kg', picked: '', unit: 'kg' }
  ]
}

const shipments = [
  { no: 'SH2026120901', to: '天河店', items: 6, status: '待发车', driver: '陈师傅', time: '12-09 08:30' },
  { no: 'SH2026120902', to: '越秀店', items: 8, status: '在途', driver: '李师傅', time: '12-09 07:40' },
  { no: 'SH2026120903', to: '海珠店', items: 4, status: '待发车', driver: '—', time: '—' }
]

const stock = [
  { name: '煲仔酱油', batch: 'B20261205', qty: '86 L', expire: '2026-12-20', status: '正常' },
  { name: '腌制排骨', batch: 'B20261204', qty: '12 kg', expire: '2026-12-12', status: '临期' },
  { name: '腊味料包', batch: 'B20261203', qty: '48 包', expire: '2027-01-15', status: '正常' },
  { name: '高汤底', batch: 'B20261202', qty: '20 L', expire: '2026-12-11', status: '临期' }
]

const losses = [
  { time: '12-09 09:20', product: '煲仔酱油', qty: '2.4 L', reason: '灌装洒漏' },
  { time: '12-08 15:10', product: '腌制排骨', qty: '1.8 kg', reason: '切配损耗' },
  { time: '12-08 11:05', product: '腊味料包', qty: '6 包', reason: '封口不良' }
]

const profileStats = [
  { label: '今日产能利用', value: '78%' },
  { label: '本月产量', value: '12.4 吨' },
  { label: '平均得率', value: '96.2%' },
  { label: '在岗人数', value: '18 人' }
]

module.exports = {
  factory, stats, todayWork, plans, workorders, materials, shipments, stock, losses, profileStats
}
