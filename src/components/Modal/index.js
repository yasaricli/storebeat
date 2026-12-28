import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

// Components
import Scroll from '@/components/Scroll';

// Hooks
import useLang from '@/hooks/useLang';

// Styles
import Styles from '@/styles/dialog.module.scss';

// A dialog with a title and a close button, open for as long as it is rendered
const Modal = ({ title, onClose, children }) => {
    const { t } = useLang();
    const dialogRef = useRef(null);
    const titleId = useId();

    useEffect(() => {
        dialogRef.current.showModal();
    }, []);

    // React passes close on to the dialog this one may be in
    const handleClose = (e) => {
        e.stopPropagation();
        onClose();
    };

    const handleBackdropClick = (e) => {
        if (e.target === dialogRef.current) dialogRef.current.close();
    };

    return (
        <dialog
            ref={dialogRef}
            className={Styles.dialog}
            aria-labelledby={titleId}
            onClose={handleClose}
            onClick={handleBackdropClick}
        >
            <Scroll className={Styles.scroll}>
                <div className={Styles.sheet}>
                    <header>
                        <h2 id={titleId}>{title}</h2>
                        <button
                            type="button"
                            className={Styles.close}
                            onClick={() => dialogRef.current.close()}
                            aria-label={t.close}
                        >
                            <X size={20} aria-hidden="true" />
                        </button>
                    </header>
                    {children}
                </div>
            </Scroll>
        </dialog>
    );
};

export default Modal;
