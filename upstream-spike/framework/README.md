# framework/ — 官方 framework 真 .pkb 编译(2026-12-06)

目标：换掉最小诊断 guest,用**官方 framework 编译器产出的真 app bundle**(apps/clear,
Vue Vapor)喂我方 embedded host。**达成**：`clear-ipad4.pkb`(1,722,872B)在纯 Linux 主机
产出，准入六条全过，两节(js 478,380B / pak 1,243,056B)已接进 `scripts/build-pjsup.sh`。

## 编译配方(可复跑)

```sh
# 0) bun 1.4.5(官方 .bun-version pin 1.4.2;预置 ~/.bun/bin/bun 可用)
# 1) 依赖(registry 代理并发会掉线,必须串行):
cd ~/ios-armv7-builder/tmp/pjs-upstream
TMPDIR=~/ios-armv7-builder/tmp ~/.bun/bin/bun install --frozen-lockfile --network-concurrency 1
#    → 94 包/1192s/node_modules 260M(266 包)
# 2) 编译(ipad4-dev 需要新 config + project-root 指仓库根,见下):
TMPDIR=~/ios-armv7-builder/tmp ~/.bun/bin/bun tools/pocket.ts compile \
  --config apps/clear/pocket.ipad4.host.config.ts --target ipad4-dev \
  --project-root <clone> --outdir build/ipad4/out --plan-dir build/ipad4/.pocket \
  --output ~/ios-armv7-builder/tmp/pjs-framework/clear-ipad4.pkb
```

## 三道门槛(原样命令失败点,本 README 的 repo 侧增量全在此)

1. **hosts 列表**：`apps/clear/pocket.host.config.ts` 原 config 只列 symbian-e7-dev/
   ipodtouch4-dev,selectConfigHost 直接拒 ipad4-dev。
2. **viewport**：原 app viewport 320x480 等不在 ipad4-dev 支持列表 [[1024,768],[768,1024]]。
   解法：本目录 `pocket.ipad4.host.config.ts`(clone 里**唯一新增文件**,建制零改动)：
   hosts=["ipad4-dev"] + viewport fixed [[1024,768],[768,1024]] native。
3. **tsconfig**：apps/clear 无 tsconfig,project-root 指 apps/clear 时合成 ES2022 lib,
   `findLast` 不存在(TS2550)。解法：`--project-root` 指仓库根(官方 tests/aot-compile.test.ts
   同姿势),继承根的 ESNext lib。

A/B 对照：原封未动原 config 编 ipodtouch4-dev 同样成功(js 仅差 7B)——工具链通畅,
ipad4-dev 差异仅上述两处,与 features 无关。

## 产物(官方读者验货)

- 头：PKBD/v1/hostAbi=12/sections=4;payloadHash/footer FNV-1a64 双向 MATCH;
  官方 `bun tools/bundle.ts verify` = OK;mkpkb 严格校验 PASS(与官方 fixture 字节级对齐)。
- plan：logical [1024,768] → physical [2048,1536]/policy=fixed/native/2x/60Hz/composited;
  features {input.touch:true, io.offload:false, text.glyphs.baked:true}。
- **profileHash=7eddb20e…bd4f 与我方 mkpkb.py 硬编码 IPAD4_PROFILE_HASH 逐字节一致**
  (另跑 bun hashPocketProfile 直接算 clone 的 hosts/ipad4-dev/pocket.host.json 复核)。
- js 节 478,380B:IIFE + framework bootstrap(scheduler-polyfill/prelude/__POCKET_TICK_HZ__) +
  apps/clear/main.tsx(vue-vapor);op 痕迹 createNode 24/setProp 34/insertBefore 14/animate 45 等。
- pak 节 1,243,056B:DCPK/count 12 = 6 个字体图集(~1.1MB)+ 5 个 SVG 图标 + ui:styles。

## 接入我方构建

`scripts/build-pjsup.sh` [3/5] 步默认取 `src/pjsup/app.real.js`/`app.real.pak`
(= 本 .pkb 的节3/节4,由 mkpkb.parse_bundle 剥出),`-sectcreate` 进 `__pocket_js`/
`__pocket_pk`;`PJSUP_JS/PJSUP_PAK` 环境变量可覆盖(诊断图案用 app.js/app.pak)。
**准入事实全对**:hostAbi=12=BINDING_GENERATION;rasterDensity 2、animation composited、
tickHz 60 整除 cadence、logical 在档、presentation native 在档、enabled features 全是档内
capabilities。

## 需主意(非阻塞)

1. 体积：整包 1.72MB(pak 占 1.24MB,字体图集 ~1.1MB)。sectcreate 后二进制 ~+1.7MB;
   在意包体只能减字体槽(要动 app,非 .pkb 层)。
2. io.offload 在 ipad4-dev 档位=false(档里没这条能力);clear 的 remote-text 路径有
   io.offload 守卫会走降级分支。要开需在 hosts/ipad4-dev/pocket.host.json 的 capabilities
   加 io.offload 重编。
3. UI 适配：原 app 按 320 宽设计(metrics.ts 的 SCREEN_W/H 运行时读 hostViewport,
   拿到 1024x768),画布上内容按手机比例呈现——app 层排版,不影响 .pkb 合法性与准入。

## 文件

| 文件 | 说明 |
|---|---|
| `clear-ipad4.pkb` | **成品**:官方 framework 编译的 apps/clear(iPad4 档) |
| `clear-ipodtouch4.pkb` | A/B 对照产物(原 config/iPod 档) |
| `pocket.ipad4.host.config.ts` | 我方给 clone 加的唯一 config(hosts+viewport) |
| `run-compile.sh` | 复跑脚本(bun install + compile) |
| `profile-hash.ts` | 直接算 profile hash 的复核脚本 |
| `pkb_accept.py` | 验收解析器(节表/哈希/plan/pak 明细) |
| `logs/` | 13 个全量日志(安装/编译/验收,退出码在案) |