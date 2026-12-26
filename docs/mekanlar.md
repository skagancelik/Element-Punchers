# Mekanlar

Her mekan, gerçekte durulabilen tek bir noktadan ve haritadaki yönüyle görünür. Yön ve uzaklıklar OpenStreetMap verisinden ölçüldü, yapıların görünüşü gerçek fotoğraflardan kontrol edildi. Fotoğraflar yalnızca bakmak için kullanıldı, oyunda yer almaz. Oyundaki manzara, zemin, seyirci, balon, paraşüt ve tekneler yapay zekayla üretilmiş görsellerdir. Seyirciler gerçek kişiler değildir.

| Mekan | Durulan yer | Yön | Görünenler | Görünmemesi gerekenler |
| --- | --- | --- | --- | --- |
| Kapadokya | Uçhisar ile Göreme arasındaki sırtta panorama terası, gün doğumu | kuzeydoğu | Göreme, peribacaları, Kızılçukur ve Güllüdere sırtları, düz tepeli Aktepe, balonlar | Uçhisar Kalesi. Göreme'den 238 derecede, Aktepe'nin tam tersinde kalır |
| Pamukkale | Travertenlerdeki ziyaretçi yolu, ikindi | güney güneydoğu | solda traverten yamacı ve üstündeki ağaçlar, basamaklı havuzlar, sağda Denizli ovası, 31 km ötede karlı Honaz Dağı (152 derece), yamaç paraşütleri | Hierapolis. Arkada ve yukarıda kalır |
| İstanbul Boğazı | Ortaköy İskelesi'nin yanındaki rıhtım, gün batımından sonra | doğu | küçük koyun karşısında caminin batı yüzü: minareler solda, kubbe sağda. Arkada 15 Temmuz Şehitler Köprüsü, Avrupa kulesi solda, Asya kulesi uzakta sağda, Beylerbeyi sırtları, vapur ve martılar | turuncu gün batımı. Güneş arkada batar |
| Efes | Celsus Kütüphanesi'nin önündeki küçük avlunun doğu kenarı, sabah | batı | kütüphanenin cephesi, sağında ona dik duran Mazeus ve Mithridates Kapısı, solunda eski duvar ve Bülbüldağı yamacı | cepheyle yan yana aynı düzlemde duran bir kapı, avluda sıra sütunlar |

Bakılan sayfalar: [Göreme](https://en.wikipedia.org/wiki/Göreme), [Kapadokya](https://en.wikipedia.org/wiki/Cappadocia), [Uçhisar](https://en.wikipedia.org/wiki/Uçhisar), [Pamukkale](https://en.wikipedia.org/wiki/Pamukkale), [Ortaköy Camii](https://en.wikipedia.org/wiki/Ortaköy_Mosque), [Celsus Kütüphanesi](https://en.wikipedia.org/wiki/Library_of_Celsus), [OpenStreetMap](https://www.openstreetmap.org).

## Hareket

- `vista` manzarayı üç katmandan çizer: kara, arkasında akan gökyüzü, suyu ve ağaçları kıpırdatan maske.
- `movers` balon, yamaç paraşütü ve tekneleri gezdirir. Konumları panoramanın 0 ile 1 arasındaki ölçüsündedir.
- `birds` kanat çırpan kuşlardır.
- `crowd` içinde herkes dövüşün olduğu yere döner. Yaprakta üç duruş vardır: sağa bakan sakin, sağa bakan coşkulu, karşıya bakan. Sola bakış aynalanır.

## Yeniden üretmek

1. Kaynak görseller ve istemler proje dosyalarında `gorseller/mekanlar-2/` içindedir, zemin ve eşya görselleri `gorseller/mekanlar/` içindedir.
2. Hepsi `tools/mekan.py` dosyasının başındaki adlarla tek klasöre konur: `<ad>.png` manzara, `z-<ad>.png` zemin, `s-<ad>-1.png` ve `s-<ad>-2.png` seyirci, `p-<ad>.png` eşya, `u-<ad>.png` uçan ya da yüzen parçalar. Manzarada balon, tekne ve kuş bulunmaz, onlar ayrı gezer.
3. `python3 tools/mekan.py <klasör>` çalıştırılır, `js/mekan/<ad>.js` dosyalarını yazar.
4. Yerleşim ve renk `js/mekanlar.js` içindedir. Dövüşçünün arka plandan ayrıldığına ekran görüntüsünde bakılır.
