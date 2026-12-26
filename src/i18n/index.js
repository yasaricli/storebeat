import de from './de.js';
import en from './en.js';
import tr from './tr.js';

export const LANG_NAMES = { en: 'English', tr: 'Türkçe', de: 'Deutsch' };

const UNITS = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
];

// A language's texts (t) with the number and date formats that go with it
const build = (lang, t) => {
    const relative = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' });

    const number = (n, options) =>
        new Intl.NumberFormat(lang, options).format(n);

    return {
        lang,
        t,
        errorText: (code) => t.errors[code] ?? t.errors.unknown,
        formatNumber: (n) =>
            number(n, {
                notation: n >= 10000 ? 'compact' : 'standard',
                maximumFractionDigits: 1,
            }),
        formatScore: (n, digits = 1) =>
            n
                ? number(n, {
                      minimumFractionDigits: digits,
                      maximumFractionDigits: digits,
                  })
                : '–',
        formatSigned: (n) => number(n, { signDisplay: 'always' }),
        formatPercent: (share) => number(share, { style: 'percent' }),
        formatMB: (bytes) =>
            `${number(bytes / 1e6, { maximumFractionDigits: 1 })} MB`,
        formatDate: (date) =>
            date
                ? new Date(date).toLocaleDateString(lang, {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                  })
                : '–',
        timeAgo: (date) => {
            const seconds = (new Date(date) - Date.now()) / 1000;
            const unit = UNITS.find(([, size]) => Math.abs(seconds) >= size);

            return unit
                ? relative.format(Math.round(seconds / unit[1]), unit[0])
                : t.justNow;
        },
    };
};

export const LANGS = {
    en: build('en', en),
    tr: build('tr', tr),
    de: build('de', de),
};

// first of the browser's languages we have
export const pickLang = (languages) =>
    languages
        .map((l) => l.slice(0, 2).toLowerCase())
        .find((l) => Object.hasOwn(LANGS, l)) ?? 'en';
