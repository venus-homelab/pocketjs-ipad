# PocketJS 官方引擎移植 — iPad4(armv7s / iOS 10.3.3)

把官方 [PocketJS](https://github.com/pocket-nexus/pocketjs)(MIT,"Bringing modern
JavaScript UI everywhere":QuickJS 客人 + Rust core 负责 flexbox 布局并绘制每个像素)
的完整引擎移植到 2012 年的 32 位设备(1GB RAM、iOS 10.3.3、Phoenix 越狱),跑一个
**60fps 横竖屏自绘 UI 的独立 /Applications app**。

本仓 `main` 只含移植线。自研栈(Phase①-⑥:UIKit + CoreGraphics + QuickJS + SolidJS
+ 自研 Rust core 的另一条实现)在 `selfbuilt-stack` 分支,叙事与文档各自独立。

## 成果

| 能力 | 状态 |
|---|---|
| 官方 Rust 引擎(taffy flexbox + GLES1 固定管线)交叉编译 armv7s(`-Z build-std`) | ✅ |
| 官方 C host 的 iPad4 fork:内嵌 boot(getsectiondata)+ iOS 10 rootViewController + 横竖屏呈现 | ✅ |
| 真 .pkb(官方 apps/clear,bun 链产出)内嵌 `__DATA` section 上屏 | ✅ |
| 横竖屏(启动方向感知 boot + 转屏引擎重启)+ 触摸 + 自绘键盘 | ✅ 60Hz,frame_us≈0.7ms |
| CoreGraphics 备用呈现(旗标 `/var/mobile/.pjsup-cg` 开关) | ✅ 可用兜底 ~6fps(回读物理瓶颈) |
| deb 打包(dpkg -i 安装/升级验证,com.pocketjs.pjsup 1.2) | ✅ |
| 部署身份自证(BUILD_TAG 注入二进制)+ status/抓帧自检 | ✅ |

## 架构

`.pkb`(js+pak 两节)经 ld64 `-sectcreate` 内嵌 `__DATA` → 启动 `getsectiondata`
读出直接 boot 引擎 → QuickJS guest + Rust taffy DrawList → GLES1 固定管线直绘
CAEAGLLayer(2048×1536 @2x);窗口/视图恒取 `UIScreen.bounds`,逻辑视口按其形状
推导(boot 1024×768 或 768×1024,计划与档案均声明双视口),转屏 = 引擎按新视口
整体重启;触摸复用 UIView 事件环。JS/布局/渲染全部官方代码,我方只在 host 适配层。

## 目录

```
src/pjsup/                官方 ipodtouch4/host.c 的 iPad4 fork + runtime 包装 + 内嵌载荷
vendor/pocketjs-engine/   官方引擎源码 vendored 副本(快照 200083fd + fork 补丁 + 预编 .a),
                          构建已脱离仓库外 clone
upstream-spike/           官方引擎 armv7s 编译/链接/.pkb/bun 链证据链(engine-fork.patch)
scripts/build-pjsup.sh    构建(fork host + 官方 TU + 载荷内嵌 + ld64)
scripts/build-pjsupdeb.sh deb 打包(镜像 build-pjsdeb 语义)
scripts/deploy-pjsup.sh   手动部署(产物校验 → 传输 → sudo cp → ldid -S<ent.plist> → 断言)
pkg/up-app/ pkg/up-deb/   app 载荷(全向 Info.plist)与 DEBIAN 模板
thirdparty/quickjs/       QuickJS armv7s 六件 .o(引擎链接用)与 build-qjs.sh(出处)
docs/phase7-report.md     移植全程报告(boot 两修复/真 .pkb/横屏修复/竖屏收口/CG 兜底/deb/vendor)
docs/upstream-port-plan.md
```

## 构建

前置工具链:clang(`-target armv7s-apple-ios10.3`)+ iPhoneOS10.3.sdk、cctools-port
的 ld64、ldid、dpkg-deb、fakeroot、ar(.pkb 重建另需 bun,见 `upstream-spike/framework/`)。

```sh
sh scripts/build-pjsup.sh                           # dist/PocketJSUp(自检:关键符号/未解析表)
sh scripts/build-pjsupdeb.sh 1.2                    # dist/pjsup_1.2_iphoneos-arm.deb
```

## 部署

```sh
sudo dpkg -i pjsup_1.2_iphoneos-arm.deb             # postinst 自动重签/属主/uicache 兜底
# 或手动: sh scripts/deploy-pjsup.sh
```

**部署三件套**(未签名 exec 被内核静默 SIGKILL,无崩溃报告):`chmod 755 &&
chown mobile:mobile && ldid -S<ent.plist>`;裸 `ldid -S`(不带 entitlements)会丢
三件套 → 启动即被杀。`/Applications` app 还需三件套 entitlements:
`platform-application` + `com.apple.private.skip-library-validation` +
`com.apple.private.security.no-container`。

**部署身份核验纪律**:BUILD_TAG 指纹注入二进制,部署后必须对照设备侧标签与 status
的 build_id——两轮"改了没生效"都是陈旧产物假绿(注释截断命令、`| tee` 吞退出码),
标签对不上就是没部署上(见 phase7 报告)。

设备连接:脚本里的 `ipad` 是作者 ssh config 的别名,用前替换(传输走 `cat | ssh`,
越狱设备无 sftp)。

## 对上游的改动(可审计)

| 上游 | 我方新增/改动 | 说明 |
|---|---|---|
| `programs/native/runtime`(Rust) | `engine-fork.patch`(58 行):HEAP_LIMIT 128MB→16MB + 诊断钩子 | `-Z build-std` 交叉编译 armv7s(target json:`llvm-target armv7s-apple-ios`,`cpu swift`) |
| `programs/ipodtouch4/host.c` | fork 成 `src/pjsup/host.c` | getsectiondata 内嵌 boot / iOS 10 rootViewController / 横竖屏呈现(`g_view.bounds` 对账)/ status+抓帧自检 |
| `hosts/` | 新增 `ipad4-dev` 档案 + 注册 | 逻辑 1024×768@2x、cadence 60 |
| `apps/clear` | 新增 `pocket.ipad4.host.config.ts` | viewport 固定到 iPad4 档案 |
| QuickJS(官方便携谱系) | 零改动 | guest 由官方引擎装载 |

## 文档

| 报告 | 内容 |
|---|---|
| [docs/phase7-report.md](docs/phase7-report.md) | 官方引擎移植:boot 两修复/真 .pkb/横屏修复/竖屏收口/CG 兜底/构建二次中毒/deb/vendor |
| [docs/upstream-port-plan.md](docs/upstream-port-plan.md) | 移植计划 |
