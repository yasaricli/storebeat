import { useState } from 'react';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { buildColumns } from '@/utils/shortcuts';

// Styles
import Styles from '../styles.module.scss';

const COUNT = 24;

// How many reviews came in over time, stacked by stars
const Columns = ({ reviews, start, now }) => {
    const { t, formatDate } = useLang();
    const [activeIndex, setActiveIndex] = useState(null);
    const columns = buildColumns(reviews, start, now, COUNT);
    const activeColumn = columns[activeIndex];
    const max = Math.max(...columns.map((column) => column.total));

    const handleMove = (e) => {
        const box = e.currentTarget.getBoundingClientRect();

        setActiveIndex(
            Math.min(
                COUNT - 1,
                Math.max(
                    0,
                    Math.floor(((e.clientX - box.left) / box.width) * COUNT)
                )
            )
        );
    };

    return (
        <div className={Styles.chart}>
            <div className={Styles.scale} aria-hidden="true">
                <span>{max}</span>
                <span>0</span>
            </div>
            <div
                className={Styles.columns}
                role="img"
                aria-label={t.pulse.label(reviews.length, formatDate(start))}
                onPointerMove={handleMove}
                onPointerDown={handleMove}
                onPointerLeave={() => setActiveIndex(null)}
            >
                {columns.map((column, index) => (
                    <div
                        key={column.from}
                        data-active={activeIndex === index || undefined}
                    >
                        {[5, 4, 3, 2, 1].map(
                            (score) =>
                                !!column.counts[score] && (
                                    <i
                                        key={score}
                                        data-score={score}
                                        style={{
                                            height: `${(column.counts[score] / max) * 100}%`,
                                        }}
                                    />
                                )
                        )}
                    </div>
                ))}
                {activeColumn && (
                    <div
                        className={Styles.tip}
                        style={{
                            left: `clamp(120px, ${((activeIndex + 0.5) / COUNT) * 100}%, calc(100% - 120px))`,
                        }}
                    >
                        <small>
                            {formatDate(activeColumn.from)} –{' '}
                            {formatDate(activeColumn.to)}
                        </small>
                        <b>
                            {t.reviewCount(
                                activeColumn.total,
                                activeColumn.total
                            )}
                        </b>
                        <ul className={Styles.legend}>
                            {[5, 4, 3, 2, 1].map(
                                (score) =>
                                    !!activeColumn.counts[score] && (
                                        <li key={score} data-score={score}>
                                            {score} ★{' '}
                                            <b>{activeColumn.counts[score]}</b>
                                        </li>
                                    )
                            )}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Columns;
