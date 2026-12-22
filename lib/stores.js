import gplay from "google-play-scraper";

// Apple's servers hand out answers up to a day old for an address they have seen; a new address gets the live one
const get = async (address, headers) => {
  const url = new URL(address);
  url.searchParams.set("t", Date.now());
  const res = await fetch(url, { headers, cache: "no-store", signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`App Store answered ${res.status}`);
  return res;
};

// shortcut: the star breakdown is only read for these countries; add Apple's storefront code for more
const STOREFRONTS = { tr: 143480, us: 143441, gb: 143444, de: 143443, fr: 143442 };

// Apple's API has no star breakdown, so it comes from the totals on the iTunes reviews page (5 stars first)
async function iosHistogram(id, country) {
  if (!STOREFRONTS[country]) return null;
  const res = await get(`https://itunes.apple.com/${country}/customer-reviews/id${id}?displayable-kind=11`, { "X-Apple-Store-Front": `${STOREFRONTS[country]}-2,12` });
  const totals = [...(await res.text()).matchAll(/<span class="total">(\d+)<\/span>/g)].map((m) => Number(m[1]));
  return totals.length === 5 ? Object.fromEntries(totals.map((n, i) => [5 - i, n])) : null;
}

async function iosReviews(id, country) {
  const res = await get(`https://itunes.apple.com/${country}/rss/customerreviews/page=1/id=${id}/sortby=mostrecent/json`);
  const { feed } = await res.json();
  // with a single review Apple returns an object instead of an array
  return [feed.entry ?? []]
    .flat()
    .filter((e) => e["im:rating"])
    .map((e) => ({
      id: e.id.label,
      author: e.author.name.label,
      date: new Date(e.updated.label).toISOString(),
      score: Number(e["im:rating"].label),
      title: e.title.label,
      text: e.content.label,
      version: e["im:version"].label,
      reply: null,
    }));
}

async function ios({ id, country }) {
  // version and rating still come through when reviews or the breakdown can't be read
  const [lookup, reviews, histogram] = await Promise.all([
    get(`https://itunes.apple.com/lookup?id=${id}&country=${country}&entity=software`).then((res) => res.json()),
    iosReviews(id, country).catch(() => []),
    iosHistogram(id, country).catch(() => null),
  ]);
  const app = lookup.results.find((r) => r.kind === "software");
  if (!app) throw new Error("not_found_ios");

  return {
    name: app.trackName,
    icon: app.artworkUrl512,
    developer: app.artistName,
    url: app.trackViewUrl,
    version: app.version,
    updatedAt: app.currentVersionReleaseDate,
    released: app.releaseDate,
    notes: app.releaseNotes ?? "",
    score: app.userRatingCount ? app.averageUserRating : null,
    ratings: app.userRatingCount ?? 0,
    histogram,
    size: Number(app.fileSizeBytes),
    minOs: `iOS ${app.minimumOsVersion}`,
    category: app.primaryGenreName,
    age: app.contentAdvisoryRating,
    reviews,
  };
}

// Google Play only lists reviews written in the requested language: tr -> tr, us -> en
const languageOf = (country) => new Intl.Locale(`und-${country}`).maximize().language;

async function android({ id, country }) {
  const options = { appId: id, lang: "en", country, requestOptions: { timeout: 15000 } };
  const [app, reviews] = await Promise.all([
    gplay.app(options).catch((err) => {
      throw err.status === 404 ? new Error("not_found_android") : err;
    }),
    gplay.reviews({ ...options, lang: languageOf(country), sort: gplay.sort.NEWEST, num: 100 }).catch(() => ({ data: [] })),
  ]);
  const varies = (value) => (!value || value === "VARY" ? "Varies by device" : value);

  return {
    name: app.title,
    icon: app.icon,
    developer: app.developer,
    url: app.url,
    version: varies(app.version),
    updatedAt: new Date(app.updated).toISOString(),
    // "Oct 17, 2012"; noon so it is the same day in every timezone
    released: app.released ? new Date(`${app.released} 12:00 UTC`).toISOString() : null,
    notes: app.recentChanges ?? "",
    score: app.ratings ? app.score : null,
    ratings: app.ratings ?? 0,
    histogram: app.histogram ?? null,
    installs: app.maxInstalls ?? app.minInstalls ?? 0,
    minOs: app.androidVersion === "VARY" ? varies() : `Android ${app.androidVersion}`,
    category: app.genre,
    age: app.contentRating,
    reviews: reviews.data.map((r) => ({
      id: r.id,
      author: r.userName,
      date: new Date(r.date).toISOString(),
      score: r.score,
      title: "",
      text: r.text ?? "",
      version: r.version,
      reply: r.replyText,
    })),
  };
}

const STORES = { ios, android };

// fails with a code the page has a text for: not_found_* or failed_*
export const fetchStore = (link) =>
  STORES[link.store](link).catch((err) => {
    if (err.message.startsWith("not_found_")) throw err;
    throw new Error(`failed_${link.store}`, { cause: err });
  });
