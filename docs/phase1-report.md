# Phase① 结题报告：iPad4 (armv7s/iOS 10.3.3) 像素直显通道打通

**日期**：2026-12-05  **仓库**：`~/homelab/pocketjs-ipad/`（源自 PocketJS
[pocket-nexus/pocketjs](https://github.com/pocket-nexus/pocketjs) 的移植可行性验证）

## 最终结论

**两条路线，一通一卡，物理验证达成：**

| 路线 | 结果 | 卡点 |
|---|---|---|
| A. UIKit app（CAEAGLLayer + UIApplicationMain） | 链路 95% 通，卡在最后一步 | iOS 10 backboardd 的 scene/surface 握手拒绝"未由 installd 正规安装"的 app——启动后数毫秒被静默 SIGKILL（无 crash 报告、无 jetsam 记录） |
| B. **IOMobileFramebuffer 直显**（Plan B） | ✅ **物理通关** | （无）2048×1536 framebuffer 直接写入，屏幕肉眼可见红蓝交替 |

## 路线 A 的实证清单（全部可复用）

1. **交叉编译链**：宿主 Linux clang 21 + `iPhoneOS10.3.sdk` + cctools-port
   ld64（darwin13.4）+ ldid + dpkg —— `scripts/build-pgl.sh` / `build-launch.sh`
   产物 51KB armv7 Mach-O，设备上 ldid -S 后正常运行。
2. **C host 手法**（PocketJS `programs/ipodtouch4/host.c` 同款）：无 SDK 头，
   纯 `objc_getClass`/`sel_registerName` 字符串取类。类/实例方法区分是
   armv7 legacy ObjC 的头号坑（本次踩了 3 处，见下）。
3. **注册全链**：Info.plist（LSRequiresIPhoneOS 必需）+ PkgInfo + 图标 →
   `/Applications` + `uicache` → **FrontBoard applicationState.db 注册成功
   （id 94）+ 桌面图标上屏**。用户点击图标可拉起进程、进入 delegate、
   逐环跑到 `makeKeyAndVisible`（NSTimer 60Hz armed）。
4. **部署三坑**：
   - ldid 重复 `-S` 会叠加签名（每轮 +64B）——必须从宿主传未签名版、只签一次
   - `/Applications` 二进制一换，FrontBoard 的 kvs 缓存身份即过期——必须 uicache
   - MobileSubstrate filter 的 bundle id 是**小写** `com.apple.springboard`
5. **AppSync Unified**：装/卸成功；它给 installd 放行 fake-sign，但 spawn
   校验反而收紧（我们的 tweak-spawn 从 rc=0 变 EBADEXEC）。对本路线非必需。
6. **A/B 铁证**：Apple 自家 MobileCal 被 launchd 直拉同样 SIGABRT——
   "未正规安装的 app 无法完成 UIApplicationMain"是通道级事实，与我们的
   二进制/签名无关。

### 卡点解剖（路线 A）

crash 栈：main → UIApplicationMain → UIKit → **GraphicsServices** → CF raise。
改为 delegate 内 `CFRunLoopRunInMode` 手动接管 run loop 后，GS crash 消失，
但进程在首个 0.5s 打点前被 **SIGKILL**（无报告）——backboardd 的 scene
surface 握手超时。要突破需逆 iOS 10 FBScene/BKS 私有协议（iOS 6 的
GSEvent 模式已废弃，PocketJS iPod4 host 在 iOS 6 上无此障碍）。

## 路线 B 的实证（终局方案）

`src/pocketfb-tweak.c` 注入 **backboardd**（MobileSubstrate，filter:
Executables=backboardd）：

```
IOMobileFramebufferGetMainDisplay()          → rc=0
IOMobileFramebufferGetLayerDefaultSurface(0) → rc=0, surface 2048×1536, bpr 8192 (BGRA)
后台线程写帧 → 屏幕整屏红蓝交替 20 秒 ✓（大哥目验）
```

要点：
- **root 不够**：直调 IMF 报 `kIOReturnNotPrivileged(0xE00002BC)`；fake
  entitlement 亦无效（ldid 设备版嵌 entitlement 会 abort，宿主未试）。
  必须**注入 backboardd 进程**（它天然持有 IOMFB client 特权）。
- **绝不能阻塞 backboardd 主线程**：constructor 里同步 paint 20s →
  composition 停摆 → 黑屏（第一次目验"黑屏"的真相）。必须 pthread_create
  后台线程。
- layer 0 是 UI composition 输入，直写即时上屏（无需 Swap 提交链，至少
  本用例不需要）。
- 风险操作已回滚：tweak 已从设备摘除（`/var/mobile/.local/bin/*.off`），
  backboardd 每次重启不再画屏。

## 对 PocketJS 第②步的意义

iPhone4/iPad4 世代的"Quartz 过渡"不再是障碍：**渲染走 IMF 直显 +
Rust core（pocket-runtime/pocket-raster 编 armv7s 静态库）**，输入走
backboardd 内 IOHID hook（同一注入点已验证），完全复刻 PSP host 的
"直显+事件"模式，绕开整个 iOS UI 栈。60fps 待实测（全帧 12.6MB@60 =
756MB/s，A6X 内存带宽 ~4GB/s，余量充足）。

## 产物清单

| 文件 | 说明 |
|---|---|
| `src/pocketgl.c` | UIKit 路线 host（237 行，含逐环探针，教材级 ObjC-runtime 用法） |
| `src/pocketfb-tweak.c` | IMF 直显 tweak（backboardd 注入，后台线程 paint） |
| `src/pocketlaunch.c` | SpringBoard 注入拉起器（诊断用） |
| `scripts/build-pgl.sh` / `build-launch.sh` / `build-fbtweak.sh` | 三条构建配方 |
| `dist/PocketGL*` / `pocketfb.dylib` | 各阶段产物 |
| 设备备份 | `NewTerm.bak-1205`（已还原）、`PocketFB.dylib.off`（已摘除） |

## 遗留

- 设备侧 `/Applications/PocketGL.app` 保留（注册链 intact，后续 Phase② 可复用壳）
- UIKit 路线的 GS crash 未破——若日后要正规 app 化，需 AppSync + installd
  正规安装或逆 FBScene 协议（评估：数周级）
- pocketfb 探针的 30fps 隔行写入已验；60fps 全帧待第②步压测
