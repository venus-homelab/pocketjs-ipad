#!/bin/sh
# build-pjsup.sh — Phase⑦ fork 构建: 官方 PocketJS 引擎+iPad4 host → dist/PocketJSUp
# 与 upstream-spike/bundle/build-ipad4-embedded.sh 同配方,唯一差异:
# host.c 用我方 fork src/pjsup/host.c(已打 iOS 10 rootViewController 补丁,
# 背景见补丁注释;2026-12-06 设备实测 SIGABRT 的根因)。
# 其余官方 C 源/头文件与 staticlib 仍引用只读 clone(全量 vendor 是后续清理项)。
set -e
cd "$(dirname "$0")/.."
ROOT=$(pwd)
export TMPDIR=$HOME/ios-armv7-builder/tmp          # 宿主 /tmp 是小配额 tmpfs
CLONE=$HOME/ios-armv7-builder/tmp/pjs-upstream     # 只读 clone,勿改
QJS_SRC=$HOME/homelab/tmp/qjs/quickjs-2025-04-26   # Bellard 谱系 quickjs 源码(仅取头文件)
QJS_OBJ=$ROOT/thirdparty/quickjs/obj-armv7s        # 我方 quickjs armv7s 六件(仓内,已入库)
IOS_TOOL=$HOME/ios-tool
SDK=$IOS_TOOL/iPhoneOS10.3.sdk
LD64=$IOS_TOOL/x-ld64/bin/x86_64-apple-darwin13.4.0-ld
export LD_LIBRARY_PATH=$IOS_TOOL/x-libdispatch/lib:$IOS_TOOL/x-tapi/lib
RUST_A=$CLONE/target/armv7s-apple-ios/release/libpocket_native_program.a
test -s "$RUST_A" || { echo "FATAL: 引擎 staticlib 缺失(重跑 upstream-spike/ 的编译配方)"; exit 1; }

OUT=$ROOT/dist/PocketJSUp
OBJ=$ROOT/dist/pjsup-obj; LOGS=$ROOT/dist/pjsup-logs
mkdir -p "$OBJ" "$LOGS"

# 编译/链接统一走 runlog:输出全量落盘并回显,命令失败立即退出(2026-12-06 二次中毒:
# `2>&1 | tee` 让 set -e 形同虚设 —— clang/ld 的非零退出被 tee 的 0 吃掉,陈旧 .o
# 照样进 link,自检又对着旧产物跑出全绿假象。规则:日志重定向进文件,失败 cat+exit,
# 成功也 cat(输出不滤)。
runlog() {
  log=$1; shift
  "$@" > "$LOGS/$log" 2>&1 || { echo "FATAL: $log 步骤失败,完整日志:"; cat "$LOGS/$log"; exit 1; }
  cat "$LOGS/$log"
}

CFLAGS="-target armv7s-apple-ios10.3 -O2 -Wall -Wextra -Wno-unused-function
  -isysroot $SDK -fno-objc-arc -miphoneos-version-min=10.3 -D_GNU_SOURCE"
INC="-I$CLONE/programs/native/quickjs -I$CLONE/programs/native/runtime/include
  -I$CLONE/contracts/generated -I$CLONE/engine/guest-quickjs/include
  -I$CLONE/programs/ipodtouch4 -I$ROOT/src/pjsup -I$ROOT/upstream-spike/bundle/gen-ipad4"
DEFS='-DPOCKETJS_TARGET_ID="ipad4-dev" -DPOCKETJS_HOST_ABI=12'

echo "[1/5] compile 我方 fork host.c(iPad4 档案 1024x768@2x + rootViewController 补丁)"
# 构建指纹(每次唯一,便于用户目验"这二进制是不是刚部署的"):
BUILD_TAG="pjs-$(git rev-parse --short HEAD 2>/dev/null || echo x)-$(date +%H%M%S)"
DEFS="$DEFS -DPOCKET_BUILD_ID=\"$BUILD_TAG\""
runlog 01-runtime.log clang $CFLAGS $INC -Wno-cast-function-type-mismatch -isystem $QJS_SRC \
  -include $ROOT/upstream-spike/bundle/gen-ipad4/pocket_host_profile.h \
  $DEFS -DPOCKET_KEEP_AWAKE \
  -DPOCKET_LOGICAL_WIDTH=1024 -DPOCKET_LOGICAL_HEIGHT=768 -DPOCKET_RASTER_DENSITY=2 \
  -c $ROOT/src/pjsup/runtime.c -o $OBJ/runtime.o

echo "[2/5] compile 其余官方 host 目标(crt_globals/libc/qjs_program/guest)"
runlog 02-crt-globals.log clang $CFLAGS -c $ROOT/src/pjsup/crt_globals.c -o $OBJ/crt_globals.o
runlog 03-libc.log clang $CFLAGS -c $ROOT/src/pjsup/libc.c -o $OBJ/libc.o
runlog 04-qjs-program.log clang $CFLAGS $INC -Wno-cast-function-type-mismatch -isystem $QJS_SRC \
  -include $ROOT/upstream-spike/bundle/gen-ipad4/pocket_host_profile.h \
  $DEFS -DPOCKET_RASTER_DENSITY=2 \
  -c $CLONE/programs/native/quickjs/pocket_qjs_program.c -o $OBJ/pocket_qjs_program.o
runlog 05-guest.log clang $CFLAGS $INC -Wno-cast-function-type-mismatch -isystem $QJS_SRC -DPOCKET_QJS_BELLARD \
  -c $CLONE/engine/guest-quickjs/src/guest.c -o $OBJ/pocket_guest_quickjs.o

echo "[3/5] 内嵌载荷:官方 framework guest JS(+NUL) / pak → __DATA,__pocket_js / __pocket_pak"
# 载荷:默认官方 framework 真 .pkb 剥出的两节(app.real.js/app.real.pak,
# 由 bun tools/pocket.ts compile --target ipad4-dev 产出,见 upstream-spike/framework/);
# PJSUP_JS/PJSUP_PAK 可覆盖(诊断图案用 app.js/app.pak)。
JS_SRC="${PJSUP_JS:-$ROOT/src/pjsup/app.real.js}"
PAK_SRC="${PJSUP_PAK:-$ROOT/src/pjsup/app.real.pak}"
test -s "$JS_SRC" || { echo "FATAL: JS 载荷缺失: $JS_SRC"; exit 1; }
test -s "$PAK_SRC" || { echo "FATAL: PAK 载荷缺失: $PAK_SRC"; exit 1; }
python3 -c "
import pathlib
js = pathlib.Path('$JS_SRC').read_bytes()
if js.endswith(b'\0'): js = js[:-1]      # host.c 会再剥一次尾 NUL,这里保证单 NUL
pathlib.Path('$OBJ/app.js.bin').write_bytes(js + b'\0')
"
cp "$PAK_SRC" $OBJ/app.pak
ls -l $OBJ/app.js.bin $OBJ/app.pak

echo "[4/5] link(ld64 + OpenGLES + 两个 sectcreate)"
runlog 06-link.log $LD64 -arch armv7s -platform_version ios 10.3 10.3 -e _main -undefined dynamic_lookup \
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
  "$RUST_A"

echo "[5/5] verify(file / CpuSubType / 两个 section / 关键符号 / 未定义表)"
file "$OUT" | tee $LOGS/07-verify.log
llvm-readobj --file-headers "$OUT" 2>/dev/null | grep -E "CpuSubtype|FileType" | tee -a $LOGS/07-verify.log
llvm-readobj --sections "$OUT" 2>/dev/null | grep -A3 "pocket_js\|pocket_pak" | tee -a $LOGS/07-verify.log
N=$(llvm-nm "$OUT" 2>/dev/null | grep -cE " T _JS_NewRuntime$| T _main$| T _pocket_qjs_program_create$| T _pocket_native_program_create$")
echo "key symbols: $N/4"
test "$N" -eq 4 || { echo "FATAL: 关键符号缺 ($N/4)"; exit 1; }
llvm-nm -u "$OUT" 2>/dev/null | sed 's/^ *U //' | sort > $LOGS/undef.txt
echo "undefined total: $(wc -l < $LOGS/undef.txt); pocket/JS 未解析: $(grep -cE '^_pocket|^_JS_' $LOGS/undef.txt || true)"
echo "-> $OUT"
ls -l "$OUT"