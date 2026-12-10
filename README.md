# 多多餐饮系统 · 连锁餐饮数字化平台

[![在线试用](https://img.shields.io/badge/在线试用-多多餐饮系统-17352A?style=for-the-badge)](https://dollarnong-jpg.github.io/hewei-catering-os/)

---

## 在线试用

打开 <https://dollarnong-jpg.github.io/hewei-catering-os/>，用演示账号直接登录总部后台，按岗位切换菜单。

| 账号 | 岗位 | 密码 |
|---|---|---|
| 13800000001 | 集团管理员 | 123456 |
| 13800000008 | 区域经理 | 123456 |
| 13800000005 | 采购员 | 123456 |
| 13800000006 | 商品部 | 123456 |
| 13800000007 | 财务 | 123456 |

## 目录

| 目录 | 内容 |
|---|---|
| [`hewei-os/`](hewei-os/) | 四端系统：Python 标准库后端 + 门店/供应商/工厂三个小程序 + 总部后台（35 页） |
| `admin-web/` | 早期 CateringCloud 的运营后台演示，保留在仓库中不再发布 |

在本地跑真实后端（连真实数据）：

```bash
cd hewei-os/backend && python3 app.py
```

然后打开 `hewei-os/hq-admin/index.html`（不加 `?demo=1` 就连本机 8080）。

完整说明见 [项目总索引](hewei-os/项目总索引.md)。

---

## 可运行的运营后台

本项目已补充一套可直接演示的 Web 管理后台：

```bash
cd admin-web
python3 -m http.server 4173
```

打开 <http://127.0.0.1:4173>。界面覆盖经营概览、订单、商品、库存采购、会员营销、门店运营、财务核算和 AI 经营助手。

- 最终桌面预览：`admin-web/final-dashboard.png`
- 移动端预览：`admin-web/final-mobile.png`
- Figma 设计规范：`docs/design/FIGMA_DESIGN_SPEC.md`
- Excel 运营数据模板：`outputs/禾味餐饮-运营数据模板.xlsx`

---

> 融合 **AI 经营分析 Agent + 点餐外卖收银 + 商品/库存/采购/BOM 成本 + 人事排班巡检 + 阿米巴损益核算** 的多租户餐饮 SaaS。
> 技术栈：FastAPI + SQLAlchemy(async) + PostgreSQL + Redis + 微信小程序。

## 一、产品概述
本项目由四份业务资料整合而成：
1. 千问餐饮专家套件（AI 诊断、连接器、告警报告、选址营销）；
2. 耕马小程序（人事、排班考勤、培训、巡检、订货库存、成本、审批）；
3. 库存·采购·BOM·成本功能表（入库/出库/调拨/盘点/采购订单/报价/询价/BOM 冲减/理论耗用）；
4. 点餐外卖 SaaS 功能表（小程序点餐、外卖自提、订单、商品、会员、营销、门店财务、收银台）；
5. 阿米巴月度核算表（收入/成本/费用/结算收益/单位时间附加值/盈亏平衡/计划 vs 实绩口径）。

完整需求见 [`docs/PRD.md`](docs/PRD.md)。

## 二、技术栈
| 层 | 选型 |
|---|---|
| 后端框架 | FastAPI 0.115 + Uvicorn |
| ORM | SQLAlchemy 2.0 (async) + asyncpg |
| 数据库 | PostgreSQL 16 |
| 缓存/队列 | Redis 7 |
| 鉴权 | JWT（access + refresh）+ bcrypt |
| 前端 | 微信小程序（原生） |
| 部署 | Docker / docker-compose / GitHub Actions CI |
| 大模型网关 | 预留 DeepSeek / Qwen / GPT 适配（开发期 Codex/DeepSeek 仅生成代码，线上推理走模型 API） |

## 三、目录结构
```
catering-saas/
├── docs/
│   ├── PRD.md                      # 完整产品需求文档
│   └── CODEX_DEEPSEEK_PROMPT.md    # Codex + DeepSeek 协作提示词包
├── sql/
│   └── schema.sql                  # PostgreSQL 全量 DDL
├── backend/
│   ├── app/
│   │   ├── main.py                 # 入口与路由注册
│   │   ├── core/                   # config/db/security/deps/logger
│   │   ├── common/                 # 响应/异常/分页
│   │   ├── models/                  # ORM 基类
│   │   └── modules/                # 业务模块(auth/tenant/store/catalog/order/...)
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── miniprogram/                    # 微信小程序
│   ├── app.json / app.js / app.wxss
│   ├── api/                        # 接口封装
│   └── pages/                      # home/login/order/member/ops/report
├── deploy/
│   ├── docker-compose.yml
│   └── .github/workflows/ci.yml
└── README.md
```

## 四、本地启动

### 1. 准备数据库
```bash
# 方式 A: Docker 起 PostgreSQL + Redis
cd deploy
docker compose up postgres redis -d

# 方式 B: 本机已有 PostgreSQL, 建库
createdb catering_cloud
```

### 2. 初始化表结构
```bash
psql -U postgres -d catering_cloud -f sql/schema.sql
```

### 3. 配置后端
```bash
cd backend
cp .env.example .env   # 修改数据库连接、JWT 密钥、LLM Key
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
- 接口文档：http://127.0.0.1:8000/docs
- 健康检查：http://127.0.0.1:8000/health

### 4. 微信小程序
- 用微信开发者工具导入 `miniprogram/` 目录；
- 在 `app.js` 把 `baseUrl` 改为后端地址（开发期可关闭域名校验）；
- 接口封装见 `miniprogram/api/`。

## 五、Docker 部署
```bash
cd deploy
docker compose up -d --build
```
- 后端：http://服务器IP:8000
- 首次执行 `sql/schema.sql` 建表。

## 六、模块清单（后端）
| 模块 | 路由前缀 | 说明 |
|---|---|---|
| auth | /auth | 登录、刷新令牌、当前用户 |
| tenant | /tenants | 租户管理 |
| store | /stores | 门店/区域/分组 |
| catalog | /catalog | 商品/分类/规格/加料/属性 |
| order | /orders | 订单/退款/评价 |
| member | /members | 会员/优惠券 |
| marketing | /promotions | 营销活动 |
| inventory | /inventory | 物料/台账/出入库/调拨/盘点 |
| procurement | /procurement | 采购计划/订单/询价/报价/价格方案/对账 |
| bom | /bom | BOM/成本卡/理论耗用 |
| hr | /hr | 员工/排班/考勤/培训 |
| ops | /ops | 巡检任务/记录/设备 |
| finance | /finance | 核算期间/损益行/指标快照 |
| connector | /connectors | 第三方 API/RPA 连接器 |
| ai | /ai | 技能/工作流/运行记录/报告 |
| system | /system | 消息/文件/审计/配置 |

## 七、路线图
- **V1 MVP**：多租户、点餐收银、库存出入库盘点、月度核算表、AI 日报/告警、单平台连接器。
- **V2**：采购全流程、BOM 成本、人事排班培训、巡检、会员营销、RPA 兜底、财务凭证导出。
- **V3**：智能排班/备货预测、选址客流、海报生成、分销裂变等增值插件。

## 八、开发协作提示词
> 使用 Codex（代码生成）配合 DeepSeek 模型进行模块补全、代码审查与测试编写，提示词模板见
> [`docs/CODEX_DEEPSEEK_PROMPT.md`](docs/CODEX_DEEPSEEK_PROMPT.md)。

## 九、合规与边界
- 第三方数据仅限商户授权可见范围，不私自留存/转售；RPA 不模拟登录、不存密码、不越权抓取。
- 财务/薪资/凭证为辅助核算，需人工复核；AI 结论附原始数据来源。
