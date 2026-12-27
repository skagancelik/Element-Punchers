# Denge notları

Ölçüm: Zor düzeyde bilgisayara karşı bilgisayar, eşleşme başına 1600, toplam 44.800 maç (27 Aralık 2026). Ayarı bulurken kullanılmayan tohumlarla ölçüldü.

- 28 eşleşmenin hepsi 60'a 40 sınırının içinde. Sınıra en yakınlar Manyetit-Kehribar (yaklaşık 41'e 59), Elmas-Obsidyen (42'ye 58) ve Akuamarin-Pirit (42'ye 58).
- Dövüşçülerin ortalama kazanma oranı 47 ile 53 arasında.
- Ortalama raunt 37 saniye. Rauntların yaklaşık yüzde 62'si Taş hamlesiyle bitiyor.
- Tek eşleşmenin sonucu tohum aralığına göre birkaç puan oynar. `balance.js` 1'den başlayan tohumları kullanır ve 1200 maçta Akuamarin-Zümrüt'ü 38'e 62 gösterir. Sekiz ayrı aralıkta 4800 maçın ortalaması ise 44'e 56'dır. Sınırdaki bir eşleşmeye karar vermeden önce başka tohumlarla da ölç, 100 maçlık tabloya göre sayı değiştirme.

## Sayılar nasıl bulundu

Hız, hasar, hazırlık, toparlanma, tutuşun kayma uzaklığı ve tekmenin menzili gibi 107 sayı birlikte rastgele oynatılıp her birinin eşleşmelere etkisi doğrusal olarak kestirildi, sonra küçük adımlarla ölçülerek ilerlendi. Kare sayıları tam sayıya yuvarlandığı için eşleşmeler sıçrayabilir, bu yüzden son adımlarda yalnızca hasar değiştirildi. Aynı tohumlarla yapılan arama kendi maçlarına uyum sağlıyor: sonucu her zaman başka tohumlarla doğrula. Tek sayıyı elle oynatmak genellikle bir eşleşmeyi düzeltirken başkasını bozar. Hareketlerin kuralı, duruşu ve efekti bu ayarda değişmedi.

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
