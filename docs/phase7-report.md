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

## 真 .pkb 上屏(红矩形 → 官方 demo 级)

- bun 官方链在 Linux 宿主跑通(bun 1.4.5;`bun install --frozen-lockfile
  --network-concurrency 1`——代理网络下默认并发必挂)。`bun tools/pocket.ts compile
  --config apps/clear/pocket.ipad4.host.config.ts --target ipad4-dev` 产出
  clear-ipad4.pkb(~1.7MB)。证据链存 `upstream-spike/framework/`(logs 01-09 +
  run-compile.sh + README;三道门:hosts 清单、viewport 档案、project-root 的 ESNext lib)。
- .pkb 的 js/pak 两节剥出,经 ld64 `-sectcreate` 内嵌进 Mach-O `__DATA` 的
  `__pocket_js`/`__pocket_pk`,host 启动时 `getsectiondata` 读出直接
  `pocket_qjs_program_boot`——单文件 app,无外挂载荷。构建默认即真载荷
  (`PJSUP_JS`/`PJSUP_PAK` 可换四角诊断 guest)。
- 对官方仓库的载体新增(只读 clone 内):`hosts/ipad4-dev/pocket.host.json` 档案
  (逻辑 1024×768@2x、cadence 60)+ hosts 注册 + `apps/clear/pocket.ipad4.host.config.ts`。

## 呈现层:横屏修复 + 竖屏收口

**竖屏(已收口,2026-12-06)**:前期 7 组几何补偿组合全灭的教训成立——正解不是
补偿,是"启动方向感知 + 转屏重启引擎":

- 窗口/视图恒取 `UIScreen.bounds`;逻辑视口按其形状推导(guest 计划与 host 档案
  均声明 [1024,768]/[768,1024] 双视口,boot 哪个都合法);
- rootVC 子类 shouldAutorotate=YES + 全向 mask,旋转走 legacy will/didRotate
  → `reconcile_viewport()`;
- **对账信号 = `g_view.bounds`**(系统旋转重排根视图,它是界面方向真值);
  `UIScreen.bounds` 实测不可信——设备不动时持续报上一界面形状,竖持直启按它建窗
  必黑(两轮状态铁证:state=failed / "Required Retina OpenGL ES drawable is
  unavailable" / guest_frames=0 / boot_logical 恒 1024x768);
- 对账动作 = 窗口/视图 setFrame 到视图真值 + 引擎按新视口整体重启(guest 的
  SCREEN_W/H 在 import 期读死,热 resize 救不了布局;黑场 <1s,guest 状态回种子);
- **boot 前也要对账**(STARTING 态每 tick):系统在首帧前就可能重排根视图,不
  对齐则 drawable 按旧几何分配,Retina 尺寸校验当场死;
- 实测:竖持直启 / 横持直启 / 运行中转屏三条路全通;boot_logical 与 drawable 随
  方向 768x1024↔1024x768、1536x2048↔2048x1536 正确换形;触摸随 g_content_frame
  同步无偏移;60fps 不掉。
- 已知边界:同形互换(横左↔横右/竖上↔竖下)不重启(w/h 未变,180° 反转内容
  倒置留待后续);转屏重启丢 guest 运行态(列表回种子数据)。

**CG 备用呈现(封存)**:纯 UIView `layer.contents` 路线打通到能上屏,但 readback
黑屏未解(逐一实证过:藏 EAGL 丢上下文、去 glFinish 停 tick、逐帧 setHidden 停
display link、UIWindow layer contents 黑、默认 gravity aspect-fit 裁切)。GL 主路径
已稳,备用线不再投入。

**横屏修复(2026-12-06,一轮修复)**:

- 症状:横持启动内容歪 + 自绘键盘缺一块。
- 取证链:抓帧自检(`touch $D/pocketjs.capture` → `frame.rgba`)取 GL 光栅 →
  像素统计 row_std/col_std=9.5(**横排正常,引擎画对了**)+ 目视复核(11 行列表、
  右侧数字栏、无旋转、无拉伸)→ "歪"必在呈现层。
- 根因:上游 host 沿用 iPod4/iOS 6 语义——竖形窗口(768×1024)+ 视图手动
  quarter-turn。iOS 6 的 `UIScreen.bounds` 恒报竖屏、由系统转窗口,该方案成立;
  **iOS 8+ 起 bounds 跟随界面方向**,横屏锁 Info.plist 启动即 1024×768,竖形窗口 +
  手动转置与界面方向叠加 = 双重旋转。此前"横持稳启正常"的历史结论,最可能是当时
  界面尚在竖屏、竖形窗口恰好满屏、手动转置被物理横持抵消(历史结论不可靠的又一实例)。
- 修:landscape 时窗口 frame 直取 `mainScreen.bounds`,视图不转
  (frame = 窗口 bounds = 逻辑 1024×768);触摸、boot 视口、drawable 链路零改动。
- 键盘"缺一块"同源:键盘是画面内容(`bottom-0` 锚定,KB_H=190pt),被坏呈现转出
  可视区,随呈现修复一并完整。
- 已知留白:列表 11 行 × 62pt(设计常量,参考机 320×480)不足 768pt 视口,底部
  ~172px 露清屏黑——行外无背景的 app 设计行为,非 bug;修法(app JS 根补全屏背景)
  留待 app 侧。

## 构建链二次中毒与根治(第二轮"改了没生效")

bc0ba36 修掉了"clang 续行中间插 `#` 注释截断命令";本轮实证毒的另一半:
**`2>&1 | tee log` 把 tee 的 0 退出码喂给 `set -e`**——clang 报错(runtime.o 未
生成)、ld `file not found` 全被吞,脚本一路跑到自检,对十几分钟前的旧产物跑出
"4/4 全绿"。部署后靠 BUILD_TAG 核验(设备侧标签 ≠ 本次运行)当场识破,未误判
"修复无效"。根治:build-pjsup.sh 全部编译/链接步改 `runlog`(日志落盘,失败
cat+exit,成功也 cat,输出不滤);构建调用侧不再用管道吃退出码。

## deb 打包与安装验证

- `pkg/up-deb/`(DEBIAN control/postinst)+ `scripts/build-pjsupdeb.sh`,语义逐条
  镜像 Phase⑥ `build-pjsdeb.sh`(fakeroot 钉属主 uid501/gid80、control.tar 顶层
  `./control ./postinst`、data.tar `--no-recursion`)。
- postinst:重钉属主 → `ldid -S<ent.plist>` 重签(裸 `-S` 丢三件套)→ killall →
  `timeout 8 uicache`(此设备 uicache 必挂,兜底)。
- `dpkg -i` 实测:install ok installed;装后标签/属主/entitlements/方向锁四项核验
  全过。deb = 新 inode + rename,天然免"cp 覆盖已签名字需重签"的坑。

## 当前状态

- 设备:`/Applications/PocketJSUp.app`(com.pocketjs.pjsup 1.1,deb 安装),横竖屏
  双向正常运行:官方引擎(gles1 + displaylink 60Hz,frame_us≈0.7ms)+ 官方
  apps/clear guest,触摸/列表/自绘键盘全通。PocketJSApp(自研栈,main 线)同在,
  互不影响。
- 自检设施:`$D/pocketjs.status`(build_id/boot_logical/几何/触摸计数)+ 抓帧
  capture→frame.rgba;二进制 BUILD_TAG = 部署身份铁证。
- 待办:列表底部留白(app 侧);同形互换的 180° 反转(竖屏已知边界)。

## 引擎源码 vendor 进仓(收尾项,2026-12-06)

`vendor/pocketjs-engine/`(4.0MB,74 文件):官方引擎快照(upstream commit
`200083fd`,2026-12-05)+ fork 补丁态 + workspace 根三件(Cargo.toml/lock/
rust-toolchain)+ 预编 armv7s staticlib(2.85MB)。`build-pjsup.sh` 全部 include/
编译/链接路径已切到 vendor —— **构建脱离仓库外只读 clone,本仓自包含**。
离线重编 Rust 的配方写进 vendor README(target json 与三道门仍在 upstream-spike/)。
deb 1.2 随该二进制重打并 `dpkg -i` 升级验证(1.1→1.2)。

- CG 备用呈现定稿:旗标 `/var/mobile/.pjsup-cg` 开关,修通后颜色/方向/触摸全对,
  稳态 ~6fps / present≈471ms = tile-based GPU 同步回读全分辨率帧的物理瓶颈,
  定位为 GLES 挂掉时的对照/兜底路径;主路径 GLES 直显 60fps。