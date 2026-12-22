"use client";

import { X } from "lucide-react";

// Components
import ConfirmDialog from "@/components/ConfirmDialog";
import StoreIcon from "@/components/StoreIcon";

// Partials
import AddKeyword from "./partials/AddKeyword";
import Rank from "./partials/Rank";
import Trend from "./partials/Trend";

// Hooks
import useLang from "@/hooks/useLang";

// Store
import useAppsStore from "@/store/useAppsStore";

// Utils
import { CHART_DEPTH, SEARCH_DEPTH } from "@/lib/keywords";
import { identityOf, STORE_NAMES, storesOf } from "@/utils/shortcuts";

// Styles
import Styles from "./styles.module.scss";

// Where the app is in the stores' search and category charts. name: the app's, for pages that show several; settings: { days }
const Keywords = ({ app, name, settings }) => {
  const { t } = useLang();
  const apps = useAppsStore((state) => state.apps);
  const removeKeyword = useAppsStore((state) => state.removeKeyword);
  const stores = storesOf(app);
  const keywords = app.keywords ?? [];
  const days = Number(settings.days);
  const rivalsOf = (keyword) =>
    apps
      .filter((a) => a.competitor)
      .map((a) => ({ name: identityOf(a).name, places: stores.filter((s) => keyword.rivals[s.key]?.[a.id]).map((s) => ({ store: s.key, rank: keyword.rivals[s.key][a.id] })) }))
      .filter((rival) => rival.places.length);
  const hasRivals = keywords.some((k) => rivalsOf(k).length);

  return (
    <section className="card">
      <h2>{[t.keywords.title, name].filter(Boolean).join(", ")}</h2>
      <p className={Styles.hint}>{t.keywords.hint}</p>

      <ul className={Styles.charts}>
        {stores
          .filter((s) => app.charts?.[s.key]?.length)
          .map((s) => (
            <li key={s.key}>
              <StoreIcon store={s.key} />
              <span>{s.free === false ? t.keywords.paidChart(s.category) : t.keywords.freeChart(s.category)}</span>
              <Rank points={app.charts[s.key]} days={days} depth={CHART_DEPTH[s.key]} />
            </li>
          ))}
      </ul>

      {!!keywords.length && (
        <div className={Styles.scroll}>
          <table>
            <thead>
              <tr>
                <th>{t.keywords.keyword}</th>
                {stores.map((s) => (
                  <th key={s.key}>{STORE_NAMES[s.key]}</th>
                ))}
                <th>{t.keywords.trend}</th>
                {hasRivals && <th>{t.keywords.rivals}</th>}
                <th aria-label={t.app.remove} />
              </tr>
            </thead>
            <tbody>
              {keywords.map((k) => (
                <tr key={k.term}>
                  <td>{k.term}</td>
                  {stores.map((s) => (
                    <td key={s.key}>
                      <Rank points={k.ranks[s.key]} days={days} depth={SEARCH_DEPTH[s.key]} />
                    </td>
                  ))}
                  <td>
                    <Trend ranks={k.ranks} />
                  </td>
                  {hasRivals && (
                    <td>
                      {rivalsOf(k).map((rival) => (
                        <span key={rival.name} className={Styles.rival}>
                          {rival.name}
                          {rival.places.map((p) => (
                            <span key={p.store}>
                              <StoreIcon store={p.store} size={13} /> {p.rank}
                            </span>
                          ))}
                        </span>
                      ))}
                    </td>
                  )}
                  <td>
                    <ConfirmDialog title={t.keywords.removeTitle(k.term)} text={t.keywords.removeText} action={t.app.remove} onConfirm={() => removeKeyword(app.id, k.term)}>
                      <X size={16} role="img" aria-label={t.keywords.removeLabel(k.term)} />
                    </ConfirmDialog>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AddKeyword appId={app.id} />
    </section>
  );
};

export default Keywords;
