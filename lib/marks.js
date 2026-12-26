// What a review can be filed under; the names are in src/i18n
export const CATEGORIES = [
    'bug',
    'speed',
    'request',
    'price',
    'support',
    'praise',
    'other',
];

export const MAX_NOTE = 1000;

// The part of a request body that may be written on a review: { category?,
// note? }, null clears it. Null when it's not valid.
export const parseMark = (body) => {
    const mark = {};

    if (Object.hasOwn(body, 'category')) {
        if (![...CATEGORIES, null].includes(body.category)) return null;

        mark.category = body.category;
    }

    if (Object.hasOwn(body, 'note')) {
        if (
            typeof (body.note ?? '') !== 'string' ||
            body.note?.length > MAX_NOTE
        ) {
            return null;
        }

        mark.note = body.note?.trim() || null;
    }

    return Object.keys(mark).length ? mark : null;
};
