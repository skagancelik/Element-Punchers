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
ok=''; for _ in $(seq 60); do sleep 3; if grep -q 'DENEME hazır' ekran/android.log; then ok=1; break; fi; done
shot 1-menu || true; sleep 28; shot 2-mac || true; sleep 30; shot 3-mac || true
adb shell input keyevent 4 || true; sleep 4; shot 4-geri || true
grep -E 'Capacitor/Console|chromium|AndroidRuntime|DEBUG  |lowmemorykiller|am_kill' ekran/android.log | grep -v updateRange | tail -40 || true
[ -n "$ok" ] || { echo 'Oyun açılmadı'; exit 1; }
adb shell pidof $ID >/dev/null || { echo 'Uygulama kapandı'; exit 1; }
if grep -E 'FATAL EXCEPTION|Uncaught|DENEME HATA' ekran/android.log; then exit 1; fi
