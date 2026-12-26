import { useEffect, useRef } from 'react';

// Styles
import Styles from './styles.module.scss';

// One choice out of a row of them. options: [{ value, label, Icon?, count? }];
// isWrapped: more rows on wide screens instead of scrolling
const Tabs = ({ label, value, options, onChange, isWrapped }) => {
    const listRef = useRef(null);

    // the chosen one may be out of sight; scrollIntoView would move the page as well
    useEffect(() => {
        const { offsetLeft, offsetWidth } = listRef.current.querySelector(
            "[aria-pressed='true']"
        );

        listRef.current.scrollLeft =
            offsetLeft - (listRef.current.clientWidth - offsetWidth) / 2;
    }, [value]);

    return (
        <div
            ref={listRef}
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
    );
};

export default Tabs;
