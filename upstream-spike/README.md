# upstream-spike/ — 官方 PocketJS 引擎 armv7s 编译尖刺(2026-12-06)

结论：**官方引擎 Rust 侧 armv7s-apple-ios 编译可行度 = 高,硬阻塞 0 个**。
引擎三 crate 全数编出 armv7s 产物,`llvm-readobj` 实测
`CpuSubType: CPU_SUBTYPE_ARM_V7S (0xB)`,ABI 符号(`_pocket_native_program_boot` /
`_pocket_native_program_create_source` / `_pocket_runtime_tick`)齐全。
剩余风险 100% 在 C host / 链接 / 部署侧,不在 Rust 引擎侧。

上游母本：`pocket-nexus/pocketjs` @ main(clone 于 ~/ios-armv7-builder/tmp/pjs-upstream/,
仅新增 `spike-targets/armv7s-apple-ios.json` 与 `spike-logs/`,未动其余内容)。

## 配方(可复跑)

工具链：`cargo +nightly-2026-11-14`(本机已装；上游自家 build-std 场景钉
nightly-2026-07-02,实测换新 nightly 无兼容问题)。TMPDIR 指向根分区大 tmp。

关键 delta(我们 no_std pocketcore 的 `core,panic_abort` **不够**)：引擎是
`no_std + alloc`,必须：

```
-Z build-std=core,alloc,compiler_builtins
-Z build-std-features=compiler-builtins-mem
CARGO_PROFILE_RELEASE_PANIC=abort
```

(与上游 iPod touch4 armv7 / iPhone 2G armv6 移植同一组合。)

目标 JSON `armv7s-apple-ios.json`：逐字段复制上游
`tools/build/toolchains/ios/armv7-apple-ios.json`,**仅差两项**(已 diff 验证)：
`llvm-target: armv7-apple-ios → armv7s-apple-ios`、`cpu: cortex-a8 → swift`。

## 尝试矩阵(logs/ 内 5 份全量未过滤日志)

| 场景 | 命令(公共前缀省略) | 结果 |
|---|---|---|
| a | `-p pocketjs-core` 无 build-std | 失败(预期):`can't find crate for 'core'` = tier-3 无预编译 std |
| b | `-p pocketjs-core` + build-std(core,alloc,compiler_builtins)+ 自定义 target JSON | **成功 35.66s**(rlib 839,912B,1669 符号,351 个 taffy 布局符号) |
| c | `-p pocket-raster` 同 b | **成功 3.57s**(rlib 156,520B,tex_quad_linear 等采样器符号) |
| d | `--manifest-path programs/native/runtime/Cargo.toml --no-default-features --features standalone-extension-provider,gles1` + LTO | **成功 38.25s**:`libpocket_native_program.a` 9,449,352B,CPU_SUBTYPE_ARM_V7S 实测 |
| e | 同 d 换 gles2 特性 | 快速失败(上游 native program 只有 gles1 特性)——非阻塞,iPad4 PowerVR SGX543MP2 支持固定函数路径 |

## 引擎体检(对移植的意义)

- 整条引擎链 `no_std + alloc`;外部依赖仅 taffy 0.11 / slotmap 1.1.1 / arrayvec 0.7.8 /
  version_check(全 no_std 兼容);**零 build.rs、零 proc-macro、零内联 asm/target_feature**。
- crate 角色：`engine/core/pocketjs-core` = retained UI 树 + taffy flexbox + DrawList 发射；
  `engine/raster/pocket-raster` = DrawList→CPU framebuffer 的逐像素软件光栅化器
  (正是我们 CoreGraphics 影子缓冲的对应层,呈现出口天然可接)；
  `programs/native/runtime/pocket-native-program` = 集成 staticlib(官方 armv7 配方的构建对象)。
- 上游自己已两次移植 32 位 iOS:iPod touch4(armv7/iOS 6.1.6,在产私有配方
  `tools/ipodtouch4.ts`+`docs/IPODTOUCH4.md`,60fps 实测)与 iPhone 2G(ARMv6/iOS 3.1.3,
  平台 shim 仅 23 行 libc compat)。armv7s 与上游 armv7 目标 JSON 只差两个字段。

## 下一关卡(不在本尖刺范围)

1. 链接期:`libpocket_native_program.a` + 官方 `programs/ipodtouch4/` C host(host.c/
   runtime.c + GLES1)用现代 iOS SDK 链 armv7s Mach-O——官方配方链的是 iOS 6 老 sysroot
   + ld-classic,iPad4 应改用现代 SDK(我们已有 armv7s ld64  recipe)。
2. guest 侧:QuickJS 以 C objects 外链(不占 Rust 编译),链接期确认 armv7 变体需求。
3. 部署目标/deployment target:官方 armv7 配方 vs iOS 10.3.3 的差异在部署侧,不在引擎侧。