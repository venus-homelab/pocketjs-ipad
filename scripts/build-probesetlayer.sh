#!/bin/sh
# build-probesetlayer.sh — Phase③ 探针①：IOHID 事件侦察 tweak（纯 C，无 QuickJS）
set -e

IOS_TOOL="$HOME/ios-tool"
SDK="$IOS_TOOL/iPhoneOS10.3.sdk"
LD64="$IOS_TOOL/x-ld64/bin/x86_64-apple-darwin13.4.0-ld"
export LD_LIBRARY_PATH="$IOS_TOOL/x-libdispatch/lib:$IOS_TOOL/x-tapi/lib"

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/src/probesetlayer-tweak.c"
OUT="$ROOT/dist/probesetlayer.dylib"
mkdir -p "$(dirname "$OUT")"

CFLAGS="-target armv7-apple-ios10.3 -O2 -Wall -Wno-unused-function -isysroot $SDK -miphoneos-version-min=10.3 -D_GNU_SOURCE"
LDFLAGS="-arch armv7 -dylib -platform_version ios 10.3 10.3 -undefined dynamic_lookup
  -F$SDK/System/Library/PrivateFrameworks -F$SDK/System/Library/Frameworks
  -L$SDK/usr/lib -L$SDK/usr/lib/system -framework CoreFoundation -lSystem"

echo "[1/2] compile probe"
clang $CFLAGS -c "$SRC" -o /tmp/probesetlayer-tweak.o

echo "[2/2] link dylib"
"$LD64" $LDFLAGS -o "$OUT" /tmp/probesetlayer-tweak.o 2>&1 | grep -vE "iOS Simulator|dynamic_lookup" || true

echo "-> $OUT"
ls -l "$OUT"
