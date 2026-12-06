#!/bin/sh
# build-pjsupdeb.sh — 打包 PocketJSUp 为 iphoneos-arm deb(gzip, 老 dpkg 兼容)
# 用法: sh scripts/build-pjsupdeb.sh [VERSION]   (默认 1.0)
# 前提: dist/PocketJSUp 已由 scripts/build-pjsup.sh 构建(JS/pak 内嵌 __DATA
#       section, deb 无外挂载荷文件)。
#       pkg/up-app/ 为应用载荷(Info.plist 横屏锁/ent.plist/图标),
#       pkg/up-deb/DEBIAN/ 为控制模板(control@VERSION@ / postinst)。
# 产出: dist/pjsup_${VER}_iphoneos-arm.deb
# 语义逐条镜像 scripts/build-pjsdeb.sh(2026-12-06): fakeroot 内钉数字 ID
#   (uid501=mobile, gid80=wheel); control.tar 顶层必须是 ./control ./postinst;
#   data.tar --no-recursion 防目录条目递归展开 + 显式条目重复 = 硬链接条目。
set -e
cd "$(dirname "$0")/.."
ROOT=$(pwd)
VER="${1:-1.0}"

test -s dist/PocketJSUp || { echo "FATAL: dist/PocketJSUp 不存在 —— 先跑 scripts/build-pjsup.sh"; exit 1; }

STG="$ROOT/dist/up-deb-staging"
WORK="$ROOT/dist/_updebwork"
OUT="$ROOT/dist/pjsup_${VER}_iphoneos-arm.deb"

rm -rf "$STG" "$WORK" "$OUT"
mkdir -p "$STG/DEBIAN" "$STG/Applications/PocketJSUp.app" "$WORK"

# ---- 载荷 ----
cp pkg/up-app/ent.plist pkg/up-app/Info.plist pkg/up-app/PkgInfo pkg/up-app/AppIcon*.png "$STG/Applications/PocketJSUp.app/"
cp dist/PocketJSUp "$STG/Applications/PocketJSUp.app/PocketJSUp"
cp pkg/up-deb/DEBIAN/postinst "$STG/DEBIAN/postinst"
sed "s/@VERSION@/$VER/" pkg/up-deb/DEBIAN/control > "$STG/DEBIAN/control"

chmod 755 "$STG/Applications/PocketJSUp.app/PocketJSUp" "$STG/DEBIAN/postinst"
chmod 644 "$STG/Applications/PocketJSUp.app/Info.plist" "$STG/Applications/PocketJSUp.app/ent.plist" \
          "$STG/Applications/PocketJSUp.app/PkgInfo" "$STG/Applications/PocketJSUp.app/"AppIcon*.png \
          "$STG/DEBIAN/control"

# ---- 文件清单(全部在 ./Applications, 无 var 系目录条目) ----
printf '2.0\n' > "$WORK/debian-binary"
# 只收 ./Applications;./DEBIAN 绝不能进 data.tar(会作为包裹文件装到根目录)
( cd "$STG" && find ./Applications | sort ) > "$WORK/list.txt"

# ---- 打包 ----
fakeroot sh -c "
  cd '$STG'
  chown -R 0:0 ./DEBIAN
  chown 501:501 ./Applications/PocketJSUp.app/PocketJSUp ./Applications/PocketJSUp.app/*
  chown 0:80 ./Applications ./Applications/PocketJSUp.app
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
echo "== BUILD_TAG(应为刚构建的 pjs-*) =="
grep -ao "pjs-[a-f0-9]*-[0-9]*" "$STG/Applications/PocketJSUp.app/PocketJSUp" | head -1
ls -l "$OUT"
