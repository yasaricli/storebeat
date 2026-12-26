import { useId, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

// Components
import ReviewCard from "@/components/ReviewCard";

// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { complaintsMoved } from "@/utils/shortcuts";

// Styles
import Styles from "@/styles/bars.module.scss";

const PAGE = 5;

const Complaint = ({ complaint: { category, reviews, before }, total, group, showApp }) => {
  const { t } = useLang();
  const [limit, setLimit] = useState(PAGE);
  const moved = before === null ? 0 : reviews.length - before;
  const change = moved > 0 ? t.complaints.more(moved, before) : t.complaints.fewer(-moved, before);

  return (
    <li>
      <details name={group}>
        <summary>
          <b>{category ? t.categories[category] : t.reviews.none}</b>
          <span className={Styles.track}>
            <i style={{ width: `${(reviews.length / total) * 100}%` }} />
          </span>
          <small>{t.reviewCount(reviews.length, reviews.length)}</small>
          {!!moved && (
            <span className={Styles.moved} data-up={moved > 0 || undefined} role="img" aria-label={change} title={change}>
              {moved > 0 ? <ArrowUp size={13} aria-hidden="true" /> : <ArrowDown size={13} aria-hidden="true" />}
              {Math.abs(moved)}
            </span>
          )}
        </summary>
        <ul className={Styles.cards}>
          {reviews.slice(0, limit).map((r) => (
            <ReviewCard key={r.store + r.id} review={r} showApp={showApp} lines={4} />
          ))}
        </ul>
        {reviews.length > limit && (
          <button type="button" className="btn" onClick={() => setLimit(limit + PAGE)}>
            {t.reviews.more}
          </button>
        )}
      </details>
    </li>
  );
};

// 1 and 2 star reviews per category, next to the period before. tabs: picks the version; settings: { days, store, version }
const Complaints = ({ reviews, showApp, tabs, settings: { days, store, version } }) => {
  const { t } = useLang();
  // one open at a time
  const group = useId();
  const shown = reviews.filter((r) => (store === "all" || r.store === store) && (version === "all" || r.version === version));
  const complaints = complaintsMoved(shown, days);
  const total = complaints.reduce((sum, c) => sum + c.reviews.length, 0);

  return (
    <section className="card">
      <h2>{t.complaints.title}</h2>
      <p className={Styles.hint}>
        {t.complaints.hint(days, total)} {!!total && (complaints[0].before === null ? t.complaints.notCompared(days) : t.complaints.compared(days))}
      </p>
      {tabs}
      {!total && <p>{t.complaints.empty}</p>}
      <ul className={`cardList ${Styles.list}`} data-moved>
        {complaints.map((c) => (
          <Complaint key={c.category} complaint={c} total={total} group={group} showApp={showApp} />
        ))}
      </ul>
    </section>
  );
};

export default Complaints;
