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

## 5. 当前进度（2026-12-24）
- 已完成：原网站完整备份进 `adhd-backup/`；游戏移到根目录 `index.html`；首页顶部加「原科普站」按钮；`.github/workflows/deploy-pages.yml`（GitHub Pages Actions 部署）已备好；本地 Git 仓库已建 7 次提交（曾短暂适配 GitLab，2026-12-24 已切回 GitHub 方案）。
- 已验证：Playwright + 无头 Chrome 实测移动、跳跃、挖矿、放方块、合成、保存/读档、游戏↔科普站互跳 0 报错。
- 下一步待办（按顺序）：
  1. 嘟总注册 GitHub 账号（AI 开浏览器代填表单；密码、邮箱验证码、人机验证由嘟总自己完成；**密码不发 AI**）。
  2. 用本机 `tools/gh-cli/bin/gh auth login` 走浏览器授权，或嘟总生成 fine-grained PAT 交给 AI 配置（token 不写进任何仓库文件）。
  3. 创建 GitHub 仓库 `emberfall-site` 并 `git push` 全部历史（走代理 `127.0.0.1:7897`）。
  4. 启用 GitHub Pages（GitHub Actions 源），触发首次部署，拿到 `https://<用户名>.github.io/emberfall-site/` 网址，验证首页是游戏、`/adhd-backup/` 可访问科普站。
  5. 之后每次游戏迭代都走「改代码 → 验证 → 更新日志 → push → 自动上线」。
