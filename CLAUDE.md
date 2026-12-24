# Element Punchers

Elementlerin dövüştüğü 2B tarayıcı oyunu. Düz JavaScript ve canvas. Derleme adımı ve bağımlılık yok, `index.html` doğrudan açılır. Oyun metinleri, yorumlar ve commit mesajları Türkçedir.

## Değişmez kurallar

- Asıl amaç eğlenceli, renkli ve tatlı bir oyun. Kimya tadımlıktır, dövüş sırasında açıklama yazısı çıkmaz.
- Bilgi diye gösterilen her cümle (`js/data.js` içindeki `fact`, `t`, `noReaction` ve `moveText` ikinci sütunu) bilimsel olarak doğru olmalı. Emin değilsen kaynaktan doğrula. Oyun kuralı olan şeyi öyle yaz.
- Can herkeste eşit. Bir hamle her rakibe aynı hasarı verir, element eşleşmesi yalnızca görüntüyü değiştirir. Testler bunu denetler.
- Boş yuvalar bilerek boştur: Klor, Sodyum ve Helyum'da hava savar, Demir'de uzaktan atış yok.
- Sıcaklık mekaniği ilk sürümde yok.

## Dosyalar

Betikler `index.html` içindeki sırayla yüklenir ve ortak `EP` nesnesine yazar.

- `js/moves.js`: bütün hamle, atış ve gövde sayıları. Denge ayarı burada yapılır.
- `js/engine.js`: kurallar. DOM, `Math.random` ve saat kullanmaz. Aynı girdiler aynı maçı verir. Görüntü ve ses için `s.ev` olaylarını üretir.
- `js/ai.js`: bilgisayar rakip. Yalnızca tuş maskesi döndürür, duruma dokunmaz.
- `js/data.js`: dövüşçü metinleri, bileşikler, bilgi kartları.
- `js/art.js`: dövüşçü ve maskot çizimleri. `js/fx.js`: efektler. `js/stage.js`: arenalar. `js/audio.js`: kodla üretilen ses ve müzik.
- `js/main.js`: ekranlar, girdi, kayıt, döngü ve dövüş çizimi.

## Hamle alanları

`s`, `a`, `r` hazırlık, etkin ve toparlanma kareleri (saniyede 60). `gd` gard hasarı, `hs` ve `bs` sersemleme kareleri, `kb` itme, `up` havaya kaldırma, `inv` dokunulmaz kareler, `arm` zırhlı kareler, `box` vuruş kutusu [ön başlangıç, ön bitiş, alt, üst].

## Yeni dövüşçü eklemek

`moves.js` (M ve stats), `engine.js` (GROUP), `ai.js` (STYLE ve süper menzili), `data.js` (info, order, moveText, her rakiple bileşik ya da noReaction), `art.js` (body, gerekirse COL), `main.js` (tint).

## Bitirmeden önce

1. `npm run check` ve `npm test`.
2. Görüntü ya da ekran değiştiyse `npm run smoke` ve ekran görüntüsüne bakmak. `node tools/smoke.js shots` görüntü kaydeder. `EP.debug.start('O', 'He')` ile maç açılır, `EP.debug.step(n)` ile kare kare ilerletilir.
3. Sayılar ya da yapay zeka değiştiyse `npm run balance`. Dövüşçü ortalamaları 45 ile 55 arasında kalmalı. `node tools/tune.js` hasar çarpanı önerir.
