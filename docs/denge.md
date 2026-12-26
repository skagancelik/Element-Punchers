# Denge notları

Ölçüm: `node tools/balance.js 400`, Zor düzeyde bilgisayara karşı bilgisayar (26 Aralık 2026).

- Dövüşçülerin ortalama kazanma oranı 48 ile 53 arasında.
- 28 eşleşmenin 24'ü 60'a 40 sınırının içinde. Dışarıda kalan dördünün en kötüleri Sodyum-Neon (37'ye 63) ve Oksijen-Neon (62'ye 38), öbür ikisi sınırı bir puandan az aşıyor. Önceki ayarda 12 eşleşme dışarıdaydı ve en kötüsü 17'ye 83'tü.
- Ortalama raunt 38 saniye. Rauntların yaklaşık yüzde 40'ı Element hamlesiyle bitiyor.
- 400 maçta tek eşleşmenin ölçüm payı yaklaşık 2,5 puandır. Sayıları bu payın altındaki farklara göre değiştirme.

## Sayılar nasıl bulundu

Hız, hasar ve toparlanma gibi 44 sayı birlikte rastgele oynatılıp her birinin eşleşmelere etkisi doğrusal olarak kestirildi, sonra küçük adımlarla ölçülerek ilerlendi. Aynı tohumlarla yapılan arama kendi maçlarına uyum sağlıyor: sonucu her zaman başka tohumlarla (`balance.js`) doğrula. Tek sayıyı elle oynatmak genellikle bir eşleşmeyi düzeltirken başkasını bozar.

## Kurallar

- Neon'un lazeri göğüs hizasından geçer, eğilen altında kalır.
- Helyum'un aynı anda tek küresi olur.
- Emilim'in kazandırdığı enerji gelen darbenin gücüyle orantılıdır. Bulut emilince yok olmaz, bir vuruş kaybeder.
- Ozon ışınların hasarını yarıya indirir.
- Hamle zırhı tek yakın darbeyi taşır, ikincisi hamleyi keser.

## Tek tuşa basmak

Bilgisayar rakip, tekrarlanan hareketi üçüncüden sonra tanır. Yalnızca tek hareketi tekrarlayan bir oyuncu Zor düzeyde maçların en çok yarısına yakınını, çoğu harekette onda birinden azını kazanır. En yükseği Helyum'un Basınç Küresi (yüzde 45), ardından zıplayıp tekme (dövüşçüye göre yüzde 21 ile 36 arası). Normal düzeyde en yüksekler Helyum'un küresi ve Neon'un lazeri (50).

Bu sayılar yapay zekanın oynayışını ölçer, insanların değil. Kesin ayar gerçek oyuncu maçlarıyla yapılmalı. Hedef, hiçbir eşleşmenin 60'a 40'tan kötü olmaması.
