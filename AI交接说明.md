# AI 交接说明（任何 AI 工具接手本项目前必读）

> 给下一位 AI 的一句话：不管你在哪个平台（WorkBuddy / Trae / ChatGPT / Claude / Cursor / Codex 等），先读完这份文件和 `开发日志.md` 的最后 20 条，再动手改代码。每次改完必须：① 在 `开发日志.md` 追加记录；② 更新本文件的「当前进度」；③ 做一次 Git 提交并推送到远端仓库。

## 1. 项目目标与已拍板决定
- 嘟总（项目主人）的要求：**游戏建设与部署都以网站为中心，所有开发过程留痕、绝不丢失；换任何 AI 工具都能无缝接手，不依赖某个平台的积分**。
- 2026-12-24 嘟总拍板的 3 个决定：
  1. **整站直接换成游戏**：网站根目录 `/` 就是《余烬之地》游戏首页。
  2. **迁到 Git 自动部署**：首选嘟总朋友提供的 **GitLab**（嘟总在该实例有管理员权限）——仓库 + CI/CD + GitLab Pages 一个平台全包，无需再注册 GitHub。兜底方案：若该自建实例未开启 Pages/Runner，则用 Cloudflare Pages 连接同一 GitLab 仓库自动部署（部署在 Cloudflare 侧构建，不依赖实例 Runner）。
  3. **账号**：GitHub 账号不需要了；使用 GitLab 现有账号。本机尚无 GitLab 凭据（keychain 无 gitlab.com 记录），首次接入需配置 Personal Access Token 或绑定 SSH 公钥（本机已有 `~/.ssh/id_ed25519`，公钥可直接添加到 GitLab 账号）。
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
- **中央仓库（唯一真源）**：嘟总朋友的 GitLab 实例上的项目仓库（待创建，主分支 `main`）。
- **托管平台（二选一，按实例条件定）**：
  1. **GitLab Pages（首选）**：仓库根目录已有 `.gitlab-ci.yml`（经典写法，`pages` 作业把 `index.html` 与 `adhd-backup/` 打包成 `public/` 产物）。push 到默认分支即自动部署，网址形如 `https://<项目路径>/<Pages域名>`（以实例管理员配置为准）。前提：实例已开启 Pages 且有可用 Runner。
  2. **Cloudflare Pages（兜底）**：若实例没开 Pages/Runner，用 Cloudflare Pages 连接 GitLab 仓库，构建在 Cloudflare 侧进行，不依赖实例 Runner，送永久 `*.pages.dev` 域名。访问 Cloudflare/GitHub 类境外站时走本机代理 `127.0.0.1:7897`。
- **凭据方式**：优先在 GitLab 项目里建 **Project Access Token**（scope: `write_repository`，过期时间设长一点）或用 SSH 公钥（本机 `~/.ssh/id_ed25519.pub` 加到 GitLab 账号 SSH Keys）；token 存本机钥匙串，**不要写进仓库、不要发在聊天里**。
- **跨 AI 接力协议**：
  1. 开工先 `git pull`（自建 GitLab 一般可直连；境外平台才走代理）并阅读本文件 + `开发日志.md`。
  2. 修改只在本仓库进行；改完本地验证（JS 用 `node --check` 提取校验，或用 Python Playwright 无头 Chrome 跑交互测试）。
  3. 追加 `开发日志.md`、更新本文件第 5 节，然后 `git add -A && git commit && git push`。
  4. 纯网页聊天型 AI（无法操作本机文件）产出的代码：粘进本仓库对应文件，由任何有本机权限的 AI 提交推送——任何改动都进 Git 历史，不会丢。

## 5. 当前进度（2026-12-24）
- 已完成：原网站完整备份进 `adhd-backup/`；游戏移到根目录 `index.html`；首页顶部加「原科普站」按钮；`.gitlab-ci.yml` 已按 GitLab Pages 经典写法备好；本地 Git 仓库已建 6 次提交。
- 已验证：Playwright + 无头 Chrome 实测移动、跳跃、挖矿、放方块、合成、保存/读档、游戏↔科普站互跳 0 报错。
- 下一步待办（按顺序）：
  1. 向嘟总拿到 GitLab 实例网址（gitlab.com 或朋友自建域名）与账号登录方式。
  2. 本机配置 GitLab 凭据（Project Access Token 或 SSH 公钥二选一）。
  3. 在 GitLab 创建项目（建议名 `emberfall-site`，可见性建议 Private）并 `git push` 本仓库全部历史。
  4. 确认实例 Pages 与 Runner 状态（管理员视角查 Admin Area；没开则启用，或切 Cloudflare Pages 兜底）。
  5. 触发首次流水线，拿到 Pages 网址，验证首页是游戏、`/adhd-backup/` 可访问科普站。
  6. 之后每次游戏迭代都走「改代码 → 验证 → 更新日志 → push → 自动上线」。
