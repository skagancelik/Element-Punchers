# Karakterlerin görünüşü

Çizimler oyunun ilk teması olan elementler için seçilmişti, tema değerli taşlara dönünce aynı dövüşçüler taşlara dağıtıldı (eşleşme `CLAUDE.md` içinde). Yüzler, saçlar ve gövdeler aynı kaldı, Zümrüt ile Pirit'in üst kıyafetinin rengi değişti.

Kaynak, proje sahibinin 24 Aralık 2026'da seçtiği çizimlerdir: Turmalin uzun taytlı görselden, diğer yedisi ChatGPT ile üretilen birinci setten. Hepsi bir arada proje dosyalarında `gorseller/karakter-setleri/kesin-kadro.png` olarak durur.

| Dövüşçü | Saç ve yüz | Kıyafet | Taş izi |
| --- | --- | --- | --- |
| Turmalin | Rüzgarlı kısa beyaz saç, pembe uçlar | Beyaz kolsuz üst, pembe şeritli uzun beyaz tayt | Bileğinde dönen pembe yeşil kristal |
| Kehribar | Yukarı dalgalanan uzun sarı saç | Fildişi elbise, altın kuşak | Yerden yüksekte süzülür |
| Elmas | Bağlı siyah saç | Grafit siyahı dövüş kıyafeti | Elmas boğumlar |
| Akuamarin | Açık mavi uzun atkuyruğu | Kısa mavi ceket, mavi şeritli beyaz pantolon | Çevresinde dönen iki akuamarin kristali |
| Obsidyen | Siyah küt saç | Siyah uzun palto | Palto kenarında tek kırmızı-turuncu ışık |
| Pirit | Dağınık sarı saç | Pirinç rengi yelek, sargılı eller | Yumruğunda altın kıvılcım |
| Zümrüt | Arkaya yatık koyu yeşil saç | Zümrüt yeşili uzun palto | Çevresinde uçuşan kristal kırıkları |
| Manyetit | Kısa kahverengi saç ve sakal | Çelik göğüslük, pas kenarlı demir eldiven | Ağır metal |

2 Ocak 2027'de proje sahibinin isteğiyle yüz, ten, kumaş, deri, metal ve saç anime çizgisinden gerçekçi görünüme geçirildi. Saç biçimi, renkler ve kıyafetler aynı kaldı.

## Hazır ağlar

Oyun açılırken ağ kurulmaz, `js/govde/` içindeki hazır ağlar okunur. `mesh.js`, `body.js`, `head.js` ya da `cast.js` değişince `npm i --no-save meshoptimizer && node tools/govde.js` çalıştırılır (yarım dakika), yoksa test kızarır. Boyama kalıbı (`tools/kalip.js`) hazır ağı değil kaynak kodu kullanır.

## Boyama adımları

1. `node tools/kalip.js klasör H` gövdenin önünü, arkasını ve başını düz ışıkla çizer. `YUZ=1` ile yüz kalıbı çıkar: baş, soldan 55 derece açıyla ve gözün, kaşın, ağzın yeri çizilmiş olarak.
2. Kalıp, onaylı çizimle birlikte bir görüntü modeline verilir ve yerleşim bozulmadan boyatılır. Kullanılan istemler ve boyanmış yapraklar proje dosyalarında `gorseller/boyali-kaliplar/` içindedir. Model `gpt-image-2.6-sunburst`.
3. Boyanan yüz `python3 tools/hizala.py kalip.png boyanmis.png cikti.png` ile kalıba oturtulur. Model başı birkaç piksel kaydırabilir, bu adım atlanırsa göz ve burun ağın üstünde kayar.
4. `python3 tools/doku.py boyanmis.png H kalip.png` ve `python3 tools/doku.py yuz.png H_yuz boyanmis.png` dokuları yazar. `YAN=1` kalıbı gövdenin yanını ve kolun iki yüzünü verir, `H_yan` adıyla aynı yoldan yazılır. Gerçekçi yapraklar ve istemler `gorseller/boyali-kaliplar/gercekci/` içindedir. Ağın bağlama duruşu değişirse hepsi kayar.
5. `python3 tools/portre.py klasör` gerçekçi büstlerden portreleri keser. Büstler eski portre ile boyanmış yüzden aynı modelle üretildi (`gercekci/portre/`).

Üst kıyafetin rengi dokuya dokunmadan `cast.js` içindeki `boya: [renk, parlaklık]` ile değişir, ışık ve kıvrımlar dokudan gelir.

Yüz tek parça boyanır ve aynalanır, bu yüzden göz ya da ağzın üstünde iki görünüşün birleştiği bir yer yoktur. Kısa saç dibi yüz dokusunda boyalıdır, `cast.js` içindeki perçemler onun üstüne gelir ve rengini `hair` alanından alır.

Python araçları `numpy`, `scipy` ve `Pillow` ister. Oyunun kendisi bunlara ihtiyaç duymaz.
