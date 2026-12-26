"use client";

import Link from "next/link";
import { ChevronRight, GitCompareArrows } from "lucide-react";

// Components
import AddAppDialog from "@/components/AddAppDialog";
import Board from "@/components/Board";
import Complaints from "@/components/Complaints";
import Goal from "@/components/Goal";
import Keywords from "@/components/Keywords";
import Pulse from "@/components/Pulse";
import Release from "@/components/Release";
import Reviews from "@/components/Reviews";
import StorePanel from "@/components/StorePanel";
import Topics from "@/components/Topics";
import Versions from "@/components/Versions";

// Partials
import Attention from "./partials/Attention";
import Changes from "./partials/Changes";
import Competitors from "./partials/Competitors";

// Hooks
import useLang from "@/hooks/useLang";

// Store
import useAppsStore from "@/store/useAppsStore";

// Utils
import { averageOf, DAY, identityOf, reviewsOf, storesOf } from "@/utils/shortcuts";

// Styles
import Styles from "./styles.module.scss";

const Stat = ({ label, value }) => (
  <div>
    <dt>{label}</dt>
    <dd>{value}</dd>
  </div>
);

const AppCard = ({ app, settings }) => {
  const { t } = useLang();
  const stores = storesOf(app);
  const { name, icon, developer } = identityOf(app);
  const differs = stores.length === 2 && stores[0].version !== stores[1].version;

  return (
    <article className="card">
      <Link href={`/app/${app.id}`} className={Styles.appHead}>
        <img src={icon} alt="" width={56} height={56} />
        <span>
          <h2>{name}</h2>
          <small>{developer}</small>
        </span>
        <ChevronRight size={20} aria-hidden="true" />
      </Link>
      <div className={Styles.stores}>
        {stores.map((store) => (
          <StorePanel key={store.key} appId={app.id} store={store} full={settings.detail === "full"} />
        ))}
      </div>
      {differs && (
        <p className={Styles.differs}>
          <GitCompareArrows size={16} aria-hidden="true" /> {t.home.differs}
        </p>
      )}
    </article>
  );
};

const Overview = ({ stores, reviews, tabs, settings }) => {
  const { t, fmtNumber, fmtScore } = useLang();

  return (
    <section className={`card ${Styles.overview}`}>
      <dl className={Styles.stats}>
        <Stat label={t.home.average} value={fmtScore(averageOf(stores))} />
        <Stat label={t.home.ratings} value={fmtNumber(stores.reduce((sum, s) => sum + s.ratings, 0))} />
        <Stat label={t.home.installs} value={fmtNumber(stores.reduce((sum, s) => sum + (s.installs ?? 0), 0))} />
        <Stat label={t.home.recent} value={fmtNumber(reviews.filter((r) => Date.now() - new Date(r.date) < 30 * DAY).length)} />
      </dl>
      <div className={Styles.pulse}>
        <h2>{t.pulse.title}</h2>
        {tabs}
        <Pulse reviews={reviews} settings={settings} />
      </div>
    </section>
  );
};

const Home = () => {
  const { t } = useLang();
  const all = useAppsStore((state) => state.apps);
  const apps = all.filter((app) => !app.competitor);

  if (!all.length) {
    return (
      <main className={Styles.empty}>
        <h1>{t.home.emptyTitle}</h1>
        <p>{t.home.emptyText}</p>
        <AddAppDialog label={t.add.first} />
      </main>
    );
  }

  const stores = apps.flatMap(storesOf);
  const reviews = reviewsOf(apps);

  const competitors = { id: "competitors", kind: "competitors", title: t.competitors.title, wide: true, content: (settings) => <Competitors apps={all} settings={settings} /> };

  // only competitors so far
  if (!apps.length) {
    return (
      <main>
        <Board page="home" boxes={[competitors]} />
      </main>
    );
  }

  const nameOf = (app) => apps.length > 1 && identityOf(app).name;

  return (
    <main>
      <Board
        page="home"
        boxes={[
          { id: "attention", kind: "attention", title: t.attention.title, reviews, content: (settings, tabs) => <Attention reviews={reviews} showApp={apps.length > 1} tabs={tabs} settings={settings} /> },
          { id: "changes", kind: "changes", title: t.changes.name, content: (settings) => <Changes apps={apps} settings={settings} /> },
          { id: "overview", kind: "pulse", title: t.home.overview, reviews, wide: true, content: (settings, tabs) => <Overview stores={stores} reviews={reviews} tabs={tabs} settings={settings} /> },
          ...apps.map((app) => ({ id: `app:${app.id}`, kind: "app", title: identityOf(app).name, content: (settings) => <AppCard app={app} settings={settings} /> })),
          ...apps.map((app) => ({ id: `versions:${app.id}`, kind: "versions", title: [t.versions.title, nameOf(app)].filter(Boolean).join(", "), content: (settings) => <Versions app={app} name={nameOf(app)} settings={settings} /> })),
          { id: "complaints", kind: "complaints", title: t.complaints.title, reviews, content: (settings, tabs) => <Complaints reviews={reviews} showApp={apps.length > 1} tabs={tabs} settings={settings} /> },
          ...apps.map((app) => ({ id: `release:${app.id}`, kind: "release", title: [t.release.title, nameOf(app)].filter(Boolean).join(", "), content: (settings) => <Release app={app} name={nameOf(app)} settings={settings} /> })),
          ...apps.map((app) => ({ id: `goal:${app.id}`, kind: "goal", title: [t.goal.title, nameOf(app)].filter(Boolean).join(", "), content: (settings) => <Goal stores={storesOf(app)} name={nameOf(app)} settings={settings} /> })),
          { id: "topics", kind: "topics", title: t.topics.title, reviews, content: (settings, tabs) => <Topics reviews={reviews} names={stores.map((s) => s.name)} tabs={tabs} settings={settings} /> },
          ...apps
            .filter((app) => app.keywords?.length)
            .map((app) => ({ id: `keywords:${app.id}`, kind: "keywords", title: [t.keywords.title, nameOf(app)].filter(Boolean).join(", "), wide: true, content: (settings) => <Keywords app={app} name={nameOf(app)} settings={settings} /> })),
          ...(all.length > apps.length ? [competitors] : []),
          { id: "reviews", kind: "reviews", title: t.reviews.title, full: true, content: (settings) => <Reviews reviews={reviews} showApp={apps.length > 1} settings={settings} /> },
        ]}
      />
    </main>
  );
};

export default Home;
