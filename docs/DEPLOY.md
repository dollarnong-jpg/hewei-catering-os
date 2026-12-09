# 部署与上 GitHub 指南

## 一、当前环境状态
- 仓库已在本地初始化并完成首次提交（commit 见 `git log`）。
- 本环境**未登录 GitHub、无可推送凭据**（`gh auth status` 未登录，环境内令牌校验 401），因此暂未推送到远端。
- 代码已通过：`python -m py_compile` 全量编译、应用导入检查（83 条路由）、健康检查冒烟测试。

## 二、推送到 GitHub（任选其一）

### 方式 A：已有空仓库（推荐）
在 GitHub 新建一个空仓库（不要勾选 README/LICENSE 初始化），拿到仓库地址，例如：
`https://github.com/<你的账号>/catering-cloud.git`

在本目录执行：
```bash
git remote add origin https://github.com/<你的账号>/catering-cloud.git
git branch -M main
git push -u origin main
```
- HTTPS 推送：弹出认证时填 GitHub 用户名 + **Personal Access Token**（不是登录密码）；
- 或配置 SSH key 后改用 `git@github.com:<你的账号>/catering-cloud.git`。

### 方式 B：在本环境完成 gh 设备授权
```bash
gh auth login
# 选择 GitHub.com → HTTPS → 浏览器设备码授权
gh repo create catering-cloud --private --source=. --remote=origin --push
```

### 方式 C：先下载源码，本地自行推送
将本目录打包后在你本机：
```bash
git init && git add -A && git commit -m "init"
git remote add origin <仓库地址>
git push -u origin main
```

## 三、服务端部署（Docker Compose）

### 1. 准备环境
服务器安装 Docker 与 Docker Compose。

### 2. 配置后端环境变量
```bash
cd backend
cp .env.example .env
# 修改：DATABASE_URL、JWT_SECRET、LLM_API_KEY、WECHAT_APPID/SECRET 等
```

### 3. 初始化数据库
```bash
# 起数据库与缓存
cd deploy
docker compose up postgres redis -d

# 建表（首次）
psql -U postgres -d catering_cloud -f ../sql/schema.sql
```

### 4. 启动后端
```bash
cd deploy
docker compose up -d --build
```
- 后端接口：`http://服务器IP:8000`
- 在线文档：`http://服务器IP:8000/docs`
- 健康检查：`http://服务器IP:8000/health`

### 5. 小程序
- 微信开发者工具导入 `miniprogram/`；
- 修改 `miniprogram/app.js` 的 `baseUrl` 为后端公网域名；
- 在微信公众平台配置服务器域名；AppID 填入 `project.config.json`。

## 四、CI 流水线
`.github/workflows/ci.yml` 已配置：推送到 `main` 或 PR 时自动安装依赖、编译检查、应用导入检查。
如需自动部署到 VPS，可在该工作流中追加 SSH 部署步骤（ secrets 配置主机、密钥）。

## 五、上线前检查清单
- [ ] 数据库连接、JWT 密钥、LLM Key 已替换为生产值；
- [ ] 连接器凭据加密存储，未明文落库；
- [ ] 跨租户越权测试通过；
- [ ] 财务核算口径与 PRD 第 6 章一致，关键指标有人工复核流程；
- [ ] 小程序服务器域名已配置、支付/IM 回调地址已联通；
- [ ] 备份、日志、监控与告警已接入。
