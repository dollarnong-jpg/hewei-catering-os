/* 演示数据。接后端时整份替换为接口返回即可。 */
window.SEED = {
  org: {
    name: '多多餐饮',
    region: '华南大区',
    stores: 12,
    online: 11,
    month: '2026-11'
  },

  kpi: [
    { label: '本月营业额', value: '238.64', unit: '万', delta: '+6.8%', tone: 'up' },
    { label: '食材成本率', value: '30.8', unit: '%', delta: '+0.9pt', tone: 'down' },
    { label: '综合毛利率', value: '66.9', unit: '%', delta: '-0.7pt', tone: 'down' },
    { label: '人工成本率', value: '18.2', unit: '%', delta: '持平', tone: 'flat' },
    { label: '异常待处理', value: '7', unit: '项', delta: '2 家门店', tone: 'warn' }
  ],

  trend: {
    labels: ['11-01','11-02','11-03','11-04','11-05','11-06','11-07','11-08','11-09','11-10',
             '11-11','11-12','11-13','11-14','11-15','11-16','11-17','11-18','11-19','11-20',
             '11-21','11-22','11-23','11-24','11-25','11-26','11-27','11-28','11-29','11-30'],
    revenue: [71200,68500,72100,74800,79200,88600,92100,73400,70800,72600,
              75300,76900,71400,78100,81200,90800,94600,74200,71900,73500,
              76100,78300,72800,77600,80500,83500,90200,95600,97800,88400],
    costRate: [30.2,30.6,30.1,29.8,30.4,31.2,31.8,30.9,31.4,30.7,
               30.3,30.5,31.1,30.2,30.6,31.4,32.1,31.2,30.8,30.5,
               30.9,31.3,30.6,30.4,30.2,30.8,31.1,31.6,32.2,31.4]
  },

  ranking: [
    { name: '天河店', region: '广州', revenue: '28.64', rate: 30.8, delta: '+4.2%' },
    { name: '越秀店', region: '广州', revenue: '25.42', rate: 31.5, delta: '+2.1%' },
    { name: '海珠店', region: '广州', revenue: '24.16', rate: 29.9, delta: '+5.6%' },
    { name: '荔湾店', region: '广州', revenue: '23.21', rate: 32.1, delta: '-1.3%' },
    { name: '白云店', region: '广州', revenue: '21.88', rate: 30.2, delta: '+3.4%' },
    { name: '番禺店', region: '广州', revenue: '20.54', rate: 33.4, delta: '-6.8%' },
    { name: '花都店', region: '广州', revenue: '18.89', rate: 30.6, delta: '+1.2%' },
    { name: '增城店', region: '广州', revenue: '17.63', rate: 31.0, delta: '+0.8%' },
    { name: '黄埔店', region: '广州', revenue: '16.99', rate: 29.7, delta: '+2.9%' },
    { name: '南沙店', region: '广州', revenue: '15.24', rate: 30.5, delta: '+1.5%' },
    { name: '从化店', region: '广州', revenue: '14.13', rate: 34.2, delta: '-4.1%' },
    { name: '佛山南海店', region: '佛山', revenue: '11.92', rate: 31.8, delta: '新店' }
  ],

  alerts: [
    { level: 'high', title: '食材成本率连续 3 天超阈值', store: '番禺店', value: '33.4%', time: '今天 08:05' },
    { level: 'high', title: '理论耗用与实际差异 8.2%', store: '从化店', value: '差异 ¥6,240', time: '今天 09:12' },
    { level: 'mid', title: '健康证 7 天内到期 3 人', store: '天河店', value: '3 人', time: '今天 07:30' },
    { level: 'mid', title: '采购订单超时未接单', store: '海珠店', value: '超时 4 小时', time: '昨天 21:40' },
    { level: 'low', title: '库存低于安全线', store: '天河店', value: '菜心 13kg', time: '今天 10:20' }
  ],

  stores: [
    { code: 'GZ001', name: '天河店', region: '广州', type: '直营', manager: '陈晓', seats: 86, revenue: '286,420', rate: '30.8%', status: '营业中', todo: 5 },
    { code: 'GZ002', name: '越秀店', region: '广州', type: '直营', manager: '李强', seats: 72, revenue: '254,180', rate: '31.5%', status: '营业中', todo: 2 },
    { code: 'GZ003', name: '海珠店', region: '广州', type: '直营', manager: '王芳', seats: 90, revenue: '241,600', rate: '29.9%', status: '营业中', todo: 3 },
    { code: 'GZ004', name: '荔湾店', region: '广州', type: '直营', manager: '周敏', seats: 64, revenue: '232,050', rate: '32.1%', status: '营业中', todo: 1 },
    { code: 'GZ005', name: '白云店', region: '广州', type: '直营', manager: '黄敏', seats: 78, revenue: '218,760', rate: '30.2%', status: '营业中', todo: 0 },
    { code: 'GZ006', name: '番禺店', region: '广州', type: '加盟', manager: '刘伟', seats: 68, revenue: '205,430', rate: '33.4%', status: '营业中', todo: 4 },
    { code: 'GZ007', name: '花都店', region: '广州', type: '加盟', manager: '陈鹏', seats: 60, revenue: '188,920', rate: '30.6%', status: '营业中', todo: 1 },
    { code: 'GZ008', name: '增城店', region: '广州', type: '加盟', manager: '张伟', seats: 56, revenue: '176,300', rate: '31.0%', status: '营业中', todo: 0 },
    { code: 'GZ009', name: '黄埔店', region: '广州', type: '直营', manager: '李婷', seats: 62, revenue: '169,880', rate: '29.7%', status: '营业中', todo: 2 },
    { code: 'GZ010', name: '南沙店', region: '广州', type: '加盟', manager: '周浩', seats: 54, revenue: '152,400', rate: '30.5%', status: '营业中', todo: 0 },
    { code: 'GZ011', name: '从化店', region: '广州', type: '加盟', manager: '吴强', seats: 48, revenue: '141,260', rate: '34.2%', status: '营业中', todo: 6 },
    { code: 'FS001', name: '佛山南海店', region: '佛山', type: '直营', manager: '林静', seats: 70, revenue: '119,220', rate: '31.8%', status: '筹备中', todo: 0 }
  ],

  dishes: [
    { code: 'D001', name: '腊味瓦煲饭', cat: '煲仔饭', price: '22.00', cost: '6.27', rate: '28.5%', sales: 3842, status: '在售', hasBom: true },
    { code: 'D002', name: '香菇滑鸡瓦煲饭', cat: '煲仔饭', price: '22.00', cost: '6.05', rate: '27.5%', sales: 3210, status: '在售', hasBom: true },
    { code: 'D003', name: '排骨煲仔饭', cat: '煲仔饭', price: '24.00', cost: '7.12', rate: '29.7%', sales: 2860, status: '在售', hasBom: true },
    { code: 'D004', name: '腊味双拼煲仔饭', cat: '煲仔饭', price: '26.00', cost: '8.40', rate: '32.3%', sales: 1960, status: '在售', hasBom: true },
    { code: 'D005', name: '例汤', cat: '汤类', price: '6.00', cost: '1.32', rate: '22.0%', sales: 4520, status: '在售', hasBom: true },
    { code: 'D006', name: '可乐', cat: '饮料', price: '5.00', cost: '1.80', rate: '36.0%', sales: 3180, status: '在售', hasBom: true },
    { code: 'D007', name: '腊味炒饭', cat: '炒饭', price: '20.00', cost: '—', rate: '—', sales: 420, status: '在售', hasBom: false }
  ],

  bom: {
    dish: '腊味瓦煲饭',
    code: 'D001',
    version: 'v2 · 2026-06-01 生效',
    scope: '集团版',
    total: '6.27',
    price: '22.00',
    rate: '28.5%',
    lines: [
      { material: '丝苗米', qty: '220 g', netRate: '1.00', gross: '220.0 g', price: '6.00 元/kg', amount: '1.32' },
      { material: '广式腊肠', qty: '45 g', netRate: '0.95', gross: '47.4 g', price: '46.00 元/kg', amount: '2.18' },
      { material: '五花腊肉', qty: '35 g', netRate: '0.95', gross: '36.8 g', price: '42.00 元/kg', amount: '1.55' },
      { material: '菜心', qty: '60 g', netRate: '0.80', gross: '75.0 g', price: '5.00 元/kg', amount: '0.38' },
      { material: '干香菇', qty: '15 g', netRate: '0.85', gross: '17.6 g', price: '30.00 元/kg', amount: '0.53' },
      { material: '煲仔酱油', qty: '15 ml', netRate: '1.00', gross: '15.0 ml', price: '9.00 元/L', amount: '0.14' },
      { material: '花生油', qty: '10 ml', netRate: '1.00', gross: '10.0 ml', price: '14.00 元/L', amount: '0.14' },
      { material: '葱花', qty: '5 g', netRate: '1.00', gross: '5.0 g', price: '6.00 元/kg', amount: '0.03' }
    ]
  },

  orders: [
    { no: 'OD20261209002', store: '天河店', supplier: '中央厨房', items: 6, amount: '1,674.00', status: '待审核', time: '12-09 21:08', erp: false },
    { no: 'OD20261209001', store: '天河店', supplier: '中央厨房', items: 3, amount: '486.00', status: '待审核', time: '12-09 16:40', erp: false },
    { no: 'OD20261208003', store: '越秀店', supplier: '中央厨房', items: 8, amount: '2,120.00', status: '待收货', time: '12-08 17:20', erp: true },
    { no: 'OD20261208002', store: '海珠店', supplier: '华南生鲜', items: 5, amount: '2,340.00', status: '复核中', time: '12-08 16:05', erp: false },
    { no: 'OD20261207004', store: '番禺店', supplier: '中央厨房', items: 5, amount: '1,420.00', status: '已完成', time: '12-07 20:15', erp: true },
    { no: 'OD20261207002', store: '荔湾店', supplier: '中央厨房', items: 7, amount: '1,905.00', status: '已完成', time: '12-07 19:30', erp: true }
  ],

  inventory: [
    { material: '丝苗米', unit: 'kg', begin: 120, inbound: 600, outbound: 540, stock: 180, safe: 150, status: '正常' },
    { material: '广式腊肠', unit: 'kg', begin: 20, inbound: 160, outbound: 150, stock: 30, safe: 25, status: '正常' },
    { material: '五花腊肉', unit: 'kg', begin: 15, inbound: 120, outbound: 110, stock: 25, safe: 20, status: '正常' },
    { material: '菜心', unit: 'kg', begin: 8, inbound: 200, outbound: 195, stock: 13, safe: 20, status: '低于安全线' },
    { material: '干香菇', unit: 'kg', begin: 5, inbound: 40, outbound: 38, stock: 7, safe: 10, status: '低于安全线' },
    { material: '煲仔酱油', unit: 'L', begin: 12, inbound: 60, outbound: 52, stock: 20, safe: 15, status: '正常' },
    { material: '花生油', unit: 'L', begin: 6, inbound: 30, outbound: 28, stock: 8, safe: 10, status: '低于安全线' },
    { material: '外卖打包盒', unit: '包', begin: 25, inbound: 120, outbound: 110, stock: 35, safe: 30, status: '正常' }
  ],

  pnl: {
    store: '天河店',
    month: '2026-11',
    sections: [
      {
        title: '收入', rows: [
          { label: '销售额', value: 286420, pct: '100.0%', strong: true }
        ]
      },
      {
        title: '成本', rows: [
          { label: '食材成本', value: 88210, pct: '30.8%' },
          { label: '包装成本', value: 6420, pct: '2.2%' }
        ]
      },
      {
        title: '费用（不含人工）', rows: [
          { label: '能源费用', value: 8420, pct: '2.9%' },
          { label: '营运费用', value: 12300, pct: '4.3%' },
          { label: '办公及杂费', value: 4860, pct: '1.7%' },
          { label: '房租及折旧', value: 16668, pct: '5.8%' }
        ]
      },
      {
        title: '人工', rows: [
          { label: '人工费', value: 52000, pct: '18.2%' }
        ]
      }
    ],
    summary: [
      { label: '结算收益 U', value: 149542, pct: '52.2%', note: '收入 − 成本 − 费用（不含人工）' },
      { label: '经营利益 V', value: 97542, pct: '34.1%', note: '结算收益 − 人工费' }
    ]
  },

  params: [
    { key:'deduct', label:'销售按生效配方自动扣库存', on:false, group:'库存' },
    { key: 'poApprove', label: '采购订单需区域经理审批', desc: '金额超过 5000 元时触发', on: true, group: '采购' },
    { key: 'mustPlan', label: '订货必须选择订货方案', desc: '未选订货方案不能提交', on: true, group: '采购' },
    { key: 'autoErp', label: '入库单自动生成 ERP 单据', desc: '关闭时需人工推送', on: false, group: '采购' },
    { key: 'negativeStock', label: '门店允许负库存', desc: '开启后按最近进价暂估成本', on: false, group: '库存' },
    { key: 'bomApprove', label: '成本卡变更需审批', desc: '门店版 BOM 变更走商品部审批', on: true, group: '商品' },
    { key: 'revenueManual', label: '营收日报需手工确认', desc: 'POS 带出后仍需店长确认', on: true, group: '门店' },
    { key: 'supplierRecon', label: '供应商可主动发起对账', desc: '关闭后仅采购方可发起', on: true, group: '财务' },
    { key: 'stocktakeReview', label: '盘点差异超 5% 需复盘', desc: '触发二次盘点任务', on: true, group: '库存' }
  ],

  roles: [
    { name: '集团管理员', scope: '全部数据', perms: '全部功能' },
    { name: '区域经理', scope: '本区域门店', perms: '审批、查看、巡店' },
    { name: '采购员', scope: '采购与供应商', perms: '分派、下单、询价' },
    { name: '商品部', scope: '菜品与 BOM', perms: '成本卡、菜品上下架' },
    { name: '财务', scope: '全部财务数据', perms: '对账、结算、核算表' },
    { name: '门店店长', scope: '本店', perms: '订货、收货、填报、检查' }
  ]
,

  plans: [
    { no: 'PP2026121001', store: '天河店', items: 6, amount: '1,674.00', status: '待审核', time: '今天 21:08' },
    { no: 'PP2026121002', store: '越秀店', items: 4, amount: '1,120.00', status: '待审核', time: '今天 18:30' },
    { no: 'PP2026120901', store: '海珠店', items: 8, amount: '2,480.00', status: '已审核', time: '昨天 20:15' },
    { no: 'PP2026120902', store: '番禺店', items: 5, amount: '1,420.00', status: '已审核', time: '昨天 19:40' },
    { no: 'PP2026120801', store: '荔湾店', items: 3, amount: '860.00', status: '已驳回', time: '12-08 21:10' }
  ],

  dispatchBoard: [
    { store: '天河店', material: '丝苗米', qty: '6 袋', expect: '12-10 09:00', supplier: '中央厨房', status: '未分派' },
    { store: '越秀店', material: '广式腊肠', qty: '8 包', expect: '12-10 09:00', supplier: '中央厨房', status: '未分派' },
    { store: '海珠店', material: '菜心', qty: '4 箱', expect: '12-10 06:00', supplier: '华南生鲜', status: '分派中' },
    { store: '番禺店', material: '外卖打包盒', qty: '6 包', expect: '12-11 09:00', supplier: '—', status: '未分派' },
    { store: '花都店', material: '五花腊肉', qty: '5 包', expect: '12-10 09:00', supplier: '中央厨房', status: '未分派' }
  ],

  recons: [
    { supplier: '中央厨房', period: '2026-11', payable: '186,420.00', diff: '0.00', status: '待确认', date: '12-05' },
    { supplier: '华南生鲜', period: '2026-11', payable: '42,860.00', diff: '-320.00', status: '有差异', date: '12-04' },
    { supplier: '顺发粮油', period: '2026-11', payable: '28,140.00', diff: '0.00', status: '已确认', date: '12-03' },
    { supplier: '粤包材', period: '2026-11', payable: '9,260.00', diff: '0.00', status: '已确认', date: '12-02' }
  ],

  suppliers: [
    { code: 'S001', name: '中央厨房', type: '内部', settle: '月结 30 天', credit: 30, score: 96, status: '合作中' },
    { code: 'S002', name: '华南生鲜', type: '食材', settle: '周结', credit: 7, score: 88, status: '合作中' },
    { code: 'S003', name: '顺发粮油', type: '粮油', settle: '月结 15 天', credit: 15, score: 92, status: '合作中' },
    { code: 'S004', name: '粤包材', type: '包材', settle: '现结', credit: 0, score: 85, status: '合作中' },
    { code: 'S005', name: '清源清洁', type: '易耗', settle: '月结 30 天', credit: 30, score: 79, status: '暂停' }
  ],

  boms: [
    { code: 'B001', dish: '腊味瓦煲饭', scope: '集团版', version: 'v2', cost: '6.27', rate: '28.5%', effective: '2026-06-01', status: '生效' },
    { code: 'B002', dish: '香菇滑鸡瓦煲饭', scope: '集团版', version: 'v1', cost: '6.05', rate: '27.5%', effective: '2026-01-01', status: '生效' },
    { code: 'B003', dish: '排骨煲仔饭', scope: '集团版', version: 'v3', cost: '7.12', rate: '29.7%', effective: '2026-08-01', status: '生效' },
    { code: 'B004', dish: '腊味双拼煲仔饭', scope: '门店版', version: 'v1', cost: '8.40', rate: '32.3%', effective: '2026-09-15', status: '待审批' },
    { code: 'B005', dish: '煲仔酱油（半成品）', scope: '半成品', version: 'v2', cost: '11.60', rate: '—', effective: '2026-03-01', status: '生效' }
  ],

  stocktakes: [
    { no: 'ST2026120801', store: '天河店', wh: '原料仓', type: '月度全盘', diff: '-680.00', status: '待审核' },
    { no: 'ST2026120802', store: '越秀店', wh: '原料仓', type: '循环盘点', diff: '+120.00', status: '已完成' },
    { no: 'ST2026120701', store: '番禺店', wh: '原料仓', type: '月度全盘', diff: '-2,340.00', status: '差异待复盘' },
    { no: 'ST2026120702', store: '海珠店', wh: '包材仓', type: '循环盘点', diff: '0.00', status: '已完成' }
  ],

  transfers: [
    { no: 'TR2026120901', from: '中央厨房', to: '天河店', items: 6, status: '在途', time: '12-09 08:20' },
    { no: 'TR2026120902', from: '中央厨房', to: '越秀店', items: 8, status: '已签收', time: '12-09 07:40' },
    { no: 'TR2026120801', from: '海珠店', to: '荔湾店', items: 2, status: '已签收', time: '12-08 15:10' }
  ],

  margin: [
    { dish: '腊味瓦煲饭', price: 22.0, cost: 6.27, gross: 15.73, rate: '71.5%', qty: 3842, contrib: '60,437' },
    { dish: '香菇滑鸡瓦煲饭', price: 22.0, cost: 6.05, gross: 15.95, rate: '72.5%', qty: 3210, contrib: '51,200' },
    { dish: '排骨煲仔饭', price: 24.0, cost: 7.12, gross: 16.88, rate: '70.3%', qty: 2860, contrib: '48,277' },
    { dish: '腊味双拼煲仔饭', price: 26.0, cost: 8.40, gross: 17.60, rate: '67.7%', qty: 1960, contrib: '34,496' },
    { dish: '例汤', price: 6.0, cost: 1.32, gross: 4.68, rate: '78.0%', qty: 4520, contrib: '21,154' },
    { dish: '可乐', price: 5.0, cost: 1.80, gross: 3.20, rate: '64.0%', qty: 3180, contrib: '10,176' }
  ],

  daily: [
    { date: '12-09', revenue: '9,860', guests: 126, avg: '78.25', rate: '28.5%', takeout: '32%' },
    { date: '12-08', revenue: '10,420', guests: 132, avg: '78.94', rate: '29.1%', takeout: '35%' },
    { date: '12-07', revenue: '8,760', guests: 112, avg: '78.21', rate: '27.8%', takeout: '29%' },
    { date: '12-06', revenue: '7,940', guests: 101, avg: '78.61', rate: '28.2%', takeout: '31%' },
    { date: '12-05', revenue: '7,620', guests: 98, avg: '77.76', rate: '28.9%', takeout: '30%' }
  ],

  approvals: [
    { name: '采购订单审批', doc: '采购订单', cond: '金额 > 5,000', approver: '区域经理 → 采购总监', status: '启用' },
    { name: '费用报销审批', doc: '费用申请', cond: '金额 > 500', approver: '区域经理 → 财务', status: '启用' },
    { name: 'BOM 变更审批', doc: '成本卡', cond: '全部', approver: '商品部', status: '启用' },
    { name: '盘点差异审批', doc: '盘点单', cond: '差异率 > 5%', approver: '店长 → 区域经理', status: '启用' }
  ]
,

  revenueDays: [
    { date: '12-09', store: '天河店', revenue: '9,860', guests: 126, net: '8,652', diff: '0.00', status: '已完成' },
    { date: '12-09', store: '越秀店', revenue: '8,920', guests: 115, net: '8,180', diff: '-20.00', status: '待复核' },
    { date: '12-08', store: '天河店', revenue: '10,420', guests: 132, net: '9,640', diff: '0.00', status: '已完成' },
    { date: '12-08', store: '海珠店', revenue: '9,180', guests: 108, net: '8,420', diff: '0.00', status: '已完成' },
    { date: '12-08', store: '番禺店', revenue: '7,640', guests: 92, net: '7,120', diff: '-120.00', status: '待复核' },
    { date: '12-07', store: '荔湾店', revenue: '8,260', guests: 103, net: '7,680', diff: '0.00', status: '已完成' }
  ],

  inspections: [
    { store: '天河店', type: 'QSC 月度巡检', score: 92, issues: 2, status: '已完成', date: '12-08' },
    { store: '越秀店', type: 'QSC 月度巡检', score: 88, issues: 3, status: '待复查', date: '12-07' },
    { store: '番禺店', type: '食安专项', score: 76, issues: 6, status: '整改中', date: '12-06' },
    { store: '从化店', type: 'QSC 月度巡检', score: 71, issues: 8, status: '整改中', date: '12-05' },
    { store: '海珠店', type: '食安专项', score: 94, issues: 1, status: '已完成', date: '12-04' }
  ],

  cleaning: [
    { store: '天河店', total: 24, done: 22, overdue: 1, rate: '91.7%' },
    { store: '越秀店', total: 24, done: 24, overdue: 0, rate: '100%' },
    { store: '海珠店', total: 24, done: 20, overdue: 2, rate: '83.3%' },
    { store: '番禺店', total: 24, done: 17, overdue: 4, rate: '70.8%' },
    { store: '从化店', total: 24, done: 15, overdue: 6, rate: '62.5%' }
  ],

  schedules: [
    { store: '天河店', people: 12, hours: '2,496', eff: '412', status: '已提交' },
    { store: '越秀店', people: 10, hours: '2,080', eff: '438', status: '已提交' },
    { store: '海珠店', people: 11, hours: '2,288', eff: '395', status: '待提交' },
    { store: '番禺店', people: 9, hours: '1,872', eff: '368', status: '待提交' }
  ],

  attendanceRows: [
    { store: '天河店', should: 12, actual: 11, late: 1, leave: 1, abnormal: 0 },
    { store: '越秀店', should: 10, actual: 10, late: 0, leave: 0, abnormal: 0 },
    { store: '海珠店', should: 11, actual: 10, late: 2, leave: 1, abnormal: 1 },
    { store: '番禺店', should: 9, actual: 8, late: 1, leave: 1, abnormal: 2 }
  ],

  expenses: [
    { no: 'FY2026120901', store: '天河店', reason: '厨房排烟维修', cat: '设备采购、维修', amount: '806.00', status: '待审批', who: '陈晓', time: '12-09' },
    { no: 'FY2026120801', store: '越秀店', reason: '门店海报制作', cat: '营销宣传推广', amount: '1,200.00', status: '待审批', who: '李强', time: '12-08' },
    { no: 'FY2026120701', store: '海珠店', reason: '清洁用品补货', cat: '清洁用品', amount: '326.00', status: '已通过', who: '王芳', time: '12-07' },
    { no: 'FY2026120601', store: '番禺店', reason: '员工节日福利', cat: '员工福利', amount: '2,400.00', status: '已通过', who: '刘伟', time: '12-06' },
    { no: 'FY2026120501', store: '荔湾店', reason: '快递物流费', cat: '交通快递物流', amount: '180.00', status: '已驳回', who: '周敏', time: '12-05' }
  ],

  vouchers: [
    { period: '2026-11', store: '天河店', count: 86, status: '已结账', time: '12-03 18:20' },
    { period: '2026-11', store: '越秀店', count: 72, status: '已结账', time: '12-03 18:05' },
    { period: '2026-11', store: '海珠店', count: 78, status: '待结账', time: '—' },
    { period: '2026-11', store: '全部门店', count: 842, status: '待结账', time: '—' }
  ],

  staff: [
    { code: 'E001', name: '陈晓', store: '天河店', role: '店长', join: '2023-04-12', status: '在职' },
    { code: 'E002', name: '李敏', store: '天河店', role: '收银', join: '2024-06-01', status: '在职' },
    { code: 'E003', name: '陈小燕', store: '天河店', role: '服务员', join: '2025-02-18', status: '在职' },
    { code: 'E004', name: '刘伟', store: '天河店', role: '厨师', join: '2022-11-05', status: '在职' },
    { code: 'E005', name: '周浩', store: '天河店', role: '厨工', join: '2026-12-01', status: '试用期' },
    { code: 'E006', name: '黄敏', store: '越秀店', role: '收银', join: '2024-03-20', status: '在职' },
    { code: 'E007', name: '吴强', store: '番禺店', role: '服务员', join: '2023-08-15', status: '离职' }
  ],

  contracts: [
    { name: '陈晓', store: '天河店', contract: '2027-04-11', health: '2027-01-20', status: '正常' },
    { name: '李敏', store: '天河店', contract: '2026-12-31', health: '2026-12-28', status: '30 天内到期' },
    { name: '陈小燕', store: '天河店', contract: '2027-02-17', health: '2026-12-21', status: '7 天内到期' },
    { name: '刘伟', store: '天河店', contract: '2026-12-31', health: '2027-03-10', status: '30 天内到期' },
    { name: '周浩', store: '天河店', contract: '2029-11-30', health: '2027-05-06', status: '正常' },
    { name: '黄敏', store: '越秀店', contract: '2027-03-19', health: '2026-12-05', status: '已过期' }
  ],

  payroll: [
    { store: '天河店', people: 12, gross: '86,400', net: '72,180', social: '14,220', status: '已发放' },
    { store: '越秀店', people: 10, gross: '72,000', net: '60,120', social: '11,880', status: '已发放' },
    { store: '海珠店', people: 11, gross: '79,200', net: '66,180', social: '13,020', status: '待发放' },
    { store: '番禺店', people: 9, gross: '61,200', net: '51,120', social: '10,080', status: '待发放' }
  ],

  docs: [
    { title: '门店消防安全操作规范', cat: '安全', version: 'v3', read: '96%', updated: '2026-11-20' },
    { title: '食材留样与食安台账要求', cat: '安全', version: 'v2', read: '92%', updated: '2026-11-18' },
    { title: '瓦煲饭出品标准（SOP 图解）', cat: '产品', version: 'v5', read: '88%', updated: '2026-12-01' },
    { title: '12 月新品：腊味双拼煲仔饭', cat: '产品', version: 'v1', read: '74%', updated: '2026-12-05' },
    { title: '员工考勤与请假管理制度', cat: '制度', version: 'v4', read: '100%', updated: '2026-10-08' },
    { title: '店长日周月工作清单', cat: '管理', version: 'v2', read: '85%', updated: '2026-09-15' }
  ],

  quizzes: [
    { name: '员工入职训练题库', count: 42, scope: '入职必考', updated: '2026-11-02' },
    { name: '门店运营服务训练题库', count: 88, scope: '月度考核', updated: '2026-12-01' },
    { name: '厨房生产训练题库', count: 56, scope: '新品上市', updated: '2026-11-20' },
    { name: '运营管理训练题库', count: 34, scope: '店长晋升', updated: '2026-10-15' }
  ],

  exams: [
    { name: '李婷', bank: '员工入职训练题库', score: 92, result: '通过', time: '12-08 14:20' },
    { name: '周浩', bank: '员工入职训练题库', score: 76, result: '未通过', time: '12-08 15:05' },
    { name: '陈小燕', bank: '门店运营服务训练题库', score: 88, result: '通过', time: '12-06 10:12' },
    { name: '刘伟', bank: '厨房生产训练题库', score: 96, result: '通过', time: '12-05 16:40' },
    { name: '黄敏', bank: '门店运营服务训练题库', score: 72, result: '未通过', time: '12-04 11:30' }
  ],

  members: [
    { name: '王芳', phone: '138****6621', level: '金卡', balance: '1,280', last: '今天 12:20', store: '天河店' },
    { name: '李强', phone: '139****3345', level: '银卡', balance: '460', last: '昨天 19:05', store: '天河店' },
    { name: '周敏', phone: '137****9082', level: '普卡', balance: '128', last: '12-03', store: '越秀店' },
    { name: '陈鹏', phone: '136****4410', level: '金卡', balance: '2,180', last: '11-28', store: '海珠店' },
    { name: '黄丽', phone: '135****7723', level: '银卡', balance: '860', last: '11-20', store: '荔湾店' }
  ],

  campaigns: [
    { name: '双十二满减', type: '满减', period: '12-10 ~ 12-12', used: '1,260', revenue: '42,860', roi: '3.4' },
    { name: '会员日 8 折', type: '会员价', period: '每周三', used: '860', revenue: '28,420', roi: '2.8' },
    { name: '新品尝鲜券', type: '券', period: '12-05 ~ 12-20', used: '420', revenue: '12,600', roi: '2.1' },
    { name: '美团团购套餐', type: '团购', period: '长期', used: '1,860', revenue: '86,420', roi: '1.9' }
  ],

  reports: [
    { name: '门店经营日报', desc: '按日汇总营业额、来客数、客单价', tag: '常用' },
    { name: '菜品毛利分析', desc: '菜品成本、毛利、贡献度', tag: '常用' },
    { name: '成本差异分析', desc: '理论耗用 vs 实际耗用', tag: '财务' },
    { name: '库存周转分析', desc: '周转天数、呆滞物料', tag: '供应链' },
    { name: '供应商绩效', desc: '到货及时率、合格率、价格', tag: '供应链' },
    { name: '人效与排班分析', desc: '人均产出、工时利用', tag: '人事' },
    { name: '费用结构分析', desc: '费用类别占比与趋势', tag: '财务' },
    { name: '会员消费分析', desc: '复购、储值、客群分层', tag: '会员' }
  ],

  logs: [
    { time: '12-09 20:40', who: '陈晓', action: '提交营收日报', target: '天河店 12-09', ip: '10.2.1.31' },
    { time: '12-09 18:22', who: '张伟', action: '审批通过', target: '费用申请 FY2026120701', ip: '10.2.0.8' },
    { time: '12-09 16:05', who: '王磊', action: '分派采购订单', target: 'OD20261208003', ip: '10.2.0.15' },
    { time: '12-09 10:12', who: '李敏', action: '导出核算表', target: '天河店 2026-11', ip: '10.2.0.22' },
    { time: '12-08 16:20', who: '张伟', action: '修改业务参数', target: '门店允许负库存 → 关闭', ip: '10.2.0.8' },
    { time: '12-08 09:30', who: '陈晓', action: '审核盘点单', target: 'ST2026120801', ip: '10.2.1.31' }
  ]
}

/* 空白数据集：第一次使用（或清空后）从这里开始，只保留业务参数与角色模板。 */
window.BLANK = function () {
  const seed = window.SEED
  return {
    org: { name: '', region: '', stores: 0, online: 0, month: '' },
    kpi: [
      { label: '本月营业额', value: '0', unit: '万', delta: '待录入', tone: 'flat' },
      { label: '食材成本率', value: '0', unit: '%', delta: '待录入', tone: 'flat' },
      { label: '综合毛利率', value: '0', unit: '%', delta: '待录入', tone: 'flat' },
      { label: '人工成本率', value: '0', unit: '%', delta: '待录入', tone: 'flat' },
      { label: '异常待处理', value: 0, unit: '项', delta: '暂无', tone: 'flat' }
    ],
    trend: { labels: [], revenue: [], costRate: [] },
    ranking: [], alerts: [], stores: [], dishes: [],
    bom: { dish: '', code: '', version: '', scope: '', total: '0.00', price: '0.00', rate: '—', lines: [] },
    orders: [], inventory: [],
    pnl: { store: '', month: '', sections: [], summary: [] },
    params: JSON.parse(JSON.stringify(seed.params)),
    roles: JSON.parse(JSON.stringify(seed.roles)),
    reports: JSON.parse(JSON.stringify(seed.reports)),
    approvals: JSON.parse(JSON.stringify(seed.approvals)),
    plans: [], dispatchBoard: [], recons: [], suppliers: [], boms: [],
    stocktakes: [], transfers: [], margin: [], daily: [],
    revenueDays: [], inspections: [], cleaning: [], schedules: [], attendanceRows: [],
    expenses: [], vouchers: [], staff: [], contracts: [], payroll: [],
    docs: [], quizzes: [], exams: [], members: [], campaigns: [], logs: [],
    workOrders: [], shipments: [], sales: [], movements: [],
    plants:[], schemes:[], materials:[], warehouses:[], batches:[], quotations:[], asks:[], adjustments:[], wallet:[], coupons:[], payments:[], budgets:[], journal:[], invoices:[], settlements:[], tasks:[], shifts:[], utilities:[], checks:[], leaves:[], punches:[], questions:[], attempts:[], readings:[], reviews:[], notices:[], requests:[], yields:[], recipes:[], restocks:[], records:[], prices:[]
  }
}

// 兼容旧引用
window.DATA = window.SEED

/* 演示门店坐标（用于门店地图） */
;(function () {
  const geo = {
    GZ001: [113.3245, 23.1350, '广州市天河区天河路 385 号'],
    GZ002: [113.2668, 23.1290, '广州市越秀区中山五路 33 号'],
    GZ003: [113.3172, 23.0838, '广州市海珠区江南大道中 168 号'],
    GZ004: [113.2442, 23.1259, '广州市荔湾区上下九路 120 号'],
    GZ005: [113.2731, 23.1573, '广州市白云区机场路 1288 号'],
    GZ006: [113.3842, 22.9376, '广州市番禺区市桥街光明北路 88 号'],
    GZ007: [113.2204, 23.4036, '广州市花都区新华街建设路 60 号'],
    GZ008: [113.8107, 23.2905, '广州市增城区荔城街增城大道 12 号'],
    GZ009: [113.4595, 23.1066, '广州市黄埔区大沙地东路 45 号'],
    GZ010: [113.6080, 22.7713, '广州市南沙区进港大道 100 号'],
    GZ011: [113.5867, 23.5488, '广州市从化区街口街新城东路 8 号'],
    FS001: [113.1570, 23.0360, '佛山市南海区桂城街道南海大道 66 号']
  }
  ;(window.SEED.stores || []).forEach(function (x) {
    const g = geo[x.code]
    if (g) { x.lng = g[0]; x.lat = g[1]; x.address = g[2] }
  })
})()
