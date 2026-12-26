#!/bin/bash
# Deneme uygulamasını açık sanal telefona kurar, ekran görüntüsü alır, hata ararken geri tuşunu da dener.
set -eu
ID=com.mentornity.elementpunchers; mkdir -p ekran; adb() { timeout 40 "$(type -P adb)" "$@"; }
# Ekran kartı olmayan makinede çizim yavaştır, küçük ekran denemeyi hızlandırır
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell wm size 412x915; adb shell wm density 160
shot() { adb exec-out screencap -p > "ekran/android-$1.png"; }
adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -c
"$(type -P adb)" logcat > ekran/android.log 2>/dev/null & # sanal telefon kapansa da günlük kalsın
trap 'kill %1 2>/dev/null || true' EXIT
adb shell am start -W -n $ID/.MainActivity; sleep 3; shot 0-acilis
wait_for() { for _ in $(seq "$2"); do grep -q "DENEME $1" ekran/android.log && return 0; sleep 1; done; echo "beklenen gelmedi: $1"; return 1; }
ok=1; if wait_for 'dur menu' 180; then sleep 1; shot 1-menu || true; else ok=''; fi
if [ -n "$ok" ] && wait_for 'dur mac' 180; then sleep 1; shot 2-mac || true; else ok=''; fi
if [ -n "$ok" ]; then wait_for bitti 60 || ok=''; adb shell input keyevent 4 || true; sleep 4; shot 3-geri || true; fi
grep -E 'Capacitor/Console|chromium|AndroidRuntime|DEBUG  |lowmemorykiller|am_kill' ekran/android.log | grep -v updateRange | tail -40 || true
[ -n "$ok" ] || { echo 'Deneme tamamlanmadı'; exit 1; }
adb shell pidof $ID >/dev/null || { echo 'Uygulama kapandı'; exit 1; }
# Yalnızca bizim uygulamanın hataları: sistemin kendi "Uncaught" satırları sayılmaz
if grep -E "Process: $ID|Capacitor/Console.*(Uncaught|DENEME HATA)" ekran/android.log; then exit 1; fi
