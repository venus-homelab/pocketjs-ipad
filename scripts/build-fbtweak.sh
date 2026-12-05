#!/bin/sh
# build-launch.sh — pocketfb-tweak.c → armv7 iOS dylib（SpringBoard tweak）
# 配方照抄 ~/ios-tool/build.sh 的 dylib 分支（sbalert 设备验证过）：
#   clang 21 + iPhoneOS10.3.sdk + cctools-port ld64，-undefined dynamic_lookup
set -e

IOS_TOOL="$HOME/ios-tool"
SDK="$IOS_TOOL/iPhoneOS10.3.sdk"
LD64="$IOS_TOOL/x-ld64/bin/x86_64-apple-darwin13.4.0-ld"
SRC="$(dirname "$0")/../src/pocketfb-tweak.c"
OUT="$(dirname "$0")/../dist/pocketfb.dylib"
mkdir -p "$(dirname "$OUT")"

CFLAGS="-target armv7-apple-ios10.3 -O2 -Wall -Wno-unused-function -isysroot $SDK -fno-objc-arc -miphoneos-version-min=10.3"
LDFLAGS="-arch armv7 -dylib -platform_version ios 10.3 10.3 -undefined dynamic_lookup -L$SDK/usr/lib -L$SDK/usr/lib/system -lSystem"

export LD_LIBRARY_PATH="$IOS_TOOL/x-libdispatch/lib:$IOS_TOOL/x-tapi/lib"

echo "[1/2] compile"
clang $CFLAGS -c "$SRC" -o /tmp/pocketfb-tweak.o

echo "[2/2] link dylib"
"$LD64" $LDFLAGS -o "$OUT" /tmp/pocketfb-tweak.o

echo "-> $OUT"
ls -l "$OUT"