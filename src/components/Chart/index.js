"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronRight, X } from "lucide-react";

// Components
import Rank from "@/components/Rank";
import StoreIcon from "@/components/StoreIcon";

// Hooks
import useLang from "@/hooks/useLang";

// Store
import useAppsStore from "@/store/useAppsStore";

// Utils
import { CHART_DEPTH } from "@/lib/keywords";

// Styles
import Dialog from "@/styles/dialog.module.scss";
import Styles from "./styles.module.scss";

// The app's place in its category; a click lists the category's top apps. store: one from storesOf
const Chart = ({ appId, store }) => {
  const { t, errorText, fmtScore } = useLang();
  const dialog = useRef();
  const own = useRef();
  const titleId = useId();
  const apps = useAppsStore((state) => state.apps);
  const readChart = useAppsStore((state) => state.readChart);
  const [chart, setChart] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const name = store.free === false ? t.keywords.paidChart(store.category) : t.keywords.freeChart(store.category);
  const trackedAs = (id) => {
    const app = apps.find((a) => a.stores[store.key]?.link.id === id);
    return app && (app.competitor ? t.chart.rival : t.competitors.yours);
  };

  useEffect(() => {
    // in braces: newer browsers return a promise here, which React would take for a clean-up
    own.current?.scrollIntoView({ block: "center" });
  }, [chart]);

  const open = async () => {
    dialog.current.showModal();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      setChart(await readChart(appId, store.key));
    } catch (err) {
      setError(err.message || "unknown");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className={Styles.open} onClick={open}>
        <Rank points={store.chart} days={7} depth={CHART_DEPTH} />
        <span>
          {name}
          <small>{t.chart.open}</small>
        </span>
        <ChevronRight size={18} aria-hidden="true" />
      </button>

      <dialog ref={dialog} className={Dialog.dialog} aria-labelledby={titleId} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <div className={Dialog.sheet}>
          <header>
            <h2 id={titleId}>{t.chart.title(store.category)}</h2>
            <button type="button" className={Dialog.close} onClick={() => dialog.current.close()} aria-label={t.close}>
              <X size={20} aria-hidden="true" />
            </button>
          </header>
          <p className={Styles.about}>
            <StoreIcon store={store.key} size={16} /> {name}, {store.link.country.toUpperCase()}
          </p>
          {error && (
            <p className={Dialog.error} role="alert">
              {errorText(error)}
            </p>
          )}
          {busy && !chart.length && <p role="status">{t.chart.busy}</p>}
          {!!chart.length && !chart.some((a) => a.id === store.link.id) && <p className={Dialog.hint}>{t.keywords.beyond(CHART_DEPTH)}</p>}
          {!!chart.length && (
            <ol className={Styles.list}>
              {chart.map((a) => (
                <li key={a.id} ref={a.id === store.link.id ? own : undefined} data-own={a.id === store.link.id || undefined}>
                  <a href={a.url} target="_blank" rel="noreferrer">
                    <b>{a.rank}</b>
                    <img src={a.icon} alt="" width={40} height={40} loading="lazy" />
                    <span>
                      {a.name}
                      <small>{[trackedAs(a.id), a.developer].filter(Boolean).join(", ")}</small>
                    </span>
                    <span className={Styles.score}>
                      {fmtScore(a.score)} <i aria-hidden="true">★</i>
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          )}
        </div>
      </dialog>
    </>
  );
};

export default Chart;
