# PocketJS — iPad4(armv7s / iOS 10.3.3)上的现代 JS 应用栈

在 2012 年的 32 位设备(1GB RAM、iOS 10.3.3、Phoenix 越狱)上，用 **QuickJS + SolidJS + Rust core** 跑一个 **60fps 独立 /Applications app** 的完整工程。

回答一个问题：legacy 设备能不能用上现代开发范式(反应式 UI、npm 构建链、Rust 核心)？——能，而且不需要 V8。

> **项目起源**：本工程始于对官方 [PocketJS](https://github.com/pocket-nexus/pocketjs)
> (MIT,1.9k★，"Bringing modern JavaScript UI everywhere"——QuickJS 客人 + Rust core
> 负责 flexbox 布局并绘制每个像素 + SolidJS 默认内置，面向 PSP / PS Vita / 3DS 等设备，
> [pocketjs.dev](https://pocketjs.dev)) 在 **iPad4(armv7s / iOS 10.3.3)上的移植可行性
> 验证**(见 [docs/phase1-report.md](docs/phase1-report.md))：Phase① 参照了官方
> `programs/ipodtouch4/host.c` 的 C host 手法(无 SDK 头、纯 runtime 字符串取类)。
> 由于官方面向的 homebrew 目标与 iOS 10 的 scene 安全模型不兼容(路线 A 被 backboardd
> scene 握手挡杀)，移植走向自研实现：**未引入官方任何代码或依赖**
> (`@pocketjs/framework` 与其 Rust flexbox 引擎均未使用，QuickJS/SolidJS/pocketcore
> 均为本仓自建)。相同的是架构思想——"QuickJS 客人 + Rust 核算力"；找官方运行时请移步
> pocket-nexus/pocketjs。
>
> **Phase⑦ 起，关系升级为真移植**：官方 Rust 引擎 + QuickJS guest + GLES1 管线已
> 交叉编译上 armv7s，官方 C host fork 出 iPad4 版([docs/phase7-report.md](docs/phase7-report.md))。
> 自研栈(Phase①-⑥，main 分支)保留并存——同一台设备上两个 app，互不影响。

## 历程：移植验证 → 自研

| 阶段 | 性质 |
|---|---|
| Phase① | **移植可行性验证**：UIKit app 初卡 scene 握手——Phase① 一度归因"未正规安装"，Phase⑤ 差异解剖(NewTerm/Filza vs PocketGL)后才锁定真根因 = **entitlements 三件套缺失**(裸 `ldid -S` 只签无权益)，补齐即活；同期 IOMobileFramebuffer 直显打通"能画像素"的物理通路 |
| Phase② | **分界点**：官方组件零引入，改为自建两大件——QuickJS 官方源码交叉编译上 armv7s + pocketcore 自研 crate |
| Phase③-⑥ | 全自研生长：触摸/60fps/SolidJS 组件树 → 独立 app(entitlements 三件套)→ 竖屏旋转/deb 打包/half-res 59fps |
| Phase⑦ | **官方引擎真移植**(本分支)：官方 Rust 引擎/QuickJS guest/GLES1 交叉编译上 armv7s，C host fork 出 iPad4 版，真 .pkb 内嵌 Mach-O 上屏，横屏 60fps + deb 打包 |

即：**血统上官方的移植项目，实现上从 Phase② 起是自研重写；Phase⑦ 起回到官方代码本体**。

## 成果一览

| 能力 | 状态 |
|---|---|
| 独立 app(标准 UIApplicationMain，三件套 entitlements 过 scene 握手) | ✅ |
| 60fps 自绘 UI(CoreGraphics 影子缓冲 → CGImage → layer.contents) | ✅ half-res 默认，57-60fps |
| 触摸(UIView touches 事件环)与 accent/滑块/toggle 全交互 | ✅ |
| 四方向旋转(虚拟空间自绘，零 scene 协议依赖) | ✅ |
| JS 热重载(改 bundle → push → touch，**零重启**) | ✅ |
| Rust core 静态库接入(armv7s no_std) | ✅ |
| deb 打包(dpkg -i 安装验证) | ✅ |

性能(同界面 A/B)：全分辨率 27.4fps(present 25ms/帧)→ half-res **59.2fps(present 5.2ms/帧)**。

**Phase⑦ 官方引擎移植(本分支)**：

| 能力 | 状态 |
|---|---|
| 官方 Rust 引擎(taffy flexbox + GLES1 固定管线)交叉编译 armv7s(`-Z build-std`) | ✅ |
| 官方 C host 的 iPad4 fork:内嵌 boot(getsectiondata)+ iOS 10 rootViewController + 横屏呈现 | ✅ |
| 真 .pkb(官方 apps/clear,bun 链产出)内嵌 `__DATA` section 上屏 | ✅ |
| 横屏 60fps 自绘 UI + 触摸 + 自绘键盘(displaylink 60Hz,frame_us≈0.7ms) | ✅ |
| 竖屏(启动方向感知 boot + 转屏引擎重启,`g_view.bounds` 对账) | ✅ |
| deb 打包(dpkg -i 安装/升级验证,com.pocketjs.pjsup 1.1) | ✅ |
| 部署身份自证(BUILD_TAG 注入二进制)+ status/抓帧自检 | ✅ |
| CG 备用呈现 | 封存 |

## 架构

```
触摸 ──► TEv 事件环(seq/rx/ry, 65535 归一化)
              │
   NSTimer 60Hz tick ──► JS __frame(evs)          QuickJS runtime(主线程)
              │              │                     solid-app.js: SolidJS createRenderEffect
              │              ▼                      布局(虚拟空间 2048×1536)→ tRect 旋转映射
              │         影子缓冲 C fillRect/blitBuf(FB_*)
              ▼              │
   memcpy 到呈现缓冲(双 pbuf)──► CGImageCreate
              │              PremultipliedFirst | 32Little(iOS 10 CA 路径正解)
              ▼              │
        layer.contents ◄─────┘   contentsScale=1(half-res)/ 2(全分辨率)
```

要点：
- **无 GL**：iOS 10 armv7 上 CAEAGLLayer/PocketGL 路线在 drawable 分配即崩，CoreGraphics 是唯一稳定通路
- **半分辨率默认**：JS 布局/触摸恒在 2048×1536 虚拟空间，绘制调用按 `S=2048/size()[0]` 缩放；几何 bbox 逐像素验证与全分辨率一致
- **旋转自绘**：`UIDevice` 轮询朝向 → 虚拟空间 UW×VH 交换 → 每个原语过 `tRect`(零分配出参)，触摸 `invPt` 逆变换
- **字形**：5×7 位图字体，half-res 下箱式降采样到 `round(5sc/Si)`(保持 5:6 字宽比,箱均自带抗锯齿)，缓存 key 含颜色/旋转/尺度

**Phase⑦ 官方引擎线**(细节见 [docs/phase7-report.md](docs/phase7-report.md))：
`.pkb`(js+pak 两节)经 ld64 `-sectcreate` 内嵌 `__DATA` → 启动 `getsectiondata`
读出直接 boot 引擎 → QuickJS guest + Rust taffy DrawList → GLES1 固定管线直绘
CAEAGLLayer(2048×1536 @2x,横屏窗口直取 `UIScreen.bounds`,不做手动转置);
触摸复用 UIView 事件环。JS/布局/渲染全部官方代码,我方只在 host 适配层。

## 目录

```
src/pocketjs-app.c        app 主体(ObjC runtime 直调 + CoreGraphics + QuickJS 绑定)〔自研线〕
solid-host/solid-app.js   UI(SolidJS 反应式 + 自绘旋转)〔自研线〕
rust/pocketcore/          Rust no_std 静态库(armv7s): counter/版本串/LCG〔自研线〕
scripts/build-*.sh        构建(pjsapp/pjsdeb/deploy)+ build-qjs.sh(QuickJS 交叉编译)
pkg/                      deb 载荷(ent.plist/Info.plist/图标)与 DEBIAN 控制脚本
docs/                     Phase①-⑦ 完整工程报告(含全部踩坑取证)
demo/                     JS bundle 构建产物
thirdparty/quickjs/       QuickJS 构建脚本与 armv7s 目标文件

src/pjsup/                官方 ipodtouch4/host.c 的 iPad4 fork + runtime 包装 + 内嵌载荷〔Phase⑦〕
vendor/pocketjs-engine/   官方引擎源码 vendored 副本(快照 200083fd + fork 补丁 + 预编 .a),
                          构建已脱离仓库外 clone〔Phase⑦〕
upstream-spike/           官方引擎 armv7s 编译/链接/.pkb/bun 链证据链(engine-fork.patch)〔Phase⑦〕
scripts/build-pjsup.sh    Phase⑦ 构建(fork host + 官方 TU + 载荷内嵌 + ld64)
scripts/build-pjsupdeb.sh Phase⑦ deb 打包(镜像 build-pjsdeb 语义)
pkg/up-app/ pkg/up-deb/   Phase⑦ app 载荷(全向 Info.plist)与 DEBIAN 模板
```

## 构建

前置工具链(路径按本机习惯设定)：

- clang(支持 `-target armv7s-apple-ios10.3`)+ iPhoneOS10.3.sdk
- cctools-port 的 ld64(arm32 Mach-O 链接；注意：输出架构与输入不符时**只警告不报错**)
- ldid、dpkg-deb、fakeroot、ar
- Rust nightly(`-Z build-std=core,panic_abort`，target `armv7s-apple-ios`)
- QuickJS 2025-04-26 官方源码包(交叉编译补丁见下)

```sh
sh thirdparty/quickjs/build-qjs.sh                 # QuickJS → armv7s 六个 .o(幂等打补丁)
cd rust/pocketcore && cargo +nightly build --release --target armv7s-apple-ios -Z build-std=core,panic_abort
sh scripts/build-pjsapp.sh                          # app 二进制(符号自检)
node scripts/build-solid.js                         # esbuild JS bundle
sh scripts/build-pjsdeb.sh 1.1                      # deb

# Phase⑦ 官方引擎线(引擎源码已 vendor 进仓,预编 staticlib 随仓;重建配方见 vendor README)
sh scripts/build-pjsup.sh                           # dist/PocketJSUp(自检:关键符号/未解析表)
sh scripts/build-pjsupdeb.sh 1.2                    # dist/pjsup_1.2_iphoneos-arm.deb
```

## 部署

```sh
sh scripts/deploy-pjsapp.sh        # 手动部署: 产物非空校验 → 传输 → sudo cp → ldid -S<ent.plist> → 断言
# 或 deb: sudo dpkg -i pocketjs_1.1_iphoneos-arm.deb
# Phase⑦: sudo dpkg -i pjsup_1.0_iphoneos-arm.deb(postinst 自动重签/属主/uicache 兜底)
```

**部署身份核验纪律**：构建时 BUILD_TAG 指纹注入二进制，部署后必须对照设备侧标签与
status 的 build_id——两轮"改了没生效"都是陈旧产物假绿(注释截断命令、`| tee` 吞
退出码)，标签对不上就是没部署上(见 phase7 报告)。

**部署三件套**(未签名 exec 会被内核静默 SIGKILL,无崩溃报告)：
`chmod 755 && chown mobile:mobile && ldid -S<ent.plist>`。
**裸 `ldid -S`(不带 entitlements)会丢三件套 → 启动即被杀**——2026-12-06 复现过一次,已固化进部署脚本后置断言。

`/Applications` 下的 app 还需要 entitlements 三件套：`platform-application` + `com.apple.private.skip-library-validation` + `com.apple.private.security.no-container`。

设备连接：脚本里的 `ipad` 是作者 ssh config 的别名，用前替换成你的主机名(传输走 `cat | ssh`，越狱设备无 sftp)。

## 对上游的改动(可审计)

**Phase①-⑥(自研线，main 分支)**：与官方 PocketJS(pocket-nexus)零代码共用，
仅 Phase① 参考其 `programs/ipodtouch4/host.c` 的 C host 手法。自研线只碰过
QuickJS 一处：

| 上游 | 改动 | 说明 |
|---|---|---|
| QuickJS 2025-04-26 | `quickjs.c` 注释掉 `#define CONFIG_ATOMICS` 一行 | armv7 无 64 位原子指令，链接期 `__atomic_*_8` 未定义；由 `build-qjs.sh` 幂等 sed 自应用 |
| QuickJS | `-DCONFIG_VERSION='"2025-04-26"'` | 编译定义(嵌套引号,防 shell 展平) |
| 精简 iOS SDK | `stub/crt_externs.h` 两行 shim | 上游 quickjs-libc.c include 的头 SDK 没有 |

SolidJS / esbuild / pocketcore(自研 crate)零改动。

**Phase⑦(官方引擎移植，本分支)**：直接使用官方代码，我方新增/改动如下——

| 上游 | 我方新增/改动 | 说明 |
|---|---|---|
| `programs/native/runtime`(Rust) | `engine-fork.patch`(58 行)：HEAP_LIMIT 128MB→16MB + 诊断钩子 | `-Z build-std` 交叉编译 armv7s(target json:`llvm-target armv7s-apple-ios`,`cpu swift`) |
| `programs/ipodtouch4/host.c` | fork 成 `src/pjsup/host.c` | getsectiondata 内嵌 boot / iOS 10 rootViewController / 横屏呈现(窗口取 UIScreen.bounds)/ status+抓帧自检 |
| `hosts/` | 新增 `ipad4-dev` 档案 + 注册 | 逻辑 1024×768@2x、cadence 60 |
| `apps/clear` | 新增 `pocket.ipad4.host.config.ts` | viewport 固定到 iPad4 档案 |
| QuickJS(官方便携谱系) | 本线零改动 | guest 由官方引擎装载 |

## 文档

| 报告 | 内容 |
|---|---|
| [docs/phase1-report.md](docs/phase1-report.md) | scene 握手 SIGKILL 之谜 = entitlements 三件套(两年悬案) |
| [docs/phase2-report.md](docs/phase2-report.md) | QuickJS+Rust 双件上机；armv7 三补丁 |
| [docs/phase3-report.md](docs/phase3-report.md) | 触摸输入 + 60fps 渲染循环(backboardd 寄生形态) |
| [docs/phase4-report.md](docs/phase4-report.md) | 显示管线下探五轮探针；闪屏根因 |
| [docs/phase5-report.md](docs/phase5-report.md) | 独立 App 形态；**像素格式终审 PremultipliedFirst\|32Little** |
| [docs/phase6-report.md](docs/phase6-report.md) | Rust 接入/竖屏旋转/deb 打包/**half-res 27→59fps 收官** |
| [docs/phase7-report.md](docs/phase7-report.md) | 官方引擎移植：boot 两修复/真 .pkb 上屏/横屏修复(呈现层根因)/构建二次中毒/deb 打包 |

## 参考

- entitlements 三件套的取证参考：[NewTerm 2](https://github.com/hbang/NewTerm) 源码
- QuickJS 2025-04-26、SolidJS 官方发行版