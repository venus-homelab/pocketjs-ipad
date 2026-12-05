#!/bin/sh
# build-fb.sh — pocketfb.c → armv7 iOS Mach-O（IMF 直显探针）
set -e

IOS_TOOL="$HOME/ios-tool"
SDK="$IOS_TOOL/iPhoneOS10.3.sdk"
LD64="$IOS_TOOL/x-ld64/bin/x86_64-apple-darwin13.4.0-ld"
SRC="$(dirname "$0")/../src/pocketfb.c"
OUT="$(dirname "$0")/../dist/PocketFB"
mkdir -p "$(dirname "$OUT")"

CFLAGS="-target armv7-apple-ios10.3 -O2 -Wall -Wno-unused-function -isysroot $SDK -miphoneos-version-min=10.3"
LDFLAGS="-arch armv7 -platform_version ios 10.3 10.3 -e _main
  -F$SDK/System/Library/PrivateFrameworks -F$SDK/System/Library/Frameworks -L$SDK/usr/lib -L$SDK/usr/lib/system
  -framework IOMobileFramebuffer -framework IOSurface -framework CoreFoundation -lSystem"

export LD_LIBRARY_PATH="$IOS_TOOL/x-libdispatch/lib:$IOS_TOOL/x-tapi/lib"

clang $CFLAGS -c "$SRC" -o /tmp/pocketfb.o
"$LD64" $LDFLAGS -o "$OUT" /tmp/pocketfb.o 2>&1 | grep -v "iOS Simulator" || true
echo "-> $OUT"
ls -l "$OUT"