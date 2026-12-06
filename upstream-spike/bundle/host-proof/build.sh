#!/bin/sh
# host-proof/build.sh — host (x86_64) proof: official facade + real QuickJS guest
# + CPU-display staticlib boots our minimal guest JS and renders a red rect.
# Mirrors the device link (pjs-link/build.sh) minus UIKit/GLES: the std feature
# registers the CPU display/renderer instead, so render() returns pixels.
set -e
export TMPDIR=$HOME/ios-armv7-builder/tmp
ROOT=$HOME/ios-armv7-builder/tmp/pjs-bundle
CLONE=$HOME/ios-armv7-builder/tmp/pjs-upstream
QJS_SRC=$HOME/homelab/tmp/qjs/quickjs-2025-04-26
RUST_A=$ROOT/verify/target/release/libpocket_native_program.a   # --no-default-features --features std
OUT=$ROOT/host-proof/proof
OBJ=$ROOT/host-proof/obj
mkdir -p "$OBJ"

CFLAGS="-O2 -Wall -Wextra -Wno-unused-function -D_GNU_SOURCE"
INC="-I$CLONE/programs/native/quickjs -I$CLONE/programs/native/runtime/include
  -I$CLONE/contracts/generated -I$CLONE/engine/guest-quickjs/include
  -I$ROOT/gen-ipad4"
DEFS='-DPOCKETJS_TARGET_ID="ipad4-dev" -DPOCKETJS_HOST_ABI=12'

echo "[1/4] compile pocket_qjs_program.c (facade, device-identical TU)"
clang $CFLAGS $INC -Wno-cast-function-type-mismatch -isystem $QJS_SRC \
  -include $ROOT/gen-ipad4/pocket_host_profile.h $DEFS \
  -c $CLONE/programs/native/quickjs/pocket_qjs_program.c -o $OBJ/pocket_qjs_program.o
echo "[2/4] compile guest.c (POCKET_QJS_BELLARD) and the proof main"
clang $CFLAGS $INC -Wno-cast-function-type-mismatch -isystem $QJS_SRC -DPOCKET_QJS_BELLARD \
  -c $CLONE/engine/guest-quickjs/src/guest.c -o $OBJ/guest.o
clang $CFLAGS $INC -Wno-cast-function-type-mismatch -isystem $QJS_SRC \
  -include $ROOT/gen-ipad4/pocket_host_profile.h $DEFS \
  -c $ROOT/host-proof/main.c -o $OBJ/main.o
echo "[3/4] link (host quickjs objects + CPU staticlib)"
clang $CFLAGS -o "$OUT" $OBJ/main.o $OBJ/pocket_qjs_program.o $OBJ/guest.o \
  "$ROOT"/qjs-host/quickjs.o "$ROOT"/qjs-host/dtoa.o "$ROOT"/qjs-host/libregexp.o \
  "$ROOT"/qjs-host/libunicode.o "$ROOT"/qjs-host/cutils.o \
  "$RUST_A" -lm -lpthread -ldl
echo "[4/4] run"
cd $ROOT/min-bundle && "$OUT" app.js app.pak