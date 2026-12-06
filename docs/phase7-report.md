# Phase⑦ 报告：官方 PocketJS 引擎移植上 iPad4 —— 最小活体跑通

设备：iPad4(iPad3,4 / A6X / armv7s / iOS 10.3.3 / Phoenix)。2026-12-06。

## 总结论

**官方 PocketJS(pocket-nexus/pocketjs)的 Rust 引擎 + 官方 C host + GLES1 呈现管线，
完整运行在 iPad4 上：最小 guest JS 画出 200×120 红矩形(status: state=running /
guest_frames=541 / renderer=gles1,用户目验)。**

从"评估能不能续移植"到活体上屏，全天共 4 个尖刺轮 + 1 个设备调试轮：

| 轮 | 内容 | 结论 |
|---|---|---|
| 引擎编译尖刺 | 官方引擎三 crate → armv7s | ✅ 可行度高,硬阻塞 0(证据 upstream-spike/) |
| 链接尖刺 | 官方 C host + staticlib + 我方 QuickJS 六件 → armv7s Mach-O | ✅ NOUNDEFS/PIE,真缺失 0 |
| bundle 材料侦察 | guest JS API / .pkb 格式 / 手工最小 bundle / bun 工具链 / iPad4 profile / iOS10 API | ✅ 手工链就绪,bun(macOS-only)本机不可用 |
| 设备 boot 调试 | 部署 → 黑屏 → 逐层诊断 | ✅ 两个真修复(见下) |
| **最小活体** | 红矩形上屏 | ✅ **本报告主题** |

## 移植面与实现

- 引擎：官方 `pocket-native-program`(core+taffy flexbox / raster 逐像素 / gles1)编 armv7s
  staticlib(配方 nightly-2026-11-14 + `-Z build-std=core,alloc,compiler_builtins
  -Zbuild-std-features=compiler-builtins-mem` + 自定义 target JSON,见 upstream-spike/README.md)。
- host：官方 `programs/ipodtouch4/` C 源码(host.c/runtime.c/crt_globals.c/libc.c +
  pocket_qjs_program.c + guest.c)入我方 fork `src/pjsup/`,构建 `scripts/build-pjsup.sh`。
- guest：最小 JS 220B(src/pjsup/app.js,抄官方 tests fixture 的 ui 操作序列),
  `-sectcreate __DATA __pocket_js/__pocket_pk` 内嵌(官方 embedded 模式)。
- profile：ipad4-dev 档案(逻辑 1024×768 + 768×1024、density 2、面板 2048×1536、
  60Hz/native/composited、capabilities 裁到 input.touch+text.glyphs.baked),
  `gen-ipad4/pocket_host_profile.h` + sha256 projection(upstream-spike/bundle/profile.py)。
- 部署：`scripts/deploy-pjsapp.sh` 同链三件套 + `pkg/up-app/`(Info.plist/PkgInfo/ent/图标),
  ldid -S 带 ent,bundle id `com.pocketjs.pjsup`。

## 设备 boot 调试：两个真修复(本 Phase 最有价值的部分)

**修复 1 — UIApplicationMain 的 rootViewController 校验(iOS 10 新增)：**
官方 host 老式 `addSubview:` + `makeKeyAndVisible`,无 rootViewController →
iOS 10 启动收尾抛 NSInternalInconsistencyException → EXC_CRASH/SIGABRT
(栈在 main → UIKit → Foundation 异常通道,崩溃报告实证)。
修：包一层裸 UIViewController 托住 g_view(与我方 PocketJSApp 同款,设备实证)。

**修复 2 — `getsectdata()` 在设备上返回错误指针(本 Phase 的“那口井”)：**
链完整、NOUNDEFS、四符号齐、status 却报 `PocketJS program allocation or
configuration failed`。诊断路径：引擎 create 失败点编号钩子 → `-1207` =
embedded::encode → EncodeError 变体号 **1 = InvalidJavaScript**(code 含 NUL)
→ C 侧 dump 头 16 字节 = `02005ae363...`(**ARM 代码区,不是我们的 JS**)。
根因：**`getsectdata("__DATA","__pocket_js",&len)` 长度返回正确(221)但指针指向
错误地址**(疑似 dyld 3 参旧式 API 在本机按错基准算地址;文件段映射验证一致,
纯设备行为,LTO/架构均无关)。
修：`getsectiondata(&_mh_execute_header, ...)`(ldsyms 主程序头,确定式 API) →
JS 头 16 字节 = `var rect = ui.cr` ✓、pak = `DCPK` ✓、strip 恢复 → boot 成功。

**误报排除记录**(各花了一轮,均证伪):EAGL 无上下文假说(patch2 提前 setup_gl ——
临时“成功”实为垃圾 JS 求值出的 ReferenceError,误导了两轮,已删)、128MB 堆默认、
64×64/320×480 视口、facts/profile 结构(与官方发射器逐字段对过,无不一致)、
设备内存/respring。方法论教训:**error 文案会骗人**——`allocation or configuration
failed` 是通用兜底,真实原因在两层之外;两侧字节 dump(C 视角 vs 引擎视角)一击定位。

## 引擎 fork delta(upstream-spike/engine-fork.patch)

对官方 `programs/native/runtime/src/program.rs` 的全部改动(58 行):
1. `HEAP_LIMIT` 128MB → 16MB(iPad4 1GB/32 位预算内的移植选择;guest 极小,无影响)。
2. 诊断钩子(PJS_LAST_CREATE_ERROR/PJS_CODE_LEN/PJS_CODE_NULPOS + 两个 C getter +
   create 失败点编号 -1201..-1208)——**当前 host 已不再调用,留作下次 boot 排障的
   现成设施**;不需要时整块删除即可。

## 当前状态与下一步

- 设备：PocketJSUp.app 运行中(state=running/gles1/red rect),PocketJSApp(自研栈)
  同在,两者互不影响。
- 下一步候选(按性价比):
  1. 把红矩形 guest 换成官方 framework 产出的真 .pkb(走 forks 的 mkpkb.py 等价写入,
     或后续在 macOS 上跑 bun 官方链)——UI 表现力从“一个矩形”到“官方 demo 级”。
  2. 呈现尾二选一:继续用官方 GLES1(现状,已通)或接我方 CoreGraphics 影子缓冲
     (half-res 59fps 的既有资产,对 2048×1536 全分辨率更稳)。
  3. 引擎/官方 C 源全量 vendor 进仓(当前仍引用只读 clone 的 include 与 4 个 .c)。