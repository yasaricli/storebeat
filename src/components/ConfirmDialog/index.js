'use client';

import { useId, useRef, useState } from 'react';

// Hooks
import useLang from '@/hooks/useLang';

// Styles
import Styles from '@/styles/dialog.module.scss';

// A trigger button plus the dialog that asks before something that can't be undone.
// children: the trigger's content; action: the confirm button's text, naming what happens
const ConfirmDialog = ({ children, title, text, action, onConfirm }) => {
    const { t } = useLang();
    const dialogRef = useRef(null);
    const id = useId();
    const [isBusy, setIsBusy] = useState(false);

    const handleConfirm = async () => {
        setIsBusy(true);
        await onConfirm();
        setIsBusy(false);
        // gone already when confirming removed the page's content
        dialogRef.current?.close();
    };

    const handleBackdropClick = (e) => {
        if (e.target === dialogRef.current) dialogRef.current.close();
    };

    return (
        <>
            <button
                type="button"
                className="btnQuiet"
                onClick={() => dialogRef.current.showModal()}
            >
                {children}
            </button>

            <dialog
                ref={dialogRef}
                role="alertdialog"
                className={Styles.dialog}
                aria-labelledby={id}
                aria-describedby={`${id}-text`}
                onClick={handleBackdropClick}
            >
                <div className={Styles.sheet}>
                    <h2 id={id}>{title}</h2>
                    <p id={`${id}-text`} className={Styles.text}>
                        {text}
                    </p>
                    <footer className={Styles.foot}>
                        {/* first in the dialog, so it gets the focus and Enter doesn't delete by accident */}
                        <button
                            type="button"
                            className="btn"
                            onClick={() => dialogRef.current.close()}
                        >
                            {t.cancel}
                        </button>
                        <button
                            type="button"
                            className="btnDanger"
                            onClick={handleConfirm}
                            disabled={isBusy}
                        >
                            {action}
                        </button>
                    </footer>
                </div>
            </dialog>
        </>
    );
};

export default ConfirmDialog;
