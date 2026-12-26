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

## Yeni sürüm

Sürüm iki yerde yazar: `android/app/build.gradle` (`versionCode`, `versionName`) ve Xcode'da App hedefi (`CURRENT_PROJECT_VERSION`, `MARKETING_VERSION`). Her yüklemede `versionCode` ve `CURRENT_PROJECT_VERSION` bir artar.

- **iOS:** Xcode'da App hedefi, Signing & Capabilities altında takım seçilir. Product > Archive, sonra Distribute App > App Store Connect.
- **Android:** yükleme anahtarı bir kez üretilir ve depo dışında saklanır (`keytool -genkeypair -v -keystore yukleme.jks -alias yukleme -keyalg RSA -keysize 4096 -validity 10000`). `android/keystore.properties` içine `storeFile`, `storePassword`, `keyAlias`, `keyPassword` yazılır. `cd android && ./gradlew bundleRelease` paketi `app/build/outputs/bundle/release/` içine koyar.

Uygulama kimliği `com.mentornity.elementpunchers`. Mağazaya ilk yüklemeden sonra değiştirilemez.
