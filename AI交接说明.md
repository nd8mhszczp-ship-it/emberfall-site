# AI 交接说明（任何 AI 工具接手本项目前必读）

> 给下一位 AI 的一句话：不管你在哪个平台（WorkBuddy / Trae / ChatGPT / Claude / Cursor / Codex 等），先读完这份文件和 `开发日志.md` 的最后 20 条，再动手改代码。每次改完必须：① 在 `开发日志.md` 追加记录；② 更新本文件的「当前进度」；③ 做一次 Git 提交并推送到远端仓库。

## 1. 项目目标与已拍板决定
- 嘟总（项目主人）的要求：**游戏建设与部署都以网站为中心，所有开发过程留痕、绝不丢失；换任何 AI 工具都能无缝接手，不依赖某个平台的积分**。
- 2026-12-24 嘟总拍板的 3 个决定：
  1. **整站直接换成游戏**：网站根目录 `/` 就是《余烬之地》游戏首页。
  2. **迁到 GitHub 自动部署**（2026-12-24 最终拍板，推翻更早的 GitLab 方案）：代码托管在 GitHub 仓库，GitHub Pages 通过 GitHub Actions 自动部署，`push` 到 `main` 即上线。
  3. **账号**：嘟总自己注册 GitHub 账号。**密码绝对不能发给任何 AI**；AI 操作仓库用细粒度 Personal Access Token（fine-grained PAT，只授权本仓库 Contents 读写），不用时一键吊销。本机 `tools/gh-cli/bin/gh` 已备好免安装 gh CLI。
- 原网站：「专注力研究所」ADHD 科普站（2026-10-29 由 Trae 创建，发布于 Trae 分享域名 `https://dudu.rtaoo.com/`，托管底层为腾讯云 EdgeOne Makers）。
  - **完整备份位置**：本仓库 `adhd-backup/` 目录（6 个 HTML + `assets/` 原样保留，线上可通过 `/adhd-backup/` 访问；游戏顶部导航栏有「原科普站」按钮直达）。
  - 历史原件仍在 `~/Documents/Trae-CN/temp_20261029_03/adhd-site/`（只读保留，不要在那里开发）。

## 2. 目录结构
- `index.html`：**网站首页 = 游戏本体**（纯原生 HTML5 Canvas + JS，零外部依赖，单文件离线可玩）
  - 文件内 `CONFIG` 对象集中存放可调参数：重力、移动速度、跳跃速度、一昼夜秒数、饥饿下降速度、世界尺寸、挖矿距离等
  - 存档 key：`emberfall_web_save_v1`（浏览器 localStorage，仅当前浏览器有效，尚未接云存档）
- `adhd-backup/`：原「专注力研究所」ADHD 科普站完整备份
- `AI交接说明.md`：本文件
- `开发日志.md`：每次改动的追加式时间线记录

## 3. 嘟总的铁律与协作习惯（所有 AI 必须遵守）
1. **说话简短直接，不绕弯**；改功能或装东西前尽量先给预览效果让他看一眼。
2. **线上查资料、开网页、填表单全由 AI 代劳**；嘟总只做人机验证码、输入密码、或最后确认授权。
3. **绝不 kill/pkill 任何进程，绝不重启 WorkBuddy**。需要重启别的应用时让嘟总手动操作。
4. **GitHub / 外网访问必须走本地代理 `http://127.0.0.1:7897`**（先用 `scutil --proxy` 确认开启；代理没开时绝不偷偷直连 GitHub，先提醒嘟总开代理）。
5. 不碰嘟总的其他项目目录（如 DeepSeek Harness 的 `~/Documents/deepseek-harness/`）。

## 4. 部署架构（目标状态）
- **中央仓库（唯一真源）**：GitHub 仓库（待创建，建议名 `emberfall-site`，可见性 Private——注意：GitHub Pages 免费版要求仓库 Public，或用 Pro $4/月才能 Private 发布；先按 Public 约定，嘟总确认后可改）。
- **托管平台**：**GitHub Pages**（仓库根目录已有 `.github/workflows/deploy-pages.yml`，push 到 `main` 自动构建发布，网址形如 `https://<用户名>.github.io/emberfall-site/`）。国内直连 github.io 时快时慢，走嘟总代理 `127.0.0.1:7897` 访问稳定。
- **凭据方式**：AI 推代码用 **fine-grained PAT**（只勾选本仓库 `Contents: Read and write`，设过期时间），存本机钥匙串，**不要写进仓库、不要发在聊天里**；嘟总本人登录用浏览器，密码不经过任何 AI。
- **跨 AI 接力协议**：
  1. 开工先 `git pull`（走代理）并阅读本文件 + `开发日志.md`。
  2. 修改只在本仓库进行；改完本地验证（JS 用 `node --check` 提取校验，或用 Python Playwright 无头 Chrome 跑交互测试）。
  3. 追加 `开发日志.md`、更新本文件第 5 节，然后 `git add -A && git commit && git push`。
  4. 纯网页聊天型 AI（无法操作本机文件）产出的代码：粘进本仓库对应文件，由任何有本机权限的 AI 提交推送——任何改动都进 Git 历史，不会丢。

## 5. 当前进度（2026-12-24 v0.9）
- 已完成：原网站完整备份进 `adhd-backup/`；整站 = 游戏《余烬之地》落日海港场景；GitHub 仓库 `nd8mhszczp-ship-it/emberfall-site`（Public），GitHub Pages Actions 自动部署，push main 即上线，线上 https://nd8mhszczp-ship-it.github.io/emberfall-site/ 。
- v0.9（2026-12-24 19:30）：丧尸追逐战上线——尸群（原片 172/176 帧抠图，2帧循环）从玩家后方出发追逐，速度 300（玩家 340），碰撞掉血 2000/次（0.9s 无敌帧），HP 10000；码头尽头 deckEnd=5200（甲板/栏杆截止+转角柱+程序化 NO DIVING 标牌/救生圈+尽头外开阔海面），跑到头判胜、血尽判负、任意键重开。
v0.7（2026-12-24 17:55）：主角改为**原视频逐帧精灵动画**（嘟总否掉了程序化骨架方案）：
  - `assets/run_sheet.png`（1420x930，5x2 格，284x465/格，10帧完整奔跑循环，来自嘟总提供的 4K 原片录屏 8.0-8.2s 段，AI抠图+头部基准对齐）
  - 满速播放=原片 30fps 节奏；待机=触地帧 f18 + 呼吸浮动；向左=水平翻转；阴影为程序绘制
  - 场景仍是 v0.5/v0.6 的程序化桥体+海面波纹+城市剪影（见下）
v0.5（2026-12-24 17:10）：嘟总给新参考图 `assets/ref_v05.png`（960x621，含城市天际线），场景全部按它复刻：
  - `assets/v05_sky.png`（天空+城市剪影片，鸟/云/烟已程序修补，视差0.03）、`v05_sea.png`（海面条，视差0.03）、`v05_pier.png`（栏杆+桥面+桥腿竖切段，视差1）、`v05_lamp.png`（路灯程序抠图）、`v05_runner.png`（AI matting 主角，脚底 y397）；太阳/波光/云/飞鸟代码绘制。三张切片做过循环边缘交叉淡化（消镜像平铺缝）。
  - 关键坐标（ref_v05 体系，IMG_H=621）：地平线 y217、栏杆顶 y285、桥面边缘 y367、主角/路灯脚底 y397、太阳圆心 (620,188) r26。
  - **修复 v0.4 遗留 bug**：`resize()` 现在必须做 `ctx.setTransform(DPR*SC,0,0,DPR*SC,0,0)`——之前没做，DPR>1 的真机上场景只画一半、跑动留残影（无头浏览器 DPR=1 测不出来）。改渲染代码时勿删这行。
  - 旧版素材（sprite_*、pier_tile 等）与 legacy-blocks-game.html 保留在 assets/ 备用。
- 主角跑步/转身动画帧仍待嘟总后期生成：生成后把 `assets/v05_runner.png` 换成序列帧即可（当前为单帧平移）。
- 已验证：Playwright + 本机 Chrome（channel='chrome'，无头 shell 缓存已失效）实测左右跑动 0 报错；1440x810 截图目检全屏铺满。
- 下一步待办（按顺序）：
  1. 嘟总注册 GitHub 账号（AI 开浏览器代填表单；密码、邮箱验证码、人机验证由嘟总自己完成；**密码不发 AI**）。
  2. 用本机 `tools/gh-cli/bin/gh auth login` 走浏览器授权，或嘟总生成 fine-grained PAT 交给 AI 配置（token 不写进任何仓库文件）。
  3. 创建 GitHub 仓库 `emberfall-site` 并 `git push` 全部历史（走代理 `127.0.0.1:7897`）。
  4. 启用 GitHub Pages（GitHub Actions 源），触发首次部署，拿到 `https://<用户名>.github.io/emberfall-site/` 网址，验证首页是游戏、`/adhd-backup/` 可访问科普站。
  5. 之后每次游戏迭代都走「改代码 → 验证 → 更新日志 → push → 自动上线」。
