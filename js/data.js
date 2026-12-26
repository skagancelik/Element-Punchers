// Dövüşçü bilgileri, bileşikler ve metinler. Buradaki her "gerçek" bilgi doğru olmak zorundadır.
(function (g) {
  const EP = (g.EP = g.EP || {});
  EP.order = ['H', 'He', 'C', 'O', 'Ne', 'Na', 'Cl', 'Fe'];

  // val: dış kabuktaki elektron sayısı, dövüşçünün çevresinde döner (Demir için 4s kabuğu: 2)
  // pw: seçim ekranındaki hız, güç, menzil ve gard göstergeleri. alt: iki oyuncu aynı dövüşçüyü seçerse izotopu
  EP.info = {
    H: { name: 'Hidrojen', z: 1, mass: '1,008', val: 1, title: 'Hayalet', style: 'Hızlı, vur kaç', line: 'Gördüğünde vurmuştur.', weak: 'En uzağa o savrulur', pw: [5, 3, 3, 1], win: 'Yavaştın.', alt: { name: 'Döteryum', sym: '²H' } },
    He: { name: 'Helyum', z: 2, mass: '4,003', val: 2, title: 'Göksel Keşiş', style: 'Havadan oynar', line: 'Kimseye bağlanmaz, kimseye boyun eğmez.', weak: 'Vuruşları hafif, uçuşu sınırlı', pw: [4, 2, 3, 2], win: 'Yerçekimi seninle kalsın.', alt: { name: 'Helyum-3', sym: '³He' } },
    C: { name: 'Karbon', z: 6, mass: '12,011', val: 4, title: 'Elmas Yumruk', style: 'Dengeli, her işi yapar', line: 'Baskı arttıkça sertleşir.', weak: 'Hiçbir alanda en iyi değil', pw: [3, 3, 3, 3], win: 'Baskı beni elmas yaptı.', alt: { name: 'Karbon-14', sym: '¹⁴C' } },
    O: { name: 'Oksijen', z: 8, mass: '15,999', val: 6, title: 'Fırtına Ustası', style: 'Baskıcı saldırgan', line: 'Nefes almak bile onun izniyle.', weak: 'Yaklaşmak zorunda, ıskalarsa açık kalır', pw: [4, 4, 2, 2], win: 'Nefesin kesildi.', alt: { name: 'Oksijen-18', sym: '¹⁸O' } },
    Ne: { name: 'Neon', z: 10, mass: '20,180', val: 8, title: 'Gece Bekçisi', style: 'Savunmacı, karşı atakçı', line: 'Vurduğun her darbeyi ışığa çevirir.', weak: 'Enerji emmeden zayıf, yavaş', pw: [2, 3, 5, 4], win: 'Işıklar söndü.', alt: { name: 'Neon-22', sym: '²²Ne' } },
    Na: { name: 'Sodyum', z: 11, mass: '22,990', val: 1, title: 'Fitili Yanan', style: 'Şarjlı patlayıcı', line: 'Bir kıvılcım uzağında.', weak: 'Gardı çabuk kırılır, hava savarı yok', pw: [3, 5, 3, 1], win: 'Beni kızdırmayacaktın.', alt: { name: 'Sodyum-22', sym: '²²Na' } },
    Cl: { name: 'Klor', z: 17, mass: '35,45', val: 7, title: 'Zehirli Sis', style: 'Tuzakçı, alan kontrolü', line: 'Alanı alır, sonra nefesini.', weak: 'Üstüne zıplayana karşı savunmasız', pw: [2, 3, 4, 3], win: 'Derin nefes al.', alt: { name: 'Klor-37', sym: '³⁷Cl' } },
    Fe: { name: 'Demir', z: 26, mass: '55,845', val: 2, title: 'Savaş Lordu', style: 'Ağır güreşçi', line: 'Darbe yer, durmaz.', weak: 'Yavaş, uzaktan atışı yok', pw: [1, 5, 1, 5], win: 'Kırılan sen oldun.', alt: { name: 'Demir-57', sym: '⁵⁷Fe' } },
  };

  // Maçı bitiren Element hamlesinde kurulan bileşik: [formül, ad]
  EP.compounds = {
    'C-H': { f: 'CH₄', n: 'Metan' },
    'C-O': { f: 'CO₂', n: 'Karbondioksit' },
    'C-Cl': { f: 'CCl₄', n: 'Karbon tetraklorür' },
    'C-Na': { f: 'Na₂C₂', n: 'Sodyum karbür' },
    'C-Fe': { f: 'Fe₃C', n: 'Sementit' },
    'H-O': { f: 'H₂O', n: 'Su' },
    'H-Cl': { f: 'HCl', n: 'Hidrojen klorür' },
    'H-Na': { f: 'NaH', n: 'Sodyum hidrür' },
    'O-Cl': { f: 'ClO₂', n: 'Klor dioksit' },
    'O-Na': { f: 'Na₂O₂', n: 'Sodyum peroksit' },
    'O-Fe': { f: 'Fe₂O₃', n: 'Demir oksit (pas)' },
    'Na-Cl': { f: 'NaCl', n: 'Sofra tuzu' },
    'Cl-Fe': { f: 'FeCl₃', n: 'Demir(III) klorür' },
    'C-C': { f: 'C', n: 'Elmas' },
    'H-H': { f: 'H₂', n: 'Hidrojen gazı' },
    'O-O': { f: 'O₂', n: 'Oksijen gazı' },
    'Cl-Cl': { f: 'Cl₂', n: 'Klor gazı' },
    'Na-Na': { f: 'Na', n: 'Sodyum metali' },
    'Fe-Fe': { f: 'Fe', n: 'Demir kristali' },
  };
  // Olağan koşullarda kararlı bileşik yapmayan eşleşmeler
  EP.noReaction = ['H-He', 'He-He', 'He-C', 'He-O', 'He-Ne', 'He-Na', 'He-Cl', 'He-Fe', 'C-Ne', 'H-Ne', 'O-Ne', 'Ne-Ne', 'Ne-Na', 'Ne-Cl', 'Ne-Fe', 'H-Fe', 'Na-Fe'];
  EP.pair = function (a, b) {
    for (const k of [a + '-' + b, b + '-' + a]) {
      if (EP.compounds[k]) return { key: k, c: EP.compounds[k] };
      if (EP.noReaction.includes(k)) return { key: k, c: null };
    }
    return null;
  };
})(globalThis);
// Hamle açıklamaları: [ne yapar, dayandığı gerçek]
(function (g) {
  g.EP.moveText = {
    C: { sig: ['Yerde seke seke giden ağır bir küre fırlatır.', 'C₆₀ molekülü 60 karbon atomundan oluşan içi boş bir küredir.'], anti: ['Zıplayanı havada karşılayan sert aparkat.', 'Elmas en sert doğal maddelerden biridir.'], bond: ['Üç diz vurur, sonra omzunun üstünden arkasına fırlatır.', 'Karbon genellikle dört bağ kurar.'], move: ['Yerde kayarak çelme takar.', 'Grafitin katmanları birbirinin üstünde kayar, kurşun kalem bu sayede yazar.'], super: ['Vuruşları ucu ucuna eklenen uzun kombo.', 'Karbon atomları çok uzun zincirler kurabilir.'] },
    H: { sig: ['Peş peşe üç küçük ve çok hızlı atış.', 'En yaygın hidrojenin çekirdeği tek bir protondur.'], anti: ['Geriye takla atarak tekmeler, başının üstünde alev patlar. Yerde kısa süre alev bırakır.', 'Hidrojen havada kolayca tutuşur.'], bond: ['Rakibi kaptığı gibi roket gibi uçurur ve fırlatır.', 'Hidrojen genellikle tek bağ kurar.'], move: ['Yere paralel uçan tekme. Havada basılırsa aşağı dalar.', 'Sıvı hidrojen roket yakıtıdır.'], super: ['İki protonu çarpıştırıp bir güneş doğurur.', 'Yıldızlarda hidrojen çekirdekleri birleşip helyuma dönüşür.'] },
    O: { sig: ['Yerde ilerleyen, rakibi havaya kaldıran hortum.', 'Havanın yaklaşık beşte biri oksijendir.'], anti: ['Yukarı üfler. Yakında alev varsa sütun yükselir.', 'Oksijen kendisi yanmaz, yanmayı besler.'], bond: ['Rakibi çevresinde döndürüp savurur, iki elektron kapar.', 'Oksijenin dış kabuğunun dolmasına iki elektron eksiktir.'], move: ['Dönerek art arda iki tekme atar.', 'Havadaki oksijen çift atomludur: O₂.'], super: ['Üçüncü atomu alır. Bir süre güçlenir ve ışınların gücünü yarıya indirir.', 'Ozon üç oksijen atomudur ve morötesi ışığı emer.'] },
    Cl: { sig: ['Yerde kalan bulut. İçinde duran can kaybeder.', 'Klor sarı yeşil, zehirli ve havadan ağır bir gazdır.'], bond: ['Tek eliyle havaya kaldırıp gazın içinde tutar, bir elektron kapar.', 'Klorun dış kabuğunun dolmasına tek elektron eksiktir.'], move: ['Rakibi iter, yerdeki bulutları ileri sürer.', 'Gazlar hava akımıyla taşınır.'], super: ['Rakibin rengini soldurur, bir süre barı dolmaz.', 'Çamaşır suyu ağartıcı gücünü bir klor bileşiğinden alır.'] },
    Na: { sig: ['Tut ve bırak: ekran boyunca fırlar.', 'Sodyum lambası sarı ışık verir.'], bond: ['Tut ve bırak: yere değince patlayan bomba. Tuttukça uzağa düşer.', 'Sodyum bıçakla kesilecek kadar yumuşak, gümüş renkli bir metaldir.'], move: ['Ayağının altındaki patlamayla öne takla atar.', 'Sodyum suya değince şiddetle tepkir.'], super: ['Ortalığı su basar, Sodyum patlar. Kendi canı da biraz gider.', 'Sodyum suyla tepkiyince hidrojen gazı çıkar ve tutuşabilir.'] },
    Fe: { sig: ['Yavaş ama darbe yese de durmayan yumruk.', 'Demir yoğun ve ağır bir metaldir.'], anti: ['Yukarı kafa atar.', 'Dünya’nın çekirdeği büyük ölçüde demirdir.'], bond: ['Kancalı zincir fırlatır, rakibi çeker, başının üstünden yere çalar.', 'Demir mıknatıslanabilir. Herkesi çekmesi oyun kuralıdır.'], move: ['Kendini döver, kısa süre zırhlanır.', 'Demir dövülerek sertleştirilebilir.'], super: ['Gökten rakibin üstüne düşer.', 'Bazı göktaşları büyük ölçüde demirdir.'] },
    He: { sig: ['Yavaş süzülen küre. Rakibi içine alıp yükseltir, sonra bir süre zayıf vurdurur.', 'Helyum havadan çok daha hafiftir. Zayıflatması oyun kuralıdır.'], bond: ['Rakibi alıp göğe çıkarır, baş aşağı yere iner.', 'Helyum dolu balon havada yükselir.'], move: ['Havalanır ve yön değiştirir. Havada da kullanılır.', 'Helyum havadan hafiftir.'], super: ['Sıvıya dönüşür, rakibin içinden kayar ve tutulamaz.', 'Eksi 271 derecenin altında sıvı helyum sürtünmesiz akar.'] },
    Ne: { sig: ['Anında ulaşan ince ışın.', 'Helyum neon lazeri kırmızı ışık verir.'], anti: ['Yukarı doğru ışın.', 'Neon tüpü kırmızı turuncu ışır.'], bond: ['Gelen vuruşu emer ve parlar. Enerji zamanla söner.', 'Enerji alan atom uyarılır, sonra bunu ışık olarak geri verir.'], move: ['Söner, birkaç adım ötede yanar. Geri tuşuyla geriye gider.', 'Tabelalardan esinlenen bir oyun kuralıdır.'], super: ['Emdiği enerjiyi dev ışın yapar. Ne kadar emdiyse o kadar güçlü.', 'Uyarılmış atomlar enerjilerini ışık olarak salar.'] },
  };
})(globalThis);
