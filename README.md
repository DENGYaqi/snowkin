# 捡到一只电子生命

> 第一天，你在沙发缝里捡到一只企鹅。第七天，它给你发了一张「人类领养证」。

<p align="center">
  <img src="docs/screenshots/egg.png" width="30%" alt="初遇，雪夜窗前有一颗带心形花纹的蛋">
  <img src="docs/screenshots/home.png" width="30%" alt="领养后，纸箱企鹅饭团站在小屋的地毯上">
  <img src="docs/screenshots/adoption.png" width="30%" alt="七天后，饭团在领养人一栏盖了爪印">
</p>

这份手机浏览器里的像素宠物礼物，起于一场圣诞寻宝。每个人准备一份不超过 10 元或亲手做的小礼物，藏在家里，谁找到就归谁。这次藏起来的是一张通往 Snowkin 的卡片。聚会散场后，找到它的人还能把一间亮着灯的小屋带走。

[本地试玩](docs/本地试玩说明.md) · [八位伙伴](docs/宠物图鉴.md) · [游戏设计](docs/游戏设计文档.md) · [版本记录](CHANGELOG.md)

## 先敲三下蛋壳

慢慢敲三下，来回抚摸或按住保温。第一只破壳的纸箱企鹅会说「喵。」给它取个名字，选一件见面礼，再让它在领养证上盖个爪印。以后，试试用刚才的节奏敲小屋的窗户。

<p align="center">
  <img src="docs/screenshots/deer.png" width="10%" alt="打卡驯鹿">
  <img src="docs/screenshots/penguin.png" width="10%" alt="纸箱企鹅">
  <img src="docs/screenshots/pine.png" width="10%" alt="南岛小杉">
  <img src="docs/screenshots/snow.png" width="10%" alt="暖炉雪团">
  <img src="docs/screenshots/knight.png" width="10%" alt="饼角骑士">
  <img src="docs/screenshots/crab.png" width="10%" alt="礼盒寄居蟹">
  <img src="docs/screenshots/whale.png" width="10%" alt="灯泡鲸">
  <img src="docs/screenshots/snail.png" width="10%" alt="邮票蜗牛">
</p>

打卡驯鹿想准时下班，纸箱企鹅坚信自己是猫，南岛小杉想在海边结椰子，暖炉雪团特别怕冷。还有饼角骑士、礼盒寄居蟹、灯泡鲸和一位总是迟到的邮递员，邮票蜗牛。

- **在小屋里**，喂食、摸头、拥抱，睡着后沿着床向上滑，替它掖好被角。偶尔会有新朋友来敲窗。
- **出门玩一会儿**，拖动毛线球、接住星星，或找找它藏在哪儿。赢来的星星能换摆件，圣诞过后也能换回日常小屋。
- **一起长大**，每种伙伴都有三种成长形态和三段专属故事。它会记住第一口食物、常玩的游戏和一起做过的选择。满七天、三十天和一年，各有一份纪念。
- **有空再回来**，离开多久都不会扣亲密度。它会照顾自己，偶尔还会带回一颗纽扣或一张旧车票。

## 本地运行

准备好 Git、Node.js 24 和 npm。以下命令会安装锁定的依赖、构建游戏并在本机启动预览。

```bash
git clone https://github.com/DENGYaqi/snowkin.git
cd snowkin
npm ci
npm run build
npm run preview
```

打开 [雪夜小屋](http://127.0.0.1:4768/) 就能遇到饭团。想选其他伙伴或抽一颗新蛋，打开 [礼物卡工坊](http://127.0.0.1:4768/cards.html)。在 Windows 上，首次构建完成后也可以双击 [打开小屋.cmd](打开小屋.cmd)。

[打开 GitHub Pages 正式版](https://dengyaqi.github.io/snowkin/)。纸质卡请继续使用原二维码。礼物卡工坊仅在本地构建中提供。

如果游戏脚本加载失败或超过 8 秒，页面会提供「重新尝试」。存档读取超过 5 秒或被浏览器拒绝时，可以重新读取或选择临时试玩。试玩进度不会自动保存，离开前请点顶部「备份」导出。存储恢复后重新扫码，先检查原进度，再决定是否导入备份。

## 把它带到新手机

进度保存在当前浏览器的本地数据库里。请收藏包含卡号的完整网址，在同一浏览器、同一站点重开。微信和系统浏览器可能各有一份进度。卡号决定初始伙伴，无法找回后来的共同回忆。

换设备或清除浏览器数据前，在「设置 → 搬家箱」导出文件或复制完整文字，保存在浏览器以外。换机后点击「从搬家箱找回」导入，核对昵称和进度再确认。**领养证图片只供纪念。** 备份包含个人填写的信息，请勿公开上传。

## 开发与验证

游戏使用 TypeScript、Canvas 2D 和 Vite。对话由预设文本、性格和互动记录共同决定，无需账号、聊天模型或后端。生产构建会生成离线资源清单，支持 Service Worker 的浏览器完成首次缓存后可断网重开。

| 命令 | 用途 |
| --- | --- |
| `npm run dev` | 启动开发服务。端口不同，存档也独立 |
| `npm test` | 校验八种伙伴、48 个故事的全部选项、成长、离线结算和备份 |
| `npm run build` | 检查类型，构建游戏、礼物卡工坊和离线缓存脚本 |
| `npm run build:pages` | 构建 `/snowkin/` 正式站至 `dist-pages/`，不会自动发布 |
| `npm run test:browser` | 保持预览运行，另开终端执行。需安装 Microsoft Edge，测试会使用独立浏览器环境 |

| 位置 | 内容 |
| --- | --- |
| [life.ts](src/life.ts) · [stories.ts](src/stories.ts) | 成长、时间结算、对话和分支故事 |
| [main.ts](src/main.ts) · [world.ts](src/world.ts) · [pixels.ts](src/pixels.ts) | 手势、小屋、小游戏和像素角色绘制 |
| [vault.ts](src/vault.ts) · [offline.mjs](offline.mjs) | 存档、快照、导入校验和离线缓存 |
| [paper.ts](src/paper.ts) · [cards.ts](src/cards.ts) | 纪念证与可打印礼物卡 |
| [artwork](artwork/) · [public](public/) | 场景与声音原件、游戏加载的压缩资源和字体 |
| [tests](tests/) | 规则测试和浏览器回归测试 |

## 素材与许可

像素字体使用 Fusion Pixel，随附 [字体许可及署名](public/FONT-LICENSE.txt)。第三方依赖遵循各自的许可。项目暂未授予额外的开源许可，如需转载、改编或分发游戏代码、文案、美术或音频，请先联系作者。
