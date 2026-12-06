#!/bin/sh
# deploy-pjsup.sh — 部署 PocketJSUp(Phase⑦ 官方引擎移植 app)到 /Applications
# 2026-12-06。与 deploy-pjsapp.sh 同链: 产物非空校验 → 传输 → sudo cp →
# chmod/chown → ldid -S<ent.plist> → entitlements 断言 → file 验证。
# 前置: 二进制已由 upstream-spike/bundle/build-ipad4-embedded.sh 生成
#       (~/ios-armv7-builder/tmp/pjs-bundle/PocketJS-armv7s-ipad4-embedded)。
set -e
cd "$(dirname "$0")/.."
SRC="${PJSUP_SRC:-$HOME/ios-armv7-builder/tmp/pjs-bundle/PocketJS-armv7s-ipad4-embedded}"
test -s "$SRC" || { echo "FATAL: 源二进制不存在: $SRC"; exit 1; }

APPDIR=/Applications/PocketJSUp.app
BINNAME=PocketJSUp

cat "$SRC" | ssh ipad "cat > /tmp/$BINNAME.new"
for f in Info.plist PkgInfo ent.plist AppIcon72.png AppIcon76.png AppIcon144.png AppIcon152.png AppIcon167.png AppIcon180.png; do
  cat "pkg/up-app/$f" | ssh ipad "cat > /tmp/pjsup-$f"
done

ssh ipad "
  test -s /tmp/$BINNAME.new || { echo 'FATAL: 传输为空'; exit 1; }
  sudo mkdir -p $APPDIR
  sudo cp /tmp/$BINNAME.new $APPDIR/$BINNAME
  for f in Info.plist PkgInfo ent.plist AppIcon72.png AppIcon76.png AppIcon144.png AppIcon152.png AppIcon167.png AppIcon180.png; do
    sudo cp /tmp/pjsup-\$f $APPDIR/\$f
  done
  sudo chmod 755 $APPDIR/$BINNAME
  sudo chown -R mobile:mobile $APPDIR
  sudo chmod 755 $APPDIR
  sudo chown root:wheel $APPDIR 2>/dev/null || sudo chown root:admin $APPDIR
  # 签名必须带 ent.plist: 裸 -S 丢三件套 = 启动即 SIGKILL(2026-12-06 复犯过)
  sudo ldid -S$APPDIR/ent.plist $APPDIR/$BINNAME
  N=\$(sudo ldid -e $APPDIR/$BINNAME | grep -c platform-application)
  [ \"\$N\" -ge 1 ] || { echo 'FATAL: entitlements 丢失'; exit 1; }
  # 设备版 file 对 armv7s Mach-O 输出 Mach-O executable acorn(已对照服役中的
  # PocketJSApp 验证);架构硬校验在宿主侧 llvm-readobj,这里只验类别不设窄模式
  file $APPDIR/$BINNAME | grep -q 'Mach-O executable' || { echo 'FATAL: 非 Mach-O'; exit 1; }
  echo DEPLOY-OK ent=\$N
  ls -la $APPDIR
"