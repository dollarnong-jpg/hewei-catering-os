const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const PAGE_META = {
  dashboard: { title: '经营概览', kicker: '总览' },
  orders: { title: '订单与收银', kicker: '交易管理' },
  products: { title: '商品中心', kicker: '菜单管理' },
  inventory: { title: '库存与采购', kicker: '供应链' },
  members: { title: '会员与营销', kicker: '增长运营' },
  operations: { title: '门店运营', kicker: '人效与巡检' },
  finance: { title: '财务核算', kicker: '阿米巴损益' },
  assistant: { title: 'AI 经营助手', kicker: '智能决策' }
};

const STORE_FACTORS = { all: 1, jingan: .31, xuhui: .24, hangzhou: .25, nanjing: .20 };
const STORE_NAMES = { all: '全部门店', jingan: '上海静安店', xuhui: '上海徐汇店', hangzhou: '杭州湖滨店', nanjing: '南京新街口店' };

const ORDERS = [
  { id: 'HW20261209001842', time: '12:08', customer: '王女士', phone: '138****2701', channel: '小程序', store: '上海静安店', items: 3, amount: 286.00, status: '待配送', payment: '微信支付', address: '静安区愚园路 88 号', note: '少辣，餐具 2 份', detail: [['招牌牛肉饭', 1, 58], ['黑松露菌菇汤', 1, 48], ['香煎鸡腿饭', 1, 62], ['青柠气泡水', 2, 59], ['配送费', 1, 8]] },
  { id: 'HW20261209001837', time: '11:56', customer: '陈先生', phone: '186****9012', channel: '堂食', store: '上海静安店', items: 4, amount: 428.00, status: '已完成', payment: '支付宝', address: 'A12 桌', note: '会员折扣已核销', detail: [['双人套餐', 1, 298], ['炙烤牛肋条', 1, 88], ['桂花酒酿', 2, 42]] },
  { id: 'HW20261209001831', time: '11:48', customer: '周女士', phone: '139****6658', channel: '外卖', store: '上海徐汇店', items: 2, amount: 138.00, status: '配送中', payment: '微信支付', address: '徐汇区漕溪北路 218 号', note: '', detail: [['藤椒鸡肉饭', 1, 58], ['黑松露菌菇汤', 1, 48], ['配送费', 1, 8], ['包装费', 2, 2], ['优惠', 1, -20]] },
  { id: 'HW20261209001824', time: '11:35', customer: '刘先生', phone: '137****1120', channel: '自提', store: '杭州湖滨店', items: 1, amount: 68.00, status: '待自提', payment: '储值余额', address: '到店自提', note: '取餐码 3188', detail: [['和牛溏心蛋饭', 1, 68]] },
  { id: 'HW20261209001819', time: '11:18', customer: '赵女士', phone: '150****3286', channel: '外卖', store: '南京新街口店', items: 5, amount: 502.00, status: '退款中', payment: '微信支付', address: '秦淮区中山南路 79 号', note: '顾客反馈配送超时', detail: [['家庭分享套餐', 1, 398], ['秘制烤翅', 1, 48], ['青柠气泡水', 2, 39], ['配送费', 1, 12], ['优惠', 1, -15]] },
  { id: 'HW20261209001808', time: '10:52', customer: '孙先生', phone: '133****7112', channel: '小程序', store: '上海徐汇店', items: 2, amount: 116.00, status: '已完成', payment: '微信支付', address: '徐汇区天钥桥路 66 号', note: '', detail: [['香煎鸡腿饭', 1, 62], ['青柠气泡水', 1, 18], ['包装费', 1, 2], ['优惠', 1, -8], ['配送费', 1, 8]] },
  { id: 'HW20261209001801', time: '10:41', customer: '何女士', phone: '135****8830', channel: '堂食', store: '杭州湖滨店', items: 3, amount: 268.00, status: '已完成', payment: '支付宝', address: 'B06 桌', note: '生日赠品已送出', detail: [['双人套餐', 1, 228], ['桂花酒酿', 2, 42], ['优惠', 1, -2]] },
  { id: 'HW20261209001796', time: '10:28', customer: '杨先生', phone: '189****0472', channel: '外卖', store: '上海静安店', items: 4, amount: 356.00, status: '待接单', payment: '微信支付', address: '静安区南京西路 1266 号', note: '', detail: [['招牌牛肉饭', 2, 116], ['香煎鸡腿饭', 1, 62], ['黑松露菌菇汤', 1, 48], ['配送费', 1, 8], ['优惠', 1, -10], ['餐盒', 4, 8]] },
  { id: 'HW20261209001782', time: '09:58', customer: '吴女士', phone: '158****0921', channel: '自提', store: '南京新街口店', items: 2, amount: 126.00, status: '已完成', payment: '储值余额', address: '到店自提', note: '', detail: [['和牛溏心蛋饭', 1, 68], ['青柠气泡水', 1, 18], ['优惠', 1, -10], ['包装费', 4, 2]] },
  { id: 'HW20261209001764', time: '09:22', customer: '马先生', phone: '131****4761', channel: '小程序', store: '上海徐汇店', items: 1, amount: 58.00, status: '已取消', payment: '未支付', address: '徐汇区肇嘉浜路 1088 号', note: '顾客主动取消', detail: [['藤椒鸡肉饭', 1, 58]] },
  { id: 'HW20261209001751', time: '08:51', customer: '郑女士', phone: '136****2847', channel: '堂食', store: '上海静安店', items: 2, amount: 146.00, status: '已完成', payment: '微信支付', address: 'A08 桌', note: '', detail: [['招牌牛肉饭', 1, 58], ['黑松露菌菇汤', 1, 48], ['青柠气泡水', 2, 36], ['优惠', 1, -4]] },
  { id: 'HW20261209001738', time: '08:36', customer: '林先生', phone: '188****3209', channel: '外卖', store: '杭州湖滨店', items: 3, amount: 194.00, status: '已完成', payment: '微信支付', address: '上城区延安路 258 号', note: '', detail: [['藤椒鸡肉饭', 2, 116], ['青柠气泡水', 1, 18], ['配送费', 1, 8], ['餐盒', 3, 6], ['优惠', 1, -4]] }
];

let PRODUCTS = [
  { id: 'p1', name: '招牌牛肉饭', code: 'SP-1001', category: '饭类', price: 58, margin: 67, sold: 386, enabled: true, theme: '', desc: '慢煮牛肋条 · 溏心蛋 · 时蔬' },
  { id: 'p2', name: '和牛溏心蛋饭', code: 'SP-1002', category: '饭类', price: 68, margin: 61, sold: 248, enabled: true, theme: 'warm', desc: '和牛片 · 无菌蛋 · 黑椒汁' },
  { id: 'p3', name: '黑松露菌菇汤', code: 'SP-2001', category: '汤类', price: 48, margin: 72, sold: 196, enabled: true, theme: 'blue', desc: '黑松露 · 口蘑 · 鸡高汤' },
  { id: 'p4', name: '藤椒鸡肉饭', code: 'SP-1003', category: '饭类', price: 58, margin: 64, sold: 173, enabled: true, theme: 'mint', desc: '鲜藤椒 · 去骨鸡腿 · 青菜' },
  { id: 'p5', name: '香煎鸡腿饭', code: 'SP-1004', category: '饭类', price: 62, margin: 63, sold: 159, enabled: true, theme: 'gold', desc: '香煎鸡腿 · 蒜香汁 · 时蔬' },
  { id: 'p6', name: '桂花酒酿', code: 'SP-3001', category: '甜品', price: 21, margin: 78, sold: 118, enabled: false, theme: 'rose', desc: '桂花蜜 · 酒酿 · 小圆子' }
];

const STORE_ROWS = [
  { name: '上海静安店', code: 'SH-JA-01', revenue: 149622, target: 152000, orders: 571, ticket: 262, change: 11.4 },
  { name: '杭州湖滨店', code: 'HZ-HB-01', revenue: 120663, target: 115000, orders: 468, ticket: 258, change: 16.8 },
  { name: '上海徐汇店', code: 'SH-XH-02', revenue: 115836, target: 118000, orders: 439, ticket: 264, change: 8.2 },
  { name: '南京新街口店', code: 'NJ-XK-01', revenue: 96529, target: 100000, orders: 364, ticket: 265, change: -2.6 }
];

const INVENTORY_ALERTS = [
  { name: '澳洲牛肋条', meta: '静安店 · 当前 12.8kg', value: '低于安全库存', level: 'red' },
  { name: '黑松露酱', meta: '全部门店 · 当前 9.4kg', value: '预计 2 天用尽', level: 'amber' },
  { name: '无菌鸡蛋', meta: '徐汇店 · 当前 86 枚', value: '建议今日补货', level: 'amber' }
];

const INVENTORY_ITEMS = [
  { name: '澳洲牛肋条', store: '上海静安店', stock: 12.8, safe: 25, unit: 'kg', coverage: 1.2, status: '紧急补货', level: 'red', supplier: '华东鲜食供应链', lead: '次日达' },
  { name: '黑松露酱', store: '全部门店', stock: 9.4, safe: 18, unit: 'kg', coverage: 2.1, status: '需补货', level: 'amber', supplier: '味觉工坊', lead: '2 天' },
  { name: '无菌鸡蛋', store: '上海徐汇店', stock: 86, safe: 160, unit: '枚', coverage: 2.4, status: '需补货', level: 'amber', supplier: '晨光食品', lead: '次日达' },
  { name: '越光米', store: '杭州湖滨店', stock: 148, safe: 120, unit: 'kg', coverage: 6.8, status: '健康', level: 'green', supplier: '江南粮仓', lead: '3 天' },
  { name: '青柠气泡水', store: '南京新街口店', stock: 64, safe: 48, unit: '瓶', coverage: 5.4, status: '健康', level: 'green', supplier: '饮力商贸', lead: '2 天' }
];

const TASKS = [
  { id: 't1', text: '确认静安店晚市排班', meta: '今日 14:00 前 · 王店长', priority: 'red', done: false },
  { id: 't2', text: '审核 3 笔退款申请', meta: '其中 1 笔已超时 18 分钟', priority: 'red', done: false },
  { id: 't3', text: '完成新品成本卡复核', meta: '黑松露菌菇汤 · 成本率 28.4%', priority: 'green', done: true },
  { id: 't4', text: '查看杭州湖滨店巡检报告', meta: '得分 92 · 2 项待整改', priority: 'green', done: false }
];

const SCHEDULE = [
  { name: '林知夏', shifts: ['早班', '早班', '休', '晚班', '晚班'] },
  { name: '王嘉禾', shifts: ['晚班', '晚班', '早班', '早班', '晚班'] },
  { name: '陈予安', shifts: ['早班', '晚班', '晚班', '休', '早班'] },
  { name: '周小满', shifts: ['休', '早班', '早班', '晚班', '早班'] }
];

const INITIAL_AI_MESSAGES = [
  { role: 'assistant', html: '早上好，林知夏。我已汇总今日 <strong>8 家门店</strong> 的营业、订单、库存和巡检数据。<br><br>目前最值得关注的是：<strong>静安店晚市翻台率连续 3 天下降</strong>，同时牛肋条库存仅可覆盖 1.2 天。建议先处理补货，再调整晚市桌台结构。' }
];

const state = {
  page: 'dashboard',
  store: 'all',
  range: '30d',
  orderStatus: '全部',
  orderQuery: '',
  orderChannel: 'all',
  productCategory: '全部',
  tasks: TASKS.map(t => ({ ...t })),
  aiMessages: INITIAL_AI_MESSAGES.map(m => ({ ...m })),
  aiPending: false
};

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function icon(name, className = 'icon') {
  return `<svg class="${className}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
}

function money(value, decimals = 2) {
  return `¥${Number(value).toLocaleString('zh-CN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

function compactMoney(value) {
  return Number(value).toLocaleString('zh-CN', { maximumFractionDigits: 0 });
}

function delta(value, suffix = '%') {
  const dir = value < 0 ? 'down' : '';
  const arrow = value < 0 ? '↓' : '↑';
  return `<span class="delta ${dir}">${arrow} ${Math.abs(value).toFixed(1)}${suffix}</span>`;
}

function pageHead({ kicker, title, subtitle, actions = '' }) {
  return `<div class="page-head">
    <div>
      <span class="eyebrow">${kicker}</span>
      <h1 class="page-title">${title}</h1>
      <p class="page-subtitle">${subtitle}</p>
    </div>
    <div class="page-actions">${actions}</div>
  </div>`;
}

function kpiCard({ label, value, unit = '', change, note, iconName, accent = false, spark = [] }) {
  return `<article class="kpi-card ${accent ? 'accent' : ''}">
    <div class="kpi-head">
      <span class="kpi-label"><span class="kpi-label-dot"></span>${label}</span>
      <span class="kpi-icon">${icon(iconName, 'icon small')}</span>
    </div>
    <div class="kpi-value">${value}${unit ? `<span class="unit">${unit}</span>` : ''}</div>
    <div class="kpi-meta">
      <span>${delta(change)} <span style="color:inherit;font-weight:500">${note}</span></span>
      ${sparkline(spark)}
    </div>
  </article>`;
}

function sparkline(values) {
  if (!values.length) return '';
  const width = 86, height = 36, pad = 3;
  const min = Math.min(...values), max = Math.max(...values);
  const range = max - min || 1;
  const points = values.map((v, i) => [pad + (i / (values.length - 1)) * (width - pad * 2), height - pad - ((v - min) / range) * (height - pad * 2)]);
  const line = smoothPath(points);
  const area = `${line} L ${width - pad} ${height} L ${pad} ${height} Z`;
  return `<svg class="sparkline" viewBox="0 0 ${width} ${height}" aria-hidden="true"><path class="area" d="${area}"/><path class="line" d="${line}"/></svg>`;
}

function smoothPath(points) {
  if (points.length < 2) return '';
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2[0]} ${p2[1]}`;
  }
  return d;
}

function getRangeData() {
  const sets = {
    '7d': {
      actual: [48.6, 51.2, 49.8, 47.1, 44.5, 43.2, 48.3],
      target: [47.8, 48.5, 48.9, 49.2, 49.5, 49.8, 50.0],
      labels: ['12/03', '12/04', '12/05', '12/06', '12/07', '12/08', '今日']
    },
    '30d': {
      actual: [40.2, 42.8, 45.6, 43.1, 47.2, 46.5, 49.1, 51.0, 48.2, 46.4, 43.7, 48.3],
      target: [41.5, 42.4, 43.2, 44.1, 45.0, 45.8, 46.7, 47.5, 48.3, 49.0, 49.6, 50.2],
      labels: ['11/08', '', '11/13', '', '11/18', '', '11/23', '', '11/28', '', '12/03', '12/08']
    },
    '90d': {
      actual: [36.1, 37.8, 39.2, 41.6, 40.5, 43.2, 44.8, 46.1, 45.3, 47.9, 46.4, 48.3],
      target: [37.0, 38.2, 39.4, 40.6, 41.8, 43.0, 44.2, 45.4, 46.6, 47.8, 49.0, 50.2],
      labels: ['9月中', '', '10月初', '', '10月中', '', '11月初', '', '11月中', '', '11月底', '今日']
    }
  };
  const factor = STORE_FACTORS[state.store];
  const set = sets[state.range] || sets['30d'];
  return { ...set, actual: set.actual.map(v => v * factor), target: set.target.map(v => v * factor) };
}

function lineChart() {
  const data = getRangeData();
  const width = 680, height = 220;
  const left = 44, right = 16, top = 15, bottom = 34;
  const all = [...data.actual, ...data.target];
  const max = Math.ceil(Math.max(...all) / 20) * 20 || 100;
  const min = 0;
  const plotW = width - left - right;
  const plotH = height - top - bottom;
  const point = (value, i) => [left + (i / (data.actual.length - 1)) * plotW, top + (1 - (value - min) / (max - min)) * plotH];
  const actualPoints = data.actual.map(point);
  const targetPoints = data.target.map(point);
  const actualPath = smoothPath(actualPoints);
  const targetPath = smoothPath(targetPoints);
  const areaPath = `${actualPath} L ${actualPoints.at(-1)[0]} ${top + plotH} L ${actualPoints[0][0]} ${top + plotH} Z`;
  const grid = [0, .25, .5, .75, 1].map(t => {
    const y = top + t * plotH;
    const value = max * (1 - t);
    return `<line class="grid-line" x1="${left}" y1="${y}" x2="${width - right}" y2="${y}"/><text class="axis-label" x="3" y="${y + 3}">${value ? `${value.toFixed(0)}万` : '0'}</text>`;
  }).join('');
  const labels = data.labels.map((label, i) => {
    if (!label) return '';
    const x = left + (i / (data.actual.length - 1)) * plotW;
    return `<text class="axis-label" x="${x}" y="${height - 9}" text-anchor="middle">${label}</text>`;
  }).join('');
  const focusIndex = data.actual.length - 2;
  const focus = actualPoints[focusIndex];
  return `<svg class="line-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="营业收入趋势图">
    <defs><linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3a765a" stop-opacity=".20"/><stop offset="100%" stop-color="#3a765a" stop-opacity="0"/></linearGradient></defs>
    ${grid}
    <path class="actual-area" d="${areaPath}"/>
    <path class="target-line" d="${targetPath}"/>
    <path class="actual-line" d="${actualPath}"/>
    <circle class="focus-ring" cx="${focus[0]}" cy="${focus[1]}" r="4.5"/>
    <g transform="translate(${Math.min(focus[0] - 34, width - 100)}, ${Math.max(focus[1] - 47, 8)})"><rect class="focus-tip" width="78" height="27" rx="7"/><text class="focus-text" x="39" y="17" text-anchor="middle">${money(data.actual[focusIndex] * 10000, 0)}</text></g>
    ${labels}
  </svg>`;
}

function renderDashboard() {
  const factor = STORE_FACTORS[state.store];
  const storeLabel = STORE_NAMES[state.store];
  const revenue = 482650 * factor;
  const orders = Math.round(1842 * factor);
  const ticket = 262.03;
  const profit = revenue * .217;
  const taskDone = state.tasks.filter(t => t.done).length;
  const actions = `<button class="button" data-action="export-orders">${icon('export', 'icon small')}导出经营日报</button><button class="button primary" data-action="new-order">${icon('plus', 'icon small')}新增订单</button>`;
  return `${pageHead({
    kicker: '总览 · 2026年12月9日',
    title: '上午好，林知夏',
    subtitle: `${storeLabel}的经营数据已更新。今天有 <strong style="color:var(--ink)">${state.tasks.filter(t => !t.done).length} 项行动</strong> 需要你确认，AI 已识别出 2 个可执行的增长机会。`,
    actions
  })}
  <div class="summary-strip"><span><strong>AI 简报已生成</strong></span><span class="summary-divider"></span><span>已分析 24 个数据源</span><span class="summary-divider"></span><span>数据口径：2026年12月9日 09:42</span><span style="margin-left:auto">门店：${storeLabel}</span></div>
  <div class="dashboard-layout">
    <div class="kpi-grid">
      ${kpiCard({ label: '营业收入', value: money(revenue, 0), change: 12.8, note: '较昨日', iconName: 'chart', accent: true, spark: [42, 48, 45, 58, 61, 72, 77] })}
      ${kpiCard({ label: '订单数', value: orders.toLocaleString('zh-CN'), unit: '单', change: 8.6, note: '较昨日', iconName: 'receipt', spark: [28, 31, 26, 37, 35, 43, 47] })}
      ${kpiCard({ label: '客单价', value: money(ticket), change: 3.9, note: '较昨日', iconName: 'users', spark: [18, 20, 22, 21, 24, 25, 26] })}
      ${kpiCard({ label: '结算收益率', value: '21.7', unit: '%', change: 1.4, note: '较昨日 · 利润 ' + money(profit, 0), iconName: 'spark', spark: [12, 13, 14, 15, 15, 16, 17] })}
    </div>
    <div class="dashboard-main-grid">
      <section class="card chart-card">
        <div class="chart-toolbar">
          <div><h2 class="card-title">营业收入趋势</h2><p class="card-subtitle">实绩与月度目标对比 · 单位：万元</p></div>
          <div class="segmented" data-range-segment><button class="${state.range === '7d' ? 'is-active' : ''}" data-range="7d">近 7 日</button><button class="${state.range === '30d' ? 'is-active' : ''}" data-range="30d">近 30 日</button><button class="${state.range === '90d' ? 'is-active' : ''}" data-range="90d">近 90 日</button></div>
        </div>
        <div class="chart-summary"><strong>${money(revenue, 0)}</strong><span>较目标 <b style="color:var(--green-700)">+6.4%</b></span></div>
        <div class="chart-legend"><span class="legend-item"><span class="legend-swatch"></span>实绩</span><span class="legend-item"><span class="legend-swatch target"></span>目标</span></div>
        ${lineChart()}
      </section>
      <section class="ai-card">
        <div class="ai-top"><span class="ai-badge">${icon('spark', 'icon tiny')} AI 经营洞察</span><span class="ai-live">实时分析</span></div>
        <h3>静安店晚市翻台率连续 3 天下降</h3>
        <p>17:30 后 2 人桌空置率升至 21%，而 4 人桌排队时间增加。建议将 4 张 2 人桌开放拼桌，并同步调整晚市排班。</p>
        <div class="ai-impact"><div><strong>+¥6,800</strong><span>预计每周增量收入</span></div>${icon('arrow', 'icon small')}</div>
        <div class="ai-actions"><button class="button ghost-light" data-action="ai-insight">查看归因</button><button class="button lime" data-page="assistant">生成行动清单</button></div>
      </section>
    </div>
    <div class="secondary-grid">
      <section class="card table-card">
        <div class="card-head"><div><h2 class="card-title">门店经营排行</h2><p class="card-subtitle">按今日营业收入排序</p></div><button class="ghost-button" data-page="finance">查看核算 ${icon('chevron', 'icon tiny')}</button></div>
        <table class="data-table"><thead><tr><th>门店</th><th class="num">营业收入</th><th>目标达成</th><th class="num">订单数</th><th class="num">客单价</th><th class="num">同比</th><th></th></tr></thead><tbody>
          ${STORE_ROWS.map((row, index) => `<tr><td><div class="store-cell"><span class="rank-badge ${index === 0 ? 'top' : ''}">${index + 1}</span><span class="store-mark">${row.name.slice(0,1)}</span><div><strong>${row.name}</strong><span>${row.code}</span></div></div></td><td class="num strong">${money(row.revenue, 0)}</td><td><div class="progress" style="min-width:76px"><span style="width:${Math.min(row.revenue / row.target * 100, 100)}%"></span></div><span style="color:var(--muted-2);font-size:8.5px">${(row.revenue / row.target * 100).toFixed(1)}%</span></td><td class="num">${row.orders}</td><td class="num">${money(row.ticket, 0)}</td><td class="num">${delta(row.change)}</td><td><button class="table-action" data-action="store-detail" data-store-name="${row.name}">${icon('more', 'icon small')}</button></td></tr>`).join('')}
        </tbody></table>
      </section>
      <section class="card pad">
        <div class="card-head"><div><h2 class="card-title">库存预警</h2><p class="card-subtitle">优先处理影响出品的原料</p></div><button class="ghost-button" data-page="inventory">全部 ${icon('chevron', 'icon tiny')}</button></div>
        <div class="alert-list">${INVENTORY_ALERTS.map(item => `<div class="alert-item"><span class="alert-icon ${item.level === 'red' ? 'red' : ''}">${icon('alert', 'icon small')}</span><div class="alert-copy"><strong>${item.name}</strong><span>${item.meta}</span></div><div class="alert-value">${item.value.split(' ')[0]}<small>${item.value.split(' ').slice(1).join(' ') || '需关注'}</small></div></div>`).join('')}</div>
      </section>
      <section class="card pad">
        <div class="card-head"><div><h2 class="card-title">今日行动</h2><p class="card-subtitle">${taskDone} / ${state.tasks.length} 已完成</p></div><button class="ghost-button" data-action="task-list">全部 ${icon('chevron', 'icon tiny')}</button></div>
        <div class="task-list">${state.tasks.map(task => `<div class="task-item ${task.done ? 'is-done' : ''}" data-task-id="${task.id}"><span class="task-check">${icon('check', 'icon tiny')}</span><div class="task-copy"><strong>${task.text}</strong><span>${task.meta}</span></div><span class="priority-dot ${task.priority}"></span></div>`).join('')}</div>
      </section>
    </div>
  </div>`;
}

function orderTone(status) {
  return { '待接单': 'amber', '待配送': 'blue', '配送中': 'purple', '待自提': 'amber', '已完成': 'green', '退款中': 'red', '已取消': 'gray' }[status] || 'gray';
}

function getFilteredOrders() {
  const q = state.orderQuery.trim().toLowerCase();
  return ORDERS.filter(order => {
    const statusMatch = state.orderStatus === '全部' || order.status === state.orderStatus;
    const channelMatch = state.orderChannel === 'all' || order.channel === { all: 'all', miniapp: '小程序', dine: '堂食', delivery: '外卖', pickup: '自提' }[state.orderChannel];
    const queryMatch = !q || [order.id, order.customer, order.phone, order.store, order.channel, order.status, order.payment, order.note].some(value => value.toLowerCase().includes(q));
    return statusMatch && channelMatch && queryMatch;
  });
}

function orderRows() {
  const rows = getFilteredOrders();
  if (!rows.length) return `<tr><td colspan="8"><div class="empty-state">${icon('search', 'icon')}没有找到符合条件的订单</div></td></tr>`;
  return rows.map(order => `<tr data-order-id="${order.id}" style="cursor:pointer">
    <td><span class="order-id">${order.id}</span><span class="order-time">${order.time} · ${order.payment}</span></td>
    <td><div class="store-cell"><span class="store-mark">${order.store.slice(0,1)}</span><div><strong>${order.store}</strong><span>${order.channel}</span></div></div></td>
    <td><span class="strong">${order.customer}</span><span class="order-time">${order.phone}</span></td>
    <td>${order.items} 件</td>
    <td class="num strong">${money(order.amount)}</td>
    <td><span class="tag ${orderTone(order.status)}"><span class="status-dot"></span>${order.status}</span></td>
    <td>${order.channel}</td>
    <td><button class="table-action" aria-label="查看订单">${icon('chevron', 'icon small')}</button></td>
  </tr>`).join('');
}

function renderOrders() {
  const total = getFilteredOrders().reduce((sum, order) => sum + (order.status === '已取消' ? 0 : order.amount), 0);
  return `${pageHead({ kicker: '交易管理 · 订单与收银', title: '订单与收银', subtitle: '统一管理堂食、外卖、自提和小程序订单，异常订单与退款进度会自动进入行动清单。', actions: `<button class="button" data-action="export-orders">${icon('export', 'icon small')}导出订单</button><button class="button primary" data-action="new-order">${icon('plus', 'icon small')}新建订单</button>` })}
  <div class="mini-kpi-grid">
    <div class="mini-kpi"><span class="label">今日订单</span><strong>1,842</strong><span>较昨日 +8.6%</span></div>
    <div class="mini-kpi"><span class="label">待处理</span><strong>12</strong><span>其中 3 笔临近超时</span></div>
    <div class="mini-kpi"><span class="label">当前列表交易额</span><strong>${money(total, 0)}</strong><span>当前筛选结果</span></div>
    <div class="mini-kpi"><span class="label">退款金额</span><strong>¥1,286</strong><span>退款率 0.4%</span></div>
  </div>
  <div class="toolbar">
    <div class="toolbar-left"><div class="segmented" data-order-status><button class="${state.orderStatus === '全部' ? 'is-active' : ''}" data-order-filter="全部">全部</button><button class="${state.orderStatus === '待接单' ? 'is-active' : ''}" data-order-filter="待接单">待接单</button><button class="${state.orderStatus === '配送中' ? 'is-active' : ''}" data-order-filter="配送中">配送中</button><button class="${state.orderStatus === '已完成' ? 'is-active' : ''}" data-order-filter="已完成">已完成</button><button class="${state.orderStatus === '退款中' ? 'is-active' : ''}" data-order-filter="退款中">退款中</button></div></div>
    <div class="toolbar-right"><label class="filter-input">${icon('search', 'icon small')}<input id="orderSearch" placeholder="搜索订单号、顾客或门店" value="${escapeHTML(state.orderQuery)}"></label><select class="filter-select" id="orderChannel"><option value="all">全部渠道</option><option value="miniapp" ${state.orderChannel === 'miniapp' ? 'selected' : ''}>小程序</option><option value="dine" ${state.orderChannel === 'dine' ? 'selected' : ''}>堂食</option><option value="delivery" ${state.orderChannel === 'delivery' ? 'selected' : ''}>外卖</option><option value="pickup" ${state.orderChannel === 'pickup' ? 'selected' : ''}>自提</option></select><button class="button small" data-action="order-filter">${icon('filter', 'icon small')}筛选</button></div>
  </div>
  <div class="table-panel"><table class="data-table"><thead><tr><th>订单</th><th>门店 / 渠道</th><th>顾客</th><th>商品</th><th class="num">实付金额</th><th>状态</th><th>来源</th><th></th></tr></thead><tbody id="orderRows">${orderRows()}</tbody></table></div>`;
}

function updateOrderTable() {
  const tbody = $('#orderRows');
  if (tbody) tbody.innerHTML = orderRows();
  const totalNode = $$('.mini-kpi strong')[2];
  if (totalNode) totalNode.textContent = money(getFilteredOrders().reduce((sum, order) => sum + (order.status === '已取消' ? 0 : order.amount), 0), 0);
}

function renderProducts() {
  const categories = ['全部', '饭类', '汤类', '小吃', '甜品', '饮品'];
  const filtered = state.productCategory === '全部' ? PRODUCTS : PRODUCTS.filter(item => item.category === state.productCategory);
  return `${pageHead({ kicker: '菜单管理 · 商品中心', title: '商品中心', subtitle: '把菜单、售价、成本和上下架状态放在同一张表里，毛利与售罄风险随销量自动更新。', actions: `<button class="button" data-action="import-products">${icon('export', 'icon small')}批量导入</button><button class="button primary" data-action="new-product">${icon('plus', 'icon small')}新增商品</button>` })}
  <div class="mini-kpi-grid">
    <div class="mini-kpi"><span class="label">在售商品</span><strong>${PRODUCTS.filter(item => item.enabled).length}</strong><span>共 ${PRODUCTS.length} 个 SKU</span></div>
    <div class="mini-kpi"><span class="label">平均毛利率</span><strong>67.5%</strong><span>目标 ≥ 65%</span></div>
    <div class="mini-kpi"><span class="label">今日销量</span><strong>1,280</strong><span>饭类贡献 72%</span></div>
    <div class="mini-kpi"><span class="label">成本异常</span><strong>1</strong><span>和牛成本周环比 +6.2%</span></div>
  </div>
  <div class="product-toolbar"><div class="category-tabs">${categories.map(category => `<button class="category-tab ${state.productCategory === category ? 'is-active' : ''}" data-product-category="${category}">${category}</button>`).join('')}</div><div class="toolbar-right"><button class="button small" data-action="sort-products">${icon('filter', 'icon small')}按毛利排序</button></div></div>
  <div class="product-grid">${filtered.map(product => `<article class="product-card" data-product-card="${product.id}">
    <div class="product-visual ${product.theme}"><div class="plate" aria-hidden="true"></div><span class="tag ${product.enabled ? 'green' : 'gray'}" style="position:absolute;top:12px;right:12px">${product.enabled ? '在售' : '已下架'}</span></div>
    <div class="product-body"><div class="product-topline"><div><h3 class="product-name">${product.name}</h3><div class="product-code">${product.code} · ${product.category}</div></div><button class="switch ${product.enabled ? 'on' : ''}" data-product-toggle="${product.id}" aria-label="切换商品上下架"></button></div><p style="margin:8px 0 0;color:var(--muted);font-size:9.5px">${product.desc}</p><div class="product-meta"><span class="product-price">¥${product.price}<small>/ 份</small></span><span class="product-margin">毛利率 ${product.margin}%</span></div><div class="product-footer"><span>今日售出 ${product.sold} 份</span><button class="ghost-button" data-action="product-detail" data-product-id="${product.id}">编辑 ${icon('chevron', 'icon tiny')}</button></div></div>
  </article>`).join('')}</div>`;
}

function stockColor(level) {
  return level === 'red' ? 'var(--red)' : level === 'amber' ? 'var(--orange)' : 'var(--green-600)';
}

function renderInventory() {
  return `${pageHead({ kicker: '供应链 · 库存与采购', title: '库存与采购', subtitle: '按安全库存、日均耗用和供应商交期生成补货建议，避免缺货与积压同时发生。', actions: `<button class="button" data-action="inventory-count">${icon('check', 'icon small')}开始盘点</button><button class="button primary" data-action="purchase-order">${icon('plus', 'icon small')}生成采购单</button>` })}
  <div class="inventory-hero">
    <section class="inventory-health"><span class="eyebrow">SUPPLY HEALTH</span><h3>库存健康度 86 分</h3><p>全部门店 128 个原料 SKU 中，3 个低于安全库存，1 个将在 48 小时内断货。建议今日 15:00 前完成 2 笔补货。</p><div class="health-stats"><div><strong>128</strong><span>原料 SKU</span></div><div><strong>3</strong><span>缺货风险</span></div><div><strong>¥42.6万</strong><span>库存金额</span></div></div></section>
    <div class="stock-card-grid">
      <div class="stock-card"><div class="stock-head"><strong>牛肋条</strong><span class="tag red">紧急</span></div><div class="stock-value">12.8<span class="stock-unit"> kg</span></div><div class="stock-note">安全库存 25 kg · 预计 1.2 天</div><div class="stock-bar"><span style="width:34%;background:var(--red)"></span></div></div>
      <div class="stock-card"><div class="stock-head"><strong>黑松露酱</strong><span class="tag amber">偏低</span></div><div class="stock-value">9.4<span class="stock-unit"> kg</span></div><div class="stock-note">安全库存 18 kg · 预计 2.1 天</div><div class="stock-bar"><span style="width:52%;background:var(--orange)"></span></div></div>
      <div class="stock-card"><div class="stock-head"><strong>越光米</strong><span class="tag green">健康</span></div><div class="stock-value">148<span class="stock-unit"> kg</span></div><div class="stock-note">安全库存 120 kg · 预计 6.8 天</div><div class="stock-bar"><span style="width:82%;background:var(--green-600)"></span></div></div>
    </div>
  </div>
  <div class="section-grid">
    <section class="table-panel"><div style="padding:18px 18px 0"><h2 class="card-title">补货优先级</h2><p class="card-subtitle">根据库存覆盖天数自动排序</p></div><table class="data-table"><thead><tr><th>原料</th><th>门店</th><th class="num">当前库存</th><th>覆盖天数</th><th>建议</th></tr></thead><tbody>${INVENTORY_ITEMS.map(item => `<tr><td><span class="strong">${item.name}</span><span class="order-time">${item.supplier} · ${item.lead}</span></td><td>${item.store}</td><td class="num strong">${item.stock} ${item.unit}</td><td>${item.coverage.toFixed(1)} 天<div class="progress" style="width:74px;margin-top:5px"><span style="width:${Math.min(item.coverage / 7 * 100, 100)}%;background:${stockColor(item.level)}"></span></div></td><td><span class="tag ${item.level === 'red' ? 'red' : item.level === 'amber' ? 'amber' : 'green'}">${item.status}</span></td></tr>`).join('')}</tbody></table></section>
    <section class="card pad"><div class="card-head"><div><h2 class="card-title">需要关注</h2><p class="card-subtitle">按影响出品程度排序</p></div><button class="ghost-button" data-action="inventory-alerts">全部 ${icon('chevron', 'icon tiny')}</button></div>${INVENTORY_ITEMS.filter(item => item.level !== 'green').map(item => `<div class="attention-row"><div class="attention-main"><span class="alert-icon ${item.level === 'red' ? 'red' : ''}">${icon('alert', 'icon small')}</span><div><strong>${item.name}</strong><span>${item.store} · ${item.status}</span></div></div><div class="attention-number">${item.coverage.toFixed(1)} 天</div></div>`).join('')}<div class="detail-block" style="margin-top:16px;margin-bottom:0"><div class="detail-row"><span>本周采购预算</span><strong>¥86,000</strong></div><div class="detail-row"><span>已下采购单</span><strong>¥54,200</strong></div><div class="detail-row"><span>预计节省</span><strong style="color:var(--green-700)">¥3,480</strong></div></div></section>
  </div>`;
}

function renderMembers() {
  return `${pageHead({ kicker: '增长运营 · 会员与营销', title: '会员与营销', subtitle: '把会员分层、储值与优惠活动串成一条增长链路，重点关注复购率和高价值会员流失。', actions: `<button class="button" data-action="member-import">${icon('export', 'icon small')}导入会员</button><button class="button primary" data-action="new-campaign">${icon('plus', 'icon small')}新建活动</button>` })}
  <div class="member-hero">
    <section class="member-banner"><span class="ai-badge">${icon('users', 'icon tiny')} MEMBER GROWTH</span><h2>高价值会员贡献了 48% 的营收</h2><p>近 30 天新增会员 2,846 人，储值余额稳定增长。建议对 30 天未复购的 326 位会员发起定向唤醒。</p><div class="member-stat-row"><div><strong>18,642</strong><span>会员总数</span></div><div><strong>36.8%</strong><span>30日复购率</span></div><div><strong>¥1.8万</strong><span>今日储值</span></div></div></section>
    <section class="card pad"><div class="card-head"><div><h2 class="card-title">会员分层</h2><p class="card-subtitle">按近 90 天消费金额</p></div><span class="tag green">健康</span></div><div class="segment-bars"><div class="segment-row"><div class="segment-head"><span>黑金会员</span><strong>8%</strong></div><div class="segment-track"><span style="width:8%;background:var(--green-900)"></span></div></div><div class="segment-row"><div class="segment-head"><span>金卡会员</span><strong>22%</strong></div><div class="segment-track"><span style="width:22%;background:var(--green-600)"></span></div></div><div class="segment-row"><div class="segment-head"><span>银卡会员</span><strong>34%</strong></div><div class="segment-track"><span style="width:34%;background:var(--orange)"></span></div></div><div class="segment-row"><div class="segment-head"><span>普通会员</span><strong>36%</strong></div><div class="segment-track"><span style="width:36%;background:#c6d0c7"></span></div></div></div><div class="detail-row" style="margin-top:18px"><span>会员客单价</span><strong>¥308.20</strong></div><div class="detail-row"><span>非会员客单价</span><strong>¥214.60</strong></div></section>
  </div>
  <div class="mini-kpi-grid"><div class="mini-kpi"><span class="label">今日新增会员</span><strong>146</strong><span>较昨日 +18.4%</span></div><div class="mini-kpi"><span class="label">储值余额</span><strong>¥128.6万</strong><span>可用余额池</span></div><div class="mini-kpi"><span class="label">优惠券核销率</span><strong>62.4%</strong><span>本月已核销 3,218 张</span></div><div class="mini-kpi"><span class="label">高价值会员流失</span><strong>18</strong><span>较上月 -12%</span></div></div>
  <section class="card pad"><div class="card-head"><div><h2 class="card-title">正在进行的活动</h2><p class="card-subtitle">活动数据每 15 分钟更新一次</p></div><button class="ghost-button" data-action="campaign-list">查看全部 ${icon('chevron', 'icon tiny')}</button></div><div class="campaign-grid"><article class="campaign-card"><span class="campaign-tag">储值活动</span><h3>冬日暖食季</h3><p>充 500 送 60 · 已参与 1,286 人</p></article><article class="campaign-card"><span class="campaign-tag" style="color:var(--green-700)">会员日</span><h3>周三会员日</h3><p>指定套餐 8 折 · 核销率 68.2%</p></article><article class="campaign-card"><span class="campaign-tag" style="color:var(--blue)">唤醒计划</span><h3>30 天未复购唤醒</h3><p>定向发券 326 人 · 预计召回 82 人</p></article></div></section>`;
}

function renderOperations() {
  const days = ['周一', '周二', '周三', '周四', '周五'];
  return `${pageHead({ kicker: '人效与巡检 · 门店运营', title: '门店运营', subtitle: '排班、考勤、培训与巡检合并在同一工作台，异常会直接进入店长今日行动。', actions: `<button class="button" data-action="inspection-new">${icon('check', 'icon small')}发起巡检</button><button class="button primary" data-action="schedule-edit">${icon('calendar', 'icon small')}调整排班</button>` })}
  <div class="mini-kpi-grid"><div class="mini-kpi"><span class="label">今日出勤</span><strong>42 / 44</strong><span>2 人请假 · 出勤率 95.5%</span></div><div class="mini-kpi"><span class="label">本周总工时</span><strong>368h</strong><span>计划 384h</span></div><div class="mini-kpi"><span class="label">巡检平均分</span><strong>91.4</strong><span>较上周 +2.1</span></div><div class="mini-kpi"><span class="label">待整改项</span><strong>6</strong><span>2 项今日到期</span></div></div>
  <div class="ops-layout"><section class="card pad schedule-card"><div class="card-head"><div><h2 class="card-title">本周排班</h2><p class="card-subtitle">上海静安店 · 前厅与后厨合并视图</p></div><span class="tag green">已发布</span></div><div class="schedule">${['', ...days].map((d, i) => `<div class="schedule-cell ${i === 0 ? 'name' : 'head'}">${d}</div>`).join('')}${SCHEDULE.map(person => `<div class="schedule-cell name">${person.name}</div>${person.shifts.map(shift => `<div class="shift-chip ${shift === '休' ? 'off' : shift === '晚班' ? 'late' : ''}">${shift}</div>`).join('')}`).join('')}</div><div class="detail-block" style="margin-top:18px;margin-bottom:0"><div class="detail-row"><span>排班覆盖率</span><strong>96.4%</strong></div><div class="detail-row"><span>工时预警</span><strong style="color:var(--orange)">周五晚市缺 1 人</strong></div></div></section><div class="ai-side-stack"><section class="card pad"><div class="card-head"><div><h2 class="card-title">巡检结果</h2><p class="card-subtitle">最近一轮：12月9日 08:30</p></div><span class="tag green">92 分</span></div><div class="check-grid"><div class="ops-check"><div class="ops-check-head"><h4>开店检查</h4><span class="tag green">通过</span></div><div class="ops-score">98<span> / 100</span></div><p>全部 18 项完成</p></div><div class="ops-check"><div class="ops-check-head"><h4>后厨卫生</h4><span class="tag amber">2 项待改</span></div><div class="ops-score">86<span> / 100</span></div><p>冷藏柜温度记录缺失</p></div><div class="ops-check"><div class="ops-check-head"><h4>设备维保</h4><span class="tag green">正常</span></div><div class="ops-score">94<span> / 100</span></div><p>下次保养 12月15日</p></div><div class="ops-check"><div class="ops-check-head"><h4>服务标准</h4><span class="tag green">通过</span></div><div class="ops-score">90<span> / 100</span></div><p>抽查 4 位员工</p></div></div></section></div></div>`;
}

function renderFinance() {
  const revenue = 482650;
  const cost = 156480;
  const expense = 221224;
  const settlement = revenue - cost - expense;
  const labor = 89420;
  const operating = settlement - labor;
  const rows = [
    ['收入', 'A', '饭类收入', 318420, 66.0],
    ['收入', 'B', '汤类收入', 89260, 18.5],
    ['收入', 'C', '其他收入', 74970, 15.5],
    ['成本', 'E', '成本总额', 156480, 32.4],
    ['费用', 'K', '费用总额', 221224, 45.8],
    ['费用', 'R', '其中：人工费', 89420, 18.5],
    ['利润', 'U', '结算收益', settlement, 21.7],
    ['利润', 'V', '经营利益', operating, 3.2]
  ];
  return `${pageHead({ kicker: '阿米巴损益 · 2026年12月', title: '财务核算', subtitle: '按门店与月份自动汇总收入、成本、费用和工时，所有利润口径与经营行动直接关联。', actions: `<a class="button" href="./downloads/禾味餐饮-运营数据模板.xlsx" download>${icon('export', 'icon small')}导出核算表</a><button class="button primary" data-action="finance-refresh">${icon('refresh', 'icon small')}重新核算</button>` })}
  <div class="summary-strip"><span><strong>2026年12月</strong> 核算期间</span><span class="summary-divider"></span><span>数据来源：订单、库存、工时、费用凭证</span><span class="summary-divider"></span><span>最近核算：今日 09:36</span><span style="margin-left:auto"><span class="tag green">已复核</span></span></div>
  <div class="finance-hero"><div class="finance-kpi dark"><span class="label">结算收益</span><strong>${money(settlement, 0)}</strong><div class="sub"><span class="delta" style="color:var(--lime)">↑ 12.4%</span><span>较上月 · 收益率 21.7%</span></div></div><div class="finance-kpi"><span class="label">经营利益</span><strong>${money(operating, 0)}</strong><div class="sub"><span class="delta">↑ 8.1%</span><span>剔除人工费后</span></div></div><div class="finance-kpi"><span class="label">单位时间附加值</span><strong>¥188.08</strong><div class="sub"><span class="delta">↑ ¥10.18</span><span>目标 ¥219.64</span></div></div></div>
  <div class="pnl-grid"><section class="card table-card"><div class="card-head"><div><h2 class="card-title">月度损益表</h2><p class="card-subtitle">金额单位：人民币元 · 实绩口径</p></div><span class="tag blue">计划 vs 实绩</span></div><table class="data-table pnl-table"><thead><tr><th>科目</th><th class="num">本月实绩</th><th class="num">占比</th><th class="num">较上月</th></tr></thead><tbody>${rows.map(row => `<tr class="${row[0] === '利润' ? 'pnl-total' : ''}"><td><span class="strong">${row[2]}</span><span class="order-time">${row[1]} · ${row[0]}</span></td><td class="num ${row[0] === '利润' ? 'positive' : ''}">${money(row[3], 0)}</td><td class="num">${row[4].toFixed(1)}%</td><td class="num">${row[0] === '利润' ? '<span class="delta">↑ 12.4%</span>' : '<span class="tag gray">已归集</span>'}</td></tr>`).join('')}</tbody></table></section><div class="ai-side-stack"><section class="card pad"><div class="card-head"><div><h2 class="card-title">成本费用结构</h2><p class="card-subtitle">占营业收入比例</p></div></div><div class="cost-bars"><div class="cost-row"><div class="cost-label"><span>食材成本</span><strong>32.4%</strong></div><div class="cost-track"><span style="width:32.4%;background:var(--green-900)"></span></div></div><div class="cost-row"><div class="cost-label"><span>人工费用</span><strong>18.5%</strong></div><div class="cost-track"><span style="width:18.5%;background:var(--lime-strong)"></span></div></div><div class="cost-row"><div class="cost-label"><span>房租及折旧</span><strong>12.1%</strong></div><div class="cost-track"><span style="width:12.1%;background:var(--orange)"></span></div></div><div class="cost-row"><div class="cost-label"><span>能源费用</span><strong>4.8%</strong></div><div class="cost-track"><span style="width:4.8%;background:var(--blue)"></span></div></div><div class="cost-row"><div class="cost-label"><span>其他费用</span><strong>10.4%</strong></div><div class="cost-track"><span style="width:10.4%;background:#c6d0c7"></span></div></div></div></section><section class="card pad"><div class="card-head"><div><h2 class="card-title">关键指标</h2><p class="card-subtitle">与经营目标对比</p></div></div><div class="metric-list"><div class="metric-row"><span>结算收益率</span><strong>21.7%</strong></div><div class="metric-row"><span>盈亏平衡销售额</span><strong>¥38.2万</strong></div><div class="metric-row"><span>安全边际</span><strong style="color:var(--green-700)">20.8%</strong></div><div class="metric-row"><span>单位时间人工成本</span><strong>¥142.80</strong></div><div class="metric-row"><span>人均附加值</span><strong>¥12,680</strong></div></div></section></div></div>`;
}

function chatMessagesHTML() {
  return state.aiMessages.map(message => `<div class="message ${message.role === 'user' ? 'user' : ''}"><span class="message-avatar">${message.role === 'user' ? '林' : 'AI'}</span><div class="message-bubble">${message.html}</div></div>`).join('') + (state.aiPending ? `<div class="message"><span class="message-avatar">AI</span><div class="message-bubble">正在汇总数据并生成建议…</div></div>` : '');
}

function renderAssistant() {
  return `${pageHead({ kicker: '智能决策 · AI 经营助手', title: 'AI 经营助手', subtitle: '基于订单、库存、财务和巡检数据，给出可追溯、可执行的餐厅经营建议。', actions: `<button class="button" data-action="ai-report">${icon('export', 'icon small')}生成本周简报</button><button class="button primary" data-action="ai-clear">${icon('refresh', 'icon small')}开始新对话</button>` })}
  <div class="assistant-layout"><section class="card chat-card"><div class="chat-head"><span class="ai-orb">${icon('spark', 'icon small')}</span><div><h3>经营分析工作台</h3><p>已连接订单、库存、财务、排班与巡检数据</p></div><span class="tag green" style="margin-left:auto"><span class="status-dot"></span>在线</span></div><div class="chat-messages" id="chatMessages">${chatMessagesHTML()}</div><div class="chat-suggestions"><button class="suggestion-chip" data-ai-suggestion="为什么静安店晚市翻台率下降？">为什么静安店晚市翻台率下降？</button><button class="suggestion-chip" data-ai-suggestion="哪些原料需要今天补货？">哪些原料需要今天补货？</button><button class="suggestion-chip" data-ai-suggestion="本月利润主要被什么拖累？">本月利润主要被什么拖累？</button></div><div class="chat-input-wrap"><textarea class="chat-input" id="chatInput" placeholder="问一个关于经营、库存、利润或门店的问题…" rows="1"></textarea><button class="send-button" id="sendAiBtn" aria-label="发送">${icon('send', 'icon small')}</button></div></section><aside class="ai-side-stack"><section class="card pad"><div class="card-head"><div><h2 class="card-title">今日洞察</h2><p class="card-subtitle">按影响程度排序</p></div></div><div class="insight-list"><div class="insight-item"><div class="insight-head"><span class="tag red">高优先级</span>收入</div><strong>静安店晚市存在桌台错配</strong><p>2 人桌空置率 21%，4 人桌排队 12 分钟。建议调整桌台并引导拼桌。</p></div><div class="insight-item"><div class="insight-head"><span class="tag amber">中优先级</span>成本</div><strong>和牛采购单价周环比上涨 6.2%</strong><p>若维持当前售价，招牌饭毛利将下降 1.8 个百分点。</p></div><div class="insight-item"><div class="insight-head"><span class="tag green">机会</span>会员</div><strong>326 位会员进入唤醒窗口</strong><p>针对 30 天未复购会员发 20 元券，预计召回 82 人。</p></div></div></section><section class="card pad"><div class="card-head"><div><h2 class="card-title">可执行动作</h2><p class="card-subtitle">点击可直接进入对应模块</p></div></div><div class="task-list"><div class="task-item" data-page="inventory"><span class="task-check" style="color:var(--green-700);background:var(--green-050);border-color:transparent">${icon('arrow', 'icon tiny')}</span><div class="task-copy"><strong>生成牛肋条采购单</strong><span>静安店 · 今日 15:00 前</span></div></div><div class="task-item" data-page="operations"><span class="task-check" style="color:var(--green-700);background:var(--green-050);border-color:transparent">${icon('arrow', 'icon tiny')}</span><div class="task-copy"><strong>调整晚市排班</strong><span>静安店 · 周五晚市</span></div></div><div class="task-item" data-page="members"><span class="task-check" style="color:var(--green-700);background:var(--green-050);border-color:transparent">${icon('arrow', 'icon tiny')}</span><div class="task-copy"><strong>创建会员唤醒活动</strong><span>326 位目标会员</span></div></div></div></section></aside></div>`;
}

const renderers = { dashboard: renderDashboard, orders: renderOrders, products: renderProducts, inventory: renderInventory, members: renderMembers, operations: renderOperations, finance: renderFinance, assistant: renderAssistant };

function render() {
  const page = renderers[state.page] ? state.page : 'dashboard';
  $('#app').innerHTML = renderers[page]();
  $('#topbarPage').textContent = PAGE_META[page].title;
  $$('.nav-item').forEach(item => item.classList.toggle('is-active', item.dataset.page === page));
  if (page === 'assistant') requestAnimationFrame(scrollChatToBottom);
  $('#app').focus({ preventScroll: true });
}

function navigate(page) {
  if (!PAGE_META[page]) return;
  state.page = page;
  closeMobileNav();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `${icon('check', 'icon small')}<span>${escapeHTML(message)}</span>`;
  $('#toastRegion').appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateY(8px)'; }, 2600);
  setTimeout(() => toast.remove(), 3000);
}

function openDrawer(kicker, title, body) {
  $('#drawerKicker').textContent = kicker;
  $('#drawerTitle').textContent = title;
  $('#drawerBody').innerHTML = body;
  $('#drawerLayer').classList.add('is-open');
  $('#drawerLayer').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeDrawer() {
  $('#drawerLayer').classList.remove('is-open');
  $('#drawerLayer').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function openCommand() {
  $('#commandLayer').classList.add('is-open');
  $('#commandLayer').setAttribute('aria-hidden', 'false');
  $('#commandInput').value = '';
  renderCommands('');
  setTimeout(() => $('#commandInput').focus(), 50);
}

function closeCommand() {
  $('#commandLayer').classList.remove('is-open');
  $('#commandLayer').setAttribute('aria-hidden', 'true');
}

const commands = [
  ...Object.entries(PAGE_META).map(([page, meta]) => ({ id: page, label: meta.title, sub: `进入${meta.kicker}`, iconName: page === 'dashboard' ? 'grid' : page === 'orders' ? 'receipt' : page === 'products' ? 'dish' : page === 'inventory' ? 'box' : page === 'members' ? 'users' : page === 'operations' ? 'check' : page === 'finance' ? 'chart' : 'spark', type: 'page' })),
  { id: 'new-order', label: '新建订单', sub: '打开订单录入面板', iconName: 'plus', type: 'action' },
  { id: 'purchase-order', label: '生成采购单', sub: '根据库存预警生成补货建议', iconName: 'box', type: 'action' },
  { id: 'export-orders', label: '导出订单', sub: '下载当前订单筛选结果 CSV', iconName: 'export', type: 'action' }
];

function renderCommands(query) {
  const q = query.trim().toLowerCase();
  const filtered = commands.filter(item => `${item.label} ${item.sub}`.toLowerCase().includes(q));
  $('#commandResults').innerHTML = filtered.length ? filtered.map((item, index) => `<button class="command-result ${index === 0 ? 'is-selected' : ''}" data-command-type="${item.type}" data-command-id="${item.id}"><span class="command-result-icon">${icon(item.iconName, 'icon small')}</span><span class="command-result-copy"><strong>${item.label}</strong><span>${item.sub}</span></span>${icon('arrow', 'icon tiny')}</button>`).join('') : `<div class="command-empty">没有匹配的结果，试试「订单」或「库存」</div>`;
}

function executeCommand(type, id) {
  closeCommand();
  if (type === 'page') return navigate(id);
  if (id === 'new-order') return newOrderDrawer();
  if (id === 'purchase-order') return purchaseDrawer();
  if (id === 'export-orders') return exportOrders();
}

function openOrderDrawer(orderId) {
  const order = ORDERS.find(item => item.id === orderId);
  if (!order) return;
  const items = order.detail.map(([name, qty, amount]) => `<div class="detail-item"><span>${name} × ${qty}</span><strong>${money(amount)}</strong></div>`).join('');
  openDrawer('订单详情', order.id, `
    <div class="status-bar"><div class="status-step done"><span></span><strong>已下单</strong></div><div class="status-step done"><span></span><strong>已支付</strong></div><div class="status-step ${['已完成', '配送中', '待配送', '待自提'].includes(order.status) ? 'done' : 'current'}"><span></span><strong>${order.status}</strong></div><div class="status-step"><span></span><strong>已完成</strong></div><div class="status-step"><span></span><strong>售后</strong></div></div>
    <div class="detail-block"><h3>订单信息</h3><div class="detail-row"><span>门店</span><strong>${order.store}</strong></div><div class="detail-row"><span>渠道</span><strong>${order.channel}</strong></div><div class="detail-row"><span>顾客</span><strong>${order.customer} · ${order.phone}</strong></div><div class="detail-row"><span>配送 / 桌台</span><strong>${order.address}</strong></div><div class="detail-row"><span>支付方式</span><strong>${order.payment}</strong></div>${order.note ? `<div class="detail-row"><span>备注</span><strong>${order.note}</strong></div>` : ''}</div>
    <div class="detail-block"><h3>商品明细</h3><div class="detail-items">${items}</div><div class="detail-row" style="border-top:1px solid var(--line);margin-top:8px;padding-top:14px"><span>实付金额</span><strong style="font-size:16px">${money(order.amount)}</strong></div></div>
    <div class="detail-block"><h3>操作记录</h3><div class="detail-row"><span>${order.time}</span><strong>顾客完成下单</strong></div><div class="detail-row"><span>${order.time}</span><strong>支付成功 · ${order.payment}</strong></div><div class="detail-row"><span>系统</span><strong>已同步至经营日报</strong></div></div>
    <div style="display:flex;gap:8px"><button class="button primary" style="flex:1" data-action="print-receipt">打印小票</button><button class="button" style="flex:1" data-action="contact-customer">联系顾客</button></div>
  `);
}

function newOrderDrawer() {
  openDrawer('快速录入', '新建订单', `<div class="detail-block"><h3>订单类型</h3><div class="segmented" style="width:100%"><button class="is-active" style="flex:1">堂食</button><button style="flex:1">外卖</button><button style="flex:1">自提</button></div></div><div class="detail-block"><h3>顾客与门店</h3><div class="detail-row"><span>门店</span><strong>上海静安店</strong></div><div class="detail-row"><span>桌台</span><strong>A12</strong></div><div class="detail-row"><span>顾客</span><strong>到店顾客</strong></div></div><div class="detail-block"><h3>添加商品</h3><div class="detail-item"><span>招牌牛肉饭 × 1</span><strong>¥58.00</strong></div><div class="detail-item"><span>黑松露菌菇汤 × 1</span><strong>¥48.00</strong></div><button class="button soft" style="width:100%;margin-top:10px" data-action="add-order-item">${icon('plus', 'icon small')}继续添加商品</button></div><div class="detail-block"><div class="detail-row"><span>合计</span><strong style="font-size:18px">¥106.00</strong></div></div><button class="button primary" style="width:100%" data-action="save-order">确认并收款</button>`);
}

function productDetailDrawer(productId) {
  const product = PRODUCTS.find(item => item.id === productId);
  if (!product) return;
  openDrawer('商品编辑', product.name, `<div class="detail-block"><h3>基本信息</h3><div class="detail-row"><span>商品编码</span><strong>${product.code}</strong></div><div class="detail-row"><span>分类</span><strong>${product.category}</strong></div><div class="detail-row"><span>状态</span><strong>${product.enabled ? '在售' : '已下架'}</strong></div></div><div class="detail-block"><h3>价格与成本</h3><div class="detail-row"><span>售价</span><strong>¥${product.price}.00</strong></div><div class="detail-row"><span>毛利率</span><strong style="color:var(--green-700)">${product.margin}%</strong></div><div class="detail-row"><span>今日销量</span><strong>${product.sold} 份</strong></div></div><div class="detail-block"><h3>BOM 成本卡</h3><div class="detail-item"><span>牛肋条</span><strong>120g · ¥17.40</strong></div><div class="detail-item"><span>越光米</span><strong>180g · ¥2.10</strong></div><div class="detail-item"><span>时蔬与辅料</span><strong>¥4.60</strong></div></div><button class="button primary" style="width:100%" data-action="save-product">保存修改</button>`);
}

function purchaseDrawer() {
  const suggestions = INVENTORY_ITEMS.filter(item => item.level !== 'green');
  openDrawer('智能补货', '生成采购单', `<div class="detail-block"><h3>建议采购明细</h3>${suggestions.map(item => `<div class="detail-item"><span>${item.name} · ${item.store}</span><strong>${Math.round(item.safe - item.stock)} ${item.unit}</strong></div>`).join('')}<div class="detail-row" style="border-top:1px solid var(--line);margin-top:8px;padding-top:14px"><span>预计采购金额</span><strong>¥18,460.00</strong></div><div class="detail-row"><span>预计到货</span><strong>12月10日</strong></div></div><div class="detail-block"><h3>供应商选择</h3><div class="detail-row"><span>华东鲜食供应链</span><strong>次日达 · ¥12,800</strong></div><div class="detail-row"><span>味觉工坊</span><strong>2 天 · ¥3,420</strong></div><div class="detail-row"><span>晨光食品</span><strong>次日达 · ¥2,240</strong></div></div><button class="button primary" style="width:100%" data-action="submit-purchase">确认生成采购单</button>`);
}

function openNotifications() {
  const items = [
    ['red', '退款申请超时', '订单 HW...1819 已超过 18 分钟未处理', '3 分钟前'],
    ['amber', '库存跌破安全线', '上海静安店 · 澳洲牛肋条', '12 分钟前'],
    ['green', 'AI 日报已生成', '8 家门店经营简报已同步到总部', '1 小时前'],
    ['blue', '巡检报告已提交', '杭州湖滨店得分 92 分', '2 小时前']
  ];
  openDrawer('消息中心', '通知', items.map(([level, title, text, time]) => `<div class="attention-row"><div class="attention-main"><span class="alert-icon ${level === 'red' ? 'red' : level === 'green' ? 'green' : ''}">${icon(level === 'green' ? 'check' : level === 'blue' ? 'spark' : 'alert', 'icon small')}</span><div><strong>${title}</strong><span>${text}</span></div></div><span class="tag gray">${time}</span></div>`).join('') + `<button class="button soft" style="width:100%;margin-top:18px" data-action="mark-read">全部标为已读</button>`);
}

function openProfile() {
  openDrawer('账号', '林知夏', `<div class="detail-block"><h3>账号信息</h3><div class="detail-row"><span>角色</span><strong>运营总监</strong></div><div class="detail-row"><span>所属组织</span><strong>禾味餐饮 · 连锁总部</strong></div><div class="detail-row"><span>数据权限</span><strong>全部门店</strong></div></div><div class="detail-block"><h3>偏好设置</h3><div class="detail-row"><span>默认门店</span><strong>全部门店</strong></div><div class="detail-row"><span>日报推送</span><strong>每天 09:30</strong></div><div class="detail-row"><span>AI 语言</span><strong>简体中文</strong></div></div><button class="button" style="width:100%" data-action="logout">退出登录</button>`);
}

function exportOrders() {
  const rows = [['订单号', '时间', '门店', '渠道', '顾客', '商品数', '实付金额', '状态', '支付方式'], ...getFilteredOrders().map(order => [order.id, order.time, order.store, order.channel, order.customer, order.items, order.amount.toFixed(2), order.status, order.payment])];
  const csv = '\ufeff' + rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = '禾味餐饮-订单明细.csv'; a.click();
  URL.revokeObjectURL(url);
  showToast('订单明细已导出');
}

function scrollChatToBottom() {
  const messages = $('#chatMessages');
  if (messages) messages.scrollTop = messages.scrollHeight;
}

function sendAIMessage(text) {
  const message = text.trim();
  if (!message || state.aiPending) return;
  state.aiMessages.push({ role: 'user', html: escapeHTML(message) });
  state.aiPending = true;
  $('#chatMessages').innerHTML = chatMessagesHTML();
  scrollChatToBottom();
  $('#chatInput').value = '';
  setTimeout(() => {
    let html = '';
    if (message.includes('库存') || message.includes('补货')) {
      html = `<strong>今天有 3 项需要补货：</strong><ul><li>澳洲牛肋条：静安店仅可覆盖 1.2 天，建议采购 18kg。</li><li>黑松露酱：全部门店覆盖 2.1 天，建议补 12kg。</li><li>无菌鸡蛋：徐汇店覆盖 2.4 天，建议补 120 枚。</li></ul>预计采购金额 <strong>¥18,460</strong>，可在 15:00 前确认，明日到货。`;
    } else if (message.includes('利润') || message.includes('成本')) {
      html = `<strong>本月利润的主要压力来自食材成本与人工费：</strong><ul><li>食材成本率 36.6%，较目标高 1.8 个百分点，主要受牛肋条采购价上涨影响。</li><li>人工费占收入 18.5%，周五晚市存在 1 人排班缺口。</li><li>建议先锁定牛肋条采购价，再用晚市桌台调整提升单位时间附加值。</li></ul>`;
    } else if (message.includes('静安') || message.includes('翻台')) {
      html = `<strong>静安店晚市翻台率下降的归因如下：</strong><ul><li>17:30 后 2 人桌空置率升至 21%。</li><li>4 人桌平均排队 12 分钟，桌台结构错配。</li><li>周五晚市排班少 1 人，影响翻台速度。</li></ul>建议开放 4 张 2 人桌拼桌，并把周五晚市增加 1 名服务员，预计每周增收 <strong>¥6,800</strong>。`;
    } else {
      html = `我已结合当前数据完成分析。今天最值得优先处理的是：<strong>静安店牛肋条补货</strong>、<strong>3 笔超时退款审核</strong>，以及<strong>周五晚市排班缺口</strong>。你可以继续问我某个门店、某项成本或某个商品的表现。`;
    }
    state.aiMessages.push({ role: 'assistant', html });
    state.aiPending = false;
    $('#chatMessages').innerHTML = chatMessagesHTML();
    scrollChatToBottom();
  }, 520);
}

function toggleMobileNav(open) {
  $('#sidebar').classList.toggle('is-open', open);
  $('#mobileScrim').classList.toggle('is-open', open);
}

function closeMobileNav() { toggleMobileNav(false); }

document.addEventListener('click', event => {
  if (event.target.closest('#sendAiBtn')) { sendAIMessage($('#chatInput').value); return; }
  const pageButton = event.target.closest('[data-page]');
  if (pageButton) { navigate(pageButton.dataset.page); return; }

  const task = event.target.closest('[data-task-id]');
  if (task) {
    const current = state.tasks.find(item => item.id === task.dataset.taskId);
    if (current) {
      current.done = !current.done;
      task.classList.toggle('is-done', current.done);
      const subtitle = $('.task-list')?.closest('.card')?.querySelector('.card-subtitle');
      if (subtitle) subtitle.textContent = `${state.tasks.filter(item => item.done).length} / ${state.tasks.length} 已完成`;
      showToast(current.done ? '行动已完成' : '已恢复为待处理');
    }
    return;
  }

  const rangeButton = event.target.closest('[data-range]');
  if (rangeButton) { state.range = rangeButton.dataset.range; render(); return; }

  const orderFilter = event.target.closest('[data-order-filter]');
  if (orderFilter) { state.orderStatus = orderFilter.dataset.orderFilter; render(); return; }

  const productCategory = event.target.closest('[data-product-category]');
  if (productCategory) { state.productCategory = productCategory.dataset.productCategory; render(); return; }

  const productToggle = event.target.closest('[data-product-toggle]');
  if (productToggle) {
    event.stopPropagation();
    const product = PRODUCTS.find(item => item.id === productToggle.dataset.productToggle);
    if (product) {
      product.enabled = !product.enabled;
      render();
      showToast(`${product.name}已${product.enabled ? '上架' : '下架'}`);
    }
    return;
  }

  const orderRow = event.target.closest('[data-order-id]');
  if (orderRow) { openOrderDrawer(orderRow.dataset.orderId); return; }

  const command = event.target.closest('[data-command-id]');
  if (command) { executeCommand(command.dataset.commandType, command.dataset.commandId); return; }

  const suggestion = event.target.closest('[data-ai-suggestion]');
  if (suggestion) { sendAIMessage(suggestion.dataset.aiSuggestion); return; }

  const action = event.target.closest('[data-action]');
  if (!action) return;
  switch (action.dataset.action) {
    case 'new-order': newOrderDrawer(); break;
    case 'export-orders': exportOrders(); break;
    case 'purchase-order': purchaseDrawer(); break;
    case 'product-detail': productDetailDrawer(action.dataset.productId); break;
    case 'new-product': openDrawer('商品中心', '新增商品', `<div class="detail-block"><h3>基础信息</h3><div class="detail-row"><span>商品名称</span><strong>请输入名称</strong></div><div class="detail-row"><span>分类</span><strong>饭类</strong></div><div class="detail-row"><span>售价</span><strong>¥0.00</strong></div></div><button class="button soft" style="width:100%" data-action="save-product">保存商品</button>`); break;
    case 'import-products': showToast('批量导入模板已准备，可从 Excel 数据模板导入'); break;
    case 'sort-products': showToast('已按毛利率从高到低排列'); break;
    case 'inventory-count': showToast('盘点任务已创建，等待门店签收'); break;
    case 'inventory-alerts': navigate('inventory'); break;
    case 'new-campaign': openDrawer('会员营销', '新建活动', `<div class="detail-block"><h3>活动类型</h3><div class="segmented" style="width:100%"><button class="is-active" style="flex:1">优惠券</button><button style="flex:1">储值</button><button style="flex:1">满减</button></div></div><div class="detail-block"><h3>投放对象</h3><div class="detail-row"><span>目标人群</span><strong>30 天未复购会员</strong></div><div class="detail-row"><span>预计触达</span><strong>326 人</strong></div><div class="detail-row"><span>优惠力度</span><strong>满 100 减 20</strong></div></div><button class="button primary" style="width:100%" data-action="save-product">创建活动</button>`); break;
    case 'campaign-list': showToast('活动列表已同步'); break;
    case 'member-import': showToast('会员导入模板已准备'); break;
    case 'schedule-edit': openDrawer('门店运营', '调整排班', `<div class="detail-block"><h3>周五晚市</h3><div class="detail-row"><span>当前排班</span><strong>3 人</strong></div><div class="detail-row"><span>建议人数</span><strong style="color:var(--orange)">4 人</strong></div><div class="detail-row"><span>可用员工</span><strong>周小满 · 18:00 后</strong></div></div><button class="button primary" style="width:100%" data-action="save-product">确认调整</button>`); break;
    case 'inspection-new': showToast('巡检任务已发起，门店将在 30 分钟内收到'); break;
    case 'finance-refresh': showToast('核算完成，所有指标已更新'); break;
    case 'task-list': showToast('今日行动已同步到工作台'); break;
    case 'store-detail': showToast(`${action.dataset.storeName}门店详情已打开`); break;
    case 'ai-insight': navigate('assistant'); break;
    case 'ai-report': exportOrders(); showToast('本周经营简报已生成'); break;
    case 'ai-clear': state.aiMessages = INITIAL_AI_MESSAGES.map(m => ({ ...m })); render(); showToast('已开始新对话'); break;
    case 'print-receipt': showToast('打印任务已发送'); break;
    case 'contact-customer': showToast('已打开顾客联系入口'); break;
    case 'add-order-item': showToast('商品选择器已打开'); break;
    case 'save-order': closeDrawer(); showToast('订单已创建并完成收款'); break;
    case 'save-product': closeDrawer(); showToast('修改已保存'); break;
    case 'submit-purchase': closeDrawer(); showToast('采购单已生成并发送给供应商'); break;
    case 'mark-read': closeDrawer(); showToast('通知已全部标为已读'); break;
    case 'logout': closeDrawer(); showToast('演示环境不会退出登录'); break;
    case 'order-filter': showToast(`当前筛选 ${getFilteredOrders().length} 笔订单`); break;
  }
});

document.addEventListener('input', event => {
  if (event.target.id === 'orderSearch') { state.orderQuery = event.target.value; updateOrderTable(); }
  if (event.target.id === 'commandInput') renderCommands(event.target.value);
  if (event.target.id === 'chatInput') {
    event.target.style.height = 'auto';
    event.target.style.height = `${Math.min(event.target.scrollHeight, 120)}px`;
  }
});

document.addEventListener('change', event => {
  if (event.target.id === 'orderChannel') { state.orderChannel = event.target.value; updateOrderTable(); }
  if (event.target.id === 'storeSelect') { state.store = event.target.value; if (state.page === 'dashboard') render(); showToast(`已切换至${STORE_NAMES[state.store]}`); }
});

document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openCommand(); }
  if (event.key === 'Escape') { closeCommand(); closeDrawer(); closeMobileNav(); }
  if (event.key === 'Enter' && event.target.id === 'commandInput') {
    const first = $('.command-result');
    if (first) executeCommand(first.dataset.commandType, first.dataset.commandId);
  }
  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter' && event.target.id === 'chatInput') sendAIMessage(event.target.value);
});

$('#searchBtn').addEventListener('click', openCommand);
$('#notificationBtn').addEventListener('click', openNotifications);
$('#profileBtn').addEventListener('click', openProfile);
$('#userChip').addEventListener('click', openProfile);
$('#mobileMenuBtn').addEventListener('click', () => toggleMobileNav(true));
$('#mobileScrim').addEventListener('click', closeMobileNav);
$('#syncBtn').addEventListener('click', () => { $('.sync-time').textContent = '最近更新 刚刚'; showToast('数据已刷新'); });
$$('[data-close-drawer]').forEach(node => node.addEventListener('click', closeDrawer));
$$('[data-close-command]').forEach(node => node.addEventListener('click', closeCommand));

render();
