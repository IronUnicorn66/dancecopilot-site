# dancecopilot.cn

扒舞搭子 / DanceCopilot 的公开静态站，由 GitHub Pages 托管。

- 营销：https://dancecopilot.cn/
- 支持：https://dancecopilot.cn/support
- 隐私：https://dancecopilot.cn/privacy

联系邮箱统一为 `ironunicorn@163.com`。

视觉以本仓库为准。应用仓库 `docs/legal/privacy.html` 只同步隐私正文；不要用那份单文件源稿覆盖本站的页头、页脚和共用样式。

## 点数版本与链接

`codex/ios-credits-referrals` 增加邀请页 `/invite/?code=…`、活动页 `/rewards/?campaign=…` 及中英文说明。网页仅展示代码和打开 App 的入口，不自动领取、不读取剪贴板。无效代码不能打开 App。

`.well-known/apple-app-site-association` 与 `.nojekyll` 用于 Universal Links。发布后必须核对根域名和 `www` 的 AASA 直接返回 200、JSON 和 `application/json` 响应头，无重定向；静态托管/CDN 的实际响应未验证前不能声称域名关联可用。关联 App ID 为 `772S256YAH.cn.dancecopilot.app`，签名和 entitlement 需匹配。

支持页和隐私页同时提供中英文，涵盖 iOS 的 Apple 登录及 App Store 购买、安卓邮箱验证码及商品码兑换、设备试用、跨平台邀请、账号删除与备份。隐私正文与应用仓库 `docs/legal/privacy.html` 同步。官网邀请页提供 App Store、蒲公英和 GitHub Releases 下载入口。
