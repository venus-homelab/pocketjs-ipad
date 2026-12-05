#!/bin/sh
# build-pgl.sh — pocketgl.c → armv7 iOS Mach-O 可执行（Phase①）
# 配方对齐 ~/ios-tool/build.sh（设备验证过的 cctools-port ld64 路线）：
#   clang 21（Ubuntu，宿主自带）+ iPhoneOS10.3.sdk + darwin13.4 ld64
# 差异：独立 app → 框架直链（非 dynamic_lookup），-e _main。
set -e

IOS_TOOL="$HOME/ios-tool"
SDK="$IOS_TOOL/iPhoneOS10.3.sdk"
LD64="$IOS_TOOL/x-ld64/bin/x86_64-apple-darwin13.4.0-ld"
SRC="$(dirname "$0")/../src/pocketgl.c"
OUT="$(dirname "$0")/../dist/PocketGL"
mkdir -p "$(dirname "$OUT")"

CFLAGS="-target armv7-apple-ios10.3 -O2 -Wall -Wno-unused-function -isysroot $SDK -fno-objc-arc -miphoneos-version-min=10.3"
LDFLAGS="-arch armv7 -platform_version ios 10.3 10.3 -e _main
  -F$SDK/System/Library/Frameworks -F$SDK/System/Library/PrivateFrameworks -L$SDK/usr/lib -L$SDK/usr/lib/system
  -framework UIKit -framework Foundation -framework CoreFoundation
  -framework QuartzCore -framework OpenGLES -framework CoreGraphics
  -lSystem"

export LD_LIBRARY_PATH="$IOS_TOOL/x-libdispatch/lib:$IOS_TOOL/x-tapi/lib"

echo "[1/2] compile: clang $CFLAGS"
clang $CFLAGS -c "$SRC" -o /tmp/pocketgl.o

echo "[2/2] link: cctools-port ld64 (darwin13.4)"
"$LD64" $LDFLAGS -o "$OUT" /tmp/pocketgl.o

echo "-> $OUT"
ls -l "$OUT"