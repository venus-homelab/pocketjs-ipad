# link/ — Phase⑦ 链接尖刺(2026-12-06):官方 C host → armv7s Mach-O

**结论:官方 C host 编进 armv7s 世界零撞墙。** 产物
`~/ios-armv7-builder/tmp/pjs-link/PocketJS-armv7s` = Mach-O armv7s executable,
2,695,068 B,`flags:<NOUNDEFS|DYLDLINK|TWOLEVEL|PIE>`,`LC_MAIN entry=_main`,
8× LOAD_DYLIB 全 /System(UIKit/Foundation/CoreCF/CoreGraphics/QuartzCore/OpenGLES/
libSystem.B/libobjc.A)。入口形态与我们设备实证可跑的 PocketJSApp 逐位同构。
`build.sh` 已全流程复跑验证(rm obj → 重跑 → 同字节同符号)。

## 结构情报(到"能跑"的关键)

- staticlib 只导出 `_pocket_native_program_*` / `_pocket_runtime_*` / `_pocket_raster_*`;
  **不含 `_pocket_qjs_program_*`**——C ABI 桥必须从
  `programs/native/quickjs/pocket_qjs_program.c` + `engine/guest-quickjs/src/guest.c`
  编(`-DPOCKET_QJS_BELLARD`,与我们的 Bellard 血统 quickjs 签名吻合)。
- host.c:main→UIApplicationMain(argv, "PocketJSRuntimeDelegate")在 :1584;
  无 crt1.o 依赖(crt_globals.c 提供 NXArgc/NXArgv/environ/__progname,与现代
  libSystem 无重复符号)。
- GLES 链运行期 dlsym(RTLD_DEFAULT) 取 10 个 GLES1 函数 + objc_getClass 查
  EAGLContext/CAEAGLLayer;链接期只需 `-framework OpenGLES + -undefined dynamic_lookup`。
- **运行期缺口**:embedded 模式需 `-sectcreate __DATA __pocket_js <js> -sectcreate
  __DATA __pocket_pak <pak>`(host.c getsectdata 读这两节),否则 boot 报
  "Mach-O section __DATA,__pocket_js is missing or empty"。
- 未定义符号 170 个:QuickJS/staticlib 0 缺;系统框架 8 dylib 已解析;
  dynamic_lookup 运行期解析 8 个 objc runtime + dyld_stub_binder;**真缺失 0 个**。

## 到活体差距(分级)

- A(链接加一行):内嵌 JS bundle(sectcreate)或 POCKET_PACKAGE_RUNTIME 旁挂 app.pkb
- B(编译补件):svcwire/offload/physics 开关件(physics 需 staticlib 同 feature 重编)
- C(外部材料):JS bundle + .pak 本身与 profile hash 配对(guest 侧侦察,下一关)
- D(设备侧):chmod/chown/ldid -S<ent> 三件套 + Info.plist/PkgInfo(官方有现成,iPad 尺寸需改)

文件:`build.sh`(可复跑)/ `00-buildsh.log`(全流程)/ `06-link.log`(ld64 全量)/
`07-undef.txt`+`07-verify.log`(未定义符号表)/ `08-loadcmds.txt`(load commands)/
`macho-verify.txt`(file+readobj)/ `gen-pocket_host_profile.h`(手复刻 profile,ipodtouch4-dev 档案)
