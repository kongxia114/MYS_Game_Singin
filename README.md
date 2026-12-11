# 米游社签到脚本 (Node.js 版) - 支持多账号（原神 / 星铁 / 绝区零 / 星布谷地）

## 简介
本项目用于自动领取米游社游戏签到奖励，目前支持**原神、崩坏：星穹铁道、绝区零、星布谷地**。支持多账号，可本地运行，也可通过 GitHub Actions 定时执行；云原神 / 云崩铁的 Token 签到仍保留为可选项。

## 功能特性
- **四个游戏**: 原神、星铁、绝区零、星布谷地（`/planet/`、`/zzz/` 游戏签到）
- **多账号支持**: 一份 Cookie 列表同时处理多个账号
- **自动抓 Cookie**: `npm run login` 打开本机浏览器，抓取含 HttpOnly `cookie_token_v2` 的完整 Cookie
- **本地部署**: 可以在本地或服务器上运行脚本
- **GitHub Actions 部署**: 可以通过 GitHub Actions 定期自动运行签到任务

## 免责声明
本脚本仅供交流测试使用。因使用本脚本而产生的任何问题，作者概不负责。官方可能更改接口导致脚本失效，脚本失效会尽快更新，但不保证第一时间。请低调使用，如有不同意，请关闭并停止使用。

## 获取 Cookie 方式 - 米游社签到必需

> **重要：Cookie 必须是“已登录”的完整 Cookie，至少包含 `cookie_token_v2`（或 `cookie_token`）和 `ltuid_v2`。**
> 如果只有 `ltuid` / `account_id` / `ltmid_v2`，所有签到接口都会返回 `-100 登录状态失效`，这不是脚本本身的问题。
> 请不要用 Console 的 `document.cookie` 抓取：`cookie_token_v2` 可能是 HttpOnly，Console 里根本看不到，复制出来必然缺字段。

1. **打开浏览器**:
   - 打开你的浏览器，进入无痕/隐身模式。
   
2. **登录米游社**:
   - 访问 [原神](https://www.miyoushe.com/ys/)、[星铁](https://www.miyoushe.com/sr/)、[绝区零](https://www.miyoushe.com/zzz/) 或 [星布谷地](https://www.miyoushe.com/planet/) 任一论坛登录，Cookie 通用。
   
3. **获取完整 Cookie（推荐 Network 方式）**:
   - 按下键盘上的 `F12` 或右键点击页面选择“检查”，打开开发者工具。
   - 切换到 **Network** 选项卡，刷新页面。
   - 随便点开一条发往 `api-takumi.mihoyo.com` 的请求（例如 `getUserGameRolesByCookie`）。
   - 在 **Request Headers** 中找到 `Cookie:`，复制它后面的**整段内容**。
   - 确认这段内容里同时有 `cookie_token_v2=` 和 `ltuid_v2=`（老的 `cookie_token` / `ltuid` 也可以）。

   > 不要用 Console 里 `document.cookie` 的方式复制。米游社的 `cookie_token_v2` 可能是 HttpOnly，
   > `document.cookie` 看不到它，复制出来就是一个“只有 ltuid、没有登录态”的残缺 Cookie，接口必然返回 `-100`。

## 获取 Token 方式 - 云游戏签到必需

1. **打开浏览器**:
   - 打开你的浏览器，进入无痕/隐身模式。
   
2. **登录云游戏**:
   - 访问 [云原神](https://ys.mihoyo.com/cloud/#/) 和 [云崩铁](https://sr.mihoyo.com/cloud/#/)。原神崩铁Token不通用！
   
3. **获取 Token**:
   - 按下键盘上的 `F12` 或右键点击页面选择“检查”，打开开发者工具。
   - 切换到“Network”选项卡
   - 在XHR请求中找到一条 `Request Headers` 中含有 `x-rpc-combo_token` 字段的请求。
   - 选中并复制`x-rpc-combo_token`的值，此时 Token 已经复制到你的剪贴板。



## GitHub Actions 部署

你可以通过 GitHub Actions 定期自动运行签到任务。以下是配置步骤：

1. **Fork本仓库**

2. **配置 GitHub Secrets**:
   - 打开你的 Fork 仓库页面。
   - 点击 `Settings` -> `Secrets and variables` -> `Actions`。
   - 添加新的 Secret, 多个cookie/token用英文逗号(,)分隔，若cookie/token下有原神/崩铁/绝区零/星布谷地角色会执行签到：
     - 名称: `MYS_COOKIES`
       值: `cookie1,cookie2,cookie3`
     - 名称: `GENSHIN_TOKENS`
       值: `ys-token1,ys-token2`
     - 名称: `STARRAIL_TOKENS`
       值: `sr-token1,sr-token2`

3. **创建 Workflow 文件**:
   - 在 `.github/workflows` 目录下创建一个新的 YAML 文件，例如 `main.yml`。

4. **YAML 配置示例**:

   ```yaml
    name: MiHoYo Sign-In Script

    on:
      schedule:
        - cron: '20 23 * * *' # 07:20 北京时间
        - cron: '20 5 * * *'  # 13:20 北京时间（保底）
        - cron: '20 11 * * *' # 19:20 北京时间（保底）
      workflow_dispatch: # 允许手动触发

    concurrency:
      group: mihoyo-sign-in
      cancel-in-progress: false

    jobs:
      build-and-run:
        runs-on: ubuntu-latest

        steps:
        - name: Checkout repository
          uses: actions/checkout@v5

        - name: Set up Node.js
          uses: actions/setup-node@v5
          with:
            node-version: '20'

        - name: Install dependencies
          run: npm install

        - name: Run main.js
          env:
            MYS_COOKIES: ${{ secrets.MYS_COOKIES }}
            GENSHIN_TOKENS: ${{ secrets.GENSHIN_TOKENS }}
            STARRAIL_TOKENS: ${{ secrets.STARRAIL_TOKENS }}
          run: node main.js
   ```

### 保底执行

`run.yml` 现在每天触发 3 次（北京时间）：

```text
07:20 / 13:20 / 19:20
```

- 后两次是保底：如果前一次被 GitHub 延迟或漏掉，后面会再检查并补签
- 每次触发先查当天是否已有成功记录；有就跳过主任务，不再重复签到
- 已签到的账号会自动跳过，重复运行不会重复领奖
- 手动触发时可以勾选 `force`，忽略“今天已成功”强制再跑一次
- `concurrency` 会让多次触发排队执行，避免并发签到

> GitHub 的 `schedule` 仍可能整体延迟或丢弃。如果要更强保证，可以用外部定时器（cron-job.org / Cloudflare Worker）调用 `workflow_dispatch`。

## 清理旧运行记录

Actions 页面运行 **Cleanup Old Workflow Runs**（手动触发）：

- `delete_pages`: 删除最旧的多少页，每页 100 条，`0` 只统计
- `target_workflow`: `all` / `run.yml` / `release.yml` / `cleanup-runs.yml`
- `dry_run`: 默认 `true`，只预览不删除；确认后改成 `false`
- `allow_all`: 只有要删光全部已完成记录时才勾选

只删除 `completed` 状态的记录，不会动正在运行的任务。

## 本地部署

1. **安装 Node.js**:
   - 确保已安装 Node.js 18 或更高版本。
   
2. **Clone项目**:
   ```sh
   git clone https://github.com/GildedFlames/MYS_Game_Singin.git
   ```
   
3. **安装依赖**:
   ```sh
   npm install
   ```

4. **获取完整 Cookie（推荐自动方式）**:
   ```sh
   npm run login
   ```
   - 会自动打开本机 Edge/Chrome，扫码登录后把**含 HttpOnly `cookie_token_v2`** 的完整 Cookie 写入 `cookie.txt`
   - 第二个账号再执行一次 `npm run login`，会自动追加（同账号则刷新）
   - 系统代理导致登录页打不开时加 `-- --no-proxy`
   - 想写到别的文件：`npm run login -- --file "MY cook 不上传i.txt"` 或 `npm run login -- --file "更新TOKEN.txt"`

   也可以手动配置（二选一）:
   - 环境变量：`MYS_COOKIES='cookie1,cookie2'`
   - 或在项目根目录新建 `cookie.txt` / `MY cook 不上传i.txt` / `更新TOKEN.txt`，把完整 Cookie 放进去（均已加入 `.gitignore`）

   脚本默认使用客户端版本 `2.117.0` 与网页端 Salt `4751cb...`；官方更新后可用 `MIHOYO_APP_VERSION`、`MIHOYO_WEB_SALT` 覆盖。

5. **在 /src/MihoyoCloud/index.js getTokenConfig 方法中设置Token信息**（或使用环境变量 `GENSHIN_TOKENS` / `STARRAIL_TOKENS`）

6. **运行脚本**:
   ```sh
   npm start
   ```

## 协议与旧平台记录

- [支持的游戏](docs/supported-games.md)：四个游戏的 `game_biz`、`act_id`、签到接口和请求头
- [签到协议速查](docs/signin-protocol.md)：接口、DS 签名、Cookie 字段、返回码、云游戏
- [OneTool mihoyo 模块观察](docs/onetool-mihoyo.md)：旧代挂平台加密模块的分析结论与替代方案

## 常见问题

### 日志提示 `-100 登录状态失效`
说明 Cookie 不是有效的登录态，而不是代码写错。依次检查：

1. Cookie 是否包含 `cookie_token_v2` 或 `cookie_token`；
2. Cookie 是否包含 `ltuid_v2` / `account_id_v2`；
3. 不要用 Console 的 `document.cookie`（HttpOnly 字段看不到），直接用 `npm run login` 自动抓，或从 F12 -> Network 的 Request Headers 复制；
4. 账号是否触发了米游社风控（可先在浏览器打开米游社手动签到确认）。

### 日志提示 `-500001` / 请求被风控
通常是客户端版本号或 `DS` Salt 过期。本项目默认使用 `2.117.0` + `4751cb...`，可通过环境变量覆盖：

```sh
MIHOYO_APP_VERSION=2.117.0 MIHOYO_WEB_SALT=4751cb5557bfad5e249e58462c39fb0a node main.js
```

### GitHub Actions 显示成功但没签到
旧版本在缺少 `MYS_COOKIES` 时会直接跳过并仍然退出码 0。现已改为缺少 Cookie 或存在签到失败时返回非 0，Actions 会显示失败。请检查 `Settings -> Secrets and variables -> Actions` 中的 `MYS_COOKIES`。

## 更新日志

- **2025-02-08**: v1.0.0 初始发布，支持原神和崩铁多账号签到功能。
- **2025-09-17**: v1.1.0 增加云原神云崩铁签到功能。
- **2026-11-26**: v1.2.0 修复签到整体失效：更新客户端版本与网页端 Salt；改用通用 `/event/luna/sign` 接口并先查询签到状态；补齐 Cookie 完整性检查与 `-100` 提示；支持本地 Cookie 文件；失败时返回非 0 退出码。
- **2026-12-05**: v1.3.0 增加绝区零（`/zzz/`）和星布谷地（`/planet/`）游戏签到；支持 `更新TOKEN.txt` 作为本地 Cookie 文件；补充协议文档。
- **2026-12-10**: v1.3.1 添加登录保底机制防止当天没有运行actions
## 致谢与版权说明

本项目基于 [GildedFlames/MYS_Game_Singin](https://github.com/GildedFlames/MYS_Game_Singin) 进行 Fork 和个性化配置。

**请支持原作者：**
- 原项目地址：https://github.com/GildedFlames/MYS_Game_Singin
- 感谢 [GildedFlames](https://github.com/GildedFlames) 的辛勤开发！

本仓库仅用于个人学习和使用。
