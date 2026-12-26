// Words that give a review's category away, in English, Turkish and German, as
// fold() writes them (no accents, "ı" is "i").
// Equal counts go to the first one. "other" has none: only a person picks it.
// shortcut: words don't understand a sentence, so some land wrong and many stay
// without; ask a language model if that isn't good enough
const RULES = {
    speed: /yavas|\bagir(ca|dan)?\b|hantal|\bdonuyo|\bdonma(lar|si|sin|k)?\b|\bdonup|\bkas(iyo|ma|an|ip|il)|takil(iyo|ma)|kitlen|kilitlen|\bbekl(iyo|et|emek|enir)|saatlerce|dakikalarca|\bgec (ac|yuk)|(yarim saat|\d+ ?(dk|dakka|dakika|saniye))(da|de|dir)?\b(?! (sonra|once))|yukleme(si|ler|nin)? .{0,20}(uzun|kotu)|performans|\bslow|\blag(s|gy|ging)?\b|freez|\bfrozen|\bhangs\b|takes (forever|ages)|loading forever|langsam|ruckel|\bhangt\b|ladezeit|friert|eingefroren/g,
    bug: /\bhata(?!r)|calis(miyo|maz|masa|mayan|madi)|acil(miyo|maz|amiyo|mayan)|acmiyo|yuklen(miyo|mey|meme|mem)|yukleme yapmiyo|baglan(ami|mi)yo|baglanti kop|kapan(iyo|ip)|\bcok(uyor|tu)\b|\bbozuk|\bsapit|basa (at|sar)|dan atiyor|sorunlu|filtre\w* .{0,30}(yanlis|yapmiyo|yapamiyo|sikinti)|yanlis|kafasina gore|kendiliginden|giris yap(ami|mi)|gir(e|il)emi|girisi olmuyo|gecemiyo|yapilamiyo|secilmiyo|yapmiyo|\b(yap|sec|bul|kullan|gez)[ae]miyo|atip dur|destekleme|uyumlu degil|kabul etmiyo|duzgun (calis|filtre)|bembeyaz|bombos|\bbugs?\b|\bbuggy|crash|\berrors?\b|\bbroken|(doesn.?t|does not|not|isn.?t|stopped|won.?t|can.?t|cannot) (work|open|load|log|sign)|fehler|absturz|sturzt|funktioniert (\w+ )?nicht|geht (\w+ )?nicht|kaputt|ladt nicht/g,
    price: /\biade|\bucret|\bpara(m|mi|si|sini|yi|dan|niz|nizi|nin|ya)?\b(?! etm)|\bfiyat|\bodeme|pahali|taksit|kampanya|\bkupon|\bindirim|dolandir|soygun|hirsiz|\btuzak|\bkazik|ustune yat|kandir|kredi kart|iptal|\brefund|\bprices?\b|\bpricing|expensive|\bcharged?\b|\bpay(ment|ing)?\b|\bpaid\b|subscription|\bscam|\bmoney|\bpreis|\bteuer|\bgeld\b|bezahl|zahlung|\babo\b|erstattung|abzocke|kundig/g,
    support:
        /musteri (hizmet|temsilci|iliski|memnuniyet)|cagri merkez|canli destek|muhat+a[bp]|ulasam|ilgilenen|ilgilenmi|donus (yap|sag)|yardimci ol|yardim ol|cevap (ver|yok)|\bsupport\b|customer (service|care)|no (reply|response|answer)|kundenservice|kundendienst|keine antwort|antworte(t|n) nicht/g,
    request:
        /\bkeske|eklen(sin|meli|se|ebil)|\bekleyin\b|\bekler ?misiniz|olsa (daha|iyi|guzel|super)|\bolmali\b|gelmeli|\w(il|ul)mali\b|\wilmeli\b|kaydetmeli|s[ea] (daha )?(iyi|guzel) olur|\beksi(k|gi)\b|ozelligi? (yok|olsa|gelsin|eksik)|please add|\bwish\b|would (be nice|like|love)|\bfeature|\bshould (have|add)|\bmissing|bitte .{0,40}(hinzu|einbau)|wunsch|ware (schon|toll|super)|\bfehlt/g,
};
const PRAISE =
    /guzel|\bsuper|harika|mukemmel|muhtesem|tesekkur|basarili|memnun|tavsiye ed|\biyi(si)?\b|tebrik|sahane|bir numara|10 numara|kolay|\bkullanisli|\bhizli|sevdim|seviyorum|begen|kaliteli|guvenilir|\bgreat|\blove|excellent|\bgood\b|\bnice|\bbest\b|\beasy|perfect|awesome|amazing|\btoll|\bgut(e|er|es)?\b|einfach|klasse|\bprima\b|perfekt|empfehl/;

// The category a review most likely belongs to, null when nothing points to
// one. text: folded title and text
export const guessCategory = (text, score) => {
    const [[category, hits]] = Object.entries(RULES)
        .map(([key, words]) => [key, (text.match(words) ?? []).length])
        .sort((a, b) => b[1] - a[1]);

    // praise in a low review is mostly irony or about something else
    if (score > 3 && PRAISE.test(text) && (score === 5 || !hits)) {
        return 'praise';
    }

    return hits ? category : null;
};
