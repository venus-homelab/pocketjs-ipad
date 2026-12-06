# vendor/pocketjs-engine — 官方引擎源码 vendored 副本

本目录是 [pocket-nexus/pocketjs](https://github.com/pocket-nexus/pocketjs)(MIT)的
源码快照,使本仓构建 `dist/PocketJSUp` **不再依赖仓库外的只读 clone**。

## 出处与版本

- 上游 commit:`200083fd3e4ccf8c3fa864b61234dcf7b87816c4`(2026-12-05,
  "refactor(gfx): rename devices directory to gfx (#796)")。
- 快照状态 = 上游 + 我方 fork 补丁(见 `upstream-spike/engine-fork.patch`:
  `programs/native/runtime/src/program.rs` 的 HEAP_LIMIT 128MB→16MB + 诊断钩子,
  共 58 行;其余文件未改)。
- LICENSE:上游 MIT,原文件随目录附带。

## 目录

| 路径 | 内容 |
|---|---|
| `programs/native/quickjs/` | 引擎的 QuickJS 装载层(`pocket_qjs_program.c/.h` 等) |
| `programs/native/runtime/` | Rust 引擎 crate(taffy flexbox DrawList + GLES1;`include/` 为 FFI 头) |
| `contracts/generated/` | 契约生成头文件 |
| `engine/guest-quickjs/` | QuickJS guest(`src/guest.c` + include) |
| `programs/ipodtouch4/` | 上游参考 host(include 路径备用;实际用 `src/pjsup/host.c` fork) |
| `Cargo.toml` / `Cargo.lock` / `rust-toolchain.toml` | workspace 根三件(crate 用 workspace 继承,离线重编必需) |
| `prebuilt/libpocket_native_program.a` | 已编好的 armv7s Rust staticlib(2.85MB,日常构建直接链) |

## 重建 Rust staticlib(仅当改了 .rs)

```sh
# target json 与配方见 upstream-spike/(armv7s-apple-ios.json + README 三道门)
cargo +nightly-2026-11-14 build --release --locked \
  --manifest-path vendor/pocketjs-engine/programs/native/runtime/Cargo.toml \
  --no-default-features --features standalone-extension-provider,gles1 \
  --target spike-targets/armv7s-apple-ios.json \
  -Z json-target-spec -Z build-std=core,alloc,compiler_builtins \
  -Z build-std-features=compiler-builtins-mem
```

产物在 `target/armv7s-apple-ios/release/libpocket_native_program.a`,
拷入 `prebuilt/` 覆盖即生效。
