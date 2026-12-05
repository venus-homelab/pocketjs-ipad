#!/bin/sh
# deploy-probeswap.sh — swap 探针部署（含 backboardd 崩溃循环自保护）
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DYLIB="$ROOT/dist/probeswap.dylib"

sh "$ROOT/scripts/build-probeswap.sh"
test -s "$DYLIB" || { echo "FATAL: $DYLIB empty/missing"; exit 1; }

cat "$DYLIB" | ssh ipad 'cat > /var/mobile/.local/bin/PocketSwap.dylib'
ssh ipad 'chmod 755 /var/mobile/.local/bin/PocketSwap.dylib && chown mobile:mobile /var/mobile/.local/bin/PocketSwap.dylib && ldid -S /var/mobile/.local/bin/PocketSwap.dylib'
cat "$ROOT/src/hid-filter.plist" | ssh ipad 'cat > /var/mobile/.local/bin/PocketSwap.plist'

ssh ipad 'sudo cp /var/mobile/.local/bin/PocketSwap.dylib /Library/MobileSubstrate/DynamicLibraries/PocketSwap.dylib
sudo cp /var/mobile/.local/bin/PocketSwap.plist /Library/MobileSubstrate/DynamicLibraries/PocketSwap.plist
sudo chown root:wheel /Library/MobileSubstrate/DynamicLibraries/PocketSwap.dylib /Library/MobileSubstrate/DynamicLibraries/PocketSwap.plist
sudo chmod 755 /Library/MobileSubstrate/DynamicLibraries/PocketSwap.dylib
sudo chmod 644 /Library/MobileSubstrate/DynamicLibraries/PocketSwap.plist
sudo ldid -S /Library/MobileSubstrate/DynamicLibraries/PocketSwap.dylib
for f in PocketLayer.dylib PocketLayer.plist; do
  [ -f /Library/MobileSubstrate/DynamicLibraries/$f ] && sudo mv /Library/MobileSubstrate/DynamicLibraries/$f /Library/MobileSubstrate/DynamicLibraries/$f.off
done
ls /Library/MobileSubstrate/DynamicLibraries/ | grep -i pocket'

echo "== restart + crash-loop guard =="
ssh ipad 'rm -f /var/mobile/.pocket-swap.log && sudo killall -9 backboardd'
sleep 10
ALIVE=$(ssh ipad 'ps aux | grep -c "[b]ackboardd"')
if [ "$ALIVE" -eq 0 ]; then
    echo "!! backboardd 未存活 —— 立即下线探针自救"
    ssh ipad 'sudo mv /Library/MobileSubstrate/DynamicLibraries/PocketSwap.dylib /Library/MobileSubstrate/DynamicLibraries/PocketSwap.dylib.off
sudo mv /Library/MobileSubstrate/DynamicLibraries/PocketSwap.plist /Library/MobileSubstrate/DynamicLibraries/PocketSwap.plist.off
sudo killall -9 backboardd'
    sleep 8
    ssh ipad 'cat /var/mobile/.pocket-swap.log 2>/dev/null | tail -5'
    exit 1
fi
sleep 16
echo "== swap log =="
ssh ipad 'tail -12 /var/mobile/.pocket-swap.log 2>/dev/null || echo "(no log)"'
