'use client';

// Partials
import Beats from './partials/Beats';
import Columns from './partials/Columns';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { DAY } from '@/utils/shortcuts';

// Styles
import Styles from './styles.module.scss';

// Written reviews over time, colored by stars. settings: { chart, period,
// store, version }
const Pulse = ({ reviews, settings: { chart, period, store, version } }) => {
    const { t, formatDate } = useLang();
    const now = Date.now();
    const since = period === 'all' ? 0 : now - period * DAY;
    const shown = reviews.filter(
        (review) =>
            (store === 'all' || review.store === store) &&
            (version === 'all' || review.version === version) &&
            new Date(review.date) >= since
    );

    if (!shown.length) {
        return (
            <p className={Styles.empty}>
                {reviews.length ? t.reviews.noMatch : t.pulse.empty}
            </p>
        );
    }

    // the chosen period, or from the oldest review to today, but at least a week
    const start =
        since ||
        Math.min(
            ...shown.map((review) => new Date(review.date).getTime()),
            now - 7 * DAY
        );
    const Chart = chart === 'columns' ? Columns : Beats;

    return (
        <figure className={Styles.pulse}>
            <ul className={Styles.legend}>
                {[5, 4, 3, 2, 1].map((score) => (
                    <li key={score} data-score={score}>
                        {score} ★{' '}
                        <b>
                            {
                                shown.filter((review) => review.score === score)
                                    .length
                            }
                        </b>
                    </li>
                ))}
            </ul>

            <Chart reviews={shown} start={start} now={now} />

            <div className={Styles.dates} aria-hidden="true">
                <span>{formatDate(start)}</span>
                <span>{formatDate((start + now) / 2)}</span>
                <span>{t.pulse.today}</span>
            </div>
        </figure>
    );
};

export default Pulse;
