// What can be set on each kind of box: { setting: [default, choices] }. Names of both are in src/i18n.
const DETAIL = ["short", "full"];
const STORE = ["all", ["all", "ios", "android"]];

export const SETTINGS = {
  pulse: { chart: ["beats", ["beats", "columns"]], period: ["365", ["30", "90", "365", "all"]], store: STORE },
  attention: { show: ["bad", ["bad", "critical", "good"]], days: ["30", ["7", "30", "90", "365"]], limit: ["5", ["3", "5", "10", "20"]] },
  changes: { days: ["7", ["1", "7", "14", "30", "90"]] },
  app: { detail: ["short", DETAIL] },
  store: { detail: ["full", DETAIL] },
  versions: { limit: ["8", ["5", "8", "15", "30"]], few: ["show", ["show", "hide"]] },
  competitors: { sort: ["average", ["average", "ratings", "updated"]] },
  keywords: { days: ["7", ["1", "7", "30", "90"]] },
  topics: { days: ["365", ["30", "90", "365"]], limit: ["8", ["5", "8", "15"]] },
  countries: { limit: ["8", ["5", "8", "15", "30"]] },
  history: { store: STORE },
  reviews: { order: ["newest", ["newest", "oldest", "lowest", "highest"]], limit: ["12", ["12", "24", "48"]] },
};

// Every setting of a box; a saved value that no longer exists falls back to the default
export const settingsOf = (kind, saved = {}) =>
  Object.fromEntries(Object.entries(SETTINGS[kind]).map(([key, [start, choices]]) => [key, choices.includes(saved[key]) ? saved[key] : start]));
