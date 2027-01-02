// Dövüşçü bilgileri ve metinler. Buradaki her "gerçek" bilgi doğru olmak zorundadır.
(function (g) {
  const EP = (g.EP = g.EP || {});
  EP.ad = ['Gem', 'Punchers']; // oyunun adı: başlık, sekme ve yükleme ekranı buradan okur
  EP.order = ['H', 'He', 'C', 'O', 'Ne', 'Na', 'Cl', 'Fe'];

  // Anahtarlar (H, He, C...) oyunun ilk temasından kalan iç kimliklerdir, dosya adları da onları kullanır. Ekranda hiç görünmez
  // f: formülü, formülü olmayan taşta ne olduğu. pw: seçim ekranındaki hız, güç, menzil ve gard göstergeleri. alt: iki oyuncu aynı dövüşçüyü seçerse taşın başka bir çeşidi
  EP.info = {
    H: { name: 'Turmalin', f: 'Bor silikat', title: 'Canlı Akım', style: 'Hızlı, vur kaç', weak: 'En uzağa o savrulur', pw: [5, 3, 3, 1], win: 'Yavaştın.', alt: 'Karpuz Turmalin' },
    He: { name: 'Kehribar', f: 'Fosil reçine', title: 'Orman Keşişi', style: 'Havadan oynar', weak: 'Vuruşları hafif, uçuşu sınırlı', pw: [4, 2, 3, 2], win: 'Yerçekimi seninle kalsın.', alt: 'Mavi Kehribar' },
    C: { name: 'Elmas', f: 'C', title: 'Kusursuz Yumruk', style: 'Dengeli, her işi yapar', weak: 'Hiçbir alanda en iyi değil', pw: [3, 3, 3, 3], win: 'Beni baskı elmas yaptı.', alt: 'Kara Elmas' },
    O: { name: 'Akuamarin', f: 'Be₃Al₂Si₆O₁₈', title: 'Dalga Ustası', style: 'Baskıcı saldırgan', weak: 'Yaklaşmak zorunda, ıskalarsa açık kalır', pw: [4, 4, 2, 2], win: 'Akıntıya karşı yüzdün.', alt: 'Santa Maria' },
    Ne: { name: 'Obsidyen', f: 'Volkan camı', title: 'Gece Bekçisi', style: 'Savunmacı, karşı atakçı', weak: 'Karşılama yapmadan süperi zayıf, yavaş', pw: [2, 3, 5, 4], win: 'Kenarıma fazla yaklaştın.', alt: 'Altın Obsidyen' },
    Na: { name: 'Pirit', f: 'FeS₂', title: 'Fitili Yanan', style: 'Şarjlı patlayıcı', weak: 'Gardı çabuk kırılır', pw: [3, 5, 3, 1], win: 'Bir kıvılcım yetti.', alt: 'Pirit Güneşi' },
    Cl: { name: 'Zümrüt', f: 'Be₃Al₂Si₆O₁₈', title: 'Bahçenin Sahibi', style: 'Tuzakçı, alan kontrolü', weak: 'Yavaş, dibine girilince zorlanır', pw: [2, 3, 4, 3], win: 'Bahçemde yolunu kaybettin.', alt: 'Trapiş Zümrüt' },
    Fe: { name: 'Manyetit', f: 'Fe₃O₄', title: 'Savaş Lordu', style: 'Ağır güreşçi', weak: 'Yavaş, attığı cevher dönene dek yenisini atamaz', pw: [1, 5, 1, 5], win: 'Benden uzak duramazsın.', alt: 'Mıknatıs Taşı' },
  };

  // Hikayeler kurgudur, atış (sig) ve hikaye hareketi (move) onlardan gelir. İçlerindeki taş bilgisi doğru olmalı
  const hikaye = {
    C: 'Yerin yüz elli kilometre altında, kimsenin görmediği bir basınçta büyüdü. Bir yanardağ onu yukarı taşıdığında tek bildiği şey çarpıp yoluna devam etmekti. Fırlattığı elmas bu yüzden hiç durmadan seker, kendisi de en dar aralıktan kayarak geçer.',
    H: 'Fırtınanın hiç dinmediği bir yaylada büyüdü. Koştukça ısınır, ısındıkça elektriklenir. Biriken yükü ya parmaklarından üç kısa atışla bırakır ya da bütün gövdesiyle yıldırım gibi uçar.',
    O: 'Teknesi battığında denizle üç gün boğuştu, sonunda onunla dövüşmeyi değil birlikte dönmeyi öğrendi. Şimdi karada bile bir hortum çağırabilir, tekmeleri de akıntı gibi ardı ardına gelir.',
    Cl: 'Haritalardan silinmiş bir bahçenin son bekçisi. Davetsiz gelenin ayağının altından kristaller çıkarır, kalmakta direneni kıymıklarla kapıya kadar sürer.',
    Na: 'Krallara altın diye satıldı, anlaşılınca kapının önüne kondu. O günden beri değerini parıltısıyla değil kıvılcımıyla kanıtlıyor: ya küpünü patlatır ya da kendini ateşler.',
    Fe: 'Kaybolan kervanlara yol gösteren bir demirciydi. Elinden çıkan hiçbir şey kaybolmaz, attığı cevher bile dönüp avucunu bulur. Yumruğunu indirdiğinde ise örs susar.',
    He: 'Bir ormanın altında milyonlarca yıl uyudu. Uyandığında acelesi kalmamıştı: reçinesi rakibini ağır ağır içine alır, yaktığı tütsü de onu kendi uykusuna çeker.',
    Ne: 'Bir yanardağın eteğinde, lavın bir gecede cama döndüğü yerde doğdu. Kara aynasında kendini değil gideceği yeri görür, o aynaya bakan rakibi ise nerede olduğunu unutur. Bıçakları sen görmeden ulaşır.',
  };
  for (const k in hikaye) EP.info[k].hikaye = hikaye[k];

  // Herkesin yapabildikleri: [ad, tuş takımı, açıklama]. tuş: main.js içindeki tusAdi çözer
  EP.herkes = [
    ['Çapraz atış', ['hava', 'sig'], 'Zıplarken atışını aşağı doğru yollar.'],
    ['Çapraz dalış', ['hava', 'E'], 'Zıplarken rakibin üstüne dalar, vurunca geri seker.'],
    ['Havada kapma', ['hava', 'bond'], 'Zıplayan ya da havaya kalkmış rakibi yakalar, yere çalar.'],
    ['Karşılama', ['tut'], 'Tam zamanında bas: yumruk ve tekmenin sahibini arkana savurur, atışı geri yollar. Yukarı ya da aşağı basılı tutarsan atış o yöne gider. Tutuşa ve süpere karşı işe yaramaz.'],
    ['Tepesine çıkma', [], 'Zıplayıp rakibin tam üstüne in, omuzlarında durursun. Vurursan basıp sıçrar, Tutuşa basarsan bacaklarınla fırlatırsın.'],
    ['Bar baskını', [], 'Rakibin tepesindeyken yukarı bas: üstteki can barını yerinden sökersin, tek elinle asılır, öbürüyle yumruklayıp canını kırarsın. Raunt başına bir kez, bitirici vuruş olmaz. Aşağı basarsan inersin. Asılan sen değilsen zıplayıp vur ya da sağa sola basarak barı sars.'],
    ['Tependekini yakalama', ['bond'], 'Rakip üstüne çıktıysa ayak bileğinden tutup yere çalarsın.'],
  ];

  // Hamle açıklamaları: [ne yapar, dayandığı gerçek]
  EP.moveText = {
    C: { sig: ['Yerde seke seke giden ağır bir elmas fırlatır.', 'Elmas doğada çoğu zaman sekiz yüzlü kristaller halinde bulunur.'], anti: ['Zıplayanı havada karşılayan sert aparkat.', 'Elmas en sert doğal maddelerden biridir.'], bond: ['Üç diz vurur, sonra omzunun üstünden arkasına fırlatır.', 'Elmasta her karbon atomu dört komşusuna bağlıdır.'], move: ['Yerde kayarak çelme takar.', 'Elmas çok serttir ama belli yönlerde düzgünce yarılabilir.'], super: ['Vuruşları ucu ucuna eklenen uzun kombo.', 'Yuvarlak pırlanta kesiminde 57 ya da 58 yüz bulunur.'] },
    H: { sig: ['Peş peşe üç küçük ve çok hızlı atış.', 'Turmalin ısınınca elektriklenir, bir ucu artı, öbür ucu eksi yüklenir.'], anti: ['Geriye takla atarak tekmeler, başının üstünde yük patlar. Yerde kısa süre elektrik bırakır.', 'Turmalin sıkıştırılınca da elektriklenir.'], bond: ['Rakibi kaptığı gibi uçurur ve fırlatır.', 'Isınan turmalin külü kendine çeker, bu yüzden Hollanda’da ona kül çeken denirdi.'], move: ['Yere paralel uçan tekme. Havada basılırsa aşağı dalar.', 'Pembe turmalinin rengi çoğunlukla manganezden gelir.'], super: ['İki zıt yükü çarpıştırıp dev bir elektrik küresi patlatır.', 'Karpuz turmalinin içi pembe, dışı yeşildir.'] },
    O: { sig: ['Yerde ilerleyen, rakibi havaya kaldıran su hortumu.', 'Akuamarinin adı Latincede deniz suyu demektir.'], anti: ['Yerden su fışkırtır. Yakında elektrik varsa sütun yükselir.', 'Akuamarinin mavisi içindeki az miktarda demirden gelir.'], bond: ['Rakibi çevresinde döndürüp savurur, süper barı dolar.', 'Akuamarin çoğu zaman altı köşeli uzun kristaller halinde büyür.'], move: ['Dönerek art arda iki tekme atar.', 'Akuamarin ile zümrüt aynı mineralin, berilin iki çeşididir.'], super: ['Kendini su küresiyle sarar. Bir süre güçlenir ve ışınların gücünü yarıya indirir.', 'Denizcilerin akuamarini uğur diye taşıdığı anlatılır. Bu bir inanıştır.'] },
    Cl: { sig: ['Yerden kristaller çıkarır. İçinde duran can kaybeder.', 'Zümrütün içindeki izlere mücevherciler bahçe der.'], anti: ['Ayağının altından yükselen kristallerle havaya çıkar, üstüne zıplayanı düşürür.', 'Zümrüt altı köşeli, uzun kristaller halinde büyür.'], bond: ['Tek eliyle boğazından kaldırıp tutar, süper barı dolar.', 'Zümrüt yeşilini az miktarda krom ya da vanadyumdan alır.'], move: ['Keskin kıymıklar savurup rakibi iter, yerdeki kristalleri ileri sürer.', 'Zümrüt serttir ama içindeki çatlaklar yüzünden kolay kırılabilir.'], super: ['Rakibi yeşil ışıkla mühürler, bir süre barı dolmaz.', 'Köşeleri kesik basamaklı kesime zümrüt kesim denir. Kesik köşeler taşı kırılmaktan korur.'] },
    Na: { sig: ['Tut ve bırak: yere değince patlayan küp. Tuttukça uzağa düşer.', 'Pirit çoğu zaman düzgün küpler halinde büyür.'], anti: ['Ayağının altındaki patlamayla yükselip öne takla atar.', 'Pirit adı Yunancada ateş anlamına gelen sözcükten gelir.'], bond: ['Rakibin göğsüne bir kıvılcım bırakır, geri sıçrar, kıvılcım patlar.', 'İnsanlar tarih öncesinden beri piritin kıvılcımıyla ateş yaktı.'], move: ['Tut ve bırak: ekran boyunca fırlar.', 'Pirit çeliğe vurulunca kıvılcım çıkarır.'], super: ['Biriktirdiği bütün kıvılcımları patlatır. Kendi canı da biraz gider.', 'Rengi altını andırdığı için pirite aptal altını denir.'] },
    Fe: { sig: ['İri bir cevher parçası fırlatır, mıknatıs gücüyle eline geri çeker. Dönerken de vurur.', 'İlk pusulalar mıknatıs taşından yapıldı.'], anti: ['Yukarı kafa atar.', 'Her mıknatısın bir kuzey, bir güney kutbu vardır.'], bond: ['Kancalı zincir fırlatır, rakibi çeker, başının üstünden yere çalar.', 'Bazı manyetit parçaları doğal mıknatıstır. Herkesi çekmesi oyun kuralıdır.'], move: ['Yavaş ama darbe yese de durmayan yumruk.', 'Manyetit bir demir oksittir ve önemli demir cevherlerindendir.'], super: ['Gökten rakibin üstüne düşer.', 'Göktaşlarının atmosferde eriyen koyu kabuğunda manyetit oluşur.'] },
    He: { sig: ['Yavaş süzülen reçine damlası. Rakibi içine alıp yükseltir, sonra bir süre zayıf vurdurur.', 'Kehribar ağaç reçinesinin fosilidir, bazılarının içinde eski böcekler durur.'], anti: ['Reçine sarmalı içinde döne döne yükselir, çevresindekine art arda vurur.', 'Yaralanan ağaç yarasını reçineyle kapatır.'], bond: ['Rakibi alıp göğe çıkarır, baş aşağı yere iner.', 'Kehribar hafiftir, çok tuzlu suda yüzebilir.'], move: ['Yanan kehribar topunu atar, düştüğü yerden uyutan bir duman yayılır. İçinde kalan uyuşur ve uyuklar, ilk vuruşta uyanır. Yön tuşuyla ya da havada basılırsa yükselir.', 'Kehribar yanınca çam kokulu bir duman çıkarır, bu yüzden tütsü diye yakılmıştır. Uyutması oyun kuralıdır.'], super: ['Reçine gibi akar, rakibin yanından kayar ve tutulamaz.', 'Reçine ağaçtan yapışkan bir sıvı olarak sızar, zamanla sertleşir.'] },
    Ne: { sig: ['Göz açıp kapayana dek ulaşan cam bıçaklar.', 'Obsidyen kırılınca çok keskin kenarlar oluşturur.'], anti: ['Yerden göğe lav fışkırtır.', 'Obsidyen hızla soğuyan lavdan oluşan doğal bir camdır.'], bond: ['Rakibi cam bir kapıdan geçirir. Rakip yukarıda belirir ve yere çakılır.', 'Orta Anadolu’da binlerce yıl önce obsidyenden ayna yapılırdı.'], move: ['Aynaya bakan rakibi kısa süre hipnotize eder, üç hafif vuruşa kadar uyanmaz. Gard alan, eğilen ya da zıplayan aynaya bakmaz. Yön tuşuyla basılırsa kaybolur, birkaç adım ötede belirir.', 'Aztekler geleceği görmek için parlatılmış obsidyen aynalara bakardı. Hipnoz oyun kuralıdır.'], super: ['Karşıladığı vuruşların gücünü dev bir lav akını yapar. Ne kadar karşıladıysa o kadar güçlü.', 'Kapadokya’daki Göllü Dağ’ın obsidyeni binlerce yıl önce alet yapımında kullanıldı.'] },
  };
})(globalThis);
