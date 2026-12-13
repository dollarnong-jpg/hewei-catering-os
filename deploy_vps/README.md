# 服务器部署（常驻，7×24）

一台 2 核 2G 的 Linux 服务器（Ubuntu/Debian）即可，无需域名。

## 三步

1. 把仓库拉到服务器：`git clone https://github.com/dollarnong-jpg/hewei-catering-os`
2. 进入部署目录：`cd hewei-catering-os/deploy_vps`
3. 执行：`bash deploy.sh`

完成后打开 `http://服务器IP/`，用 `13800000001 / 123456` 登录。
前端和后端在同一个地址下，没有跨域问题，数据直接写服务器。

## 说明

- 数据文件：`deploy_vps/data/app.db`（建议定期备份）
- 开机自启：Docker 容器 `restart: unless-stopped`，服务器重启会自动拉起
- 有域名时：把 `Caddyfile` 里的 `:80` 改成你的域名，Caddy 自动申请 HTTPS
- 端口：需要放行 80（有域名时再放行 443）
