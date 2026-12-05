#!/bin/sh
# build-pjsapp.sh — PocketJS 单独 App（QuickJS + UIKit 渲染）
set -e
IOS_TOOL="$HOME/ios-tool"
SDK="$IOS_TOOL/iPhoneOS10.3.sdk"
LD64="$IOS_TOOL/x-ld64/bin/x86_64-apple-darwin13.4.0-ld"
export LD_LIBRARY_PATH="$IOS_TOOL/x-libdispatch/lib:$IOS_TOOL/x-tapi/lib"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/src/pocketjs-app.c"
OUT="$ROOT/dist/PocketJSApp"
QJS="$HOME/homelab/tmp/qjs"
QJS_SRC="$QJS/quickjs-2025-04-26"
mkdir -p "$(dirname "$OUT")"

CFLAGS="-target armv7-apple-ios10.3 -O2 -Wall -Wno-unused-function -isysroot $SDK -fno-objc-arc -miphoneos-version-min=10.3 -I$QJS_SRC -D_GNU_SOURCE"
LDFLAGS="-arch armv7 -platform_version ios 10.3 10.3 -e _main -undefined dynamic_lookup
  -F$SDK/System/Library/Frameworks -F$SDK/System/Library/PrivateFrameworks -L$SDK/usr/lib -L$SDK/usr/lib/system
  -framework UIKit -framework Foundation -framework CoreFoundation -framework CoreGraphics
  -framework QuartzCore -lSystem"

echo "[1/2] compile"
clang $CFLAGS -c "$SRC" -o /tmp/pocketjs-app.o
echo "[2/2] link (app + quickjs 六件)"
"$LD64" $LDFLAGS -o "$OUT" /tmp/pocketjs-app.o \
  "$QJS/obj/quickjs.o" "$QJS/obj/dtoa.o" "$QJS/obj/libregexp.o" \
  "$QJS/obj/libunicode.o" "$QJS/obj/cutils.o" "$QJS/obj/quickjs-libc.o" 2>&1 | grep -viE "simulator|dynamic_lookup" || true
echo "-> $OUT"
ls -l "$OUT"
