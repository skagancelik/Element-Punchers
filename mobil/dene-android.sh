#!/bin/bash
# Deneme uygulamasını açık sanal telefona kurar, ekran görüntüsü alır, hata ararken geri tuşunu da dener.
set -eu
ID=com.mentornity.elementpunchers; mkdir -p ekran; shot() { adb exec-out screencap -p > "ekran/android-$1.png"; }
adb install -r android/app/build/outputs/apk/debug/app-debug.apk; adb logcat -c
adb shell am start -W -n $ID/.MainActivity; sleep 3; shot 0-acilis
ok=''; for _ in $(seq 60); do sleep 3; if adb logcat -d | grep -q 'DENEME hazır'; then ok=1; break; fi; done
shot 1-menu; sleep 25; shot 2-mac; sleep 10; shot 3-mac
adb shell input keyevent 4; sleep 4; shot 4-geri
adb logcat -d > ekran/android.log; grep -E 'Capacitor/Console|chromium|AndroidRuntime' ekran/android.log | tail -40 || true
[ -n "$ok" ] || { echo 'Oyun açılmadı'; exit 1; }
adb shell pidof $ID >/dev/null || { echo 'Uygulama kapandı'; exit 1; }
if grep -E 'FATAL EXCEPTION|Uncaught' ekran/android.log; then exit 1; fi
