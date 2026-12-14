// ReaderPro Ultra — Zengin Türkçe Kelime Havuzları, Kütüphane, Anlama Soruları ve Egzersiz Kataloğu

window.RP_DATA = (() => {
  const ICONS = {
    grid: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
    hash: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>`,
    brain: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5a2.5 2.5 0 0 0-4.96-.46 2.5 2.5 0 0 0-1.98 3 2.5 2.5 0 0 0-1.32 4.24 3 3 0 0 0 .34 5.58 2.5 2.5 0 0 0 2.96 3.08A2.5 2.5 0 0 0 12 19.5V4.5Z"/><path d="M12 4.5a2.5 2.5 0 0 1 4.96-.46 2.5 2.5 0 0 1 1.98 3 2.5 2.5 0 0 1 1.32 4.24 3 3 0 0 1-.34 5.58 2.5 2.5 0 0 1-2.96 3.08A2.5 2.5 0 0 1 12 19.5V4.5Z"/></svg>`,
    search: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.65" y2="16.65"/></svg>`,
    expand: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
    wind: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17.7 7.7A2.5 2.5 0 1 1 19 12H3"/><path d="M9.6 4.6A2 2 0 1 1 11 8H3"/><path d="M12.6 19.4A2 2 0 1 0 14 16H3"/></svg>`,
    link: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
    type: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>`,
    eye: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
    layers: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    palette: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6Z"/></svg>`,
    zap: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
  };

  const DRILLS = [
    {
      id: "schulte",
      name: "Schulte Tablosu",
      shortDesc: "Merkeze odaklanarak çevresel görüşle sayıları sırayla bul.",
      category: "vision",
      catLabel: "Görüş Alanı",
      icon: ICONS.grid,
      metricUnit: "sn",
      lowerIsBetter: true,
      tip: "Gözünü tam ortadaki kırmızı noktada tut; sayıları çevresel görüşünle yakala."
    },
    {
      id: "even_numbers",
      name: "Çift & Tek Sayılar",
      shortDesc: "Karmaşık tabloda yalnızca çift veya tek sayıları sırayla ayıkla.",
      category: "focus",
      catLabel: "Odak",
      icon: ICONS.hash,
      metricUnit: "sn",
      lowerIsBetter: true,
      tip: "İstenmeyen sayıları yok sayarak seçici dikkatini ve tarama hızını güçlendir."
    },
    {
      id: "remember_number",
      name: "Sayıyı Hatırla",
      shortDesc: "Kısa süre parlayan giderek uzayan sayıları hafızanda tut.",
      category: "memory",
      catLabel: "Hafıza",
      icon: ICONS.brain,
      metricUnit: "hane",
      lowerIsBetter: false,
      tip: "Sayıları 2'li veya 3'lü gruplar (chunking) halinde zihninde fotoğraf gibi tut."
    },
    {
      id: "find_word",
      name: "Kelimeyi Bul",
      shortDesc: "Kelime denizinde hedef kelimeleri tek bakışta hızla yakala.",
      category: "speed",
      catLabel: "Hız",
      icon: ICONS.search,
      metricUnit: "sn",
      lowerIsBetter: true,
      tip: "Kelimeleri hecelemeden bütün şekliyle (kalıp olarak) tanımaya çalış."
    },
    {
      id: "line_of_sight",
      name: "Görüş Alanı Piramidi",
      shortDesc: "Merkez çizgiden gözünü ayırmadan sağ ve soldaki kelimeleri gör.",
      category: "vision",
      catLabel: "Görüş Alanı",
      icon: ICONS.expand,
      metricUnit: "puan",
      lowerIsBetter: false,
      tip: "Kırmızı dikey çizgiye sabitlen; iki uçtaki kelimelerin aynı mı farklı mı olduğunu anında seç."
    },
    {
      id: "running_words",
      name: "Kayan Kelimeler",
      shortDesc: "Hızla akan kelimeler arasından hedef kategoriye uyanları yakala.",
      category: "speed",
      catLabel: "Hız",
      icon: ICONS.wind,
      metricUnit: "%",
      lowerIsBetter: false,
      tip: "İçinden seslendirme yapma; anlamı doğrudan görsel olarak algıla."
    },
    {
      id: "word_chains",
      name: "Kelime Zinciri",
      shortDesc: "Birbirine çok benzeyen kelimeler içindeki tek farklı olanı bul.",
      category: "focus",
      catLabel: "Odak",
      icon: ICONS.link,
      metricUnit: "sn",
      lowerIsBetter: true,
      tip: "Harf farklarını anında sezmek hızlı okumada yanlış algıyı önler."
    },
    {
      id: "letter_search",
      name: "Harf Avı",
      shortDesc: "Yoğun harf matrisindeki tüm hedef harfleri eksiksiz topla.",
      category: "vision",
      catLabel: "Görüş Alanı",
      icon: ICONS.type,
      metricUnit: "sn",
      lowerIsBetter: true,
      tip: "Satırları tek tek okumak yerine 2-3 satırlık bloklar halinde tara."
    },
    {
      id: "eye_saccade",
      name: "Göz Kası & Sakkad",
      shortDesc: "Yatay, Z ve sonsuzluk rotasında göz kaslarını hızlandır.",
      category: "vision",
      catLabel: "Görüş Alanı",
      icon: ICONS.eye,
      metricUnit: "%",
      lowerIsBetter: false,
      tip: "Başını sabit tut, yalnızca gözlerinle hedefi takip et ve yıldız belirdiğinde dokun."
    },
    {
      id: "memory_matrix",
      name: "Hafıza Matrisi",
      shortDesc: "Anlık yanan kare desenini zihninde tut ve eksiksiz işaretle.",
      category: "memory",
      catLabel: "Hafıza",
      icon: ICONS.layers,
      metricUnit: "svy",
      lowerIsBetter: false,
      tip: "Kareleri tek tek değil, oluşturdukları geometrik şekil olarak hatırla."
    },
    {
      id: "stroop",
      name: "Stroop Odak",
      shortDesc: "Yazılan kelimeyi değil, harflerin mürekkep rengini hızla seç.",
      category: "focus",
      catLabel: "Odak",
      icon: ICONS.palette,
      metricUnit: "ms",
      lowerIsBetter: true,
      tip: "Otomatik okuma dürtüsünü bastırıp yalnızca renge odaklan."
    },
    {
      id: "flash_read",
      name: "Anlık Flaş (Takistoskop)",
      shortDesc: "Saliseler içinde parlayıp kaybolan kelime grubunu yakala.",
      category: "speed",
      catLabel: "Hız",
      icon: ICONS.zap,
      metricUnit: "%",
      lowerIsBetter: false,
      tip: "Ekrandaki tüm ifadeyi tek bir göz fotoğrafı gibi bütüncül algıla."
    }
  ];

  // Kelimeyi Bul & Piramit için zengin Türkçe kelimeler
  const TR_WORDS = [
    "kitap", "kalem", "bilgi", "zihin", "odak", "hız", "güneş", "deniz", "orman", "bulut",
    "yıldız", "zaman", "hayal", "bilim", "sanat", "müzik", "renk", "ışık", "gölge", "rüzgar",
    "yağmur", "toprak", "nehir", "dağ", "vadi", "köprü", "şehir", "sokak", "pencere", "kapı",
    "bahçe", "çiçek", "yaprak", "ağaç", "meyve", "tohum", "kök", "dalga", "sahil", "liman",
    "gemi", "pusula", "harita", "yolcu", "macera", "keşif", "deney", "formül", "atom", "enerji",
    "kuvvet", "denge", "ritim", "uyum", "düzen", "sistem", "mantık", "algı", "hafıza", "dikkat",
    "kavram", "anlam", "cümle", "satır", "sayfa", "bölüm", "roman", "öykü", "şiir", "deneme",
    "yazar", "okur", "sözlük", "kültür", "tarih", "çağ", "miras", "gelecek", "umut", "cesaret",
    "sabır", "emek", "başarı", "hedef", "plan", "strateji", "yöntem", "pratik", "beceri", "ustalık",
    "süreç", "gelişim", "değişim", "dönüşüm", "yenilik", "tasarım", "mimari", "yapı", "köşe", "merkez",
    "çember", "çizgi", "nokta", "açı", "ölçü", "oran", "hızla", "sessiz", "berrak", "derin",
    "geniş", "parlak", "canlı", "sakin", "güçlü", "esnek", "keskin", "net", "akıcı", "tutarlı"
  ];

  // Kelime Zinciri — Birbirine çok benzeyen Türkçe kelime grupları [çoğunluk, farklı]
  const SIMILAR_WORD_SETS = [
    ["kalem", "kelam"], ["saray", "saraç"], ["duygu", "durgu"], ["kargo", "karga"],
    ["masal", "masaj"], ["bahar", "buhar"], ["karar", "zarar"], ["sabır", "satır"],
    ["tarım", "yarım"], ["deniz", "beniz"], ["bulut", "burut"], ["haber", "hedef"],
    ["sayfa", "saygı"], ["kurul", "kural"], ["düşün", "düşük"], ["sıcak", "sıçak"],
    ["yazar", "pazar"], ["kesin", "kesik"], ["derin", "serin"], ["güneş", "güreş"],
    ["orman", "ortam"], ["çizgi", "dizgi"], ["parça", "parka"], ["kapak", "kavak"],
    ["köprü", "köpük"], ["bilgi", "silgi"], ["dalga", "damga"], ["kilit", "kilim"],
    ["vakit", "nakit"], ["seçim", "geçim"], ["yazım", "yarım"], ["bölüm", "ölüm"],
    ["çanak", "yanak"], ["topuk", "topuz"], ["sütun", "bütün"], ["kemer", "kader"],
    ["metin", "çetin"], ["roman", "zaman"], ["süreç", "sürat"], ["anlam", "anlat"],
    ["görüş", "dönüş"], ["kavga", "kaygı"], ["çevre", "çehre"], ["hızır", "hazır"],
    ["kanıt", "yanıt"], ["sınır", "sinir"], ["yöntem", "yönter"], ["katkı", "yatkı"],
    ["gölge", "bölge"], ["doku", "koku"], ["çember", "kamber"], ["kısım", "kasım"]
  ];

  // Kayan Kelimeler — Kategorili kelime havuzu
  const WORD_CATEGORIES = [
    {
      name: "Doğa & Hava",
      targets: ["yağmur", "orman", "nehir", "bulut", "rüzgar", "dağ", "güneş", "yıldız", "yaprak", "toprak", "deniz", "şelale", "vadi", "şimşek", "gökkuşağı"],
      distractors: ["kalem", "masa", "telefon", "kitap", "araba", "saat", "gözlük", "bina", "klavye", "kapı", "pencere", "defter", "çanta", "ekran", "sandalye", "lamba", "köprü", "bilet"]
    },
    {
      name: "Hayvanlar",
      targets: ["kartal", "yunus", "tilki", "aslan", "kaplan", "baykuş", "geyik", "kırlangıç", "panda", "kaplumbağa", "sincap", "balina", "şahin", "leopar", "penguen"],
      distractors: ["bulut", "çekiç", "bardak", "yastık", "halı", "harita", "pusula", "kitap", "keman", "kale", "gemi", "fener", "tuğla", "şemsiye", "merdiven", "kavanoz", "ayna", "defter"]
    },
    {
      name: "Bilim & Teknoloji",
      targets: ["algoritma", "uydu", "teleskop", "molekül", "mikroskop", "kuantum", "sensör", "işlemci", "yörünge", "lazer", "nöron", "genom", "veri", "enerji", "foton"],
      distractors: ["ekmek", "perde", "yorgan", "bahçe", "sepet", "kavanoz", "kaşık", "fırça", "kilim", "çorap", "ceket", "şapka", "tencere", "tabak", "limon", "çilek", "badem", "ceviz"]
    },
    {
      name: "Duygu & Zihin",
      targets: ["merak", "odak", "sabır", "cesaret", "huzur", "umut", "sevgi", "neşe", "hayret", "güven", "empati", "bilgelik", "kararlılık", "sezgi", "farkındalık"],
      distractors: ["çivi", "kablo", "tuğla", "beton", "vites", "lastik", "motor", "boru", "vida", "somun", "demir", "cam", "ahşap", "karton", "plastik", "bakır", "çelik", "kum"]
    }
  ];

  // Takistoskop (Anlık Flaş) ifadeleri [doğru, çeldirici1, çeldirici2, çeldirici3]
  const FLASH_PHRASES = [
    ["derin nefes al", "serin nefes al", "derin sesler al", "derin nefes ver"],
    ["sessiz gece yarısı", "sessiz sabah yarısı", "sensiz gece yarısı", "sessiz gece ışığı"],
    ["hızlı okuma sanatı", "hızlı yazma sanatı", "hızlı okuma sınavı", "gizli okuma sanatı"],
    ["zihin sınır tanımaz", "zihin kural tanımaz", "zaman sınır tanımaz", "zihin sabır tanımaz"],
    ["berrak mavi gökyüzü", "parlak mavi gökyüzü", "berrak sarı gökyüzü", "berrak mavi yeryüzü"],
    ["bilgi güç demektir", "bilgi hız demektir", "sevgi güç demektir", "bilgi ışık demektir"],
    ["düzenli çalışma başarısı", "düzenli okuma başarısı", "güvenli çalışma başarısı", "düzenli çalışma süresi"],
    ["keskin odak noktası", "keskin bakış noktası", "serin odak noktası", "keskin odak çizgisi"],
    ["geniş görüş açısı", "derin görüş açısı", "geniş dönüş açısı", "geniş görüş alanı"],
    ["yeni fikirler üret", "yeni kitaplar üret", "eski fikirler üret", "yeni filmler üret"],
    ["zamanı verimli kullan", "zamanı dikkatli kullan", "parayı verimli kullan", "zamanı verimli harca"],
    ["parlak yıldız kümesi", "parlak güneş kümesi", "berrak yıldız kümesi", "parlak yıldız çizgisi"],
    ["akıcı metin taraması", "akıcı kitap taraması", "hızlı metin taraması", "akıcı metin araması"],
    ["güçlü hafıza tekniği", "güçlü okuma tekniği", "hızlı hafıza tekniği", "güçlü hafıza taktiği"],
    ["sakin deniz kıyısı", "derin deniz kıyısı", "sakin nehir kıyısı", "sakin deniz dalgası"],
    ["doğru strateji belirle", "doğru hedefi belirle", "farklı strateji belirle", "doğru strateji geliştir"],
    ["sabah erken uyan", "akşam erken uyan", "sabah erken yürü", "sabah hızlı uyan"],
    ["kitap sayfaları çevrildi", "defter sayfaları çevrildi", "kitap kapakları çevrildi", "kitap sayfaları açıldı"],
    ["beyin esnek organdır", "beyin hızlı organdır", "kalp esnek organdır", "beyin esnek yapıdır"],
    ["dikkat dağıtıcı engeller", "dikkat toplayıcı engeller", "dikkat dağıtıcı sesler", "dikkat dağıtıcı etkenler"],
    ["küçük adımlar büyür", "büyük adımlar büyür", "küçük hayaller büyür", "küçük adımlar yürür"],
    ["uzun yolculuk başlar", "kısa yolculuk başlar", "uzun hikâye başlar", "uzun yolculuk biter"],
    ["bilimsel veri analizi", "bilimsel konu analizi", "bilişsel veri analizi", "bilimsel veri sentezi"],
    ["renkli hayal dünyası", "canlı hayal dünyası", "renkli kitap dünyası", "renkli rüya dünyası"]
  ];

  // Stroop Renkleri
  const STROOP_COLORS = [
    { name: "KIRMIZI", hex: "#ef4444" },
    { name: "MAVİ", hex: "#3b82f6" },
    { name: "YEŞİL", hex: "#22c55e" },
    { name: "SARI", hex: "#eab308" },
    { name: "MOR", hex: "#a855f7" },
    { name: "TURUNCU", hex: "#f97316" }
  ];

  // 8 Kaliteli, Gerçek Türkçe Okuma Metni + Anlama Soruları
  const LIBRARY = [
    {
      id: "lib-speed-science",
      title: "Gözümüz Bir Sayfayı Aslında Nasıl Okur?",
      category: "Bilim",
      readTime: "2 dk",
      text: `Çoğu insan kitap okurken gözlerinin satır boyunca pürüzsüz bir kamera gibi kaydığını zanneder. Oysa göz izleme cihazlarıyla yapılan nörobilim araştırmaları bunun tam tersini gösterir. Okuma sırasında gözlerimiz "sakkad" adı verilen ani sıçramalar yapar ve her sıçramanın ardından yaklaşık iki yüz elli milisaniye boyunca tek bir noktada durur. Bu kısa duraklamalara "fiksasyon" denir ve beynimiz görsel bilgiyi yalnızca bu duraklama anlarında işler.

Ortalama bir okuyucu her kelimede ayrı bir duraklama yapar; dahası metin boyunca sık sık geriye dönerek aynı kelimeleri tekrar okur. "Regresyon" adı verilen bu geri dönüş alışkanlığı, toplam okuma süresinin neredeyse üçte birini tüketir. Bir diğer yavaşlatıcı etken ise "subvokalizasyon", yani okurken kelimeleri zihnin içinden seslendirme alışkanlığıdır. İnsan konuşma hızı dakikada yaklaşık yüz elli ile iki yüz kelime arasında sınırlı olduğundan, her kelimeyi içinden seslendiren bir okuyucu bu doğal tavanı kolayca aşamaz.

Hızlı okuma eğitiminin temel amacı göz kaslarını zorlamak değil, beynin tek bir fiksasyonda kavradığı kelime sayısını genişletmektir. Schulte tabloları ve çevresel görüş egzersizleri, gözün tek noktaya baktığında yanlardaki kelimeleri de tanıyabilmesini sağlar. Böylece bir satırda on duraklama yapmak yerine üç veya dört geniş sıçramayla tüm anlam bloğu yakalanır. Regresyon azaldıkça zihin metnin akışından kopmaz ve beklenenin aksine anlama oranı da yükselir.`,
      questions: [
        {
          q: "Gözün okuma sırasında kısa süre durarak bilgiyi işlediği anlara ne ad verilir?",
          options: ["Sakkad", "Fiksasyon", "Regresyon", "Subvokalizasyon"],
          answer: 1
        },
        {
          q: "Metne göre 'regresyon' alışkanlığı toplam okuma süresinin yaklaşık ne kadarını tüketir?",
          options: ["Onda birini", "Yarısını", "Üçte birini", "Dörtte üçünü"],
          answer: 2
        },
        {
          q: "İç seslendirme (subvokalizasyon) okuma hızını neden sınırlar?",
          options: [
            "Göz kaslarını yorduğu için",
            "İnsan konuşma hızı dakikada 150-200 kelime civarında sınırlı olduğu için",
            "Kelimelerin anlamını unutturduğu için",
            "Sadece sesli kitaplarda görüldüğü için"
          ],
          answer: 1
        },
        {
          q: "Hızlı okuma eğitiminin temel amacı nedir?",
          options: [
            "Kelimelerin yarısını atlamak",
            "Sayfaları olabildiğince hızlı çevirmek",
            "Tek bir fiksasyonda kavranan kelime sayısını genişletmek",
            "Göz kırpma sayısını sıfırlamak"
          ],
          answer: 2
        }
      ]
    },
    {
      id: "lib-neuroplasticity",
      title: "Nöroplastisite: Yetişkin Beynin Yenilenme Gücü",
      category: "Psikoloji",
      readTime: "2 dk",
      text: `Yirminci yüzyılın büyük bir bölümünde bilim insanları, insan beyninin çocukluk döneminden sonra sabitlendiğine ve yetişkinlikte yeni bağlantılar kuramadığına inanıyordu. Ancak son otuz yılda geliştirilen manyetik rezonans görüntüleme teknikleri bu görüşü kökten değiştirdi. Bugün beynimizin yaşam boyu kendini yeniden şekillendirebildiğini biliyoruz; bilim dünyası bu olağanüstü esnekliğe "nöroplastisite" adını veriyor.

Bunun en ünlü kanıtlarından biri Londra taksi şoförleri üzerinde yapılan araştırmadır. Londra'da lisans alabilmek için adayların yirmi beş bin sokağı ve binlerce önemli noktayı ezberlemesi gerekir. Araştırmacılar, bu zorlu sınavı geçen şoförlerin beyinlerinde mekânsal hafızadan sorumlu olan hipokampus bölgesinin, diğer insanlara kıyasla belirgin biçimde daha büyük olduğunu keşfetti. Üstelik şoförler emekli olup bu beceriyi kullanmayı bıraktıklarında söz konusu bölgenin hacmi zamanla normale dönüyordu.

Nöroplastisitenin altın kuralı basittir: "Birlikte ateşlenen nöronlar birbirine bağlanır." Yeni bir dil öğrenmek, enstrüman çalmak, düzenli bilişsel egzersizler yapmak veya odaklanma pratiği geliştirmek mevcut sinir yollarını güçlendirir ve yeni köprüler oluşturur. Önemli olan uzun saatler boyunca tek seferlik zorlamalar değil, beynin sınırlarını hafifçe zorlayan kısa ama düzenli günlük antrenmanlardır. Tıpkı bir kas gibi, dikkat ve çalışma belleği de düzenli kullanıldıkça güçlenir.`,
      questions: [
        {
          q: "Beynin yaşam boyu kendini yeniden şekillendirebilme yeteneğine ne ad verilir?",
          options: ["Hipokampus", "Nöroplastisite", "Fiksasyon", "Sinaptik yorgunluk"],
          answer: 1
        },
        {
          q: "Londra taksi şoförlerinde belirgin biçimde büyüdüğü gözlemlenen beyin bölgesi hangisidir?",
          options: ["Amigdala", "Beyincik", "Hipokampus", "Talamus"],
          answer: 2
        },
        {
          q: "Emekli olan taksi şoförlerinde ne gözlemlenmiştir?",
          options: [
            "Hipokampus daha da büyümüştür",
            "Hiçbir değişiklik olmamıştır",
            "İlgili bölgenin hacmi zamanla normale dönmüştür",
            "Görme yetenekleri artmıştır"
          ],
          answer: 2
        },
        {
          q: "Metne göre beyin gelişimi için en etkili çalışma yaklaşımı hangisidir?",
          options: [
            "Haftada bir gün çok uzun saatler çalışmak",
            "Sadece kolay ve bildik görevleri tekrarlamak",
            "Beynin sınırlarını hafifçe zorlayan kısa ama düzenli günlük antrenmanlar",
            "Yalnızca çocukluk döneminde eğitim almak"
          ],
          answer: 2
        }
      ]
    },
    {
      id: "lib-deep-work",
      title: "Bölünmüş Dikkat Çağında Derin Odaklanma",
      category: "Üretkenlik",
      readTime: "2 dk",
      text: `Modern dünyada telefon bildirimleri, kısa videolar ve bitmek bilmeyen mesaj akışları dikkatimizi küçük parçalara bölüyor. Kaliforniya Üniversitesi'nde yapılan dikkat araştırmaları, bir işten başka bir işe geçtiğimizde veya yalnızca birkaç saniyeliğine bir bildirime baktığımızda beynin önceki göreve tam derinlikle dönmesinin ortalama yirmi üç dakika sürdüğünü ortaya koyuyor. Psikolojide buna "dikkat kalıntısı" etkisi deniyor.

Aynı anda birden fazla iş yaptığımızı sandığımızda beyin aslında işleri paralel yürütmez; bunun yerine bir görevden diğerine hızla geçiş yapar. Her geçiş, çalışma belleğinde görünmez bir enerji vergisi oluşturur. Sonuç olarak gün sonunda çok yorulmuş hissetmemize rağmen anlamlı ve kalıcı bir üretim ortaya koyamayız. Kitap okurken bir sayfanın sonuna gelip az önce ne okuduğunu hatırlayamamak da çoğu zaman bu bölünmüş zihin hâlinin doğrudan yansımasıdır.

Derin odaklanmayı geri kazanmak için iradeden önce çevreyi tasarlamak gerekir. Çalışma veya okuma seansına başlamadan önce telefonu sessize alıp görüş alanından uzaklaştırmak, yalnızca tek bir göreve ayrılmış yirmi beş dakikalık bloklar oluşturmak zihne yeniden tek kanalda kalmayı öğretir. Başlangıçta sessizlik rahatsız edici gelebilir; ancak birkaç hafta içinde beynin ödül sistemi sürekli uyaran aramaktan vazgeçip derin anlamanın verdiği sakin tatmine yönelir.`,
      questions: [
        {
          q: "Bir bildirimle bölündükten sonra beynin önceki işe tam derinlikle dönmesi ortalama ne kadar sürer?",
          options: ["2 dakika", "10 dakika", "23 dakika", "45 dakika"],
          answer: 2
        },
        {
          q: "Görev değiştirmenin zihinde bıraktığı olumsuz etkiye psikolojide ne ad verilir?",
          options: ["Dikkat kalıntısı", "Çift odaklanma", "Zihin hızlanması", "Görsel hafıza"],
          answer: 0
        },
        {
          q: "Aynı anda birden fazla iş yaparken beyin gerçekte ne yapar?",
          options: [
            "İki işi kusursuz biçimde paralel yürütür",
            "Enerji tasarrufu moduna geçer",
            "Görevler arasında hızla geçiş yaparak enerji vergisi öder",
            "Sadece kolay işi seçer"
          ],
          answer: 2
        },
        {
          q: "Metne göre derin odaklanmayı geri kazanmak için iradeden önce ne yapılmalıdır?",
          options: [
            "Daha fazla kahve içmek",
            "Çevreyi tasarlamak (bildirimleri ve telefonu uzaklaştırmak)",
            "Aynı anda müzik ve video açmak",
            "Sadece gece geç saatlerde çalışmak"
          ],
          answer: 1
        }
      ]
    },
    {
      id: "lib-voyager",
      title: "Yıldızlararası Sessizlikteki Elçi: Voyager 1",
      category: "Uzay",
      readTime: "2 dk",
      text: `1977 yılının Eylül ayında fırlatılan Voyager 1 uzay aracı, başlangıçta yalnızca Jüpiter ve Satürn'ü yakından incelemek üzere tasarlanmıştı. O dönemdeki mühendisler aracın beş yıl kadar görev yapmasını bekliyordu. Ancak neredeyse yarım asır geçmesine rağmen Voyager 1 hâlâ Dünya'ya veri göndermeyi sürdürüyor ve insan yapımı en uzak nesne unvanını elinde tutuyor.

Bugün Dünya'dan yirmi dört milyar kilometreden fazla uzaklıkta bulunan bu uzay sondasından gelen bir radyo sinyalinin ışık hızıyla bize ulaşması yirmi iki saatten uzun sürüyor. Voyager 1, 2012 yılında Güneş'in manyetik etkisinin baskın olduğu heliosfer sınırını aşarak yıldızlararası uzaya giren ilk insan yapımı araç oldu. Üzerinde yer alan bilgisayarların toplam belleği bugünkü sıradan bir akıllı telefonun belleğinin yüz binde biri bile değil; buna rağmen mühendisler hâlâ uzaktan yazılım yamaları göndererek aracı ayakta tutabiliyor.

Voyager 1'in gövdesine yerleştirilmiş altın kaplama bakır plak ise belki de insanlığın en şiirsel girişimidir. Ünlü astronom Carl Sagan öncülüğünde hazırlanan bu "Altın Plak", elli beş farklı dilde selamlama mesajları, Dünya'nın doğa sesleri, Bach'tan Anadolu ezgilerine uzanan müzikler ve yüz on beş fotoğraf içeriyor. Araç yakıtı tükendikten milyonlarca yıl sonra bile bu sessiz zaman kapsülü galaksi boyunca süzülmeye devam edecek.`,
      questions: [
        {
          q: "Voyager 1 uzay aracı hangi yılda fırlatılmıştır?",
          options: ["1969", "1977", "1986", "1995"],
          answer: 1
        },
        {
          q: "Voyager 1'den gönderilen bir radyo sinyalinin Dünya'ya ulaşması yaklaşık ne kadar sürer?",
          options: ["8 dakika", "3 saat", "22 saatten uzun", "1 hafta"],
          answer: 2
        },
        {
          q: "Voyager 1, 2012 yılında hangi sınırı aşarak tarihe geçmiştir?",
          options: ["Mars yörüngesini", "Asteroit kuşağını", "Heliosfer sınırını (yıldızlararası uzay)", "Samanyolu galaksisini"],
          answer: 2
        },
        {
          q: "Araçtaki 'Altın Plak' kimin öncülüğünde hazırlanmıştır?",
          options: ["Stephen Hawking", "Carl Sagan", "Edwin Hubble", "Galileo Galilei"],
          answer: 1
        }
      ]
    },
    {
      id: "lib-sleep-memory",
      title: "Uyku Sırasında Beynin Gece Vardiyası",
      category: "Biyoloji",
      readTime: "2 dk",
      text: `Uyku çoğu zaman pasif bir dinlenme ve zaman kaybı gibi görülse de nörobilim açısından beynin en yoğun bakım ve düzenleme saatleridir. Gün boyunca öğrendiğimiz bilgiler, okuduğumuz sayfalar ve yaşadığımız deneyimler ilk olarak hipokampusta geçici bir tampon bellekte tutulur. Gece derin uykuya geçtiğimizde beyin bu kırılgan anıları adeta bir arşiv görevlisi gibi uzun süreli bellek olan neokortekse aktarır ve sağlamlaştırır.

Derin uyku aşamasında ayrıca beynin "glimfatik sistem" adı verilen benzersiz temizlik ağı devreye girer. Uyanıkken dar olan beyin hücreleri arasındaki boşluklar uyku sırasında yüzde altmışa kadar genişler; böylece beyin omurilik sıvısı gün boyunca biriken metabolik atıkları yıkayıp uzaklaştırır. Yetersiz uyuduğumuz günlerde zihnimizin sisli olmasının, okuduğumuzu zor kavramamızın ve odaklanma süremizin düşmesinin biyolojik sebebi tam olarak bu temizliğin yarım kalmasıdır.

REM uykusu olarak bilinen rüya evresinde ise beyin öğrendiğimiz bilgileri eski anılarla yaratıcı biçimde harmanlar. Bu yüzden zor bir problem üzerinde saatlerce düşünüp çözüm bulamadığımızda, iyi bir gece uykusunun ardından sabah çözümün bir anda zihnimizde belirmesi tesadüf değildir. Kısacası hızlı öğrenmek ve güçlü bir hafızaya sahip olmak isteyen herkes için kaliteli uyku, çalışmanın kendisi kadar vazgeçilmezdir.`,
      questions: [
        {
          q: "Gün boyunca öğrenilen bilgiler uykuda hipokampustan hangi bölgeye aktarılır?",
          options: ["Neokortekse", "Omuriliğe", "Beyinciğe", "Göz sinirine"],
          answer: 0
        },
        {
          q: "Uyku sırasında devreye giren beynin temizlik ağına ne ad verilir?",
          options: ["Sakkad ağı", "Glimfatik sistem", "Korteks filtresi", "Nöral pompa"],
          answer: 1
        },
        {
          q: "Uyku sırasında beyin hücreleri arasındaki boşluklar ne kadar genişler?",
          options: ["Yüzde ona kadar", "Yüzde yirmiye kadar", "Yüzde altmışa kadar", "Hiç değişmez"],
          answer: 2
        },
        {
          q: "REM uykusunun zihinsel işlevi metinde nasıl tanımlanmıştır?",
          options: [
            "Sadece kasları dinlendirir",
            "Yeni bilgileri eski anılarla yaratıcı biçimde harmanlar",
            "Tüm eski anıları siler",
            "Beyin aktivitesini tamamen durdurur"
          ],
          answer: 1
        }
      ]
    },
    {
      id: "lib-printing-press",
      title: "Matbaadan Dijital Ekrana Okumanın Evrimi",
      category: "Tarih",
      readTime: "2 dk",
      text: `On beşinci yüzyılın ortalarına kadar bir kitaba sahip olmak yalnızca kralların, manastırların ve çok zengin ailelerin ulaşabileceği bir ayrıcalıktı. Her kitap elle, aylar süren titiz bir emekle kopyalanırdı. Johannes Gutenberg'in 1440 civarında hareketli metal harflerle kurduğu matbaa, bilginin maliyetini dramatik biçimde düşürdü. Sadece elli yıl içinde Avrupa'da milyonlarca kitap basıldı ve okuryazarlık tarihte ilk kez dar bir zümrenin tekelinden çıktı.

İlginç bir tarihsel ayrıntı, antik çağlarda ve ortaçağın büyük bölümünde insanların neredeyse her zaman sesli okuduğudur. Sessiz okuma öylesine sıradışıydı ki dördüncü yüzyılda Aziz Augustinus, hocası Ambrosius'un dudaklarını bile kıpırdatmadan kitap okuduğunu gördüğünde büyük bir şaşkınlıkla bunu hatıralarına not düşmüştü. Kelimeler arasına boşluk koyma geleneği ve noktalama işaretlerinin yaygınlaşmasıyla birlikte sessiz ve hızlı okuma modern zihnin temel alışkanlığına dönüştü.

Bugün ise matbaadan sonraki en büyük kırılmayı yaşıyoruz: kâğıttan ekrana geçiş. Akıllı telefonlar bize tarihin en büyük kütüphanesini cebimizde taşıma imkânı veriyor; fakat aynı zamanda hızla kaydırma ve yüzeysel tarama alışkanlığını da tetikliyor. Dijital çağın bilinçli okuyucusu, teknolojiye direnmek yerine ekranı bilinçli bir odaklanma ve hızlı anlama aracına dönüştürebilen kişidir.`,
      questions: [
        {
          q: "Johannes Gutenberg'in hareketli metal harfli matbaayı kurduğu dönem hangisidir?",
          options: ["1240 civarı", "1440 civarı", "1640 civarı", "1840 civarı"],
          answer: 1
        },
        {
          q: "Aziz Augustinus, hocası Ambrosius'u okurken gördüğünde neden şaşırmıştır?",
          options: [
            "Çok büyük bir kitap okuduğu için",
            "Karanlıkta okuduğu için",
            "Dudaklarını bile kıpırdatmadan sessiz okuduğu için",
            "Kitabı tersten okuduğu için"
          ],
          answer: 2
        },
        {
          q: "Sessiz ve hızlı okumanın yaygınlaşmasında hangi yenilikler rol oynamıştır?",
          options: [
            "Kelimeler arasına boşluk koyma ve noktalama işaretleri",
            "Renkli kapak tasarımları",
            "Sadece taş tablet kullanımı",
            "Yüksek sesli okuma kulüpleri"
          ],
          answer: 0
        },
        {
          q: "Metne göre dijital çağın bilinçli okuyucusu kimdir?",
          options: [
            "Ekranlardan tamamen uzak duran kişi",
            "Sadece kısa başlıkları okuyan kişi",
            "Ekranı bilinçli bir odaklanma ve hızlı anlama aracına dönüştürebilen kişi",
            "Günde on saat sosyal medyada gezen kişi"
          ],
          answer: 2
        }
      ]
    },
    {
      id: "lib-biomimicry",
      title: "Doğadan İlham Alan Mühendislik: Biyomimikri",
      category: "Teknoloji",
      readTime: "2 dk",
      text: `Doğa, üç milyar sekiz yüz milyon yıllık bir araştırma ve geliştirme laboratuvarıdır. Hayatta kalmayı başaran her canlı türü, enerji verimliliği ve dayanıklılık konusunda kusursuza yakın çözümler geliştirmiştir. İnsanların doğadaki bu tasarımları gözlemleyip mühendislik problemlerini çözmek için uyarlamasına "biyomimikri" adı verilir.

Biyomimikrinin en çarpıcı örneklerinden biri Japonya'nın ünlü hızlı treni Shinkansen'dir. İlk nesil trenler tünellerden saatte üç yüz kilometre hızla çıkarken hava basıncındaki ani değişim yüzünden kulakları sağır eden bir sonik patlama sesi üretiyordu. Kuş gözlemcisi de olan baş mühendis Eiji Nakatsu, yalıçapkını kuşunun havadan suya neredeyse hiç sıçrama yapmadan dalış yapabildiğini fark etti. Trenin burnu yalıçapkınının uzun ve aerodinamik gagasına göre yeniden tasarlandığında hem gürültü sorunu çözüldü hem de tren yüzde on beş daha az elektrikle yüzde on daha hızlı gitmeye başladı.

Benzer biçimde cırt cırt bantlar dulavrat otunun kancalı tohumlarından, kendi kendini temizleyen boyalar nilüfer yaprağının mikroskobik yüzey yapısından, rüzgâr türbinlerinin tırtıklı kanatları ise kambur balinanın yüzgeçlerinden ilham alınarak geliştirilmiştir. Doğayı dikkatle okumayı bilen bir göz, en karmaşık teknik soruların yanıtını çoğu zaman bir yaprağın ya da kuş kanadının tasarımında bulur.`,
      questions: [
        {
          q: "Doğadaki tasarımlardan ilham alarak mühendislik çözümleri üretmeye ne ad verilir?",
          options: ["Nöromimari", "Biyomimikri", "Aerodinamik", "Ekolojizm"],
          answer: 1
        },
        {
          q: "Japon hızlı treni Shinkansen'in burun tasarımı hangi canlıdan esinlenmiştir?",
          options: ["Şahin", "Yunus", "Yalıçapkını kuşu", "Kambur balina"],
          answer: 2
        },
        {
          q: "Yeni burun tasarımı trenin performansını nasıl etkilemiştir?",
          options: [
            "Sadece görünüşünü güzelleştirmiştir",
            "Gürültüyü azaltmış, %15 daha az enerjiyle %10 daha fazla hız sağlamıştır",
            "Trenin ağırlığını iki katına çıkarmıştır",
            "Hızı düşürmüştür"
          ],
          answer: 1
        },
        {
          q: "Kendi kendini temizleyen boyalar hangi doğal yapıdan ilham almıştır?",
          options: ["Dulavrat otu tohumu", "Nilüfer yaprağı", "Kambur balina yüzgeci", "Çam kozalağı"],
          answer: 1
        }
      ]
    },
    {
      id: "lib-stoic-focus",
      title: "Zihinsel Sükûnet ve Kontrol Çemberi",
      category: "Felsefe",
      readTime: "2 dk",
      text: `İki bin yıl önce yaşamış Stoacı filozof Epiktetos, insanın huzurunu ve zihinsel berraklığını korumak için şaşırtıcı derecede sade bir ayrım önerir: "Hayatta bazı şeyler bizim kontrolümüzdedir, bazı şeyler ise değildir." Hava durumu, geçmişte yaşanan hatalar veya başkalarının hakkımızda ne düşündüğü bizim kontrol alanımızın dışındadır. Buna karşılık kendi tepkilerimiz, zamanımızı nasıl harcadığımız, dikkatimizi neye verdiğimiz ve karakterimiz bütünüyle bizim elimizdedir.

Zihnimizi en çok yoran şey, kontrol edemediğimiz olaylar hakkında durmaksızın kaygılanmaktır. Bu kaygı, tıpkı bir bilgisayarın arka planında çalışan ağır programlar gibi bilişsel kapasitemizi tüketir. Odaklanmak, yaratıcı düşünmek veya okuduğumuz zor bir metni kavramak istediğimizde elimizde yeterince zihinsel alan kalmaz. Oysa enerjiyi yalnızca etki edebileceğimiz çembere yönlendirdiğimizde şaşırtıcı bir hafiflik ve netlik doğar.

Roma İmparatoru ve Stoacı düşünür Marcus Aurelius, savaş çadırlarında geceleri kendine yazdığı notlarda bu ilkeyi sürekli hatırlatır: "Engel, yolun kendisidir." Karşılaştığımız zorlukları şikâyet edilecek bir aksilik değil, sabır ve beceri kazanılacak bir antrenman sahası olarak görmek zihni güçlendirir. Gerçek ustalık, koşullar mükemmel olduğunda değil, gürültünün ortasında bile berrak kalabildiğimizde ortaya çıkar.`,
      questions: [
        {
          q: "Epiktetos'un önerdiği temel zihinsel ayrım nedir?",
          options: [
            "Zenginler ve yoksullar ayrımı",
            "Kontrolümüzde olanlar ve olmayanlar ayrımı",
            "Geçmiş ve gelecek ayrımı",
            "Bilim ve sanat ayrımı"
          ],
          answer: 1
        },
        {
          q: "Metne göre kontrol edemediğimiz olaylar hakkında kaygılanmak neye benzetilmiştir?",
          options: [
            "Bilgisayarın arka planında çalışan ağır programlara",
            "Hızlı akan bir nehre",
            "Büyük bir kütüphaneye",
            "Keskin bir kılıca"
          ],
          answer: 0
        },
        {
          q: "Geceleri kendine yazdığı notlarla tanınan Stoacı Roma İmparatoru kimdir?",
          options: ["Julius Caesar", "Seneca", "Marcus Aurelius", "Neron"],
          answer: 2
        },
        {
          q: "Metne göre gerçek zihinsel ustalık ne zaman ortaya çıkar?",
          options: [
            "Tüm koşullar mükemmel olduğunda",
            "Hiçbir zorlukla karşılaşılmadığında",
            "Gürültünün ve zorlukların ortasında bile berrak kalabildiğimizde",
            "Sadece yalnız yaşandığında"
          ],
          answer: 2
        }
      ]
    }
  ];

  const TR_ALPHABET = "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ".split("");

  return {
    ICONS,
    DRILLS,
    TR_WORDS,
    SIMILAR_WORD_SETS,
    WORD_CATEGORIES,
    FLASH_PHRASES,
    STROOP_COLORS,
    LIBRARY,
    TR_ALPHABET
  };
})();
