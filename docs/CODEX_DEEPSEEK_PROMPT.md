# Codex + DeepSeek 协作开发提示词包

> 用途：在开发期用 **Codex（代码生成/重构）** 配合 **DeepSeek（业务逻辑补全/审查/测试）** 批量产出本 SaaS 的后端、小程序接口与数据库脚本。
>
> ⚠️ 边界：Codex / DeepSeek 仅用于**开发期生成与审查代码**；线上业务推理必须走后端 `core/config.py` 里的 LLM 模型网关，不得在生产环境直连代码生成模型。

## 0. 协作约定（先读）

- **Codex**：负责脚手架、CRUD 骨架、目录结构、类型声明、批量样板代码、重构。
- **DeepSeek**：负责业务规则落地、SQL/ORM 字段补全、口径核算、边界与异常处理、单元测试、代码审查。
- 每个模块固定四层：`models.py`（ORM）→ `schemas.py`（Pydantic）→ `service.py`（业务）→ `router.py`（路由）。
- 所有业务表必须带 `tenant_id`，查询默认租户过滤；金额用 `numeric(14,2)`；时间 `timestamptz`；软删除 `is_deleted`。
- 代码规范：Python 3.12、FastAPI 依赖注入、异步 SQLAlchemy；命名蛇形；接口返回统一 `{code, message, data}`。

---

## 1. 全局系统提示词（System Prompt，每次对话开头粘贴）

```text
你是一名资深餐饮 SaaS 后端工程师，精通 Python 3.12、FastAPI、SQLAlchemy 2.0(async)、PostgreSQL、Redis、微信小程序原生开发。

项目：CateringCloud 餐饮一体化多租户 SaaS。
技术栈：FastAPI + Uvicorn + SQLAlchemy(async/asyncpg) + PostgreSQL 16 + Redis 7 + JWT + 微信小程序。
目录约定：
- 后端 app/core：config/db/security/deps/logger；app/common：response/exceptions/pagination；
- app/modules/<模块>：models.py / schemas.py / service.py / router.py；
- 小程序 miniprogram/api 封装接口，miniprogram/pages 为页面。

硬性约束：
1. 所有业务表/接口必须按 tenant_id 隔离；禁止跨租户查询；数据权限区分总部/督导/店长/员工。
2. 金额字段 numeric(14,2)，比率 numeric(5,2)；金额计算在业务代码中固化，不得交给大模型口算。
3. 统一响应格式 { code: int, message: str, data: any }；分页返回 { items, total, page, size }。
4. 异常走 app/common/exceptions.py 的 BizError；不要裸抛 HTTPException。
5. 新增字段必须与 sql/schema.sql 保持一致；先改 DDL 再改 ORM。
6. 不引入未在 requirements.txt 中的重型依赖；如需新依赖先说明用途。
7. 代码必须可通过 python -m py_compile 与应用导入检查；注释用中文。

当前已知参考文件：docs/PRD.md（需求）、sql/schema.sql（表结构）、backend/app/main.py（路由注册）。
请先阅读相关文件再动手；输出可直接落地的代码，不要只给伪代码。
```

---

## 2. 项目初始化提示词（首次接入时粘贴）

```text
请阅读仓库内 docs/PRD.md 与 sql/schema.sql，完成以下初始化核对：
1. 列出 schema.sql 中全部表，按 PRD 的 M1~M14 模块归类，指出缺失或命名不一致的表。
2. 核对 backend/app/main.py 已注册的路由是否覆盖所有业务模块；给出缺失模块的注册代码片段。
3. 为尚未建表的模块补齐 models.py（继承 app/models/base.py 的 BaseModel），字段与 schema.sql 一一对应。
4. 输出一份后端启动自检清单（依赖、环境变量、建表、导入、健康检查）。
不要修改财务核算口径；公式以 PRD 第 6 章为准。
```

---

## 3. 单模块批量生成提示词（模板，替换【】占位符）

```text
请按四层结构生成【模块名】模块，对应表：【表名1, 表名2...】。

要求：
- models.py：依据 sql/schema.sql 中【表名】的字段，补齐 ORM 列（类型、可空、默认值、索引、外键），继承 BaseModel。
- schemas.py：提供 XxxCreate / XxxUpdate / XxxResponse，字段与模型对应；响应支持 from_attributes。
- service.py：继承现有 Service 写法，实现 list（租户过滤 + 分页 + 可选筛选）、get、create、update、软删除；
  写操作前做归属校验，不存在抛 not_found()。
- router.py：APIRouter 前缀【/前缀】，tags【中文模块名】；GET 列表、GET /{pk}、POST、PUT /{pk}、DELETE /{pk}；
  注入 get_db 与 get_current_user；返回 ok() / page()。
- 在 main.py 注册该路由（给出 include_router 片段）。

业务规则：【粘贴 PRD 中该模块的功能点与单据状态流转，如：入库类型、出库类型、审批状态 draft/approved/rejected/closed】。
请保持与同目录已有模块代码风格一致。
```

### 3.1 模块生成示例（库存入库单）

```text
请生成 inventory 模块的入库单完整实现：
- 表 stock_in_bills / stock_in_items（见 schema.sql）。
- 入库类型 stock_in_type：purchase/other/purchase_return/initial/sales_return/transfer_in/surplus。
- 状态 bill_status：draft/approved/rejected/closed；审核通过后回写 stock_accounts 台账数量与金额。
- 支持按门店、日期、类型分页筛选；明细随单据一起创建/查询。
- 采购退货单生成红字退库、负数冲抵。
- 金额合计由明细汇总，服务端重算，不信任前端传值。
```

---

## 4. ORM 字段补齐提示词

```text
对照 sql/schema.sql，检查 backend/app/modules/<模块>/models.py：
1. 列出模型中缺失的列、类型不匹配、缺少索引/外键的字段；
2. 直接补齐 models.py，保持迁移友好（新增列给默认值或可空）；
3. 同步更新 schemas.py 的 Create/Update/Response；
4. 若 DDL 缺少字段，先在 sql/schema.sql 给出 ALTER TABLE 语句，再改 ORM。
```

---

## 5. 财务核算口径实现提示词（阿米巴损益，重点）

```text
请在 finance 模块实现月度损益核算服务，口径严格按 PRD 第 6 章：
- 科目：收入(A-1饭类/A-2汤类/A-3其他)、成本(F中央厨房配送/佐料/餐具)、费用(l能源/M营运/N办公杂费/O房租折旧/R人工)。
- 指标公式（服务端计算，禁止大模型算财务数字）：
  结算收益 = 销售额 − 成本 − 费用
  经营利益 = 结算收益 − 人工费
  结算收益率 = 结算收益 / 销售额 ×100%
  单位时间附加值 = 结算收益 / 总工时
  人均附加值 = 经营利益 / 人数
  达成预定比 = 实绩 / 月度预定 ×100%
  年度计划达成比 = 实绩 / 年度计划 ×100%
  预定实绩差异 = 实绩 − 预定
- 数据来源：orders(销售额)、inventory/采购(成本)、hr(人工与工时)、连接器同步的平台费用。
- 输出：写入 pl_lines 与 pl_snapshots；提供按期间、门店查询的接口；导出结构化 JSON 供报告渲染。
- 边界：核算结果标记为辅助口径，页面提示需人工复核；固定成本/变动成本分类见 PRD 6.1。
```

---

## 6. 第三方连接器对接提示词

```text
请在 connector 模块实现【平台名，如美团收银】连接器：
1. connectors 表存平台标识与配置；connector_credentials 存加密后的 access/refresh token（应用层加密，禁止明文落库）。
2. 实现 OAuth 授权回调、token 刷新、过期重试与限流；connector_sync_logs 记录每次同步状态/条数/错误。
3. 提供统一适配器接口，把平台订单/营收/菜品/评价映射为内部标准 schema（订单、营收、菜品、评价）。
4. 有官方 API 走 API 模式；无 API 的后台预留 RPA 扩展接入位（浏览器扩展通过 WebSocket 回传结构化数据），不存储账号密码、不模拟登录。
5. 原始数据按需拉取，不长周期全量留存。
```

---

## 7. AI 工作流/技能实现提示词

```text
请在 ai 模块实现技能(Skill)与工作流引擎骨架：
1. ai_skills：code/name/description/connectors/prompt_tpl/output_schema；平台预制 skill 的 tenant_id 为空。
2. ai_workflows：绑定 skill、cron 表达式、steps 编排、push_target(IM 群/人)。
3. ai_workflow_runs：记录输入/输出上下文、状态 pending/running/success/failed、起止时间。
4. 工作流步骤示例：拉取连接器数据 → 计算指标(业务代码) → 调用 LLM 网关归因(结构化 JSON 输出) → 渲染报告 → 推送 IM。
5. LLM 调用统一走 core/config.py 的模型网关，支持切换 DeepSeek/Qwen/GPT；Prompt 模板存库可编辑。
6. 定时任务与长耗时推理进入异步队列，不阻塞 HTTP 请求。
```

---

## 8. 微信小程序接口对接提示词

```text
请对照后端路由，补全 miniprogram/api 模块与页面：
1. request.js 已统一 baseUrl、Bearer token、401 跳登录、{code,message,data} 解包；新增接口在对应 api 文件导出。
2. 页面约定：onLoad 调列表接口 → setData；提交表单调对应 POST/PUT；失败走统一 toast。
3. 为【页面名，如 report/ops】补齐：数据加载、空状态、下拉刷新、loading、错误提示。
4. 字段名与后端 Response 保持一致；金额展示保留两位小数；状态码映射为中文文案。
5. 小程序不直接拼接敏感逻辑；鉴权与计算在后端完成。
```

---

## 9. 单元测试生成提示词

```text
为 backend/app/modules/<模块> 生成 pytest 单元/集成测试：
- 使用异步测试客户端与内存/测试库；覆盖 list/get/create/update/delete 与租户隔离（跨租户访问必须 404/403）。
- 核算类服务测试用固定样本断言公式结果（结算收益、收益率、单位时间附加值）。
- 覆盖审批流转、库存出入库台账回写、金额汇总重算等关键规则。
- 给出运行命令：pytest backend/tests -v；测试不依赖外部第三方 API，外部调用用 mock。
```

---

## 10. 代码审查提示词（DeepSeek）

```text
请审查以下后端代码，按严重程度输出问题清单（阻断/建议/优化）：
关注点：
1. 是否存在跨租户越权、缺失归属校验；
2. 金额/比率计算是否存在精度或并发问题；
3. SQL 是否有注入、N+1、缺失索引；
4. 异常是否被吞掉、事务是否正确提交/回滚；
5. 凭据/敏感信息是否明文记录或返回；
6. 命名、分层（router/service/model）是否清晰，是否有业务逻辑泄漏到路由层。
对每个问题给出：文件:行号、问题描述、修复建议、修复后代码片段。
```

---

## 11. 数据库迁移提示词

```text
基于 sql/schema.sql 与现有 ORM，生成增量迁移脚本：
1. 列出本次新增/修改/删除的表与字段；
2. 输出可执行的 ALTER TABLE 语句（先可空/带默认值，避免锁表失败）；
3. 同步更新 SQLAlchemy 模型与 Pydantic schema；
4. 提供回滚语句；说明数据回填策略（如需要）。
```

---

## 12. 迭代任务提示词（V2 / V3 节选）

```text
【V2】请在现有骨架上补全：
- 采购：订货方案、采购计划单、采购订单、分派看板、对账单、询价/报价/价格方案、计划分流汇总。
- BOM：多级 BOM、成本卡、理论耗用、冲减设置（理论/实际/虚计）、成本诊断。
- 人事：员工档案、排班、考勤打卡、请假加班审批、培训考核。
- 巡检：模板、任务流转、拍照签收、设备台账与维保提醒。
- 营销：优惠券、满减满赠、储值、积分、拉新裂变（按 PRD M5 分期）。

【V3】请评估并预留接口：
- 客流/销量时序预测、智能排班、自动备货建议；
- 选址五维模型、商场洞察、门店体检；
- AI 海报生成、差评自动回复、竞品调研。
V3 只做接口与数据表预留，不实现复杂算法。
```

---

## 13. 使用方式建议

1. 先粘贴 **第 1 节全局系统提示词** 建立上下文；
2. 用 **第 2 节** 让模型通读 PRD 与 schema，输出差距清单；
3. 按模块逐个用 **第 3 节模板** 生成四层代码；
4. 财务/连接器/AI 等核心模块分别用 **第 5、6、7 节** 提示词细化；
5. 每完成一个模块，用 **第 9 节** 补测试、**第 10 节** 做审查；
6. 数据库变更走 **第 11 节**，保持 DDL 与 ORM 一致。
