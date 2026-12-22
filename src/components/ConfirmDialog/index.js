"use client";

import { useId, useRef, useState } from "react";

// Hooks
import useLang from "@/hooks/useLang";

// Styles
import Styles from "@/styles/dialog.module.scss";

// A trigger button plus the dialog that asks before something that can't be undone.
// children: the trigger's content; action: the confirm button's text, naming what happens
const ConfirmDialog = ({ children, title, text, action, onConfirm }) => {
  const { t } = useLang();
  const dialog = useRef();
  const id = useId();
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    await onConfirm();
    setBusy(false);
    // gone already when confirming removed the page's content
    dialog.current?.close();
  };

  return (
    <>
      <button type="button" className="btnQuiet" onClick={() => dialog.current.showModal()}>
        {children}
      </button>

      <dialog ref={dialog} role="alertdialog" className={Styles.dialog} aria-labelledby={id} aria-describedby={`${id}-text`} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <div className={Styles.sheet}>
          <h2 id={id}>{title}</h2>
          <p id={`${id}-text`} className={Styles.text}>
            {text}
          </p>
          <footer className={Styles.foot}>
            {/* first in the dialog, so it gets the focus and Enter doesn't delete by accident */}
            <button type="button" className="btn" onClick={() => dialog.current.close()}>
              {t.cancel}
            </button>
            <button type="button" className="btnDanger" onClick={confirm} disabled={busy}>
              {action}
            </button>
          </footer>
        </div>
      </dialog>
    </>
  );
};

export default ConfirmDialog;
