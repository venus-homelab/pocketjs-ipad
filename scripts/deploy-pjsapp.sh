#!/bin/sh
# deploy-pjsapp.sh — PocketJSApp 二进制部署(固化 2026-12-06 裸签丢 entitlements 事故的教训)
# 用法: sh scripts/deploy-pjsapp.sh   (在仓库根目录执行)
# 链条: 产物非空校验 → cat 传输 → 目标侧非空校验 → 备份 → sudo cp → sudo ldid -Sent.plist(必须带 entitlements!)
#       → ldid -e 验证 platform-application → 内容比对
set -e
cd "$(dirname "$0")/.."
test -s dist/PocketJSApp || { echo "FATAL: dist/PocketJSApp 不存在"; exit 1; }
test -s pkg/app/ent.plist || { echo "FATAL: pkg/app/ent.plist 不存在"; exit 1; }

cat dist/PocketJSApp | ssh ipad 'cat > /tmp/PocketJSApp.new'
cat pkg/app/ent.plist | ssh ipad 'cat > /var/mobile/.pjsapp-ent.plist'
ssh ipad 'test -s /tmp/PocketJSApp.new || { echo "FATAL: 传输为空"; exit 1; }
  sudo cp /Applications/PocketJS.app/PocketJSApp /tmp/PocketJSApp.bak
  sudo cp /tmp/PocketJSApp.new /Applications/PocketJS.app/PocketJSApp
  sudo chmod 755 /Applications/PocketJS.app/PocketJSApp
  sudo chown mobile:mobile /Applications/PocketJS.app/PocketJSApp
  sudo cp /var/mobile/.pjsapp-ent.plist /Applications/PocketJS.app/ent.plist
  sudo ldid -S/Applications/PocketJS.app/ent.plist /Applications/PocketJS.app/PocketJSApp
  N=$(sudo ldid -e /Applications/PocketJS.app/PocketJSApp | grep -c platform-application)
  [ "$N" -ge 1 ] || { echo "FATAL: entitlements 丢失(platform-application=0)"; exit 1; }
  cmp -s /tmp/PocketJSApp.new /Applications/PocketJS.app/PocketJSApp && echo "DEPLOY OK (entitlements=$N)"'
