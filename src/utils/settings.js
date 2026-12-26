import { DAY, getVersions } from './shortcuts.js';

// What can be set on each kind of box: { setting: [default, choices] }. Names
// of both are in src/i18n.
const DETAIL = ['short', 'full'];
const STORE = ['all', ['all', 'ios', 'android']];
// the versions themselves come from the reviews, see getFields
const VERSION = ['all', ['all']];

export const SETTINGS = {
    pulse: {
        chart: ['beats', ['beats', 'columns']],
        period: ['365', ['30', '90', '365', 'all']],
        store: STORE,
        version: VERSION,
    },
    attention: {
        show: ['bad', ['bad', 'critical', 'good']],
        days: ['30', ['7', '30', '90', '365']],
        limit: ['5', ['3', '5', '10', '20']],
        version: VERSION,
    },
    changes: { days: ['7', ['1', '7', '14', '30', '90']] },
    app: { detail: ['short', DETAIL] },
    store: { detail: ['full', DETAIL] },
    versions: {
        limit: ['8', ['5', '8', '15', '30']],
        few: ['show', ['show', 'hide']],
    },
    competitors: { sort: ['average', ['average', 'ratings', 'updated']] },
    keywords: { days: ['7', ['1', '7', '30', '90']] },
    topics: {
        days: ['365', ['30', '90', '365']],
        limit: ['8', ['5', '8', '15']],
        version: VERSION,
    },
    complaints: {
        days: ['365', ['30', '90', '365']],
        store: STORE,
        version: VERSION,
    },
    release: { store: STORE },
    goal: {
        target: [
            '4.0',
            Array.from({ length: 20 }, (_, index) =>
                (3 + index / 10).toFixed(1)
            ),
        ],
    },
    countries: { limit: ['8', ['5', '8', '15', '30']] },
    history: { store: STORE },
    reviews: {
        order: ['newest', ['newest', 'oldest', 'lowest', 'highest']],
        limit: ['12', ['12', '24', '48']],
    },
};

// Every setting of a box; a saved value that no longer exists falls back to the default
export const getSettings = (fields, saved = {}) =>
    Object.fromEntries(
        Object.entries(fields).map(([key, [start, choices]]) => [
            key,
            choices.includes(saved[key]) ? saved[key] : start,
        ])
    );

// The settings of a kind of box, with the versions its reviews have in the
// chosen period and store
export const getFields = (kind, saved, reviews = []) => {
    const fields = SETTINGS[kind];

    if (!fields.version) return fields;

    const { period, days = period, store = 'all' } = getSettings(fields, saved);
    const since = days === 'all' ? 0 : Date.now() - days * DAY;
    const versions = getVersions(
        reviews.filter(
            (review) =>
                (store === 'all' || review.store === store) &&
                new Date(review.date) >= since
        )
    );

    return { ...fields, version: ['all', ['all', ...versions]] };
};
