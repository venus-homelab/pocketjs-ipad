# 官方 PocketJS 续移植评估(2026-12-06)

> 本仓源自官方 [pocket-nexus/pocketjs](https://github.com/pocket-nexus/pocketjs) 的 iPad4
> 移植可行性验证(见 [phase1-report.md](phase1-report.md))，Phase② 起因 iOS 10 scene 握手
> 死结与 GL 路线封闭转向自研。本文重新评估" Phase⑥ 之后是否续移植官方栈"。
>
> **尖刺状态**：官方 Rust 引擎 armv7s 编译尖刺进行中(子 agent,后台)，结论到齐后回填 §5。

## 1. 官方仓体检(API/README/host 源码取证，非记忆)

- `programs/` 平台矩阵(19 个)：3ds / esp-idf / gba / ios-simulator / ipodnano /
  **ipodtouch4** / ipodtouch6 / linux-kms / macos-widget / native / nokia-e7 /
  pocketbook / ps3 / psp / rg-ds-plus / sdk / sim / vita / web
- **iOS 家族只有两个 host,均非我们的目标**：
  - `programs/ipodtouch4/`：README 原话 "iPod touch 4 (`iPod4,1`, **iOS 6.1.6**)"；
    host.c 注释 "UIKit host for PocketJS on iPod touch 4, iOS 6";
    **"Presentation requires OpenGL ES 1.1"**；目录自带 `installer-entitlements.plist`
    (官方的 iOS host 也要 entitlements 才能装,与我们 Phase⑤ 的发现殊途同归)
  - `programs/ipodtouch6/`：arm64 现代 iOS(runtime.m)
- **无 iOS 10 / armv7s host —— 空格即我们的 iPad4 目标形态**
- 官方自持 32 位 iOS 工具链先例：`tools/ios6-setup.ts`(pinned Csu/QuickJS/dyld/
  iOS 6 sysroot)，说明"armv7 iOS"这活他们真干过，不是纸上目标

## 2. 分层移植面评估

| 层 | 官方件 | 我们现状(Phase⑥ 收官态) | 移植难度 |
|---|---|---|---|
| JS 框架(framework/ microts) | TypeScript→JS bundle | 无(SolidJS 手写 UI) | **低**：纯 JS,跑在任何 QuickJS guest 上 |
| Rust 引擎(engine/ gfx/) | flexbox 布局 + 逐像素绘制 | pocketcore(仅 a+b/版本串) | **未知=尖刺中**(armv7s 编译性) |
| 呈现层 | GLES 1.1(iPod touch 4 路径) | CoreGraphics 影子缓冲 + CGImage | 我们的替他们的：**GLES 在 iOS 10 已实证死路**(CAEAGLLayer drawable 分配崩溃,补三件套也崩,phase5 §一) |
| App host | UIKit(iOS 6,scene 前时代) | UIApplicationMain + entitlements 三件套 + 触摸事件环(iOS 10 实测活) | **已解决**(Phase① 死结 Phase⑤ 已解) |
| 安装 | installer-entitlements + 官方 installer | deb(dpkg -i + postinst 重签,iOS 10 验证) | 已有，复用 |

## 3. 关键风险

1. **引擎 armv7s 编译性**(尖刺判决中)：tier-3 target 无预编译 std；我们自己的
   pocketcore 是 no_std + `-Z build-std=core`，官方引擎若全 std(flexbox 引擎大概率
   用标准库集合/线程)，则需 `-Z build-std=std,panic=abort` 甚至补 crate 级适配。
2. **呈现层不可照搬**：官方最接近的参考(touch4)用的正是我们在目标设备上验死的
   GLES 1.1 路径 → 必须接我们的 CoreGraphics 呈现链(影子缓冲→双 pbuf→CGImage
   PremultipliedFirst|32Little→layer.contents)。
3. **1GB armv7 资源**：官方引擎体量(完整 flexbox + 绘制)在 32 位地址空间下的
   内存/码寸需实测；QuickJS guest 本身已验证可跑(~数 MB 级)。

## 4. 决策门

尖刺判决回填后按此执行：

- **高/中可行** → 开 Phase⑦ 移植原型：最短路经 = "官方 engine/gfx 编 armv7s 静态库
  → 我们的 app host 注册其 C ABI 绑定 → QuickJS bundle 换成官方 framework 产物 →
  呈现出口接我们的 shadow buffer"；先做最小活体(一个官方 demo 界面上屏)。
- **低可行(硬阻塞)** → 维持自研栈，官方仅作文档级参考；把我方 UI 层往官方
  framework 的**API 形态**靠拢(不引代码,只对齐开发体验)。

## 5. 尖刺结论(2026-12-06,已回填)

**判决：官方引擎 armv7s-apple-ios 编译可行度 = 高,硬阻塞 0 个。**

- 引擎三 crate 全数编出 armv7s 产物(`llvm-readobj` 实测 `CPU_SUBTYPE_ARM_V7S (0xB)`)：
  `pocketjs-core` 35.66s / `pocket-raster` 3.57s / 完整 `pocket-native-program`
  staticlib 38.25s(LTO,9.45MB,ABI 符号齐全)。
- 配方 delta(我们 pocketcore 的 `core,panic_abort` 不够)：引擎 `no_std + alloc`,
  须 `-Z build-std=core,alloc,compiler_builtins -Z build-std-features=compiler-builtins-mem`
  + panic=abort；target JSON 照上游 armv7 那份仅改 `llvm-target` 与 `cpu: swift`。
- 决定性先前艺术：上游已有在产 armv7/iOS 6.1.6(touch4)与已发布 ARMv6(iPhone 2G)
  移植；armv7s 与上游 armv7 差两个字段。
- 剩余风险 100% 在 C host/链接/部署侧(glES1 路径可用的,iPad4 SGX543MP2 支持)。
- 全部证据与可复跑配方固化在仓库 **[upstream-spike/](../upstream-spike/README.md)**。

## 6. 下一步(Phase⑦ 候选:链接期验证)

按决策门(§4),判决=高 → 进入原型阶段。下一关卡:
1. `libpocket_native_program.a` + 官方 touch4 C host,用**现代 iOS SDK** 链 armv7s
   Mach-O(官方链 iOS 6 老 sysroot + ld-classic;我们已有现代 armv7s ld64 recipe)
2. 最小活体：官方一个 demo 界面,经我们的 host 呈现出口(CoreGraphics 影子缓冲)上屏
3. guest 侧:QuickJS C objects 外链与 armv7 变体需求在链接期一并确认