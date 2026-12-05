# Phase② 结题报告：QuickJS guest + Rust core 双件上机，JS 动画直画 retina framebuffer

**日期**：2026-12-05  **目标**：PocketJS 两大核心件（QuickJS guest、Rust 渲染
core）交叉编译上 iPad4（armv7s/iOS 10.3.3），并合成"JS binding 直画
framebuffer"的最小活体。

## 三项验收（全通）

### ②a Rust core 交叉编译链 ✓

- `armv7s-apple-ios` 是 Rust **tier 3**（stable 无预编译 std）→ 标准解法
  nightly + `-Z build-std=core,panic_abort`。宿主现成
  `nightly-2026-11-14`（cargo+rust-src 齐）30.4s 编完 core/alloc/compiler_builtins。
- 坑：rustup nightly 下载 17KB/s 龟速（官方源）——**别下，查本地已有
  toolchain**（`rustup toolchain list` 里现成 nightly 直接用）。
- 冒烟（`rust/pocketcore`，`#![no_std]` staticlib）：C 调
  `pocket_add(20,22)=42`、静态字符串 `pocket_version()`、纯 Rust LCG
  `pocket_gradient` 确定性全对。设备输出：
  ```
  [rustsmoke] add(20,22)=42
  [rustsmoke] version=pocketcore 0.1.0 armv7s
  [rustsmoke] deterministic=yes
  ```
- 链接坑：libc 基础符号（memcmp 等）经 libSystem reexport，cctools-port
  ld64 不展开 → `-undefined dynamic_lookup`（sbalert 同款配方，dyld 运行时
  解析，设备端全有）。

### ②b QuickJS 交叉编译 ✓

- 版本：**quickjs-2025-04-26**（bellard 原版，tarball 579KB）。
- 关键三补丁（`thirdparty/quickjs/build-qjs.sh`）：
  1. `CONFIG_ATOMICS` 禁用（armv7 无 64 位原子指令，链接期 `__atomic_*_8`
     undefined）
  2. `-DCONFIG_VERSION='"2025-04-26"'` 嵌套引号（shell 双引号被吃 →
     preprocessor 炸）
  3. `crt_externs.h` stub（精简 SDK 无此头，两行：`extern char ***_NSGetEnviron(void);`）
- GNU ar 的 .a 无 darwin TOC → 链接直传 6 个 .o（不 ar）。
- 设备冒烟（`/var/mobile/.local/bin/qjs-smoke`）：
  ```
  eval=2
  func=42
  json=20
  done
  ```

### ②c 合成 tweak：JS binding 直画 framebuffer ✓（大哥目验）

`src/pocketjs-tweak.c` 注入 backboardd（IMF 特权，Phase① 路线）：

- QuickJS 全解释器（651KB dylib）跑 `/var/mobile/.pocket.js`（**热加载**，
  改 JS 不用重刷 tweak）
- binding 面：`__pocket.clear/fillRect/size/usleep`
- **目验动画**：深蓝底 + 16 根滚动光带 + 6×12 波浪方块阵 + 脉动橙条，
  10fps 连续 30 秒
- 坑：脚本只画一次会被 backboardd/SB 恢复合成**盖掉**（Phase① 蓝屏可见
  是因为持续 33ms 压写）→ JS 必须自循环（`__pocket.usleep(100000)` 10fps）
- 必须后台线程（阻塞 backboardd 主线程 = composition 停摆 = 黑屏，Phase① 已证）

## Phase③ 输入（backboardd IOHID hook）+ SolidJS 组件树上屏（待开工）

产物：`thirdparty/quickjs/`（6 .o + libquickjs.a + 构建脚本 + 冒烟源）、
`rust/pocketcore/`（no_std staticlib 源 + Cargo）、`src/pocketjs-tweak.c`、
`scripts/build-pjs-tweak.sh`。设备侧实验件已全部摘除
（`/var/mobile/.local/bin/*.off`）。
