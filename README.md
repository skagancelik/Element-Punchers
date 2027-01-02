# Gem Punchers

Değerli taşların ve minerallerin dövüştüğü, Street Fighter tarzı dövüş oyunu. Sahne üç boyutlu, dövüş yandan görünür. Sekiz dövüşçü, dört mekan (Kapadokya, Pamukkale, İstanbul Boğazı, Efes), bilgisayara karşı, turnuva, iki kişilik mod, görevli antrenman modu ve bilgisayarın iki tarafı da oynattığı Demo modu var.

## Oynamak

`index.html` dosyasını tarayıcıda aç. Kurulum ya da derleme gerekmez. WebGL 2 destekleyen güncel bir tarayıcı ister.

| | Tek başına | İki kişi, 1. oyuncu | İki kişi, 2. oyuncu |
|---|---|---|---|
| Hareket | Ok tuşları | W A S D | Ok tuşları |
| Yumruk, Tekme, Taş | Q, W, E | R, T, Y | I, O, P |
| Atış | A | F | J |
| Tutup fırlatma | S | G | K |
| Hikaye hareketi | D | H | L |
| Yükselen vuruş | Z | V | N |
| Karşılama: vuruşu ve atışı başka yöne çevirir | C | C | U |
| Süper, bar doluyken | X ya da Boşluk | B ya da Boşluk | M |
| Durdur | Esc ya da P | Esc | Esc |

Masaüstünde tuşlar dövüş sırasında köşede görünür ve fareyle de basılır, tek başına oynarken T açıp kapatır. Oyun kolu da desteklenir. Telefon ve tablette dokunmatik tuşlar hep görünür, ekran dik ya da yan tutulabilir, iki kişilik mod gösterilmez.

Alçak vuruşlar (çelme, alçaktan kayma) eğilerek, havadan gelenler ayakta gard alınarak durdurulur.

Zıplarken de tuşlar çalışır: atış çapraz iner, Taş Vuruşu çapraz dalar, tutuş havadaki rakibi kapar. Rakibin tam üstüne inersen omuzlarında durursun: vurursan basıp sıçrar, tutuşa basarsan fırlatırsın. Altta kalan da tutuşla üstündekini yakalar.

Oyun kolunda özel hareketler iki tuşla da çıkar: Yumruk + Tekme atış, Taş + Yumruk tutuş, Taş + Tekme özel hareket, Aşağı + Yumruk + Tekme yükselen vuruş. Karşılama sağ tetikte.

## Geliştirmek

Node 20 ya da üstü yeterli, paket kurulmaz. Yalnızca dövüşçü ağlarını yeniden üreten `tools/govde.js` meshoptimizer ister.

```
npm test          # motor testleri
npm run check     # sözdizimi denetimi
npm run balance   # bilgisayar maçlarıyla denge tablosu
npm run smoke     # gerçek tarayıcıda deneme (Playwright ister)
```

Kod düzeni ve kurallar [CLAUDE.md](CLAUDE.md) dosyasında, denge notları [docs/denge.md](docs/denge.md) dosyasında.

Üç boyutlu çizim için [three.js](https://threejs.org) kullanılır (MIT lisansı, `js/vendor/three.LICENSE`). Yazıların harf çizgileri Barlow Condensed yazı tipinden gelir (SIL Open Font License 1.1). Yeni Pirit modeli MakeHuman tabanından ve [MakeHuman topluluğunun](http://www.makehumancommunity.org) parçalarından kuruldu: gövde, yüz, diş, göz, kaş, kirpik ve ten haritaları CC0; atlet Elvaerwyn'in "elvs_male_athletic_tank1", bot Mindfront'un "Shoes_Biker_Boots_male" parçasıdır, ikisi de [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) lisanslıdır ve oyun için sadeleştirilip yeniden boyandı. Kumaş ve deri dokuları Poly Haven'dan, CC0. Mekan manzaraları yapay zekayla üretilmiş görsellerdir, ayrıntısı `docs/mekanlar.md` içinde. Müzik ve ses kayıtları `ses/` klasöründedir.
