# Cart Clash · 超市抢购

[直接游玩](https://11i.xyz/hu-sihan/cart-clash) · [Jam 街机](https://11i.xyz/jam)

四人同场，空位由电脑补齐。每局 60 秒。用 WASD、方向键或拖动控制购物车。抢齐草莓、牛奶和面包，进入顶部绿色收银区自动结账。空格或触屏冲刺可以撞掉对手手里自己还缺的一件商品。9 秒内再次结账有连续加分，开局第 22 至 30 秒及最后 10 秒得分翻倍。

## 本地运行

构建成品在 `dist/index.html`，可以直接打开。加上 `?practice=1&lang=zh` 可离线练习。联机版使用 iuiu 生产项目，日常测试建议使用练习模式。

使用 Node.js 22 或更新版本，在本目录运行以下命令。

```sh
npm install
npm test
npm run build
```

源码入口是 `client.js`，规则和机器人在 `game.js`，像素图形和字体在 `art.js`。根目录的 `index.html` 是界面模板。构建器将模板、代码与锁定版本的 SDK 打包成一个 HTML 文件。

## 联机与发布

- 浏览器先恢复宿主身份或申请匿名游客。邀请链接使用 `?room=房间号`。普通入口查找尚有空位的公开 Cart Clash 房间，否则创建新房间。
- 房主模拟游戏并定期发送房间快照。其他客户端提交操作，预测本地移动并插值显示对手。房主离开时下一位玩家接管。机器人不提交成绩。
- 榜单使用 iuiu 的 global 签名对局令牌。权威模拟在房主客户端，榜单依赖平台校验，未部署独立裁判服务器。
- `iuiu.config.json` 只含公开配置。开发者登录凭据应始终保存在工程外。项目已包含 `iuiu-jam` 标签和四张本地化截图。

在可以访问 11i.xyz 的终端登录项目所有者账号后，按需运行以下命令。

```sh
npx @iuiu-game/cli login --endpoint https://11i.xyz
npx @iuiu-game/cli verify
npx @iuiu-game/cli publish --distribute all --json --dry-run
npx @iuiu-game/cli publish --distribute all --json
```

CLI 0.3.4 在第 8 项可能输出 `undefined delivered`。请核实模拟推送返回的送达数，平台要求两名验证游客先成为好友。如果项目没有绑定额外渠道，最后一条命令可能在站内发布成功后返回渠道错误。仅发布 iuiu 站内版本可将 `--distribute all` 换成 `--no-distribute`。

本项目使用 MIT 许可的 @iuiu-game/sdk 0.1.4 和 @iuiu-game/cli 0.3.4。游戏美术、字体和音效由代码绘制或合成。
