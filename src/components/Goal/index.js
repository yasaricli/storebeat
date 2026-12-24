// Components
import StoreIcon from "@/components/StoreIcon";

// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { fiveStarsTo, STORE_NAMES } from "@/utils/shortcuts";

// Styles
import Styles from "./styles.module.scss";

// How far each store is from the wanted rating. name: the app's, for pages that show several; settings: { target }
const Goal = ({ stores, name, settings: { target } }) => {
  const { t, fmtNumber, fmtScore } = useLang();
  const rated = stores.filter((s) => s.ratings && s.histogram);

  return (
    <section className="card">
      <h2>{t.goal.title}{name && `, ${name}`}</h2>
      <p className={Styles.hint}>{t.goal.hint(fmtScore(Number(target)))}</p>
      {!rated.length && <p>{t.goal.empty}</p>}
      <ul className={Styles.list}>
        {rated.map((s) => {
          const count = fiveStarsTo(target, s.histogram);
          return (
            <li key={s.key}>
              <div>
                <StoreIcon store={s.key} size={16} /> {STORE_NAMES[s.key]}
                {s.key === "android" && !!count && <span className={Styles.tag}>{t.goal.estimate}</span>}
                <small>{t.goal.now(fmtScore(s.score, 2))}</small>
              </div>
              <b>{count ? t.goal.needed(count, fmtNumber(count)) : t.goal.reached}</b>
              {s.key === "android" && !!count && <p>{t.goal.estimateHint}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default Goal;
