import { useEffect, useRef, useState } from 'react';

// Hooks
import useLang from '@/hooks/useLang';

// Styles
import Styles from './styles.module.scss';

// The first lines of a text; when there is more, a click on it or on the button
// shows the rest
const LongText = ({ children, lines }) => {
    const { t } = useLang();
    const textRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);
    const [isCut, setIsCut] = useState(false);

    // measured, because how much fits depends on the width of the box
    useEffect(() => {
        if (isOpen) return;

        const observer = new ResizeObserver(([{ target }]) =>
            setIsCut(target.scrollHeight > target.clientHeight)
        );

        observer.observe(textRef.current);

        return () => observer.disconnect();
    }, [children, isOpen]);

    return (
        <div className={Styles.box}>
            <p
                ref={textRef}
                data-closed={!isOpen || undefined}
                data-cut={(isCut && !isOpen) || undefined}
                style={{ '--lines': lines }}
                onClick={isCut && !isOpen ? () => setIsOpen(true) : undefined}
            >
                {children}
            </p>
            {isCut && (
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-expanded={isOpen}
                >
                    {isOpen ? t.reviews.less : t.reviews.all}
                </button>
            )}
        </div>
    );
};

export default LongText;
