import { useState } from "react";

// Components
import ReviewsDialog from "@/components/ReviewsDialog";

// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { ENOUGH, versionsOf } from "@/utils/shortcuts";

// Styles
import Styles from "./styles.module.scss";

// name: the app's, for pages that show several; settings: { limit, few }
const Versions = ({ app, name, settings: { limit, few } }) => {
  const { t, fmtScore } = useLang();
  // the version whose reviews are open
  const [opened, setOpened] = useState("");
  const all = versionsOf(app);
  const open = all.find((v) => v.version === opened);
  const versions = all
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
            <button type="button" onClick={() => setOpened(v.version)}>
              <span className={Styles.version}>{v.version}</span>
              <span className={Styles.track}>
                <i style={{ width: `${(v.average / 5) * 100}%` }} />
              </span>
              <b>{fmtScore(v.average)}</b>
              <small>{t.reviewCount(v.count, v.count)}</small>
            </button>
          </li>
        ))}
      </ul>
      {open && <ReviewsDialog title={`${t.panel.version} ${open.version}`} reviews={open.reviews} onClose={() => setOpened("")} />}
    </section>
  );
};

export default Versions;
