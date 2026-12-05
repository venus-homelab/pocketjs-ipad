#!/bin/sh
# deploy-probesetlayer.sh — 装 layer 探针 + 下线 PocketJS（避免两 tweak 干扰）+ 重启
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DYLIB="$ROOT/dist/probesetlayer.dylib"

sh "$ROOT/scripts/build-probesetlayer.sh"
test -s "$DYLIB" || { echo "FATAL: $DYLIB empty/missing"; exit 1; }

cat "$DYLIB" | ssh ipad 'cat > /var/mobile/.local/bin/PocketSL.dylib'
ssh ipad 'chmod 755 /var/mobile/.local/bin/PocketSL.dylib && chown mobile:mobile /var/mobile/.local/bin/PocketSL.dylib && ldid -S /var/mobile/.local/bin/PocketSL.dylib'
cat "$ROOT/src/hid-filter.plist" | ssh ipad 'cat > /var/mobile/.local/bin/PocketSL.plist'

ssh ipad 'sudo cp /var/mobile/.local/bin/PocketSL.dylib /Library/MobileSubstrate/DynamicLibraries/PocketSL.dylib
sudo cp /var/mobile/.local/bin/PocketSL.plist /Library/MobileSubstrate/DynamicLibraries/PocketSL.plist
sudo chown root:wheel /Library/MobileSubstrate/DynamicLibraries/PocketSL.dylib /Library/MobileSubstrate/DynamicLibraries/PocketSL.plist
sudo chmod 755 /Library/MobileSubstrate/DynamicLibraries/PocketSL.dylib
sudo chmod 644 /Library/MobileSubstrate/DynamicLibraries/PocketSL.plist
sudo ldid -S /Library/MobileSubstrate/DynamicLibraries/PocketSL.dylib
[ -f /Library/MobileSubstrate/DynamicLibraries/PocketJS.dylib ] && sudo mv /Library/MobileSubstrate/DynamicLibraries/PocketJS.dylib /Library/MobileSubstrate/DynamicLibraries/PocketJS.dylib.off && sudo mv /Library/MobileSubstrate/DynamicLibraries/PocketJS.plist /Library/MobileSubstrate/DynamicLibraries/PocketJS.plist.off
ls /Library/MobileSubstrate/DynamicLibraries/ | grep -i pocket'

ssh ipad 'rm -f /var/mobile/.pocket-sl.log && sudo killall -9 backboardd'
sleep 8
echo "== log =="
ssh ipad 'cat /var/mobile/.pocket-sl.log 2>/dev/null | head -15 || echo "(no log)"'
