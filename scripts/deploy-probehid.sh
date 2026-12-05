#!/bin/sh
# deploy-probehid.sh — 构建 + 推送 + 安装（Substrate）+ 重启 backboardd + 尾日志
# 用法：deploy-probehid.sh            # 全流程
#       deploy-probehid.sh norestart  # 只推文件，不重启（配合手动 killall）
set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DYLIB="$ROOT/dist/probehid.dylib"

sh "$ROOT/scripts/build-probehid.sh"

# 原则15：先校验产物存在且非空，再流传输
test -s "$DYLIB" || { echo "FATAL: $DYLIB empty/missing"; exit 1; }

echo "== push dylib =="
cat "$DYLIB" | ssh ipad 'cat > /var/mobile/.local/bin/PocketHID.dylib'
ssh ipad 'chmod 755 /var/mobile/.local/bin/PocketHID.dylib && chown mobile:mobile /var/mobile/.local/bin/PocketHID.dylib && ldid -S /var/mobile/.local/bin/PocketHID.dylib && (md5 /var/mobile/.local/bin/PocketHID.dylib 2>/dev/null || md5sum /var/mobile/.local/bin/PocketHID.dylib)'
echo "host md5: $(md5sum "$DYLIB" | cut -d" " -f1)"

echo "== push plist =="
cat "$ROOT/src/hid-filter.plist" | ssh ipad 'cat > /var/mobile/.local/bin/PocketHID.plist'
ssh ipad 'cat /var/mobile/.local/bin/PocketHID.plist | head -3'

echo "== install into Substrate =="
ssh ipad 'sudo cp /var/mobile/.local/bin/PocketHID.dylib /Library/MobileSubstrate/DynamicLibraries/PocketHID.dylib
sudo cp /var/mobile/.local/bin/PocketHID.plist /Library/MobileSubstrate/DynamicLibraries/PocketHID.plist
sudo chown root:wheel /Library/MobileSubstrate/DynamicLibraries/PocketHID.dylib /Library/MobileSubstrate/DynamicLibraries/PocketHID.plist
sudo chmod 755 /Library/MobileSubstrate/DynamicLibraries/PocketHID.dylib
sudo chmod 644 /Library/MobileSubstrate/DynamicLibraries/PocketHID.plist
sudo ldid -S /Library/MobileSubstrate/DynamicLibraries/PocketHID.dylib
ls -la /Library/MobileSubstrate/DynamicLibraries/ | grep -i pocket'

if [ "$1" != "norestart" ]; then
    echo "== clear log + restart backboardd =="
    ssh ipad 'rm -f /var/mobile/.pocket-hid.log && sudo killall -9 backboardd'
    sleep 8
    echo "== log after restart =="
    ssh ipad 'tail -20 /var/mobile/.pocket-hid.log 2>/dev/null || echo "(no log yet)"'
fi
