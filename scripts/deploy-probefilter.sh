#!/bin/sh
# deploy-probefilter.sh — swap 探针部署（含 backboardd 崩溃循环自保护）
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DYLIB="$ROOT/dist/probefilter.dylib"

sh "$ROOT/scripts/build-probefilter.sh"
test -s "$DYLIB" || { echo "FATAL: $DYLIB empty/missing"; exit 1; }

cat "$DYLIB" | ssh ipad 'cat > /var/mobile/.local/bin/PocketFlt.dylib'
ssh ipad 'chmod 755 /var/mobile/.local/bin/PocketFlt.dylib && chown mobile:mobile /var/mobile/.local/bin/PocketFlt.dylib && ldid -S /var/mobile/.local/bin/PocketFlt.dylib'
cat "$ROOT/src/hid-filter.plist" | ssh ipad 'cat > /var/mobile/.local/bin/PocketFlt.plist'

ssh ipad 'sudo cp /var/mobile/.local/bin/PocketFlt.dylib /Library/MobileSubstrate/DynamicLibraries/PocketFlt.dylib
sudo cp /var/mobile/.local/bin/PocketFlt.plist /Library/MobileSubstrate/DynamicLibraries/PocketFlt.plist
sudo chown root:wheel /Library/MobileSubstrate/DynamicLibraries/PocketFlt.dylib /Library/MobileSubstrate/DynamicLibraries/PocketFlt.plist
sudo chmod 755 /Library/MobileSubstrate/DynamicLibraries/PocketFlt.dylib
sudo chmod 644 /Library/MobileSubstrate/DynamicLibraries/PocketFlt.plist
sudo ldid -S /Library/MobileSubstrate/DynamicLibraries/PocketFlt.dylib
for f in PocketLayer.dylib PocketLayer.plist; do
  [ -f /Library/MobileSubstrate/DynamicLibraries/$f ] && sudo mv /Library/MobileSubstrate/DynamicLibraries/$f /Library/MobileSubstrate/DynamicLibraries/$f.off
done
ls /Library/MobileSubstrate/DynamicLibraries/ | grep -i pocket'

echo "== restart + crash-loop guard =="
ssh ipad 'rm -f /var/mobile/.pocket-flt.log && sudo killall -9 backboardd'
sleep 10
ALIVE=$(ssh ipad 'ps aux | grep -c "[b]ackboardd"')
if [ "$ALIVE" -eq 0 ]; then
    echo "!! backboardd 未存活 —— 立即下线探针自救"
    ssh ipad 'sudo mv /Library/MobileSubstrate/DynamicLibraries/PocketFlt.dylib /Library/MobileSubstrate/DynamicLibraries/PocketFlt.dylib.off
sudo mv /Library/MobileSubstrate/DynamicLibraries/PocketFlt.plist /Library/MobileSubstrate/DynamicLibraries/PocketFlt.plist.off
sudo killall -9 backboardd'
    sleep 8
    ssh ipad 'cat /var/mobile/.pocket-flt.log 2>/dev/null | tail -5'
    exit 1
fi
sleep 16
echo "== swap log =="
ssh ipad 'tail -12 /var/mobile/.pocket-flt.log 2>/dev/null || echo "(no log)"'
