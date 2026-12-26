#!/bin/bash
# Derlenmiş deneme uygulamasını sanal cihazda açar, ekran görüntüsü alır: bash dene-ios.sh iPhone|iPad
set -uo pipefail
ID=com.plademy.elementpunchers; KIND=$1; APP=build/Build/Products/Debug-iphonesimulator/App.app; LOG=$PWD/ekran/$KIND.log; mkdir -p ekran
say() { echo "$(date +%T) $*"; }
# Takılan komut bütün denemeyi durdurmasın: ilk sayı saniye olarak süre sınırı
lim() { perl -e 'alarm shift; exec @ARGV' "$@"; }
shot() { say "görüntü $1"; lim 60 xcrun simctl io "$U" screenshot "ekran/$KIND-$1.png"; }
# Listede ilk iPad 13 inçlik Pro, onun büyük ekranı sanal makineyi kilitliyor: iPad mini varsa o seçilir
D=$(xcrun simctl list devices available | grep "$KIND"); echo "$D"
U=$({ echo "$D" | grep mini; echo "$D"; } | grep -oE '[0-9A-F-]{36}' | head -1); say "$KIND $U"
# Sonuç işin notlarına da yazılır, sanal telefon her durumda kapatılır: açık kalınca makineyi kilitliyor
son() { local r=$?; [ $r = 0 ] && t=notice || t=error; m=$(grep -E 'DENEME|rror|erminat' "$LOG" 2>/dev/null | grep -v updateRange | sed 's/.*DENEME/DENEME/' | cut -c1-200 | tail -12 | awk '{printf "%s%%0A",$0}')
  echo "::$t title=$KIND::$m"; lim 60 xcrun simctl terminate "$U" $ID; lim 60 xcrun simctl shutdown "$U"; exit $r; }
trap son EXIT
lim 300 xcrun simctl bootstatus "$U" -b ; say 'açıldı'
# Yeni açılan sanal cihaz birkaç dakika kendi işleriyle uğraşır ve uygulama açılamaz. Yük düşene kadar, en çok 5 dakika bekle
for _ in $(seq 30); do y=$(sysctl -n vm.loadavg | awk '{print int($2)}'); [ "$y" -lt 6 ] && break; sleep 10; done; say "yük $y"
lim 360 xcrun simctl install "$U" "$APP" || exit 1; say 'kuruldu'
: > "$LOG"; lim 180 xcrun simctl launch --stdout="$LOG" --stderr="$LOG" "$U" $ID || exit 1; sleep 4; shot 0-acilis
wait_for() { for _ in $(seq "$2"); do grep -q "DENEME $1" "$LOG" && return 0; sleep 1; done; say "beklenen gelmedi: $1"; return 1; }
ok=1; if wait_for 'dur menu' 360; then sleep 6; shot 1-menu; else ok=''; fi
if [ -n "$ok" ] && wait_for 'dur mac' 240; then sleep 1; shot 2-mac; else ok=''; fi
grep -vE 'updateRange' "$LOG" | cut -c1-300 | tail -40
[ -n "$ok" ] || { echo 'Deneme tamamlanmadı'; exit 1; }
lim 180 xcrun simctl spawn "$U" launchctl list | grep $ID >/dev/null || { echo 'Uygulama kapandı'; exit 1; }
if grep -E 'DENEME HATA|⚡️.*rror' "$LOG"; then exit 1; fi
exit 0
