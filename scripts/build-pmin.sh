#!/bin/sh
# build-pmin.sh — 极简无 GL UIKit app（pocketapp-min.c）
# 与 build-pgl.sh 同配方，但去掉 OpenGLES/QuartzCore（判别实验：GL 路径 vs 安装出身）
set -e

IOS_TOOL="$HOME/ios-tool"
SDK="$IOS_TOOL/iPhoneOS10.3.sdk"
LD64="$IOS_TOOL/x-ld64/bin/x86_64-apple-darwin13.4.0-ld"
SRC="$(dirname "$0")/../src/pocketapp-min.c"
OUT="$(dirname "$0")/../dist/PocketMin"
mkdir -p "$(dirname "$OUT")"

CFLAGS="-target armv7-apple-ios10.3 -O2 -Wall -Wno-unused-function -isysroot $SDK -fno-objc-arc -miphoneos-version-min=10.3"
LDFLAGS="-arch armv7 -platform_version ios 10.3 10.3 -e _main -undefined dynamic_lookup
  -F$SDK/System/Library/Frameworks -F$SDK/System/Library/PrivateFrameworks -L$SDK/usr/lib -L$SDK/usr/lib/system
  -framework UIKit -framework Foundation -framework CoreFoundation -framework CoreGraphics
  -lSystem"

export LD_LIBRARY_PATH="$IOS_TOOL/x-libdispatch/lib:$IOS_TOOL/x-tapi/lib"

echo "[1/2] compile"
clang $CFLAGS -c "$SRC" -o /tmp/pocketapp-min.o
echo "[2/2] link"
"$LD64" $LDFLAGS -o "$OUT" /tmp/pocketapp-min.o
echo "-> $OUT"
ls -l "$OUT"
