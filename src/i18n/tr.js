const tr = {
    language: 'Dil',
    theme: 'Tema',
    themes: { system: 'Sistem', light: 'Açık', dark: 'Koyu' },
    update: {
        available: (latest) => `${latest} sürümü çıktı`,
        news: 'Yenilikleri gör',
        how: 'Nasıl güncellenir',
    },
    fullscreen: { enter: 'Tam ekran', exit: 'Tam ekrandan çık' },
    loading: 'Uygulamaların yükleniyor…',
    justNow: 'az önce',
    refresh: 'Yenile',
    refreshing: 'Yenileniyor…',
    cancel: 'Vazgeç',
    close: 'Kapat',
    retry: 'Tekrar dene',
    both: {
        stores: 'İki mağaza',
        stars: 'Tüm puanlar',
        versions: 'Tüm sürümler',
    },
    store: 'Mağaza',
    stars: 'Puan',
    starCount: (count) => `${count} yıldız`,
    outOfFive: (score) => `5 üzerinden ${score} yıldız`,
    reviewCount: (_count, text) => `${text} yorum`,

    layout: {
        edit: 'Düzenle',
        done: 'Tamam',
        reset: 'Varsayılan düzen',
        hint: 'Kutuyu sürükle ya da menüden sırasını seç. Bu tarayıcıda kaydedilir.',
        position: (title) => `Kutunun sırası: ${title}`,
    },

    settings: {
        title: 'Ayarlar',
        open: (title) => `Ayarlar: ${title}`,
        reset: 'Varsayılana dön',
        names: {
            chart: 'Grafik',
            period: 'Dönem',
            store: 'Mağaza',
            show: 'Göster',
            days: 'Dönem',
            limit: 'Kaç tane',
            detail: 'Ayrıntı',
            few: 'Az yorumlu sürümler',
            sort: 'Sıralama',
            order: 'Sıralama',
            target: 'Hedef',
        },
        choices: {
            chart: { beats: 'Nabız', columns: 'Sütun' },
            period: {
                30: 'Son 30 gün',
                90: 'Son 90 gün',
                365: 'Son 1 yıl',
                all: 'Tümü',
            },
            store: {
                all: 'İki mağaza',
                ios: 'App Store',
                android: 'Google Play',
            },
            show: {
                bad: '1-2 yıldız, cevapsız',
                critical: '1-3 yıldız, cevapsız',
                good: 'En iyiler, 4-5 yıldız',
            },
            days: (count) => `Son ${count} gün`,
            limit: (count) => String(count),
            target: (score) => score.toFixed(1).replace('.', ','),
            detail: { short: 'Kısa', full: 'Tam' },
            few: { show: 'Göster', hide: 'Gizle' },
            sort: {
                average: 'Ortalama puan',
                ratings: 'Puanlama sayısı',
                updated: 'Son güncelleme',
            },
            order: {
                newest: 'Önce en yeni',
                oldest: 'Önce en eski',
                lowest: 'Önce düşük puan',
                highest: 'Önce yüksek puan',
            },
        },
    },

    add: {
        country: 'Ülke',
        countryHint:
            'Linkte ülke yazmıyor. Puanlar, yorumlar ve sıralamalar bu ülkenin mağazasından gelir.',
        button: 'Uygulama ekle',
        first: 'İlk uygulamanı ekle',
        title: 'Uygulama ekle',
        ios: 'App Store linki',
        android: 'Google Play linki',
        competitor: 'Bu bir rakip uygulama',
        competitorHint:
            'Sadece seninkilerle karşılaştırılır, toplamlarına eklenmez',
        hint: 'Tek link yeterli. Diğer mağazayı sonradan iki linki birlikte girerek ekleyebilirsin.',
        busy: 'Mağazalar okunuyor…',
    },

    home: {
        overview: 'Genel bakış',
        emptyTitle: 'Uygulamalarının nabzını tut',
        emptyText:
            'Bir App Store veya Google Play linki yapıştır. Storebeat o andan itibaren puanını, yorumlarını ve sürümlerini takip eder.',
        average: 'Ortalama puan',
        ratings: 'Puanlama',
        installs: 'Android indirme',
        recent: 'Son 30 günün yorumları',
        differs: 'Mağazalardaki sürümler farklı',
    },

    attention: {
        handled: (author) => `Halledildi: ${author}`,
        undo: 'Geri al',
        open: 'Detay',
        title: 'İlgilenmen gerekenler',
        goodTitle: 'En iyi yorumlar',
        hints: {
            bad: (days) => `Son ${days} günün 1 ve 2 yıldızlı yorumları.`,
            critical: (days) =>
                `Son ${days} günün 1, 2 ve 3 yıldızlı yorumları.`,
            good: (days) => `Son ${days} günün 4 ve 5 yıldızlı yorumları.`,
        },
        none: 'Yok. Şu an cevap bekleyen bir şey görünmüyor.',
        noReply: 'Cevap yok',
        more: (count) => `Diğer ${count} tanesi Yorumlar bölümünde.`,
    },

    changes: {
        name: 'Son değişiklikler',
        title: (days) => `Son ${days} gün`,
        hint: 'Mağazalarda neler değişti.',
        released: (version, date) =>
            `${version} sürümü ${date} tarihinde yayına girdi`,
        newReviews: (count) =>
            count ? `${count} yeni yorum` : 'Yeni yorum yok',
        average: (score) => `ortalama ${score}`,
        before: (days, count, score) =>
            `Önceki ${days} günde ${count} yorum, ortalama ${score}`,
        ratings: (signed) => `${signed} puanlama`,
        score: (from, to) => `Puan ${from} iken ${to} oldu`,
        since: (date) => `Puanlama takibinin başlangıcı: ${date}`,
    },

    competitors: {
        title: 'Rakiplerinle yan yana',
        hint: 'Rakipler bu sayfadaki diğer sayılara eklenmez.',
        app: 'Uygulama',
        average: 'Ortalama',
        unhappy: '1-2 yıldız',
        updated: 'Son güncelleme',
        yours: 'Senin',
    },

    pulse: {
        title: 'Yorum nabzı',
        empty: 'Henüz yazılı yorum yok.',
        label: (count, date) =>
            `${date} tarihinden beri ${count} yorum; hepsi Yorumlar bölümünde listeleniyor`,
        older: 'Daha eski',
        newer: 'Daha yeni',
        today: 'Bugün',
    },

    categories: {
        bug: 'Hata',
        speed: 'Hız',
        request: 'Özellik isteği',
        price: 'Fiyat ve ödeme',
        support: 'Destek',
        praise: 'Övgü',
        other: 'Diğer',
    },

    share: { title: 'Yorumu paylaş', download: 'Resmi indir' },

    reviews: {
        handled: 'Hallettim',
        answer: 'Cevapla',
        replyIn: (name) => `Cevapla: ${name}`,
        download: 'CSV olarak indir',
        columns: [
            'Tarih',
            'Mağaza',
            'Uygulama',
            'Sürüm',
            'Yıldız',
            'Başlık',
            'Yorum',
            'Yazan',
            'Cevap',
            'Kategori',
            'Not',
        ],
        search: 'Yorumlarda ara',
        tabAll: 'Hepsi',
        tabNone: 'Kategorisiz',
        tabNote: 'Notlu',
        category: 'Kategori',
        pick: 'Kategori ekle',
        none: 'Kategorisiz',
        guessed: 'Otomatik',
        guessedHint:
            'Yorumdaki kelimelere göre seçildi. Yanlışsa başka birini seç.',
        all: 'Tamamını oku',
        less: 'Daha az göster',
        note: 'Notun',
        addNote: 'Not ekle',
        editNote: 'Notu düzenle',
        notePlaceholder: 'Mağazada görünmez. Silmek için boş bırak.',
        save: 'Kaydet',
        title: 'Yorumlar',
        empty: 'Henüz yazılı yorum yok.',
        noMatch: 'Bu filtrelere uyan yorum yok.',
        reply: 'Cevabın',
        more: 'Daha fazla göster',
    },

    versions: {
        title: 'Sürüme göre yorumlar',
        hint: (enough) =>
            `İki mağazadaki yazılı yorumların ortalaması, bu yüzden mağaza puanından farklıdır. Soluk satırlarda ${enough} yorumdan az var. Okumak için satıra tıkla.`,
        empty: 'Henüz sürümü belli olan yorum yok.',
    },

    panel: {
        country: 'Puanlar ve yorumlar bu ülkenin mağazasından',
        open: 'Aç',
        ratings: (count, text) =>
            count ? `${text} puanlama` : 'Henüz puan yok',
        noRatings: 'Puan yok',
        byStars: 'Yıldızlara göre puanlamalar',
        gave: (percent, star) => `${star} yıldız verenler: ${percent}`,
        version: 'Sürüm',
        updated: 'Güncelleme',
        released: 'İlk yayın',
        installs: 'İndirme',
        size: 'Boyut',
        requires: 'Gereken',
        age: 'Yaş sınırı',
        category: 'Kategori',
        varies: 'Cihaza göre değişir',
        notes: (version) => `Yenilikler, ${version}`,
        noNotes: 'Sürüm notu yok.',
        failed: (reason, ago) =>
            `Son kontrol başarısız: ${reason} Gösterilen veriler ${ago} alındı.`,
    },

    app: {
        back: 'Tüm uygulamalar',
        missing: 'Bu uygulama takip edilmiyor.',
        backButton: 'Tüm uygulamalara dön',
        remove: 'Kaldır',
        removeTitle: 'Bu uygulamanın takibi bırakılsın mı?',
        removeText: (name) =>
            `${name} için kaydedilen yorumlar ve geçmiş silinir. Bu işlem geri alınamaz.`,
        removeAction: 'Uygulamayı kaldır',
    },

    keywords: {
        title: 'Arama sıralaması',
        hint: 'Linkindeki ülkenin mağazasında bu kelimeler arandığında kaçıncı sıradasın. Günde bir kez bakılır.',
        keyword: 'Kelime',
        placeholder: 'Kelime ekle',
        add: 'Ekle',
        busy: 'Aranıyor…',
        trend: 'Gidişat',
        rivals: 'Rakipler',
        freeChart: (category) => `${category}, ücretsizler`,
        paidChart: (category) => `${category}, ücretliler`,
        beyond: (depth) =>
            `İlk ${depth} içinde değil, daha aşağısı görülemiyor`,
        moved: (places) =>
            places > 0 ? `${places} sıra yükseldi` : `${-places} sıra düştü`,
        removeTitle: (term) => `“${term}” takibi bırakılsın mı?`,
        removeText:
            'Bu kelimenin kayıtlı sıraları silinir. Bu işlem geri alınamaz.',
        removeLabel: (term) => `Kaldır: ${term}`,
    },

    chart: {
        title: (category) => `${category} kategorisinin ilkleri`,
        inCategory: 'kategorisinde',
        open: 'Listeyi gör',
        busy: 'Mağaza okunuyor…',
        rival: 'Rakip',
    },

    topics: {
        title: 'Düşük puanlar ne diyor',
        hint: (days, count) =>
            `Son ${days} günün 1 ve 2 yıldızlı ${count} yorumunda en çok geçen kelimeler. Okumak için birine tıkla.`,
        empty: 'Birden fazla yorumda geçen kelime yok.',
    },

    complaints: {
        title: 'En çok neden şikâyet ediliyor',
        hint: (days, count) =>
            `Son ${days} günün 1 ve 2 yıldızlı ${count} yorumu, içindeki kelimelere göre ayrıldı. Okumak için satıra tıkla, kategori yanlışsa düzelt.`,
        compared: (days) => `Ok, önceki ${days} güne göre değişimi gösterir.`,
        notCompared: (days) =>
            `Kayıtlı yorumlar önceki ${days} günle karşılaştıracak kadar geriye gitmiyor.`,
        more: (count, before) =>
            `Önceki döneme göre ${count} fazla (${before})`,
        fewer: (count, before) => `Önceki döneme göre ${count} az (${before})`,
        empty: 'Bu dönemde 1 ve 2 yıldızlı yorum yok.',
    },

    release: {
        title: 'Sürüm karnesi',
        hint: 'En yeni sürüm, bir öncekinin yanında. Ortalama yazılı yorumlardan, mağaza puanı değil.',
        empty: 'Henüz bilinen bir sürüm yok.',
        newest: 'En yeni',
        before: 'Önceki',
        average: 'Ortalama',
        reviews: 'Yorum',
        complaints: 'Başlıca şikâyetler',
        place: (store) => `Kategori sırası, ${store}`,
        noComplaints: 'Yok',
        noPlace: 'Veri yok',
        few: (version, count) =>
            count
                ? `${version} için henüz ${count} yorum var, karar vermek için çok az.`
                : `${version} için henüz yorum yok, karar vermek için erken.`,
    },

    goal: {
        title: 'Puan hedefi',
        hint: (target) =>
            `${target} puana ulaşmak için üst üste kaç tane 5 yıldız gerektiği. Hedefi sağ üstten değiştirebilirsin.`,
        now: (score) => `şu an ${score}`,
        needed: (_count, text) => `${text} tane 5 yıldız`,
        reached: 'Ulaşıldı',
        estimate: 'Tahmini',
        estimateHint:
            'Google Play yeni puanlara daha çok ağırlık verir, orada daha azı yetebilir.',
        empty: 'Mağazalarda henüz yıldızlara göre dağılım yok.',
    },

    countries: {
        title: 'Ülkelere göre puan',
        hint: 'App Store her ülkeyi ayrı sayar. Google Play dahil değil.',
    },

    history: {
        title: 'Geçmiş',
        hint: 'Sürüm, puan veya mağaza sayfası değiştikçe yeni bir satır eklenir.',
        renamed: (from) => `Ad değişti, önceki “${from}”`,
        listing: {
            name: 'Ad değişti',
            description: 'Açıklama değişti',
            screenshots: 'Yeni ekran görüntüleri',
        },
        date: 'Tarih',
        version: 'Sürüm',
        rating: 'Puan',
        ratings: 'Puanlama',
        change: 'Değişiklik',
        started: 'Takip başladı',
        newVersion: (from) => `Yeni sürüm, önceki ${from}`,
        scoreWas: (from) => `Önceki puan ${from}`,
        ratingsMoved: (signed) => `${signed} puanlama`,
    },

    errors: {
        unknown: 'Bir şeyler ters gitti, tekrar dene.',
        no_link: 'En az bir mağaza linki ekle.',
        no_country: 'Mağazanın ülkesini seç.',
        invalid_ios: 'Bu geçerli bir App Store linki değil.',
        invalid_android: 'Bu geçerli bir Google Play linki değil.',
        not_found_ios: "Linkteki ülkenin App Store'unda bulunamadı.",
        not_found_android: "Linkteki ülkenin Google Play'inde bulunamadı.",
        failed_ios: 'App Store okunamadı.',
        failed_android: 'Google Play okunamadı.',
        already_tracked: 'Bu uygulama zaten takip ediliyor.',
        tracked_twice:
            'Bu linkler zaten iki ayrı uygulama olarak takip ediliyor.',
        other_link: 'Bu uygulamanın o mağaza için başka bir linki var.',
        invalid_keyword: 'En fazla 60 karakterlik bir kelime yaz.',
        keyword_exists: 'Bu kelime zaten takip ediliyor.',
        too_many_keywords: 'Uygulama başına en fazla 20 kelime eklenebilir.',
        search_failed: 'Mağazalar aramaya cevap vermedi, tekrar dene.',
        keyword_not_found: 'Bu kelime artık takip edilmiyor.',
        invalid_mark: 'Bu kategori veya not kaydedilemedi.',
        review_not_found: 'Bu yorum artık burada kayıtlı değil.',
        app_not_found: 'Bu uygulama artık takip edilmiyor.',
    },
};

export default tr;
