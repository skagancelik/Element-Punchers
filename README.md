# Gem Punchers

Çalışma adıdır, kesinleşmedi. Değerli taşların ve minerallerin dövüştüğü, Street Fighter tarzı dövüş oyunu. Sahne üç boyutlu, dövüş yandan görünür. Sekiz dövüşçü, dört mekan (Kapadokya, Pamukkale, İstanbul Boğazı, Efes), bilgisayara karşı, turnuva, iki kişilik mod, görevli antrenman modu ve bilgisayarın iki tarafı da oynattığı Demo modu var.

## Oynamak

`index.html` dosyasını tarayıcıda aç. Kurulum ya da derleme gerekmez. WebGL 2 destekleyen güncel bir tarayıcı ister.

| | Tek başına | İki kişi, 1. oyuncu | İki kişi, 2. oyuncu |
|---|---|---|---|
| Hareket | Ok tuşları | W A S D | Ok tuşları |
| Yumruk, Tekme, Taş | Q, W, E | R, T, Y | I, O, P |
| Atış ya da ana saldırı | A | F | J |
| Tutuş ya da ikinci özel | S | G | K |
| Dövüşçüye özel hareket | D | H | L |
| Hava savar (Zümrüt, Pirit ve Kehribar'da yok) | Z | V | N |
| Süper, bar doluyken | X ya da Boşluk | B ya da Boşluk | M |
| Durdur | Esc ya da P | Esc | Esc |

Masaüstünde tuşlar dövüş sırasında köşede görünür ve fareyle de basılır, tek başına oynarken T açıp kapatır. Oyun kolu da desteklenir. Telefon ve tablette dokunmatik tuşlar hep görünür, ekran dik ya da yan tutulabilir, iki kişilik mod gösterilmez.

Alçak vuruşlar (çelme, alçaktan kayma) eğilerek, havadan gelenler ayakta gard alınarak durdurulur.

Oyun kolunda özel hareketler iki tuşla da çıkar: Yumruk + Tekme atış, Taş + Yumruk tutuş, Taş + Tekme özel hareket, Aşağı + Yumruk + Tekme hava savar.

## Geliştirmek

Node 20 ya da üstü yeterli, paket kurulmaz. Yalnızca dövüşçü ağlarını yeniden üreten `tools/govde.js` meshoptimizer ister.

```
npm test          # motor testleri
npm run check     # sözdizimi denetimi
npm run balance   # bilgisayar maçlarıyla denge tablosu
npm run smoke     # gerçek tarayıcıda deneme (Playwright ister)
```

Kod düzeni ve kurallar [CLAUDE.md](CLAUDE.md) dosyasında, denge notları [docs/denge.md](docs/denge.md) dosyasında.

Üç boyutlu çizim için [three.js](https://threejs.org) kullanılır (MIT lisansı, `js/vendor/three.LICENSE`). Yazıların harf çizgileri Barlow Condensed yazı tipinden gelir (SIL Open Font License 1.1). Mekan manzaraları yapay zekayla üretilmiş görsellerdir, ayrıntısı `docs/mekanlar.md` içinde. Müzik ve ses kayıtları `ses/` klasöründedir.
