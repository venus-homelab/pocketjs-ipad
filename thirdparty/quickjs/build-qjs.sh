#!/bin/sh
# build-qjs.sh — QuickJS 2025-04-26 → libquickjs.a + qjs-smoke（armv7 iOS 10.3.3）
# 参考: /home/hesper/homelab/pocketjs-ipad/scripts/build-fb.sh
set -e

IOS_TOOL="$HOME/ios-tool"
SDK="$IOS_TOOL/iPhoneOS10.3.sdk"
LD64="$IOS_TOOL/x-ld64/bin/x86_64-apple-darwin13.4.0-ld"
export LD_LIBRARY_PATH="$IOS_TOOL/x-libdispatch/lib:$IOS_TOOL/x-tapi/lib"

QJS_ROOT="${QJS_ROOT:-$(dirname "$0")}"
SRC="$QJS_ROOT/quickjs-2025-04-26"
ARCH="${ARCH:-armv7}"
SRC="${QJS_SRC:-$QJS_ROOT/quickjs-2025-04-26}"
OBJ="${QJS_OBJ:-$QJS_ROOT/obj-$ARCH}"
mkdir -p "$OBJ"

# --- armv7 补丁: 关闭 CONFIG_ATOMICS -----------------------------------
# quickjs.c:72 无条件 #define CONFIG_ATOMICS，Atomics.* 会用到 64 位 C11
# 原子（BigInt64Array 等），armv7 无 64 位原子指令 → 链接期 __atomic_*_8
# undefined。走非原子路径（任务要求，不启 ATOMICS）。
if grep -q '^#define CONFIG_ATOMICS$' "$SRC/quickjs.c"; then
  sed -i 's|^#define CONFIG_ATOMICS$|/* #define CONFIG_ATOMICS */ /* disabled for armv7 (no 64-bit atomic instrs) */|' "$SRC/quickjs.c"
  echo "[patch] CONFIG_ATOMICS disabled in quickjs.c"
fi

# 用函数传参, 避免 eval 吃引号 (第一版踩坑: CONFIG_VERSION 字符串被展平)
compile() {
  clang -target ${ARCH}-apple-ios10.3 -O2 -Wall -Wno-unused-function \
    -isysroot "$SDK" -miphoneos-version-min=10.3 \
    -I"$QJS_ROOT/stub" -D_GNU_SOURCE -DCONFIG_VERSION='"2025-04-26"' "$@"
}
# 故意不定义任何 ATOMICS 开关（32 位 ARM 非原子路径）

echo "[1/3] compile core objects"
for f in quickjs dtoa libregexp libunicode cutils quickjs-libc; do
  compile -c "$SRC/$f.c" -o "$OBJ/$f.o"
done

echo "[2/3] ar -> libquickjs.a"
rm -f "$QJS_ROOT/libquickjs.a"
ar rcs "$QJS_ROOT/libquickjs.a" "$OBJ"/*.o
ls -l "$QJS_ROOT/libquickjs.a"

echo "[3/3] link smoke"
compile -I"$SRC" -c "$QJS_ROOT/main.c" -o "$OBJ/main.o"
LDFLAGS="-arch ${ARCH} -platform_version ios 10.3 10.3 -e _main -undefined dynamic_lookup \
 -F$SDK/System/Library/Frameworks -F$SDK/System/Library/PrivateFrameworks \
 -L$SDK/usr/lib -L$SDK/usr/lib/system \
 -framework CoreFoundation -lSystem"
"$LD64" $LDFLAGS -o "$QJS_ROOT/qjs-smoke" "$OBJ/main.o" "$OBJ"/quickjs.o "$OBJ"/dtoa.o "$OBJ"/libregexp.o "$OBJ"/libunicode.o "$OBJ"/cutils.o "$OBJ"/quickjs-libc.o 2>&1 | grep -v "iOS Simulator" || true
ls -l "$QJS_ROOT/qjs-smoke"
file "$QJS_ROOT/qjs-smoke"
