# 多多餐饮 · 独立工作区部署说明

本版本使用 Node.js 24 内置 SQLite，适合单实例小规模试运行。网页和数据接口部署在同一个域名的根路径。原 GitHub Pages 继续提供共享测试，不能在该地址部署本服务。新组织从空白业务库开始，不连接共享测试库，不导入测试数据。

## 本机启动

解压部署包后，在包含 console 和 private 两个目录的文件夹中运行。服务器需持久化磁盘，服务账号对数据库目录需要读写权限。以下示例适用于 Bash，口令由操作者在终端交互输入，至少 12 位。

```bash
node --version
export TZ=Asia/Shanghai
export DB_FILE="$PWD/private/workspace.sqlite"
create_catering_user() {
  local pass
  read -rs -p "新账号口令 " pass
  printf '\n'
  printf '%s' "$pass" | node private/server.cjs user "$@"
}
create_catering_user admin org01 HQ_ADMIN
node private/server.cjs
```

打开 <http://127.0.0.1:4390/> 登录，先维护品牌、门店、供应商和订货方案。所有账号命令与服务进程使用相同的 DB_FILE。账号名在整个实例内唯一，第二个参数为组织编码，门店与供应商的最后一个参数必须与档案编码一致。

```bash
create_catering_user store01 org01 STORE S001
create_catering_user supplier01 org01 SUPPLIER P001
create_catering_user kitchen org01 FACTORY
create_catering_user buyer org01 PURCHASER
create_catering_user finance org01 FINANCE
create_catering_user region org01 REGION_MANAGER
create_catering_user menu org01 MERCHANDISER
```

停用账号运行 `node private/server.cjs disable 账号名`，这会删除该登录账号和会话，保留业务记录。更换口令时停用后按原编码和范围重新建立账号。登录有效期 8 小时。

## 部署到托管平台

- 部署目录保留 console 与 private 的相对位置，启动命令为 `node private/server.cjs`，无需安装第三方依赖。
- 设置 `TZ=Asia/Shanghai`，`PUBLIC_ORIGIN=https://实际域名`，不带末尾斜杠。默认监听 `127.0.0.1:4390`，同机反向代理提供 HTTPS。需要容器内监听时可设置 `HOST=0.0.0.0` 和平台分配的 `PORT`。仅通过平台 HTTPS 入口开放服务。
- 用 `DB_FILE` 指向持久卷内的数据库文件，保持一个写入实例。代理透传 Cookie、Origin，禁用页面及数据缓存。平台健康检查可用 `GET /login`。请勿把数据库、备份或运行目录设为静态站点根目录。
- 账号管理通过托管终端执行，先用独立验收组织跑通下单、接单、发货、验收、日报和核算，再创建空白正式组织。验收数据与正式组织分别保存。
- 定期用 SQLite 的在线备份功能制作数据库备份，存入独立的受控存储并演练恢复。停服后可在新目录恢复备份并切换 DB_FILE。数据库包含账号与会话，恢复后应清理旧会话。网页 JSON 导出只含当前可见业务数据，不能代替数据库备份。

## 使用边界

- 门店、供应商按档案编码限定范围。区域经理和工厂账号当前覆盖本组织相应业务，未按区域或单个工厂继续细分。总部岗位使用内置权限，角色说明页仅维护档案。
- 组织级快照按版本合并。单次请求上限 10 MB，保留最近约 40 个写入前版本。图片也占用快照空间。应先按实际数据规模做容量测试，持续大批量使用前需拆分单据和图片存储。
- 独立版表单草稿保留在当前浏览器，按组织、账号、岗位和授权范围区分，供下次登录继续填写。请勿使用公共设备。未同步的业务变更只在当前网页内存中，草稿不能代替提交。以界面显示“已同步”为准，提示冲突时请先保留未同步内容，核对后再录入。
- 业务金额按人民币元登记。微信、支付宝等收款方式仅用于登记。支付、收银平台 API、ERP、AI 与第三方消息尚未接入。对外营业前仍需在目标主机核验域名、备份恢复、账号范围和各门店的实际业务口径。
