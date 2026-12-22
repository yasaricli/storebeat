import Link from "next/link";

// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { averageOf, identityOf, STORE_NAMES, storesOf } from "@/utils/shortcuts";

// Styles
import Styles from "../styles.module.scss";

// share of 1-2 star ratings over the stores that publish the breakdown; null without one
const unhappyOf = (stores) => {
  const all = stores.filter((s) => s.histogram).flatMap((s) => Object.entries(s.histogram));
  const total = all.reduce((sum, [, n]) => sum + n, 0);
  return total ? all.reduce((sum, [star, n]) => sum + (star <= 2 ? n : 0), 0) / total : null;
};

const StoreCell = ({ store }) => {
  const { fmtNumber, fmtScore } = useLang();

  return (
    <td>
      {store ? (
        <>
          <b>{fmtScore(store.score)}</b> <small>{fmtNumber(store.ratings)}</small>
        </>
      ) : (
        "–"
      )}
    </td>
  );
};

const SORTS = {
  average: (a, b) => (b.average ?? 0) - (a.average ?? 0),
  ratings: (a, b) => b.ratings - a.ratings,
  updated: (a, b) => b.updated.localeCompare(a.updated),
};

// Own apps and competitors in one table. settings: { sort }
const Competitors = ({ apps, settings: { sort } }) => {
  const { t, fmtDate, fmtPercent, fmtScore } = useLang();
  const rows = apps
    .map((app) => {
      const stores = storesOf(app);
      return {
        app,
        average: averageOf(stores),
        unhappy: unhappyOf(stores),
        ratings: stores.reduce((sum, s) => sum + s.ratings, 0),
        updated: stores
          .map((s) => s.updatedAt)
          .sort()
          .at(-1),
      };
    })
    .sort(SORTS[sort]);

  return (
    <section className="card">
      <h2>{t.competitors.title}</h2>
      <p className={Styles.hint}>{t.competitors.hint}</p>
      <div className={Styles.scroll}>
        <table>
          <thead>
            <tr>
              <th>{t.competitors.app}</th>
              <th>{t.competitors.average}</th>
              <th>{STORE_NAMES.ios}</th>
              <th>{STORE_NAMES.android}</th>
              <th>{t.competitors.unhappy}</th>
              <th>{t.competitors.updated}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ app, average, unhappy, updated }) => (
              <tr key={app.id} data-own={!app.competitor || undefined}>
                <td>
                  <Link href={`/app/${app.id}`}>
                    <img src={identityOf(app).icon} alt="" width={32} height={32} /> {identityOf(app).name}
                    {!app.competitor && <span className={Styles.tag}>{t.competitors.yours}</span>}
                  </Link>
                </td>
                <td>
                  <b>{fmtScore(average)}</b>
                </td>
                <StoreCell store={app.stores.ios} />
                <StoreCell store={app.stores.android} />
                <td>{unhappy == null ? "–" : fmtPercent(unhappy)}</td>
                <td>{fmtDate(updated)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default Competitors;
