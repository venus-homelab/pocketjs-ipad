#!/bin/sh
# build-solid.sh — 打包 SolidJS 应用为 QuickJS 可执行单文件
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/solid-host"

node node_modules/esbuild/bin/esbuild solid-app.js --bundle --format=iife --platform=browser \
  --define:process.env.NODE_ENV='"production"' \
  --outfile="$ROOT/demo/solid-bundle.js"

echo "-> $ROOT/demo/solid-bundle.js"
ls -la "$ROOT/demo/solid-bundle.js"
