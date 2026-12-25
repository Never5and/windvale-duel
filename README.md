# 风谷对决 · Windvale Duel

**[横屏开玩](https://never5and.github.io/windvale-duel/) · [看 18 秒演示](https://never5and.github.io/windvale-duel/demo.mp4) · [下载离线版](https://github.com/Never5and/windvale-duel/releases/latest/download/Windvale-Duel.html) · [下载 Windows 双屏包](https://github.com/Never5and/windvale-duel/releases/latest/download/Windvale-Duel-Windows-x64.zip)**

两位玩家分坐左右，各守一座主堡。选一名统领，从 16 张卡牌中带 8 张上场，在上下两路派兵、施法、攻塔。发光的风桥每 25 秒换边，第一次过桥的部队会获得护盾。

[![《风谷对决》32∶9 实机画面，左侧为蓝方，右侧为红方](docs/preview.jpg)](https://never5and.github.io/windvale-duel/)

## 选一种方式开始

| 场景 | 开始方法 |
| --- | --- |
| 共用一块横屏 | 打开[网页版](https://never5and.github.io/windvale-duel/)，普通横屏点「开始对战」，超宽屏双方各点准备。 |
| 没有网络 | 下载 [HTML 文件](https://github.com/Never5and/windvale-duel/releases/latest/download/Windvale-Duel.html)，用浏览器打开。音乐、音效、图片都在文件里。 |
| 两块独立屏幕 | 将[双屏包](https://github.com/Never5and/windvale-duel/releases/latest/download/Windvale-Duel-Windows-x64.zip)完整解压到 Windows x64 电脑，双击 `启动双屏.cmd`，保持窗口开启。 |
| 单人 | 在大厅选择「人机练习」，可选轻松、标准或挑战。 |

**两块独立屏幕需要本地房间。** 电脑和两个浏览器需处于同一可信局域网且能互访。在两边输入命令窗口显示的同一个「双屏地址」，保留末尾的六位房间号，分别选「蓝方左屏」和「红方右屏」。直接在两个浏览器里打开网页版会得到两场独立游戏。房间只应在局域网内使用，请勿将服务端口公开到互联网。

在车内仅限车辆停稳、处于驻车状态且系统允许娱乐时使用。游戏不会读取车辆状态。连屏布局需要浏览器能跨屏显示，双屏模式需要两个浏览器同时保持前台。不同车机的支持情况可能有差异。

## 编辑卡组

单击任意卡牌只查看详情。首行 4 张是起手牌，上方 8 张出战，下方 8 张备选。

- **拖动换牌**　把备选牌拖到要换下的出战牌上松手。两张出战牌之间可以拖动换位。松在空白处取消。
- **点按换牌**　点一张牌，再点「替换」。选好目标后可改选，核对两张牌的名称，再点「确认替换」或「确认换位」。
- **撤销与保存**　「撤销」可还原上一次换牌或换位。「保存」只保存自己这侧的卡组。关闭窗口会放弃未保存的修改。

## 玩法与按键

拖牌到己方半场松手，或先点牌再点落点。法术在自己一侧的全场地图上选目标。累计消耗 18 点能量后，点统领头像并选一路发动技能。

| 操作 | 蓝方 · 左 | 红方 · 右 |
| --- | --- | --- |
| 选择手牌 | 1、2、3、4 | 7、8、9、0 |
| 选上路 / 下路 | W / S | ↑ / ↓ |
| 选择统领技 | E | O |

空格暂停或继续，Esc 取消选择或返回。常规对战 2 分 30 秒，最后 45 秒双倍回能。击破主堡立即获胜，时间到则比较拆塔数，平手进入 45 秒加时。

[完整玩法与排障说明](HOW_TO_PLAY.txt) · [版本与校验文件](https://github.com/Never5and/windvale-duel/releases)

## 用源码运行

使用 Node.js 18 或更新版本，在项目根目录执行以下命令。构建和运行不需要下载额外的依赖。

```sh
node build/build.cjs
node test/regression.cjs
```

- 打开 `release/game.html` 可以同屏对战。运行 `node release/server.cjs` 可开启局域网房间。只在本机测试时加 `--local`。
- `node build/build.cjs --pages` 同时更新 `docs/index.html`。GitHub Pages 使用 `main` 分支的 `/docs` 目录。
- `game/` 包含战斗逻辑、渲染、交互和房间服务。`build/assets/` 包含游戏使用的全部图像和音频。美术使用 imagegen 生成，音乐及音效使用 Sound 生成。
- `test/` 包含规则、平衡和浏览器测试。浏览器测试另需 Chrome 和 playwright-core，可通过 `CHROME` 和 `PW_PATH` 指定路径。运行 `node test/deck.cjs` 检查选牌与确认流程，`node test/deck-drag.cjs` 检查双指换牌和撤销，`node test/local.cjs` 测同屏操作，`node test/lan.cjs` 测双屏同步、重连和再战。
- 局域网服务使用 [ws](vendor/ws/LICENSE)。Windows 便携版内含 Node.js 运行环境及相应许可文件。

