import { useEffect, useRef } from 'react';

// Components
import Scroll from '@/components/Scroll';

// Styles
import Styles from './styles.module.scss';

// One choice out of a row of them. options: [{ value, label, Icon?, count? }];
// isWrapped: more rows on wide screens instead of scrolling
const Tabs = ({ label, value, options, onChange, isWrapped }) => {
    const scrollRef = useRef(null);

    // the chosen one may be out of sight; scrollIntoView would move the page as well
    useEffect(() => {
        const { viewport } = scrollRef.current.osInstance().elements();
        const { offsetLeft, offsetWidth } = viewport.querySelector(
            "[aria-pressed='true']"
        );

        viewport.scrollLeft =
            offsetLeft - (viewport.clientWidth - offsetWidth) / 2;
    }, [value]);

    return (
        <Scroll className={Styles.scroll} ref={scrollRef}>
            <div
                className={Styles.tabs}
                data-wrap={isWrapped || undefined}
                role="group"
                aria-label={label}
            >
                {options.map(({ value: key, label: text, Icon, count }) => (
                    <button
                        key={key}
                        type="button"
                        aria-pressed={value === key}
                        onClick={() => onChange(key)}
                    >
                        {Icon && <Icon size={15} aria-hidden="true" />}
                        {text} {Number.isInteger(count) && <span>{count}</span>}
                    </button>
                ))}
            </div>
        </Scroll>
    );
};

export default Tabs;
