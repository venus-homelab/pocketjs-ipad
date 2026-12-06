#!/bin/sh
# build.sh — Phase⑦ 链接尖刺:官方 PocketJS C host(iPod touch4 谱系)→ armv7s Mach-O
# 2026-12-06 实证可跑(host-only,未触设备)。全部产物/日志落 ~/ios-armv7-builder/tmp/pjs-link/
# 配方来源:~/homelab/pocketjs-ipad/scripts/build-pjsapp.sh(iPad4 armv7s 实证链)+
#          官方 clone tools/ipodtouch4.ts 的 host 目标集与 -D 开关。
set -e
export TMPDIR=$HOME/ios-armv7-builder/tmp          # 宿主 /tmp 是小配额 tmpfs,一律外置
ROOT=$HOME/ios-armv7-builder/tmp/pjs-link
CLONE=$HOME/ios-armv7-builder/tmp/pjs-upstream     # 只读 clone,勿改
QJS_SRC=$HOME/homelab/tmp/qjs/quickjs-2025-04-26   # Bellard 谱系 quickjs 源码(仅取头文件)
QJS_OBJ=$HOME/homelab/tmp/qjs/obj-armv7s           # 我们的 quickjs armv7s 六件(无 main.o)
IOS_TOOL=$HOME/ios-tool
SDK=$IOS_TOOL/iPhoneOS10.3.sdk
LD64=$IOS_TOOL/x-ld64/bin/x86_64-apple-darwin13.4.0-ld
export LD_LIBRARY_PATH=$IOS_TOOL/x-libdispatch/lib:$IOS_TOOL/x-tapi/lib   # 跑 ld64 要这两个
RUST_A=$CLONE/target/armv7s-apple-ios/release/libpocket_native_program.a # 前序尖刺的 armv7s staticlib
OUT=$ROOT/PocketJS-armv7s
OBJ=$ROOT/obj; LOGS=$ROOT/logs
mkdir -p "$OBJ" "$LOGS" "$ROOT/gen"

# ---------------- 公共 flag ----------------
# clang: ouriPad recipe(target/isysroot/version-min) + official ipodtouch4 的编译形态
CFLAGS="-target armv7s-apple-ios10.3 -O2 -Wall -Wextra -Wno-unused-function
  -isysroot $SDK -fno-objc-arc -miphoneos-version-min=10.3 -D_GNU_SOURCE"
INC="-I$CLONE/programs/native/quickjs -I$CLONE/programs/native/runtime/include
  -I$CLONE/contracts/generated -I$CLONE/engine/guest-quickjs/include
  -I$CLONE/programs/ipodtouch4 -I$ROOT/gen"
DEFS='-DPOCKETJS_TARGET_ID="ipodtouch4-dev" -DPOCKETJS_HOST_ABI=12'   # 12=POCKET_BINDING_GENERATION
# gen/pocket_host_profile.h:手复刻 tools/host-profile.ts 的 -include 产物(ipodtouch4-dev 档案+sha256),
# 见同目录文件头注释;正式链可用官方 `pocket host export` 生成替换,内容同构。

echo "[1/5] compile ipodtouch4/runtime.c(= host.c 入口 TU,embedded 模式 320x480@2x)"
clang $CFLAGS $INC -Wno-cast-function-type-mismatch -isystem $QJS_SRC \
  -include $ROOT/gen/pocket_host_profile.h \
  $DEFS -DPOCKET_BUILD_ID='"pjs-link-spike"' -DPOCKET_KEEP_AWAKE \
  -DPOCKET_LOGICAL_WIDTH=320 -DPOCKET_LOGICAL_HEIGHT=480 -DPOCKET_RASTER_DENSITY=2 \
  -c $CLONE/programs/ipodtouch4/runtime.c -o $OBJ/runtime.o 2>&1 | tee $LOGS/01-runtime.log

echo "[2/5] compile 其余官方 host 目标(crt_globals/libc/qjs_program/guest)"
clang $CFLAGS -c $CLONE/programs/ipodtouch4/crt_globals.c -o $OBJ/crt_globals.o 2>&1 | tee $LOGS/02-crt-globals.log
clang $CFLAGS -c $CLONE/programs/ipodtouch4/libc.c        -o $OBJ/libc.o        2>&1 | tee $LOGS/03-libc.log
clang $CFLAGS $INC -Wno-cast-function-type-mismatch -isystem $QJS_SRC \
  -include $ROOT/gen/pocket_host_profile.h \
  $DEFS -DPOCKET_RASTER_DENSITY=2 \
  -c $CLONE/programs/native/quickjs/pocket_qjs_program.c -o $OBJ/pocket_qjs_program.o 2>&1 | tee $LOGS/04-qjs-program.log
clang $CFLAGS $INC -Wno-cast-function-type-mismatch -isystem $QJS_SRC -DPOCKET_QJS_BELLARD \
  -c $CLONE/engine/guest-quickjs/src/guest.c -o $OBJ/pocket_guest_quickjs.o 2>&1 | tee $LOGS/05-guest.log

echo "[3/5] link(ld64 配方 = build-pjsapp.sh 同款 + OpenGLES)"
# 关闭的开关(默认与官方 clear app 一致):svcwire.c 不编(-DPOCKET_SVC_WIRE 无);
# offload_posix.c 不编(-DPOCKET_OFFLOAD_POSIX 无);ui.physics(-DPOCKET_PHYSICS 无)。
# 若开:追加对应 .o + -D;staticlib 需带相同 feature 重编。
$LD64 -arch armv7s -platform_version ios 10.3 10.3 -e _main -undefined dynamic_lookup \
  -F$SDK/System/Library/Frameworks -F$SDK/System/Library/PrivateFrameworks \
  -L$SDK/usr/lib -L$SDK/usr/lib/system \
  -framework UIKit -framework Foundation -framework CoreFoundation -framework CoreGraphics \
  -framework QuartzCore -framework OpenGLES -lSystem \
  -o "$OUT" \
  $OBJ/runtime.o $OBJ/crt_globals.o $OBJ/libc.o \
  $OBJ/pocket_qjs_program.o $OBJ/pocket_guest_quickjs.o \
  "$QJS_OBJ/quickjs.o" "$QJS_OBJ/dtoa.o" "$QJS_OBJ/libregexp.o" \
  "$QJS_OBJ/libunicode.o" "$QJS_OBJ/cutils.o" "$QJS_OBJ/quickjs-libc.o" \
  "$RUST_A" 2>&1 | tee $LOGS/06-link.log
# 注意:quickjs 目录里的 main.o 不链(它有自己 main);archive 放最后供符号解析。
# 若 Rust 侧符号宁缺勿滥地漏抓,可把 "$RUST_A" 换成 "-force_load $RUST_A"(官方用法)。

echo "[4/5] verify(file / CpuSubType / 关键符号 / 未定义分类)"
file "$OUT" | tee $LOGS/07-verify.log
llvm-readobj --file-headers "$OUT" 2>/dev/null | grep -E "CpuSubtype|FileType" | tee -a $LOGS/07-verify.log
llvm-nm "$OUT" 2>/dev/null | grep -cE " T _JS_NewRuntime$| T _main$| T _pocket_qjs_program_create$| T _pocket_native_program_create$" | tee -a $LOGS/07-verify.log
llvm-nm -u "$OUT" 2>/dev/null | sed 's/^ *U //' | sort > $LOGS/undef.txt
echo "undefined total: $(wc -l < $LOGS/undef.txt)(应全为 libSystem/libobjc/框架/dyld_stub_binder)" | tee -a $LOGS/07-verify.log
grep -cE "^_pocket|^_JS_" $LOGS/undef.txt | tee -a $LOGS/07-verify.log || true

echo "[5/5] 运行期缺口备忘(下一回合):__DATA,__pocket_js + __DATA,__pocket_pak 未内嵌"
echo "  embedded 模式需在 [3/5] 链接命令加:"
echo "    -sectcreate __DATA __pocket_js <js文件> -sectcreate __DATA __pocket_pak <pak文件>"
echo "  (官方 linkIPodExecutable 同款;host.c 用 getsectdata 读这两节。)"
echo "-> $OUT"
ls -l "$OUT"