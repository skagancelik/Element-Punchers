// Dövüşçü bilgileri, bileşikler ve metinler. Buradaki her "gerçek" bilgi doğru olmak zorundadır.
(function (g) {
  const EP = (g.EP = g.EP || {});
  EP.order = ['H', 'He', 'C', 'O', 'Ne', 'Na', 'Cl', 'Fe'];

  // pal: gövde, koyu, açık, eldiven, ayakkabı. alt: izotop kostümü (iki oyuncu aynı dövüşçüyü seçerse)
  EP.info = {
    H:  { name: 'Hidrojen', z: 1, mass: '1,008', val: 1, style: 'En hızlı, vur kaç', line: 'Bir yerde duramaz. Tek elektronuyla kovalamaca oynar.', weak: 'Çok hafif, en uzağa o savrulur',
          pal: ['#ff8fb1', '#e2557f', '#ffd3e0', '#ffffff', '#ff5d6c'], alt: { name: 'Döteryum', sym: '²H', pal: ['#b79bff', '#7a56d8', '#e3d8ff', '#ffffff', '#5b3fc0'] },
          fact: 'Hidrojen evrendeki en bol elementtir. Yıldızlar onu helyuma dönüştürerek parlar.', win: 'Yetişemedin! Yetişemedin! Bir daha!' },
    He: { name: 'Helyum', z: 2, mass: '4,003', val: 2, style: 'Havadan oynayan kaçak', line: 'Soylu, kibirli ve cırtlak sesli bir balon.', weak: 'Vuruşları hafif, uçuşu sınırlı',
          pal: ['#ffd166', '#e79a1c', '#fff0bf', '#ffffff', '#5a3b8c'], alt: { name: 'Helyum-3', sym: '³He', pal: ['#7ee0c3', '#2aa58a', '#d6fff2', '#ffffff', '#27506b'] },
          fact: 'Helyum, Dünya’dan önce Güneş’in ışığında keşfedildi. Adı Yunanca güneş demek olan helios’tan gelir.', win: 'Ben avamla tepkimeye girmem.' },
    C:  { name: 'Karbon', z: 6, mass: '12,011', val: 4, style: 'Dengeli, her işi yapar', line: 'Kömürden elmasa, her duruma bir biçimi var.', weak: 'Hiçbir alanda en iyi değil',
          pal: ['#4a5068', '#2b2f42', '#8a93b5', '#ff5a5a', '#e23b3b'], alt: { name: 'Karbon-14', sym: '¹⁴C', pal: ['#8a6a4f', '#5b4230', '#c9a888', '#f4e3b2', '#b98a3c'] },
          fact: 'Kurşun kalemin ucu da elmas da saf karbondur. Tek fark atomların dizilişidir.', win: 'Baskı altında parlarım.' },
    O:  { name: 'Oksijen', z: 8, mass: '15,999', val: 6, style: 'Baskıcı saldırgan', line: 'Hep çift gezen, durmadan tartışan ikizler.', weak: 'Yaklaşmak zorunda, ıskalarsa açık kalır',
          pal: ['#7cc9ff', '#2f86dd', '#dff3ff', '#ffffff', '#2456b8'], alt: { name: 'Oksijen-18', sym: '¹⁸O', pal: ['#9fe3b0', '#3da765', '#e6ffe9', '#ffffff', '#1f7a4a'] },
          fact: 'Oksijen gazı renksizdir ama sıvılaşınca soluk mavi olur.', win: 'Ben kazandım! Hayır, ben kazandım!' },
    Ne: { name: 'Neon', z: 10, mass: '20,180', val: 8, style: 'Savunmacı, karşı atakçı', line: 'Hiçbir şeye tepki vermeyen havalı tabela.', weak: 'Enerji emmeden zayıf, yavaş',
          pal: ['#3a2350', '#1f1030', '#ff6a3d', '#ff8f5a', '#ff4d2e'], alt: { name: 'Neon-22', sym: '²²Ne', pal: ['#23404f', '#10232e', '#ff5470', '#ff8fa2', '#ff2e57'] },
          fact: 'Saf neon yalnızca kırmızı turuncu yanar. Başka renkli “neon” tabelalarda çoğunlukla başka gazlar ya da kaplamalar vardır.', win: '...havalıydı.' },
    Na: { name: 'Sodyum', z: 11, mass: '22,990', val: 1, style: 'Şarjlı patlayıcı', line: 'Tereyağı gibi yumuşak, sudan ödü kopuyor.', weak: 'Gardı çabuk kırılır, hava savarı yok',
          pal: ['#e6e3ef', '#a7a2bd', '#ffffff', '#ffc928', '#f29a1f'], alt: { name: 'Sodyum-22', sym: '²²Na', pal: ['#f3d9c4', '#c79a78', '#fff4ea', '#ff7f6a', '#d9503c'] },
          fact: 'Sodyum bıçakla kesilecek kadar yumuşak bir metaldir. Suya değmesin diye yağ içinde saklanır.', win: 'Kimse su getirmedi, değil mi?' },
    Cl: { name: 'Klor', z: 17, mass: '35,45', val: 7, style: 'Tuzakçı, alan kontrolü', line: 'Titiz, huysuz, yelpazesiyle ortalığı sisler.', weak: 'Üstüne zıplayana karşı savunmasız',
          pal: ['#c8e05a', '#86a828', '#f0fab4', '#ffffff', '#3f7d4e'], alt: { name: 'Klor-37', sym: '³⁷Cl', pal: ['#8fd6c0', '#3f9c84', '#dcfff4', '#ffffff', '#275f7a'] },
          fact: 'Klor adı Yunanca sarı yeşil demek olan chloros sözcüğünden gelir.', win: 'Tertemiz oldu. Seni sildim.' },
    Fe: { name: 'Demir', z: 26, mass: '55,845', val: 2, style: 'Ağır güreşçi', line: 'Eklemleri gıcırdayan bıyıklı halterci.', weak: 'Yavaş, uzaktan atışı yok',
          pal: ['#8e9bb0', '#5a667c', '#cfd9e8', '#c4562f', '#7a3b22'], alt: { name: 'Demir-57', sym: '⁵⁷Fe', pal: ['#b98a6a', '#7d553b', '#ecd0b8', '#4f7fb0', '#2b4c73'] },
          fact: 'Kanın kırmızı rengi, içinde demir bulunan hemoglobinden gelir.', win: 'Ağlatma beni, paslanırım.' },
  };

  // Dış kabuktaki elektron sayısı yalnızca görseldir. (Demir için en dıştaki 4s kabuğu: 2)

  // atoms: maskotun topları [simge, x, y, yarıçap]
  const cube = (a, b) => ({ cube: [a, b] });
  EP.compounds = {
    'C-H':  { f: 'CH₄', n: 'Metan', t: 'Doğal gazın büyük bölümü metandır. Mutfaktaki ocağın yakıtı bu ikilinin eseri.', atoms: [['H', -32, -18, 15], ['H', 32, -18, 15], ['H', -24, 28, 15], ['H', 24, 28, 15], ['C', 0, 0, 30]], hat: 'flame' },
    'C-O':  { f: 'CO₂', n: 'Karbondioksit', t: 'Gazozun kabarcıkları ve nefes verirken çıkardığın gaz karbondioksittir.', atoms: [['O', -36, 0, 22], ['O', 36, 0, 22], ['C', 0, 0, 27]], hat: 'soda' },
    'C-Cl': { f: 'CCl₄', n: 'Karbon tetraklorür', t: 'Eskiden yangın söndürücülerde kullanılırdı. Zehirli olduğu anlaşılınca bırakıldı.', atoms: [['Cl', -30, -18, 20], ['Cl', 30, -18, 20], ['Cl', -24, 26, 20], ['Cl', 24, 26, 20], ['C', 0, 0, 26]], hat: 'helmet' },
    'C-Na': { f: 'Na₂C₂', n: 'Sodyum karbür', t: 'İki karbon birbirine üç bağla tutunur, iki sodyum da onlara eşlik eder.', atoms: [['Na', -48, 0, 19], ['Na', 48, 0, 19], ['C', -17, 0, 23], ['C', 17, 0, 23]], hat: 'bow' },
    'C-Fe': { f: 'Fe₃C', n: 'Sementit', t: 'Çeliği sertleştiren şey, demirin içindeki az miktarda karbondur. Sementit çelikte bulunan çok sert bir bileşiktir.', atoms: [['Fe', -26, 14, 23], ['Fe', 26, 14, 23], ['Fe', 0, -26, 23], ['C', 0, 4, 20]], hat: 'helmet' },
    'H-O':  { f: 'H₂O', n: 'Su', t: 'İki hidrojen bir oksijen: su. Karışımları kendiliğinden patlamaz, tepkime için bir kıvılcım gerekir.', atoms: [['H', -28, 20, 16], ['H', 28, 20, 16], ['O', 0, 0, 30]], hat: 'drop' },
    'H-Cl': { f: 'HCl', n: 'Hidrojen klorür', t: 'Suda çözününce hidroklorik asit olur. Midendeki asit de budur.', atoms: [['H', -28, 6, 17], ['Cl', 8, 0, 31]], hat: 'bow' },
    'H-Na': { f: 'NaH', n: 'Sodyum hidrür', t: 'Bu bileşikte alışılmadık bir şey olur: hidrojen elektron verir değil, alır.', atoms: [['H', -28, 8, 18], ['Na', 8, 0, 30]], hat: 'umbrella' },
    'O-Cl': { f: 'ClO₂', n: 'Klor dioksit', t: 'Bazı şehirlerde içme suyunu mikroplardan arındırmak için kullanılır.', atoms: [['O', -30, 18, 21], ['O', 30, 18, 21], ['Cl', 0, -2, 28]], hat: 'drop' },
    'O-Na': { f: 'Na₂O₂', n: 'Sodyum peroksit', t: 'Sodyum bol oksijende yanınca en çok sodyum peroksit oluşur.', atoms: [['Na', -46, 6, 20], ['Na', 46, -6, 20], ['O', -16, 0, 23], ['O', 16, 0, 23]], hat: 'flame' },
    'O-Fe': { f: 'Fe₂O₃', n: 'Demir oksit (pas)', t: 'Pas yalnızca oksijenle değil, suyun da yardımıyla oluşur ve içinde su da tutar. Mars’ı kızıl yapan da demir oksitlerdir.', atoms: [['O', -40, 14, 17], ['O', 40, 14, 17], ['O', 0, -26, 17], ['Fe', -18, 4, 25], ['Fe', 18, 4, 25]], hat: 'planet' },
    'Na-Cl': { f: 'NaCl', n: 'Sofra tuzu', t: 'Tek başına suyla şiddetle tepkiyen bir metal ve zehirli bir gaz birleşince sofra tuzu olur.', ...cube('Na', 'Cl'), hat: 'shaker' },
    'Cl-Fe': { f: 'FeCl₃', n: 'Demir(III) klorür', t: 'Elektronik devre kartlarındaki bakır yollar bununla aşındırılarak çizilir.', atoms: [['Cl', -30, 16, 20], ['Cl', 30, 16, 20], ['Cl', 0, -30, 20], ['Fe', 0, 2, 25]], hat: 'bow' },
    'C-C':  { f: 'C', n: 'Elmas', t: 'Her karbon dört komşusuna bağlanınca bilinen en sert doğal maddelerden biri oluşur: elmas.', diamond: 1, hat: 'crown' },
    'H-H':  { f: 'H₂', n: 'Hidrojen gazı', t: 'İki hidrojen elektronlarını paylaşır ve en hafif gazı oluşturur.', atoms: [['H', -20, 0, 26], ['H', 20, 0, 26]], hat: 'bow' },
    'O-O':  { f: 'O₂', n: 'Oksijen gazı', t: 'Soluduğun havanın yaklaşık beşte biri bu ikizlerden oluşur.', atoms: [['O', -21, 0, 28], ['O', 21, 0, 28]], hat: 'crown' },
    'Cl-Cl': { f: 'Cl₂', n: 'Klor gazı', t: 'Klor da çift gezer. Gazı havadan yaklaşık iki buçuk kat ağırdır.', atoms: [['Cl', -21, 0, 28], ['Cl', 21, 0, 28]], hat: 'helmet' },
    'Na-Na': { f: 'Na', n: 'Sodyum metali', t: 'Metalde elektronlar tek bir atoma ait değildir, hepsi ortak bir denizde yüzer. Elektriği bu yüzden iletirler.', ...cube('Na', 'Na'), hat: 'umbrella' },
    'Fe-Fe': { f: 'Fe', n: 'Demir kristali', t: 'Demir atomları küp biçiminde düzenli dizilir. Dünya’nın çekirdeği de büyük ölçüde demirdir.', ...cube('Fe', 'Fe'), hat: 'crown' },
  };
  // Olağan koşullarda bileşik yapmayan eşleşmeler
  EP.noReaction = {
    'H-He': 'Evrende oluşan ilk moleküler iyonun helyum hidrür olduğu düşünülür. Ama olağan koşullarda bu ikili kalıcı bir bileşik kurmaz.',
    'He-He': 'Helyum atomları birbirine bile neredeyse hiç tutunmaz. Bu yüzden helyum ancak eksi 269 derecede sıvılaşır.',
    'He-C': 'Bilim insanları bir helyum atomunu C₆₀ topunun içine hapsetmeyi başardı. Bağ kurmadılar, helyum yalnızca içeride oturuyor.',
    'He-O': 'Derin dalış yapanlar oksijeni helyumla karıştırıp solur. İkisi tepkimeye girmediği için bu güvenle yapılabilir.',
    'He-Ne': 'Helyum ve neon bileşik kurmaz ama birlikte kırmızı ışık veren ünlü bir lazer yapar.',
    'He-Na': 'Bu ikili ancak Dünya’nın derinliklerindeki kadar büyük bir basınçta bileşik oluşturabildi. Ringde o basınç yok.',
    'He-Cl': 'Klor elektron almaya bayılır ama helyum elektronlarını bütün elementlerden daha sıkı tutar.',
    'He-Fe': 'Metal boru ve tanklarda sızıntı aramak için helyum kullanılır. Küçüktür, kaçar ve metale zarar vermez.',
    'C-Ne': 'Neon da C₆₀ topunun içine hapsedilebilir, ama karbona bağlanmaz.',
    'H-Ne': 'Elektrik verilen tüpte neon kırmızı turuncu, hidrojen ise pembemsi mor parlar.',
    'O-Ne': 'İkisi de havada var. Havanın yaklaşık yüzde 21’i oksijen, neon ise yüz binde 2 kadar.',
    'Ne-Ne': 'Neonun dış kabuğu sekiz elektronla doludur. Kimseye ihtiyacı yok, kendine bile.',
    'Ne-Na': 'Sodyum bir elektronunu verince neonla aynı elektron dizilişine kavuşur. Aslında herkes biraz neon olmak ister.',
    'Ne-Cl': 'Klor bir elektron daha bulsa kabuğu soy gazlar gibi dolacak. Neon ise vermeye hiç niyetli değil.',
    'Ne-Fe': 'Neon da demir de büyük yıldızların içinde oluşur. Demir, bu zincirin son duraklarındandır.',
    'H-Fe': 'Demir, hidrojenle azotu amonyağa çeviren büyük tesislerde yardımcı olarak kullanılır. Ama hidrojenle olağan koşullarda kararlı bir bileşik kurmaz.',
    'Na-Fe': 'Sodyum ile demir birbirine neredeyse hiç karışmaz. Bu yüzden sıvı sodyum çelik borularda taşınabilir.',
  };
  EP.pair = function (a, b) {
    for (const k of [a + '-' + b, b + '-' + a]) {
      if (EP.compounds[k]) return { key: k, c: EP.compounds[k] };
      if (EP.noReaction[k]) return { key: k, no: EP.noReaction[k] };
    }
    return null;
  };

  EP.spiker = {
    intro: ['Deney başlıyor. Gözlükleri takın.', 'Bu bir bilimsel çalışmadır. Sanırım.', 'Denekler hazır, sigorta hazır değil.', 'Not alın, sınavda çıkmayacak.'],
    ko: ['Deney kontrolümüzden çıktı.', 'Bu sonuç hiçbir dergide yayımlanamaz.', 'Sonuçlar beklenenden daha gürültülü.', 'Lütfen bunu evde denemeyin.'],
    noble: ['Soy gazlar yine işbirliğini reddetti.', 'Tepkime bekledik, tepkime gelmedi.'],
    react: ['Ve bir molekül doğdu!', 'Bağ kuruldu, gözlerim doldu.', 'Kimya işte tam olarak bu.'],
    time: ['Süre bitti. Deney tüpleri de.'],
  };
})(globalThis);
// Hamle açıklamaları: [ne yapar, dayandığı gerçek]
(function (g) {
  g.EP.slots = { sig: ['Yumruk', 'Tekme'], anti: ['Aşağı', 'Yumruk', 'Tekme'], bond: ['Element', 'Yumruk'], move: ['Element', 'Tekme'], super: ['Yumruk', 'Tekme', 'Element'] };
  g.EP.moveText = {
    C: { sig: ['Düz giden top atar.', 'C₆₀ molekülü futbol topu biçimindedir.'], anti: ['Zıplayanı düşüren sert yumruk.', 'Elmas en sert doğal maddelerden biridir.'], bond: ['Dört koluyla yakalar, dört kez vurur.', 'Karbon genellikle dört bağ kurar.'], move: ['Yerde kayarak çelme takar.', 'Grafitin katmanları birbirinin üstünde kayar, kurşun kalem bu sayede yazar.'], super: ['Vuruşları ucu ucuna eklenen uzun kombo.', 'Karbon atomları çok uzun zincirler kurabilir.'] },
    H: { sig: ['Küçük ve çok hızlı atış.', 'En yaygın hidrojenin çekirdeği tek bir protondur.'], anti: ['Başının üstünde küçük patlama. Yerde kısa süre alev bırakır.', 'Hidrojen alevle temasta “pat” diye yanar.'], bond: ['Çok hızlı, kısa tutma.', 'Hidrojen genellikle tek bağ kurar.'], move: ['Yerde ileri fırlar.', 'Sıvı hidrojen roket yakıtıdır.'], super: ['Kopyasıyla çarpışıp minik bir güneş yapar.', 'Yıldızlarda hidrojen çekirdekleri birleşip helyuma dönüşür.'] },
    O: { sig: ['Hızlı hava küresi fırlatır.', 'Havanın yaklaşık beşte biri oksijendir.'], anti: ['Yukarı üfler. Yakında alev varsa sütun yükselir.', 'Oksijen kendisi yanmaz, yanmayı besler.'], bond: ['Yakalayıp iki elektron kapar.', 'Oksijenin dış kabuğunun dolmasına iki elektron eksiktir.'], move: ['İkizler art arda dalar.', 'Havadaki oksijen çift atomludur: O₂.'], super: ['Üçüncü kardeş gelir. Bir süre güçlenir ve ışınları emer.', 'Ozon üç oksijen atomudur ve morötesi ışığı emer.'] },
    Cl: { sig: ['Yerde kalan bulut. İçinde duran can kaybeder.', 'Klor sarı yeşil, zehirli ve havadan ağır bir gazdır.'], bond: ['Kısa menzilli tutma, bir elektron kapar.', 'Klorun dış kabuğunun dolmasına tek elektron eksiktir.'], move: ['Rakibi iter, yerdeki bulutları ileri sürer.', 'Gazlar hava akımıyla taşınır.'], super: ['Rakibin rengini soldurur, bir süre barı dolmaz.', 'Çamaşır suyu ağartıcı gücünü bir klor bileşiğinden alır.'] },
    Na: { sig: ['Tut ve bırak: ekran boyunca fırlar.', 'Sodyum lambası sarı ışık verir.'], bond: ['Tut ve bırak: tek elektronunu fırlatır.', 'Sodyum dış kabuğundaki tek elektronu kolayca verir.'], move: ['Ayağının altındaki patlamayla sıçrar.', 'Sodyum suya değince şiddetle tepkir.'], super: ['Ortalığı su basar, Sodyum patlar. Kendi canı da biraz gider.', 'Sodyum suyla tepkiyince hidrojen gazı çıkar ve tutuşabilir.'] },
    Fe: { sig: ['Yavaş ama darbe yese de durmayan yumruk.', 'Demir yoğun ve ağır bir metaldir.'], anti: ['Yukarı kafa atar.', 'Dünya’nın çekirdeği büyük ölçüde demirdir.'], bond: ['Rakibi uzaktan çekip yakalar.', 'Demir mıknatıslanabilir. Herkesi çekmesi oyun kuralıdır.'], move: ['Kendini döver, kısa süre zırhlanır.', 'Demir dövülerek sertleştirilebilir.'], super: ['Gökten rakibin üstüne düşer.', 'Bazı göktaşları büyük ölçüde demirdir.'] },
    He: { sig: ['Süzülen balon. Değerse rakip bir süre zayıf vurur.', 'Helyum sesin tınısını değiştirir. Zayıflatması oyun kuralıdır.'], bond: ['Rakibi balona bağlayıp yukarı yollar.', 'Helyum balonu havada yükselir.'], move: ['Havalanır ve yön değiştirir. Havada da kullanılır.', 'Helyum havadan hafiftir.'], super: ['Sıvıya dönüşür, rakibin içinden kayar ve tutulamaz.', 'Eksi 271 derecenin altında sıvı helyum sürtünmesiz akar.'] },
    Ne: { sig: ['Anında ulaşan ince ışın.', 'Helyum neon lazeri kırmızı ışık verir.'], anti: ['Yukarı doğru ışın.', 'Neon tüpü kırmızı turuncu ışır.'], bond: ['Gelen vuruşu emer ve parlar. Enerji zamanla söner.', 'Enerji alan atom uyarılır, sonra bunu ışık olarak geri verir.'], move: ['Söner, birkaç adım ötede yanar. Geri tuşuyla geriye gider.', 'Tabelalardan esinlenen bir oyun kuralıdır.'], super: ['Emdiği enerjiyi dev ışın yapar. Ne kadar emdiyse o kadar güçlü.', 'Uyarılmış atomlar enerjilerini ışık olarak salar.'] },
  };
})(globalThis);
