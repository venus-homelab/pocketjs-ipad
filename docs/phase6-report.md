# Phase⑥ 报告：Rust core 接入 + 竖屏旋转 + deb 打包

设备：iPad4(armv7s / iOS 10.3.3 / Phoenix)。产物：`/Applications/PocketJS.app`(手动部署 → deb 安装)。

## 一、Rust core 接入(cc77e85，用户验收通过)

- `pocketcore` armv7s 静态库(nightly-2026-11-14 `-Z build-std=core,panic_abort`)链入 app；
  三绑定 `coreVersion / coreAdd / coreGradient`，JS 侧 +/- 与版本号显示全部走 core。
- 链接器教训复述：ld64 对 armv7 对象**只 warning 不报错**("built for unknown-armv7")
  并静默丢弃 → 空壳二进制；rule: 链接输出**永不 grep 过滤**(详见 phase4 报告)。

## 二、竖屏旋转(自绘方案)与两个修复

事件链不依赖 scene 协议：`UIDevice` 通知 + __frame 里轮询 orientation(1/2/3/4) →
`applyOrientation` → 虚拟空间 UW×VH 随旋转交换 → 每个绘制原语过 `tRect` 变换、触摸过
`invPt` 逆变换 → 字形缓存按旋转角重建。**零分配出参版** tRect(数组版 GC 风暴,27fps)。

### Bug A：竖屏"CONTROLS 内容错位进 COUNTER"
根因：`L.parts = cardParts(L.c1, ...)` 把**全部**(含滑块/色块/toggle)挂在 c1。
修：拆两张几何 —— `L.parts`(c2:track/swatch/toggle)与 `L.partsBtn`(c1:minus/plus)。
修后竖屏三分层对齐，accent 全链路联动实测通过(截图+像素直方图)。

### Bug B：文字变黄/乱码
根因：v4 重写 `glyphBuf` 时语义写反 —— 背景不再预填(bg 只画"笔画位"),
而笔画 `put` 里写的又是 **bg 色**(v3 是整块填 bg、笔画画 fg)。于是非笔画像素
是 alpha=0 透明洞 PremultipliedFirst 后又成黑块，笔画又是背景色 → 黄+糊。
附带：缓存 key 漏 bg(按钮按下态 bg 变 ACCENT_DIM 会撞缓存)。
修：恢复 v3 语义(整块填 bg、笔画画 fg)+ key 加 bg。

## 三、热重载假成功(C 侧根因,今日最大收获)

现象链：冷启动 OK → 第 1、2 次 `touch` 触发重载也 OK → **第 2 次起失效**：
日志 `[js] script OK` 照打、`globalThis.__frame` 赋值也执行了(末尾 throw 探针
实锤模块体完整跑完)，但画面永远停在旧闭包。

- 不是 mtime 竞态(日志有 reloading)、不是 C 侧缓存(call_frame 每帧现取 `__frame`)。
- 定位：QuickJS 对**同一 IIFE bundle 的重复 eval**在旧 ctx 里第二次起产生"执行成功但
  新代码不接管渲染"的状态污染(旧闭包/绑定残留混入)。
- 修法(根治而非规避)：`run_js_file` 改为每次 **`js_env_rebuild()`** ——
  销毁旧 runtime/context 全量重建、重注册全部 __pocket 绑定(含新增 `__pocket.log`
  探针通道)再 eval。冷启动与热重载共用同一入口。
- 验证：标题标记实验 —— 推 "RELOAD-OK" bundle → touch → **不重启**标题即变；
  反复推两个来回均稳定。UI 迭代从此零重启。

## 四、deb 打包(Phase⑥③)

- `scripts/build-pjsdeb.sh [VER]`：staging(`dist/deb-staging/`)→ fakeroot 内钉数字属主
  (uid501=mobile、gid80=wheel)→ 手搓 ar(debian-binary + control.tar.gz + data.tar.gz)。
- 两条设计红线(各踩一次)：
  1. **`./var`、`./var/mobile` 目录条目绝不进 data.tar** —— dpkg 会按 tar 条目把属主/模式
     写回**已存在**目录(会把 /var/mobile 从 501:501 744 改成 tar 里的值)。缺父目录由
     dpkg 自动创建，不影响目标文件。实测 /var/mobile 属主装后保持不动。
  2. `control.tar.gz` 控制文件必须**顶层**(`./control ./postinst`)；曾误打 `./DEBIAN/`
     下 → dpkg 把控制文件当包裹文件装到根目录(升级时 dpkg 自动清残留,但属于脏包)。
  3. tar 的 `-T` 列表含目录条目时**默认递归展开** + 显式文件条目重复 = 硬链接条目；
     用 `--no-recursion`。
- `pkg/deb/DEBIAN/postinst`：属主/权限三件套 + **带 ent.plist 重签**(见下) +
  killall 前杀进程 + uicache(timeout 兜底)。
- 安装验证：`dpkg -i` 升级链路"Unpacking over(1.0)"、`dpkg -l` → `ii`、
  `dpkg -L` 清单干净(仅 app 载荷 + 默认 JS)、entitlements 三件套齐(ldid -e=3)、
  装后冷启动 28fps、竖屏/横屏 UI 与联动正常(dpkg 替换 JS bundle → mtime 变 →
  fresh-env 热重载自动触发，链路闭环)。

### 事故记录：裸 `ldid -S` 丢 entitlements(复犯 Phase① 老坑)
手动部署时手滑对设备上二进制跑了裸 `ldid -S`(不带 ent.plist)→ platform-application
等三件套被清空(06:27 版本) → 正是"启动即 SIGKILL 无崩溃报告"的形态。
处置：`ldid -S/Applications/PocketJS.app/ent.plist` 重签恢复。
固化：`scripts/deploy-pjsapp.sh` 全程带 ent.plist + 产物非空校验 + 目标侧非空校验 +
  entitlements 后置断言(platform-application ≥ 1)；`pkg/app/ent.plist` 从设备 recover
  后入库(git 可追踪，dist/ 被 ignore)。

### 本机 uicache 异常
此设备 `uicache` 无论 app 是否在跑**必挂**(timeout rc=124，实测 3 次)。
postinst 用 `timeout 8 uicache || true` 兜底不阻塞安装；图标本就已被 SpringBoard
识别(覆盖安装无感,全新设备需等 SB 自扫或手动 uicache)。

## 五、遗留 / 下一步候选

1. ~~**present=25ms/帧** 是当前帧预算主瓶颈(CGImage 内容上传)~~ —— 已解决,见下节。
2. Phase⑥ 收尾归档(本报告)。

## 六、half-res 默认化(2026-12-06,帧预算翻倍的收官战)

A/B 实测(同一界面、同一负载):

| 模式 | fps | frame | draw | present |
|---|---|---|---|---|
| 全分辨率(影子 2048×1536) | 27.4 | 26ms | 1.9ms | 25.0ms |
| half-res(影子 1024×768) | **59.2** | 5.6ms | 1.3ms | **5.2ms** |

- 接法:C 侧 `g_scale` 控点→像素倍率(默认 1;旗标 `.pjsapp-fullres` 强制 2)。
  jsv_layout 按 g_scale 算影子尺寸;boot 时**显式** `setContentsScale:`( UIView 层隐式
  =屏幕倍率 2.0,half 模式不显式改 1.0 会让 contents 只铺 1/4 屏;armv7 CGFloat=float,
  必须走类型化函数指针,躲开可变参 objc_msgSend 的 float→double 提升)。
- JS 侧零布局改动:虚拟空间恒为 2048×1536(布局/触摸/字距活全不动),只把绘制调用按
  `S = 2048/size()[0]` 缩放;S 变化走 `scaleSig` 信号触发 effect 重绘(反应式,不依赖重启)。
- **字形"(挤)"教训**:half-res 不能按 `sc2=round(sc/2)` 重绘字形——字宽 `5*sc2` 会超过
  步进 `6*sc/Si`(sc=3: 字宽 10 vs 步进 9),字母互叠。正解是**箱式降采样**整块字形位图
  到 `round(5sc/Si)×round(7sc/Si)`(保持 5:6 比例,箱均自带抗锯齿,A=255 预乘恒等故
  混色合法);步进改按"字宽+自然间隙 `round(sc/Si)`"推导(sc=3 → 字宽 8/步进 10,间隙
  2px;sc=4/6/8 与全分辨率公式完全一致)。修复前后几何 bbox 逐像素对比:卡片/滑块槽/
  按钮坐标零变化,只有标签字形尺寸回归正常。
- 交互链路在 half 模式复验:点 PURPLE 色块 → accent 全链路(滑块/波浪/toggle/字形)变色 ✓。