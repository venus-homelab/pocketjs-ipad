# Phase⑤ 报告：单独 App 形态打通——PocketJS 落地为前台 iOS 应用

日期：2026-12-05　设备：iPad4 (iPad3,4 / A6X / armv7s / iOS 10.3.3 / 越狱)

## 结论

用户批示放弃 backboardd 寄生形态、转向单独 App。当日完成：

| 项 | 结果 |
|---|---|
| ① Filza/NewTerm vs PocketGL 差异解剖 | ✅ 根因锁定：entitlements 三件套 + GL 路径 |
| ② icon 拉起过 scene 握手 | ✅ PocketMin 红屏存活（Phase① 的死结解开） |
| ③ PocketJS 栈移植进 app | ✅ QuickJS + SolidJS + 字形缓存 + 影子缓冲→CGImage 上屏，60fps |
| ④ 标准触摸接 JS | ✅ touchesBegan/Moved/Ended → 事件环 → `__frame`，交互全通 |
| ⑤ app 内 SolidJS 验收 | ✅ 用户确认"交互正常. 拖动正常"；仪表盘 UI v2 截屏自查通过 |

## 一、Phase① 死结的根因（两个，都已实证）

1. **entitlements 三件套缺失**：/Applications UI App 必须嵌入
   `platform-application` + `com.apple.private.skip-library-validation` +
   `com.apple.private.security.no-container`。Phase① 只做了裸 `ldid -S`（签名但
   无 entitlements）→ scene 握手被拒 → 静默 SIGKILL。
   证据：NewTerm 2 源码仓 `iOS/entitlements.plist` 与设备上能跑的二进制
   `ldid -e` 输出逐键一致；我们的 app 补签后 UIKit 全链路（含 makeKeyAndVisible）
   跑通——死点后移到 GL 层。
2. **CAEAGLLayer/GL 路径不可用**：补签后 PocketGL 仍闪退于 drawable 分配阶段
   （AGX GPU 面创建）；无 GL 的极简 app 立即红屏存活。判别实验一锤定音。
   本来就不打算用 GL——CoreGraphics 渲染是既定架构，GL 死了正好。

对照排除项：Info.plist 逐键 diff（NewTerm vs PocketGL）——差异全部为装饰性
（DTXcode 构建元数据、scene manifest、launch storyboard），无致命键。

## 二、App 架构（src/pocketjs-app.c，656KB 含 QuickJS）

```
UIApplicationMain（标准生命周期，锁横屏 1024x768 点）
 └─ didFinishLaunching
     ├─ 三缓冲 malloc（3 × 12.6MB BGRA）
     ├─ QuickJS runtime + __pocket 绑定（API 与 tweak 完全兼容；
     │   capture/blank 退化为 no-op——app 天生拥有整屏）
     ├─ JSRenderView(UIView 子类)：touchesBegan/Moved/Ended → seq/rx/ry 事件环
     │   （触摸点坐标 / 视图点尺寸 → 0..65535 归一化，JS 侧换算）
     └─ NSTimer 60Hz → tick：
         热重载检查(.pocketjs-app.js mtime) → 泵事件 → __frame(evs) →
         pump_jobs(Promise 微任务) → CGImage 包装当前缓冲 → layer.contents
         → 轮转下一缓冲
```

- 上屏：`CGImageCreate(NoneSkipFirst | ByteOrder32Little)` 包装影子内存 +
  `layer.contents`（不拷贝数据——因此必须三缓冲，见四）
- 视网膜：`layer.contentsScale = 2.0`（1024x768 点 × 2 = 2048x1536 精确 1:1）
- 性能实测：60fps 稳定；交互帧 4-7ms、空闲 0.1ms
- 脚本：/var/mobile/.pocketjs-app.js，mtime 热重载（迭代零重启）

## 三、呈现质量三轮（自截屏自查回路的产出）

新方法论：**旗标触发帧转储**——ssh `touch /var/mobile/.pjsapp-dump` → app 把
当前呈现帧写 raw（12.6MB）→ 拉回主机 PIL 转 PNG → 亲眼看。UI 迭代不再依赖
用户转述，单轮分钟级。

| 轮 | 症状 | 根因 | 修复 |
|---|---|---|---|
| 1 | "整个ui很糊" | ①`CGDataProviderCreateWithData` 不拷贝，CA 异步读到被下一帧覆写的内存=拖影；②contentsScale 缺失 | 三缓冲轮转 + setContentsScale(2) |
| 2 | 字形黑框、控件重叠 | blitBuf 连字形透明背景一起拷（全 0=黑）；开关/色板布局碰撞 | glyphBuf 带 bg 色成对缓存；色板 90px/开关重排 |
| 3 | 布局残留碰撞 | 滑条轨道过宽撞开关、数值压旋钮 | 轨道 620、数值右置、开关对齐色板行 |

## 四、退役清单（寄生栈全部下线）

Substrate hook、IOMobileFramebuffer 直写、IOHID 事件客户端、图层所有权问题、
SpringBoard 合成打架——单独 App 形态下**全部不再需要**。相关代码保留在仓库
（src/probe*.c、pocketjs-tweak.c）作历史证据与备援。

## 五、设备态

- `/Applications/PocketJS.app`：保留（本 Phase 产物，icon 可用）
- 全部 Pocket* Substrate tweak：`.off`
- 测试残留 PocketMin/PocketGL app：已移除（二进制与配方在 dist/ 与 git）

## 六、后续方向

1. UI 持续迭代（热加载，截屏自查回路已转）
2. Rust core（pocketcore）接入 app
3. 竖屏/双向旋转（目前锁横屏）
4. 字形渲染升级（抗锯齿/更大字号插值）或引入位图字体资产
5. AppSync 正规化打包成 deb（可选——当前 /Applications + uicache 已够用）

## 七、补遗（验收日捕获）：CGImageCreate 字节序常量陷阱

- 症状：设备上除白色外全部组件颜色与预期不同（白=全通道相等，换序不变）
- 根因：`kCGImageByteOrder32Little` 真值是 `(2<<12)=8192`（SDK 头文件
  CGImage.h:36），误传 4096（= 16Little）→ 对 32bpp 无效 → CG 回退大端 →
  通道错乱
- 修复：bitmapInfo = `kCGImageAlphaNoneSkipFirst(6) | 8192`；用户确认六色全部
  与名称一致
- 教训：枚举常量一律 grep SDK 头文件取真值，不凭记忆写数值（原则 6：
  能力自述不可信必须实测——连自己写的常量也一样）

## 八、Phase⑥ 进行中（2026-12-05 晚）

- **像素格式终审**：iOS 10 armv7 CA 路径上 `NoneSkipFirst|32Little` 会静默错序
  （红条显示为黄，A 字节被当 G 读）——正确格式 =
  **`kCGImageAlphaPremultipliedFirst | kCGImageByteOrder32Little` (2|8192)**。
  换上后竖屏布局立即出现（此前所有"黑屏/黄屏"系列的隐藏因素之一）。
- **旋转**：orientation 事件链已通（beginGenerating + UIDevice.orientation 轮询，
  [ori] 1/4/2/3 实测变化）；JS 自绘旋转 v4（tRect 虚拟→物理映射 + 触摸逆变换 +
  旋转字形缓存）已实现；用户确认**竖屏布局已出现**。
- **遗留 bug（明日首个）**：竖屏下 CONTROLS 卡内容（滑条）错位到 COUNTER 卡——
  portrait 卡片矩形与卡内元件推导（cardParts）的几何未对齐。
- **性能**：present=25ms/帧（CGImage 12.6MB 上传）为当前帧率上限（~27fps），
  根治候选：EAGL/GL（需 AGX entitlements 实验）或降半分辨率——清单待排。
