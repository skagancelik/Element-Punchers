# Element Punchers

Periyodik tablodaki elementlerin dövüştüğü, Street Fighter tarzı dövüş oyunu. Sahne üç boyutlu, dövüş yandan görünür. Sekiz dövüşçü, üç arena, bilgisayara karşı, turnuva, iki kişilik mod ve bilgisayarın iki tarafı da oynattığı Demo modu var.

## Oynamak

`index.html` dosyasını tarayıcıda aç. Kurulum ya da derleme gerekmez. WebGL 2 destekleyen güncel bir tarayıcı ister.

| | 1. oyuncu | 2. oyuncu |
|---|---|---|
| Hareket | W A S D | Ok tuşları |
| Yumruk, Tekme, Element | F, G, H | J, K, L |
| Süper | R ya da Boşluk | U |
| Durdur | Esc | Esc |

Masaüstünde tuşlar dövüş sırasında köşede görünür ve fareyle de basılır, T açıp kapatır. Tek başına oynarken iki tuş takımı da çalışır. Oyun kolu da desteklenir. Telefon ve tablette dokunmatik tuşlar hep görünür, ekran dik ya da yan tutulabilir, iki kişilik mod gösterilmez.

| Kombinasyon | Hamle |
|---|---|
| Yumruk + Tekme | Atış ya da ana saldırı |
| Aşağı + Yumruk + Tekme | Hava savar (Klor, Sodyum ve Helyum'da yok) |
| Element + Yumruk | Elektron ya da bağ hamlesi |
| Element + Tekme | Dövüşçüye özel hareket |
| Üçü birden, bar doluyken | Süper |

## Geliştirmek

Node 20 ya da üstü yeterli, paket kurulmaz.

```
npm test          # motor testleri
npm run check     # sözdizimi denetimi
npm run balance   # bilgisayar maçlarıyla denge tablosu
npm run smoke     # gerçek tarayıcıda deneme (Playwright ister)
```

Kod düzeni ve kurallar [CLAUDE.md](CLAUDE.md) dosyasında, denge notları [docs/denge.md](docs/denge.md) dosyasında.

Üç boyutlu çizim için [three.js](https://threejs.org) kullanılır (MIT lisansı, `js/vendor/three.LICENSE`). Müzik ve ses kayıtları `ses/` klasöründedir.
