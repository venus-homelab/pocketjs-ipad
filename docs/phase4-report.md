# Phase④ 报告：显示管线下探——五轮探针与图层所有权真相

日期：2026-12-05　设备：iPad4 (iPad3,4 / A6X / armv7s / iOS 10.3.3 / Phoenix 越狱)

## 目标与结果

Phase④ 首要目标 = 根治 UI 期间的闪屏。经过五轮设备探针，**根因已定界，根治路线已明确但按成本纪律暂停**——它需要 IOMFB swap 内部结构的逆向（周级）。本报告沉淀全部证据链。

## 一、闪屏的机制真相（本轮最重要的产出）

直写 layer 0 default surface 的内容是**图层栈的底层**：

- **"蓝屏在 app 图标后面"（探针⑤用户实证）**——我们写的面被合成在 SpringBoard 图标/状态栏层的下面。
- SB 的图层自绘（widget 动画、page dots、滚屏）**不受事件流控制**：吞掉派发给 SB 的全部触摸事件（682 次实证），其图层重绘依旧 → 闪。
- 因此闪屏本质 = **图层所有权问题**：我们拥有 base 层，SB 拥有前景层，两者在共享面上互相覆盖。

## 二、五轮探针证据链

| 探针 | 结论 |
|---|---|
| ① PocketLayer | `GetLayerDefaultSurface(1..7)` 全部 `0xE00002BC` NotPrivileged——**layer≠0 路线死**（连 backboardd 进程内也只有 layer 0 开放） |
| ② PocketSwap（吞 SwapEnd） | hook 成功（dlsym 拿 MSHookFunction）、88 次提交全吞，但 present 的 `GetLayerDefaultSurface/IOSurfaceLock` 永久等待 → **JS 线程冻死**（[fps] 心跳停止实证）。吞 SwapEnd 会把 SB 渲染线程冻在持锁状态 |
| ③ PocketJS 吞提交复刻 | 同样卡死 → 吞提交路线**两票否决** |
| ④ PocketSwap v2（present 独立线程） | 写有效前面（日志证实 front/base/尺寸全对）但**屏幕无变化**——线程之谜未解，不追（已回退到 JS 线程逐帧 present 的已知好路径） |
| ⑤ PocketFlt（按连接身份吞派发） | `IOHIDEventSystemConnectionDispatchEvent` 是投递咽喉；`GetTask(conn)==mach_task_self()` 区分自家/外部连接（0x103==0x103 实证）；5 秒吞 682 次外部派发零崩溃——**事件层拦截完全可行**，但如上所述不解决图层自绘 |

## 三、已定死/已通路线图

| 路线 | 状态 |
|---|---|
| layer≠0 独立覆盖层 | ❌ NotPrivileged |
| 吞 SwapEnd | ❌ surface 锁死锁（两次卡死） |
| present 独立线程 | ❌ 不可见（未解，弃） |
| 事件派发拦截 | ✅ 机制成立，但不停图层自绘（仍闪） |
| **自有 surface 注入提交**（hook SwapSetLayer 换面） | ⏸ 签名 >6 参，C 级 hook 破坏栈参 → 黑屏（探针③黑屏实证）。需要：旧版 IOMobileFramebuffer.h 签名考古或汇编级 trampoline，或 MSHookMessageEx 式 ObjC 路径（未发现对应 ObjC 方法） |
| **当前可用**（已知好架构） | ✅ JS 线程逐帧 present；闪仅出现在 SB 自绘活跃场景（第一屏 widget 页拖动） |

## 四、本轮其他沉淀

1. **这台越狱的 hook 引擎**：`/Library/MobileSubstrate/MobileSubstrate.dylib` 是符号链接到注入器（SubstrateInjection.dylib），不导出 MSHook*；真身在 `/Library/Frameworks/CydiaSubstrate.framework/CydiaSubstrate`（`_MSHookFunction`/`_MSHookMessageEx`/`_MSFindSymbol` 齐全）。flat namespace 下 `extern MSHookFunction` 直接 DYLD 崩溃（崩溃报告 `Symbol not found: _MSHookFunction ... flat namespace` 实证）——**必须 dlopen+dlsym**。
2. **C 级 hook 的参数数陷阱**：六参通用签名透传对 ≥7 参真实函数会破坏栈参（SwapSetLayer 黑屏实证）。MSHookFunction 只适合参数数已知且 ≤4 的函数。
3. **崩溃取证链路**：`/var/mobile/Library/Logs/CrashReporter/*.ips`（iOS 10 老式文本格式）`Termination Description: DYLD, Symbol not found...` 一行定罪；设备无 python3，拉回主机解析。
4. **部署脚本自保护成型**：killall 后 10s 检查 backboardd 存活，死了自动下线探针 + 重启（本轮至少两次自救成功）。
5. backboardd 二进制可拉到主机用 llvm-nm/llvm-otool 解剖（设备 nm 太老解析不了共享缓存时代的 load command）；导入符号表 = 我们的 dynamic_lookup 可用面白名单。

## 五、工件

- `src/probelayer-tweak.c` / `probeswap-tweak.c` / `probesetlayer-tweak.c` / `probeev-tweak.c` / `probefilter-tweak.c` + 各自 build/deploy 脚本（全部带崩溃自保护）
- 设备态：全部探针 + PocketJS 均已 `.off`，backboardd 正常

## 六、Phase④ 剩余项（下一个工作集）

1. **绘制优化**（零风险，纯主机侧）：字形缓存把 Solid 全量重绘 42ms 压进 <5ms
2. 慢帧定位：per-tick 采样（GC vs 微任务）
3. 旋转适配、Rust core 接入
4. 闪屏根治（大工程，需排期）：IOMobileFramebuffer.h 签名考古 → SwapSetLayer 换面（汇编 trampoline 保栈参）→ 或接受"底图层"定位做 live-wallpaper 形态产品
