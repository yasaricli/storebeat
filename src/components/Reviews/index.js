"use client";

import { useState } from "react";
import { Download, Search, StickyNote, Tag } from "lucide-react";

// Components
import ReviewCard, { CATEGORY_ICONS } from "@/components/ReviewCard";
import Select from "@/components/Select";
import Stars from "@/components/Stars";
import StoreIcon from "@/components/StoreIcon";

// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { CATEGORIES } from "@/lib/marks";
import { toCsv } from "@/utils/csv";
import { fold, STORE_NAMES, versionsIn } from "@/utils/shortcuts";

// Styles
import Styles from "./styles.module.scss";

// they come in newest first, and equal scores keep that order
const ORDERS = {
  newest: (list) => list,
  oldest: (list) => list.toReversed(),
  lowest: (list) => list.toSorted((a, b) => a.score - b.score),
  highest: (list) => list.toSorted((a, b) => b.score - a.score),
};

// showApp: names the app on each review, for lists that mix several; settings: { order, limit }
const Reviews = ({ reviews, showApp, settings }) => {
  const { t } = useLang();
  const [query, setQuery] = useState("");
  const [store, setStore] = useState("");
  const [score, setScore] = useState("");
  const [picked, setPicked] = useState("");
  const [tab, setTab] = useState("all");
  const [pages, setPages] = useState(1);
  const limit = pages * settings.limit;
  const versions = versionsIn(reviews);
  // a refresh can push the last review of an old version out
  const version = versions.includes(picked) ? picked : "";

  const storeOptions = [
    { value: "", label: t.both.stores },
    ...Object.entries(STORE_NAMES).map(([value, label]) => ({ value, label, icon: <StoreIcon store={value} /> })),
  ];
  const scoreOptions = [
    { value: "", label: t.both.stars },
    ...[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: t.starCount(n), icon: <Stars score={n} size={14} /> })),
  ];
  const versionOptions = [{ value: "", label: t.both.versions }, ...versions.map((value) => ({ value, label: value }))];
  const tabs = [
    { key: "all", label: t.reviews.tabAll, has: () => true },
    { key: "none", label: t.reviews.tabNone, Icon: Tag, has: (r) => !r.category },
    ...CATEGORIES.map((key) => ({ key, label: t.categories[key], Icon: CATEGORY_ICONS[key], has: (r) => r.category === key })),
    { key: "note", label: t.reviews.tabNote, Icon: StickyNote, has: (r) => !!r.note },
  ];

  const words = fold(query);
  // the counts on the tabs follow the other filters
  const matching = reviews.filter(
    (r) => (!store || r.store === store) && (!score || r.score === Number(score)) && (!version || r.version === version) && (!words || fold([r.title, r.text, r.author, r.version, r.note].join(" ")).includes(words)),
  );
  const found = ORDERS[settings.order](matching.filter(tabs.find(({ key }) => key === tab).has));

  // what the filters show, all pages
  const download = () => {
    const rows = found.map((r) => [r.date.slice(0, 10), STORE_NAMES[r.store], r.app, r.version, r.score, r.title, r.text, r.author, r.reply, r.category && t.categories[r.category], r.note]);
    const url = URL.createObjectURL(new Blob([toCsv([t.reviews.columns, ...rows])], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: `storebeat-reviews-${new Date().toISOString().slice(0, 10)}.csv` }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="card">
      <header className={Styles.head}>
        <h2>{t.reviews.title}</h2>
        <label className={Styles.search}>
          <Search size={16} aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.reviews.search} aria-label={t.reviews.search} />
        </label>
        <Select label={t.store} value={store} options={storeOptions} onChange={setStore} active={!!store} />
        <Select label={t.stars} value={score} options={scoreOptions} onChange={setScore} active={!!score} />
        {!!versions.length && <Select label={t.panel.version} value={version} options={versionOptions} onChange={setPicked} active={!!version} />}
        <button type="button" className={Styles.download} onClick={download} disabled={!found.length} aria-label={t.reviews.download} title={t.reviews.download}>
          <Download size={17} aria-hidden="true" />
        </button>
      </header>

      <div className={Styles.tabs} role="group" aria-label={t.reviews.category}>
        {tabs.map(({ key, label, Icon, has }) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>
            {Icon && <Icon size={15} aria-hidden="true" />}
            {label} <span>{matching.filter(has).length}</span>
          </button>
        ))}
      </div>

      {!found.length && <p className={Styles.empty}>{reviews.length ? t.reviews.noMatch : t.reviews.empty}</p>}

      <ul className={Styles.list}>
        {found.slice(0, limit).map((r) => (
          <ReviewCard key={r.store + r.id} review={r} showApp={showApp} />
        ))}
      </ul>

      {found.length > limit && (
        <button type="button" className={`btn ${Styles.more}`} onClick={() => setPages(pages + 1)}>
          {t.reviews.more}
        </button>
      )}
    </section>
  );
};

export default Reviews;
