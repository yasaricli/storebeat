// Components
import LongText from "@/components/LongText";
import ShareReview from "@/components/ShareReview";
import Stars from "@/components/Stars";
import StoreIcon from "@/components/StoreIcon";

// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { DAY } from "@/utils/shortcuts";

// Styles
import Styles from "../styles.module.scss";

const WANTED = {
  bad: (r) => r.score <= 2 && !r.reply,
  critical: (r) => r.score <= 3 && !r.reply,
  good: (r) => r.score >= 4,
};

// Recent low reviews nobody answered, or the best ones. tabs: picks the version; settings: { show, days, limit, version }. Apple doesn't publish replies, so only Google Play ones can drop off early.
const Attention = ({ reviews, showApp, tabs, settings: { show, days, limit, version } }) => {
  const { t, fmtDate } = useLang();
  const found = reviews.filter((r) => WANTED[show](r) && (version === "all" || r.version === version) && Date.now() - new Date(r.date) < days * DAY);
  const good = show === "good";

  return (
    <section className="card">
      <h2>
        {good ? t.attention.goodTitle : t.attention.title} {!!found.length && <span className={good ? Styles.tag : Styles.count}>{found.length}</span>}
      </h2>
      <p className={Styles.hint}>{t.attention.hints[show](days)}</p>
      {tabs}
      {!found.length && <p>{good ? t.reviews.noMatch : t.attention.none}</p>}
      <ul className={`cardList ${Styles.rows}`}>
        {found.slice(0, limit).map((r) => (
          <li key={r.store + r.id}>
            <div className={Styles.meta}>
              <StoreIcon store={r.store} size={14} />
              <Stars score={r.score} size={14} />
              {r.store === "android" && !good && <span className={Styles.tag}>{t.attention.noReply}</span>}
              <time dateTime={r.date}>{fmtDate(r.date)}</time>
              <ShareReview review={r} />
            </div>
            <LongText lines={3}>{[r.title, r.text].filter(Boolean).join(". ")}</LongText>
            <small>{[r.author, showApp && r.app, r.version && `v${r.version}`].filter(Boolean).join(", ")}</small>
          </li>
        ))}
      </ul>
      {found.length > limit && <p className={Styles.hint}>{t.attention.more(found.length - limit)}</p>}
    </section>
  );
};

export default Attention;
