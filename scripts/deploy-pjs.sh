#!/bin/sh
# deploy-pjs.sh — Phase③ 正式 tweak 部署：下线探针 → 装 PocketJS → 推 demo JS → 单次重启
# 用法：deploy-pjs.sh            # 全流程（含重启）
#       deploy-pjs.sh jsonly     # 只重推 demo JS（热生效，不重启）
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DYLIB="$ROOT/dist/pocketjs.dylib"
JS_SRC="${POCKET_JS:-$ROOT/demo/touch-calib.js}"

if [ "$1" != "jsonly" ]; then
    sh "$ROOT/scripts/build-pjs-tweak.sh"
    test -s "$DYLIB" || { echo "FATAL: $DYLIB empty/missing"; exit 1; }

    echo "== push dylib =="
    cat "$DYLIB" | ssh ipad 'cat > /var/mobile/.local/bin/PocketJS.dylib'
    ssh ipad 'chmod 755 /var/mobile/.local/bin/PocketJS.dylib && chown mobile:mobile /var/mobile/.local/bin/PocketJS.dylib && ldid -S /var/mobile/.local/bin/PocketJS.dylib'

    echo "== push plist =="
    cat "$ROOT/src/hid-filter.plist" | ssh ipad 'cat > /var/mobile/.local/bin/PocketJS.plist'

    echo "== install + disable probe =="
    ssh ipad 'sudo cp /var/mobile/.local/bin/PocketJS.dylib /Library/MobileSubstrate/DynamicLibraries/PocketJS.dylib
sudo cp /var/mobile/.local/bin/PocketJS.plist /Library/MobileSubstrate/DynamicLibraries/PocketJS.plist
sudo chown root:wheel /Library/MobileSubstrate/DynamicLibraries/PocketJS.dylib /Library/MobileSubstrate/DynamicLibraries/PocketJS.plist
sudo chmod 755 /Library/MobileSubstrate/DynamicLibraries/PocketJS.dylib
sudo chmod 644 /Library/MobileSubstrate/DynamicLibraries/PocketJS.plist
sudo ldid -S /Library/MobileSubstrate/DynamicLibraries/PocketJS.dylib
if [ -f /Library/MobileSubstrate/DynamicLibraries/PocketHID.dylib ]; then
  sudo mv /Library/MobileSubstrate/DynamicLibraries/PocketHID.dylib /Library/MobileSubstrate/DynamicLibraries/PocketHID.dylib.off
  sudo mv /Library/MobileSubstrate/DynamicLibraries/PocketHID.plist /Library/MobileSubstrate/DynamicLibraries/PocketHID.plist.off
fi
ls /Library/MobileSubstrate/DynamicLibraries/ | grep -i pocket'
fi

echo "== push demo js ($JS_SRC) =="
test -s "$JS_SRC" || { echo "FATAL: $JS_SRC empty/missing"; exit 1; }
cat "$JS_SRC" | ssh ipad 'cat > /var/mobile/.pocket.js'
ssh ipad 'head -3 /var/mobile/.pocket.js; wc -c /var/mobile/.pocket.js'

if [ "$1" != "jsonly" ]; then
    echo "== restart backboardd =="
    ssh ipad 'rm -f /var/mobile/.pocketjs.log && sudo killall -9 backboardd'
    sleep 8
    echo "== log =="
    ssh ipad 'tail -12 /var/mobile/.pocketjs.log 2>/dev/null || echo "(no log)"'
fi
