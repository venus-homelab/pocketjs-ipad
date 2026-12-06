#!/bin/sh
# build-ipad4-embedded.sh — Phase⑦ iPad4 (armv7s / iOS 10.3.3) 完整手工链:
# 官方 host.c(ipodtouch4/runtime.c TU) + 官方 facade + 官方 guest 适配器 + 官方
# armv7s staticlib,但 profile/iPad4 尺寸全部换成 ipad4-dev 档案,并把最小 guest
# JS + 最小 pak 用 -sectcreate 内嵌(官方 linkIPodExecutable 同款,embedded 模式)。
# 与 pjs-link/build.sh 的差异仅在: profile 头、TARGET_ID、LOGICAL 尺寸、两个 sectcreate。
set -e
export TMPDIR=$HOME/ios-armv7-builder/tmp          # 宿主 /tmp 是小配额 tmpfs
ROOT=$HOME/ios-armv7-builder/tmp/pjs-bundle
CLONE=$HOME/ios-armv7-builder/tmp/pjs-upstream     # 只读 clone,勿改
QJS_SRC=$HOME/homelab/tmp/qjs/quickjs-2025-04-26   # Bellard 谱系 quickjs 源码(仅取头文件)
QJS_OBJ=$HOME/homelab/tmp/qjs/obj-armv7s           # 我们的 quickjs armv7s 六件(无 main.o)
IOS_TOOL=$HOME/ios-tool
SDK=$IOS_TOOL/iPhoneOS10.3.sdk
LD64=$IOS_TOOL/x-ld64/bin/x86_64-apple-darwin13.4.0-ld
export LD_LIBRARY_PATH=$IOS_TOOL/x-libdispatch/lib:$IOS_TOOL/x-tapi/lib
RUST_A=$CLONE/target/armv7s-apple-ios/release/libpocket_native_program.a
OUT=$ROOT/PocketJS-armv7s-ipad4-embedded
OBJ=$ROOT/obj-ipad4; LOGS=$ROOT/logs-ipad4
mkdir -p "$OBJ" "$LOGS"

CFLAGS="-target armv7s-apple-ios10.3 -O2 -Wall -Wextra -Wno-unused-function
  -isysroot $SDK -fno-objc-arc -miphoneos-version-min=10.3 -D_GNU_SOURCE"
INC="-I$CLONE/programs/native/quickjs -I$CLONE/programs/native/runtime/include
  -I$CLONE/contracts/generated -I$CLONE/engine/guest-quickjs/include
  -I$CLONE/programs/ipodtouch4 -I$ROOT/gen-ipad4"
# iPad4 档案(逻辑 1024x768@2、面板 2048x1536、takeover、60Hz、native、composited)
DEFS='-DPOCKETJS_TARGET_ID="ipad4-dev" -DPOCKETJS_HOST_ABI=12'

echo "[1/5] compile ipodtouch4/runtime.c(= host.c 入口 TU,embedded 模式 1024x768@2x)"
clang $CFLAGS $INC -Wno-cast-function-type-mismatch -isystem $QJS_SRC \
  -include $ROOT/gen-ipad4/pocket_host_profile.h \
  $DEFS -DPOCKET_BUILD_ID='"pjs-ipad4-min"' -DPOCKET_KEEP_AWAKE \
  -DPOCKET_LOGICAL_WIDTH=1024 -DPOCKET_LOGICAL_HEIGHT=768 -DPOCKET_RASTER_DENSITY=2 \
  -c $CLONE/programs/ipodtouch4/runtime.c -o $OBJ/runtime.o 2>&1 | tee $LOGS/01-runtime.log

echo "[2/5] compile 其余官方 host 目标(crt_globals/libc/qjs_program/guest)"
clang $CFLAGS -c $CLONE/programs/ipodtouch4/crt_globals.c -o $OBJ/crt_globals.o 2>&1 | tee $LOGS/02-crt-globals.log
clang $CFLAGS -c $CLONE/programs/ipodtouch4/libc.c        -o $OBJ/libc.o        2>&1 | tee $LOGS/03-libc.log
clang $CFLAGS $INC -Wno-cast-function-type-mismatch -isystem $QJS_SRC \
  -include $ROOT/gen-ipad4/pocket_host_profile.h \
  $DEFS -DPOCKET_RASTER_DENSITY=2 \
  -c $CLONE/programs/native/quickjs/pocket_qjs_program.c -o $OBJ/pocket_qjs_program.o 2>&1 | tee $LOGS/04-qjs-program.log
clang $CFLAGS $INC -Wno-cast-function-type-mismatch -isystem $QJS_SRC -DPOCKET_QJS_BELLARD \
  -c $CLONE/engine/guest-quickjs/src/guest.c -o $OBJ/pocket_guest_quickjs.o 2>&1 | tee $LOGS/05-guest.log

echo "[3/5] 内嵌载荷:app.js(+NUL) / app.pak → __DATA,__pocket_js / __pocket_pak"
# 官方链同样追加一个 NUL(tools/ipodtouch4.ts: guestJavaScript + [0];host.c 剥掉它)
# 幂等:每次都从 mkpkb.py 的 app.js 重新生成 app.js.bin,不重复追加 NUL
python3 -c "
import pathlib
js = pathlib.Path('$ROOT/min-bundle/app.js').read_bytes()
if js.endswith(b'\0'): js = js[:-1]
pathlib.Path('$OBJ/app.js.bin').write_bytes(js + b'\0')
"
cp $ROOT/min-bundle/app.pak $OBJ/app.pak
ls -l $OBJ/app.js.bin $OBJ/app.pak

echo "[4/5] link(ld64 配方 = pjs-link 同款 + OpenGLES + 两个 sectcreate)"
$LD64 -arch armv7s -platform_version ios 10.3 10.3 -e _main -undefined dynamic_lookup \
  -F$SDK/System/Library/Frameworks -F$SDK/System/Library/PrivateFrameworks \
  -L$SDK/usr/lib -L$SDK/usr/lib/system \
  -framework UIKit -framework Foundation -framework CoreFoundation -framework CoreGraphics \
  -framework QuartzCore -framework OpenGLES -lSystem \
  -sectcreate __DATA __pocket_js $OBJ/app.js.bin \
  -sectcreate __DATA __pocket_pak $OBJ/app.pak \
  -o "$OUT" \
  $OBJ/runtime.o $OBJ/crt_globals.o $OBJ/libc.o \
  $OBJ/pocket_qjs_program.o $OBJ/pocket_guest_quickjs.o \
  "$QJS_OBJ/quickjs.o" "$QJS_OBJ/dtoa.o" "$QJS_OBJ/libregexp.o" \
  "$QJS_OBJ/libunicode.o" "$QJS_OBJ/cutils.o" "$QJS_OBJ/quickjs-libc.o" \
  "$RUST_A" 2>&1 | tee $LOGS/06-link.log

echo "[5/5] verify(file / CpuSubType / 两个 section / 关键符号)"
file "$OUT" | tee $LOGS/07-verify.log
llvm-readobj --file-headers "$OUT" 2>/dev/null | grep -E "CpuSubtype|FileType" | tee -a $LOGS/07-verify.log
llvm-readobj --sections "$OUT" 2>/dev/null | grep -A3 "pocket_js\|pocket_pak" | tee -a $LOGS/07-verify.log
llvm-nm "$OUT" 2>/dev/null | grep -cE " T _JS_NewRuntime$| T _main$| T _pocket_qjs_program_create$| T _pocket_native_program_create$" | tee -a $LOGS/07-verify.log
llvm-nm -u "$OUT" 2>/dev/null | sed 's/^ *U //' | sort > $LOGS/undef.txt
echo "undefined total: $(wc -l < $LOGS/undef.txt); pocket/JS 未解析: $(grep -cE '^_pocket|^_JS_' $LOGS/undef.txt || true)"
echo "-> $OUT"
ls -l "$OUT"