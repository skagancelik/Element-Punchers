#!/bin/bash
# Derlenmiş deneme uygulamasını sanal cihazda açar, ekran görüntüsü alır: bash dene-ios.sh iPhone|iPad
set -uo pipefail
ID=com.mentornity.elementpunchers; KIND=$1; APP=build/Build/Products/Debug-iphonesimulator/App.app; LOG=$PWD/ekran/$KIND.log; mkdir -p ekran
say() { echo "$(date +%T) $*"; }
# Takılan komut bütün denemeyi durdurmasın: ilk sayı saniye olarak süre sınırı
lim() { perl -e 'alarm shift; exec @ARGV' "$@"; }
shot() { say "görüntü $1"; lim 60 xcrun simctl io "$U" screenshot "ekran/$KIND-$1.png"; }
U=$(xcrun simctl list devices available | grep "$KIND" | grep -oE '[0-9A-F-]{36}' | head -1); say "$KIND $U"
lim 300 xcrun simctl bootstatus "$U" -b | tail -2; say 'açıldı'
lim 90 xcrun simctl install "$U" "$APP" || exit 1; say 'kuruldu'
: > "$LOG"; lim 90 xcrun simctl launch --stdout="$LOG" --stderr="$LOG" "$U" $ID || exit 1; sleep 4; shot 0-acilis
ok=''; for _ in $(seq 40); do sleep 3; if grep -q 'DENEME hazır' "$LOG"; then ok=1; break; fi; done
shot 1-menu; sleep 28; shot 2-mac; sleep 25; shot 3-mac
grep -vE 'updateRange' "$LOG" | cut -c1-300 | tail -40
[ -n "$ok" ] || { echo 'Oyun açılmadı'; exit 1; }
lim 30 xcrun simctl spawn "$U" launchctl list | grep $ID >/dev/null || { echo 'Uygulama kapandı'; exit 1; }
if grep -E 'DENEME HATA|⚡️.*rror' "$LOG"; then exit 1; fi
lim 60 xcrun simctl shutdown "$U"; exit 0
