"use client";

import { useId, useRef, useState } from "react";
import { Plus, X } from "lucide-react";

// Hooks
import useLang from "@/hooks/useLang";

// Store
import useAppsStore from "@/store/useAppsStore";

// Styles
import Styles from "@/styles/dialog.module.scss";

const EMPTY = { ios: "", android: "", competitor: false };

const AddAppDialog = ({ label }) => {
  const { t, errorText } = useLang();
  const dialog = useRef();
  const titleId = useId();
  const add = useAppsStore((state) => state.add);
  const [links, setLinks] = useState(EMPTY);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const open = () => {
    setLinks(EMPTY);
    setError("");
    dialog.current.showModal();
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await add(links);
      // gone already when this was the empty page's button
      dialog.current?.close();
    } catch (err) {
      setError(err.message || "unknown");
    } finally {
      setBusy(false);
    }
  };

  const field = (store, name, placeholder) => (
    <label className={Styles.field}>
      <span>{name}</span>
      <input type="url" placeholder={placeholder} value={links[store]} onChange={(e) => setLinks({ ...links, [store]: e.target.value })} />
    </label>
  );

  return (
    <>
      <button type="button" className="btnPrimary" onClick={open}>
        <Plus size={16} aria-hidden="true" /> {label ?? t.add.button}
      </button>

      <dialog ref={dialog} className={Styles.dialog} aria-labelledby={titleId} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <form className={Styles.sheet} onSubmit={submit}>
          <header>
            <h2 id={titleId}>{t.add.title}</h2>
            <button type="button" className={Styles.close} onClick={() => dialog.current.close()} aria-label={t.close}>
              <X size={20} aria-hidden="true" />
            </button>
          </header>
          {field("ios", t.add.ios, "https://apps.apple.com/tr/app/…/id123456789")}
          {field("android", t.add.android, "https://play.google.com/store/apps/details?id=…")}
          <label className={Styles.check}>
            <input type="checkbox" checked={links.competitor} onChange={(e) => setLinks({ ...links, competitor: e.target.checked })} />
            <span>
              {t.add.competitor}
              <small>{t.add.competitorHint}</small>
            </span>
          </label>
          <p className={error ? Styles.error : Styles.hint} role={error ? "alert" : undefined}>
            {error ? errorText(error) : t.add.hint}
          </p>
          <button className="btnPrimary" disabled={busy || !(links.ios || links.android)}>
            {busy ? t.add.busy : t.add.button}
          </button>
        </form>
      </dialog>
    </>
  );
};

export default AddAppDialog;
