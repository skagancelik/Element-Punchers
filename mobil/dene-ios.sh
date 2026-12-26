#!/bin/bash
# Deneme uygulamasını sanal iPhone'da ve iPad'de açar, ekran görüntüsü alır.
set -euo pipefail
ID=com.mentornity.elementpunchers; mkdir -p ekran
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' -derivedDataPath build build | tail -5
APP=build/Build/Products/Debug-iphonesimulator/App.app
for kind in iPhone iPad; do
  U=$(xcrun simctl list devices available | grep "$kind" | grep -oE '[0-9A-F-]{36}' | head -1); echo "$kind $U"
  xcrun simctl bootstatus "$U" -b >/dev/null; xcrun simctl install "$U" "$APP"
  xcrun simctl launch --console-pty "$U" $ID > "ekran/$kind.log" 2>&1 &
  sleep 3; xcrun simctl io "$U" screenshot "ekran/$kind-0-acilis.png"
  ok=''; for _ in $(seq 60); do sleep 3; if grep -q 'DENEME hazır' "ekran/$kind.log"; then ok=1; break; fi; done
  xcrun simctl io "$U" screenshot "ekran/$kind-1-menu.png"; sleep 25; xcrun simctl io "$U" screenshot "ekran/$kind-2-mac.png"; sleep 10; xcrun simctl io "$U" screenshot "ekran/$kind-3-mac.png"
  tail -30 "ekran/$kind.log"
  [ -n "$ok" ] || { echo 'Oyun açılmadı'; exit 1; }
  xcrun simctl spawn "$U" launchctl list | grep $ID >/dev/null || { echo 'Uygulama kapandı'; exit 1; }
  xcrun simctl shutdown "$U"
done
