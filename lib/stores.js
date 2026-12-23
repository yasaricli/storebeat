import gplay from "google-play-scraper";

import { chartOf } from "./chart.js";
import { CHART_DEPTH, SEARCH_DEPTH } from "./keywords.js";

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

async function iosReviewPage(id, country, page) {
  const res = await get(`https://itunes.apple.com/${country}/rss/customerreviews/page=${page}/id=${id}/sortby=mostrecent/json`);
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

// 50 a page, Apple stops after ten
async function iosReviews(id, country, deep) {
  const reviews = [];
  for (let page = 1; page <= (deep ? 10 : 1); page++) {
    const found = await iosReviewPage(id, country, page);
    reviews.push(...found);
    if (!found.length) break;
  }
  return reviews;
}

async function ios({ id, country }, deep) {
  // version and rating still come through when reviews or the breakdown can't be read
  const [lookup, reviews, histogram] = await Promise.all([
    get(`https://itunes.apple.com/lookup?id=${id}&country=${country}&entity=software`).then((res) => res.json()),
    iosReviews(id, country, deep).catch(() => []),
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
    genreId: app.primaryGenreId,
    free: !app.price,
    description: app.description,
    screenshots: app.screenshotUrls,
    age: app.contentAdvisoryRating,
    reviews,
  };
}

// Google Play only lists reviews written in the requested language: tr -> tr, us -> en
const languageOf = (country) => new Intl.Locale(`und-${country}`).maximize().language;

async function android({ id, country }, deep) {
  const local = languageOf(country);
  const options = { appId: id, lang: "en", country, requestOptions: { timeout: 15000 } };
  const read = (lang) =>
    gplay.app({ ...options, lang }).catch((err) => {
      throw err.status === 404 ? new Error("not_found_android") : err;
    });
  // facts in English, the page's own texts in the language people in that country see
  const [app, page, reviews] = await Promise.all([
    read("en"),
    local === "en" ? null : read(local),
    gplay.reviews({ ...options, lang: local, sort: gplay.sort.NEWEST, num: deep ? 500 : 100 }).catch(() => ({ data: [] })),
  ]);
  const varies = (value) => (!value || value === "VARY" ? "Varies by device" : value);

  return {
    name: (page ?? app).title,
    icon: app.icon,
    developer: app.developer,
    url: app.url,
    version: varies(app.version),
    updatedAt: new Date(app.updated).toISOString(),
    // "Oct 17, 2012"; noon so it is the same day in every timezone
    released: app.released ? new Date(`${app.released} 12:00 UTC`).toISOString() : null,
    // comes with <br> between the lines
    notes: ((page ?? app).recentChanges ?? "").replace(/<br\s*\/?>/gi, "\n"),
    score: app.ratings ? app.score : null,
    ratings: app.ratings ?? 0,
    histogram: app.histogram ?? null,
    installs: app.maxInstalls ?? app.minInstalls ?? 0,
    minOs: app.androidVersion === "VARY" ? varies() : `Android ${app.androidVersion}`,
    category: app.genre,
    genreId: app.genreId,
    free: app.free,
    description: (page ?? app).description,
    screenshots: (page ?? app).screenshots,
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
// deep: every review the store gives (up to 500) instead of the newest page
export const fetchStore = (link, deep) =>
  STORES[link.store](link, deep).catch((err) => {
    if (err.message.startsWith("not_found_")) throw err;
    throw new Error(`failed_${link.store}`, { cause: err });
  });

// Store ids in the order a search shows them. Close to what people see, the stores personalise a little
export async function searchIds(store, term, country) {
  if (store === "ios") {
    const res = await get(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=${country}&entity=software&limit=${SEARCH_DEPTH.ios}`);
    return (await res.json()).results.map((app) => String(app.trackId));
  }
  const apps = await gplay.search({ term, country, lang: languageOf(country), num: SEARCH_DEPTH.android, requestOptions: { timeout: 15000 } });
  return apps.map((app) => app.appId);
}

const androidChart = ({ genreId, free, link }) =>
  gplay.list({ category: genreId, collection: free ? gplay.collection.TOP_FREE : gplay.collection.TOP_PAID, country: link.country, lang: languageOf(link.country), num: CHART_DEPTH, requestOptions: { timeout: 15000 } });

// Store ids of the category's top chart, free or paid like the app itself
export async function chartIds(store, app) {
  if (store === "android") return (await androidChart(app)).map((a) => a.appId);
  // Apple's chart feed stops at 100, the page of the chart lists 200
  const page = await get(`https://apps.apple.com/${app.link.country}/iphone/charts/${app.genreId}`);
  return chartOf(await page.text(), app.free ? "top-free" : "top-paid").slice(0, CHART_DEPTH);
}

// The same chart with what there is to show of each app
export async function chartApps(store, app) {
  if (store === "android") {
    return (await androidChart(app)).map((a, i) => ({ rank: i + 1, id: a.appId, name: a.title, icon: a.icon, developer: a.developer, score: a.score || null, url: a.url }));
  }
  const ids = await chartIds(store, app);
  const res = await get(`https://itunes.apple.com/lookup?id=${ids.join(",")}&country=${app.link.country}&entity=software`);
  const found = new Map((await res.json()).results.map((r) => [String(r.trackId), r]));
  // one Apple tells nothing about is left out, the others keep their place
  return ids.flatMap((id, i) => {
    const a = found.get(id);
    return a ? [{ rank: i + 1, id, name: a.trackName, icon: a.artworkUrl100, developer: a.artistName, score: a.userRatingCount ? a.averageUserRating : null, url: a.trackViewUrl }] : [];
  });
}

// { score, ratings } of an iPhone app in one country, null when it isn't sold there
export async function ratingIn(id, country) {
  const res = await get(`https://itunes.apple.com/lookup?id=${id}&country=${country}`);
  const [app] = (await res.json()).results;
  return app ? { score: app.averageUserRating, ratings: app.userRatingCount } : null;
}
