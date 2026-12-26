# Mobil uygulama

Oyunun iOS ve Android uygulaması. Oyunun kendisi burada kopyalanmış olarak durmaz: `hazirla.js` üst klasördeki `index.html`, `css/`, `js/` ve `ses/` dosyalarını `www/` içine koyar, [Capacitor](https://capacitorjs.com) 9 bunu iki platformun uygulamasına gömer. Her şey uygulamanın içindedir, internet gerekmez.

- `kabuk/`: yalnızca uygulamada olan ekler. Arka plana geçince mola, Android geri tuşu, vuruşlarda titreşim.
- `ikon/ikon.png`: ikonun kaynağı. Değişince `python3 ikon.py` bütün boyları yeniden üretir.
- `android/`, `ios/`: platform projeleri. Telefonda ekran yatay, tablette serbesttir. En düşük sürümler Android 8 ve iOS 16.

## Derlemek

Node 24 gerekir. iOS için Mac ve Xcode 27, Android için Android Studio.

```
cd mobil
npm ci
npm run hazirla       # oyun dosyaları değişince de bu
npx cap open ios      # Xcode'da telefonu seçip çalıştır
npx cap open android
```

`npm run deneme` aynı uygulamayı kendi kendine maç başlatan ekle hazırlar, mağazaya gönderilmez. `Mobil uygulama` iş akışı (GitHub Actions) her değişiklikte iki uygulamayı derler, sanal telefonlarda açar ve ekran görüntülerini saklar.

## Mağazaya göndermek

Uygulama Plademy Oy hesaplarından çıkar. Kimliği `com.plademy.elementpunchers`, mağazaya ilk yüklemeden sonra değiştirilemez.

`Mağazaya gönder` iş akışı (`yayin.yml`) iki uygulamayı imzalar, iOS'u TestFlight'a, Android'i iç test kanalına taslak olarak yükler. Herkese açmaz: inceleme ve yayın düğmesine mağaza panelinde basılır. Yalnızca `mobil-v1.0.0` gibi bir etiket gönderilince ya da elle başlatılınca çalışır. Yükleme numarası kendiliğinden artar. Görünen sürüm `android/app/build.gradle` (`versionName`) ve Xcode projesinde (`MARKETING_VERSION`) yazar.

Bir kez yapılacaklar:

1. **App Store Connect:** Users and Access > Integrations > Team Keys altında Admin yetkili anahtar. `.p8` dosyası yalnızca bir kez indirilir.
2. **Google Cloud:** Google Play Android Developer API açılır, bir hizmet hesabı ve JSON anahtarı üretilir. **Play Console:** Users and permissions altında bu hesabın e-postası davet edilir, uygulamayı test kanallarına gönderme yetkisi verilir.
3. **Uygulama kayıtları:** Apple Developer > Identifiers altında `com.plademy.elementpunchers` kaydedilir, sonra App Store Connect ve Play Console içinde "Element Punchers" uygulaması elle açılır.
4. Bir Mac'te `bash mobil/anahtar.sh`: Android yükleme anahtarını üretir, hepsini deponun GitHub gizli değerlerine yazar. `gh` ister. Üretilen `~/element-punchers-yukleme.p12` ve parolası parola yöneticisine konur, depoya konmaz.
