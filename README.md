# Element Punchers

Periyodik tablodaki elementlerin dövüştüğü, Street Fighter tarzı 2B oyun. Sekiz dövüşçü, üç arena, bilgisayara karşı, turnuva ve iki kişilik mod var.

## Oynamak

`index.html` dosyasını tarayıcıda aç. Kurulum ya da derleme gerekmez.

| | 1. oyuncu | 2. oyuncu |
|---|---|---|
| Hareket | W A S D | Ok tuşları |
| Yumruk, Tekme, Element | F, G, H | J, K, L |
| Süper | R ya da Boşluk | U |
| Durdur | Esc | Esc |

Tek başına oynarken iki tuş takımı da çalışır. Oyun kolu ve telefonda dokunmatik tuşlar da desteklenir.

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
