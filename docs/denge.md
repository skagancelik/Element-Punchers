# Denge notları

Ölçüm: `node tools/balance.js 400`, Zor düzeyde bilgisayara karşı bilgisayar (26 Aralık 2026). Havadan atış ve dalış, karşılama, tepeye çıkma ve yeni tutuşlar eklendikten sonra yalnızca hasar çarpanları yeniden ayarlandı.

- Dövüşçülerin ortalama kazanma oranı 48 ile 52 arasında.
- 28 eşleşmenin 21'i 60'a 40 sınırının içinde. En kötüleri Akuamarin-Obsidyen (72'ye 28), Obsidyen-Elmas (70'e 30) ve Elmas-Kehribar (65'e 35). Bu üçü sıradaki ayar işidir.
- Ortalama raunt 40 saniye. Rauntların yaklaşık yüzde 59'u Taş hamlesiyle bitiyor.
- 400 maçta tek eşleşmenin ölçüm payı yaklaşık 2,5 puandır. Sayıları bu payın altındaki farklara göre değiştirme.

## Sayılar nasıl bulundu

Hız, hasar ve toparlanma gibi 44 sayı birlikte rastgele oynatılıp her birinin eşleşmelere etkisi doğrusal olarak kestirildi, sonra küçük adımlarla ölçülerek ilerlendi. Aynı tohumlarla yapılan arama kendi maçlarına uyum sağlıyor: sonucu her zaman başka tohumlarla (`balance.js`) doğrula. Tek sayıyı elle oynatmak genellikle bir eşleşmeyi düzeltirken başkasını bozar.

## Kurallar

- Obsidyen'in cam bıçağı göğüs hizasından geçer, eğilen altında kalır.
- Kehribar'ın reçine topu ve Akuamarin'in hortumu aynı anda tektir (`bir`).
- Havadaki rakip sekiz vuruştan sonra düşene kadar vurulamaz.
- Obsidyen karşıladığı her vuruşta 30 enerji saklar, süperinin gücü bundan gelir.
- Karşılama süpere ve tutuşa karşı işe yaramaz. Bilgisayar sık karşılayan oyuncuyu tutar.
- Deniz Küresi'nin koruması ışınların hasarını yarıya indirir.
- Hamle zırhı tek yakın darbeyi taşır, ikincisi hamleyi keser.

## Tek tuşa basmak

Bilgisayar rakip, tekrarlanan hareketi üçüncüden sonra tanır. Aşağıdaki oranlar yeni hareketlerden önce ölçüldü. Yalnızca tek hareketi tekrarlayan bir oyuncu Zor düzeyde en çok zıplayıp tekmeyle (dövüşçüye göre yüzde 14 ile 38 arası) ve Pirit'in bombasıyla (yaklaşık yüzde 35) kazanabiliyor, öteki özel hareketler yüzde 25'in altında. Normal düzeyde en yüksekler Akuamarin'in hortumu ve Obsidyen'in cam bıçağı (48). Rakibi ilerlemeyi bırakıp yalnızca gard aldıran bir atış maçı süreyle kazandırır, yeni atış eklenince `ai.js` içinde araya nasıl girileceği de yazılmalı.

Bu sayılar yapay zekanın oynayışını ölçer, insanların değil. Kesin ayar gerçek oyuncu maçlarıyla yapılmalı. Hedef, hiçbir eşleşmenin 60'a 40'tan kötü olmaması.
