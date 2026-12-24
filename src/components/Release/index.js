// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { CHART_DEPTH } from "@/lib/keywords";
import { ENOUGH, releasesOf, STORE_NAMES } from "@/utils/shortcuts";

// Styles
import Styles from "./styles.module.scss";

const TOP = 3;

// The newest version next to the one before. name: the app's, for pages that show several; settings: { store }
const Release = ({ app, name, settings: { store } }) => {
  const { t, fmtScore } = useLang();
  const releases = releasesOf(app, store);
  const [newest] = releases;
  const placeOf = (rank) => (rank === undefined ? <small>{t.release.noPlace}</small> : (rank ?? <span title={t.keywords.beyond(CHART_DEPTH)}>{`${CHART_DEPTH}+`}</span>));

  const rows = newest && [
    { label: t.release.average, cell: (v) => <b>{fmtScore(v.average)}</b> },
    { label: t.release.reviews, cell: (v) => v.count },
    {
      label: t.release.complaints,
      cell: (v) =>
        v.complaints.length ? (
          <ul>
            {v.complaints.slice(0, TOP).map((c) => (
              <li key={c.category}>
                {c.category ? t.categories[c.category] : t.reviews.none} <small>{c.reviews.length}</small>
              </li>
            ))}
          </ul>
        ) : (
          // without reviews there is nothing to say, that's not the same as no complaints
          v.count ? t.release.noComplaints : "–"
        ),
    },
    ...Object.keys(newest.places).map((key) => ({ label: t.release.place(STORE_NAMES[key]), cell: (v) => placeOf(v.places[key]) })),
  ];

  return (
    <section className="card">
      <h2>{t.release.title}{name && `, ${name}`}</h2>
      <p className={Styles.hint}>{t.release.hint}</p>
      {!newest && <p>{t.release.empty}</p>}
      {newest?.count < ENOUGH && <p className={Styles.few}>{t.release.few(newest.version, newest.count)}</p>}
      {newest && (
        <table className={Styles.table}>
          <thead>
            <tr>
              <td />
              {releases.map((v, i) => (
                <th key={v.version} scope="col">
                  <small>{i ? t.release.before : t.release.newest}</small>
                  {v.version}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, cell }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {releases.map((v) => (
                  <td key={v.version}>{cell(v)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
};

export default Release;
