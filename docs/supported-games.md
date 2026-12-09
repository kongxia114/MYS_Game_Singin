# 支持的游戏

本项目目前支持以下游戏的**游戏内每日签到**（领取游戏内奖励）：

| 游戏 | 分区 | game_biz | 签到接口 | 请求头 |
|---|---|---|---|---|
| 原神 | `/ys/` | `hk4e_cn` | `/event/luna/sign` | `x-rpc-signgame: hk4e` |
| 崩坏：星穹铁道 | `/sr/` | `hkrpg_cn` | `/event/luna/sign` | 不需要 |
| 绝区零 | `/zzz/` | `nap_cn` | `/event/luna/zzz/sign` | `x-rpc-signgame: zzz` |
| 星布谷地 | `/planet/` | `hyg_cn` | `/event/luna/hyg/sign` | `x-rpc-signgame: hyg` |

## 活动参数

| 游戏 | act_id | 活动域名 |
|---|---|---|
| 原神 | `e202311201442471` | `api-takumi.miyoushe.com` |
| 崩坏：星穹铁道 | `e202304121516551` | `api-takumi.miyoushe.com` |
| 绝区零 | `e202406242138391` | `act-nap-api.mihoyo.com` |
| 星布谷地 | `e202611241658231` | `api-takumi.mihoyo.com` |

## 说明

- 这里只做**游戏内奖励签到**。
- 米游社社区 / 酒馆的**米游币签到**是另一套 BBS 接口（`bbs-api.miyoushe.com`），需要 `stoken`，不在本脚本范围内。
- 游戏签到统一使用 `Cookie` + `DS`；Cookie 至少需要 `cookie_token_v2`（或 `ltoken_v2`）和 `ltuid_v2`。
- 更完整的接口、签名和返回码说明见 [signin-protocol.md](./signin-protocol.md)。
