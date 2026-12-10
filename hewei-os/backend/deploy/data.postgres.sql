-- 数据导入脚本，由 tools/export_pg.py 生成
-- 源库：/Users/dollarnong/Library/Application Support/Claude-3p/scratch-workspaces/802d2a2e-1728-4f17-924a-b22835679aa7/00000000-0000-4000-8000-000000000001/scratch-2026-12-09-b3a171/backend/app.db
-- 使用：psql -d catering -f data.postgres.sql

BEGIN;

-- approvals：4 行
INSERT INTO approvals ("id", "name", "doc", "cond", "approver", "status") VALUES
  (1, '采购订单审批', '采购订单', '金额 > 5,000', '区域经理 → 采购总监', '启用'),
  (2, '费用报销审批', '费用申请', '金额 > 500', '区域经理 → 财务', '启用'),
  (3, 'BOM 变更审批', '成本卡', '全部', '商品部', '启用'),
  (4, '盘点差异审批', '盘点单', '差异率 > 5%', '店长 → 区域经理', '启用');
SELECT setval(pg_get_serial_sequence('approvals','id'), COALESCE((SELECT MAX(id) FROM approvals), 1));

-- attendance：4 行
INSERT INTO attendance ("store_code", "month", "should", "actual", "late", "leave_days", "abnormal") VALUES
  ('GZ001', '2026-12', 12, 11, 1, 1, 0),
  ('GZ002', '2026-12', 10, 10, 0, 0, 0),
  ('GZ003', '2026-12', 11, 10, 2, 1, 1),
  ('GZ006', '2026-12', 9, 8, 1, 1, 2);

-- bom_lines：8 行
INSERT INTO bom_lines ("bom_code", "material", "qty", "net_rate", "gross", "price", "amount") VALUES
  ('B001', '丝苗米', '220', '1.00', '220.0 g', '6.00 元/kg', '1.32'),
  ('B001', '广式腊肠', '45', '0.95', '47.4 g', '46.00 元/kg', '2.18'),
  ('B001', '五花腊肉', '35', '0.95', '36.8 g', '42.00 元/kg', '1.55'),
  ('B001', '菜心', '60', '0.80', '75.0 g', '5.00 元/kg', '0.38'),
  ('B001', '干香菇', '15', '0.85', '17.6 g', '30.00 元/kg', '0.53'),
  ('B001', '煲仔酱油', '15', '1.00', '15.0 ml', '9.00 元/L', '0.14'),
  ('B001', '花生油', '10', '1.00', '10.0 ml', '14.00 元/L', '0.14'),
  ('B001', '葱花', '5', '1.00', '5.0 g', '6.00 元/kg', '0.03');

-- boms：5 行
INSERT INTO boms ("code", "dish", "scope", "version", "cost", "rate", "effective", "status") VALUES
  ('B001', '腊味瓦煲饭', '集团版', 'v2', '6.27', '28.5', '2026-06-01', '生效'),
  ('B002', '香菇滑鸡瓦煲饭', '集团版', 'v1', '6.05', '27.5', '2026-01-01', '生效'),
  ('B003', '排骨煲仔饭', '集团版', 'v3', '7.12', '29.7', '2026-08-01', '生效'),
  ('B004', '腊味双拼煲仔饭', '门店版', 'v1', '8.40', '32.3', '2026-09-15', '待审批'),
  ('B005', '煲仔酱油（半成品）', '半成品', 'v2', '11.60', '-', '2026-03-01', '生效');

-- campaigns：4 行
INSERT INTO campaigns ("id", "name", "type", "period", "used", "revenue", "roi") VALUES
  (1, '双十二满减', '满减', '12-10 ~ 12-12', '1260', '42860.00', '3.4'),
  (2, '会员日 8 折', '会员价', '每周三', '860', '28420.00', '2.8'),
  (3, '新品尝鲜券', '券', '12-05 ~ 12-20', '420', '12600.00', '2.1'),
  (4, '美团团购套餐', '团购', '长期', '1860', '86420.00', '1.9');
SELECT setval(pg_get_serial_sequence('campaigns','id'), COALESCE((SELECT MAX(id) FROM campaigns), 1));

-- cleaning：5 行
INSERT INTO cleaning ("store_code", "week", "total", "done", "overdue", "rate") VALUES
  ('GZ001', '2026-W50', 24, 22, 1, '91.7'),
  ('GZ002', '2026-W50', 24, 24, 0, '100'),
  ('GZ003', '2026-W50', 24, 20, 2, '83.3'),
  ('GZ006', '2026-W50', 24, 17, 4, '70.8'),
  ('GZ011', '2026-W50', 24, 15, 6, '62.5');

-- contracts：6 行
INSERT INTO contracts ("id", "name", "store_code", "contract_end", "health_end", "status") VALUES
  (1, '陈晓', 'GZ001', '2027-04-11', '2027-01-20', '正常'),
  (2, '李敏', 'GZ001', '2026-12-31', '2026-12-28', '30 天内到期'),
  (3, '陈小燕', 'GZ001', '2027-02-17', '2026-12-21', '7 天内到期'),
  (4, '刘伟', 'GZ001', '2026-12-31', '2027-03-10', '30 天内到期'),
  (5, '周浩', 'GZ001', '2029-11-30', '2027-05-06', '正常'),
  (6, '黄敏', 'GZ002', '2027-03-19', '2026-12-05', '已过期');
SELECT setval(pg_get_serial_sequence('contracts','id'), COALESCE((SELECT MAX(id) FROM contracts), 1));

-- dishes：7 行
INSERT INTO dishes ("code", "name", "category", "price", "cost", "rate", "sales", "status", "has_bom") VALUES
  ('D001', '腊味瓦煲饭', '煲仔饭', '22.00', '6.27', '28.5', 3842, '在售', 1),
  ('D002', '香菇滑鸡瓦煲饭', '煲仔饭', '22.00', '6.05', '27.5', 3210, '在售', 1),
  ('D003', '排骨煲仔饭', '煲仔饭', '24.00', '7.12', '29.7', 2860, '在售', 1),
  ('D004', '腊味双拼煲仔饭', '煲仔饭', '26.00', '8.40', '32.3', 1960, '在售', 1),
  ('D005', '例汤', '汤类', '6.00', '1.32', '22.0', 4520, '在售', 1),
  ('D006', '可乐', '饮料', '5.00', '1.80', '36.0', 3180, '在售', 1),
  ('D007', '腊味炒饭', '炒饭', '20.00', '0.00', '0', 420, '在售', 0);

-- docs：6 行
INSERT INTO docs ("id", "title", "category", "version", "read_rate", "updated", "content") VALUES
  (1, '门店消防安全操作规范', '安全', 'v3', '96', '2026-11-20', '消防通道、灭火器、应急疏散要求'),
  (2, '食材留样与食安台账要求', '安全', 'v2', '92', '2026-11-18', '每餐留样 125g，冷藏 48 小时'),
  (3, '瓦煲饭出品标准（SOP 图解）', '产品', 'v5', '88', '2026-12-01', '米量、火候、出品时间'),
  (4, '12 月新品：腊味双拼煲仔饭', '产品', 'v1', '74', '2026-12-05', '新品配方与话术'),
  (5, '员工考勤与请假管理制度', '制度', 'v4', '100', '2026-10-08', '打卡、补卡、请假流程'),
  (6, '店长日周月工作清单', '管理', 'v2', '85', '2026-09-15', '日结、周盘、月度复盘');
SELECT setval(pg_get_serial_sequence('docs','id'), COALESCE((SELECT MAX(id) FROM docs), 1));

-- exams：5 行
INSERT INTO exams ("id", "name", "bank", "score", "result", "ts") VALUES
  (1, '李婷', '员工入职训练题库', 92, '通过', '2026-12-08 14:20'),
  (2, '周浩', '员工入职训练题库', 76, '未通过', '2026-12-08 15:05'),
  (3, '陈小燕', '门店运营服务训练题库', 88, '通过', '2026-12-06 10:12'),
  (4, '刘伟', '厨房生产训练题库', 96, '通过', '2026-12-05 16:40'),
  (5, '黄敏', '门店运营服务训练题库', 72, '未通过', '2026-12-04 11:30');
SELECT setval(pg_get_serial_sequence('exams','id'), COALESCE((SELECT MAX(id) FROM exams), 1));

-- expenses：5 行
INSERT INTO expenses ("id", "no", "store_code", "reason", "category", "amount", "status", "who", "ts") VALUES
  (1, 'FY2026120901', 'GZ001', '厨房排烟维修', '设备采购、维修', '806.00', 'PENDING', '陈晓', '2026-12-09'),
  (2, 'FY2026120801', 'GZ002', '门店海报制作', '营销宣传推广', '1200.00', 'PENDING', '李强', '2026-12-08'),
  (3, 'FY2026120701', 'GZ003', '清洁用品补货', '清洁用品', '326.00', 'APPROVED', '王芳', '2026-12-07'),
  (4, 'FY2026120601', 'GZ006', '员工节日福利', '员工福利', '2400.00', 'APPROVED', '刘伟', '2026-12-06'),
  (5, 'FY2026120501', 'GZ004', '快递物流费', '交通快递物流', '180.00', 'REJECTED', '周敏', '2026-12-05');
SELECT setval(pg_get_serial_sequence('expenses','id'), COALESCE((SELECT MAX(id) FROM expenses), 1));

-- inspections：5 行
INSERT INTO inspections ("id", "store_code", "type", "score", "issues", "status", "ts") VALUES
  (1, 'GZ001', 'QSC 月度巡检', 92, 2, '已完成', '2026-12-08'),
  (2, 'GZ002', 'QSC 月度巡检', 88, 3, '待复查', '2026-12-07'),
  (3, 'GZ006', '食安专项', 76, 6, '整改中', '2026-12-06'),
  (4, 'GZ011', 'QSC 月度巡检', 71, 8, '整改中', '2026-12-05'),
  (5, 'GZ003', '食安专项', 94, 1, '已完成', '2026-12-04');
SELECT setval(pg_get_serial_sequence('inspections','id'), COALESCE((SELECT MAX(id) FROM inspections), 1));

-- logs：6 行
INSERT INTO logs ("id", "ts", "who", "action", "target", "ip") VALUES
  (1, '2026-12-09 20:40', '陈晓', '提交营收日报', '天河店 12-09', '10.2.1.31'),
  (2, '2026-12-09 18:22', '张伟', '审批通过', '费用申请 FY2026120701', '10.2.0.8'),
  (3, '2026-12-09 16:05', '王磊', '分派采购订单', 'OD20261208003', '10.2.0.15'),
  (4, '2026-12-09 10:12', '李敏', '导出核算表', '天河店 2026-11', '10.2.0.22'),
  (5, '2026-12-08 16:20', '张伟', '修改业务参数', '门店允许负库存 → 关闭', '10.2.0.8'),
  (6, '2026-12-08 09:30', '陈晓', '审核盘点单', 'ST2026120801', '10.2.1.31');
SELECT setval(pg_get_serial_sequence('logs','id'), COALESCE((SELECT MAX(id) FROM logs), 1));

-- losses：3 行
INSERT INTO losses ("id", "ts", "product", "qty", "reason") VALUES
  (1, '2026-12-09 09:20', '煲仔酱油', '2.4', '灌装洒漏'),
  (2, '2026-12-08 15:10', '腌制排骨', '1.8', '切配损耗'),
  (3, '2026-12-08 11:05', '腊味料包', '6', '封口不良');
SELECT setval(pg_get_serial_sequence('losses','id'), COALESCE((SELECT MAX(id) FROM losses), 1));

-- materials：9 行
INSERT INTO materials ("id", "name", "category", "unit", "price", "safe_stock") VALUES
  ('M001', '丝苗米', '米面粮油', 'kg', '6.00', '150'),
  ('M002', '广式腊肠', '肉禽蛋', 'kg', '46.00', '25'),
  ('M003', '五花腊肉', '肉禽蛋', 'kg', '42.00', '20'),
  ('M004', '菜心', '蔬菜', 'kg', '5.00', '20'),
  ('M010', '干香菇', '干货', 'kg', '30.00', '10'),
  ('M020', '煲仔酱油', '调味', 'L', '9.00', '15'),
  ('M021', '花生油', '米面粮油', 'L', '14.00', '10'),
  ('M022', '葱花', '蔬菜', 'kg', '6.00', '3'),
  ('M030', '外卖打包盒', '包材', '个', '0.60', '3000');

-- members：5 行
INSERT INTO members ("id", "name", "phone", "level", "balance", "last_visit", "store_code") VALUES
  (1, '王芳', '138****6621', '金卡', '1280.00', '今天 12:20', 'GZ001'),
  (2, '李强', '139****3345', '银卡', '460.00', '昨天 19:05', 'GZ001'),
  (3, '周敏', '137****9082', '普卡', '128.00', '12-03', 'GZ002'),
  (4, '陈鹏', '136****4410', '金卡', '2180.00', '11-28', 'GZ003'),
  (5, '黄丽', '135****7723', '银卡', '860.00', '11-20', 'GZ004');
SELECT setval(pg_get_serial_sequence('members','id'), COALESCE((SELECT MAX(id) FROM members), 1));

-- messages：8 行
INSERT INTO messages ("id", "user_id", "title", "body", "tag", "tag_type", "is_read", "created_at") VALUES
  (1, 1, '费用申请已通过', '区域经理 张伟 · 10:24', '通过', 'ok', 0, NULL),
  (2, 1, '食材成本率超阈值', '昨日 31.2%，超目标 2.7 个点 · 08:05', '预警', 'bad', 0, NULL),
  (3, 1, '12 月新品培训已发布', '总部运营部 · 昨天', '通知', '', 0, NULL),
  (4, 1, '供应商已接单', '中央厨房 · 昨天 17:20', '接单', 'ok', 0, NULL),
  (5, 3, '新订单待接单', '天河店 · 6 个品项 · ¥1,674.00', '接单', 'warn', 0, NULL),
  (6, 3, '11 月对账单已生成', '应付 ¥42,860.00，差异 -320.00', '对账', 'blue', 0, NULL),
  (7, 3, '询价单待报价', '12 月中旬蔬菜询价 · 截止 12-10 18:00', '报价', 'warn', 0, NULL),
  (8, 3, '资质到期提醒', '农产品检验报告 12-31 到期', '资质', 'bad', 0, NULL);
SELECT setval(pg_get_serial_sequence('messages','id'), COALESCE((SELECT MAX(id) FROM messages), 1));

-- order_lines：9 行
INSERT INTO order_lines ("order_no", "material_id", "name", "spec", "qty", "price", "amount") VALUES
  ('OD20261209002', 'M001', '丝苗米', '25kg/袋', '6', '128.00', '768.00'),
  ('OD20261209002', 'M002', '广式腊肠', '1kg/包', '8', '46.00', '368.00'),
  ('OD20261209002', 'M003', '五花腊肉', '1kg/包', '5', '42.00', '210.00'),
  ('OD20261209002', 'M004', '菜心', '5kg/箱', '4', '35.00', '140.00'),
  ('OD20261209002', 'M020', '煲仔酱油', '5L/桶', '2', '58.00', '116.00'),
  ('OD20261209002', 'M030', '外卖打包盒', '100 个/包', '4', '18.00', '72.00'),
  ('OD20261209001', 'M010', '干香菇', '1kg/包', '3', '30.00', '90.00'),
  ('OD20261209001', 'M021', '花生油', '5L/桶', '2', '168.00', '336.00'),
  ('OD20261209001', 'M022', '葱花', '1kg/包', '10', '6.00', '60.00');

-- orders：7 行
INSERT INTO orders ("no", "store_code", "supplier_code", "status", "total", "items", "created_at", "expected_at", "erp_pushed", "remark") VALUES
  ('OD20261209002', 'GZ001', 'S001', 'PENDING_REVIEW', '1674.00', 6, '2026-12-09 21:08', '2026-12-10 09:00', 0, '本次不订：瓦煲'),
  ('OD20261209001', 'GZ001', 'S001', 'PENDING_REVIEW', '486.00', 3, '2026-12-09 16:40', '2026-12-10 09:00', 0, ''),
  ('OD20261208001', 'GZ001', 'S001', 'PENDING_RECEIPT', '2120.00', 8, '2026-12-08 17:20', '2026-12-09 09:00', 1, ''),
  ('OD20261208003', 'GZ002', 'S001', 'PENDING_RECEIPT', '2120.00', 8, '2026-12-08 17:20', '2026-12-09 09:00', 1, ''),
  ('OD20261208002', 'GZ003', 'S002', 'REVIEWING', '2340.00', 5, '2026-12-08 16:05', '2026-12-09 06:00', 0, ''),
  ('OD20261207004', 'GZ006', 'S001', 'PENDING_RECEIPT', '1420.00', 5, '2026-12-07 20:15', '2026-12-08 09:00', 1, ''),
  ('OD20261207002', 'GZ004', 'S001', 'COMPLETED', '1905.00', 7, '2026-12-07 19:30', '2026-12-08 09:00', 1, '');

-- params：8 行
INSERT INTO params ("key", "label", "value", "grp", "description") VALUES
  ('poApprove', '采购订单需区域经理审批', 1, '采购', '金额超过 5000 元时触发'),
  ('mustPlan', '订货必须选择订货方案', 1, '采购', '未选订货方案不能提交'),
  ('autoErp', '入库单自动生成 ERP 单据', 0, '采购', '关闭时需人工推送'),
  ('negativeStock', '门店允许负库存', 0, '库存', '开启后按最近进价暂估成本'),
  ('bomApprove', '成本卡变更需审批', 1, '商品', '门店版 BOM 变更走商品部审批'),
  ('revenueManual', '营收日报需手工确认', 1, '门店', 'POS 带出后仍需店长确认'),
  ('supplierRecon', '供应商可主动发起对账', 1, '财务', '关闭后仅采购方可发起'),
  ('stocktakeReview', '盘点差异超 5% 需复盘', 1, '库存', '触发二次盘点任务');

-- pnl_month：1 行
INSERT INTO pnl_month ("store_code", "month", "revenue", "cost", "expense", "labor") VALUES
  ('GZ001', '2026-11', '286420.00', '94630.00', '42248.00', '52000.00');

-- purchase_applies：2 行
INSERT INTO purchase_applies ("no", "store_code", "reason", "amount", "status", "ts") VALUES
  ('PA2026120901', 'GZ001', '厨房设备突发故障', '750.00', '待审批', '2026-12-09'),
  ('PA2026120801', 'GZ003', '临时补充一次性餐具', '320.00', '已通过', '2026-12-08');

-- purchase_plans：5 行
INSERT INTO purchase_plans ("no", "store_code", "items", "amount", "status", "ts") VALUES
  ('PP2026121001', 'GZ001', 6, '1674.00', '待审核', '2026-12-09 21:08'),
  ('PP2026121002', 'GZ002', 4, '1120.00', '待审核', '2026-12-09 18:30'),
  ('PP2026120901', 'GZ003', 8, '2480.00', '已审核', '2026-12-08 20:15'),
  ('PP2026120902', 'GZ006', 5, '1420.00', '已审核', '2026-12-08 19:40'),
  ('PP2026120801', 'GZ004', 3, '860.00', '已驳回', '2026-12-07 21:10');

-- questions：5 行
INSERT INTO questions ("id", "quiz_id", "q", "options", "answer") VALUES
  (1, 1, '腊味瓦煲饭一份的标准米量是多少？', '["150 g","220 g","300 g","250 g"]', 1),
  (2, 1, '从业人员健康证的有效期是多久？', '["半年","一年","两年","三年"]', 1),
  (3, 1, '顾客反映菜品中有异物，第一步应该怎么做？', '["先向顾客解释原因","立即道歉并撤下菜品，同时上报店长","请顾客自行挑出","等顾客离开再处理"]', 1),
  (4, 1, '餐饮单位食品留样应冷藏保存多少小时？', '["12 小时","24 小时","48 小时","72 小时"]', 2),
  (5, 1, '外卖订单即将超时，正确的处理方式是？', '["等平台自动处理","主动联系顾客说明并同步门店","直接取消订单","不做处理"]', 1);
SELECT setval(pg_get_serial_sequence('questions','id'), COALESCE((SELECT MAX(id) FROM questions), 1));

-- quizzes：4 行
INSERT INTO quizzes ("id", "name", "qcount", "scope", "updated") VALUES
  (1, '员工入职训练题库', 42, '入职必考', '2026-11-02'),
  (2, '门店运营服务训练题库', 88, '月度考核', '2026-12-01'),
  (3, '厨房生产训练题库', 56, '新品上市', '2026-11-20'),
  (4, '运营管理训练题库', 34, '店长晋升', '2026-10-15');
SELECT setval(pg_get_serial_sequence('quizzes','id'), COALESCE((SELECT MAX(id) FROM quizzes), 1));

-- quote_lines：6 行
INSERT INTO quote_lines ("quote_no", "name", "spec", "ref_price", "my_price") VALUES
  ('RFQ2026120901', '菜心', '5kg/箱', '35.00', ''),
  ('RFQ2026120901', '生菜', '5kg/箱', '28.00', ''),
  ('RFQ2026120901', '番茄', '10kg/箱', '62.00', ''),
  ('RFQ2026120901', '土豆', '20kg/袋', '76.00', ''),
  ('RFQ2026120901', '洋葱', '10kg/袋', '42.00', ''),
  ('RFQ2026120901', '生姜', '5kg/箱', '48.00', '');

-- quotes：3 行
INSERT INTO quotes ("no", "supplier_code", "title", "items", "deadline", "status") VALUES
  ('RFQ2026120901', 'S002', '12 月中旬蔬菜询价', 6, '2026-12-10 18:00', '待报价'),
  ('RFQ2026120801', 'S002', '腊味补货询价', 3, '2026-12-09 18:00', '已报价'),
  ('RFQ2026120501', 'S002', '包材年度询价', 8, '已截止', '已中标');

-- recons：4 行
INSERT INTO recons ("id", "supplier_code", "period", "payable", "diff", "status", "ts") VALUES
  (1, 'S001', '2026-11', '186420.00', '0.00', '待确认', '2026-12-05'),
  (2, 'S002', '2026-11', '42860.00', '-320.00', '有差异', '2026-12-04'),
  (3, 'S003', '2026-11', '28140.00', '0.00', '已确认', '2026-12-03'),
  (4, 'S004', '2026-11', '9260.00', '0.00', '已确认', '2026-12-02');
SELECT setval(pg_get_serial_sequence('recons','id'), COALESCE((SELECT MAX(id) FROM recons), 1));

-- revenues：2 行
INSERT INTO revenues ("store_code", "biz_date", "weather", "gross", "discount", "free", "net", "bills", "guests", "payments", "takeout", "remark", "status", "submitted_at") VALUES
  ('GZ001', '2026-12-10', 'CLOUDY', '9860.00', '880.00', '328.00', '8652.00', 98, 126, '[{"channel": "CASH", "amount": "1320.00"}, {"channel": "WECHAT", "amount": "3860.00"}, {"channel": "ALIPAY", "amount": "1120.00"}, {"channel": "MEITUAN_GROUP", "amount": "1240.00"}, {"channel": "DOUYIN_GROUP", "amount": "640.00"}, {"channel": "MEMBER_CARD", "amount": "472.00"}]', '[{"channel": "MEITUAN", "orders": 42, "amount": "1860.00"}, {"channel": "TAOBAO", "orders": 16, "amount": "748.00"}, {"channel": "JD", "orders": 5, "amount": "236.00"}]', '午市暴雨，堂食少约 15 单', 'SUBMITTED', '2026-12-10 21:30:00'),
  ('GZ001', '2026-12-09', 'CLOUDY', '9860.00', '880.00', '328.00', '9420.00', 98, 126, '[{"channel": "CASH", "amount": "1320.00"}, {"channel": "WECHAT", "amount": "3860.00"}, {"channel": "ALIPAY", "amount": "1120.00"}, {"channel": "MEITUAN_GROUP", "amount": "1240.00"}, {"channel": "DOUYIN_GROUP", "amount": "640.00"}, {"channel": "MEMBER_CARD", "amount": "472.00"}]', '[{"channel": "MEITUAN", "orders": 42, "amount": "1860.00"}, {"channel": "TAOBAO", "orders": 16, "amount": "748.00"}, {"channel": "JD", "orders": 5, "amount": "236.00"}]', '午市暴雨，堂食少约 15 单', 'SUBMITTED', '2026-12-09 21:30:00');

-- roles：6 行
INSERT INTO roles ("id", "name", "users", "scope", "perms") VALUES
  (1, '集团管理员', 2, '全部数据', '全部功能'),
  (2, '区域经理', 6, '本区域门店', '审批、查看、巡店'),
  (3, '采购员', 3, '采购与供应商', '分派、下单、询价'),
  (4, '商品部', 4, '菜品与 BOM', '成本卡、菜品上下架'),
  (5, '财务', 2, '全部财务数据', '对账、结算、核算表'),
  (6, '门店店长', 12, '本店', '订货、收货、填报、检查');
SELECT setval(pg_get_serial_sequence('roles','id'), COALESCE((SELECT MAX(id) FROM roles), 1));

-- schedules：4 行
INSERT INTO schedules ("store_code", "week", "people", "hours", "eff", "status") VALUES
  ('GZ001', '2026-W50', 12, '2496', '412', '已提交'),
  ('GZ002', '2026-W50', 10, '2080', '438', '已提交'),
  ('GZ003', '2026-W50', 11, '2288', '395', '待提交'),
  ('GZ006', '2026-W50', 9, '1872', '368', '待提交');

-- shipments：3 行
INSERT INTO shipments ("no", "to_store", "items", "status", "driver", "plate", "depart_at") VALUES
  ('SH2026120901', '天河店', 6, 'PENDING', '陈师傅', '粤A·12345', ''),
  ('SH2026120902', '越秀店', 8, 'IN_TRANSIT', '李师傅', '粤A·66888', '2026-12-09 07:40'),
  ('SH2026120903', '海珠店', 4, 'PENDING', '—', '', '');

-- srm_quals：4 行
INSERT INTO srm_quals ("id", "supplier_code", "name", "expire", "status", "file_id") VALUES
  (1, 'S002', '营业执照', '2028-05-20', '有效', ''),
  (2, 'S002', '食品经营许可证', '2027-03-15', '有效', ''),
  (3, 'S002', '农产品检验报告', '2026-12-31', '30 天内到期', ''),
  (4, 'S002', '开户许可证', '长期', '有效', '');
SELECT setval(pg_get_serial_sequence('srm_quals','id'), COALESCE((SELECT MAX(id) FROM srm_quals), 1));

-- srm_staff：3 行
INSERT INTO srm_staff ("code", "supplier_code", "name", "phone", "role", "status") VALUES
  ('U2001', 'S002', '王磊', '13800000003', '管理员', '在职'),
  ('U2002', 'S002', '李芳', '13812341234', '业务员', '在职'),
  ('U2003', 'S002', '陈强', '13856785678', '司机', '在职');

-- staff：7 行
INSERT INTO staff ("code", "name", "store_code", "role", "join_date", "status") VALUES
  ('E001', '陈晓', 'GZ001', '店长', '2023-04-12', '在职'),
  ('E002', '李敏', 'GZ001', '收银', '2024-06-01', '在职'),
  ('E003', '陈小燕', 'GZ001', '服务员', '2025-02-18', '在职'),
  ('E004', '刘伟', 'GZ001', '厨师', '2022-11-05', '在职'),
  ('E005', '周浩', 'GZ001', '厨工', '2026-12-01', '试用期'),
  ('E006', '黄敏', 'GZ002', '收银', '2024-03-20', '在职'),
  ('E007', '吴强', 'GZ006', '服务员', '2023-08-15', '离职');

-- stock_batches：4 行
INSERT INTO stock_batches ("id", "name", "batch", "qty", "expire", "status") VALUES
  (1, '煲仔酱油', 'B20261205', '86.0', '2026-12-20', '正常'),
  (2, '腌制排骨', 'B20261204', '12.0', '2026-12-12', '临期'),
  (3, '腊味料包', 'B20261203', '48.0', '2027-01-15', '正常'),
  (4, '高汤底', 'B20261202', '20.0', '2026-12-11', '临期');
SELECT setval(pg_get_serial_sequence('stock_batches','id'), COALESCE((SELECT MAX(id) FROM stock_batches), 1));

-- stocktakes：4 行
INSERT INTO stocktakes ("no", "store_code", "warehouse", "type", "diff", "status") VALUES
  ('ST2026120801', 'GZ001', '原料仓', '月度全盘', '-680.00', '待审核'),
  ('ST2026120802', 'GZ002', '原料仓', '循环盘点', '120.00', '已完成'),
  ('ST2026120701', 'GZ006', '原料仓', '月度全盘', '-2340.00', '差异待复盘'),
  ('ST2026120702', 'GZ003', '包材仓', '循环盘点', '0.00', '已完成');

-- stores：12 行
INSERT INTO stores ("code", "name", "region", "type", "manager", "seats", "status", "month_revenue", "cost_rate", "todo") VALUES
  ('GZ001', '天河店', '广州', '直营', '陈晓', 86, '营业中', '286420', '30.8', 5),
  ('GZ002', '越秀店', '广州', '直营', '李强', 72, '营业中', '254180', '31.5', 2),
  ('GZ003', '海珠店', '广州', '直营', '王芳', 90, '营业中', '241600', '29.9', 3),
  ('GZ004', '荔湾店', '广州', '直营', '周敏', 64, '营业中', '232050', '32.1', 1),
  ('GZ005', '白云店', '广州', '直营', '黄敏', 78, '营业中', '218760', '30.2', 0),
  ('GZ006', '番禺店', '广州', '加盟', '刘伟', 68, '营业中', '205430', '33.4', 4),
  ('GZ007', '花都店', '广州', '加盟', '陈鹏', 60, '营业中', '188920', '30.6', 1),
  ('GZ008', '增城店', '广州', '加盟', '张伟', 56, '营业中', '176300', '31.0', 0),
  ('GZ009', '黄埔店', '广州', '直营', '李婷', 62, '营业中', '169880', '29.7', 2),
  ('GZ010', '南沙店', '广州', '加盟', '周浩', 54, '营业中', '152400', '30.5', 0),
  ('GZ011', '从化店', '广州', '加盟', '吴强', 48, '营业中', '141260', '34.2', 6),
  ('FS001', '佛山南海店', '佛山', '直营', '林静', 70, '筹备中', '119220', '31.8', 0);

-- suppliers：5 行
INSERT INTO suppliers ("code", "name", "type", "settle", "credit_days", "score", "status") VALUES
  ('S001', '中央厨房', '内部', '月结 30 天', 30, 96, '合作中'),
  ('S002', '华南生鲜', '食材', '周结', 7, 88, '合作中'),
  ('S003', '顺发粮油', '粮油', '月结 15 天', 15, 92, '合作中'),
  ('S004', '粤包材', '包材', '现结', 0, 85, '合作中'),
  ('S005', '清源清洁', '易耗', '月结 30 天', 30, 79, '暂停');

-- todos：6 行
INSERT INTO todos ("id", "store_code", "grp", "title", "sub", "tag", "tag_type", "route", "due") VALUES
  (1, 'GZ001', '订货', '订货单 OD20261209002', '中央厨房 · 6 个品项 · ¥1,674.00', '待审核', 'warn', '/pages/order-list/order-list', '今日'),
  (2, 'GZ001', '订货', '到货单 RK20261209001', '中央厨房 · 预计 14:30 送达', '待收货', 'ok', '/pages/order-list/order-list', '今日'),
  (3, 'GZ001', '审批', '费用申请 · 厨房排烟维修', '陈小燕提交 · ¥806.00 · 昨天', '待审批', 'warn', '/pages/expense/expense', '3 个工作日'),
  (4, 'GZ001', '审批', '补卡申请 · 李婷', '12-08 下班漏打卡', '待审批', 'warn', '/pages/attendance/attendance', '今日'),
  (5, 'GZ001', '检查', '周清洁计划 · 后厨地面', '每周二 · 需拍照', '未完成', 'bad', '/pages/qc/qc', '22:00'),
  (6, 'GZ001', '人事', '陈小燕 · 健康证 12-21 到期', '还剩 12 天，需重新体检', '紧急', 'bad', '/pages/hr/hr', '提前 30 天');
SELECT setval(pg_get_serial_sequence('todos','id'), COALESCE((SELECT MAX(id) FROM todos), 1));

-- transfers：3 行
INSERT INTO transfers ("no", "from_wh", "to_wh", "items", "status", "ts") VALUES
  ('TR2026120901', '中央厨房', '天河店', 6, '在途', '2026-12-09 08:20'),
  ('TR2026120902', '中央厨房', '越秀店', 8, '已签收', '2026-12-09 07:40'),
  ('TR2026120801', '海珠店', '荔湾店', 2, '已签收', '2026-12-08 15:10');

-- users：8 行
INSERT INTO users ("id", "name", "phone", "password", "role", "store_code", "supplier_code") VALUES
  (1, '张伟', '13800000001', 'pbkdf2$120000$97fda884319896334f562a8de9b0c963$e1afdaeaf5d0508458b0a082d246fc0bf66a1753e6a20a44646c7d61d41867d3', 'HQ_ADMIN', NULL, NULL),
  (2, '陈晓', '13800000002', 'pbkdf2$120000$f5f3c73ddc57bb9a1a0cecde6305e9f4$9abbe6ba87c02fb3434eb627f1308c330ac1678d321c3810b2e263cd4e164076', 'STORE_MANAGER', 'GZ001', NULL),
  (3, '王磊', '13800000003', 'pbkdf2$120000$48a0b5f8ec5179a8f021bb2bf546e951$5d913263d883985f667b4231df1cb10e4af969f07a0e396e04fd5da0accd69a2', 'SRM_USER', NULL, 'S002'),
  (4, '周建国', '13800000004', 'pbkdf2$120000$2f18eb713a73f50bac51349015de5673$2f70048c229be0f31122186363bbe96bdad280b0de2bc79129c2aa6b75def324', 'FACTORY_MANAGER', NULL, NULL),
  (5, '王采购', '13800000005', 'pbkdf2$120000$7a9f0e57f97b042dac59cefac8465612$45d7f732f4b0a5e6a3355ed2ce6192b73d0d4261a0ed99d59b2749dd6b9f01b9', 'PURCHASER', NULL, NULL),
  (6, '陈商品', '13800000006', 'pbkdf2$120000$4c69cdfb6062dba17c87532b49956acd$c1df47fcab3141035b70d2f281d6f07f5caaccf083d52df9324367af3138dd19', 'MERCHANDISER', NULL, NULL),
  (7, '李财务', '13800000007', 'pbkdf2$120000$4cd788afc91ae423e4bf51f784961c63$f00efef77a05c46545a37632353186af73bc5e8d61fb5184744f7388026a5818', 'FINANCE', NULL, NULL),
  (8, '张区域', '13800000008', 'pbkdf2$120000$443399613ece56c70e709958206427b7$cde01239135301ac7d7b006d5c5d2c64d1c934e445ec6d1e5054d8a3744ad3fc', 'REGION_MANAGER', NULL, NULL);

-- vouchers：4 行
INSERT INTO vouchers ("period", "store_code", "vcount", "status", "ts") VALUES
  ('2026-11', 'GZ001', 86, '已结账', '2026-12-03 18:20'),
  ('2026-11', 'GZ002', 72, '已结账', '2026-12-03 18:05'),
  ('2026-11', 'GZ003', 78, '待结账', ''),
  ('2026-11', 'ALL', 842, '待结账', '');

-- wo_materials：6 行
INSERT INTO wo_materials ("wo_no", "name", "need_qty", "picked_qty", "unit") VALUES
  ('MO2026120901', '生抽', '72.0', '', 'L'),
  ('MO2026120901', '老抽', '24.0', '', 'L'),
  ('MO2026120901', '冰糖', '18.0', '', 'kg'),
  ('MO2026120901', '香料包', '6.0', '', 'kg'),
  ('MO2026120902', '猪肋排', '92.0', '', 'kg'),
  ('MO2026120902', '腌料', '8.0', '', 'kg');

-- workorders：4 行
INSERT INTO workorders ("no", "product", "qty", "unit", "status", "progress", "plan_at") VALUES
  ('MO2026120901', '煲仔酱油', '120.0', 'L', 'PENDING_PICK', 0, '2026-12-09 10:00'),
  ('MO2026120902', '腌制排骨', '80.0', 'kg', 'IN_PRODUCTION', 60, '2026-12-09 14:00'),
  ('MO2026120903', '腊味料包', '200.0', '包', 'COMPLETED', 100, '2026-12-09 09:00'),
  ('MO2026120904', '高汤底', '150.0', 'L', 'PENDING_PICK', 0, '2026-12-09 16:00');

COMMIT;
