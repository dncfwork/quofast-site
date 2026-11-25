# 怎么看漏斗数据(TikTok → 网站 → App)

统计用的是站上本来就有的 **Cloudflare Web Analytics**。没有加任何追踪器、cookie,
也不在访客装置上存东西 —— 隐私政策那句「no cookies, nothing stored on your device」
依然成立。

## 发 TikTok 时,bio 链接用这个

```
https://quofast.app/invoice-generator.html?src=tiktok
https://quofast.app/quotation-generator.html?src=tiktok
```

马来文受众用:

```
https://quofast.app/contoh-invois.html?src=tiktok
https://quofast.app/contoh-sebut-harga.html?src=tiktok
```

想分辨是哪一条视频带来的,给每条片一个标签:

```
https://quofast.app/invoice-generator.html?src=tiktok-sst8
```

`src` 会一路跟着走:访客点「下载 App」时,它会被写进 Google Play 的
install referrer(`utm_source=tiktok-sst8`),Apple 那边写进 `ct=`。

## 三个问题,分别去哪里看

| 想知道 | 在哪看 |
|---|---|
| **有多少人来了、从哪来** | Cloudflare → Referrers(TikTok 会显示出来) |
| **哪一页把人送去商店、送了多少** | Cloudflare → Top pages,看 **`/go/`** 的浏览量。网址里的 `from=` 就是来源页(`invoice-generator`、`hero`、`vs-bukku`…) |
| **安装之后呢** | Play Console → 用户获取(读 install referrer);App 内「你从哪里知道我们」那题 |

`/go/` 的每一次浏览 = 一次「点击去商店」。**这段以前是全黑的。**

## 还没解决的一段

从「点了去商店」到「真的装了并打开 App」中间仍然断着 —— iOS 几乎无解,
Android 可以靠 install referrer 补回来(需要在 App 里读 Play Install Referrer)。
要彻底打通得上延迟深链服务(Branch / AppsFlyer),目前**刻意没做**。

另:Cloudflare 是否把 `?src=` 当成不同页面分开统计,**第一次发片后确认一次**。
如果不分,就改成给每条视频一个独立路径。

## 改了 assets/ 之后

一定要跑 `./bump-assets.sh` 再提交,否则访客会拿到新 HTML 配旧 JS。
