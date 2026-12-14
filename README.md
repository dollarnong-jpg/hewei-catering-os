# 多多餐饮 · 连锁经营管理平台

[共享测试](https://dollarnong-jpg.github.io/hewei-catering-os/) · [独立演示](https://dollarnong-jpg.github.io/hewei-catering-os/hq-admin/index.html?demo=1) · [空白工作区](https://dollarnong-jpg.github.io/hewei-catering-os/hq-admin/index.html?demo=1&blank=1)

共享测试允许访客读写，岗位切换只控制菜单。请勿填入真实个人信息、正式账目或敏感资料。独立演示和空白工作区分别保存在当前浏览器中。

| 模块 | 位置 |
|---|---|
| 总部及三个业务工作台 | [统一网页源码与启动说明](hewei-os/console/README.md) |
| 自动化验收 | [业务计算测试](hewei-os/tests/ledger.cjs) 和 [浏览器测试](hewei-os/tests/console.cjs) |
| 原生小程序及独立服务 | [四端工程说明](hewei-os/README.md) |
| 产品资料 | [原始需求](docs/PRD.md) 和 [设计索引](hewei-os/项目总索引.md) |

GitHub Pages 从 `hewei-os/console` 发布到 `/hq-admin/`，保留总部、门店、供应商、加工厂原入口。旧网页源码可从提交 `4b0c619` 查阅。根目录的历史后端、小程序、SQL 和部署脚手架不参与 Pages 构建。原生小程序对接单独的服务，不能把网页测试库当作正式生产库。

在仓库根目录运行 `node hewei-os/tests/ledger.cjs` 可测试业务计算。浏览器验收需启动预览服务并安装 Playwright，详见网页说明。
