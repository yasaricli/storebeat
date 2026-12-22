// Components
import StoreIcon from "@/components/StoreIcon";

// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { changesOf, DAY, identityOf, storesOf } from "@/utils/shortcuts";

// Styles
import Styles from "../styles.module.scss";

// settings: { days }
const Changes = ({ apps, settings: { days } }) => {
  const { t, fmtDate, fmtScore, fmtSigned } = useLang();
  const rows = apps.flatMap((app) => storesOf(app).map((s) => ({ ...s, app: identityOf(app).name, ...changesOf(s, days) })));

  return (
    <section className="card">
      <h2>{t.changes.title(Number(days))}</h2>
      <p className={Styles.hint}>{t.changes.hint}</p>
      <ul className={Styles.rows}>
        {rows.map((r) => (
          <li key={r.link.id} className={Styles.change}>
            <StoreIcon store={r.key} />
            <div>
              {apps.length > 1 && <b>{r.app}</b>}
              {r.released && <p>{t.changes.released(r.version, fmtDate(r.updatedAt))}</p>}
              <p>{t.changes.newReviews(r.newReviews)}</p>
              {!!r.ratingsAdded && <p>{t.changes.ratings(fmtSigned(r.ratingsAdded))}</p>}
              {r.listing.map((field, i) => (
                <p key={i}>{t.history.listing[field]}</p>
              ))}
              {r.scoreFrom !== r.scoreTo && <p>{t.changes.score(fmtScore(r.scoreFrom, 2), fmtScore(r.scoreTo, 2))}</p>}
              {/* until that many days have passed, ratings are compared with the day tracking started */}
              {Date.now() - new Date(r.history[0].date) < days * DAY && <small>{t.changes.since(fmtDate(r.history[0].date))}</small>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Changes;
