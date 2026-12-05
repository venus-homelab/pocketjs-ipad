#!/bin/sh
# build-rustsmoke.sh — Rust staticlib (armv7s) + C 冒烟 → iOS Mach-O
# 用法：build-rustsmoke.sh   （需先 cargo +nightly build -Z build-std）
set -e

IOS_TOOL="$HOME/ios-tool"
SDK="$IOS_TOOL/iPhoneOS10.3.sdk"
LD64="$IOS_TOOL/x-ld64/bin/x86_64-apple-darwin13.4.0-ld"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
RUST_A="$ROOT/rust/pocketcore/target/armv7s-apple-ios/release/libpocketcore.a"
OUT="$ROOT/dist/rustsmoke"
mkdir -p "$(dirname "$OUT")"

[ -f "$RUST_A" ] || { echo "[x] 先编 Rust: cd rust/pocketcore && cargo +nightly build -Z build-std=core,panic_abort --target armv7s-apple-ios --release"; exit 1; }

CFLAGS="-target armv7s-apple-ios10.3 -O2 -Wall -isysroot $SDK -miphoneos-version-min=10.3"
LDFLAGS="-arch armv7s -platform_version ios 10.3 10.3 -e _main
  -undefined dynamic_lookup
  -F$SDK/System/Library/Frameworks -L$SDK/usr/lib -L$SDK/usr/lib/system
  -framework CoreFoundation -lSystem"

export LD_LIBRARY_PATH="$IOS_TOOL/x-libdispatch/lib:$IOS_TOOL/x-tapi/lib"

echo "[1/2] compile C"
clang $CFLAGS -c "$ROOT/src/rustsmoke.c" -o /tmp/rustsmoke.o

echo "[2/2] link with $RUST_A"
"$LD64" $LDFLAGS -o "$OUT" /tmp/rustsmoke.o "$RUST_A" 2>&1 | grep -v "iOS Simulator" || true

echo "-> $OUT"
ls -l "$OUT"