// Components
import StoreIcon from "@/components/StoreIcon";

// Partials
import Listing from "./Listing";

// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { STORE_NAMES } from "@/utils/shortcuts";

// Styles
import Styles from "../styles.module.scss";

// What changed between two checks; the first check has nothing to compare with
const changesOf = (entry, prev, { t, fmtScore, fmtSigned }) => {
  if (!prev) return [t.history.started];
  return [
    entry.version !== prev.version && t.history.newVersion(prev.version),
    entry.score !== prev.score && t.history.scoreWas(fmtScore(prev.score, 2)),
    entry.ratings !== prev.ratings && t.history.ratingsMoved(fmtSigned(entry.ratings - prev.ratings)),
  ].filter(Boolean);
};

// settings: { store }
const History = ({ stores, settings: { store } }) => {
  const lang = useLang();
  const { t, fmtDate, fmtNumber, fmtScore } = lang;
  const entries = stores
    .filter((s) => store === "all" || s.key === store)
    .flatMap((s) => [
      ...s.history.map((entry, i) => ({ ...entry, store: s.key, changes: changesOf(entry, s.history[i - 1], lang) })),
      ...(s.changes ?? []).map((listing) => ({ date: listing.date, store: s.key, listing })),
    ])
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="card">
      <h2>{t.history.title}</h2>
      <p className={Styles.hint}>{t.history.hint}</p>
      <div className={Styles.scroll}>
        <table>
          <thead>
            <tr>
              <th>{t.history.date}</th>
              <th>{t.store}</th>
              <th>{t.history.version}</th>
              <th>{t.history.rating}</th>
              <th>{t.history.ratings}</th>
              <th>{t.history.change}</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.store + e.date + (e.listing?.field ?? "")}>
                <td>{fmtDate(e.date)}</td>
                <td>
                  <span>
                    <StoreIcon store={e.store} /> {STORE_NAMES[e.store]}
                  </span>
                </td>
                {e.listing ? (
                  <td colSpan={4}>
                    <Listing change={e.listing} />
                  </td>
                ) : (
                  <>
                    <td>{e.version}</td>
                    <td>{fmtScore(e.score, 2)}</td>
                    <td>{fmtNumber(e.ratings)}</td>
                    <td>{e.changes.join(", ")}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default History;
