// ReaderPro Ultra v2 — 15 Orijinal ReaderPro Egzersizi Kataloğu, Özel İkonlar, Zengin Türkçe Veri Setleri ve Kütüphane

window.RP_DATA = (() => {
  // Videodaki 15 egzersizle birebir örtüşen, okunaklı özel mini-ikon kartları
  const BADGES = {
    anagrams: `<svg viewBox="0 0 64 64" width="58" height="58"><text x="32" y="21" text-anchor="middle" fill="#a8c0ff" font-size="9" font-weight="800" font-family="sans-serif">ANAGRAM</text><path d="M16 25 C20 35, 36 32, 42 40 M26 25 C22 33, 18 34, 16 40 M46 25 C40 34, 30 33, 28 40" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><text x="32" y="53" text-anchor="middle" fill="#fff" font-size="9" font-weight="800" font-family="sans-serif">NARGAMA</text></svg>`,
    schulte: `<svg viewBox="0 0 64 64" width="58" height="58" font-family="sans-serif" font-weight="800" font-size="13" fill="#fff" text-anchor="middle"><circle cx="32" cy="32" r="9" fill="#6b8cff" opacity="0.55"/><text x="15" y="21">4</text><text x="32" y="21">2</text><text x="49" y="21">9</text><text x="15" y="37">5</text><text x="32" y="37">1</text><text x="49" y="37">3</text><text x="15" y="53">6</text><text x="32" y="53">8</text><text x="49" y="53">7</text></svg>`,
    letter_find: `<svg viewBox="0 0 64 64" width="58" height="58" font-family="sans-serif" font-weight="800"><text x="12" y="18" fill="#8ea9ff" font-size="11">B</text><text x="44" y="18" fill="#8ea9ff" font-size="11">E</text><text x="11" y="52" fill="#8ea9ff" font-size="11">M</text><text x="45" y="52" fill="#8ea9ff" font-size="11">C</text><circle cx="32" cy="30" r="15" fill="#2943a8" stroke="#dbe5ff" stroke-width="2.5"/><line x1="21" y1="41" x2="11" y2="53" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/><text x="32" y="36" text-anchor="middle" fill="#fff" font-size="20">A</text></svg>`,
    number_search: `<svg viewBox="0 0 64 64" width="58" height="58" font-family="sans-serif" font-weight="800"><text x="12" y="18" fill="#8ea9ff" font-size="11">4</text><text x="45" y="18" fill="#8ea9ff" font-size="11">2</text><text x="46" y="52" fill="#8ea9ff" font-size="11">7</text><circle cx="32" cy="30" r="15" fill="#2943a8" stroke="#dbe5ff" stroke-width="2.5"/><line x1="21" y1="41" x2="11" y2="53" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/><text x="32" y="37" text-anchor="middle" fill="#fff" font-size="20">9</text></svg>`,
    even_odd: `<svg viewBox="0 0 64 64" width="58" height="58" font-family="sans-serif" font-weight="800"><text x="11" y="17" fill="#8ea9ff" font-size="10">4</text><text x="46" y="17" fill="#8ea9ff" font-size="10">9</text><circle cx="32" cy="30" r="16" fill="#2943a8" stroke="#dbe5ff" stroke-width="2.5"/><line x1="20" y1="42" x2="11" y2="53" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/><text x="32" y="35" text-anchor="middle" fill="#fff" font-size="14">4/7</text></svg>`,
    remember_num: `<svg viewBox="0 0 64 64" width="58" height="58" font-family="monospace" font-weight="800" text-anchor="middle"><text x="32" y="19" fill="#8ea9ff" font-size="12">43289</text><text x="32" y="38" fill="#fff" font-size="18">???</text><text x="32" y="54" fill="#8ea9ff" font-size="12">61857</text></svg>`,
    fast_words: `<svg viewBox="0 0 64 64" width="58" height="58" font-family="sans-serif" font-weight="900"><line x1="8" y1="26" x2="20" y2="26" stroke="#8ea9ff" stroke-width="2.2" stroke-linecap="round"/><line x1="5" y1="32" x2="18" y2="32" stroke="#8ea9ff" stroke-width="2.2" stroke-linecap="round"/><line x1="10" y1="38" x2="20" y2="38" stroke="#8ea9ff" stroke-width="2.2" stroke-linecap="round"/><text x="38" y="38" text-anchor="middle" fill="#fff" font-size="17">HIZ</text></svg>`,
    search_words: `<svg viewBox="0 0 64 64" width="58" height="58" font-family="monospace" font-weight="800" font-size="10" text-anchor="middle"><text x="32" y="16" fill="#8ea9ff">B X E K E</text><text x="32" y="29" fill="#a8c0ff">T A K O P</text><text x="32" y="42" fill="#fff">K A L E M</text><text x="32" y="54" fill="#8ea9ff">P M C B C</text></svg>`,
    word_pairs: `<svg viewBox="0 0 64 64" width="58" height="58" font-family="sans-serif" font-weight="800" font-size="9" text-anchor="middle"><text x="19" y="21" fill="#fff">MASA</text><text x="19" y="31" fill="#fff">MASA</text><text x="46" y="21" fill="#8ea9ff">KALE</text><text x="46" y="31" fill="#8ea9ff">KARE</text><text x="19" y="45" fill="#8ea9ff">YAZI</text><text x="19" y="55" fill="#8ea9ff">YAPI</text><text x="46" y="45" fill="#fff">ELMA</text><text x="46" y="55" fill="#fff">ELMA</text></svg>`,
    fov: `<svg viewBox="0 0 64 64" width="58" height="58" font-family="sans-serif" font-weight="800"><circle cx="32" cy="32" r="8" fill="none" stroke="#fff" stroke-width="2"/><line x1="32" y1="19" x2="32" y2="45" stroke="#fff" stroke-width="1.5"/><line x1="19" y1="32" x2="45" y2="32" stroke="#fff" stroke-width="1.5"/><text x="14" y="18" fill="#8ea9ff" font-size="11">A</text><text x="46" y="17" fill="#fff" font-size="12">K</text><text x="14" y="52" fill="#fff" font-size="12">K</text><text x="48" y="52" fill="#8ea9ff" font-size="11">A</text></svg>`,
    blue_dot: `<svg viewBox="0 0 64 64" width="58" height="58"><g fill="#6d92ff"><rect x="10" y="12" width="18" height="4" rx="2"/><rect x="32" y="12" width="22" height="4" rx="2"/><rect x="10" y="21" width="26" height="4" rx="2"/><rect x="40" y="21" width="14" height="4" rx="2"/><rect x="10" y="39" width="20" height="4" rx="2"/><rect x="34" y="39" width="20" height="4" rx="2"/><rect x="10" y="48" width="44" height="4" rx="2"/></g><circle cx="32" cy="31" r="6" fill="#fff"/></svg>`,
    word_chain: `<svg viewBox="0 0 64 64" width="58" height="58"><rect x="14" y="27" width="16" height="5" rx="2.5" fill="#8ea9ff"/><rect x="34" y="27" width="16" height="5" rx="2.5" fill="#fff"/><rect x="22" y="36" width="12" height="5" rx="2.5" fill="#fff"/><rect x="38" y="36" width="10" height="5" rx="2.5" fill="#8ea9ff"/></svg>`,
    read_eval: `<svg viewBox="0 0 64 64" width="58" height="58"><g fill="#6d92ff" opacity="0.65"><rect x="10" y="14" width="44" height="4" rx="2"/><rect x="10" y="24" width="44" height="4" rx="2"/><rect x="10" y="34" width="44" height="4" rx="2"/><rect x="10" y="44" width="44" height="4" rx="2"/></g><circle cx="33" cy="29" r="14" fill="#273d9d" stroke="#dbe5ff" stroke-width="2.5"/><line x1="22" y1="40" x2="12" y2="52" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/><path d="M24 31 A9 9 0 0 1 42 31" stroke="#fff" stroke-width="2" fill="none"/><line x1="33" y1="31" x2="39" y2="25" stroke="#ff6b6b" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    read_accel: `<svg viewBox="0 0 64 64" width="58" height="58"><g fill="#6d92ff" opacity="0.55"><rect x="10" y="16" width="44" height="4" rx="2"/><rect x="10" y="28" width="44" height="4" rx="2"/><rect x="10" y="40" width="44" height="4" rx="2"/></g><path d="M14 42 A18 18 0 1 1 50 42" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M44 26 A18 18 0 0 1 50 42" stroke="#ff5b69" stroke-width="3.2" fill="none" stroke-linecap="round"/><line x1="32" y1="38" x2="43" y2="26" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="38" r="3" fill="#fff"/></svg>`,
    text_search: `<svg viewBox="0 0 64 64" width="58" height="58"><g fill="#6d92ff"><rect x="10" y="12" width="16" height="4" rx="2"/><rect x="30" y="12" width="24" height="4" rx="2"/><rect x="10" y="22" width="20" height="4" rx="2"/><rect x="10" y="32" width="10" height="4" rx="2"/><rect x="38" y="32" width="16" height="4" rx="2"/><rect x="10" y="42" width="24" height="4" rx="2"/><rect x="10" y="50" width="44" height="4" rx="2"/></g><rect x="34" y="22" width="20" height="4" rx="2" fill="#fff"/><rect x="24" y="32" width="11" height="4" rx="2" fill="#fff"/><rect x="38" y="42" width="16" height="4" rx="2" fill="#fff"/></svg>`
  };

  // Orijinal ReaderPro'daki 15 egzersiz — BİREBİR AYNI SIRA VE İSİMLER
  const DRILLS = [
    {
      id: "anagrams",
      name: "Anagramlar",
      shortDesc: "Harfleri karışmış kelimenin doğrusunu hızla bul.",
      badge: BADGES.anagrams,
      timed: true,
      tip: "İlk ve son harflere takılmadan kelimeyi bir bütün olarak gör."
    },
    {
      id: "schulte",
      name: "Schulte Tablosu",
      shortDesc: "Merkeze odaklanarak çevresel görüşle sayıları sırayla bul.",
      badge: BADGES.schulte,
      timed: true,
      tip: "Gözünü ortadaki kırmızı halkada tut; doğru bitirdikçe tablo büyür."
    },
    {
      id: "letter_find",
      name: "Harf Bulma",
      shortDesc: "Yoğun harf matrisinde hedef harfin tüm örneklerini yakala.",
      badge: BADGES.letter_find,
      timed: true,
      tip: "Satırları tek tek değil, 2-3 satırlık bloklar halinde tara."
    },
    {
      id: "number_search",
      name: "Sayı Arama",
      shortDesc: "Sayı tablosunda hedef sayıyı hızla bul; doğru yaptıkça basamak artar.",
      badge: BADGES.number_search,
      timed: true,
      tip: "Sayıyı içinden okumadan görsel kalıp olarak yakala."
    },
    {
      id: "even_odd",
      name: "Çift / Tek",
      shortDesc: "Tablodaki yalnızca çift veya tek sayıları sırayla ayıkla.",
      badge: BADGES.even_odd,
      timed: true,
      tip: "İstenmeyen sayıları yok sayarak seçici dikkatini keskinleştir."
    },
    {
      id: "remember_num",
      name: "Numarayı Aklında Tut",
      shortDesc: "Kısa süre görünen numarayı hafızada tut ve gir.",
      badge: BADGES.remember_num,
      timed: true,
      tip: "Doğru bildikçe hane sayısı artar; sayıları 2'li veya 3'lü grupla."
    },
    {
      id: "fast_words",
      name: "Hızlı Kelimeler",
      shortDesc: "Saliseler içinde parlayan kelimeyi anında tanı ve seç.",
      badge: BADGES.fast_words,
      timed: true,
      tip: "Doğru yaptıkça flaş süresi kısalır ve kelime grubu büyür."
    },
    {
      id: "search_words",
      name: "Kelimeleri Ara",
      shortDesc: "Harf bulmacası içine gizlenmiş hedef kelimeyi bul.",
      badge: BADGES.search_words,
      timed: true,
      tip: "Kelimenin ilk ve son harfini bularak tümünü işaretle."
    },
    {
      id: "word_pairs",
      name: "İkili Kelimeler",
      shortDesc: "Kelime çiftleri arasından aynı veya tek harfi farklı olanı yakala.",
      badge: BADGES.word_pairs,
      timed: true,
      tip: "Benzer harfleri milisaniyeler içinde ayırt etmek okuma hatalarını azaltır."
    },
    {
      id: "fov",
      name: "Görüş Mesafesi",
      shortDesc: "Merkez nişangâhtan gözünü ayırmadan çevredeki farklı harfleri bul.",
      badge: BADGES.fov,
      timed: true,
      tip: "Doğru yaptıkça farklı harfler merkeze daha uzak noktalara yayılır."
    },
    {
      id: "blue_dot",
      name: "Mavi Nokta",
      shortDesc: "Metin üzerinde hızla akan mavi noktayı takip ederek oku.",
      badge: BADGES.blue_dot,
      timed: true,
      tip: "Nokta her turda hızlanır; geri dönmeden (regresyonsuz) akışa uy."
    },
    {
      id: "word_chain",
      name: "Kelime Zinciri",
      shortDesc: "Satırlar boyunca yanıp sönen kelime zincirini takip edip hedefi yakala.",
      badge: BADGES.word_chain,
      timed: true,
      tip: "Gözünü sabit ritimle akıt; hedef kelime yandığında hemen dokun."
    },
    {
      id: "read_eval",
      name: "Okumanın Değerlendirilmesi",
      shortDesc: "Metni kronometreyle oku, 4 anlama sorusuyla gerçek KDK hızını ölç.",
      badge: BADGES.read_eval,
      timed: false,
      tip: "Amaç sadece hızlı geçmek değil, yüksek anlama oranıyla okumaktır."
    },
    {
      id: "read_accel",
      name: "Okuma Hızlandırıcı",
      shortDesc: "RSVP, Kılavuz veya Biyonik modda kademeli hızlanarak kitap/metin oku.",
      badge: BADGES.read_accel,
      timed: true,
      tip: "Otomatik hızlandırıcı her 15 saniyede KDK'yı artırarak tavanını genişletir."
    },
    {
      id: "text_search",
      name: "Metinde Ara",
      shortDesc: "Gerçek bir metin paragrafı içinde verilen hedef kelimeleri hızla bul.",
      badge: BADGES.text_search,
      timed: true,
      tip: "Metni baştan sona sesli okumadan gözünle tarayarak hedefi yakala."
    }
  ];

  // Ana sayfa 4 hazır çalışma programı (videodaki gibi!)
  const WORKOUTS = [
    {
      id: "quick",
      name: "Çabuk",
      minutes: 5,
      stars: 1,
      arcDeg: 35,
      steps: [
        { drillId: "schulte", sec: 60 },
        { drillId: "anagrams", sec: 60 },
        { drillId: "even_odd", sec: 60 },
        { drillId: "fast_words", sec: 60 },
        { drillId: "word_pairs", sec: 60 }
      ]
    },
    {
      id: "periodic",
      name: "Periyodik",
      minutes: 10,
      stars: 2,
      arcDeg: 85,
      steps: [
        { drillId: "schulte", sec: 90 },
        { drillId: "anagrams", sec: 90 },
        { drillId: "number_search", sec: 90 },
        { drillId: "remember_num", sec: 90 },
        { drillId: "word_pairs", sec: 90 },
        { drillId: "fov", sec: 90 },
        { drillId: "text_search", sec: 60 }
      ]
    },
    {
      id: "optimal",
      name: "Optimal",
      minutes: 30,
      stars: 3,
      arcDeg: 180,
      steps: [
        { drillId: "anagrams", sec: 150 },
        { drillId: "schulte", sec: 150 },
        { drillId: "letter_find", sec: 150 },
        { drillId: "number_search", sec: 150 },
        { drillId: "even_odd", sec: 150 },
        { drillId: "remember_num", sec: 150 },
        { drillId: "fast_words", sec: 150 },
        { drillId: "search_words", sec: 150 },
        { drillId: "word_pairs", sec: 150 },
        { drillId: "fov", sec: 150 },
        { drillId: "blue_dot", sec: 150 },
        { drillId: "text_search", sec: 150 }
      ]
    },
    {
      id: "intense",
      name: "Yoğun",
      minutes: 60,
      stars: 3,
      arcDeg: 355,
      steps: [
        { drillId: "anagrams", sec: 240 },
        { drillId: "schulte", sec: 240 },
        { drillId: "letter_find", sec: 240 },
        { drillId: "number_search", sec: 240 },
        { drillId: "even_odd", sec: 240 },
        { drillId: "remember_num", sec: 240 },
        { drillId: "fast_words", sec: 240 },
        { drillId: "search_words", sec: 240 },
        { drillId: "word_pairs", sec: 240 },
        { drillId: "fov", sec: 240 },
        { drillId: "blue_dot", sec: 240 },
        { drillId: "word_chain", sec: 240 },
        { drillId: "read_accel", sec: 240 },
        { drillId: "text_search", sec: 240 },
        { drillId: "read_eval", sec: 240 }
      ]
    }
  ];

  // Uzunluklara göre Türkçe kelime havuzu (Anagram, Kelime Arama, Hızlı Kelimeler için)
  const WORDS_BY_LEN = {
    4: ["MASA", "KALE", "ELMA", "YAZI", "KAPI", "DERE", "GÜNE", "MAVİ", "SARI", "KARA", "DOĞA", "KOKU", "ORAN", "KÖŞE", "SEÇİ", "SÜRE", "ODAK", "AKIL", "BİLG", "OKUL", "KİRA", "KAYA", "YOLA", "SIRA", "HAVA", "GECE", "ÖYKÜ", "ŞİİR", "DERS", "İPEK", "ÜZÜM", "ÇİÇE"],
    5: ["KİTAP", "KALEM", "DENİZ", "GÜNEŞ", "BULUT", "ORMAN", "ZİHİN", "BİLGİ", "SANAT", "MÜZİK", "ŞEHİR", "NEHİR", "KÖPRÜ", "BAHÇE", "ÇİÇEK", "TOHUM", "DALGA", "SAHİL", "LİMAN", "DENEY", "DENGE", "RİTİM", "DÜZEN", "ANLAM", "CÜMLE", "SATIR", "SAYFA", "BÖLÜM", "ROMAN", "YAZAR", "TARİH", "MİRAS", "SABIR", "HEDEF", "SÜREÇ", "DEĞER", "ÇİZGİ", "NOKTA", "GÖLGE", "SEVGİ"],
    6: ["YILDIZ", "YAĞMUR", "TOPRAK", "YAPRAK", "PUSULA", "HARİTA", "MACERA", "FORMÜL", "ENERJİ", "KUVVET", "SİSTEM", "MANTIK", "HAFIZA", "DİKKAT", "KAVRAM", "SÖZLÜK", "KÜLTÜR", "BAŞARI", "YÖNTEM", "PRATİK", "BECERİ", "MİMARİ", "MERKEZ", "ÇEMBER", "BERRAK", "KESKİN", "PARLAK", "GÜÇLÜ", "SESSİZ", "DOĞRU", "BİLİM", "FİKRİN", "GÖRÜŞ", "ÖLÇÜM"],
    7: ["PENCERE", "GELECEK", "CESARET", "USTALIK", "GELİŞİM", "DEĞİŞİM", "DÖNÜŞÜM", "YENİLİK", "TASARIM", "TUTARLI", "ÖĞRENME", "OKUYUCU", "DÜŞÜNCE", "KEŞİFLER", "GÖKYÜZÜ", "KARARLI", "SÜREKLİ", "DENGELİ", "HIZLICA", "ZİHİNSEL"],
    8: ["STRATEJİ", "TEKNOLOJ", "ALGORİTM", "ANTRENMA", "ODAKLANM", "FARKINDA", "HIZLANMA", "BİLİMSEL", "DÜŞÜNMEK", "KÜTÜPHAN", "OKURYAZA", "ÇEVRESEL", "BAŞARILI", "DİKKATLİ", "VERİMLİL"]
  };

  // Temiz tam Türkçe Anagram kelimeleri (uzunluk 4 → 14, Seviye 1-20)
  const ANAGRAM_WORDS = [
    // 4-5 harf (Sv.1-3)
    "MASA", "KALE", "ELMA", "KAPI", "DERE", "MAVİ", "HAVA", "GECE", "OKUL", "KAYA", "ODAK", "AKIL",
    "KİTAP", "KALEM", "DENİZ", "GÜNEŞ", "BULUT", "ORMAN", "ZİHİN", "BİLGİ", "SANAT", "MÜZİK",
    "ŞEHİR", "NEHİR", "KÖPRÜ", "BAHÇE", "ÇİÇEK", "TOHUM", "DALGA", "SAHİL", "LİMAN", "DENEY",
    "DENGE", "RİTİM", "DÜZEN", "ANLAM", "CÜMLE", "SATIR", "SAYFA", "BÖLÜM", "ROMAN", "YAZAR",
    // 6-7 harf (Sv.4-7)
    "YILDIZ", "YAĞMUR", "TOPRAK", "YAPRAK", "PUSULA", "HARİTA", "MACERA", "FORMÜL", "ENERJİ",
    "KUVVET", "SİSTEM", "MANTIK", "HAFIZA", "DİKKAT", "KAVRAM", "SÖZLÜK", "KÜLTÜR", "BAŞARI",
    "YÖNTEM", "PRATİK", "BECERİ", "MİMARİ", "MERKEZ", "ÇEMBER", "BERRAK", "KESKİN", "PARLAK",
    "PENCERE", "GELECEK", "CESARET", "USTALIK", "GELİŞİM", "DEĞİŞİM", "DÖNÜŞÜM", "YENİLİK",
    "TASARIM", "TUTARLI", "ÖĞRENME", "OKUYUCU", "DÜŞÜNCE", "GÖKYÜZÜ", "KARARLI", "SÜREKLİ",
    // 8-10 harf (Sv.8-13)
    "STRATEJİ", "BİLİMSEL", "ÇEVRESEL", "BAŞARILI", "DİKKATLİ", "ZİHİNSEL", "HIZLANMA", "KÜTÜPHANE",
    "TEKNOLOJİ", "ALGORİTMA", "ANTRENMAN", "ODAKLANMA", "OKURYAZAR", "VERİMLİLİK", "PSİKOLOJİ",
    "FELSEFESİ", "MATEMATİK", "ASTRONOMİ", "MÜHENDİS", "LABORATUV", "SENKRONİZ", "KRONOMETR",
    "ELEKTRONİK", "BİLGİSAYAR", "İNCELEMEK", "HESAPLAMA", "BİLİNÇLİ", "ÇÖZÜMLEME", "GELİŞTİRME",
    "ÖRGÜTLENME", "KARŞILAŞMA", "DEĞERLENME", "YÖNLENDİR", "KAVRAMSAL", "İSTATİSTİK",
    // 11-15 harf (Sv.14-20 — Şampiyonluk seviyesi!)
    "KONSANTRASYON", "NÖROPLASTİSİTE", "FARKINDALIKLAR", "SUBVOKALİZASYON", "MİKROORGANİZMA",
    "ELEKTROMANYETİK", "KARŞILAŞTIRMA", "GERÇEKLEŞTİRME", "SİSTEMATİKLEŞ", "DEĞERLENDİRME",
    "ANLAMLANDIRMA", "OPTİMİZASYON", "SENKRONİZASYON", "TERMODİNAMİK", "BİYOTEKNOLOJİ",
    "KARAKTERİSTİK", "PROBLEMLERİMİZ", "BİLGİLENDİRME", "DİSİPLİNLERAR", "SÜRDÜRÜLEBİLİR",
    "YAPILANDIRMA", "KOORDİNASYON", "KATEGORİZASYON", "ZAMANLANDIRMA", "ALGORİTMALAR"
  ].filter(w => !["LABORATUV", "SENKRONİZ", "KRONOMETR", "YÖNLENDİR", "SİSTEMATİKLEŞ", "DİSİPLİNLERAR"].includes(w));

  // Kelime Bulmacası (Kelimeleri Ara) için 4-9 harflik temiz Türkçe kelimeler
  const GRID_SEARCH_WORDS = [
    "KALE", "MASA", "ELMA", "KAPI", "OKUL", "ODAK", "MAVİ", "HAVA", "GECE", "YAZI", "DERE", "KAYA",
    "KİTAP", "KALEM", "DENİZ", "GÜNEŞ", "BULUT", "ORMAN", "ZİHİN", "BİLGİ", "SANAT", "NEHİR", "KÖPRÜ",
    "BAHÇE", "ÇİÇEK", "DALGA", "SAHİL", "DENGE", "RİTİM", "ANLAM", "CÜMLE", "SAYFA", "ROMAN", "YAZAR",
    "YILDIZ", "YAĞMUR", "TOPRAK", "YAPRAK", "PUSULA", "HARİTA", "ENERJİ", "SİSTEM", "HAFIZA", "DİKKAT",
    "KÜLTÜR", "BAŞARI", "YÖNTEM", "MERKEZ", "ÇEMBER", "BERRAK", "KESKİN", "PARLAK",
    "PENCERE", "GELECEK", "CESARET", "GELİŞİM", "DÖNÜŞÜM", "TASARIM", "OKUYUCU", "DÜŞÜNCE",
    "STRATEJİ", "BİLİMSEL", "ÇEVRESEL", "ZİHİNSEL", "HIZLANMA", "ALGORİTMA", "TEKNOLOJİ", "KÜTÜPHANE", "ANTRENMAN", "ODAKLANMA"
  ];

  // İkili Kelimeler — Kısa + Uzun + Ultra Sinsi 1 Harf/Nokta Farklı Türkçe Çiftler (Sv.1-20)
  const SIMILAR_PAIRS = [
    ["KALEM", "KELAM"], ["SARAY", "SARAÇ"], ["DUYGU", "DURGU"], ["KARGO", "KARGA"],
    ["MASAL", "MASAJ"], ["BAHAR", "BUHAR"], ["KARAR", "ZARAR"], ["SABIR", "SATIR"],
    ["TARIM", "YARIM"], ["DENİZ", "BENİZ"], ["BULUT", "BURUT"], ["HABER", "HEDEF"],
    ["SAYFA", "SAYGI"], ["KURUL", "KURAL"], ["DÜŞÜN", "DÜŞÜK"], ["YAZAR", "PAZAR"],
    ["KESİN", "KESİK"], ["DERİN", "SERİN"], ["GÜNEŞ", "GÜREŞ"], ["ORMAN", "ORTAM"],
    ["ÇİZGİ", "DİZGİ"], ["PARÇA", "PARKA"], ["KAPAK", "KAVAK"], ["KÖPRÜ", "KÖPÜK"],
    ["BİLGİ", "SİLGİ"], ["DALGA", "DAMGA"], ["KİLİT", "KİLİM"], ["VAKİT", "NAKİT"],
    ["SEÇİM", "GEÇİM"], ["BÖLÜM", "ÖLÜM"], ["ÇANAK", "YANAK"], ["TOPUK", "TOPUZ"],
    ["SÜTUN", "BÜTÜN"], ["KEMER", "KADER"], ["METİN", "ÇETİN"], ["ROMAN", "ZAMAN"],
    ["SÜREÇ", "SÜRAT"], ["ANLAM", "ANLAT"], ["GÖRÜŞ", "DÖNÜŞ"], ["KAVGA", "KAYGI"],
    ["ÇEVRE", "ÇEHRE"], ["KANIT", "YANIT"], ["SINIR", "SİNİR"], ["KATKI", "YATKI"],
    ["GÖLGE", "BÖLGE"], ["KISIM", "KASIM"], ["MASA", "KASA"], ["KALE", "KARE"],
    ["TEKNİK", "TEKLİF"], ["MERKEZ", "HERKES"], ["GELİŞİM", "GEÇİŞİM"], ["DEĞİŞİM", "DEYİŞİM"]
  ];

  const SIMILAR_PAIRS_HARD = [
    ["KONSANTRASYON", "KONSANTROSYON"], ["NÖROPLASTİSİTE", "NÖROPLASTİSİTİ"],
    ["DEĞERLENDİRME", "DEĞERLENDİKME"], ["KARŞILAŞTIRMA", "KARŞILAŞTIRNA"],
    ["SÜRDÜRÜLEBİLİR", "SÜRDÜRÜLEBİLR"], ["SENKRONİZASYON", "SENKRONİZASVON"],
    ["OPTİMİZASYON", "OPTİMİSZASYON"], ["BİYOTEKNOLOJİ", "BİYOTEKNOLOJİ̇"],
    ["ELEKTROMANYETİK", "ELEKTROMENYETİK"], ["MİKROORGANİZMA", "MİKROORGANİZNA"],
    ["ANLAMLANDIRMA", "ANLAMLANDIRNA"], ["GERÇEKLEŞTİRME", "GERÇEKLEŞTİKME"],
    ["SUBVOKALİZASYON", "SUBVOKALİSZASYON"], ["KOORDİNASYON", "KOORDİNASYOM"],
    ["KATEGORİZASYON", "KATEGORİZASVON"], ["KARAKTERİSTİK", "KARAKTERİSTIK"],
    ["TERMODİNAMİK", "TERMODİNAMIK"], ["İSTATİSTİKSEL", "İSTATİSTIKSEL"],
    ["BİLGİLENDİRME", "BİLGİLENDİKME"], ["ZAMANLANDIRMA", "ZAMANLANDIRNA"],
    ["YAPILANDIRMA", "YAPILANDIRNA"], ["ALGORİTMALAR", "ALGORİTMALER"],
    ["STRATEJİLERİ", "STRATEJİLERI"], ["ÇEVRESELLEŞME", "ÇEVRESELLEŞNE"],
    ["ODAKLANABİLME", "ODAKLANABİLNE"], ["HESAPLANABİLİR", "HESAPLANABİLR"],
    ["DÜZENLENEBİLİR", "DÜZENLENEBİLR"], ["FARKINDALIKLAR", "FARKINDALIKLER"]
  ].map(([a, b]) => [a, b === a + "\u0307" ? "BİYOTEKNOLAJİ" : b]);

  // Hızlı Kelimeler — Uzun & 6 şıklı şampiyonluk cümleleri
  const FAST_PHRASES_EXTREME = [
    ["bilinçli zihin hızla kavrar", "bilinçli zihin hızla kayar", "bilinçsiz zihin hızla kavrar", "bilinçli zemin hızla kavrar", "bilinçli zihin gizli kavrar", "bilimsel zihin hızla kavrar"],
    ["geniş görüş alanı satırı kaplar", "geniş görüş açısı satırı kaplar", "geniş dönüş alanı satırı kaplar", "derin görüş alanı satırı kaplar", "geniş görüş alanı sayfayı kaplar", "geniş görüş alanı satırı saklar"],
    ["nöroplastisite yeni bağlantılar kurar", "nöroplastisite eski bağlantılar kurar", "nöroplastisite yeni başlangıçlar kurar", "nöroplastisite yeni bağlantılar kırar", "nöroplastisite ince bağlantılar kurar", "nöroplastisite yeni kavramlar kurar"],
    ["dikkat kalıntısı verimi düşürür", "dikkat dağıntısı verimi düşürür", "dikkat kalıntısı hızımı düşürür", "dikkat kalıntısı verimi düşünür", "dikkat kanıtı verimi düşürür", "dikkat kalıntısı veriyi düşürür"],
    ["iç seslendirme okuma hızını keser", "iç seslendirme okuma hızını ölçer", "dış seslendirme okuma hızını keser", "iç seslendirme yazma hızını keser", "iç seslendirme okuma arını keser", "iç seslendirme anlama hızını keser"],
    ["düzenli pratik zihinsel esneklik sağlar", "düzenli pratik fiziksel esneklik sağlar", "güvenli pratik zihinsel esneklik sağlar", "düzenli pratik zihinsel keskinlik sağlar", "düzenli teknik zihinsel esneklik sağlar", "düzenli pratik zihinsel esneklik saklar"],
    ["kısa duraklamalar anlam blokları kurar", "uzun duraklamalar anlam blokları kurar", "kısa duraklamalar anlam boşlukları kurar", "kısa duraklamalar anlam blokları kırar", "kısa sıralamalar anlam blokları kurar", "kısa duraklamalar kavram blokları kurar"],
    ["hızlı tarama ana fikri yakalar", "hızlı arama ana fikri yakalar", "hızlı tarama ara fikri yakalar", "gizli tarama ana fikri yakalar", "hızlı tarama ana metni yakalar", "hızlı tarama ana fikri saklar"]
  ];

  // Hızlı Kelimeler (Flaş) — 1 kelimeden 3 kelimeye kademeli ifadeler
  const FAST_PHRASES_EASY = [
    ["KİTAP", "KİTABA", "KİTAPÇI", "HİTAP"],
    ["GÜNEŞ", "GÜREŞ", "GÜNEY", "GÜVEN"],
    ["ORMAN", "ORTAM", "ORAN", "ONARIM"],
    ["HAFIZA", "HARİTA", "HAZİNE", "HAFİF"],
    ["DİKKAT", "DİKMEN", "DİLEK", "DİRENÇ"],
    ["MERKEZ", "HERKES", "MERMER", "MERTLİK"],
    ["BAŞARI", "BAŞKAN", "BAŞLIK", "BARIŞ"],
    ["YILDIZ", "YILGIN", "YALNIZ", "YILLIK"],
    ["ZİHİN", "ZEMİN", "ZİNCİR", "ZİYARET"],
    ["OKUYUCU", "OYUNCU", "OKULLU", "OTURUCU"],
    ["SİSTEM", "SİTEM", "SİMGEM", "SİSMİK"],
    ["PUSULA", "KUSURLA", "TUTULA", "KURULA"]
  ];

  const FAST_PHRASES_HARD = [
    ["derin nefes al", "serin nefes al", "derin sesler al", "derin nefes ver"],
    ["sessiz gece yarısı", "sessiz sabah yarısı", "sensiz gece yarısı", "sessiz gece ışığı"],
    ["hızlı okuma sanatı", "hızlı yazma sanatı", "hızlı okuma sınavı", "gizli okuma sanatı"],
    ["zihin sınır tanımaz", "zihin kural tanımaz", "zaman sınır tanımaz", "zihin sabır tanımaz"],
    ["berrak mavi gökyüzü", "parlak mavi gökyüzü", "berrak sarı gökyüzü", "berrak mavi yeryüzü"],
    ["bilgi güç demektir", "bilgi hız demektir", "sevgi güç demektir", "bilgi ışık demektir"],
    ["keskin odak noktası", "keskin bakış noktası", "serin odak noktası", "keskin odak çizgisi"],
    ["geniş görüş açısı", "derin görüş açısı", "geniş dönüş açısı", "geniş görüş alanı"],
    ["zamanı verimli kullan", "zamanı dikkatli kullan", "parayı verimli kullan", "zamanı verimli harca"],
    ["akıcı metin taraması", "akıcı kitap taraması", "hızlı metin taraması", "akıcı metin araması"],
    ["güçlü hafıza tekniği", "güçlü okuma tekniği", "hızlı hafıza tekniği", "güçlü hafıza taktiği"],
    ["doğru strateji belirle", "doğru hedefi belirle", "farklı strateji belirle", "doğru strateji geliştir"],
    ["kitap sayfaları çevrildi", "defter sayfaları çevrildi", "kitap kapakları çevrildi", "kitap sayfaları açıldı"],
    ["bilimsel veri analizi", "bilimsel konu analizi", "bilişsel veri analizi", "bilimsel veri sentezi"]
  ];

  // 8 Kaliteli Türkçe Metin + 4'er Anlama Sorusu (Okumanın Değerlendirilmesi, Okuma Hızlandırıcı, Mavi Nokta ve Metinde Ara için)
  const LIBRARY = [
    {
      id: "lib-speed-science",
      title: "Gözümüz Bir Sayfayı Aslında Nasıl Okur?",
      category: "Bilim",
      text: `Çoğu insan kitap okurken gözlerinin satır boyunca pürüzsüz bir kamera gibi kaydığını zanneder. Oysa göz izleme cihazlarıyla yapılan nörobilim araştırmaları bunun tam tersini gösterir. Okuma sırasında gözlerimiz sakkad adı verilen ani sıçramalar yapar ve her sıçramanın ardından yaklaşık iki yüz elli milisaniye boyunca tek bir noktada durur. Bu kısa duraklamalara fiksasyon denir ve beynimiz görsel bilgiyi yalnızca bu duraklama anlarında işler.

Ortalama bir okuyucu her kelimede ayrı bir duraklama yapar; dahası metin boyunca sık sık geriye dönerek aynı kelimeleri tekrar okur. Regresyon adı verilen bu geri dönüş alışkanlığı, toplam okuma süresinin neredeyse üçte birini tüketir. Bir diğer yavaşlatıcı etken ise subvokalizasyon, yani okurken kelimeleri zihnin içinden seslendirme alışkanlığıdır. İnsan konuşma hızı dakikada yaklaşık yüz elli ile iki yüz kelime arasında sınırlı olduğundan, her kelimeyi içinden seslendiren bir okuyucu bu doğal tavanı kolayca aşamaz.

Hızlı okuma eğitiminin temel amacı göz kaslarını zorlamak değil, beynin tek bir fiksasyonda kavradığı kelime sayısını genişletmektir. Schulte tabloları ve çevresel görüş egzersizleri, gözün tek noktaya baktığında yanlardaki kelimeleri de tanıyabilmesini sağlar. Böylece bir satırda on duraklama yapmak yerine üç veya dört geniş sıçramayla tüm anlam bloğu yakalanır. Regresyon azaldıkça zihin metnin akışından kopmaz ve beklenenin aksine anlama oranı da yükselir.`,
      questions: [
        { q: "Gözün okuma sırasında kısa süre durarak bilgiyi işlediği anlara ne ad verilir?", options: ["Sakkad", "Fiksasyon", "Regresyon", "Subvokalizasyon"], answer: 1 },
        { q: "Regresyon alışkanlığı toplam okuma süresinin yaklaşık ne kadarını tüketir?", options: ["Onda birini", "Yarısını", "Üçte birini", "Dörtte üçünü"], answer: 2 },
        { q: "İç seslendirme okuma hızını neden sınırlar?", options: ["Göz kaslarını yorduğu için", "Konuşma hızı dakikada 150-200 kelime civarında sınırlı olduğu için", "Kelimeleri unutturduğu için", "Sadece sesli kitaplarda görüldüğü için"], answer: 1 },
        { q: "Hızlı okuma eğitiminin temel amacı nedir?", options: ["Kelimelerin yarısını atlamak", "Sayfaları hızlı çevirmek", "Tek fiksasyonda kavranan kelime sayısını genişletmek", "Göz kırpmayı bırakmak"], answer: 2 }
      ]
    },
    {
      id: "lib-neuroplasticity",
      title: "Nöroplastisite: Yetişkin Beynin Yenilenme Gücü",
      category: "Psikoloji",
      text: `Yirminci yüzyılın büyük bir bölümünde bilim insanları, insan beyninin çocukluk döneminden sonra sabitlendiğine ve yetişkinlikte yeni bağlantılar kuramadığına inanıyordu. Ancak son otuz yılda geliştirilen manyetik rezonans görüntüleme teknikleri bu görüşü kökten değiştirdi. Bugün beynimizin yaşam boyu kendini yeniden şekillendirebildiğini biliyoruz; bilim dünyası bu olağanüstü esnekliğe nöroplastisite adını veriyor.

Bunun en ünlü kanıtlarından biri Londra taksi şoförleri üzerinde yapılan araştırmadır. Londra'da lisans alabilmek için adayların yirmi beş bin sokağı ve binlerce önemli noktayı ezberlemesi gerekir. Araştırmacılar, bu zorlu sınavı geçen şoförlerin beyinlerinde mekânsal hafızadan sorumlu olan hipokampus bölgesinin, diğer insanlara kıyasla belirgin biçimde daha büyük olduğunu keşfetti. Üstelik şoförler emekli olup bu beceriyi kullanmayı bıraktıklarında söz konusu bölgenin hacmi zamanla normale dönüyordu.

Nöroplastisitenin altın kuralı basittir: Birlikte ateşlenen nöronlar birbirine bağlanır. Yeni bir dil öğrenmek, enstrüman çalmak, düzenli bilişsel egzersizler yapmak veya odaklanma pratiği geliştirmek mevcut sinir yollarını güçlendirir ve yeni köprüler oluşturur. Önemli olan uzun saatler boyunca tek seferlik zorlamalar değil, beynin sınırlarını hafifçe zorlayan kısa ama düzenli günlük antrenmanlardır.`,
      questions: [
        { q: "Beynin yaşam boyu kendini yeniden şekillendirebilme yeteneğine ne ad verilir?", options: ["Hipokampus", "Nöroplastisite", "Fiksasyon", "Sinaps"], answer: 1 },
        { q: "Londra taksi şoförlerinde büyüdüğü gözlemlenen beyin bölgesi hangisidir?", options: ["Amigdala", "Beyincik", "Hipokampus", "Talamus"], answer: 2 },
        { q: "Emekli olan şoförlerde ne gözlemlenmiştir?", options: ["Bölge daha da büyümüştür", "Değişiklik olmamıştır", "Bölgenin hacmi zamanla normale dönmüştür", "Görme artmıştır"], answer: 2 },
        { q: "Beyin gelişimi için en etkili çalışma yaklaşımı hangisidir?", options: ["Haftada bir gün çok uzun çalışmak", "Sadece kolay görevleri tekrarlamak", "Beyni hafifçe zorlayan kısa ama düzenli günlük antrenmanlar", "Yalnızca çocuklukta çalışmak"], answer: 2 }
      ]
    },
    {
      id: "lib-deep-work",
      title: "Bölünmüş Dikkat Çağında Derin Odaklanma",
      category: "Üretkenlik",
      text: `Modern dünyada telefon bildirimleri, kısa videolar ve bitmek bilmeyen mesaj akışları dikkatimizi küçük parçalara bölüyor. Kaliforniya Üniversitesi'nde yapılan dikkat araştırmaları, bir işten başka bir işe geçtiğimizde veya yalnızca birkaç saniyeliğine bir bildirime baktığımızda beynin önceki göreve tam derinlikle dönmesinin ortalama yirmi üç dakika sürdüğünü ortaya koyuyor. Psikolojide buna dikkat kalıntısı etkisi deniyor.

Aynı anda birden fazla iş yaptığımızı sandığımızda beyin aslında işleri paralel yürütmez; bunun yerine bir görevden diğerine hızla geçiş yapar. Her geçiş, çalışma belleğinde görünmez bir enerji vergisi oluşturur. Sonuç olarak gün sonunda çok yorulmuş hissetmemize rağmen anlamlı ve kalıcı bir üretim ortaya koyamayız. Kitap okurken bir sayfanın sonuna gelip az önce ne okuduğunu hatırlayamamak da çoğu zaman bu bölünmüş zihin hâlinin doğrudan yansımasıdır.

Derin odaklanmayı geri kazanmak için iradeden önce çevreyi tasarlamak gerekir. Çalışma veya okuma seansına başlamadan önce telefonu sessize alıp görüş alanından uzaklaştırmak, yalnızca tek bir göreve ayrılmış yirmi beş dakikalık bloklar oluşturmak zihne yeniden tek kanalda kalmayı öğretir.`,
      questions: [
        { q: "Bir bildirimle bölündükten sonra beynin önceki işe tam dönmesi ortalama ne kadar sürer?", options: ["2 dakika", "10 dakika", "23 dakika", "45 dakika"], answer: 2 },
        { q: "Görev değiştirmenin zihinde bıraktığı olumsuz etkiye ne ad verilir?", options: ["Dikkat kalıntısı", "Çift odaklanma", "Zihin hızlanması", "Görsel hafıza"], answer: 0 },
        { q: "Aynı anda birden fazla iş yaparken beyin gerçekte ne yapar?", options: ["Paralel kusursuz yürütür", "Enerji tasarrufu yapar", "Görevler arasında hızla geçiş yaparak enerji vergisi öder", "Sadece kolay işi seçer"], answer: 2 },
        { q: "Derin odaklanmayı geri kazanmak için iradeden önce ne yapılmalıdır?", options: ["Daha fazla kahve içmek", "Çevreyi tasarlamak ve telefonu uzaklaştırmak", "Müzik ve video açmak", "Gece geç saatlerde çalışmak"], answer: 1 }
      ]
    },
    {
      id: "lib-voyager",
      title: "Yıldızlararası Sessizlikteki Elçi: Voyager 1",
      category: "Uzay",
      text: `1977 yılının Eylül ayında fırlatılan Voyager 1 uzay aracı, başlangıçta yalnızca Jüpiter ve Satürn'ü yakından incelemek üzere tasarlanmıştı. O dönemdeki mühendisler aracın beş yıl kadar görev yapmasını bekliyordu. Ancak neredeyse yarım asır geçmesine rağmen Voyager 1 hâlâ Dünya'ya veri göndermeyi sürdürüyor ve insan yapımı en uzak nesne unvanını elinde tutuyor.

Bugün Dünya'dan yirmi dört milyar kilometreden fazla uzaklıkta bulunan bu uzay sondasından gelen bir radyo sinyalinin ışık hızıyla bize ulaşması yirmi iki saatten uzun sürüyor. Voyager 1, 2012 yılında Güneş'in manyetik etkisinin baskın olduğu heliosfer sınırını aşarak yıldızlararası uzaya giren ilk insan yapımı araç oldu. Üzerinde yer alan bilgisayarların toplam belleği bugünkü sıradan bir akıllı telefonun belleğinin yüz binde biri bile değil.

Voyager 1'in gövdesine yerleştirilmiş altın kaplama bakır plak ise belki de insanlığın en şiirsel girişimidir. Ünlü astronom Carl Sagan öncülüğünde hazırlanan bu Altın Plak, elli beş farklı dilde selamlama mesajları, Dünya'nın doğa sesleri ve yüz on beş fotoğraf içeriyor.`,
      questions: [
        { q: "Voyager 1 hangi yılda fırlatılmıştır?", options: ["1969", "1977", "1986", "1995"], answer: 1 },
        { q: "Voyager 1'den gelen radyo sinyalinin Dünya'ya ulaşması ne kadar sürer?", options: ["8 dakika", "3 saat", "22 saatten uzun", "1 hafta"], answer: 2 },
        { q: "Voyager 1, 2012'de hangi sınırı aşmıştır?", options: ["Mars yörüngesi", "Asteroit kuşağı", "Heliosfer sınırı (yıldızlararası uzay)", "Samanyolu galaksisi"], answer: 2 },
        { q: "Altın Plak kimin öncülüğünde hazırlanmıştır?", options: ["Stephen Hawking", "Carl Sagan", "Edwin Hubble", "Galileo"], answer: 1 }
      ]
    },
    {
      id: "lib-sleep-memory",
      title: "Uyku Sırasında Beynin Gece Vardiyası",
      category: "Biyoloji",
      text: `Uyku çoğu zaman pasif bir dinlenme gibi görülse de nörobilim açısından beynin en yoğun bakım ve düzenleme saatleridir. Gün boyunca öğrendiğimiz bilgiler, okuduğumuz sayfalar ve yaşadığımız deneyimler ilk olarak hipokampusta geçici bir tampon bellekte tutulur. Gece derin uykuya geçtiğimizde beyin bu kırılgan anıları uzun süreli bellek olan neokortekse aktarır ve sağlamlaştırır.

Derin uyku aşamasında ayrıca beynin glimfatik sistem adı verilen benzersiz temizlik ağı devreye girer. Uyanıkken dar olan beyin hücreleri arasındaki boşluklar uyku sırasında yüzde altmışa kadar genişler; böylece beyin omurilik sıvısı gün boyunca biriken metabolik atıkları yıkayıp uzaklaştırır. Yetersiz uyuduğumuz günlerde zihnimizin sisli olmasının biyolojik sebebi tam olarak bu temizliğin yarım kalmasıdır.

REM uykusu olarak bilinen rüya evresinde ise beyin öğrendiğimiz bilgileri eski anılarla yaratıcı biçimde harmanlar. Kısacası hızlı öğrenmek ve güçlü bir hafızaya sahip olmak isteyen herkes için kaliteli uyku, çalışmanın kendisi kadar vazgeçilmezdir.`,
      questions: [
        { q: "Gün boyu öğrenilen bilgiler uykuda hipokampustan nereye aktarılır?", options: ["Neokortekse", "Omuriliğe", "Beyinciğe", "Göz sinirine"], answer: 0 },
        { q: "Uyku sırasında devreye giren temizlik ağına ne ad verilir?", options: ["Sakkad ağı", "Glimfatik sistem", "Korteks filtresi", "Nöral pompa"], answer: 1 },
        { q: "Uyku sırasında beyin hücreleri arasındaki boşluklar ne kadar genişler?", options: ["Yüzde on", "Yüzde yirmi", "Yüzde altmışa kadar", "Değişmez"], answer: 2 },
        { q: "REM uykusunun zihinsel işlevi nedir?", options: ["Sadece kasları dinlendirir", "Yeni bilgileri eski anılarla yaratıcı biçimde harmanlar", "Eski anıları siler", "Beyni kapatır"], answer: 1 }
      ]
    },
    {
      id: "lib-biomimicry",
      title: "Doğadan İlham Alan Mühendislik: Biyomimikri",
      category: "Teknoloji",
      text: `Doğa, üç milyar sekiz yüz milyon yıllık bir araştırma ve geliştirme laboratuvarıdır. Hayatta kalmayı başaran her canlı türü, enerji verimliliği ve dayanıklılık konusunda kusursuza yakın çözümler geliştirmiştir. İnsanların doğadaki bu tasarımları gözlemleyip mühendislik problemlerini çözmek için uyarlamasına biyomimikri adı verilir.

Biyomimikrinin en çarpıcı örneklerinden biri Japonya'nın ünlü hızlı treni Shinkansen'dir. İlk nesil trenler tünellerden saatte üç yüz kilometre hızla çıkarken hava basıncındaki ani değişim yüzünden kulakları sağır eden bir sonik patlama sesi üretiyordu. Kuş gözlemcisi de olan baş mühendis Eiji Nakatsu, yalıçapkını kuşunun havadan suya neredeyse hiç sıçrama yapmadan dalış yapabildiğini fark etti. Trenin burnu yalıçapkınının uzun ve aerodinamik gagasına göre yeniden tasarlandığında hem gürültü sorunu çözüldü hem de tren yüzde on beş daha az elektrikle yüzde on daha hızlı gitmeye başladı.

Benzer biçimde cırt cırt bantlar dulavrat otunun kancalı tohumlarından, kendi kendini temizleyen boyalar nilüfer yaprağının mikroskobik yüzey yapısından, rüzgâr türbinlerinin tırtıklı kanatları ise kambur balinanın yüzgeçlerinden ilham alınarak geliştirilmiştir.`,
      questions: [
        { q: "Doğadaki tasarımlardan ilham alarak mühendislik çözümleri üretmeye ne ad verilir?", options: ["Nöromimari", "Biyomimikri", "Aerodinamik", "Ekolojizm"], answer: 1 },
        { q: "Shinkansen hızlı treninin burun tasarımı hangi canlıdan esinlenmiştir?", options: ["Şahin", "Yunus", "Yalıçapkını kuşu", "Kambur balina"], answer: 2 },
        { q: "Yeni burun tasarımı treni nasıl etkilemiştir?", options: ["Sadece görünüş değişmiştir", "Gürültüyü azaltıp %15 daha az enerjiyle %10 daha fazla hız sağlamıştır", "Ağırlığı artırmıştır", "Hızı düşürmüştür"], answer: 1 },
        { q: "Kendi kendini temizleyen boyalar hangi doğal yapıdan ilham almıştır?", options: ["Dulavrat otu", "Nilüfer yaprağı", "Balina yüzgeci", "Çam kozalağı"], answer: 1 }
      ]
    }
  ];

  const TR_ALPHABET = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ".split("");
  const DURATION_OPTIONS = [30, 60, 90, 120, 180];

  return {
    BADGES,
    DRILLS,
    WORKOUTS,
    WORDS_BY_LEN,
    ANAGRAM_WORDS,
    GRID_SEARCH_WORDS,
    SIMILAR_PAIRS,
    SIMILAR_PAIRS_HARD,
    FAST_PHRASES_EASY,
    FAST_PHRASES_HARD,
    FAST_PHRASES_EXTREME,
    LIBRARY,
    TR_ALPHABET,
    DURATION_OPTIONS
  };
})();
