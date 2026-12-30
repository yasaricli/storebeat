import { guessCategory } from './categories.js';

export const STORE_NAMES = { ios: 'App Store', android: 'Google Play' };

export const DAY = 24 * 60 * 60 * 1000;

// for searching: "ÖDEME", "ödeme" and "odeme" are the same
export const fold = (text) =>
    text
        .toLowerCase()
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replaceAll('ı', 'i')
        .trim();

// App Store first, whichever was added first
export const getStores = (app) =>
    ['ios', 'android']
        .filter((key) => app.stores[key])
        .map((key) => ({ key, ...app.stores[key], chart: app.charts?.[key] }));

// name and icon come from the first store the app is on
export const getIdentity = (app) => getStores(app)[0];

// A review's category: the one picked by hand, also when that is none (null),
// or else a guess from its text (guessed: true)
const getCategory = (review) =>
    Object.hasOwn(review, 'category')
        ? { category: review.category }
        : {
              category: guessCategory(
                  fold(`${review.title ?? ''} ${review.text ?? ''}`),
                  review.score
              ),
              guessed: true,
          };

// every review of the given apps in one list, newest first
export const getReviews = (apps) =>
    apps
        .flatMap((app) =>
            getStores(app).flatMap((store) =>
                store.reviews.map((review) => ({
                    ...review,
                    ...getCategory(review),
                    store: store.key,
                    storeId: store.link.id,
                    appId: app.id,
                    isCompetitor: app.competitor,
                    app: getIdentity(app).name,
                    icon: getIdentity(app).icon,
                }))
            )
        )
        .sort((a, b) => b.date.localeCompare(a.date));

// Where the owner answers a review. Google's address of an app needs the
// number of the account, so that one opens the list of apps
export const getConsole = ({ store, storeId }) =>
    store === 'ios'
        ? {
              name: 'App Store Connect',
              url: `https://appstoreconnect.apple.com/apps/${storeId}`,
          }
        : { name: 'Play Console', url: 'https://play.google.com/console' };

// average weighted by how many people rated on each store; null without ratings
export const getAverage = (stores) => {
    const total = stores.reduce((sum, store) => sum + store.ratings, 0);

    return total
        ? stores.reduce(
              (sum, store) => sum + (store.score ?? 0) * store.ratings,
              0
          ) / total
        : null;
};

// fewer reviews than this say little about a version
export const ENOUGH = 5;

const newestFirst = (a, b) => b.localeCompare(a, 'en', { numeric: true });

// the versions reviews were written on, newest first
export const getVersions = (reviews) =>
    [...new Set(reviews.map((review) => review.version).filter(Boolean))].sort(
        newestFirst
    );

// the written reviews per version with their average, both stores together so
// there's enough to go on; newest version first
export const getVersionStats = (app) => {
    const groups = Map.groupBy(
        getReviews([app]).filter((review) => review.version),
        (review) => review.version
    );

    return [...groups.values()]
        .map((list) => ({
            version: list[0].version,
            count: list.length,
            average: getMean(list),
            reviews: list,
        }))
        .sort((a, b) => newestFirst(a.version, b.version));
};

const round = (score) => (score ? Math.round(score * 100) / 100 : null);

const getMean = (reviews) =>
    reviews.length
        ? reviews.reduce((sum, review) => sum + review.score, 0) /
          reviews.length
        : null;

// The reviews of the last days next to those of as many days before.
// before is null when the kept reviews don't reach back that far: the stores
// only give the latest ones
export const compareReviews = (reviews, days, now = Date.now()) => {
    const [since, start] = [1, 2].map((times) =>
        new Date(now - times * days * DAY).toISOString()
    );
    const recent = reviews.filter((review) => review.date > since);
    const earlier = reviews.filter(
        (review) => review.date > start && review.date <= since
    );

    return {
        count: recent.length,
        average: getMean(recent),
        stars: [5, 4, 3, 2, 1]
            .map((score) => ({
                score,
                count: recent.filter((review) => review.score === score).length,
            }))
            .filter((item) => item.count),
        before:
            earlier.length && reviews.some((review) => review.date <= start)
                ? { count: earlier.length, average: getMean(earlier) }
                : null,
    };
};

// 1 and 2 star reviews per category (null: none), most first
export const getComplaints = (reviews) =>
    [
        ...Map.groupBy(
            reviews.filter((review) => review.score < 3),
            (review) => review.category
        ),
    ]
        .map(([category, list]) => ({ category, reviews: list }))
        .sort((a, b) => b.reviews.length - a.reviews.length);

// The complaints of the last days, each with how many there were in as many days before.
// before is null when the kept reviews of a store don't reach back that far
export const compareComplaints = (reviews, days, now = Date.now()) => {
    const [since, start] = [1, 2].map((times) =>
        new Date(now - times * days * DAY).toISOString()
    );
    const reaches = [
        ...Map.groupBy(
            reviews,
            (review) => review.appId + review.store
        ).values(),
    ].every((list) => list.some((review) => review.date <= start));
    const earlier = getComplaints(
        reviews.filter((review) => review.date > start && review.date <= since)
    );

    return getComplaints(reviews.filter((review) => review.date > since)).map(
        (complaint) => ({
            ...complaint,
            before: reaches
                ? (earlier.find((item) => item.category === complaint.category)
                      ?.reviews.length ?? 0)
                : null,
        })
    );
};

// The newest version and the one before it: [{ version, count, average,
// complaints, places: { ios, android } }].
// places: the last point in the category chart while the store was on that
// version, undefined when that wasn't followed yet
export const getReleases = (app, store = 'all') => {
    const stores = getStores(app).filter(
        (item) => store === 'all' || item.key === store
    );
    const reviews = getReviews([app]).filter(
        (review) => store === 'all' || review.store === store
    );

    const versionAt = (item, date) =>
        item.history.findLast((entry) => entry.date <= date)?.version;

    const live = stores
        .flatMap((item) => [item, ...item.history])
        .filter((item) => /^\d/.test(item.version));
    const newest = getVersions(live)[0];

    return getVersions([...live, ...reviews])
        .filter((version) => newest && newestFirst(version, newest) >= 0)
        .slice(0, 2)
        .map((version) => {
            const written = reviews.filter(
                (review) => review.version === version
            );

            return {
                version,
                count: written.length,
                average: getMean(written),
                complaints: getComplaints(written),
                places: Object.fromEntries(
                    stores.map((item) => [
                        item.key,
                        item.chart?.findLast(
                            (point) => versionAt(item, point.date) === version
                        ),
                    ])
                ),
            };
        });
};

// How many 5 star ratings bring the average up to the target, 0 when it is there already.
// In tenths, so 4.1 isn't 4.0999
export const calculateFiveStars = (target, histogram) => {
    const goal = Math.round(target * 10);
    const missing = Object.entries(histogram).reduce(
        (sum, [star, count]) => sum + (goal - star * 10) * count,
        0
    );

    return Math.max(0, Math.ceil(missing / (50 - goal)));
};

// what moved on a store in the last days, or since tracking started when that's shorter
export const getChanges = (store, days, now = Date.now()) => {
    const since = new Date(now - days * DAY).toISOString();
    const base =
        store.history.findLast((entry) => entry.date <= since) ??
        store.history[0];

    return {
        released: store.updatedAt > since,
        ratingsAdded: store.ratings - base.ratings,
        listing: (store.changes ?? [])
            .filter((change) => change.date > since)
            .map((change) => change.field),
        scoreFrom: round(base.score),
        scoreTo: round(store.score),
    };
};

// the time from start to end cut into equal columns, with how many reviews of
// each score fall in them
export const buildColumns = (reviews, start, end, count) => {
    const width = (end - start) / count;
    const columns = Array.from({ length: count }, (_, index) => ({
        from: start + index * width,
        to: start + (index + 1) * width,
        total: 0,
        counts: {},
    }));

    for (const review of reviews) {
        // a review from this very moment belongs to the last one
        const column =
            columns[
                Math.min(
                    count - 1,
                    Math.floor((new Date(review.date) - start) / width)
                )
            ];

        column.total++;
        column.counts[review.score] = (column.counts[review.score] ?? 0) + 1;
    }

    return columns;
};

// how far a beat of the review pulse goes per star away from 3, in percent of
// the plot's height
export const BEAT = 22;

// The beat at a point of the plot: the dot under it, or else the nearest in time.
// beats: reviews with x in percent; left, top, width and height in pixels
export const getBeatAt = (beats, left, top, { width, height }) => {
    const across = (beat) => Math.abs((beat.x / 100) * width - left);

    const away = (beat) =>
        Math.hypot(
            across(beat),
            (0.5 - ((beat.score - 3) * BEAT) / 100) * height - top
        );

    const nearest = (distance) =>
        beats.reduce((best, beat) =>
            distance(beat) < distance(best) ? beat : best
        );

    const dot = nearest(away);

    // a bit more than a dot, for fingers
    return away(dot) <= 12 ? dot : nearest(across);
};

// the lines only one of two texts has
export const diffLines = (from, to) => {
    const lines = (text) =>
        (text ?? '')
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean);

    const [before, after] = [lines(from), lines(to)];

    return {
        removed: before.filter((line) => !after.includes(line)),
        added: after.filter((line) => !before.includes(line)),
    };
};
