-- =============================================================================
-- CateringCloud 餐饮一体化 SaaS · PostgreSQL 全量表结构
-- 版本: V1.0 MVP
-- 说明: 覆盖 多租户/商城点餐/商品/订单/会员营销/库存/采购/BOM成本/人事排班/巡检/财务核算/连接器/AI工作流/系统权限
-- 约定:
--   1) 所有业务表含 tenant_id; 查询默认按租户过滤, 禁止跨租户访问。
--   2) 主键统一 bigserial; 金额 numeric(14,2); 时间 timestamptz; 软删除 is_deleted。
--   3) 凭据/密钥类字段在应用层加密后落库, 本表只存密文。
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- -----------------------------------------------------------------------------
-- 枚举类型
-- -----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE user_role_scope   AS ENUM ('platform','tenant','store','employee');
  CREATE TYPE order_status      AS ENUM ('pending','accepted','delivering','completed','cancelled','refunding','refunded','closed');
  CREATE TYPE order_channel     AS ENUM ('dinein','takeaway','selfpickup','counter','fastfood','table');
  CREATE TYPE bill_status       AS ENUM ('draft','approved','rejected','closed');
  CREATE TYPE stock_in_type     AS ENUM ('purchase','other','purchase_return','initial','sales_return','transfer_in','surplus');
  CREATE TYPE stock_out_type    AS ENUM ('sales','other','internal_use','damage','shortage','diff','transfer_out');
  CREATE TYPE cost_center       AS ENUM ('revenue','cost','expense','labor','fixed');
  CREATE TYPE connector_type    AS ENUM ('api','rpa');
  CREATE TYPE report_status     AS ENUM ('pending','running','success','failed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- =============================================================================
-- 1. 平台 / 租户 / 组织 / 权限
-- =============================================================================

-- 租户(品牌/总部)
CREATE TABLE tenants (
  id              bigserial PRIMARY KEY,
  name            varchar(120) NOT NULL,
  contact_name    varchar(60),
  contact_phone   varchar(30),
  plan_code      varchar(30)  NOT NULL DEFAULT 'single',   -- single/chain/flagship
  status          varchar(20)  NOT NULL DEFAULT 'active', -- active/expired/disabled
  started_at      date,
  expired_at      date,
  quota_stores    integer      NOT NULL DEFAULT 1,
  quota_options   jsonb        NOT NULL DEFAULT '{}',
  config          jsonb        NOT NULL DEFAULT '{}',
  created_at      timestamptz  NOT NULL DEFAULT now(),
  updated_at      timestamptz  NOT NULL DEFAULT now(),
  is_deleted      boolean      NOT NULL DEFAULT false
);

-- 区域
CREATE TABLE regions (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  name        varchar(80) NOT NULL,
  parent_id   bigint,
  sort        integer NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now(),
  is_deleted  boolean NOT NULL DEFAULT false
);

-- 门店分组
CREATE TABLE store_groups (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  name        varchar(80) NOT NULL,
  remark      varchar(255),
  created_at  timestamptz NOT NULL DEFAULT now(),
  is_deleted  boolean NOT NULL DEFAULT false
);

-- 门店
CREATE TABLE stores (
  id              bigserial PRIMARY KEY,
  tenant_id       bigint NOT NULL REFERENCES tenants(id),
  region_id       bigint REFERENCES regions(id),
  group_id        bigint REFERENCES store_groups(id),
  name            varchar(120) NOT NULL,
  code            varchar(40),
  address         varchar(255),
  phone           varchar(30),
  manager_id      bigint,
  status          varchar(20) NOT NULL DEFAULT 'open', -- open/closed/renovating
  tags            varchar(255),
  business_hours  varchar(120),
  location        point,
  commission_rate numeric(5,2) NOT NULL DEFAULT 0,
  extra_config    jsonb NOT NULL DEFAULT '{}',
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  is_deleted      boolean NOT NULL DEFAULT false
);

-- 角色
CREATE TABLE roles (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  code        varchar(40) NOT NULL,
  name        varchar(80) NOT NULL,
  scope       user_role_scope NOT NULL DEFAULT 'store',
  remark      varchar(255),
  created_at  timestamptz NOT NULL DEFAULT now(),
  is_deleted  boolean NOT NULL DEFAULT false
);

-- 权限点(菜单/按钮/数据范围)
CREATE TABLE permissions (
  id          bigserial PRIMARY KEY,
  code        varchar(80) NOT NULL UNIQUE,
  name        varchar(80) NOT NULL,
  module      varchar(40),
  type        varchar(20) NOT NULL DEFAULT 'menu', -- menu/button/data
  parent_id   bigint,
  sort        integer NOT NULL DEFAULT 0
);

CREATE TABLE role_permissions (
  role_id        bigint NOT NULL REFERENCES roles(id),
  permission_id  bigint NOT NULL REFERENCES permissions(id),
  PRIMARY KEY (role_id, permission_id)
);

-- 系统用户(后台/员工账号)
CREATE TABLE users (
  id              bigserial PRIMARY KEY,
  tenant_id       bigint NOT NULL REFERENCES tenants(id),
  store_id        bigint REFERENCES stores(id),
  username        varchar(60) NOT NULL,
  nickname        varchar(60),
  password_hash   varchar(255) NOT NULL,
  phone           varchar(30),
  email           varchar(120),
  avatar          varchar(255),
  status          varchar(20) NOT NULL DEFAULT 'active',
  last_login_at   timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  is_deleted      boolean NOT NULL DEFAULT false,
  UNIQUE (tenant_id, username)
);

CREATE TABLE user_roles (
  user_id  bigint NOT NULL REFERENCES users(id),
  role_id  bigint NOT NULL REFERENCES roles(id),
  PRIMARY KEY (user_id, role_id)
);

-- 刷新令牌(应用层加密存储)
CREATE TABLE refresh_tokens (
  id          bigserial PRIMARY KEY,
  user_id     bigint NOT NULL REFERENCES users(id),
  token_hash  varchar(255) NOT NULL,
  expires_at  timestamptz NOT NULL,
  revoked     boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 2. 商品中心
-- -----------------------------------------------------------------------------
CREATE TABLE categories (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint REFERENCES stores(id),
  parent_id   bigint,
  name        varchar(80) NOT NULL,
  icon        varchar(255),
  sort        integer NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now(),
  is_deleted  boolean NOT NULL DEFAULT false
);

CREATE TABLE units (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  name        varchar(40) NOT NULL,
  code        varchar(20),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE products (
  id              bigserial PRIMARY KEY,
  tenant_id       bigint NOT NULL REFERENCES tenants(id),
  store_id        bigint REFERENCES stores(id),
  category_id     bigint REFERENCES categories(id),
  name            varchar(120) NOT NULL,
  code            varchar(40),
  cover           varchar(255),
  images          jsonb NOT NULL DEFAULT '[]',
  description     text,
  unit_id         bigint REFERENCES units(id),
  base_price      numeric(14,2) NOT NULL DEFAULT 0,
  status          varchar(20) NOT NULL DEFAULT 'on', -- on/off/draft
  sort            integer NOT NULL DEFAULT 0,
  sales_count     integer NOT NULL DEFAULT 0,
  tags            varchar(255),
  recipe_material jsonb NOT NULL DEFAULT '{}', -- 与BOM/原料绑定引用
  extra_attrs     jsonb NOT NULL DEFAULT '{}',
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  is_deleted      boolean NOT NULL DEFAULT false
);

-- 规格(分量/大小, 不同价)
CREATE TABLE product_specs (
  id          bigserial PRIMARY KEY,
  product_id  bigint NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name        varchar(60) NOT NULL,
  price       numeric(14,2) NOT NULL DEFAULT 0,
  sort        integer NOT NULL DEFAULT 0
);

-- 加料(单选/多选, 独立计价)
CREATE TABLE product_addons (
  id          bigserial PRIMARY KEY,
  product_id  bigint NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name        varchar(60) NOT NULL,
  price       numeric(14,2) NOT NULL DEFAULT 0,
  required    boolean NOT NULL DEFAULT false,
  sort        integer NOT NULL DEFAULT 0
);

-- 自定义属性(辣度/温度/做法)
CREATE TABLE product_attributes (
  id          bigserial PRIMARY KEY,
  product_id  bigint NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  attr_name   varchar(40) NOT NULL,
  attr_value  varchar(120),
  sort        integer NOT NULL DEFAULT 0
);

-- -----------------------------------------------------------------------------
-- 3. 订单 / 收银 / 评价
-- -----------------------------------------------------------------------------
CREATE TABLE orders (
  id              bigserial PRIMARY KEY,
  tenant_id       bigint NOT NULL REFERENCES tenants(id),
  store_id        bigint NOT NULL REFERENCES stores(id),
  order_no        varchar(40) NOT NULL UNIQUE,
  channel         order_channel NOT NULL,
  status          order_status NOT NULL DEFAULT 'pending',
  member_id       bigint,
  table_no        varchar(20),
  pickup_code     varchar(20),
  -- 金额
  goods_amount    numeric(14,2) NOT NULL DEFAULT 0,
  delivery_fee    numeric(14,2) NOT NULL DEFAULT 0,
  discount_amount numeric(14,2) NOT NULL DEFAULT 0,
  pay_amount      numeric(14,2) NOT NULL DEFAULT 0,
  platform_subsidy numeric(14,2) NOT NULL DEFAULT 0,
  commission      numeric(14,2) NOT NULL DEFAULT 0,
  merchant_income  numeric(14,2) NOT NULL DEFAULT 0,
  -- 支付
  pay_method      varchar(20), -- wechat/alipay/balance/counter/cod
  paid_at         timestamptz,
  remark          varchar(255),
  source          varchar(30), -- mini_program/selfpickup/...
  extra           jsonb NOT NULL DEFAULT '{}',
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  is_deleted      boolean NOT NULL DEFAULT false
);
CREATE INDEX idx_orders_store_time ON orders(store_id, created_at);

CREATE TABLE order_items (
  id          bigserial PRIMARY KEY,
  order_id    bigint NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id  bigint REFERENCES products(id),
  spec_id     bigint REFERENCES product_specs(id),
  name        varchar(120) NOT NULL,
  price       numeric(14,2) NOT NULL,
  quantity    integer NOT NULL DEFAULT 1,
  amount      numeric(14,2) NOT NULL,
  remark      varchar(255)
);

CREATE TABLE order_item_addons (
  id          bigserial PRIMARY KEY,
  order_item_id bigint NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
  addon_id    bigint REFERENCES product_addons(id),
  name        varchar(60) NOT NULL,
  price       numeric(14,2) NOT NULL
);

CREATE TABLE refunds (
  id              bigserial PRIMARY KEY,
  tenant_id       bigint NOT NULL REFERENCES tenants(id),
  order_id        bigint NOT NULL REFERENCES orders(id),
  refund_no       varchar(40) NOT NULL UNIQUE,
  amount          numeric(14,2) NOT NULL,
  reason          varchar(255),
  status          varchar(20) NOT NULL DEFAULT 'refunding', -- refunding/success/closed
  applicant_id     bigint,
  approver_id     bigint,
  approved_at     timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE reviews (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint REFERENCES stores(id),
  order_id    bigint REFERENCES orders(id),
  member_id   bigint,
  score       integer NOT NULL DEFAULT 5,
  content     text,
  reply       text,
  reply_at    timestamptz,
  status      varchar(20) NOT NULL DEFAULT 'visible',
  created_at  timestamptz NOT NULL DEFAULT now(),
  is_deleted  boolean NOT NULL DEFAULT false
);

-- -----------------------------------------------------------------------------
-- 4. 会员 / 储值 / 积分 / 营销
-- -----------------------------------------------------------------------------
CREATE TABLE members (
  id              bigserial PRIMARY KEY,
  tenant_id       bigint NOT NULL REFERENCES tenants(id),
  openid          varchar(80),
  unionid         varchar(80),
  nickname        varchar(60),
  avatar          varchar(255),
  phone           varchar(30),
  gender          varchar(10),
  birthday        date,
  balance         numeric(14,2) NOT NULL DEFAULT 0,
  points          integer NOT NULL DEFAULT 0,
  status          varchar(20) NOT NULL DEFAULT 'active',
  last_visit_at   timestamptz,
  extra           jsonb NOT NULL DEFAULT '{}',
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  is_deleted      boolean NOT NULL DEFAULT false
);

CREATE TABLE member_tags (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  name        varchar(60) NOT NULL,
  color       varchar(20)
);

CREATE TABLE member_tag_rel (
  member_id  bigint NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  tag_id     bigint NOT NULL REFERENCES member_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (member_id, tag_id)
);

CREATE TABLE wallet_transactions (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  member_id   bigint NOT NULL REFERENCES members(id),
  type        varchar(20) NOT NULL, -- recharge/consume/refund
  amount      numeric(14,2) NOT NULL,
  balance_after numeric(14,2) NOT NULL,
  order_id    bigint REFERENCES orders(id),
  remark      varchar(255),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE coupons (
  id              bigserial PRIMARY KEY,
  tenant_id       bigint NOT NULL REFERENCES tenants(id),
  name            varchar(80) NOT NULL,
  coupon_type     varchar(20) NOT NULL, -- cash/discount/freight/gift
  value           numeric(14,2) NOT NULL DEFAULT 0,  -- 面额/折扣
  threshold       numeric(14,2) NOT NULL DEFAULT 0,  -- 满用门槛
  valid_days      integer,
  valid_from      date,
  valid_to        date,
  status          varchar(20) NOT NULL DEFAULT 'active',
  rules           jsonb NOT NULL DEFAULT '{}',
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE member_coupons (
  id          bigserial PRIMARY KEY,
  member_id   bigint NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  coupon_id   bigint NOT NULL REFERENCES coupons(id),
  status      varchar(20) NOT NULL DEFAULT 'unused', -- unused/used/expired
  obtained_at timestamptz NOT NULL DEFAULT now(),
  used_at     timestamptz,
  order_id    bigint REFERENCES orders(id)
);

CREATE TABLE promotions (
  id              bigserial PRIMARY KEY,
  tenant_id       bigint NOT NULL REFERENCES tenants(id),
  store_id        bigint REFERENCES stores(id),
  name            varchar(80) NOT NULL,
  promo_type      varchar(30) NOT NULL, -- full_reduce/full_gift/second_discount/exchange/newcomer/signin/points...
  rules           jsonb NOT NULL DEFAULT '{}',
  status          varchar(20) NOT NULL DEFAULT 'active',
  started_at      timestamptz,
  ended_at        timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 5. 库存管理
-- -----------------------------------------------------------------------------
CREATE TABLE materials (
  id              bigserial PRIMARY KEY,
  tenant_id       bigint NOT NULL REFERENCES tenants(id),
  code            varchar(40),
  name            varchar(120) NOT NULL,
  category        varchar(40),
  unit            varchar(20),
  spec            varchar(80),
  safety_stock    numeric(14,2) NOT NULL DEFAULT 0,
  cost_price      numeric(14,2) NOT NULL DEFAULT 0,
  status          varchar(20) NOT NULL DEFAULT 'active',
  extra           jsonb NOT NULL DEFAULT '{}',
  created_at      timestamptz NOT NULL DEFAULT now(),
  is_deleted      boolean NOT NULL DEFAULT false
);

CREATE TABLE suppliers (
  id              bigserial PRIMARY KEY,
  tenant_id       bigint NOT NULL REFERENCES tenants(id),
  name            varchar(120) NOT NULL,
  contact         varchar(60),
  phone           varchar(30),
  address         varchar(255),
  status          varchar(20) NOT NULL DEFAULT 'active',
  extra           jsonb NOT NULL DEFAULT '{}',
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- 库存台账(按门店+物料+批次)
CREATE TABLE stock_accounts (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint NOT NULL REFERENCES stores(id),
  material_id bigint NOT NULL REFERENCES materials(id),
  lot_no      varchar(40),
  qty         numeric(14,2) NOT NULL DEFAULT 0,
  amount      numeric(14,2) NOT NULL DEFAULT 0,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (store_id, material_id, lot_no)
);

CREATE TABLE stock_in_bills (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint NOT NULL REFERENCES stores(id),
  bill_no     varchar(40) NOT NULL UNIQUE,
  in_type     stock_in_type NOT NULL,
  supplier_id bigint REFERENCES suppliers(id),
  status      bill_status NOT NULL DEFAULT 'draft',
  total_qty   numeric(14,2) NOT NULL DEFAULT 0,
  total_amount numeric(14,2) NOT NULL DEFAULT 0,
  remark      varchar(255),
  approver_id bigint,
  approved_at timestamptz,
  created_by  bigint,
  created_at  timestamptz NOT NULL DEFAULT now(),
  is_deleted  boolean NOT NULL DEFAULT false
);

CREATE TABLE stock_in_items (
  id          bigserial PRIMARY KEY,
  bill_id     bigint NOT NULL REFERENCES stock_in_bills(id) ON DELETE CASCADE,
  material_id bigint NOT NULL REFERENCES materials(id),
  lot_no      varchar(40),
  qty         numeric(14,2) NOT NULL,
  price       numeric(14,2) NOT NULL,
  amount      numeric(14,2) NOT NULL,
  remark      varchar(255)
);

CREATE TABLE stock_out_bills (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint NOT NULL REFERENCES stores(id),
  bill_no     varchar(40) NOT NULL UNIQUE,
  out_type    stock_out_type NOT NULL,
  status      bill_status NOT NULL DEFAULT 'draft',
  total_qty   numeric(14,2) NOT NULL DEFAULT 0,
  total_amount numeric(14,2) NOT NULL DEFAULT 0,
  remark      varchar(255),
  approver_id bigint,
  approved_at timestamptz,
  created_by  bigint,
  created_at  timestamptz NOT NULL DEFAULT now(),
  is_deleted  boolean NOT NULL DEFAULT false
);

CREATE TABLE stock_out_items (
  id          bigserial PRIMARY KEY,
  bill_id     bigint NOT NULL REFERENCES stock_out_bills(id) ON DELETE CASCADE,
  material_id bigint NOT NULL REFERENCES materials(id),
  lot_no      varchar(40),
  qty         numeric(14,2) NOT NULL,
  price       numeric(14,2) NOT NULL,
  amount      numeric(14,2) NOT NULL
);

CREATE TABLE transfer_bills (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  from_store_id bigint REFERENCES stores(id),
  to_store_id   bigint REFERENCES stores(id),
  bill_no     varchar(40) NOT NULL UNIQUE,
  direction   varchar(20) NOT NULL, -- out_init/in_init/inner
  status      bill_status NOT NULL DEFAULT 'draft',
  remark      varchar(255),
  created_by  bigint,
  approved_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now(),
  is_deleted  boolean NOT NULL DEFAULT false
);

CREATE TABLE transfer_items (
  id          bigserial PRIMARY KEY,
  bill_id     bigint NOT NULL REFERENCES transfer_bills(id) ON DELETE CASCADE,
  material_id bigint NOT NULL REFERENCES materials(id),
  qty         numeric(14,2) NOT NULL,
  amount      numeric(14,2) NOT NULL
);

CREATE TABLE stock_check_bills (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint NOT NULL REFERENCES stores(id),
  bill_no     varchar(40) NOT NULL UNIQUE,
  check_mode  varchar(20) NOT NULL, -- plain/bom/multi_unit
  status      bill_status NOT NULL DEFAULT 'draft',
  remark      varchar(255),
  created_at  timestamptz NOT NULL DEFAULT now(),
  is_deleted  boolean NOT NULL DEFAULT false
);

CREATE TABLE stock_check_items (
  id          bigserial PRIMARY KEY,
  bill_id     bigint NOT NULL REFERENCES stock_check_bills(id) ON DELETE CASCADE,
  material_id bigint NOT NULL REFERENCES materials(id),
  book_qty    numeric(14,2) NOT NULL DEFAULT 0,
  actual_qty  numeric(14,2) NOT NULL DEFAULT 0,
  diff_qty    numeric(14,2) NOT NULL DEFAULT 0,
  diff_amount numeric(14,2) NOT NULL DEFAULT 0,
  surplus_amount numeric(14,2) NOT NULL DEFAULT 0 -- 账存为0盘盈手工录入金额
);

CREATE TABLE price_adjust_bills (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint NOT NULL REFERENCES stores(id),
  bill_no     varchar(40) NOT NULL UNIQUE,
  period_month varchar(7),
  status      bill_status NOT NULL DEFAULT 'draft',
  remark      varchar(255),
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 6. 采购管理
-- -----------------------------------------------------------------------------
CREATE TABLE purchase_plans (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint REFERENCES stores(id),
  plan_no     varchar(40) NOT NULL UNIQUE,
  status      bill_status NOT NULL DEFAULT 'draft',
  remark      varchar(255),
  created_by  bigint,
  approved_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now(),
  is_deleted  boolean NOT NULL DEFAULT false
);

CREATE TABLE purchase_plan_items (
  id          bigserial PRIMARY KEY,
  plan_id     bigint NOT NULL REFERENCES purchase_plans(id) ON DELETE CASCADE,
  material_id bigint NOT NULL REFERENCES materials(id),
  qty         numeric(14,2) NOT NULL,
  due_date    date,
  remark      varchar(255),
  assigned_to bigint -- 分派采购员
);

CREATE TABLE purchase_orders (
  id              bigserial PRIMARY KEY,
  tenant_id       bigint NOT NULL REFERENCES tenants(id),
  supplier_id     bigint REFERENCES suppliers(id),
  store_id        bigint REFERENCES stores(id),
  order_no        varchar(40) NOT NULL UNIQUE,
  price_plan_id   bigint,
  status          bill_status NOT NULL DEFAULT 'draft',
  total_amount    numeric(14,2) NOT NULL DEFAULT 0,
  ordered_to      varchar(30), -- wechat/web/mobile/portable
  remark          varchar(255),
  created_by      bigint,
  approved_at     timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  is_deleted      boolean NOT NULL DEFAULT false
);

CREATE TABLE purchase_order_items (
  id          bigserial PRIMARY KEY,
  order_id    bigint NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  material_id bigint NOT NULL REFERENCES materials(id),
  qty         numeric(14,2) NOT NULL,
  price       numeric(14,2) NOT NULL,
  amount      numeric(14,2) NOT NULL
);

CREATE TABLE purchase_inquiries (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  inquiry_no  varchar(40) NOT NULL UNIQUE,
  status      bill_status NOT NULL DEFAULT 'draft',
  remark      varchar(255),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE purchase_inquiry_items (
  id          bigserial PRIMARY KEY,
  inquiry_id  bigint NOT NULL REFERENCES purchase_inquiries(id) ON DELETE CASCADE,
  material_id bigint NOT NULL REFERENCES materials(id),
  supplier_id bigint REFERENCES suppliers(id),
  quoted_price numeric(14,2),
  remark      varchar(255)
);

CREATE TABLE purchase_quotes (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  supplier_id bigint REFERENCES suppliers(id),
  quote_no    varchar(40) NOT NULL UNIQUE,
  status      bill_status NOT NULL DEFAULT 'draft',
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE purchase_quote_items (
  id          bigserial PRIMARY KEY,
  quote_id    bigint NOT NULL REFERENCES purchase_quotes(id) ON DELETE CASCADE,
  material_id bigint NOT NULL REFERENCES materials(id),
  price       numeric(14,2) NOT NULL,
  price_mode  varchar(20) -- cost/markup/fixed/direct/discount
);

CREATE TABLE price_plans (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  name        varchar(80) NOT NULL,
  supplier_id bigint REFERENCES suppliers(id),
  invoice_type varchar(40),
  status      varchar(20) NOT NULL DEFAULT 'active',
  rules       jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE purchase_reconciliations (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  supplier_id bigint NOT NULL REFERENCES suppliers(id),
  recon_no    varchar(40) NOT NULL UNIQUE,
  period      varchar(7),
  amount      numeric(14,2) NOT NULL DEFAULT 0,
  status      varchar(20) NOT NULL DEFAULT 'pending', -- pending/confirmed/rejected
  remark      varchar(255),
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 7. BOM 与成本管理
-- -----------------------------------------------------------------------------
CREATE TABLE bom_headers (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  product_id  bigint REFERENCES products(id),
  code        varchar(40),
  name        varchar(120) NOT NULL,
  level       integer NOT NULL DEFAULT 1,
  parent_bom_id bigint REFERENCES bom_headers(id),
  status      varchar(20) NOT NULL DEFAULT 'active',
  version     varchar(20),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  is_deleted  boolean NOT NULL DEFAULT false
);

CREATE TABLE bom_items (
  id          bigserial PRIMARY KEY,
  bom_id      bigint NOT NULL REFERENCES bom_headers(id) ON DELETE CASCADE,
  material_id bigint NOT NULL REFERENCES materials(id),
  qty_per     numeric(14,4) NOT NULL,   -- 每份用量
  unit        varchar(20),
  cost_price  numeric(14,2) NOT NULL DEFAULT 0
);

-- 菜品成本卡(集团/门店)
CREATE TABLE dish_cost_cards (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint REFERENCES stores(id),
  product_id  bigint REFERENCES products(id),
  bom_id      bigint REFERENCES bom_headers(id),
  scope       varchar(20) NOT NULL DEFAULT 'store', -- group/store
  standard_cost numeric(14,2) NOT NULL DEFAULT 0,
  sale_price  numeric(14,2) NOT NULL DEFAULT 0,
  gross_margin numeric(5,2) NOT NULL DEFAULT 0,
  deduct_mode varchar(20), -- theoretical/actual/virtual
  extra       jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  is_deleted  boolean NOT NULL DEFAULT false
);

-- 理论耗用(按BOM×销量)
CREATE TABLE material_usage_theory (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint REFERENCES stores(id),
  product_id  bigint REFERENCES products(id),
  material_id bigint REFERENCES materials(id),
  period      varchar(7) NOT NULL,
  sales_qty   numeric(14,2) NOT NULL DEFAULT 0,
  theory_qty   numeric(14,4) NOT NULL DEFAULT 0,
  actual_qty  numeric(14,4) NOT NULL DEFAULT 0,
  variance_qty numeric(14,4) NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (store_id, product_id, material_id, period)
);

-- -----------------------------------------------------------------------------
-- 8. 人事 / 排班 / 考勤 / 培训
-- -----------------------------------------------------------------------------
CREATE TABLE employees (
  id              bigserial PRIMARY KEY,
  tenant_id       bigint NOT NULL REFERENCES tenants(id),
  store_id        bigint REFERENCES stores(id),
  user_account_id bigint REFERENCES users(id),
  name            varchar(60) NOT NULL,
  phone           varchar(30),
  position        varchar(40),
  status          varchar(20) NOT NULL DEFAULT 'active',
  entry_date      date,
  contract_expire date,
  health_cert_expire date,
  id_card_masked  varchar(40),
  extra           jsonb NOT NULL DEFAULT '{}',
  created_at      timestamptz NOT NULL DEFAULT now(),
  is_deleted      boolean NOT NULL DEFAULT false
);

CREATE TABLE shifts (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  name        varchar(40) NOT NULL,
  start_time  time NOT NULL,
  end_time    time NOT NULL,
  break_min   integer NOT NULL DEFAULT 0
);

CREATE TABLE schedules (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint NOT NULL REFERENCES stores(id),
  employee_id bigint NOT NULL REFERENCES employees(id),
  shift_id    bigint REFERENCES shifts(id),
  work_date   date NOT NULL,
  role        varchar(40),
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (employee_id, work_date)
);

CREATE TABLE attendances (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint REFERENCES stores(id),
  employee_id bigint NOT NULL REFERENCES employees(id),
  work_date   date NOT NULL,
  clock_in    timestamptz,
  clock_out   timestamptz,
  check_in_method varchar(20), -- wifi/field
  hours       numeric(6,2) NOT NULL DEFAULT 0,
  status      varchar(20) NOT NULL DEFAULT 'normal', -- normal/abnormal/leave/overtime
  remark      varchar(255),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE leave_requests (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  employee_id bigint NOT NULL REFERENCES employees(id),
  type        varchar(20) NOT NULL, -- leave/overtime/leaveadj
  start_at    timestamptz NOT NULL,
  end_at      timestamptz NOT NULL,
  reason      varchar(255),
  status      varchar(20) NOT NULL DEFAULT 'pending',
  approver_id bigint,
  approved_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE trainings (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  title       varchar(120) NOT NULL,
  content     text,
  course_type varchar(30),
  status      varchar(20) NOT NULL DEFAULT 'active',
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE training_records (
  id          bigserial PRIMARY KEY,
  training_id bigint NOT NULL REFERENCES trainings(id) ON DELETE CASCADE,
  employee_id bigint NOT NULL REFERENCES employees(id),
  progress    numeric(5,2) NOT NULL DEFAULT 0,
  passed      boolean NOT NULL DEFAULT false,
  finished_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 9. 营运巡检 / 设备
-- -----------------------------------------------------------------------------
CREATE TABLE inspection_templates (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  name        varchar(120) NOT NULL,
  scene       varchar(30), -- open/duty/close/clean/maintain
  items       jsonb NOT NULL DEFAULT '[]',
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE inspection_tasks (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint NOT NULL REFERENCES stores(id),
  template_id bigint REFERENCES inspection_templates(id),
  assignee_id bigint REFERENCES employees(id),
  due_date    date,
  status      varchar(20) NOT NULL DEFAULT 'pending', -- pending/done/overdue/closed
  remark      varchar(255),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE inspection_records (
  id          bigserial PRIMARY KEY,
  task_id     bigint NOT NULL REFERENCES inspection_tasks(id) ON DELETE CASCADE,
  item_name   varchar(120) NOT NULL,
  result      varchar(20) NOT NULL, -- ok/ng/n_a
  photo_urls  jsonb NOT NULL DEFAULT '[]',
  remark      varchar(255),
  score       integer,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE devices (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint REFERENCES stores(id),
  name        varchar(120) NOT NULL,
  code        varchar(40),
  purchase_date date,
  last_maintain date,
  next_maintain date,
  status      varchar(20) NOT NULL DEFAULT 'active',
  remark      varchar(255),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE device_maintenances (
  id          bigserial PRIMARY KEY,
  device_id   bigint NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  type        varchar(20), -- repair/maintain
  content     varchar(255),
  cost        numeric(14,2) NOT NULL DEFAULT 0,
  happen_at   date,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 10. 财务核算(阿米巴损益)
-- -----------------------------------------------------------------------------
CREATE TABLE accounting_periods (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint NOT NULL REFERENCES stores(id),
  period      varchar(7) NOT NULL, -- YYYY-MM
  status      varchar(20) NOT NULL DEFAULT 'open', -- open/closed
  closed_at   timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (store_id, period)
);

-- 科目行(收入/成本/费用/人工), 计划 vs 实绩
CREATE TABLE pl_lines (
  id              bigserial PRIMARY KEY,
  period_id       bigint NOT NULL REFERENCES accounting_periods(id) ON DELETE CASCADE,
  category        cost_center NOT NULL,
  code            varchar(20),           -- A-1/F-1/l/R ...
  name            varchar(80) NOT NULL,
  description     varchar(255),
  plan_amount     numeric(14,2) NOT NULL DEFAULT 0,   -- 年度计划/当月目标
  last_amount     numeric(14,2) NOT NULL DEFAULT 0,   -- 上月实绩
  actual_amount   numeric(14,2) NOT NULL DEFAULT 0,    -- 本月实绩
  share_ratio     numeric(5,2) NOT NULL DEFAULT 0,    -- 占比%
  achieve_plan    numeric(5,2) NOT NULL DEFAULT 0,     -- 达成预定比%
  achieve_year    numeric(5,2) NOT NULL DEFAULT 0,    -- 年度计划达成比%
  variance        numeric(14,2) NOT NULL DEFAULT 0,   -- 实绩-预定
  sort            integer NOT NULL DEFAULT 0
);

-- 损益汇总指标快照
CREATE TABLE pl_snapshots (
  id                  bigserial PRIMARY KEY,
  period_id           bigint NOT NULL REFERENCES accounting_periods(id) ON DELETE CASCADE,
  sales_amount        numeric(14,2) NOT NULL DEFAULT 0,
  cost_amount         numeric(14,2) NOT NULL DEFAULT 0,
  expense_amount      numeric(14,2) NOT NULL DEFAULT 0,
  labor_amount        numeric(14,2) NOT NULL DEFAULT 0,
  settlement_profit   numeric(14,2) NOT NULL DEFAULT 0, -- 结算收益
  operating_profit    numeric(14,2) NOT NULL DEFAULT 0, -- 经营利益
  settlement_rate     numeric(5,2) NOT NULL DEFAULT 0, -- 结算收益率%
  total_hours         numeric(10,2) NOT NULL DEFAULT 0, -- 总工时
  value_per_hour      numeric(14,2) NOT NULL DEFAULT 0, -- 单位时间附加值
  value_per_person    numeric(14,2) NOT NULL DEFAULT 0, -- 人均附加值
  labor_cost_per_hour numeric(14,2) NOT NULL DEFAULT 0,
  breakeven_sales     numeric(14,2) NOT NULL DEFAULT 0,
  breakeven_safety    numeric(5,2) NOT NULL DEFAULT 0,
  customer_count      integer NOT NULL DEFAULT 0,
  extra               jsonb NOT NULL DEFAULT '{}',
  created_at          timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 11. 第三方连接器
-- -----------------------------------------------------------------------------
CREATE TABLE connectors (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  platform    varchar(40) NOT NULL, -- meituan/keruyun/taobao_ele/gaoding/dingtalk/wework
  conn_type   connector_type NOT NULL DEFAULT 'api',
  name        varchar(80) NOT NULL,
  status      varchar(20) NOT NULL DEFAULT 'active',
  config      jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- 凭据(加密密文)
CREATE TABLE connector_credentials (
  id          bigserial PRIMARY KEY,
  connector_id bigint NOT NULL REFERENCES connectors(id) ON DELETE CASCADE,
  access_token_cipher   text,
  refresh_token_cipher  text,
  token_expires_at      timestamptz,
  extra                 jsonb NOT NULL DEFAULT '{}',
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE connector_sync_logs (
  id          bigserial PRIMARY KEY,
  connector_id bigint NOT NULL REFERENCES connectors(id) ON DELETE CASCADE,
  store_id    bigint REFERENCES stores(id),
  direction   varchar(20) NOT NULL DEFAULT 'pull',
  status      varchar(20) NOT NULL DEFAULT 'success',
  records     integer NOT NULL DEFAULT 0,
  error       text,
  started_at  timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);

-- -----------------------------------------------------------------------------
-- 12. AI 工作流 / 技能 / 报告
-- -----------------------------------------------------------------------------
CREATE TABLE ai_skills (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint REFERENCES tenants(id), -- null=平台预制
  code        varchar(40) NOT NULL,
  name        varchar(80) NOT NULL,
  description text,
  connectors  jsonb NOT NULL DEFAULT '[]',
  prompt_tpl  text,
  output_schema jsonb,
  status      varchar(20) NOT NULL DEFAULT 'active',
  created_at  timestamptz NOT NULL DEFAULT now(),
  is_deleted  boolean NOT NULL DEFAULT false
);

CREATE TABLE ai_workflows (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  skill_id    bigint REFERENCES ai_skills(id),
  name        varchar(80) NOT NULL,
  cron_expr   varchar(40),
  steps       jsonb NOT NULL DEFAULT '[]',
  push_target jsonb NOT NULL DEFAULT '{}', -- IM 群/人
  status      varchar(20) NOT NULL DEFAULT 'active',
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE ai_workflow_runs (
  id          bigserial PRIMARY KEY,
  workflow_id bigint NOT NULL REFERENCES ai_workflows(id) ON DELETE CASCADE,
  status      report_status NOT NULL DEFAULT 'pending',
  input_ctx   jsonb NOT NULL DEFAULT '{}',
  output_ctx  jsonb NOT NULL DEFAULT '{}',
  error       text,
  started_at  timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz
);

CREATE TABLE reports (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  store_id    bigint REFERENCES stores(id),
  run_id      bigint REFERENCES ai_workflow_runs(id),
  title       varchar(120) NOT NULL,
  report_type varchar(30), -- daily/inspection/diagnosis/planning
  format      varchar(20) NOT NULL DEFAULT 'html',
  file_url    varchar(255),
  summary     text,
  status      report_status NOT NULL DEFAULT 'pending',
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- 13. 系统: 消息 / 文件 / 审计 / 配置
-- -----------------------------------------------------------------------------
CREATE TABLE notifications (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  user_id     bigint REFERENCES users(id),
  channel     varchar(20) NOT NULL, -- inapp/sms/wechat/dingtalk/wework
  title       varchar(120),
  content     text,
  biz_type    varchar(40),
  biz_id      bigint,
  read_at     timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE files (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  bucket      varchar(40),
  file_name   varchar(255),
  file_url    varchar(255),
  mime_type   varchar(60),
  size_bytes  bigint,
  uploaded_by bigint,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint NOT NULL REFERENCES tenants(id),
  user_id     bigint,
  action      varchar(60) NOT NULL,
  target_type varchar(40),
  target_id   bigint,
  before_val  jsonb,
  after_val   jsonb,
  ip          varchar(40),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sys_configs (
  id          bigserial PRIMARY KEY,
  tenant_id   bigint REFERENCES tenants(id),
  config_key  varchar(60) NOT NULL,
  config_value jsonb NOT NULL DEFAULT '{}',
  remark      varchar(255),
  UNIQUE (tenant_id, config_key)
);

-- -----------------------------------------------------------------------------
-- 索引补充
-- -----------------------------------------------------------------------------
CREATE INDEX idx_orders_member   ON orders(member_id);
CREATE INDEX idx_products_cat     ON products(category_id);
CREATE INDEX idx_stock_material  ON stock_accounts(material_id);
CREATE INDEX idx_pl_lines_period ON pl_lines(period_id);
CREATE INDEX idx_reports_store    ON reports(store_id, created_at);
CREATE INDEX idx_audit_tenant    ON audit_logs(tenant_id, created_at);
