// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { versionsOf } from "@/utils/shortcuts";

// Styles
import Styles from "./styles.module.scss";

// fewer reviews than this say little about a version
const ENOUGH = 5;

// name: the app's, for pages that show several; settings: { limit, few }
const Versions = ({ app, name, settings: { limit, few } }) => {
  const { t, fmtScore } = useLang();
  const versions = versionsOf(app)
    .filter((v) => few === "show" || v.count >= ENOUGH)
    .slice(0, limit);

  return (
    <section className="card">
      <h2>{t.versions.title}{name && `, ${name}`}</h2>
      <p className={Styles.hint}>{t.versions.hint(ENOUGH)}</p>
      {!versions.length && <p>{t.versions.empty}</p>}
      <ul className={`cardList ${Styles.list}`}>
        {versions.map((v) => (
          <li key={v.version} data-few={v.count < ENOUGH || undefined}>
            <span className={Styles.version}>{v.version}</span>
            <span className={Styles.track}>
              <i style={{ width: `${(v.average / 5) * 100}%` }} />
            </span>
            <b>{fmtScore(v.average)}</b>
            <small>{t.reviewCount(v.count, v.count)}</small>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Versions;
