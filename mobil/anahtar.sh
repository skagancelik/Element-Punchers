#!/bin/bash
# Mağaza anahtarlarını deponun GitHub gizli değerlerine yazar. Mac'te bir kez çalıştırılır: bash mobil/anahtar.sh
# Hiçbir anahtar ekrana ya da depoya yazılmaz.
set -euo pipefail
REPO=skagancelik/Element-Punchers; P12=$HOME/element-punchers-yukleme.p12
gh auth status >/dev/null 2>&1 || { echo "Önce 'gh auth login' çalıştır (yoksa: brew install gh)"; exit 1; }
put() { gh secret set "$1" --repo "$REPO"; }
ask() { local v; read -r -p "$1: " v; v=${v/#\~/$HOME}; printf '%s' "$v"; }
file() { local f; f=$(ask "$1 (dosyayı buraya sürükle)"); f=${f%% }; f=${f//\\/}; f=${f//\'/}; [ -f "$f" ] || { echo "Dosya bulunamadı: $f" >&2; exit 1; }; printf '%s' "$f"; }

P8=$(file 'Apple anahtarı, AuthKey_....p8'); KEY=$(basename "$P8" .p8); KEY=${KEY#AuthKey_}
ISSUER=$(ask 'Apple Issuer ID'); TEAM=$(ask 'Apple Team ID (10 karakter)')
JSON=$(file 'Google hizmet hesabı, .json')
grep -q 'BEGIN PRIVATE KEY' "$P8" || { echo 'Bu bir .p8 anahtarı değil'; exit 1; }
grep -q '"service_account"' "$JSON" || { echo 'Bu bir hizmet hesabı dosyası değil'; exit 1; }

if [ -f "$P12" ]; then read -r -s -p "$P12 zaten var, parolası: " PASS; echo
else
  PASS=$(openssl rand -hex 20); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; umask 077
  openssl req -x509 -newkey rsa:4096 -sha256 -nodes -days 10950 -subj '/CN=Element Punchers/O=Plademy Oy' -keyout "$T/k.pem" -out "$T/c.pem" 2>/dev/null
  openssl pkcs12 -export -name yukleme -inkey "$T/k.pem" -in "$T/c.pem" -out "$P12" -passout "pass:$PASS"
  printf '%s\n' "$PASS" > "$P12.parola.txt"; echo "Yükleme anahtarı: $P12, parolası yanındaki .parola.txt dosyasında. İkisini de parola yöneticine koy."
fi
openssl pkcs12 -in "$P12" -passin "pass:$PASS" -nokeys >/dev/null 2>&1 || { echo 'Yükleme anahtarının parolası yanlış'; exit 1; }

put ASC_KEY < "$P8"; printf '%s' "$KEY" | put ASC_KEY_ID; printf '%s' "$ISSUER" | put ASC_ISSUER_ID; printf '%s' "$TEAM" | put APPLE_TEAM_ID
put PLAY_JSON < "$JSON"; base64 < "$P12" | put ANDROID_P12; printf '%s' "$PASS" | put ANDROID_P12_PASS
echo 'Tamam, yedi gizli değer yazıldı.'
