# Mekanlar

Her mekan, gerçekte durulabilen tek bir noktadan ve haritadaki yönüyle görünür. Yön ve uzaklıklar OpenStreetMap verisinden ölçüldü, yapıların görünüşü gerçek fotoğraflardan kontrol edildi. Fotoğraflar yalnızca bakmak için kullanıldı, oyunda yer almaz. Oyundaki manzara, cephe, ağaç, paraşüt ve tekneler yapay zekayla üretilmiş görsellerdir. Taş, tahta ve kaya dokuları [Poly Haven](https://polyhaven.com) sitesinden, CC0 lisanslıdır.

| Mekan | Durulan yer | Yön | Görünenler | Görünmemesi gerekenler |
| --- | --- | --- | --- | --- |
| Kapadokya | Uçhisar ile Göreme arasındaki sırtta panorama terası, gün doğumu | kuzeydoğu | Göreme, peribacaları, Kızılçukur ve Güllüdere sırtları, düz tepeli Aktepe, balonlar | Uçhisar Kalesi. Göreme'den 238 derecede, Aktepe'nin tam tersinde kalır |
| Pamukkale | Travertenlerdeki ziyaretçi yolu, ikindi | güney güneydoğu | solda traverten yamacı ve üstündeki ağaçlar, basamaklı havuzlar, sağda Denizli ovası, 31 km ötede karlı Honaz Dağı (152 derece), yamaç paraşütleri | Hierapolis. Arkada ve yukarıda kalır |
| İstanbul Boğazı | Ortaköy İskelesi'nin yanındaki rıhtım, gün batımından sonra | doğu | küçük koyun karşısında caminin batı yüzü: minareler solda, kubbe sağda. Arkada 15 Temmuz Şehitler Köprüsü, Avrupa kulesi solda, Asya kulesi uzakta sağda, Beylerbeyi sırtları, vapur ve martılar | turuncu gün batımı. Güneş arkada batar |
| Efes | Celsus Kütüphanesi'nin önündeki küçük avlunun doğu kenarı, sabah | batı | kütüphanenin cephesi, sağında ona dik duran Mazeus ve Mithridates Kapısı, solunda eski duvar ve Bülbüldağı yamacı | cepheyle yan yana aynı düzlemde duran bir kapı, avluda sıra sütunlar |

Bakılan sayfalar: [Göreme](https://en.wikipedia.org/wiki/Göreme), [Kapadokya](https://en.wikipedia.org/wiki/Cappadocia), [Uçhisar](https://en.wikipedia.org/wiki/Uçhisar), [Pamukkale](https://en.wikipedia.org/wiki/Pamukkale), [Ortaköy Camii](https://en.wikipedia.org/wiki/Ortaköy_Mosque), [Celsus Kütüphanesi](https://en.wikipedia.org/wiki/Library_of_Celsus), [OpenStreetMap](https://www.openstreetmap.org).

## Derinlik

Zemin manzaranın parçası olmalı, arka plan tek bir resim olmamalı. Dövüş her mekanda o yerde gerçekten kurulabilecek bir düzlükte geçer.

| Mekan | Dövüş zemini | Üç boyutlu olanlar | Resim kalan |
| --- | --- | --- | --- |
| Kapadokya | taş duvarlı teras | duvar, vadi, peribacaları, oyma kapılar, sırtlar, ağaçlar, balonlar | en uzaktaki sırtlar ve gökyüzü |
| Pamukkale | havuzların üstüne kurulmuş ahşap platform | basamaklar, havuz suyu, yamaç, ağaçlar | ova, Honaz Dağı, gökyüzü |
| İstanbul Boğazı | korkuluklu rıhtım | deniz, köprü, tekneler. Evler ve cami gerçek uzaklığına yayılmış fotoğraf | karşı kıyı, gökyüzü |
| Efes | mermer avlu | mermer parçaları, ağaçlar. Kütüphane duvarı, sütunları ve kapı gerçek uzaklığına yayılmış fotoğraf | Bülbüldağı, gökyüzü |

- `tools/sahne.py` ortak araçlar: gürültü, ızgara, ışık pişirme (`pisir`), ekranda görünen hataya göre sadeleştirme (`sade`), sıkıştırma (`paket`), fotoğrafı derinliğe yayma (`foto`).
- `js/sahne.js` bunları çizer: `kaya`, `su`, `agac`, `balon`, `foto`, `yuzen` (tekne), `isiklar` (köprü), `yapi`. `isik` mekanın güneşini, dolgu ışığını ve uzaklık rengini verir. Listede yakın olan önce çizilir.
- `vista` uzak resmi `R` yarıçaplı silindire çizer. `hz` resimdeki ufuk satırıdır ve her zaman göz hizasında kalır. Mekanın `kam` alanı kamerayı yükseltir.
- `foto` içindeki `KAM` = odak, orta sütun, ufuk satırı, göz yüksekliği. Göz oyundaki kameradan çok saparsa yapı eğik görünür.

## Hareket

- `movers` yamaç paraşütlerini, `yuzen` tekneleri, `balon` balonları gezdirir. `birds` kanat çırpan kuşlar, `leaves` savrulan yapraklar, `isiklar` köprüdeki araç ışıklarıdır. `vista` içindeki `sh` gezinen bulut gölgesinin gücüdür.
- Her mekanda üç dört hareket yeter, daha fazlası dövüşten göz çalar.

## Yeniden üretmek

1. Kaynak görseller, dokular ve istemler proje dosyalarında `gorseller/mekanlar-3/` içindedir.
2. `pip install numpy scipy pillow embreex trimesh meshoptimizer`
3. `python3 tools/sahne_<kapadokya|pamukkale|bogaz|efes>.py <kaynak klasörü>` ilgili `js/mekan/<ad>.js` dosyasını yazar, en uzunu 40 saniye sürer.
4. Yerleşim ve renk `js/mekanlar.js` içindedir. Dövüşçünün arka plandan ayrıldığına, sahanın iki ucuna ve telefonun dik haline ekran görüntüsünde bakılır.
