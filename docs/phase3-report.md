# Phase③ 报告：触摸输入 + 60fps 渲染循环 + SolidJS 组件树

日期：2026-12-05　设备：iPad4 (iPad3,4 / A6X / armv7s / iOS 10.3.3 / 越狱)

## 结论

三项验收全部通过：

| 项 | 结果 | 证据 |
|---|---|---|
| ① 触摸事件 → JS | ✅ backboardd 内自建 `IOHIDEventSystemClient`，零 hook、零偏移 | 用户实测"十字跟手、延迟正常" |
| ② 60fps 渲染循环 | ✅ 空闲 60.2fps / 帧工作 0.25ms（逐像素基线 29ms → 行 memcpy 0.11ms，~230×） | `[fps]` 日志（见下） |
| ③ SolidJS 组件树 | ✅ signal/effect 全链路，加减计数、换色、响应式条形全部跟手 | 用户实测"全部响应正常" |

## 一、IOHID 事件面（实测结论，全部设备取证）

- `IOHIDEventSystemClientCreate(NULL)` 在 backboardd 进程内**一次成功**（探针①），无需
  hook、无需偏移、无需 entitlements 内嵌——符号由 `-undefined dynamic_lookup` 从
  backboardd 镜像解析。
- 回调签名（实证）：`cb(target, refcon, sysClient, event)` 四参，r3 为真实事件对象。
- `IOHIDEventGetDoubleValue/GetIntegerValue` 为**三参** `(event, field, options)`；
  两参调用时 options 寄存器吃栈垃圾 → 读出 ASCII 垃圾值（探针①症状）。
- **触摸 = type 11**（不是文献口径的 digitizer=6——必须实测）。结构：
  - 父事件 t11：聚合帧，`b0000/b0001` 与 child 同值，`b0005 = 0x400000|flags`
  - **child t11（手指）**：`b0000/b0001` = 原始坐标（16-bit，0..65535），**`b0005` = 触摸
    序号**（每次手指按下 +1），`b000c` = 每次接触不同（疑接触时间戳/压力）
  - 抬起无显式事件：流停止 + 父事件 `b0005` 失去 0x2 位
- 坐标映射：raw → 帧缓冲**直接线性**（X→2048，Y→1536），数字化仪与帧缓冲同向；
  用户感知方向随设备旋转变化（面板坐标系固定，与重力无关）→ 旋转适配留 Phase④。
- 字段编码实测为 `(type<<16)|k`；本 SDK 无 IOKit 头（tbd-only），头文件路子
  （opensource.apple.com / theos sdks / grep.app）全 404，纯实证解码解决。

## 二、60fps 渲染循环

帧模型：C 侧 CFRunLoopTimer 16.667ms → 每帧泵触摸事件 → `globalThis.__frame(evs)`
→ JS 画帧。事件走互斥环（256 槽，drops 计数）。

实测（`[fps] fps, frame ms, ticks, slow>20ms, max_dt`）：

```
[fps] 29.4 fps, frame 29.24 ms   ← 逐像素循环基线（Phase② 口径，434MB/s）
[fps] 60.0 fps, frame 0.11 ms    ← 行模板 + memcpy 后（空帧）
[fps] 60.2 fps, frame 0.25 ms    ← C 加微任务泵后（空闲）
[fps] 18.6 fps, frame 42.31 ms   ← SolidJS UI 全量重绘期（位图字体数百次 fillRect/帧）
```

- 全帧清屏 12.6MB（2048×1536×4）：逐像素循环 29ms（~434MB/s）→ 行模板+memcpy
  0.11-0.25ms（≥50GB/s 等效，NEON memcpy 主导）。**60fps 预算内全帧重画无压力。**
- 卡顿修复记录：每帧 N×fillRect×IOSurfaceLock/Unlock 是触摸期尖峰主因 →
  **帧级单锁**（深度计数，tick_cb 顶层 lock/unlock，binding 内不重复锁）。
- 已知问题：偶发 max_dt 高达 1-3s 的慢帧（slow>20ms 每窗口数百），60fps 均值下仍
  出现。疑 JS GC 停顿或 Promise 微任务级联，未定论；对交互无感（用户确认正常），
  Phase④ 用 per-tick 慢帧采样定位。

## 三、SolidJS on QuickJS

- 主机 esbuild（JS API，`bin/esbuild` 被 postinstall 换成原生 ELF 不能直跑）
  `--bundle --format=iife --platform=browser --define:process.env.NODE_ENV='"production"'`
  → 20.3KB 单文件，无 ??/?. 等 QuickJS 兼容性风险语法。
- **关键前提：QuickJS 不自动跑 Promise 微任务**——tick 内显式 `JS_ExecutePendingJob`
  循环泵（pump_jobs），否则 Solid 调度器静默不跑。
- 无 DOM 自渲染：signal/effect + 全帧重绘（fb 级"diff"就是全清重画，ms 级）；
  5×7 位图字体（列编码）实现文本。
- 交互模型：`seq` 变新 = tap → 三区命中（-/换色/+）→ setSignal → effect 重绘。
- 主机预检：本机编 host QuickJS（mini-main.c 驱动）+ __pocket 桩跑 bundle，
  5 帧模拟 3224 绘制调用无异常——拦截在设备重启之前。

## 四、教训（已固化进流程）

1. **直写帧缓冲 vs SpringBoard 合成打架 = 常驻闪屏**。规矩：demo 一律触摸门控
   （活动窗口内绘制，松手 1.5-4s 后空帧还屏），不做常驻全屏动画。
2. **C 侧每改一版 = 一次 backboardd 重启**（Substrate 只在进程启动时注入）。
   探针阶段连注重启用户有感（"你是不是在重复重启啊"）——能用 JS 热加载解决的
   绝不动 C（本次停 demo 即热加载实现，零重启）。
3. **改代码必须复核声称的行为**：v3 探针声称"每条事件都记"但只改了 dump_full
   没动 g_type_seen 门槛，白耗一次重启 + 一轮用户采样。
4. CF 全局量（kCFRunLoopDefaultMode）在 cctools 链接下绑 NULL——一律运行时
   `CFStringCreateWithCString` 构造。

## 五、工件

- `src/pocketjs-tweak.c` — Phase③ 主 tweak（HID 线程 + 事件环 + 60fps 泵 +
  微任务泵 + 帧级锁 + 行 memcpy 渲染原语）
- `src/probehid-tweak.c` + `scripts/build-probehid.sh` / `deploy-probehid.sh` —
  事件面探针（v1-v4，留档）
- `solid-host/solid-app.js` + `scripts/build-solid.js` — SolidJS 应用与打包
- `demo/touch-calib.js` — 触摸标定 demo（触摸门控）
- `scripts/deploy-pjs.sh` — 部署（`POCKET_JS=xxx` 可换 JS 源；jsonly 模式热更新）
- 设备态：全部 tweak 已 .off（`/Library/MobileSubstrate/DynamicLibraries/`），
  恢复：把 PocketJS 两件 .off 去掉后缀 + `sudo killall -9 backboardd`

## 六、Phase④ 方向

1. 绘制优化：字形缓存（glyph→位图一次性生成）/ 脏矩形 / 直接像素写，把 Solid
   全量重绘从 42ms 压进 5ms。
2. 慢帧定位：per-tick 采样（GC vs 微任务级联 vs 其他）。
3. 旋转适配：读 SB 方向或 CoreMotion，JS 侧坐标变换。
4. Rust core 接入 dylib（pocketcore 静态库已在 Phase② 验证）。
5. 架构升级评估：独立渲染进程 + `BKSHIDEventRegisterEventCallback` 路线
   （脱离 backboardd 进程，消合成打架与稳定性风险）。

## 七、补充（2026-12-05 验收后修复）：还屏机制真相

- 现象：松手 4s 后 UI 未消失（冻结帧挂在 fb 上）。
- 根因：直写 layer 0 没有"下层"概念——**还屏 = SB 重合成把它的像素写回来**。
  之前"松手还原"是 SB 碰巧重合成（状态栏时钟整分钟等）盖掉的，不是我们做的。
- 修复：关窗时主动 `clear(0,0,0)` 一次（`solid-app.js` / `touch-calib.js`），
  用户实测 UI 4s 末主动消失 ✓；按电源键锁/解锁立即回主屏 ✓。
- 遗留：**UI 可见期闪屏** = 我们的逐帧直写与 SB 间歇重合成在 layer 0 上打架，
  固有现象。根治 = Phase④ 独立层（GetLayerDefaultSurface 其他 layer 号实验）
  或独立渲染进程 + BKSHIDEventRegisterEventCallback 路线。
