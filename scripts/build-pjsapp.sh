#!/bin/sh
# build-pjsapp.sh — PocketJS 单独 App（armv7s C + armv7s QuickJS + armv7s Rust core）
# 教训（2026-12-05）：①armv7→armv7s 切换后旧 obj 被链接器静默忽略（只是 warning），
#   二进制成"无 QuickJS 空壳"→ dyld _JS_NewRuntime not found 闪退；
#   ②链接器输出严禁 grep 过滤吞警告；③python 补丁必须 assert 匹配。
set -e
IOS_TOOL="$HOME/ios-tool"
SDK="$IOS_TOOL/iPhoneOS10.3.sdk"
LD64="$IOS_TOOL/x-ld64/bin/x86_64-apple-darwin13.4.0-ld"
export LD_LIBRARY_PATH="$IOS_TOOL/x-libdispatch/lib:$IOS_TOOL/x-tapi/lib"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/src/pocketjs-app.c"
OUT="$ROOT/dist/PocketJSApp"
QJS_OBJ="${QJS_OBJ:-$HOME/homelab/pocketjs-ipad/thirdparty/quickjs/obj-armv7s}"
RUST_A="$ROOT/rust/pocketcore/target/armv7s-apple-ios/release/libpocketcore.a"
mkdir -p "$(dirname "$OUT")"

test -d "$QJS_OBJ" || { echo "FATAL: $QJS_OBJ missing"; exit 1; }
for f in quickjs dtoa libregexp libunicode cutils quickjs-libc; do
  test -s "$QJS_OBJ/$f.o" || { echo "FATAL: $QJS_OBJ/$f.o missing"; exit 1; }
done
test -s "$RUST_A" || { echo "FATAL: $RUST_A missing"; exit 1; }

CFLAGS="-target armv7s-apple-ios10.3 -O2 -Wall -Wno-unused-function -isysroot $SDK -fno-objc-arc -miphoneos-version-min=10.3 -I$HOME/homelab/tmp/qjs/quickjs-2025-04-26 -D_GNU_SOURCE"
LDFLAGS="-arch armv7s -platform_version ios 10.3 10.3 -e _main -undefined dynamic_lookup
  -F$SDK/System/Library/Frameworks -F$SDK/System/Library/PrivateFrameworks -L$SDK/usr/lib -L$SDK/usr/lib/system
  -framework UIKit -framework Foundation -framework CoreFoundation -framework CoreGraphics
  -framework QuartzCore -lSystem"

echo "[1/2] compile (armv7s)"
clang $CFLAGS -c "$SRC" -o /tmp/pocketjs-app.o

echo "[2/2] link (app + quickjs armv7s 六件 + pocketcore) —— 输出全程可见"
"$LD64" $LDFLAGS -o "$OUT" /tmp/pocketjs-app.o \
  "$QJS_OBJ/quickjs.o" "$QJS_OBJ/dtoa.o" "$QJS_OBJ/libregexp.o" \
  "$QJS_OBJ/libunicode.o" "$QJS_OBJ/cutils.o" "$QJS_OBJ/quickjs-libc.o" \
  "$RUST_A"

# 产物自检：JS 与 Rust 符号必须已定义（T），否则拒绝出货
T1=$(llvm-nm "$OUT" 2>/dev/null | grep -c "T _JS_NewRuntime")
T2=$(llvm-nm "$OUT" 2>/dev/null | grep -c "T _pocket_version")
test "$T1" -ge 1 && test "$T2" -ge 1 || { echo "FATAL: 符号缺失 (JS_NewRuntime=$T1 pocket_version=$T2)"; exit 1; }
echo "-> $OUT (JS_NewRuntime=$T1 pocket_version=$T2)"
ls -l "$OUT"
