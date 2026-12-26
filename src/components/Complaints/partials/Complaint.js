import { useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';

// Components
import ReviewCard from '@/components/ReviewCard';

// Hooks
import useLang from '@/hooks/useLang';

// Styles
import Styles from '@/styles/bars.module.scss';

const PAGE = 5;

// One category; a click lists its reviews
const Complaint = ({
    complaint: { category, reviews, before },
    total,
    group,
    showApp,
}) => {
    const { t } = useLang();
    const [limit, setLimit] = useState(PAGE);
    // before is null when there is nothing to compare with
    const moved = Number.isInteger(before) ? reviews.length - before : 0;
    const change =
        moved > 0
            ? t.complaints.more(moved, before)
            : t.complaints.fewer(-moved, before);

    return (
        <li>
            <details name={group}>
                <summary>
                    <b>{category ? t.categories[category] : t.reviews.none}</b>
                    <span className={Styles.track}>
                        <i
                            style={{
                                width: `${(reviews.length / total) * 100}%`,
                            }}
                        />
                    </span>
                    <small>
                        {t.reviewCount(reviews.length, reviews.length)}
                    </small>
                    {!!moved && (
                        <span
                            className={Styles.moved}
                            data-up={moved > 0 || undefined}
                            role="img"
                            aria-label={change}
                            title={change}
                        >
                            {moved > 0 ? (
                                <ArrowUp size={13} aria-hidden="true" />
                            ) : (
                                <ArrowDown size={13} aria-hidden="true" />
                            )}
                            {Math.abs(moved)}
                        </span>
                    )}
                </summary>
                <ul className={Styles.cards}>
                    {reviews.slice(0, limit).map((review) => (
                        <ReviewCard
                            key={review.store + review.id}
                            review={review}
                            showApp={showApp}
                            lines={4}
                        />
                    ))}
                </ul>
                {reviews.length > limit && (
                    <button
                        type="button"
                        className="btn"
                        onClick={() => setLimit(limit + PAGE)}
                    >
                        {t.reviews.more}
                    </button>
                )}
            </details>
        </li>
    );
};

export default Complaint;
