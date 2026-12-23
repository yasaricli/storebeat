// Hooks
import useLang from "@/hooks/useLang";

// Styles
import Styles from "./styles.module.scss";

// The App Store rating per country, most ratings first. settings: { limit }
const Countries = ({ countries, settings: { limit } }) => {
  const { t, lang, fmtNumber, fmtScore } = useLang();
  const names = new Intl.DisplayNames([lang], { type: "region" });

  return (
    <section className="card">
      <h2>{t.countries.title}</h2>
      <p className={Styles.hint}>{t.countries.hint}</p>
      <ul className={`cardList ${Styles.list}`}>
        {countries
          .toSorted((a, b) => b.ratings - a.ratings)
          .slice(0, limit)
          .map((c) => (
            <li key={c.country}>
              <span>{names.of(c.country.toUpperCase())}</span>
              <span className={Styles.track}>
                <i style={{ width: `${(c.score / 5) * 100}%` }} />
              </span>
              <b>{fmtScore(c.score)}</b>
              <small>{fmtNumber(c.ratings)}</small>
            </li>
          ))}
      </ul>
    </section>
  );
};

export default Countries;
