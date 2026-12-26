import { ArrowDown, ArrowUp } from 'lucide-react';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { compareReviews } from '@/utils/shortcuts';

// Styles
import Styles from '../styles.module.scss';

// How many reviews came in, how good they were and whether that is better than before
const Written = ({ reviews, days }) => {
    const { t, formatScore } = useLang();
    const { count, average, stars, before } = compareReviews(reviews, days);
    // compared as shown, so no arrow between two equal numbers
    const moved =
        count && before
            ? Math.round(average * 10) - Math.round(before.average * 10)
            : 0;

    return (
        <>
            <p className={Styles.written}>
                {[
                    t.changes.newReviews(count),
                    !!count && t.changes.average(formatScore(average)),
                ]
                    .filter(Boolean)
                    .join(', ')}
                {moved > 0 && <ArrowUp size={15} data-up aria-hidden="true" />}
                {moved < 0 && <ArrowDown size={15} aria-hidden="true" />}
            </p>
            {before && (
                <small>
                    {t.changes.before(
                        Number(days),
                        before.count,
                        formatScore(before.average)
                    )}
                </small>
            )}
            {!!count && (
                <ul className={Styles.stars}>
                    {stars.map((star) => (
                        <li
                            key={star.score}
                            style={{
                                '--c': `var(--score-${star.score})`,
                                flexGrow: star.count,
                            }}
                        >
                            {star.score} ★ <b>{star.count}</b>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
};

export default Written;
