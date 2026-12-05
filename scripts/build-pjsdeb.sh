#!/bin/sh
# build-pjsdeb.sh — 打包 PocketJSApp 为 iphoneos-arm deb(gzip, 老 dpkg 兼容)
# 用法: sh scripts/build-pjsdeb.sh [VERSION]   (默认 1.0)
# 前提: dist/PocketJSApp 已由 scripts/build-pjsapp.sh 构建(armv7s 全对齐)
#       pkg/app/ 为载荷(ent.plist/Info.plist/图标), demo/solid-bundle.js 为默认 JS。
# 产出: dist/pocketjs_VERSION_iphoneos-arm.deb
# 属主在 fakeroot 内钉数字 ID(设备语义: uid501=mobile, gid80=wheel)。
# 注意: ./var 与 ./var/mobile 的目录条目故意不进 data.tar —— dpkg 会按 tar 条目把
#   属主/模式写回已存在目录(设备 /var/mobile=501:501、/var=root/wheel),缺的父目录
#   由 dpkg 自动创建,避免误改系统目录。2026-12-06 设计。

set -e
cd "$(dirname "$0")/.."
ROOT=$(pwd)
VER="${1:-1.0}"

test -s dist/PocketJSApp || { echo "FATAL: dist/PocketJSApp 不存在 —— 先跑 scripts/build-pjsapp.sh"; exit 1; }

STG="$ROOT/dist/deb-staging"
WORK="$ROOT/dist/_debwork"
OUT="$ROOT/dist/pocketjs_${VER}_iphoneos-arm.deb"

rm -rf "$STG" "$WORK" "$OUT"
mkdir -p "$STG/DEBIAN" "$STG/Applications/PocketJS.app" "$STG/var/mobile" "$WORK"

# ---- 载荷 ----
cp pkg/app/ent.plist pkg/app/Info.plist pkg/app/AppIcon*.png "$STG/Applications/PocketJS.app/"
cp dist/PocketJSApp "$STG/Applications/PocketJS.app/PocketJSApp"
cp demo/solid-bundle.js "$STG/var/mobile/.pocketjs-app.js"
cp pkg/deb/DEBIAN/postinst "$STG/DEBIAN/postinst"
sed "s/@VERSION@/$VER/" pkg/deb/DEBIAN/control > "$STG/DEBIAN/control"

chmod 755 "$STG/Applications/PocketJS.app/PocketJSApp" "$STG/DEBIAN/postinst"
chmod 644 "$STG/Applications/PocketJS.app/Info.plist" "$STG/Applications/PocketJS.app/ent.plist" \
          "$STG/Applications/PocketJS.app/"AppIcon*.png \
          "$STG/var/mobile/.pocketjs-app.js" "$STG/DEBIAN/control"

# ---- 文件清单(显式罗列,排除 var 系目录条目) ----
printf '2.0\n' > "$WORK/debian-binary"
# 只收 ./Applications 与默认 JS;./DEBIAN 绝不能进 data.tar(会作为包裹文件装到根目录)
( cd "$STG" && find ./Applications | sort ) > "$WORK/list.txt"
echo './var/mobile/.pocketjs-app.js' >> "$WORK/list.txt"

# ---- 打包 ----
fakeroot sh -c "
  cd '$STG'
  chown -R 0:0 ./DEBIAN
  chown 501:501 ./Applications/PocketJS.app/PocketJSApp ./Applications/PocketJS.app/* ./var/mobile/.pocketjs-app.js
  chown 0:80 ./Applications ./Applications/PocketJS.app
  # control.tar.gz: 控制文件必须在 tar 顶层(./control ./postinst),不是 ./DEBIAN/ 下
  ( cd ./DEBIAN && tar czf '$WORK/control.tar.gz' --owner=0 --group=0 ./control ./postinst )
  # data.tar.gz: --no-recursion,否则目录条目递归展开 + 显式文件条目重复 = 硬链接条目
  tar czf '$WORK/data.tar.gz' --no-recursion -T '$WORK/list.txt'
"
cd "$ROOT"
ar rc "$OUT" "$WORK/debian-binary" "$WORK/control.tar.gz" "$WORK/data.tar.gz"
rm -rf "$WORK"

# ---- 自检(不滤任何输出) ----
echo "== 内容清单 =="
dpkg-deb -c "$OUT"
echo "== 元数据 =="
dpkg-deb -f "$OUT" Package Name Version Architecture
ls -l "$OUT"