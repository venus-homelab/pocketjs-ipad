#!/usr/bin/env bash
# Phase⑦ 续:跑 pocket compile(官方 framework 编译器,纯 bun/TS,不需要 xcrun)。
# 用法: run-compile.sh <config> <target> <output.pkb>
# 所有中间产物(--outdir/--plan-dir)落在 pjs-framework/build/ 下,clone 除
# node_modules 外不被写入。日志落 pjs-framework/logs/。
set -u
CLONE="$HOME/ios-armv7-builder/tmp/pjs-upstream"
WORK="$HOME/ios-armv7-builder/tmp/pjs-framework"
export TMPDIR="$HOME/ios-armv7-builder/tmp"
export PATH="$HOME/.bun/bin:$PATH"
CONFIG="$1"; TARGET="$2"; OUTPUT="$3"
TAG="$4"
mkdir -p "$WORK/logs" "$WORK/build/$TAG" "$WORK/build/$TAG/.pocket"
echo "=== bun version: $(bun --version) ===" | tee "$WORK/logs/compile-$TAG.log"
echo "=== config: $CONFIG" | tee -a "$WORK/logs/compile-$TAG.log"
echo "=== target: $TARGET  output: $OUTPUT" | tee -a "$WORK/logs/compile-$TAG.log"
cd "$CLONE"
# projectRoot = clone 根(与官方 tests/aot-compile.test.ts 的姿势一致):
# entry 从 config 目录 rebase 成 apps/clear/main.tsx,并继承根 tsconfig 的
# ESNext lib(apps/clear 自己没有 tsconfig)。
timeout 600 bun tools/pocket.ts compile \
  --config "$CONFIG" \
  --target "$TARGET" \
  --project-root "$CLONE" \
  --outdir "$WORK/build/$TAG/out" \
  --plan-dir "$WORK/build/$TAG/.pocket" \
  --output "$OUTPUT" 2>&1 | tee -a "$WORK/logs/compile-$TAG.log"
echo "EXIT=${PIPESTATUS[0]}" | tee -a "$WORK/logs/compile-$TAG.log"