import { ExternalLink } from "lucide-react";

// Components
import Chart from "@/components/Chart";
import Stars from "@/components/Stars";
import StoreIcon from "@/components/StoreIcon";

// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { STORE_NAMES } from "@/utils/shortcuts";

// Styles
import Styles from "./styles.module.scss";

const Fact = ({ label, children }) => (
  <div>
    <dt>{label}</dt>
    <dd>{children}</dd>
  </div>
);

const Histogram = ({ histogram }) => {
  const { t, fmtNumber, fmtPercent } = useLang();
  const total = Object.values(histogram).reduce((a, b) => a + b, 0) || 1;
  return (
    <ul className={Styles.histogram} aria-label={t.panel.byStars}>
      {[5, 4, 3, 2, 1].map((star) => (
        <li key={star} title={t.panel.gave(fmtPercent(histogram[star] / total), star)}>
          <span>{star} ★</span>
          <span className={Styles.track}>
            <i style={{ width: `${(histogram[star] / total) * 100}%` }} />
          </span>
          <span>{fmtNumber(histogram[star])}</span>
        </li>
      ))}
    </ul>
  );
};

// One store's side of an app. full: adds the breakdown, release notes and the rest of the facts.
const StorePanel = ({ appId, store, full }) => {
  const { t, errorText, fmtDate, fmtMB, fmtNumber, fmtScore, timeAgo } = useLang();
  // lib/stores.js saves this text when Google Play gives no single value
  const varies = (value) => (value === "Varies by device" ? t.panel.varies : value);

  return (
    <section className={Styles.panel} aria-label={STORE_NAMES[store.key]}>
      <header className={Styles.head}>
        <StoreIcon store={store.key} size={18} />
        <h3>{STORE_NAMES[store.key]}</h3>
        <span className={Styles.country} title={t.panel.country}>
          {store.link.country.toUpperCase()}
        </span>
        {full && (
          <a href={store.url} target="_blank" rel="noreferrer" className={Styles.open}>
            {t.panel.open} <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
      </header>

      <div className={Styles.score}>
        <b>{fmtScore(store.score)}</b>
        <div>
          <Stars score={store.score} />
          <span>{t.panel.ratings(store.ratings, fmtNumber(store.ratings))}</span>
        </div>
      </div>

      <Chart appId={appId} store={store} />

      {full && store.histogram && <Histogram histogram={store.histogram} />}

      <dl className={Styles.facts}>
        <Fact label={t.panel.version}>{varies(store.version)}</Fact>
        <Fact label={t.panel.updated}>
          <span title={timeAgo(store.updatedAt)}>{fmtDate(store.updatedAt)}</span>
        </Fact>
        <Fact label={t.panel.released}>{fmtDate(store.released)}</Fact>
        {store.key === "android" ? <Fact label={t.panel.installs}>{fmtNumber(store.installs)}</Fact> : <Fact label={t.panel.size}>{fmtMB(store.size)}</Fact>}
        {full && (
          <>
            <Fact label={t.panel.requires}>{varies(store.minOs)}</Fact>
            <Fact label={t.panel.age}>{store.age}</Fact>
            <Fact label={t.panel.category}>{store.category}</Fact>
          </>
        )}
      </dl>

      {full && (
        <div className={Styles.notes}>
          <h4>{t.panel.notes(varies(store.version))}</h4>
          <p>{store.notes || t.panel.noNotes}</p>
        </div>
      )}

      {store.error && <p className={Styles.error}>{t.panel.failed(errorText(store.error), timeAgo(store.checkedAt))}</p>}
    </section>
  );
};

export default StorePanel;
