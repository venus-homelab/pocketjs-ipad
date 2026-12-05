#!/bin/sh
# build-pjs-tweak.sh — Phase②c：backboardd tweak = QuickJS + IMF 直画
# 链接：pocketjs-tweak.o + QuickJS 六件 .o（GNU ar 无 darwin TOC，直传）
set -e

IOS_TOOL="$HOME/ios-tool"
SDK="$IOS_TOOL/iPhoneOS10.3.sdk"
LD64="$IOS_TOOL/x-ld64/bin/x86_64-apple-darwin13.4.0-ld"
export LD_LIBRARY_PATH="$IOS_TOOL/x-libdispatch/lib:$IOS_TOOL/x-tapi/lib"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
QJS="$HOME/homelab/tmp/qjs"
SRC="$ROOT/src/pocketjs-tweak.c"
OUT="$ROOT/dist/pocketjs.dylib"
QJS_SRC="$QJS/quickjs-2025-04-26"
mkdir -p "$(dirname "$OUT")"

CFLAGS="-target armv7-apple-ios10.3 -O2 -Wall -Wno-unused-function -isysroot $SDK -miphoneos-version-min=10.3 -I$QJS_SRC -D_GNU_SOURCE"
LDFLAGS="-arch armv7 -dylib -platform_version ios 10.3 10.3 -undefined dynamic_lookup
  -F$SDK/System/Library/PrivateFrameworks -F$SDK/System/Library/Frameworks
  -L$SDK/usr/lib -L$SDK/usr/lib/system
  -framework IOMobileFramebuffer -framework IOSurface -framework CoreFoundation -lSystem"

echo "[1/2] compile tweak"
clang $CFLAGS -c "$SRC" -o /tmp/pocketjs-tweak.o

echo "[2/2] link dylib (tweak + quickjs .o)"
"$LD64" $LDFLAGS -o "$OUT" /tmp/pocketjs-tweak.o \
  "$QJS/obj/quickjs.o" "$QJS/obj/dtoa.o" "$QJS/obj/libregexp.o" \
  "$QJS/obj/libunicode.o" "$QJS/obj/cutils.o" "$QJS/obj/quickjs-libc.o" \
  2>&1 | grep -vE "iOS Simulator|dynamic_lookup" || true

echo "-> $OUT"
ls -l "$OUT"