# AI 交接说明（任何 AI 工具接手本项目前必读）

> 给下一位 AI 的一句话：不管你在哪个平台（WorkBuddy / Trae / ChatGPT / Claude / Cursor 等），先读完这份文件和 `开发日志.md` 的最后 20 条，再动手改代码。每次改完必须：① 在 `开发日志.md` 追加记录；② 更新本文件的「当前进度」；③ 做一次 Git 提交。

## 1. 项目是什么
- 线上网址：`https://dudu.rtaoo.com/`
- 原网站：**「专注力研究所」ADHD 科普站**（纯静态 HTML/CSS，2026-10-29 由 Trae 国内版创建，通过 Trae HTML 分享部署到腾讯云 EdgeOne Makers）。
- 新增内容：**《余烬之地》末日生存网页游戏**（纯原生 HTML5 Canvas + JavaScript，零外部依赖，单文件离线可玩），位于 `game/index.html`。
- 在线试玩地址（部署生效后）：`https://dudu.rtaoo.com/game/`

## 2. 目录结构
- `index.html`、`understand.html`、`science.html`、`stories.html`、`strengths.html`、`help.html`、`assets/`：原 ADHD 科普站（改游戏时不要破坏这些文件）
- `game/index.html`：游戏本体（所有逻辑、参数都在这一个文件里）
  - 文件顶部 `CONFIG` 对象集中存放可调参数：重力、移动速度、跳跃速度、一昼夜秒数、饥饿下降速度、世界尺寸、挖矿距离等
- `AI交接说明.md`：本文件
- `开发日志.md`：每次改动的时间线记录

## 3. 重要边界与注意事项
1. **不要直接在 Trae-CN 旧临时目录里改**：原目录在 `~/Documents/Trae-CN/temp_20261029_03/adhd-site/`（仅作历史原件保留）。开发统一在本仓库目录进行。
2. **GitHub / 外网访问必须走本地代理**：`http://127.0.0.1:7897`（先用 `scutil --proxy` 确认代理开着；`git -c http.proxy=http://127.0.0.1:7897 ...` 或配置代理环境变量）。代理没开时绝不偷偷直连 GitHub，先提醒嘟总。
3. **绝不 kill/pkill 任何进程**，绝不重启 WorkBuddy 或用户的其他应用。
4. 嘟总的偏好：说话简短直接，不喜欢绕；喜欢先看预览效果再部署。
5. 玩家存档目前存在浏览器 `localStorage`（key：`emberfall_web_save_v1`），只在当前浏览器有效，尚未接云存档。

## 4. 当前进度（2026-12-24）
- 已完成：原网站源码备份、游戏网页雏形（挖掘/放置/近战砍怪/夜晚刷僵尸/饥饿口渴饱食/火把照明/制作合成/本地存档）、本交接文档。
- 已验证：Node 语法检查通过；Playwright + 无头 Chrome 实测移动、跳跃、挖矿、放方块、合成火把、保存/读档，控制台 0 报错。
- 待嘟总拍板：
  - Q1 游戏位置：保留科普站首页，游戏放 `/game/` 子目录（当前本地副本按此方案处理，首页导航加了「余烬游戏」入口）；还是整站换成游戏。
  - Q2 部署方式：继续用 Trae 分享发布保留 `dudu.rtaoo.com`（其他 AI 改好文件，嘟总去 Trae 点一次发布）；还是迁移到 GitHub + EdgeOne Pages / Cloudflare Pages 自动部署（任何 AI `git push` 即上线）。

## 5. 如何本地预览与发布
- 本地预览：直接双击 `index.html` 或 `game/index.html` 即可在浏览器打开。
- 发布方式：取决于 Q2 的选择（见上）。每次线上发布后，在本节记录发布日期与线上版本号。
