# Mekanlar

Dört mekan gerçek yerlerin fotoğraflarına bakılarak yapıldı. Fotoğraflar yalnızca bakmak için kullanıldı, oyunda yer almaz. Oyundaki manzara, zemin ve seyirciler yapay zekayla üretilmiş görsellerdir. Seyirciler gerçek kişiler değildir.

| Mekan | Neye bakıldı | Sahnede ne var |
| --- | --- | --- |
| Kapadokya | [Göreme](https://en.wikipedia.org/wiki/Göreme), [Kapadokya](https://en.wikipedia.org/wiki/Cappadocia), [Uçhisar](https://en.wikipedia.org/wiki/Uçhisar) | peribacaları, kaya evler, balonlar, taş teras |
| Pamukkale | [Pamukkale](https://en.wikipedia.org/wiki/Pamukkale) | traverten basamakları, turkuaz havuzlar, Hierapolis kalıntıları |
| İstanbul Boğazı | [Ortaköy Camii](https://en.wikipedia.org/wiki/Ortaköy_Mosque) | cami, köprü, ıslak rıhtım, demir korkuluk |
| Efes | [Celsus Kütüphanesi](https://en.wikipedia.org/wiki/Library_of_Celsus) | kütüphane cephesi, kemerli kapı, mermer yol |

## Yeniden üretmek

1. Kaynak görseller ve istemler proje dosyalarında, `gorseller/mekanlar/` ve `gorseller/kalabalik/` klasörlerindedir.
2. `tools/mekan.py` dosyasının başındaki adlarla tek bir klasöre konur: `<ad>.png` manzara, `z-<ad>.png` zemin, `s-<ad>-1.png` ve `s-<ad>-2.png` seyirci, `p-<ad>.png` eşya.
3. `python3 tools/mekan.py <klasör>` çalıştırılır, `js/mekan/<ad>.js` dosyalarını yazar.
4. Yerleşim ve renk `js/mekanlar.js` içindedir. Dövüşçünün arka plandan ayrıldığına ekran görüntüsünde bakılır.
