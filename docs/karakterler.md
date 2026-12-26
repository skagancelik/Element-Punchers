# Karakterlerin görünüşü

Kaynak, proje sahibinin 24 Aralık 2026'da seçtiği çizimlerdir: Hidrojen uzun taytlı görselden, diğer yedisi ChatGPT ile üretilen birinci setten. Hepsi bir arada proje dosyalarında `gorseller/karakter-setleri/kesin-kadro.png` olarak durur.

| Dövüşçü | Saç ve yüz | Kıyafet | Element izi |
| --- | --- | --- | --- |
| Hidrojen | Rüzgarlı kısa beyaz saç, pembe uçlar | Beyaz kolsuz üst, pembe şeritli uzun beyaz tayt | Bileğinde çevresinde halka dönen küre |
| Helyum | Yukarı dalgalanan uzun sarı saç | Fildişi elbise, altın kuşak | Yerden yüksekte süzülür |
| Karbon | Bağlı siyah saç | Grafit siyahı dövüş kıyafeti | Elmas boğumlar |
| Oksijen | Açık mavi uzun atkuyruğu | Kısa mavi ceket, mavi şeritli beyaz pantolon | Çevresinde dönen iki hava küresi |
| Neon | Siyah küt saç | Siyah uzun palto | Palto kenarında tek kırmızı-turuncu ışık |
| Sodyum | Dağınık sarı saç | Gümüş yelek, sargılı eller | Yumruğunda sarı alev |
| Klor | Arkaya yatık koyu yeşil saç | Sarı-yeşil uzun palto | Ayaklarında alçak sis |
| Demir | Kısa kahverengi saç ve sakal | Çelik göğüslük, pas kenarlı demir eldiven | Ağır metal |

## Hazır ağlar

Oyun açılırken ağ kurulmaz, `js/govde/` içindeki hazır ağlar okunur. `mesh.js`, `body.js`, `head.js` ya da `cast.js` değişince `npm i --no-save meshoptimizer && node tools/govde.js` çalıştırılır (yarım dakika), yoksa test kızarır. Boyama kalıbı (`tools/kalip.js`) hazır ağı değil kaynak kodu kullanır.

## Boyama adımları

1. `node tools/kalip.js klasör H` gövdenin önünü, arkasını ve başını düz ışıkla çizer. `YUZ=1` ile yüz kalıbı çıkar: baş, soldan 55 derece açıyla ve gözün, kaşın, ağzın yeri çizilmiş olarak.
2. Kalıp, onaylı çizimle birlikte bir görüntü modeline verilir ve yerleşim bozulmadan boyatılır. Kullanılan istemler ve boyanmış yapraklar proje dosyalarında `gorseller/boyali-kaliplar/` içindedir. Model `gpt-image-2.6-sunburst`.
3. Boyanan yüz `python3 tools/hizala.py kalip.png boyanmis.png cikti.png` ile kalıba oturtulur. Model başı birkaç piksel kaydırabilir, bu adım atlanırsa göz ve burun ağın üstünde kayar.
4. `python3 tools/doku.py boyanmis.png H kalip.png` ve `python3 tools/doku.py yuz.png H_yuz boyanmis.png` dokuları yazar.
5. `python3 tools/portre.py klasör` onaylı çizimlerden portreleri keser.

Yüz tek parça boyanır ve aynalanır, bu yüzden göz ya da ağzın üstünde iki görünüşün birleştiği bir yer yoktur. Kısa saç dibi yüz dokusunda boyalıdır, `cast.js` içindeki perçemler onun üstüne gelir ve rengini `hair` alanından alır.

Python araçları `numpy`, `scipy` ve `Pillow` ister. Oyunun kendisi bunlara ihtiyaç duymaz.
