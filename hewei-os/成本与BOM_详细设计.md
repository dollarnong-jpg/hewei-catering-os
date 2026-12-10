# 成本与 BOM 模块 · 详细设计

## 从配方到毛利、从理论到实际的完整实现方案

版本：V1.0　｜　日期：2026-12-09　｜　配套文档：《连锁中式餐饮一体化数字运营平台 · 总体设计与功能清单》第 4.6 章

---

## 0. 本篇定位

总体设计文档回答了"成本与 BOM 要做什么"，本篇回答"**怎么做才不会算错**"。

成本模块是整个系统里最容易"看起来能用、实际上算得不对"的部分。常见死法：

- BOM 用错单位（克当千克），成本差 1000 倍没人发现；
- 半成品成本用采购价而不是加工成本，菜品毛利虚高；
- 改了 BOM，历史月份的毛利跟着变，财务对不上账；
- 理论耗用和实际耗用的差异永远说不清，最后没人看；
- 盘点倒挤出来的"实际耗用"里混着上期错账，越滚越大。

所以本篇的重点不是功能罗列，而是**口径、算法、边界、校验**。

阅读建议：产品/业务看第 1～3、7～10 章；开发看第 3、4、11～13 章；测试看第 15～16 章。

---

## 1. 概念模型：一条链说清

整个模块只有两条链，交汇在"差异"上：

```
链条一（销售侧，回答"应该用多少"）
菜品档案 → BOM 配方 → 理论耗用 → 理论成本 → 菜品毛利
                ↑                    ↑
            成本卷算 ← 原料期间均价 ← 采购入库
                ↑
            半成品成本 ← 加工工单（领料 + 人工 + 能耗）

链条二（库存侧，回答"实际用了多少"）
期初库存 + 本期入库 − 期末盘点 = 实际耗用 → 差异分析 → 归因 → 改进

交汇点
实际耗用 − 理论耗用 = 差异（必须能解释，否则模块失去意义）
```

四个核心对象：

| 对象 | 定义 | 关键点 |
|---|---|---|
| **BOM** | 生产 1 个单位成品所需的各种投入及数量 | 有版本、有生效期、可多级嵌套 |
| **理论耗用** | 卖出去多少菜，按配方应该用掉多少料 | 由销量驱动，与库存无关 |
| **实际耗用** | 期初 + 入库 − 期末，实际用掉多少料 | 由盘点驱动，与销量无关 |
| **差异** | 实际 − 理论 | 必须能归因，否则模块没有价值 |

一句话：**BOM 决定"应该用多少"，盘点决定"实际用了多少"，差异解释"为什么不一样"。**

---

## 2. 十个关键设计决策

先把有争议的地方定下来，避免开发时各写各的。

| # | 决策 | 理由 | 代价 |
|---|---|---|---|
| D1 | BOM 行只存**净用量 + 净料率**，不存"损耗率" | 损耗率与盘点差异会重复计量同一份损耗，导致差异永远解释不平 | BOM 录入时要把毛料折算成净料 |
| D2 | 成本**双轨**：标准成本（日更，稳定）+ 实际成本（月结，真实） | 日报要当天出，但不能用波动的日均价；月报要对得上账 | 两套数，需要明确哪里用哪套 |
| D3 | 成本**按期间快照**，历史不回溯 | 否则改一次价，三个月前的毛利全变，财务无法审计 | 需要快照表和重算机制 |
| D4 | 理论耗用**日结预估、月结重算覆盖** | 日报当天可看，月报用期间均价修正 | 同一期间有两版数据，要标记版本 |
| D5 | 冲减模式**按菜品配置**，默认"主料理论冲减 + 辅料以盘计销" | 中式餐饮主料可标准化，油盐酱醋无法逐份计量 | 配置复杂，需要模板 |
| D6 | 套餐**展开到子菜品**，不为套餐单独建 BOM | 套餐本质是组合，单独建 BOM 会与子菜品重复维护 | POS 必须提供套餐明细 |
| D7 | 做法/规格用**增量 BOM**，不复制整份配方 | 10 个辣度 × 5 个份量 = 50 份 BOM，无法维护 | 计算时要做基础 BOM + 增量合并 |
| D8 | 半成品成本**优先取工单实际成本**，未结账时取标准成本 | 加工厂的真实成本只有月结后才知道 | 月中毛利是估算值 |
| D9 | 差异**必须归因**，未归因的进"待解释池"，月结前清零 | 没有归因的差异等于没有差异分析 | 需要店长/厂长操作，有推行阻力 |
| D10 | 瓦煲等**周转物不进菜品成本**，走押金与耗损 | 瓦煲是循环使用的资产，按份计入食材成本会虚高 | 需要单独的周转物台账 |

---

## 3. BOM 设计

### 3.1 BOM 的四种类型

| 类型 | target_type | 产出单位 | 用途 | 示例 |
|---|---|---|---|---|
| 菜品 BOM | 1 | 1 份 | 销售菜品，驱动理论耗用 | 腊味瓦煲饭 |
| 半成品 BOM | 2 | 1 kg / 1 份 | 中央厨房加工，可被菜品引用 | 煲仔酱油、腌制排骨 |
| 套餐 BOM | 3 | 1 套 | 组合销售，展开为子菜品 | 单人套餐 |
| 增量 BOM | 4 | — | 做法/规格的加减项 | 加辣、大份、加蛋 |

**不建的 BOM**：原料本身不需要 BOM；赠品若单独核算成本，建菜品 BOM 即可。

### 3.2 多级展开规则

```
腊味瓦煲饭（菜品 BOM）
├── 丝苗米            原料（叶子）
├── 腊肠              原料（叶子）
├── 煲仔酱油          半成品 ──▶ 生抽 60% + 老抽 20% + 冰糖 15% + 香料 5%
├── 青菜              原料
└── 花生油            原料
```

规则：

1. **最大 5 层**。超过 5 层的配方在餐饮场景里几乎不存在，限制层数可以防环、防性能问题。
2. **禁止循环引用**。A 引用 B，B 又引用 A，展开时用路径数组检测（见 12.1 SQL）。
3. **只有生效状态的 BOM 参与展开**（status = 生效，且业务日期落在生效区间内）。
4. **半成品可以被多个菜品引用**，成本按各自用量分摊。
5. **半成品本身也有库存**，理论耗用只穿透到最底层原料；半成品的理论产出由加工工单管理，不重复计算。

> 关键区分：**菜品卖出去 → 穿透到原料**；**半成品被生产 → 只算一层（领料）**。两者不要混。

### 3.3 净用量与净料率（为什么不做损耗率）

BOM 行只记两个数：

| 字段 | 含义 | 示例 |
|---|---|---|
| `qty` | 净用量，即进入菜品的可食用部分 | 腊肠 45 g |
| `net_rate` | 净料率 = 净料重量 / 毛料重量 | 0.95（腊肠解冻修边损耗 5%） |

计算毛料用量：

```
毛料用量 = 净用量 / 净料率
腊肠：45 / 0.95 = 47.37 g
```

**为什么不单独设"损耗率"字段**：如果 BOM 里写损耗率 5%，盘点时又出现 5% 的盘亏，这 5% 会被算两次——一次进了标准成本，一次进了差异。结果是"差异永远解释不平，而且看起来永远在亏"。

正确做法：

- 配方层面的**加工损耗**（切配、解冻）→ 用净料率吸收，进标准成本；
- 经营层面的**损耗**（变质、摔坏、过期、盘亏）→ 只在盘点差异里体现，单独归因。

两者物理上不重叠，账才对得上。

### 3.4 做法、规格与加料

一份"腊味瓦煲饭"可能有：标准 / 大份 / 加腊肠 / 少饭 / 免葱。

**不要复制整份 BOM。** 用增量 BOM：

| 基础 BOM | 增量项 | 类型 | 用量 |
|---|---|---|---|
| 腊味瓦煲饭 | 大份 | 增量 | 米 +80 g，腊肠 +15 g，腊肉 +10 g |
| 腊味瓦煲饭 | 加腊肠 | 增量 | 腊肠 +45 g |
| 腊味瓦煲饭 | 免葱 | 扣减 | 葱花 −5 g |

计算顺序：

```
最终用量(物料) = 基础 BOM 用量 + Σ 命中的增量 BOM 用量
若结果为负，按 0 处理并记录告警
```

实现建议：把增量 BOM 与基础 BOM **合并成一张宽表视图** `v_dish_bom_effective`，下游算法只认这张表，不关心是基础还是增量。

### 3.5 版本与生效期

```
md_bom(version=1, effective_from=2026-01-01, effective_to=2026-05-31)
md_bom(version=2, effective_from=2026-06-01, effective_to=NULL)
```

规则：

1. **同一 target + scope 在同一日期只能有一个生效版本**（数据库唯一约束 + 应用层校验）。
2. 新版本生效日之前的理论耗用**永不重算**。
3. 修改已生效的 BOM 必须"另存为新版本"，不允许原地改。
4. 版本对比要能看到"改了什么、成本变了多少"（见 13.3）。

### 3.6 集团版与门店版

| scope | 含义 | 优先级 |
|---|---|---|
| 1 | 集团统一配方 | 最低 |
| 2 | 品牌配方（同一品牌可微调） | 中 |
| 3 | 门店配方（单店特殊做法） | 最高 |

取值规则：**就近覆盖**——先找门店版，没有再找品牌版，再没有用集团版。

门店版的存在意义：加盟店用不同供应商、不同规格的原料（比如本地腊肠 vs 总部腊肠），配方用量要调整。

**代价**：门店版会让横向对比失真。所以：

- 门店版必须审批；
- 报表默认按"集团版成本"对比，另提供"门店实际成本"视图；
- 门店版数量纳入商品部考核（超过 10% 门店自建配方要复盘）。

### 3.7 套餐

套餐不建 BOM，建**套餐组成表**：

| 套餐 | 子菜品 | 数量 | 是否可选 |
|---|---|---|---|
| 单人套餐A | 腊味瓦煲饭 | 1 | 否 |
| 单人套餐A | 例汤 | 1 | 否 |
| 单人套餐A | 饮料 | 1 | 是（可乐/雪碧/柠檬茶） |

理论耗用：

```
套餐销量 × 子菜品数量 → 子菜品销量 → 各自的 BOM
```

可选品必须由 POS 提供实际选择结果。若 POS 只给"套餐A × 1"而不给子项，则：

- 方案一：按默认子项冲减（最常用，误差可接受）；
- 方案二：按历史选择比例分摊（更准，但复杂）；
- **方案三（推荐）**：要求 POS 导出套餐明细，导出不了的进"待处理"，人工补录。

### 3.8 BOM 校验规则（保存时强制执行）

| 校验 | 规则 | 级别 |
|---|---|---|
| 单位一致性 | BOM 行单位必须能换算到物料基本单位 | 阻断 |
| 净料率范围 | 0 < net_rate ≤ 1 | 阻断 |
| 循环引用 | 展开路径中出现重复物料 | 阻断 |
| 层级 | ≤ 5 层 | 阻断 |
| 用量合理性 | 单份用量 > 物料单份上限（可配置，如米 > 500g） | 警告 |
| 成本异常 | 单份成本 > 售价 × 阈值（如 60%） | 警告 |
| 必填主料 | 菜品必须有至少一个"主料"行 | 警告 |
| 半成品状态 | 引用的半成品 BOM 必须生效 | 阻断 |
| 重复行 | 同一 BOM 内同一物料只能出现一次 | 警告（自动合并） |

---

## 4. 成本计算

### 4.1 成本要素

菜品总成本 = 原料成本 + 包材成本 + 半成品成本（已含其原料）

| 要素 | 来源 | 说明 |
|---|---|---|
| 原料成本 | 叶子物料用量 × 物料单价 | 单价来自成本快照 |
| 包材成本 | 打包盒、餐具、纸巾等 | 仅外卖渠道计入，堂食不计 |
| 半成品成本 | 半成品用量 × 半成品单位成本 | 来自加工工单或标准成本 |

**不计入菜品成本**：人工、房租、水电、平台佣金。这些进门店核算表的费用段，不进毛利率——否则毛利率会和行业口径对不上。

### 4.2 成本卷算算法

自底向上，按层级倒序计算：

```
第 1 步：算叶子物料单价（来自 cost_price_snapshot）
第 2 步：算第 N 层（最深层）半成品的单位成本
        半成品单位成本 = Σ(子项毛用量 × 子项单价) / 产出数量
第 3 步：把第 N 层结果作为第 N-1 层的"物料单价"，继续往上
第 4 步：算菜品成本 = Σ(毛用量 × 单价)，含半成品
```

伪代码：

```python
def roll_up_cost(bom_id, period):
    bom = load_bom(bom_id)
    total = Decimal('0')
    for line in bom.lines:
        price = get_unit_price(line.material_id, period)   # 叶子取快照
        if line.material.is_semi:
            price = get_semi_cost(line.material_id, period)  # 半成品递归
        gross_qty = line.qty / line.net_rate
        total += gross_qty * price
    return (total / bom.output_qty).quantize(Decimal('0.0001'))
```

**缓存**：`cost_dish_cost` 表按 (菜品, 规格, 期间, 成本版本) 存结果，避免每次查询都递归。卷算只在以下时机触发：

- 月结；
- BOM 变更生效；
- 原料价格快照更新；
- 手工"重算成本"。

### 4.3 双轨成本：标准成本 vs 实际成本

| 维度 | 标准成本 | 实际成本 |
|---|---|---|
| 价格来源 | 标准价（年度/半年度核定） | 期间移动加权均价 |
| 半成品 | 标准 BOM + 标准价 | 工单实际归集 |
| 更新频率 | 季度/半年 | 每月 |
| 用途 | 日常毛利看板、菜品定价、跨店对比 | 月末核算、财务报表、成本率考核 |
| 稳定性 | 高（不会因为一次囤货就跳） | 低（受采购价波动影响） |
| 谁看 | 店长、运营、商品部 | 财务、老板 |

**为什么必须双轨**：某天采购了一批便宜猪肉，日均价立刻下降，所有猪肉菜品的毛利当天全部变好看——这是假象，因为库存里还有高价肉。标准成本屏蔽这种噪音，实际成本负责还原真相。

**价差的定义**（只有双轨才有意义）：

```
价差影响 = 实际成本 − 标准成本（在用同样的用量口径下）
量差影响 = 实际用量 − 理论用量
```

### 4.4 成本快照与重算

```sql
-- 期间价格快照（月结生成）
cost_price_snapshot(
  tenant_id, period, material_id,
  avg_price,        -- 期间移动加权均价
  std_price,        -- 标准价
  begin_qty, in_qty, out_qty, end_qty,
  calc_at
)
```

**快照一旦生成不可修改**。要改只能"作废重算"，并留痕（谁、何时、为什么）。

重算的影响范围：

| 触发 | 影响 | 是否允许 |
|---|---|---|
| 补录上月入库单 | 上月均价变化 | 允许，需重新月结 |
| 修改 BOM | 生效日之后的理论耗用 | 允许，只重算生效日之后 |
| 调价单（价格调整单） | 指定期间的均价 | 允许，走审批 |
| 修改已月结期间的盘点 | 实际耗用 | 需反月结，强审批 |

### 4.5 精度与舍入

| 对象 | 精度 | 舍入 |
|---|---|---|
| 数量 | decimal(18,4) | 四舍五入 |
| 单价 | decimal(18,6) | 四舍五入 |
| 金额 | decimal(18,2) | 四舍五入 |
| 成本率 | 百分比 2 位小数 | 四舍五入 |
| 净料率 | decimal(7,4) | 四舍五入 |

**原则：先乘后舍，只在最终金额舍入。** 中间步骤保留 6 位小数，避免"分位误差累积成大数"。所有金额计算用 Decimal，禁止用 float。

---

## 5. 理论耗用

### 5.1 计算公式

```
某日某物料的理论耗用
= Σ(菜品销量 × 单份毛用量)
= Σ(销量 × 净用量 / 净料率)
```

按菜品看：

```
菜品理论成本 = Σ(毛用量 × 物料单价)
```

### 5.2 特殊业务处理

| 业务 | 处理方式 | 注意 |
|---|---|---|
| 正常销售 | 按 BOM 冲减 | 基准 |
| 套餐 | 展开子菜品后冲减 | 需要 POS 明细 |
| 赠菜 | 冲减，但收入为 0，成本进"赠送成本" | 不计入菜品毛利，单列 |
| 员工餐 | 用单独单据（员工餐单），不冲减收入 | 按 BOM 或按人天标准 |
| 退菜 | 负销量，反向冲减 | **必须同时确认菜品是否报废** |
| 试菜/研发 | 单独单据 | 进研发费用 |
| 沽清后补做 | 正常冲减 | — |
| 替代料（A 料用 B 料） | 按实际用料冲减，标记"串料" | 需要领料或报损单支持 |
| 菜品无 BOM | **不冲减**，进"未冲减清单" | 必须告警，否则成本虚低 |
| 菜品未映射 | 不进理论耗用，进"待映射池" | 阻断日报完整性 |

**退菜的坑**：顾客退了一份菜，如果厨房把菜倒掉了，那是"退菜 + 报损"两件事；如果没倒，重新卖给别人，那是"退菜 + 未报废"。系统必须能区分，否则差异分析永远差一份菜。

建议：退菜单增加字段 `是否报废`（是/否/部分），选"是"时自动生成报损单。

### 5.3 数据完整性闸门

日报生成前必须通过三道检查，否则日报标记"数据不完整"：

| 闸门 | 检查 | 不通过的处理 |
|---|---|---|
| G1 菜品映射 | 当日有销量的菜品是否都有内部菜品 ID | 列出未映射清单，该部分销量不计入理论耗用 |
| G2 BOM 完整性 | 当日有销量的菜品是否都有生效 BOM | 列出缺 BOM 清单，成本按 0 计并告警 |
| G3 单据完整性 | 当日是否有未审核的入库/出库/报损单 | 提示"先审单再出日报" |

**为什么要有闸门**：一个未映射的菜品，会让当天成本凭空少一块，毛利凭空高一块。如果没人发现，店长会以为生意很好。

---

## 6. 实际耗用与盘点

### 6.1 倒挤公式

```
实际耗用 = 期初库存 + 本期入库 − 期末库存
```

按物料、按期间（月）计算。注意：

- **期初 = 上期期末**，必须衔接，不能断档；
- 入库包含：采购入库、调拨入库、加工入库、盘盈入库、退货入库；
- 出库不参与倒挤（出库本身就是耗用或调拨，调拨要按仓库分开算）。

### 6.2 三方对比盘点法（核心方法）

普通盘点是"账面 vs 实盘"两方对比，只能算出盘盈盘亏。**三方对比**多了一个"理论应存"，才能真正定位问题：

```
理论应存 = 期初 + 入库 − 理论耗用
账存     = 系统账面库存
实盘     = 实际清点数量

差异 A（账实差异）= 实盘 − 账存        → 盘盈/盘亏（记账错误、漏单）
差异 B（冲减差异）= 账存 − 理论应存    → 冲减是否准确（BOM、销量、冲减规则）
差异 C（真实损耗）= 实盘 − 理论应存    → 真实损耗（A + B 的合计结果）
```

举例：腊肠期初 10 kg，本月入库 30 kg，卖出 600 份 × 47.37 g = 28.42 kg（理论），账存应为 11.58 kg，实盘 10.9 kg。

| 指标 | 数值 | 解读 |
|---|---|---|
| 理论应存 | 11.58 kg | 按配方应该剩这么多 |
| 账存 | 11.60 kg | 系统账面（含 0.02 的历史尾差） |
| 实盘 | 10.90 kg | 实际清点 |
| 差异 A | −0.70 kg | 账实差：可能漏记出库 |
| 差异 B | +0.02 kg | 冲减基本准确 |
| 差异 C | −0.68 kg | 真实少了 0.68 kg，需归因 |

**盘点单必须三列都显示**，只显示两列等于放弃了最有价值的信息。

### 6.3 以盘计销

```
本期耗用 = 期初 + 入库 − 期末实盘
```

适用于：油、盐、酱、醋、香料等无法逐份计量的辅料，以及小规模门店。

局限：

- 期间内看不到实时库存（只有盘点后才知道）；
- 盘点误差会全部计入本期耗用；
- 跨期调整困难（本期盘多了，下期就少）。

**建议**：以盘计销只用于辅料；主料一律理论冲减。混合模式通过菜品/物料维度的 `deduct_mode` 配置。

---

## 7. 三种冲减模式

| 模式 | 触发时点 | 库存影响 | 适用 | 风险 |
|---|---|---|---|---|
| **理论冲减** | 销售完成（POS 回传） | 实时扣减，按 BOM | 主料、标准化菜品 | BOM 不准则库存失真 |
| **实际冲减** | 领用/报损时 | 按实际领用扣减 | 档口、自助、称重售卖 | 需要领料动作，门店嫌麻烦 |
| **以盘计销** | 盘点时 | 按盘点倒推 | 辅料、调料 | 期间无实时库存 |

配置维度：菜品级 > 品类级 > 门店级 > 品牌级（就近覆盖）。

推荐默认值：

| 物料类型 | 冲减模式 |
|---|---|
| 主料（肉、菜、米、面） | 理论冲减 |
| 辅料（油盐酱醋、香料） | 以盘计销 |
| 包材（盒、袋、餐具） | 理论冲减（按外卖单量） |
| 酒水饮料 | 理论冲减（按瓶/罐） |
| 周转物（瓦煲） | 不冲减，走押金台账 |

---

## 8. 差异分析

### 8.1 三种差异

| 差异 | 公式 | 含义 |
|---|---|---|
| 量差 | (实际用量 − 理论用量) × 标准价 | 用多了还是用少了 |
| 价差 | (实际价 − 标准价) × 实际用量 | 买贵了还是买便宜了 |
| 结构差 | BOM 变更导致的成本变化 | 配方改了 |

注意：如果理论和实际都用期间均价，价差恒为 0。价差只在**标准成本 vs 实际成本**对比时才有意义。

### 8.2 差异归因决策树

```
差异 > 0（实际比理论多用了）
├── 该物料有报损单？ ──是──▶ L01 报损损耗
├── 该物料有退菜报废？ ─是──▶ L02 退菜未回库
├── 该菜品无 BOM？ ────是──▶ L03 未冲减
├── 该物料有替代用料？ ─是──▶ L04 串料
├── 有赠送/员工餐？ ───是──▶ L05 赠送与员工餐
├── 盘点差异大？ ──────是──▶ L06 盘亏/记账错误
├── 称重类物料？ ──────是──▶ L07 计量误差
└── 以上都不是 ──────────▶ L08 待查（BOM 不准或管理损耗）

差异 < 0（实际比理论少用了）
├── 菜品未映射/漏单？ ──是──▶ L09 销售数据缺失
├── 期初盘点偏高？ ────是──▶ L10 上期盘点误差
├── 有调拨未记录？ ────是──▶ L11 调拨漏记
└── 以上都不是 ──────────▶ L08 待查
```

### 8.3 归因码表

| 码 | 名称 | 责任方 | 是否计入门店考核 |
|---|---|---|---|
| L01 | 报损损耗 | 门店 | 是 |
| L02 | 退菜未回库 | 门店 | 是 |
| L03 | 未冲减（无 BOM/未映射） | 商品部/IT | 否 |
| L04 | 串料（替代用料） | 门店/厨师 | 部分 |
| L05 | 赠送与员工餐 | 门店（需单据） | 是（超标准部分） |
| L06 | 盘亏/记账错误 | 门店/仓管 | 是 |
| L07 | 计量误差 | 门店/设备 | 否（需校准） |
| L08 | 待查 | 待定 | 否 |
| L09 | 销售数据缺失 | IT/POS | 否 |
| L10 | 上期盘点误差 | 门店 | 否（已在上期） |
| L11 | 调拨漏记 | 门店/总部 | 否 |

**"是否计入考核"这一列是关键**。如果不区分责任，门店会把系统错误、BOM 错误都算成自己的损耗，最后没人愿意用。

### 8.4 阈值与预警

| 场景 | 阈值（可配置） | 动作 |
|---|---|---|
| 单品差异率 | > 5% 且金额 > 500 元 | 推送店长说明原因 |
| 门店整体差异率 | > 3% | 推送区域经理 |
| 菜品无 BOM 且有销量 | 销量 > 10 份/日 | 推送商品部 |
| 菜品成本率 | > 售价 × 60% | 推送商品部 + 财务 |
| 成本率环比 | 上升 > 2 个百分点 | 预警 |
| 未归因差异占比 | > 30% | 月结阻断 |

---

## 9. 加工厂成本

### 9.1 工单成本归集

```
工单总成本 = 领料成本 + 人工 + 能耗 + 制造费用分摊
产成品单位成本 = (工单总成本 − 副产物分摊) / 合格品数量
```

| 成本项 | 来源 | 分摊方式 |
|---|---|---|
| 领料成本 | 领料单 × 期间均价 | 直接归集 |
| 人工 | 工时 × 小时工资率 | 按工单工时 |
| 能耗 | 抄表/分摊 | 按产量或工时 |
| 制造费用 | 折旧、维修、辅料 | 按产量分摊（可配置） |
| 副产物 | 边角料、老汤 | 按售价比例冲减主产品成本 |

### 9.2 得率与损耗

```
标准得率 = BOM 产出数量 / BOM 投料数量
实际得率 = 实际产出数量 / 实际投料数量
得率差异 = 实际得率 − 标准得率
```

得率差异是加工厂的核心指标。得率下降 1%，一个月可能就是几万块。

**注意**：得率差异已经包含了加工损耗，不要再在 BOM 里设损耗率（见 D1）。

### 9.3 半成品成本的时点问题

加工厂月结后才有实际成本，但门店每天都在卖含半成品的菜。处理方式：

| 时段 | 半成品成本取值 |
|---|---|
| 月中（1 日～月结前） | 上月实际成本（若无则标准成本） |
| 月结后 | 本月实际成本，重算当月菜品成本 |

这就是 D8 的代价：月中毛利是估算值，月结后可能小幅修正。**必须在报表上标注"预估"或"已结算"**。

---

## 10. 周转物：瓦煲与押金

散见的"瓦煲耗损个数""退还瓦煲 3.5"说明瓦煲是**周转物**，不是一次性包材。处理方式与普通物料完全不同。

### 10.1 业务模型

```
总部采购瓦煲 → 入库（周转仓）→ 调拨门店 → 随外卖发出（收押金 3.5 元/个）
   → 顾客归还 → 门店回收 → 清洗消毒 → 再次使用
   → 未归还/破损 → 耗损 → 计入门店费用
```

### 10.2 数据模型

| 表 | 作用 |
|---|---|
| `md_material`（type = 周转物） | 瓦煲档案，不计入菜品 BOM |
| `turnover_ledger` | 周转物台账：发出、回收、在途、在客、报损 |
| `turnover_deposit` | 押金台账：收、退、未退金额 |
| `turnover_loss` | 耗损单：破损、丢失、未归还 |

### 10.3 关键指标

| 指标 | 公式 | 用途 |
|---|---|---|
| 瓦煲耗损率 | 耗损个数 / 发出个数 | 门店管理质量 |
| 押金未退余额 | Σ 收押金 − Σ 退押金 | 负债科目，需与财务对账 |
| 周转天数 | 平均在客数量 / 日均发出 | 采购计划依据 |
| 单店耗损成本 | 耗损个数 × 单位成本 | 计入门店费用 |

**为什么不进菜品成本**：瓦煲成本 3.5 元，一份饭卖 28 元，如果按份计入，成本率立刻多 12.5 个百分点，而且与实际（瓦煲可循环使用几十次）严重不符。正确做法是把"耗损"作为期间费用，按门店归集。

---

## 11. 数据结构（DDL）

### 11.1 BOM

```sql
CREATE TABLE md_bom (
  id              BIGINT PRIMARY KEY,
  tenant_id       BIGINT       NOT NULL,
  bom_code        VARCHAR(64)  NOT NULL,
  bom_name        VARCHAR(128) NOT NULL,
  target_type     TINYINT      NOT NULL,  -- 1菜品 2半成品 3套餐 4增量
  target_id       BIGINT       NOT NULL,
  spec_id         BIGINT       NOT NULL DEFAULT 0, -- 做法/规格，0=标准
  output_qty      DECIMAL(18,4) NOT NULL DEFAULT 1,
  output_unit_id  BIGINT       NOT NULL,
  scope           TINYINT      NOT NULL DEFAULT 1, -- 1集团 2品牌 3门店
  scope_id        BIGINT       NOT NULL DEFAULT 0,
  version         INT          NOT NULL DEFAULT 1,
  status          TINYINT      NOT NULL DEFAULT 0, -- 0草稿 1生效 2停用
  effective_from  DATE         NOT NULL,
  effective_to    DATE         NULL,
  remark          VARCHAR(500) NULL,
  created_by      BIGINT, created_at DATETIME, updated_by BIGINT, updated_at DATETIME,
  UNIQUE KEY uk_bom (tenant_id, target_type, target_id, spec_id, scope, scope_id, version),
  KEY idx_bom_effective (tenant_id, target_type, target_id, status, effective_from)
);

CREATE TABLE md_bom_line (
  id            BIGINT PRIMARY KEY,
  bom_id        BIGINT       NOT NULL,
  seq           INT          NOT NULL DEFAULT 1,
  line_type     TINYINT      NOT NULL DEFAULT 1, -- 1原料 2半成品 3包材
  material_id   BIGINT       NOT NULL,
  qty           DECIMAL(18,4) NOT NULL,          -- 净用量
  unit_id       BIGINT       NOT NULL,
  net_rate      DECIMAL(7,4) NOT NULL DEFAULT 1, -- 净料率 0~1
  is_main       TINYINT      NOT NULL DEFAULT 0, -- 是否主料
  allow_sub     TINYINT      NOT NULL DEFAULT 0, -- 是否允许替代
  remark        VARCHAR(200) NULL,
  KEY idx_bom_line (bom_id),
  KEY idx_bom_material (material_id)
);
```

### 11.2 套餐组成

```sql
CREATE TABLE md_combo_item (
  id          BIGINT PRIMARY KEY,
  combo_id    BIGINT NOT NULL,      -- 套餐菜品ID
  dish_id     BIGINT NOT NULL,      -- 子菜品ID
  spec_id     BIGINT NOT NULL DEFAULT 0,
  qty         DECIMAL(18,4) NOT NULL DEFAULT 1,
  optional    TINYINT NOT NULL DEFAULT 0,
  default_flag TINYINT NOT NULL DEFAULT 0,
  KEY idx_combo (combo_id)
);
```

### 11.3 成本快照与成本卡

```sql
CREATE TABLE cost_price_snapshot (
  id           BIGINT PRIMARY KEY,
  tenant_id    BIGINT NOT NULL,
  period       CHAR(7) NOT NULL,        -- 2026-11
  material_id  BIGINT NOT NULL,
  avg_price    DECIMAL(18,6) NOT NULL,  -- 期间移动加权均价
  std_price    DECIMAL(18,6) NULL,      -- 标准价
  begin_qty    DECIMAL(18,4), in_qty DECIMAL(18,4),
  out_qty      DECIMAL(18,4), end_qty DECIMAL(18,4),
  calc_at      DATETIME NOT NULL,
  UNIQUE KEY uk_snap (tenant_id, period, material_id)
);

CREATE TABLE cost_dish_cost (
  id            BIGINT PRIMARY KEY,
  tenant_id     BIGINT NOT NULL,
  store_id      BIGINT NOT NULL DEFAULT 0, -- 0=集团统一成本
  dish_id       BIGINT NOT NULL,
  spec_id       BIGINT NOT NULL DEFAULT 0,
  period        CHAR(7) NOT NULL,
  calc_type     TINYINT NOT NULL,          -- 1标准 2实际
  material_cost DECIMAL(18,4) NOT NULL,
  package_cost  DECIMAL(18,4) NOT NULL DEFAULT 0,
  total_cost    DECIMAL(18,4) NOT NULL,
  bom_version   INT NOT NULL,
  calc_at       DATETIME NOT NULL,
  UNIQUE KEY uk_dish_cost (tenant_id, store_id, dish_id, spec_id, period, calc_type)
);
```

### 11.4 理论耗用与差异

```sql
CREATE TABLE cost_theory_usage (
  id           BIGINT PRIMARY KEY,
  tenant_id    BIGINT NOT NULL,
  store_id     BIGINT NOT NULL,
  biz_date     DATE   NOT NULL,
  period       CHAR(7) NOT NULL,
  calc_batch   VARCHAR(32) NOT NULL,      -- 重算批次
  calc_type    TINYINT NOT NULL,          -- 1预估(日) 2正式(月)
  dish_id      BIGINT NOT NULL,
  spec_id      BIGINT NOT NULL DEFAULT 0,
  qty_sold     DECIMAL(18,4) NOT NULL,
  material_id  BIGINT NOT NULL,
  qty_theory   DECIMAL(18,4) NOT NULL,
  unit_price   DECIMAL(18,6) NOT NULL,
  amount       DECIMAL(18,4) NOT NULL,
  KEY idx_tu (tenant_id, store_id, period, material_id),
  KEY idx_tu_dish (tenant_id, store_id, biz_date, dish_id)
);

CREATE TABLE cost_actual_usage (
  id           BIGINT PRIMARY KEY,
  tenant_id    BIGINT NOT NULL,
  store_id     BIGINT NOT NULL,
  warehouse_id BIGINT NOT NULL,
  period       CHAR(7) NOT NULL,
  material_id  BIGINT NOT NULL,
  begin_qty    DECIMAL(18,4) NOT NULL,
  in_qty       DECIMAL(18,4) NOT NULL,
  end_qty      DECIMAL(18,4) NOT NULL,
  actual_qty   DECIMAL(18,4) NOT NULL,    -- begin + in - end
  avg_price    DECIMAL(18,6) NOT NULL,
  amount       DECIMAL(18,4) NOT NULL,
  UNIQUE KEY uk_au (tenant_id, store_id, warehouse_id, period, material_id)
);

CREATE TABLE cost_variance (
  id            BIGINT PRIMARY KEY,
  tenant_id     BIGINT NOT NULL,
  store_id      BIGINT NOT NULL,
  period        CHAR(7) NOT NULL,
  material_id   BIGINT NOT NULL,
  theory_qty    DECIMAL(18,4) NOT NULL,
  actual_qty    DECIMAL(18,4) NOT NULL,
  diff_qty      DECIMAL(18,4) NOT NULL,
  diff_amount   DECIMAL(18,4) NOT NULL,
  diff_rate     DECIMAL(9,4),
  reason_code   VARCHAR(16) NULL,
  reason_desc   VARCHAR(500) NULL,
  owner_id      BIGINT NULL,
  status        TINYINT NOT NULL DEFAULT 0, -- 0待归因 1已归因 2已确认
  KEY idx_var (tenant_id, store_id, period, status)
);
```

---

## 12. 核心 SQL 与算法

### 12.1 BOM 递归展开（防环、算毛用量）

```sql
WITH RECURSIVE bom_expand AS (
  SELECT
    l.material_id,
    (l.qty / b.output_qty)                       AS qty_net,
    l.net_rate                                   AS net_rate_acc,
    ARRAY[l.material_id]                         AS path,
    1                                            AS lvl
  FROM md_bom b
  JOIN md_bom_line l ON l.bom_id = b.id
  WHERE b.id = :bom_id

  UNION ALL

  SELECT
    l2.material_id,
    e.qty_net * l2.qty / b2.output_qty,
    e.net_rate_acc * l2.net_rate,
    e.path || l2.material_id,
    e.lvl + 1
  FROM bom_expand e
  JOIN md_bom b2
    ON b2.target_type = 2
   AND b2.target_id  = e.material_id
   AND b2.status     = 1
   AND :biz_date BETWEEN b2.effective_from
                     AND COALESCE(b2.effective_to, DATE '9999-12-31')
  JOIN md_bom_line l2 ON l2.bom_id = b2.id
  WHERE e.lvl < 5
    AND NOT (l2.material_id = ANY(e.path))   -- 防环
)
SELECT
  material_id,
  SUM(qty_net / NULLIF(net_rate_acc, 0)) AS gross_qty
FROM bom_expand e
WHERE NOT EXISTS (                          -- 只取叶子节点
  SELECT 1 FROM md_bom sb
  WHERE sb.target_type = 2 AND sb.target_id = e.material_id
    AND sb.status = 1
    AND :biz_date BETWEEN sb.effective_from
                      AND COALESCE(sb.effective_to, DATE '9999-12-31')
)
GROUP BY material_id;
```

### 12.2 理论耗用生成

```sql
INSERT INTO cost_theory_usage
  (tenant_id, store_id, biz_date, period, calc_batch, calc_type,
   dish_id, spec_id, qty_sold, material_id, qty_theory, unit_price, amount)
SELECT
  s.tenant_id,
  s.store_id,
  s.biz_date,
  TO_CHAR(s.biz_date, 'YYYY-MM'),
  :batch_no,
  :calc_type,
  s.dish_id,
  s.spec_id,
  s.qty,
  x.material_id,
  s.qty * x.gross_qty,
  p.avg_price,
  s.qty * x.gross_qty * p.avg_price
FROM pos_order_item s
JOIN v_dish_bom_effective x
  ON x.dish_id = s.dish_id AND x.spec_id = s.spec_id
JOIN cost_price_snapshot p
  ON p.tenant_id = s.tenant_id
 AND p.period    = TO_CHAR(s.biz_date, 'YYYY-MM')
 AND p.material_id = x.material_id
WHERE s.tenant_id = :tenant_id
  AND s.biz_date BETWEEN :start_date AND :end_date
  AND s.item_type IN (1, 2)          -- 1正常销售 2套餐展开
  AND s.refund_flag = 0;
```

### 12.3 差异计算

```sql
INSERT INTO cost_variance
  (tenant_id, store_id, period, material_id,
   theory_qty, actual_qty, diff_qty, diff_amount, diff_rate, status)
SELECT
  a.tenant_id, a.store_id, a.period, a.material_id,
  COALESCE(t.theory_qty, 0)                       AS theory_qty,
  a.actual_qty,
  a.actual_qty - COALESCE(t.theory_qty, 0)        AS diff_qty,
  (a.actual_qty - COALESCE(t.theory_qty, 0)) * a.avg_price AS diff_amount,
  CASE WHEN COALESCE(t.theory_qty, 0) = 0 THEN NULL
       ELSE (a.actual_qty - t.theory_qty) / t.theory_qty END AS diff_rate,
  0
FROM cost_actual_usage a
LEFT JOIN (
  SELECT tenant_id, store_id, period, material_id, SUM(qty_theory) AS theory_qty
  FROM cost_theory_usage
  WHERE calc_type = 2
  GROUP BY tenant_id, store_id, period, material_id
) t ON t.tenant_id = a.tenant_id AND t.store_id = a.store_id
   AND t.period = a.period AND t.material_id = a.material_id
WHERE a.tenant_id = :tenant_id AND a.period = :period;
```

### 12.4 盘点三方对比

```sql
SELECT
  s.material_id,
  s.begin_qty + s.in_qty - t.theory_qty      AS theory_should_remain,
  s.book_qty                                  AS book,
  s.count_qty                                 AS counted,
  s.count_qty - s.book_qty                    AS diff_a,   -- 账实差
  s.book_qty - (s.begin_qty + s.in_qty - t.theory_qty) AS diff_b, -- 冲减差
  s.count_qty - (s.begin_qty + s.in_qty - t.theory_qty) AS diff_c -- 真实损耗
FROM inv_stocktake_line s
LEFT JOIN (
  SELECT material_id, SUM(qty_theory) AS theory_qty
  FROM cost_theory_usage
  WHERE store_id = :store_id AND period = :period AND calc_type = 2
  GROUP BY material_id
) t ON t.material_id = s.material_id
WHERE s.stocktake_id = :stocktake_id;
```

---

## 13. 页面与交互

### 13.1 BOM 编辑器（PC）

页面布局（左右两栏，右栏随左栏输入实时刷新）：

| 区域 | 内容 |
|---|---|
| 顶部 | 菜品名 · 规格 · 范围（集团/门店）· 版本 · 生效日 · 当前成本 |
| 左栏 | 配料表：物料、净用量、单位、净料率，可增删改 |
| 右栏 | 成本试算：逐行"毛用量 × 单价 = 金额"，以及合计、售价、成本率、环比 |
| 底部 | 添加配料 / 批量导入 / 保存并生成新版本 |

右栏渲染效果（腊味瓦煲饭 · 标准 · 售价 22.00）：

| 物料 | 净用量 | 净料率 | 毛用量 | 单价 | 金额 |
|---|---|---|---|---|---|
| 丝苗米 | 220 g | 1.00 | 220.0 g | 6.00 元/kg | 1.32 |
| 广式腊肠 | 45 g | 0.95 | 47.4 g | 46.00 元/kg | 2.18 |
| 五花腊肉 | 35 g | 0.95 | 36.8 g | 42.00 元/kg | 1.55 |
| 菜心 | 60 g | 0.80 | 75.0 g | 5.00 元/kg | 0.38 |
| 干香菇 | 15 g | 0.85 | 17.6 g | 30.00 元/kg | 0.53 |
| 煲仔酱油 | 15 ml | 1.00 | 15.0 ml | 9.00 元/L | 0.14 |
| 花生油 | 10 ml | 1.00 | 10.0 ml | 14.00 元/L | 0.14 |
| 葱花 | 5 g | 1.00 | 5.0 g | 6.00 元/kg | 0.03 |
| **堂食合计** | | | | | **6.26** |
| 外卖打包盒 | 1 个 | 1.00 | 1 个 | 0.60 元/个 | 0.60 |
| **外卖合计** | | | | | **6.86** |

成本率：堂食 28.5%，外卖 31.2%；环比上月 +0.39（+6.6%）。

交互要点：

- 输入净用量，右侧**实时**显示折算后的毛用量和成本；
- 单位下拉自动带出该物料的可用单位；
- 净料率旁显示"毛料 47.4g"，减少理解成本；
- 成本率超过阈值时标红；
- 保存时跑完 9 条校验（见 3.8）。

### 13.2 成本卡诊断看板

| 卡片 | 内容 |
|---|---|
| 缺 BOM 菜品 | 有销量但无 BOM，按销量降序，一键跳转创建 |
| BOM 与销量不符 | 理论耗用 > 入库量（卖了不存在的菜），或反之 |
| 成本异常 | 成本率 > 60%、成本环比 > 20% |
| 单位异常 | 用量单位与库存单位换算后数量级异常（如米 150kg/份） |
| 版本过期 | 生效期已过但未续版的 BOM |

### 13.3 BOM 版本对比

| 物料 | v1（2026-01-01） | v2（2026-06-01） | 用量变化 | 成本变化 |
|---|---|---|---|---|
| 丝苗米 | 200 g | 220 g | +20 g | +0.12 |
| 广式腊肠 | 40 g | 45 g | +5 g | +0.24 |
| 煲仔酱油 | 12 ml | 15 ml | +3 ml | +0.03 |
| **合计成本** | **5.87** | **6.26** | — | **+0.39（+6.6%）** |

### 13.4 差异分析页

三栏布局：**理论 / 实际 / 差异**，支持按门店、物料、品类、归因码筛选。点击某一行下钻到单据（哪些报损单、哪些退菜单）。

关键设计：默认按"差异金额"降序，而不是按差异率——金额大的才是真问题。

### 13.5 小程序端（店长）

只保留三个页面：

1. **今日成本**：营业额、食材成本、成本率、与目标差距；
2. **异常待办**：差异超标的物料、缺 BOM 的菜品（只读，跳转 PC 处理）；
3. **盘点**：按 BOM 生成盘点表，显示"理论应存"参考列，录入实盘。

---

## 14. 报表清单

| 报表 | 粒度 | 使用者 | 频率 |
|---|---|---|---|
| 菜品成本卡 | 菜品 × 规格 | 商品部、财务 | 随时 |
| 菜品毛利表 | 菜品 × 门店 × 日/月 | 店长、运营 | 日/月 |
| 品类毛利汇总 | 品类 × 门店 | 运营 | 月 |
| 理论耗用明细 | 物料 × 门店 × 日 | 财务、仓管 | 日 |
| 实际耗用明细 | 物料 × 门店 × 月 | 财务 | 月 |
| 成本差异分析 | 物料 × 门店 × 月 | 财务、区域经理 | 月 |
| 差异归因汇总 | 归因码 × 门店 | 运营 | 月 |
| 加工工单成本 | 工单 | 厂长、财务 | 日/月 |
| 得率分析 | 半成品 × 工单 | 厂长 | 日 |
| 成本率趋势 | 门店 × 日 | 老板、运营 | 日 |
| 周转物耗损 | 门店 × 月 | 运营 | 月 |

---

## 15. 边界与坑

| # | 坑 | 现象 | 规避 |
|---|---|---|---|
| 1 | 单位换算 | 米按"袋"录入 BOM，实际 25kg/袋，成本差 25 倍 | 保存时校验数量级；BOM 单位限"g/ml/个" |
| 2 | 改 BOM 回溯历史 | 改了配方，上月毛利全变 | 版本 + 生效期，历史不重算 |
| 3 | 半成品跨期 | 上月生产的半成品本月才用，成本用哪个月 | 按出库批次成本；无批次则用上期均价 |
| 4 | 负库存 | 门店先卖后入库，成本变成 0 或负数 | 负库存时用最近进价暂估，月结前必须清零 |
| 5 | 赠菜重复冲减 | 赠菜单冲一次，POS 又冲一次 | POS 赠菜标记与赠菜单互斥，只认一个来源 |
| 6 | 套餐双重计数 | 套餐本身有 BOM，子菜品又各冲一次 | 套餐不建 BOM（D6） |
| 7 | 退菜不回库 | 退菜冲减了，菜还在冰箱，下期差异变大 | 退菜单必须填"是否报废" |
| 8 | 调料无法计量 | 油盐酱醋按理论冲减，误差巨大 | 辅料用以盘计销 |
| 9 | 盘点跨期 | 月末盘点做到次月 3 号，期间怎么算 | 盘点单归属期间可指定，不按录入日期 |
| 10 | 多门店共用 BOM 但采购价不同 | 集团成本与门店成本对不上 | 成本按门店 + 集团双算，报表标明口径 |
| 11 | 调拨成本不传递 | 总部 5 元调的货，门店按 0 元入库 | 调拨必须带成本，不允许手工改 |
| 12 | 未映射菜品 | 成本凭空少一块，毛利虚高 | G1 闸门 + 待映射池 |
| 13 | 小数精度 | 150g 写成 0.15kg 后四舍五入成 0.1 | 数量 4 位小数，禁止 2 位 |
| 14 | 同一物料多编码 | 腊肠有两个编码，库存分两半 | 主数据去重 + 合并工具 |
| 15 | 成本卡循环引用 | A 用 B，B 用 A，递归爆栈 | 路径数组检测 + 层级限制 |

---

## 16. 验收用例

| # | 场景 | 前置 | 步骤 | 预期 |
|---|---|---|---|---|
| T01 | 基础理论耗用 | 菜品 BOM：米 220g，净料率 1 | 销售 100 份 | 米理论耗用 22 kg |
| T02 | 净料率 | 腊肠 45g，净料率 0.95 | 销售 100 份 | 毛料 47.37g/份，合计 4.737 kg |
| T03 | 多级 BOM | 菜品用半成品 A；A 用原料 B | 销售 10 份 | B 的理论耗用穿透计算正确 |
| T04 | 循环引用 | A 用 B，B 用 A | 保存 BOM | 阻断并提示循环路径 |
| T05 | 版本隔离 | v1 生效至 5/31，v2 从 6/1 | 查 5 月理论耗用 | 用 v1，v2 不影响 5 月 |
| T06 | 门店版覆盖 | 集团版米 220g，门店版米 250g | 该店销售 10 份 | 用 250g |
| T07 | 增量 BOM | 大份 = 基础 + 米 80g | 销售 5 份大份 | 米 = (220+80)×5 |
| T08 | 套餐 | 套餐含 2 个子菜品各 1 份 | 销售 1 套 | 两个子菜品各冲减 1 份 |
| T09 | 赠菜 | 赠菜 1 份 | 日结 | 冲减 1 份，成本进赠送成本，收入为 0 |
| T10 | 退菜报废 | 退菜 1 份，标记报废 | 日结 | 冲减 −1 份 + 报损 1 份，净耗用为 0 |
| T11 | 退菜未报废 | 退菜 1 份，未报废 | 日结 | 冲减 −1 份，不产生报损 |
| T12 | 无 BOM 菜品 | 菜品无 BOM 有销量 | 日结 | 进"未冲减清单"，成本不计，日报标"不完整" |
| T13 | 单位换算 | 米 1 袋 = 25 kg，BOM 用 g | 销售 100 份 | 换算正确，库存扣减按 kg |
| T14 | 负库存 | 库存 0 时入库前销售 | 日结 | 成本按最近进价暂估，月结前告警 |
| T15 | 成本快照 | 月结后修改上月入库单 | 重算 | 快照重算，留痕，BOM 不变 |
| T16 | 三方盘点 | 理论应存 11.58，账存 11.60，实盘 10.90 | 盘点 | A=−0.70，B=+0.02，C=−0.68 |
| T17 | 差异归因 | 存在报损单 | 生成差异 | 自动建议 L01，人工可改 |
| T18 | 加工厂工单 | 领料 100kg，产出 90kg | 工单结账 | 单位成本 = 总成本/90，得率 90% |
| T19 | 半成品月中 | 上月半成品成本 12 元 | 月中查毛利 | 用 12 元，标注"预估" |
| T20 | 周转物 | 发出 100 个瓦煲，收回 92 个 | 月结 | 耗损 8 个，耗损率 8%，押金未退 28 元 |

---

## 17. 开发任务拆分

| # | 任务 | 依赖 | 估时（人日） |
|---|---|---|---|
| 1 | BOM 数据模型与 CRUD | 主数据 | 5 |
| 2 | BOM 编辑器前端（含实时试算） | 1 | 8 |
| 3 | BOM 校验规则（9 条） | 1 | 3 |
| 4 | BOM 递归展开服务（防环、多级、单位换算） | 1 | 5 |
| 5 | 增量 BOM 与生效视图 `v_dish_bom_effective` | 4 | 3 |
| 6 | 成本快照（月结生成） | 库存 | 4 |
| 7 | 成本卷算引擎 | 4、6 | 6 |
| 8 | 标准成本 / 实际成本双轨 | 7 | 4 |
| 9 | POS 销量接入与菜品映射校验（G1/G2） | POS 集成 | 5 |
| 10 | 理论耗用生成（日结预估 + 月结重算） | 7、9 | 6 |
| 11 | 实际耗用倒挤 | 库存、盘点 | 3 |
| 12 | 三方对比盘点 | 11 | 4 |
| 13 | 差异计算与归因码 | 10、11 | 5 |
| 14 | 差异分析页面（三栏 + 下钻） | 13 | 6 |
| 15 | 加工厂工单成本归集 | 加工厂 | 8 |
| 16 | 得率分析 | 15 | 3 |
| 17 | 周转物台账与押金 | 库存 | 5 |
| 18 | 菜品毛利表与成本率趋势 | 7、9 | 5 |
| 19 | 成本卡诊断看板 | 3、7 | 4 |
| 20 | 报表导出与定时推送 | 18 | 3 |

合计约 **93 人日**（不含测试与联调）。建议顺序：1→2→3→4→5→6→7→9→10→11→12→13→14，其余并行。

---

## 18. 与其它模块的接口契约

| 上游 | 提供什么 | 频率 | 缺了会怎样 |
|---|---|---|---|
| 菜品档案 | dish_id、spec_id、售价、是否冲减、冲减模式 | 变更时 | 无法匹配 BOM |
| 物料档案 | 基本单位、成本单位、换算率、是否批次 | 变更时 | 单位换算错误 |
| 库存 | 期间均价、批次成本、收发存 | 日 | 无法算成本 |
| 加工厂 | 工单产出、得率、实际成本 | 日/月 | 半成品成本不准 |
| POS | 销量、套餐明细、赠菜、退菜、渠道 | 日 | 无理论耗用 |
| 盘点 | 期初、期末实盘 | 月 | 无实际耗用 |
| 报损/赠菜/员工餐 | 单据 | 日 | 差异无法归因 |

| 下游 | 需要什么 | 用途 |
|---|---|---|
| 财务 | 菜品成本、成本率、差异金额 | 门店核算表、凭证 |
| 运营 | 毛利、成本率、差异归因 | 门店考核 |
| 商品部 | 菜品成本、四象限 | 定价与汰换 |
| 采购 | 物料耗用量 | 需求预测 |

---

## 19. 一页速查

```
净用量 → ÷净料率 → 毛用量 → ×单价 → 物料成本 → Σ → 菜品成本
                                       ↑
                                  成本快照（月）

销量 × 单份毛用量 = 理论耗用（应该用多少）
期初 + 入库 − 期末 = 实际耗用（实际用了多少）
实际 − 理论 = 差异（为什么不一样）

账存 − 理论应存 = 冲减差异（记错账）
实盘 − 账存     = 盘盈盘亏（记错数）
实盘 − 理论应存 = 真实损耗（真少了）
```

---

*V1.0 · 2026-12-09 · 后续变更请更新版本号并在文末记录。*
