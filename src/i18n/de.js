const n = (count, one, many) => (count === 1 ? one : many);

const de = {
    language: 'Sprache',
    theme: 'Design',
    themes: { system: 'System', light: 'Hell', dark: 'Dunkel' },
    update: {
        available: (latest) => `Version ${latest} ist da`,
        news: 'Neuigkeiten ansehen',
        how: 'So aktualisierst du',
    },
    fullscreen: { enter: 'Vollbild', exit: 'Vollbild beenden' },
    loading: 'Deine Apps werden geladen…',
    justNow: 'gerade eben',
    refresh: 'Aktualisieren',
    refreshing: 'Wird aktualisiert…',
    cancel: 'Abbrechen',
    close: 'Schließen',
    retry: 'Noch einmal versuchen',
    both: {
        stores: 'Beide Stores',
        stars: 'Alle Sterne',
        versions: 'Alle Versionen',
    },
    store: 'Store',
    stars: 'Sterne',
    starCount: (count) => n(count, '1 Stern', `${count} Sterne`),
    outOfFive: (score) => `${score} von 5 Sternen`,
    reviewCount: (count, text) =>
        `${text} ${n(count, 'Rezension', 'Rezensionen')}`,

    layout: {
        edit: 'Anpassen',
        done: 'Fertig',
        reset: 'Standardlayout',
        hint: 'Zieh eine Box oder wähle ihren Platz im Menü. Wird in diesem Browser gespeichert.',
        position: (title) => `Platz von ${title}`,
    },

    settings: {
        title: 'Einstellungen',
        open: (title) => `Einstellungen: ${title}`,
        reset: 'Auf Standard zurücksetzen',
        names: {
            chart: 'Diagramm',
            period: 'Zeitraum',
            store: 'Store',
            show: 'Zeigen',
            days: 'Zeitraum',
            limit: 'Anzahl',
            detail: 'Details',
            few: 'Versionen mit wenig Rezensionen',
            sort: 'Sortieren',
            order: 'Reihenfolge',
            target: 'Ziel',
        },
        choices: {
            chart: { beats: 'Puls', columns: 'Säulen' },
            period: {
                30: 'Letzte 30 Tage',
                90: 'Letzte 90 Tage',
                365: 'Letztes Jahr',
                all: 'Alles',
            },
            store: {
                all: 'Beide Stores',
                ios: 'App Store',
                android: 'Google Play',
            },
            show: {
                bad: '1-2 Sterne, offen',
                critical: '1-3 Sterne, offen',
                good: 'Beste, 4-5 Sterne',
            },
            days: (count) => n(count, 'Letzter Tag', `Letzte ${count} Tage`),
            limit: (count) => String(count),
            target: (score) => score.toFixed(1).replace('.', ','),
            detail: { short: 'Kurz', full: 'Alles' },
            few: { show: 'Zeigen', hide: 'Ausblenden' },
            sort: {
                average: 'Durchschnitt',
                ratings: 'Anzahl Bewertungen',
                updated: 'Letztes Update',
            },
            order: {
                newest: 'Neueste zuerst',
                oldest: 'Älteste zuerst',
                lowest: 'Wenig Sterne zuerst',
                highest: 'Viele Sterne zuerst',
            },
        },
    },

    add: {
        country: 'Land',
        countryHint:
            'Der Link nennt keins. Bewertungen, Rezensionen und Platzierungen kommen aus dem Store dieses Landes.',
        button: 'App hinzufügen',
        first: 'Erste App hinzufügen',
        title: 'App hinzufügen',
        ios: 'App-Store-Link',
        android: 'Google-Play-Link',
        competitor: 'Das ist die App eines Mitbewerbers',
        competitorHint:
            'Wird nur mit deinen verglichen und zählt nicht zu deinen Summen',
        hint: 'Ein Link genügt. Den anderen Store kannst du später ergänzen, indem du beide Links noch einmal eingibst.',
        busy: 'Stores werden gelesen…',
    },

    home: {
        overview: 'Überblick',
        emptyTitle: 'Fühl deinen Apps den Puls',
        emptyText:
            'Füge einen Link aus dem App Store oder von Google Play ein. Storebeat verfolgt ab dann Bewertung, Rezensionen und Versionen.',
        average: 'Durchschnitt',
        ratings: 'Bewertungen',
        installs: 'Android-Installationen',
        recent: 'Rezensionen, letzte 30 Tage',
        differs: 'In den Stores sind verschiedene Versionen',
    },

    attention: {
        handled: (author) => `Rezension von ${author} als erledigt markiert.`,
        undo: 'Rückgängig',
        open: 'Details',
        title: 'Braucht Aufmerksamkeit',
        goodTitle: 'Beste Rezensionen',
        hints: {
            bad: (days) =>
                `Rezensionen mit 1 und 2 Sternen aus den letzten ${days} Tagen.`,
            critical: (days) =>
                `Rezensionen mit 1 bis 3 Sternen aus den letzten ${days} Tagen.`,
            good: (days) =>
                `Rezensionen mit 4 und 5 Sternen aus den letzten ${days} Tagen.`,
        },
        none: 'Keine. Gerade gibt es nichts zu beantworten.',
        noReply: 'Noch keine Antwort',
        more: (count) => `${count} weitere stehen unter Rezensionen.`,
    },

    changes: {
        name: 'Letzte Änderungen',
        title: (days) => n(days, 'Letzter Tag', `Letzte ${days} Tage`),
        hint: 'Was sich in den Stores verändert hat.',
        released: (version, date) =>
            `Version ${version} ist seit ${date} verfügbar`,
        newReviews: (count) =>
            count
                ? `${count} neue ${n(count, 'Rezension', 'Rezensionen')}`
                : 'Keine neuen Rezensionen',
        average: (score) => `im Schnitt ${score}`,
        before: (days, count, score) =>
            `${n(days, 'Am Tag', `In den ${days} Tagen`)} davor: ${count} ${n(count, 'Rezension', 'Rezensionen')}, im Schnitt ${score}`,
        ratings: (signed) => `${signed} Bewertungen`,
        score: (from, to) => `Bewertung von ${from} auf ${to}`,
        since: (date) => `Bewertungen gezählt seit ${date}`,
    },

    competitors: {
        title: 'Im Vergleich mit Mitbewerbern',
        hint: 'Mitbewerber zählen bei keiner anderen Zahl auf dieser Seite mit.',
        app: 'App',
        average: 'Durchschnitt',
        unhappy: '1-2 Sterne',
        updated: 'Letztes Update',
        yours: 'Deine',
    },

    pulse: {
        title: 'Puls der Rezensionen',
        empty: 'Noch keine Rezensionen.',
        label: (count, date) =>
            `${count} Rezensionen seit ${date}; alle stehen unter Rezensionen`,
        older: 'Älter',
        newer: 'Neuer',
        today: 'Heute',
    },

    categories: {
        bug: 'Fehler',
        speed: 'Tempo',
        request: 'Funktionswunsch',
        price: 'Preis und Zahlung',
        support: 'Support',
        praise: 'Lob',
        other: 'Sonstiges',
    },

    share: { title: 'Rezension teilen', download: 'Bild herunterladen' },

    reviews: {
        handled: 'Erledigt',
        answer: 'Antworten',
        replyIn: (name) => `Antworten in ${name}`,
        download: 'Als CSV herunterladen',
        columns: [
            'Datum',
            'Store',
            'App',
            'Version',
            'Sterne',
            'Titel',
            'Rezension',
            'Autor',
            'Antwort',
            'Kategorie',
            'Notiz',
        ],
        search: 'Rezensionen durchsuchen',
        tabAll: 'Alle',
        tabNone: 'Ohne Kategorie',
        tabNote: 'Mit Notiz',
        category: 'Kategorie',
        pick: 'Kategorie wählen',
        none: 'Ohne Kategorie',
        guessed: 'Automatisch',
        guessedHint:
            'Nach den Wörtern der Rezension gewählt. Nimm eine andere, wenn sie nicht passt.',
        all: 'Ganz lesen',
        less: 'Weniger anzeigen',
        note: 'Deine Notiz',
        addNote: 'Notiz hinzufügen',
        editNote: 'Notiz bearbeiten',
        notePlaceholder: 'Im Store nicht sichtbar. Zum Löschen leer lassen.',
        save: 'Speichern',
        title: 'Rezensionen',
        empty: 'Noch keine Rezensionen.',
        noMatch: 'Keine Rezension passt zu diesen Filtern.',
        reply: 'Deine Antwort',
        more: 'Mehr anzeigen',
    },

    versions: {
        title: 'Rezensionen nach Version',
        hint: (enough) =>
            `Durchschnitt der Rezensionen aus beiden Stores, daher anders als die Store-Bewertung. Blasse Zeilen haben weniger als ${enough} Rezensionen. Zum Lesen auf eine Zeile klicken.`,
        empty: 'Noch keine Rezensionen mit Version.',
    },

    panel: {
        country:
            'Bewertungen und Rezensionen stammen aus dem Store dieses Landes',
        open: 'Öffnen',
        ratings: (count, text) =>
            count
                ? `${text} ${n(count, 'Bewertung', 'Bewertungen')}`
                : 'Noch keine Bewertungen',
        noRatings: 'Keine Bewertungen',
        byStars: 'Bewertungen nach Sternen',
        gave: (percent, star) =>
            `${percent} gaben ${n(star, '1 Stern', `${star} Sterne`)}`,
        version: 'Version',
        updated: 'Aktualisiert',
        released: 'Erschienen',
        installs: 'Installationen',
        size: 'Größe',
        requires: 'Benötigt',
        age: 'Altersfreigabe',
        category: 'Kategorie',
        varies: 'Je nach Gerät',
        notes: (version) => `Neu in ${version}`,
        noNotes: 'Keine Versionshinweise.',
        failed: (reason, ago) =>
            `Letzte Prüfung fehlgeschlagen: ${reason} Stand der Daten: ${ago}.`,
    },

    app: {
        back: 'Alle Apps',
        missing: 'Diese App wird nicht verfolgt.',
        backButton: 'Zurück zu allen Apps',
        remove: 'Entfernen',
        removeTitle: 'Diese App nicht mehr verfolgen?',
        removeText: (name) =>
            `Die gespeicherten Rezensionen und der Verlauf von ${name} werden gelöscht. Das lässt sich nicht rückgängig machen.`,
        removeAction: 'App entfernen',
    },

    keywords: {
        title: 'Platz in der Suche',
        hint: 'Dein Platz, wenn jemand im Store des Landes aus deinem Link nach diesen Wörtern sucht. Einmal am Tag geprüft.',
        keyword: 'Suchwort',
        placeholder: 'Suchwort hinzufügen',
        add: 'Hinzufügen',
        busy: 'Wird gesucht…',
        trend: 'Verlauf',
        rivals: 'Mitbewerber',
        freeChart: (category) => `${category}, kostenlose Apps`,
        paidChart: (category) => `${category}, bezahlte Apps`,
        beyond: (depth) =>
            `Nicht unter den ersten ${depth}, weiter unten ist nichts sichtbar`,
        moved: (places) =>
            n(Math.abs(places), '1 Platz', `${Math.abs(places)} Plätze`) +
            (places > 0 ? ' nach oben' : ' nach unten'),
        removeTitle: (term) => `„${term}“ nicht mehr verfolgen?`,
        removeText:
            'Die gespeicherten Plätze dieses Suchworts werden gelöscht. Das lässt sich nicht rückgängig machen.',
        removeLabel: (term) => `${term} entfernen`,
    },

    chart: {
        title: (category) => `Top-Apps in ${category}`,
        inCategory: 'in der Kategorie',
        open: 'Liste ansehen',
        busy: 'Store wird gelesen…',
        rival: 'Konkurrent',
    },

    topics: {
        title: 'Worum es in schlechten Rezensionen geht',
        hint: (days, count) =>
            `Häufigste Wörter in ${count} Rezensionen mit 1 und 2 Sternen aus den letzten ${days} Tagen. Klick eins an, um sie zu lesen.`,
        empty: 'Kein Wort kommt mehrfach vor.',
    },

    complaints: {
        title: 'Worüber sich Nutzer beschweren',
        hint: (days, count) =>
            `${count} Rezensionen mit 1 oder 2 Sternen aus den letzten ${days} Tagen, nach ihren Wörtern sortiert. Klick eine Zeile an, um sie zu lesen, und korrigiere die Kategorie, wenn sie nicht passt.`,
        compared: (days) => `Der Pfeil vergleicht mit den ${days} Tagen davor.`,
        notCompared: (days) =>
            `Die gespeicherten Rezensionen reichen nicht weit genug zurück, um mit den ${days} Tagen davor zu vergleichen.`,
        more: (count, before) =>
            `${count} mehr als im Zeitraum davor (${before})`,
        fewer: (count, before) =>
            `${count} weniger als im Zeitraum davor (${before})`,
        empty: 'Keine Rezensionen mit 1 oder 2 Sternen in diesem Zeitraum.',
    },

    release: {
        title: 'Versionszeugnis',
        hint: 'Die neueste Version neben der davor. Der Durchschnitt stammt aus Rezensionen, nicht aus der Store-Bewertung.',
        empty: 'Noch keine Version bekannt.',
        newest: 'Neueste',
        before: 'Davor',
        average: 'Durchschnitt',
        reviews: 'Rezensionen',
        complaints: 'Häufigste Beschwerden',
        place: (store) => `Platz in der Kategorie, ${store}`,
        noComplaints: 'Keine',
        noPlace: 'Keine Daten',
        few: (version, count) =>
            count
                ? `Bisher nur ${count} ${n(count, 'Rezension', 'Rezensionen')} zu ${version}, zu wenig für ein Urteil.`
                : `Noch keine Rezensionen zu ${version}, zu früh für ein Urteil.`,
    },

    goal: {
        title: 'Bewertungsziel',
        hint: (target) =>
            `So viele Bewertungen mit 5 Sternen in Folge braucht es bis ${target}. Ein anderes Ziel wählst du oben rechts.`,
        now: (score) => `jetzt ${score}`,
        needed: (count, text) =>
            `${text} ${n(count, 'Bewertung', 'Bewertungen')} mit 5 Sternen`,
        reached: 'Erreicht',
        estimate: 'Schätzung',
        estimateHint:
            'Google Play gewichtet neuere Bewertungen stärker, dort können weniger reichen.',
        empty: 'Die Stores zeigen noch keine Verteilung nach Sternen.',
    },

    countries: {
        title: 'Bewertung nach Land',
        hint: 'Der App Store zählt jedes Land für sich. Google Play ist nicht dabei.',
    },

    history: {
        title: 'Verlauf',
        hint: 'Eine Zeile kommt dazu, sobald sich Version, Bewertung oder Store-Seite ändert.',
        renamed: (from) => `Name geändert, vorher „${from}“`,
        listing: {
            name: 'Name geändert',
            description: 'Beschreibung geändert',
            screenshots: 'Neue Screenshots',
        },
        date: 'Datum',
        version: 'Version',
        rating: 'Bewertung',
        ratings: 'Anzahl',
        change: 'Änderung',
        started: 'Verfolgung gestartet',
        newVersion: (from) => `Neue Version, vorher ${from}`,
        scoreWas: (from) => `Bewertung vorher ${from}`,
        ratingsMoved: (signed) => `${signed} Bewertungen`,
    },

    errors: {
        unknown: 'Etwas ist schiefgelaufen, versuch es noch einmal.',
        no_link: 'Füge mindestens einen Store-Link hinzu.',
        no_country: 'Wähle das Land des Stores.',
        invalid_ios: 'Das ist kein gültiger App-Store-Link.',
        invalid_android: 'Das ist kein gültiger Google-Play-Link.',
        not_found_ios: 'Im App Store dieses Landes nicht gefunden.',
        not_found_android: 'Bei Google Play in diesem Land nicht gefunden.',
        failed_ios: 'Der App Store konnte nicht gelesen werden.',
        failed_android: 'Google Play konnte nicht gelesen werden.',
        already_tracked: 'Diese App wird bereits verfolgt.',
        tracked_twice:
            'Diese Links werden bereits als zwei getrennte Apps verfolgt.',
        other_link: 'Diese App hat für diesen Store schon einen anderen Link.',
        invalid_keyword: 'Gib ein Suchwort mit höchstens 60 Zeichen ein.',
        keyword_exists: 'Dieses Suchwort wird bereits verfolgt.',
        too_many_keywords: 'Mehr als 20 Suchwörter pro App gehen nicht.',
        search_failed:
            'Die Stores haben nicht auf die Suche geantwortet, versuch es noch einmal.',
        keyword_not_found: 'Dieses Suchwort wird nicht mehr verfolgt.',
        invalid_mark: 'Kategorie oder Notiz konnte nicht gespeichert werden.',
        review_not_found: 'Diese Rezension ist hier nicht mehr gespeichert.',
        app_not_found: 'Diese App wird nicht mehr verfolgt.',
    },
};

export default de;
