# Gem Punchers

Değerli taşların ve minerallerin dövüştüğü tarayıcı oyunu. Ekranda görünen ad `js/data.js` içindeki `EP.ad` ile `index.html` içindeki başlıktır, depo ve kayıt anahtarı eski adı taşır. İlk tema kimyasal elementlerdi, kodda dövüşçülerin kimliği hâlâ element simgesidir ve ekranda hiç görünmez: `H` Turmalin, `He` Kehribar, `C` Elmas, `O` Akuamarin, `Ne` Obsidyen, `Na` Pirit, `Cl` Zümrüt, `Fe` Manyetit. Kod içindeki `ozone`, `bleach`, `flood` gibi hareket adları da o günden kalmadır. Dövüş yandan görülür ve iki boyutlu kurallarla işler, görüntü üç boyutludur. Düz JavaScript ve depoya konmuş three.js (`js/vendor/`, 0.160.0). Derleme adımı ve kurulacak paket yok, `index.html` dosyadan doğrudan açılır. Oyun metinleri, yorumlar ve commit mesajları Türkçedir.

## Değişmez kurallar

- Görsel yön: ciddi, sinematik bir dövüş oyunu. Çocuk oyunu ya da çizgi film gibi görünmez, dövüşçüler gülmez. Derinlikli mekan, belirgin dövüşçüler, bol efekt ve yakın çekim.
- Dövüşçülerin görünüşü proje sahibinin onayladığı çizimlerden gelir (`docs/karakterler.md`). Yüzler, ten, kumaş ve metal gerçekçidir (önceki anime çizgisinin yerine geçti), karakter saçından ve kıyafetinden tanınır kalır, maske yoktur, kıyafetler sade ve taşına uygundur. Hepsine aynı zırh ya da omuz halkası konmaz. Turmalin, Akuamarin, Kehribar ve Obsidyen kadındır (`cast.js` içinde `f: 1`).
- Her hareketin sesi vardır. Dövüşçüler nefes ve bağırışla ses çıkarır, söz söylemez, komik ses çıkarmaz.
- Asıl amaç eğlence. Taş bilgisi tadımlıktır: dövüşte açıklama yazısı, maç sonunda bilgi ekranı ve laboratuvar defteri yok. Yalnızca taş vuruşuyla biten maçta kazanan taşın adı ve formülü (formülü yoksa ne olduğu) görünür.
- Bilgi diye gösterilen her cümle (`js/data.js` içindeki `info.f`, `info.alt` ve `moveText` ikinci sütunu) bilimsel olarak doğru olmalı. Emin değilsen kaynaktan doğrula. Oyun kuralı olan şeyi öyle yaz. Obsidyen ve kehribar mineral değildir. Uğur ve doğum taşı yalnızca gelenek diye anlatılır.
- Benzer işlerden uzak dur: "Gem Fighter" ve "Crystal Gems" adları kullanılmaz, gövdeye gömülü taş, iki dövüşçünün birleşmesi ve taş gibi parçalanan beden yoktur.
- Can herkeste eşit. Bir hamle her rakibe aynı hasarı verir, taşların eşleşmesi ve sertliği sonucu değiştirmez. Testler bunu denetler.
- Her dövüşçünün yumruğu, tekmesi, atışı, tutuşu ve özel hareketleri ötekilerden gözle ayrılır, aynı duruş ya da aynı atış iki dövüşçüye verilmez. Herkes uzaktan bir şey atar ama her atış başka davranır: seken top, üçlü atış, su hortumu, yerden çıkan kristaller, patlayan pirit, kancalı zincir, içine alan reçine topu, anında giden cam bıçaklar.
- Tuşların anlamı herkeste aynıdır: A atış, S tutuş, D hikaye hareketi, Z yükselen vuruş, X süper, C karşılama. Hiçbir yuva boş kalmaz ve tuşlar havada da bir şey yapar.
- Her dövüşçünün kısa bir hikayesi vardır (`data.js` içindeki `hikaye`), atışı ile hikaye hareketi oradan gelir. Hikaye kurgudur ama içindeki taş bilgisi doğru olmalı.
- Atılan ve yerden çıkan hiçbir şey kutu, düz renkli top ya da ışıyan küre gibi durmaz: taş kendi kristal biçiminde ve kendi maddesiyle çizilir (`js/atis.js`).
- Dövüşçü rakip öbür yana geçtiği anda ona döner (`engine.js` içinde `don`), iki gövde iç içe geçmez (`EP.GOVDE`).
- Sıcaklık mekaniği ilk sürümde yok.
- Dövüşçüler dosttur, dövüş birbirlerini güçlendiren antrenmandır. Her raundun sonunda, bütün modlarda `EP.dost(s)` ile `dost` evresi başlar: kazanan elini uzatır, yenilen tutunup kalkar, yumruk tokuştururlar. Süre bitip kimse düşmediyse kaldırma yoktur, yalnızca yumruk tokuştururlar. Gülmezler, her tuş ve dokunuş sahneyi geçer. Kare sayıları `engine.js` içindeki `EP.DOST`, duruşlar `pose.js` içindeki `dostane`, ellerin buluşması `rig.js` içindeki `el`.
- Mekanlarda seyirci yoktur. Düz görselden yapılan insanlar kartondan kesilmiş gibi durduğu için kaldırıldı, geri konmaz.

## Dosyalar

Betikler `index.html` içindeki sırayla yüklenir ve ortak `EP` nesnesine yazar.

- `js/moves.js`: bütün hamle, atış ve gövde sayıları. Denge ayarı burada yapılır.
- `js/engine.js`: kurallar. DOM, `Math.random` ve saat kullanmaz. Aynı girdiler aynı maçı verir. Görüntü ve ses için `s.ev` olaylarını üretir.
- `js/ai.js`: bilgisayar rakip. Rakibin son yedi hareketini aklında tutar (`mem`, `know`), tekrarlananı bekler ve boşluğunu cezalandırır (`learn`, `punish` düzeye göre). Yalnızca tuş maskesi döndürür, duruma dokunmaz. Dördüncü değişken `sov` Demo modunda açıktır: bar baskınını, hipnozu ve dumanı sık yapar, savunma gevşer. Normal modların dengesine etkisi yoktur.
- `js/data.js`: oyunun adı, dövüşçü metinleri, hamle açıklamaları.
- `js/mesh.js`: uzaklık alanından ağ üretir. `js/body.js`: insan gövdesi ve eller. `js/head.js`: baş. Profil, yüz genişliği, burun ve dudak eğrileri nokta nokta oradadır. `js/pose.js`: pozlar ve hareketler. `js/rig.js`: iskelet, ters kinematik, kumaş şeritler.
- `js/cast.js`: sekiz dövüşçünün oranları, saçı, kıyafeti ve renkleri. Kıyafet dosyanın başındaki terzi yardımcılarıyla (`top`, `sleeve`, `pants`, `belt`, `collar`), saç `scalp` üstüne `lock` perçemleriyle (`sweep`, `band`, `nape`, `brow`, `tuft`) kurulur. Kol ağızları içi boş olmalı ve içinden bilek görünmeli (`oyuk`, `bilek`), yoksa el kopuk durur. `wrist`, `twin`, `fist`, `mist` üstünde taşıdığı taşı açar. `boya: [renk, parlaklık]` üst kıyafeti dokuya dokunmadan yeniden renklendirir.
- `js/govde.js`: dövüşçü yükleyici. `EP.dovuscuYukle(id)` hazır ağı ve dokuları gerektiğinde getirir, `EP.buildCast(id)` ağın üç sıklığını verir (`low` yansıma ve gölge, `mid` dövüş, `geo` yakın çekim). `js/govde/`: üretilmiş hazır ağlar, elle değiştirilmez. `mesh.js`, `body.js`, `head.js` ya da `cast.js` değişince `npm i --no-save meshoptimizer && node tools/govde.js` ile yeniden üretilir, test bunu denetler.
- `js/insan.js`: gerçek insan modelinden gelen dövüşçüler (`EP.INSAN`, şimdilik yalnızca Pirit). `js/insan/<simge>.js` üretilmiş ağ, kemik ölçüsü, yüz ifadeleri (`kirp`, `catik`, `bagir`, `aci`, `dis`, `nefes`) ve dokulardır, elle değiştirilmez. Bu listedeki dövüşçüde `cast.js`, `govde/` ve gövde dokuları yalnızca yedektir, ölçüler `rig.js` içine `C.olcu` ve `C.kemik` ile girer. Üretimi `docs/karakterler.md` içinde. CC BY parçaların sahibi README'de yazılı kalmalı.
- `js/skin.js`: gerçekçi yüzey (ten, kumaş, deri, metal, saç teli) ve boyalı dokuyu gövdeye giydiren kod. Gövde önden ve arkadan, kol ile yan yüzler `_yan` yaprağından (`EP.SHEET.yan`) giydirilir. Kol ağzında ten ve kumaş rengi birbirine taşmasın diye boya orada parçanın kendi rengiyle düzeltilir (`uSinir`). Yüz tek görünüşten (55 derece) aynalanarak giydirilir, saçın rengi ve telleri perçem koordinatından (`hv`) hesaplanır. Ağın bağlama duruşu ya da `EP.SHEET` değişirse dokular kayar, kalıpların yeniden boyanması gerekir.
- `js/cloth.js`: canlanan etek ve palto (`EP.Skirt`), saç tutamı ve kuşak (`EP.Strand`).
- `js/doku/`: üretilmiş dosyalar, elle değiştirilmez. `<simge>.js` gövde, `<simge>_yuz.js` yüz, `<simge>_yan.js` yandan gövde ve kol, `portre.js` seçim ekranı portreleri. `tools/kalip.js`, `tools/hizala.py`, `tools/doku.py` ve `tools/portre.py` üretir.
- `js/arena.js`: mekan araçları. `vista` en uzaktaki resim (silindir, `R` yarıçap, `hz` ufuk satırı), `movers` yamaç paraşütü, `birds` kuş, `leaves` yaprak, `floor` fotoğraf zemin (`amt` sıfırsa ayna çizimi yapılmaz, `dik` tahta yönü), `mist` sis. `EP.mekanYukle(i)` resimleri ve ağları gerektiğinde yükler. `js/sahne.js`: gerçek üç boyutlu parçalar (`kaya`, `su`, `agac`, `balon`, `foto`, `yuzen`, `isiklar`). `js/mekanlar.js`: dört mekan, Kapadokya, Pamukkale, İstanbul Boğazı ve Efes. `haze` arka planı orta tona çeker, `kam` kamerayı yükseltir.
- Mekanlarda zemin ile manzara tek yer gibi durur, arka plan düz resim olmaz: yakın ve orta uzaklık gerçek ağdır, yalnızca en uzaktaki dağ, kıyı ve gökyüzü resimdir.
- `js/mekan/`: üretilmiş dosyalar, elle değiştirilmez. `tools/sahne_<ad>.py` üretir (ortak araçlar `tools/sahne.py` ve `tools/mekan.py`). Her mekan gerçekte durulabilen bir noktadan ve haritadaki yönüyle görünür, birlikte görünemeyecek yapılar yan yana konmaz. Bakış noktaları ve adımlar `docs/mekanlar.md` içinde.
- `js/yazi.js`: gerçek kalınlığı ve pahı olan üç boyutlu yazı, `#yazi` tuvaline çizilir. Harf çizgileri `js/harf.js` içinde, `tools/harf.py` üretir. Yazının arkasına fon ya da şerit konmaz.
- `js/gosterge.js`: üç boyutlu gösterge takımı. `plane` levha düzlemi, `slab` kalın levha, `text` yazıyı `yazi.js`e verir. Yerleşim `main.js` içindeki `side` işlevinde.
- `js/view.js`: sahne, kamera, dövüşçü canlandırması ve son görüntü işlemleri (parlama, alan derinliği, renk). Dövüşte arka plan nettir, alan derinliği yalnızca yakın çekimde açılır. Kalite kademeleri `main.js` içindeki `GRADES`: önce yansıma, gölge, parlama ve gösterge ucuzlar, çözünürlük en son düşer ve makine rahatlayınca geri yükselir. `EP.glsl` içindeki gürültü `uNz` dokusundan okunur, onu kullanan her malzemeye `uNz: EP.nz` verilir.
- `js/atis.js`: atışların ve taşların modelleri. `yontma` yüz düzlemlerinden kristal keser, `camsi` saydam taşın içini ışın izleyerek çizer (`em` soğurma rengi, `kir` içindeki izler, `ior` kırılma), `EP.tasM` malzemeler, `EP.canBari` bar baskınında yerinden sökülen can barı. Göstergedeki barın (`main.js`, `side`) birebir aynısıdır, biri değişirse öteki de değişir, başka bir nesneye dönüştürülmez.
- `js/vfx.js`: vuruş, taş ve süper efektleri, hipnoz aynası (`buyu`), tütsü dumanı, bar baskını (`baskin`, yerleşim `barYer`: bar `V.yuva` yuvasından kopar, `V.kay` ile göstergede kayar, `V.sokuk` olunca sahnede çizilir, sonunda yuvasına döner). `js/audio.js`: müzik ve ses. Kayıtlar `ses/` içinde, eksik kalanı kodla üretilir. Dövüşçü sesleri `ses/dovuscu-<simge>.mp3` (Gemini ses modeliyle üretildi), bölümlerin yeri `VOX` tablosunda. `GEAR` kıyafetin hışırtısını ve adım ağırlığını belirler.
- `js/main.js`: ekranlar, girdi, kayıt, döngü, kamera çekimleri, Demo modu (`nextDemo`), ekrandaki tıklanabilir tuşlar (`buildKeys`), dokunmatik tuşlar (`padUpdate`, telefonda hep görünür) ve göstergeler. Göstergeler `#ui`, sahne `#gl` tuvaline çizilir. Antrenman modu `state.kind === 'train'`: eşin davranışı `esAI`, görevler `gorevler`, sayaç ve can doldurma `antTick`. Yakın çekim ve bitişte `#game.film` sınıfı bütün düğmeleri gizler. Nakavt ağır çekiminde `V.draw(t, k)` iki oyun karesinin arasını çizer. Ses düzeyleri `save.vol` (müzik, efekt, dövüşçü).

Tuşlar: üst sıra normal vuruşlar, altındaki sıralar tek tuşla özel hareketler (`main.js` içinde `SOLO` ve `DUO`). Motor özel hareketi `B.SIG`, `B.BOND`, `B.MOVE`, `B.ANTI`, `B.TUT` bitlerinden okur, iki tuşlu yol yapay zeka ve oyun kolu için durur.

Birim: `EP.PX = 1/70` motor pikselini metreye çevirir, `EP.wx(px)` sahnedeki yatay konumu verir.

## Hamle alanları

Hareketlerin kuralı ve duruşu temadan bağımsızdır, taşa özgü ad, renk ve efekt `moves.js` (`n`), `data.js` ve `vfx.js` içindedir.

`s`, `a`, `r` hazırlık, etkin ve toparlanma kareleri (saniyede 60). `gd` gard hasarı, `hs` ve `bs` sersemleme kareleri, `kb` itme, `up` havaya kaldırma, `inv` dokunulmaz kareler, `arm` zırhlı kareler, `box` vuruş kutusu [ön başlangıç, ön bitiş, alt, üst]. `low` alçak vuruş, yalnızca eğilerek durdurulur; `air` hava vuruşu, yalnızca ayakta durdurulur.

Özel davranışlar: `shots` ve `kat` ardışık atışın kareleri ve yükseklikleri, `dalis` havadan çapraz dalış, `uza` etkin karelerde uzayan kutu (kanca). Atışlarda `g` yer çekimi, `sek` sekme, `patla` yere değince dönüştüğü atış, `guc` tuttukça eklenen hız, `up` havaya kaldırma, `balon` rakibi içine alma süresi, `hayalet` başka atışla çarpışmama.

Tutuş `grab`: `dur` süre, `an` darbe kareleri (sonuncusu bırakır), `yol` satırları [oran, rakibin önde uzaklığı, yüksekliği, dönüş derecesi, tutanın ilerlemesi, tutanın yüksekliği], `cevir` tur sayısı, `geri` arkaya fırlatma, `pull` çekme süresi, `carp` yere çarpma, `poz` `pose.js` içindeki `TUT` satırı. Takla ve kendi çevresinde dönüş `pose.js` içindeki `DON` tablosunda, gövdeye `view.js` içindeki `dondur` uygular.

Herkeste ortak özel hareketler `EP.ortak` içindedir: `tut` karşılama, `hava` havada kapma, `kap` tepedekini yakalama, `makas` tepeden fırlatma, `ez` tepeden basma, `cevir` karşılanan vuruşun sahibini savurma. Zıplarken çıkan çapraz atışlar `EP.hava[id]`, çapraz dalış `aE`. Karşılama `engine.js` içinde `karsila`, rakibin üstünde durma `tepe` durumudur (`tepeyeCik`, `tepede`). Tepeden yukarı basınca bar baskını başlar: `bar` durumu, sayıları `EP.BAR`, rauntta bir kez, rakibi en az 1 canda bırakır, alttaki zıplayıp vurur ya da sağa sola basarak sarsar. Büyü `hipno` durumudur: `hipnoz` Obsidyen'in aynasından (`hipno: [menzil, süre]`), `uyku` Kehribar'ın dumanından (`EP.DUMAN` kare içinde kalınca). Uyanan `EP.UYANIK` kare yeniden büyülenmez. Bu iki dövüşçüde D tuşu yönle ya da havada `EP.yon[id]` hareketini çıkarır. Yeni atış eklenince karşılanıp geri döndüğünü test denetler. Tutuşta `hava` havada kapar, `isin` rakibin ışınlandığı an. Atışta `don` geri çağıran çekim, `capraz` ilk hız.

Normal vuruşlar `normals` içinde ortaktır, dövüşçünün farkı `own` tablosundadır ve ikisi `EP.kit[id]` içinde birleşir. İsabet üstünlüğü (`hs - (a - 1 + r)`) hazırlıktan büyük olursa sonsuz zincir çıkar, test bunu denetler. Duruş ve yürüyüş farkı `pose.js` içindeki `ST` tablosunda.

## Yeni dövüşçü eklemek

`moves.js` (M ve stats), `engine.js` (GROUP), `ai.js` (STYLE ve süper menzili), `data.js` (info, order, moveText), `cast.js` (gövde, kıyafet, renk), `js/doku/` (doku ve portre, adımlar `docs/karakterler.md`), `js/govde/` (`node tools/govde.js <simge>`), `audio.js` (VOX, GEAR ve ses kaydı), gerekirse `pose.js` ve `vfx.js`.

## Bitirmeden önce

1. `npm run check` ve `npm test`.
2. Görüntü ya da ekran değiştiyse `npm run smoke` ve ekran görüntüsüne bakmak. `node tools/smoke.js shots` görüntü kaydeder. `EP.ready` olunca `EP.debug.start('O', 'He')` maç açar, `EP.debug.step(n)` ilerletip çizer, `EP.debug.tick()` çizmeden ilerletir. Ekran kartı olmayan makinede çizim yavaştır, yalnızca bakılacak kareler çizilir. Ekran boyu değişince ilk çizimden önceki kamera eski orana göredir, bir kare çizip sonra ilerlet.
3. Sayılar ya da yapay zeka değiştiyse `npm run balance`. Dövüşçü ortalamaları 45 ile 55 arasında kalmalı. `node tools/tune.js` hasar çarpanı önerir.
