import { ArrowDown, ArrowUp } from "lucide-react";

// Components
import StoreIcon from "@/components/StoreIcon";

// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { changesOf, DAY, identityOf, reviewsMoved, storesOf } from "@/utils/shortcuts";

// Styles
import Styles from "../styles.module.scss";

// How many reviews came in, how good they were and whether that is better than before
const Written = ({ reviews, days }) => {
  const { t, fmtScore } = useLang();
  const { count, average, stars, before } = reviewsMoved(reviews, days);
  // compared as shown, so no arrow between two equal numbers
  const moved = count && before ? Math.round(average * 10) - Math.round(before.average * 10) : 0;

  return (
    <>
      <p className={Styles.written}>
        {[t.changes.newReviews(count), !!count && t.changes.average(fmtScore(average))].filter(Boolean).join(", ")}
        {moved > 0 && <ArrowUp size={15} data-up aria-hidden="true" />}
        {moved < 0 && <ArrowDown size={15} aria-hidden="true" />}
      </p>
      {before && <small>{t.changes.before(Number(days), before.count, fmtScore(before.average))}</small>}
      {!!count && (
        <ul className={Styles.stars}>
          {stars.map((s) => (
            <li key={s.score} style={{ "--c": `var(--score-${s.score})`, flexGrow: s.count }}>
              {s.score} ★ <b>{s.count}</b>
            </li>
          ))}
        </ul>
      )}
    </>
  );
};

// settings: { days }
const Changes = ({ apps, settings: { days } }) => {
  const { t, fmtDate, fmtScore, fmtSigned } = useLang();
  const rows = apps.flatMap((app) => storesOf(app).map((s) => ({ ...s, app: identityOf(app).name, ...changesOf(s, days) })));

  return (
    <section className="card">
      <h2>{t.changes.title(Number(days))}</h2>
      <p className={Styles.hint}>{t.changes.hint}</p>
      <ul className={`cardList ${Styles.rows}`}>
        {rows.map((r) => (
          <li key={r.link.id} className={Styles.change}>
            <StoreIcon store={r.key} />
            <div>
              {apps.length > 1 && <b>{r.app}</b>}
              {r.released && <p>{t.changes.released(r.version, fmtDate(r.updatedAt))}</p>}
              <Written reviews={r.reviews} days={days} />
              {r.listing.map((field, i) => (
                <p key={i}>{t.history.listing[field]}</p>
              ))}
              {/* nothing to say: an empty paragraph takes no room */}
              <p>{[!!r.ratingsAdded && t.changes.ratings(fmtSigned(r.ratingsAdded)), r.scoreFrom !== r.scoreTo && t.changes.score(fmtScore(r.scoreFrom, 2), fmtScore(r.scoreTo, 2))].filter(Boolean).join(". ")}</p>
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
