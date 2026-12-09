import fs from 'node:fs/promises';
import { SpreadsheetFile, Workbook } from '@oai/artifact-tool';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const FONT = 'Helvetica Neue';
const C = {
  ink: '#17211B',
  muted: '#727A74',
  line: '#E3E7DF',
  surface: '#FFFFFF',
  canvas: '#F4F5F0',
  forest: '#17352A',
  forest2: '#2D5F47',
  lime: '#D7F58A',
  limeSoft: '#EFF7DE',
  greenSoft: '#EAF2EC',
  orange: '#EF8B50',
  orangeSoft: '#FFF0E7',
  red: '#D85E5E',
  redSoft: '#FFF0EF',
  amber: '#D49A27',
  amberSoft: '#FFF7E2',
  blue: '#5C75E8',
  blueSoft: '#EEF1FF',
  graySoft: '#F8F9F5',
  white: '#FFFFFF'
};

const workbook = Workbook.create();
workbook.colorScheme = {
  name: 'Catering OS',
  themeColors: {
    dk1: C.ink,
    lt1: C.white,
    dk2: C.forest,
    lt2: C.canvas,
    accent1: C.forest,
    accent2: C.lime,
    accent3: C.orange,
    accent4: C.blue,
    accent5: C.amber,
    accent6: C.red
  }
};

const sheetNames = ['经营概览', '门店经营', '订单明细', '商品菜单', '库存台账', '月度损益', '门店排班', '会员活动'];
const sheets = Object.fromEntries(sheetNames.map(name => [name, workbook.worksheets.add(name)]));
for (const [index, name] of sheetNames.entries()) {
  const sheet = sheets[name];
  sheet.showGridLines = false;
  sheet.tabColor = index === 0 ? C.lime : index === 5 ? C.forest : '#CFD8CF';
  sheet.getRange('A:A').format.columnWidth = 2.83203125;
}

function title(sheet, text, subtitle, endCol = 'M') {
  sheet.getRange('B2').values = [[text]];
  sheet.getRange('B2').format.font = { name: FONT, size: 14, bold: true, color: C.ink };
  sheet.getRange('B2').format.horizontalAlignment = 'left';
  sheet.getRange(`B2:${endCol}2`).format.borders = { bottom: { style: 'thin', color: C.line } };
  sheet.getRange('B3').values = [[subtitle]];
  sheet.getRange('B3').format.font = { name: FONT, size: 10, italic: true, color: C.muted };
  sheet.getRange('B3').format.horizontalAlignment = 'left';
}

function section(sheet, row, titleText, endCol = 'M', light = false) {
  const range = sheet.getRange(`B${row}:${endCol}${row}`);
  sheet.getRange(`B${row}`).values = [[titleText]];
  range.format.fill = light ? C.greenSoft : C.forest;
  range.format.font = { name: FONT, size: 10, bold: true, color: light ? C.forest : C.white };
  range.format.horizontalAlignment = 'left';
  range.format.verticalAlignment = 'center';
  range.format.rowHeight = 22;
}

function header(sheet, rangeAddress) {
  const range = sheet.getRange(rangeAddress);
  range.format.fill = C.forest;
  range.format.font = { name: FONT, size: 10, bold: true, color: C.white };
  range.format.horizontalAlignment = 'center';
  range.format.verticalAlignment = 'center';
  range.format.borders = { insideHorizontal: { style: 'thin', color: C.white }, insideVertical: { style: 'thin', color: C.white } };
  range.format.rowHeight = 14;
}

function body(sheet, rangeAddress, options = {}) {
  const range = sheet.getRange(rangeAddress);
  range.format.font = { name: FONT, size: 10, color: options.color || C.ink };
  range.format.verticalAlignment = 'center';
  range.format.rowHeight = options.rowHeight || 14;
  if (options.fill) range.format.fill = options.fill;
  if (options.bold) range.format.font = { ...range.format.font, bold: true };
}



function setWidths(sheet, startCol, widths) {
  const start = startCol.charCodeAt(0);
  for (let i = 0; i < widths.length; i++) {
    const col = String.fromCharCode(start + i);
    sheet.getRange(`${col}:${col}`).format.columnWidth = widths[i];
  }
}

function tableBorders(range, color = C.line) {
  range.format.borders = { preset: 'outside', style: 'thin', color };
  range.format.borders = { insideHorizontal: { style: 'thin', color: '#EDF0E9' } };
}

function table(sheet, address, name, style = 'TableStyleMedium2') {
  const t = sheet.tables.add(address, true, name);
  t.style = style;
  t.showTotals = false;
  t.styleOptions = { showHeaders: true, showTotals: false, bandedRows: true, bandedColumns: false, firstColumn: false, lastColumn: false };
  return t;
}

// ── 经营概览 ────────────────────────────────────────────────────────────────
const overview = sheets['经营概览'];
title(overview, '禾味餐饮经营概览', '2026年12月9日, 全部门店, 金额单位：人民币元', 'R');
section(overview, 5, '今日经营', 'I');
const kpiBlocks = [
  { start: 'B', label: '营业收入', formula: "=SUM('门店经营'!D6:D9)", format: '"¥"#,##0', note: '8 家门店合计' },
  { start: 'D', label: '订单数', formula: "=SUM('门店经营'!G6:G9)", format: '#,##0', note: '较昨日 +8.6%' },
  { start: 'F', label: '客单价', formula: '=IFERROR(B7/D7,"n.a.")', format: '"¥"#,##0.00', note: '会员客单价更高' },
  { start: 'H', label: '结算收益率', formula: "='月度损益'!D30", format: '0.0%', note: '目标 ≥ 16.0%' }
];
for (const block of kpiBlocks) {
  const startCol = block.start;
  const endCol = String.fromCharCode(startCol.charCodeAt(0) + 1);
  overview.mergeCells(`${startCol}6:${endCol}6`);
  overview.mergeCells(`${startCol}7:${endCol}7`);
  overview.mergeCells(`${startCol}8:${endCol}8`);
  overview.getRange(`${startCol}6`).values = [[block.label]];
  overview.getRange(`${startCol}7`).formulas = [[block.formula]];
  overview.getRange(`${startCol}8`).values = [[block.note]];
  overview.getRange(`${startCol}6:${endCol}8`).format.fill = block.start === 'B' ? C.forest : C.white;
  overview.getRange(`${startCol}6:${endCol}8`).format.borders = { outside: { style: 'thin', color: block.start === 'B' ? C.forest : C.line } };
  overview.getRange(`${startCol}6:${endCol}6`).format.font = { name: FONT, size: 10, bold: true, color: block.start === 'B' ? C.limeSoft : C.muted };
  overview.getRange(`${startCol}7:${endCol}7`).format.font = { name: FONT, size: 18, bold: true, color: block.start === 'B' ? C.white : C.ink };
  overview.getRange(`${startCol}7:${endCol}7`).format.numberFormat = block.format;
  overview.getRange(`${startCol}8:${endCol}8`).format.font = { name: FONT, size: 9, color: block.start === 'B' ? '#A8B9AE' : C.muted };
  overview.getRange(`${startCol}6:${endCol}8`).format.verticalAlignment = 'center';
  overview.getRange(`${startCol}6:${endCol}8`).format.horizontalAlignment = 'left';
}

section(overview, 10, '每日营业收入趋势（万元）', 'I');
overview.getRange('B11:D11').values = [['日期', '实绩', '目标']];
header(overview, 'B11:D11');
const trendRows = [
  ['10/29', 40.2, 41.5], ['11/01', 42.8, 42.4], ['11/04', 45.6, 43.2], ['11/07', 43.1, 44.1],
  ['11/10', 47.2, 45.0], ['11/13', 46.5, 45.8], ['11/16', 49.1, 46.7], ['11/19', 51.0, 47.5],
  ['11/22', 48.2, 48.3], ['11/25', 46.4, 49.0], ['12/02', 43.7, 49.6], ['12/09', 48.3, 50.2]
];
overview.getRange('B12:D23').values = trendRows;
body(overview, 'B12:D23');
overview.getRange('C12:D23').format.numberFormat = '0.0';
overview.getRange('C12:C23').format.font = { name: FONT, size: 10, color: C.forest, bold: true };
overview.getRange('D12:D23').format.font = { name: FONT, size: 10, color: C.muted };
overview.getRange('B11:D23').format.borders = { preset: 'outside', style: 'thin', color: C.line };

const revenueChart = overview.charts.add('line', overview.getRange('B11:D23'));
revenueChart.title = '营业收入与目标';
revenueChart.titleTextStyle = { typeface: FONT, fontSize: 12, bold: true, color: C.ink };
revenueChart.legend = { position: 'bottom', textStyle: { typeface: FONT, fontSize: 9 } };
revenueChart.xAxis = { axisType: 'textAxis', textStyle: { typeface: FONT, fontSize: 9 }, majorGridlines: null };
revenueChart.yAxis = { numberFormatCode: '0.0', numberFormatSourceLinked: false, textStyle: { typeface: FONT, fontSize: 9 }, majorGridlines: { fill: '#E9ECE5', width: 1 } };
revenueChart.series.items[0].fill = C.forest2;
revenueChart.series.items[1].fill = '#B8C1B8';
revenueChart.series.items[1].lineDashStyle = 'dash';
revenueChart.setPosition('K10', 'R24');

section(overview, 26, '订单渠道结构', 'I');
overview.getRange('B27:C27').values = [['渠道', '占比']];
header(overview, 'B27:C27');
overview.getRange('B28:C31').values = [['小程序', 0.48], ['堂食', 0.28], ['外卖', 0.14], ['自提', 0.10]];
body(overview, 'B28:C31');
overview.getRange('C28:C31').format.numberFormat = '0%';
overview.getRange('B27:C31').format.borders = { preset: 'outside', style: 'thin', color: C.line };
const channelChart = overview.charts.add('doughnut', overview.getRange('B27:C31'));
channelChart.title = '渠道占比';
channelChart.titleTextStyle = { typeface: FONT, fontSize: 12, bold: true, color: C.ink };
channelChart.legend = { position: 'right', textStyle: { typeface: FONT, fontSize: 9 } };
channelChart.setPosition('K27', 'R40');

overview.mergeCells('B33:I37');
overview.getRange('B33').values = [['AI 经营提示\n静安店晚市翻台率连续 3 天下降，2 人桌空置率升至 21%。建议开放拼桌并补充周五晚市 1 名服务员，预计每周增加收入 ¥6,800。']];
overview.getRange('B33:I37').format.fill = C.limeSoft;
overview.getRange('B33:I37').format.font = { name: FONT, size: 10, color: C.forest, bold: true };
overview.getRange('B33:I37').format.wrapText = true;
overview.getRange('B33:I37').format.verticalAlignment = 'center';
overview.getRange('B33:I37').format.borders = { outside: { style: 'thin', color: '#C7D7C8' } };
overview.getRange('B33:I37').format.rowHeight = 22;

// ── 门店经营 ────────────────────────────────────────────────────────────────
const stores = sheets['门店经营'];
title(stores, '门店经营', '按门店汇总营业收入、订单与目标达成情况', 'I');
stores.getRange('B5:I5').values = [['门店编码', '门店', '营业收入', '当月目标', '目标达成率', '订单数', '客单价', '同比变化']];
header(stores, 'B5:I5');
stores.getRange('B6:I9').values = [
  ['SH-JA-01', '上海静安店', 149622, 152000, null, 571, null, 0.114],
  ['HZ-HB-01', '杭州湖滨店', 120663, 115000, null, 468, null, 0.168],
  ['SH-XH-02', '上海徐汇店', 115836, 118000, null, 439, null, 0.082],
  ['NJ-XK-01', '南京新街口店', 96529, 100000, null, 364, null, -0.026]
];
stores.getRange('F6:F9').formulas = [['=IFERROR(D6/E6,"n.a.")'], ['=IFERROR(D7/E7,"n.a.")'], ['=IFERROR(D8/E8,"n.a.")'], ['=IFERROR(D9/E9,"n.a.")']];
stores.getRange('H6:H9').formulas = [['=IFERROR(D6/G6,"n.a.")'], ['=IFERROR(D7/G7,"n.a.")'], ['=IFERROR(D8/G8,"n.a.")'], ['=IFERROR(D9/G9,"n.a.")']];
body(stores, 'B6:I9');
body(stores, 'B6:I9');
stores.getRange('D6:E9').format.numberFormat = '"¥"#,##0';
stores.getRange('F6:F9').format.numberFormat = '0.0%';
stores.getRange('G6:G9').format.numberFormat = '#,##0';
stores.getRange('H6:H9').format.numberFormat = '"¥"#,##0.00';
stores.getRange('I6:I9').format.numberFormat = '0.0%';
tableBorders(stores.getRange('B6:I9'));
stores.getRange('B10:I10').values = [['合计', '4 家门店', null, null, null, null, null, null]];
stores.getRange('D10').formulas = [['=SUM(D6:D9)']];
stores.getRange('E10').formulas = [['=SUM(E6:E9)']];
stores.getRange('F10').formulas = [['=IFERROR(D10/E10,"n.a.")']];
stores.getRange('G10').formulas = [['=SUM(G6:G9)']];
stores.getRange('H10').formulas = [['=IFERROR(D10/G10,"n.a.")']];
stores.getRange('I10').formulas = [['=IFERROR(SUMPRODUCT(D6:D9,I6:I9)/SUM(D6:D9),"n.a.")']];
body(stores, 'B10:I10', { fill: C.greenSoft, bold: true });
stores.getRange('D10:E10').format.numberFormat = '"¥"#,##0';
stores.getRange('F10').format.numberFormat = '0.0%';
stores.getRange('G10').format.numberFormat = '#,##0';
stores.getRange('H10').format.numberFormat = '"¥"#,##0.00';
stores.getRange('I10').format.numberFormat = '0.0%';
setWidths(stores, 'B', [12, 17, 14, 14, 13, 10, 12, 12]);
stores.freezePanes.freezeRows(5);
stores.getRange('F6:F9').conditionalFormats.add('cellIs', { operator: 'lessThan', formula: 0.95, format: { fill: C.orangeSoft, font: { color: C.orange, bold: true } } });
stores.getRange('I6:I9').conditionalFormats.add('cellIs', { operator: 'lessThan', formula: 0, format: { fill: C.redSoft, font: { color: C.red, bold: true } } });
table(stores, 'B5:I9', 'StoresTable');

// ── 订单明细 ────────────────────────────────────────────────────────────────
const orders = sheets['订单明细'];
title(orders, '订单明细', '样例数据  ·  时间口径：2026-12-09', 'J');
orders.getRange('B5:J5').values = [['订单号', '下单时间', '门店', '渠道', '顾客', '商品数', '实付金额', '状态', '支付方式']];
header(orders, 'B5:J5');
const orderRows = [
  ['HW20261209001842', new Date(2026, 11, 9, 12, 8), '上海静安店', '小程序', '王女士', 3, 286.00, '待配送', '微信支付'],
  ['HW20261209001837', new Date(2026, 11, 9, 11, 56), '上海静安店', '堂食', '陈先生', 4, 428.00, '已完成', '支付宝'],
  ['HW20261209001831', new Date(2026, 11, 9, 11, 48), '上海徐汇店', '外卖', '周女士', 2, 138.00, '配送中', '微信支付'],
  ['HW20261209001824', new Date(2026, 11, 9, 11, 35), '杭州湖滨店', '自提', '刘先生', 1, 68.00, '待自提', '储值余额'],
  ['HW20261209001819', new Date(2026, 11, 9, 11, 18), '南京新街口店', '外卖', '赵女士', 5, 502.00, '退款中', '微信支付'],
  ['HW20261209001808', new Date(2026, 11, 9, 10, 52), '上海徐汇店', '小程序', '孙先生', 2, 116.00, '已完成', '微信支付'],
  ['HW20261209001801', new Date(2026, 11, 9, 10, 41), '杭州湖滨店', '堂食', '何女士', 3, 268.00, '已完成', '支付宝'],
  ['HW20261209001796', new Date(2026, 11, 9, 10, 28), '上海静安店', '外卖', '杨先生', 4, 356.00, '待接单', '微信支付'],
  ['HW20261209001782', new Date(2026, 11, 9, 9, 58), '南京新街口店', '自提', '吴女士', 2, 126.00, '已完成', '储值余额'],
  ['HW20261209001764', new Date(2026, 11, 9, 9, 22), '上海徐汇店', '小程序', '马先生', 1, 58.00, '已取消', '未支付'],
  ['HW20261209001751', new Date(2026, 11, 9, 8, 51), '上海静安店', '堂食', '郑女士', 2, 146.00, '已完成', '微信支付'],
  ['HW20261209001738', new Date(2026, 11, 9, 8, 36), '杭州湖滨店', '外卖', '林先生', 3, 194.00, '已完成', '微信支付']
];
orders.getRange('B6:J17').values = orderRows;
body(orders, 'B6:J17');
orders.getRange('C6:C17').format.numberFormat = 'yyyy-mm-dd hh:mm';
orders.getRange('G6:G17').format.numberFormat = '"¥"#,##0.00';
tableBorders(orders.getRange('B6:J17'));
setWidths(orders, 'B', [21, 19, 16, 10, 10, 9, 13, 11, 12]);
orders.freezePanes.freezeRows(5);
orders.getRange('H6:H17').conditionalFormats.add('containsText', { text: '退款', format: { fill: C.redSoft, font: { color: C.red, bold: true } } });
orders.getRange('H6:H17').conditionalFormats.add('containsText', { text: '已完成', format: { fill: C.greenSoft, font: { color: C.forest2, bold: true } } });
orders.getRange('H6:H17').conditionalFormats.add('containsText', { text: '待', format: { fill: C.amberSoft, font: { color: C.amber, bold: true } } });
table(orders, 'B5:J17', 'OrdersTable');

// ── 商品菜单 ────────────────────────────────────────────────────────────────
const products = sheets['商品菜单'];
title(products, '商品菜单与毛利', '售价、食材成本与毛利率自动联动', 'J');
products.getRange('B5:J5').values = [['商品编码', '商品名称', '分类', '售价', '食材成本', '毛利', '毛利率', '今日销量', '状态']];
header(products, 'B5:J5');
products.getRange('B6:J11').values = [
  ['SP-1001', '招牌牛肉饭', '饭类', 58, 19.14, null, null, 386, '在售'],
  ['SP-1002', '和牛溏心蛋饭', '饭类', 68, 26.52, null, null, 248, '在售'],
  ['SP-2001', '黑松露菌菇汤', '汤类', 48, 13.44, null, null, 196, '在售'],
  ['SP-1003', '藤椒鸡肉饭', '饭类', 58, 20.88, null, null, 173, '在售'],
  ['SP-1004', '香煎鸡腿饭', '饭类', 62, 22.94, null, null, 159, '在售'],
  ['SP-3001', '桂花酒酿', '甜品', 21, 4.62, null, null, 118, '已下架']
];
for (let r = 6; r <= 11; r++) {
  products.getRange(`G${r}`).formulas = [[`=E${r}-F${r}`]];
  products.getRange(`H${r}`).formulas = [[`=IFERROR(G${r}/E${r},"n.a.")`]];
}
body(products, 'B6:J11');
products.getRange('E6:G11').format.numberFormat = '"¥"#,##0.00';
products.getRange('H6:H11').format.numberFormat = '0.0%';
products.getRange('I6:I11').format.numberFormat = '#,##0';
tableBorders(products.getRange('B6:J11'));
setWidths(products, 'B', [13, 18, 10, 10, 11, 10, 10, 11, 10]);
products.freezePanes.freezeRows(5);
products.getRange('H6:H11').conditionalFormats.add('cellIs', { operator: 'lessThan', formula: 0.65, format: { fill: C.amberSoft, font: { color: C.amber, bold: true } } });
products.getRange('J6:J11').conditionalFormats.add('containsText', { text: '已下架', format: { fill: '#F1F3EF', font: { color: C.muted } } });
table(products, 'B5:J11', 'ProductsTable');

// ── 库存台账 ────────────────────────────────────────────────────────────────
const inventory = sheets['库存台账'];
title(inventory, '库存台账与采购建议', '安全库存、覆盖天数与建议采购量自动计算', 'M');
inventory.getRange('B5:M5').values = [['原料', '门店', '当前库存', '安全库存', '日均耗用', '覆盖天数', '状态', '供应商', '交期', '单价', '建议采购量', '采购金额']];
header(inventory, 'B5:M5');
inventory.getRange('B6:M10').values = [
  ['澳洲牛肋条', '上海静安店', 12.8, 25, 10.7, null, null, '华东鲜食供应链', '次日达', 98, null, null],
  ['黑松露酱', '全部门店', 9.4, 18, 4.5, null, null, '味觉工坊', '2 天', 128, null, null],
  ['无菌鸡蛋', '上海徐汇店', 86, 160, 36, null, null, '晨光食品', '次日达', 1.8, null, null],
  ['越光米', '杭州湖滨店', 148, 120, 21.8, null, null, '江南粮仓', '3 天', 8.6, null, null],
  ['青柠气泡水', '南京新街口店', 64, 48, 11.9, null, null, '饮力商贸', '2 天', 3.5, null, null]
];
for (let r = 6; r <= 10; r++) {
  inventory.getRange(`G${r}`).formulas = [[`=IFERROR(D${r}/F${r},"n.a.")`]];
  inventory.getRange(`H${r}`).formulas = [[`=IF(G${r}<1.5,"紧急补货",IF(D${r}<E${r},"需补货","健康"))`]];
  inventory.getRange(`L${r}`).formulas = [[`=IF(H${r}="健康",0,MAX(0,ROUNDUP(E${r}*1.5-D${r},0)))`]];
  inventory.getRange(`M${r}`).formulas = [[`=K${r}*L${r}`]];
}
body(inventory, 'B6:M10');
inventory.getRange('G6:G10').format.numberFormat = '0.0';
inventory.getRange('J6:J10').format.numberFormat = '"¥"#,##0.00';
inventory.getRange('L6:L10').format.numberFormat = '#,##0';
inventory.getRange('M6:M10').format.numberFormat = '"¥"#,##0.00';
tableBorders(inventory.getRange('B6:M10'));
setWidths(inventory, 'B', [17, 16, 11, 11, 11, 11, 12, 18, 10, 10, 12, 13]);
inventory.freezePanes.freezeRows(5);
inventory.getRange('H6:H10').conditionalFormats.add('containsText', { text: '紧急', format: { fill: C.redSoft, font: { color: C.red, bold: true } } });
inventory.getRange('H6:H10').conditionalFormats.add('containsText', { text: '需补货', format: { fill: C.amberSoft, font: { color: C.amber, bold: true } } });
inventory.getRange('H6:H10').conditionalFormats.add('containsText', { text: '健康', format: { fill: C.greenSoft, font: { color: C.forest2, bold: true } } });
inventory.getRange('G6:G10').conditionalFormats.add('dataBar', { color: C.forest2, thresholds: ['min', 'max'] });
inventory.getRange('B12:L12').values = [['采购金额合计']];
inventory.getRange('M12').formulas = [['=SUM(M6:M10)']];
body(inventory, 'B12:M12', { fill: C.greenSoft, bold: true });
inventory.getRange('M12').format.numberFormat = '"¥"#,##0.00';
inventory.mergeCells('B12:L12');
table(inventory, 'B5:M10', 'InventoryTable');

// ── 月度损益 ────────────────────────────────────────────────────────────────
const pl = sheets['月度损益'];
title(pl, '月度损益核算', '2026年12月, 阿米巴口径, 金额单位：人民币元', 'I');
section(pl, 5, '收入', 'I');
pl.getRange('B7:I7').values = [['科目', '编码', '本月实绩', '当月目标', '差异', '达成率', '占比', '上月实绩']];
header(pl, 'B7:I7');
pl.getRange('B8:I10').values = [
  ['饭类收入', 'A-1', 318420, 325000, null, null, null, 312000],
  ['汤类收入', 'A-2', 89260, 90000, null, null, null, 84000],
  ['其他收入', 'A-3', 74970, 85000, null, null, null, 71000]
];
body(pl, 'B8:I10');
pl.getRange('B11:I11').values = [['销售额合计', 'Y', null, null, null, null, null, null]];
pl.getRange('C11').values = [['Y']];
pl.getRange('D11:I11').formulas = [['=SUM(D8:D10)', '=SUM(E8:E10)', '=D11-E11', '=IFERROR(D11/E11,"n.a.")', '=IFERROR(D11/D11,"n.a.")', '=SUM(I8:I10)']];
body(pl, 'B11:I11', { fill: C.greenSoft, bold: true });
section(pl, 12, '成本', 'I', true);
pl.getRange('B14:I14').values = [['成本总额', 'E', 156480, 155000, null, null, null, 164000]];
body(pl, 'B14:I14');
section(pl, 15, '费用', 'I', true);
pl.getRange('B17:I22').values = [
  ['能源费用', 'L', 23167, 23000, null, null, null, 24200],
  ['营运费用', 'M', 15600, 16000, null, null, null, 15100],
  ['办公及门店杂费', 'N', 9800, 10000, null, null, null, 9200],
  ['房租及折旧', 'O', 58400, 58000, null, null, null, 58400],
  ['人工费', 'R', 89420, 90000, null, null, null, 88100],
  ['其他费用', 'Q', 24837, 25000, null, null, null, 24000]
];
body(pl, 'B17:I22');
pl.getRange('B23:I23').values = [['费用总额', 'K', null, null, null, null, null, null]];
pl.getRange('C23').values = [['K']];
pl.getRange('D23:I23').formulas = [['=SUM(D17:D22)', '=SUM(E17:E22)', '=D23-E23', '=IFERROR(D23/E23,"n.a.")', '=IFERROR(D23/D11,"n.a.")', '=SUM(I17:I22)']];
body(pl, 'B23:I23', { fill: C.greenSoft, bold: true });
section(pl, 24, '利润与效率', 'I');
pl.getRange('B26:I32').values = [
  ['结算收益', 'U', null, null, null, null, null, null],
  ['经营利益', 'V', null, null, null, null, null, null],
  ['总工时（小时）', '—', 558, 560, null, null, null, 572],
  ['员工人数', 'W', 42, 40, null, null, null, 41],
  ['结算收益率', '—', null, null, null, null, null, null],
  ['单位时间附加值', '—', null, null, null, null, null, null],
  ['人均附加值', '—', null, null, null, null, null, null]
];
pl.getRange('C26:C32').values = [['U'], ['V'], ['—'], ['W'], ['—'], ['—'], ['—']];
pl.getRange('D26:I32').formulas = [
  ['=D11-D14-D23', '=E11-E14-E23', '=D26-E26', '=IFERROR(D26/E26,"n.a.")', '=IFERROR(D26/D11,"n.a.")', '=I11-I14-I23'],
  ['=D26-D21', '=E26-E21', '=D27-E27', '=IFERROR(D27/E27,"n.a.")', '=IFERROR(D27/D11,"n.a.")', '=I26-I21'],
  [558, 560, '=D28-E28', '=IFERROR(D28/E28,"n.a.")', '', 572],
  [42, 40, '=D29-E29', '=IFERROR(D29/E29,"n.a.")', '', 41],
  ['=IFERROR(D26/D11,"n.a.")', '=IFERROR(E26/E11,"n.a.")', '=D30-E30', '=IFERROR(D30/E30,"n.a.")', '', '=IFERROR(I26/I11,"n.a.")'],
  ['=IFERROR(D26/D28,"n.a.")', '=IFERROR(E26/E28,"n.a.")', '=D31-E31', '=IFERROR(D31/E31,"n.a.")', '', '=IFERROR(I26/I28,"n.a.")'],
  ['=IFERROR(D27/D29,"n.a.")', '=IFERROR(E27/E29,"n.a.")', '=D32-E32', '=IFERROR(D32/E32,"n.a.")', '', '=IFERROR(I27/I29,"n.a.")']
];
body(pl, 'B26:I32');
pl.getRange('D8:D29').format.numberFormat = '"¥"#,##0;[Red]-"¥"#,##0';
pl.getRange('E8:E29').format.numberFormat = '"¥"#,##0;[Red]-"¥"#,##0';
pl.getRange('F8:F29').format.numberFormat = '"¥"#,##0;[Red]-"¥"#,##0';
pl.getRange('G8:G32').format.numberFormat = '0.0%';
pl.getRange('H8:H32').format.numberFormat = '0.0%';
pl.getRange('I8:I29').format.numberFormat = '"¥"#,##0;[Red]-"¥"#,##0';
pl.getRange('D30').format.numberFormat = '0.0%';
pl.getRange('E30').format.numberFormat = '0.0%';
pl.getRange('F30').format.numberFormat = '0.0%;[Red]-0.0%';
pl.getRange('I30').format.numberFormat = '0.0%';
pl.getRange('D31:E32').format.numberFormat = '"¥"#,##0.00';
pl.getRange('F31:F32').format.numberFormat = '"¥"#,##0.00;[Red]-"¥"#,##0.00';
pl.getRange('I31:I32').format.numberFormat = '"¥"#,##0.00;[Red]-"¥"#,##0.00';
pl.getRange('D28:E29').format.numberFormat = '#,##0;[Red]-#,##0';
pl.getRange('F28:F29').format.numberFormat = '#,##0;[Red]-#,##0';
pl.getRange('I28:I29').format.numberFormat = '#,##0;[Red]-#,##0';
setWidths(pl, 'B', [20, 8, 15, 15, 13, 11, 10, 14]);
pl.freezePanes.freezeRows(7);
pl.getRange('B7:I32').format.borders = { preset: 'outside', style: 'thin', color: C.line };
pl.getRange('F8:F29').conditionalFormats.add('cellIs', { operator: 'lessThan', formula: 0, format: { fill: C.redSoft, font: { color: C.red, bold: true } } });
pl.getRange('F8:F29').conditionalFormats.add('cellIs', { operator: 'greaterThan', formula: 0, format: { fill: C.greenSoft, font: { color: C.forest2, bold: true } } });
pl.getRange('G8:G29').conditionalFormats.add('cellIs', { operator: 'lessThan', formula: 0.95, format: { fill: C.amberSoft, font: { color: C.amber, bold: true } } });
pl.getRange('B26:I27').format.fill = C.limeSoft;

// ── 门店排班 ────────────────────────────────────────────────────────────────
const schedule = sheets['门店排班'];
title(schedule, '门店排班', '上海静安店, 2026年12月第2周', 'H');
schedule.getRange('B5:H5').values = [['员工', '周一', '周二', '周三', '周四', '周五', '备注']];
header(schedule, 'B5:H5');
schedule.getRange('B6:H9').values = [
  ['林知夏', '早班', '早班', '休', '晚班', '晚班', '负责交接'],
  ['王嘉禾', '晚班', '晚班', '早班', '早班', '晚班', ''],
  ['陈予安', '早班', '晚班', '晚班', '休', '早班', ''],
  ['周小满', '休', '早班', '早班', '晚班', '早班', '周五 18:00 后可用']
];
body(schedule, 'B6:H9');
tableBorders(schedule.getRange('B6:H9'));
setWidths(schedule, 'B', [13, 13, 13, 13, 13, 13, 22]);
schedule.freezePanes.freezeRows(5);
schedule.getRange('C6:G9').conditionalFormats.add('containsText', { text: '早班', format: { fill: C.greenSoft, font: { color: C.forest2, bold: true } } });
schedule.getRange('C6:G9').conditionalFormats.add('containsText', { text: '晚班', format: { fill: C.orangeSoft, font: { color: C.orange, bold: true } } });
schedule.getRange('C6:G9').conditionalFormats.add('containsText', { text: '休', format: { fill: '#F1F3EF', font: { color: C.muted } } });
table(schedule, 'B5:H9', 'ScheduleTable');

// ── 会员活动 ────────────────────────────────────────────────────────────────
const members = sheets['会员活动'];
title(members, '会员活动', '活动触达、核销与负责人跟进', 'I');
members.getRange('B5:I5').values = [['活动名称', '活动类型', '目标人群', '触达人数', '核销率', '状态', '负责人', '结束日期']];
header(members, 'B5:I5');
members.getRange('B6:I9').values = [
  ['冬日暖食季', '储值活动', '全部会员', 1286, 0.42, '进行中', '陈予安', new Date(2026, 11, 31)],
  ['周三会员日', '会员日', '银卡及以上', 942, 0.682, '进行中', '周小满', new Date(2026, 11, 31)],
  ['30 天未复购唤醒', '唤醒计划', '30 天未复购', 326, 0.251, '待审核', '林知夏', new Date(2026, 11, 15)],
  ['新客首单立减', '拉新活动', '新注册会员', 2180, 0.584, '进行中', '王嘉禾', new Date(2026, 11, 31)]
];
body(members, 'B6:I9');
members.getRange('E6:E9').format.numberFormat = '0.0%';
members.getRange('H6:H9').format.numberFormat = 'yyyy-mm-dd';
tableBorders(members.getRange('B6:I9'));
setWidths(members, 'B', [20, 14, 18, 12, 11, 11, 12, 13]);
members.freezePanes.freezeRows(5);
members.getRange('F6:F9').conditionalFormats.add('containsText', { text: '待审核', format: { fill: C.amberSoft, font: { color: C.amber, bold: true } } });
members.getRange('F6:F9').conditionalFormats.add('containsText', { text: '进行中', format: { fill: C.greenSoft, font: { color: C.forest2, bold: true } } });
table(members, 'B5:I9', 'MemberCampaignsTable');

// Global table body defaults and header row heights.
for (const name of sheetNames) {
  const sheet = sheets[name];
  sheet.getRange('A1:M60').format.font = { name: FONT, size: 10 };
  sheet.getRange('A1:M60').format.verticalAlignment = 'middle';
}

workbook.recalculate();
const outputDir = fileURLToPath(new URL('../outputs/', import.meta.url));
const outputPath = path.join(outputDir, '禾味餐饮-运营数据模板.xlsx');
await fs.mkdir(outputDir, { recursive: true });
const output = await SpreadsheetFile.exportXlsx(workbook);
await output.save(outputPath);

for (const sheetName of ['经营概览', '门店经营', '订单明细', '商品菜单', '库存台账', '月度损益', '门店排班', '会员活动']) {
  const preview = await workbook.render({ sheetName, autoCrop: 'all', scale: 1, format: 'png' });
  await fs.writeFile(path.join(outputDir, `${sheetName}.png`), new Uint8Array(await preview.arrayBuffer()));
}

console.log(JSON.stringify({ outputPath, sheets: sheetNames }, null, 2));
