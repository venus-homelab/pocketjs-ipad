# pjs-bundle — Phase⑦ guest/bundle 材料侦察产物

全部结论可复现,命令与脚本都在本目录。clone 只读,未做任何 git 操作。

## 成品(按生成顺序)

| 文件 | 说明 |
|---|---|
| `gen-ipad4/pocket_host_profile.h` | iPad4(armv7s/iOS 10.3)host profile 头:`ipad4-dev`、逻辑 1024×768 + 768×1024、density 2、面板 2048×1536、takeover、60Hz、native、composited;profileHash=sha256(0x7eddb20e…bd4f) |
| `profile.py` | profile hash 复刻(sha256 of canonical JSON projection)+ 官方 `compiledProfileHeader` 发射器。对 ipodtouch4-dev 手复刻头验证:sha256=0b8fc5b4…c0ea,字节 {11,143,…} 完全命中 |
| `mkpkb.py` | 手工 .pkb 写作器(identity/plan/js+NUL/pak 四节 + FNV 双哈希)。对官方 fixture `engine/package/tests/fixtures/synthetic.pkb` 五节**逐字节重写一致** |
| `min-bundle/app.pkb` (584B) | 最小合法 bundle:hostAbi 12、iPad4 profileHash、plan 带 animation/density/viewport、JS(红矩形 200×120)、32B 空 PAK |
| `min-bundle/app.js` (220B) / `app.pak` (32B) | embedded 模式载荷(sectcreate 用;build 脚本会补一个 NUL) |
| `verify/engine/package/tests/manual_bundle.rs` | 官方 Rust 读者验货:3/3 通过(admit/错代/篡改) |
| `qjs-host/` + `host-proof/` | **主机首个像素证明**:官方 facade + 官方 guest.c + 真 QuickJS + CPU-display staticlib,跑通 boot→advance→render,采样到 24000 个红像素 |
| `PocketJS-armv7s-ipad4-embedded` | iPad4 embedded armv7s Mach-O(NOUNDEFS),`__DATA,__pocket_js`(221B)+ `__DATA,__pocket_pak`(32B)已内嵌,内容逐字节等于 min-bundle 载荷 |
| `build-ipad4-embedded.sh` | 上面这个二进制的完整构建脚本(幂等) |

## 复现命令

```sh
export TMPDIR=~/ios-armv7-builder/tmp
# 1) profile 头 + 最小 bundle
python3 ~/ios-armv7-builder/tmp/pjs-bundle/profile.py
python3 ~/ios-armv7-builder/tmp/pjs-bundle/mkpkb.py
# 2) 官方 Rust 读者验 bundle(注意 verify/ 是 clone 的副本,不碰原 clone)
cd ~/ios-armv7-builder/tmp/pjs-bundle/verify
RUSTUP_TOOLCHAIN=nightly-2026-11-14 ~/.cargo/bin/cargo test -p pocket-package --test manual_bundle
# 3) 主机首个像素证明
sh ~/ios-armv7-builder/tmp/pjs-bundle/host-proof/build.sh
# 4) iPad4 embedded 设备二进制
sh ~/ios-armv7-builder/tmp/pjs-bundle/build-ipad4-embedded.sh
```

## 关键坐标(证据索引)

- 官方 C host→armv7s 上一轮链:`~/ios-armv7-builder/tmp/pjs-link/build.sh`
- guest JS API 表:`engine/guest-quickjs/src/generated_ops.h`(ui.* 操作码)+
  `engine/spec/src/lib.rs`(NodeType/prop id/ABGR 色序)
- 官方最小 guest JS 样例:`tests/fixtures/native-program/program.c:116-124`
- bundle 格式权威:`contracts/spec/bundle.ts` + `engine/package/src/{package_format,embedded,bundle,admission}.rs`
- iPad4 host profile 文档模板:`hosts/ipodtouch4-dev/pocket.host.json` / `hosts/ios-dev/pocket.host.json`