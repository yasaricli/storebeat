import { useState } from 'react';

// Components
import Stars from '@/components/Stars';
import StoreIcon from '@/components/StoreIcon';

// Partials
import ReviewDialog from './ReviewDialog';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { BEAT, getBeatAt } from '@/utils/shortcuts';

// Styles
import Styles from '../styles.module.scss';

// Every review as a beat: up for 4-5 stars, down for 1-2, on the line for 3. A
// click opens it
const Beats = ({ reviews, start, now }) => {
    const { t, formatDate } = useLang();
    const [activeBeat, setActiveBeat] = useState(null);
    // which one is open: marking it replaces the review itself
    const [openKey, setOpenKey] = useState(null);
    const getKey = (review) => review.store + review.id;
    const openedReview = reviews.find((review) => getKey(review) === openKey);
    const beats = reviews.map((review) => ({
        ...review,
        x: ((new Date(review.date) - start) / (now - start)) * 100,
    }));

    const getBeatUnder = (e) => {
        const box = e.currentTarget.getBoundingClientRect();

        return getBeatAt(beats, e.clientX - box.left, e.clientY - box.top, box);
    };

    const handleMove = (e) => setActiveBeat(getBeatUnder(e));

    const handleOpen = (e) => {
        setOpenKey(getKey(getBeatUnder(e)));
        setActiveBeat(null);
    };

    return (
        <div className={Styles.chart}>
            <div className={Styles.scale} aria-hidden="true">
                <span>5 ★</span>
                <span>3 ★</span>
                <span>1 ★</span>
            </div>
            <div
                className={Styles.plot}
                role="img"
                aria-label={t.pulse.label(beats.length, formatDate(start))}
                onPointerMove={handleMove}
                onPointerDown={handleMove}
                onPointerLeave={() => setActiveBeat(null)}
                onClick={handleOpen}
            >
                {beats.map((beat) => (
                    <i
                        key={getKey(beat)}
                        data-score={beat.score}
                        data-down={beat.score < 3 || undefined}
                        data-active={
                            (activeBeat &&
                                getKey(activeBeat) === getKey(beat)) ||
                            undefined
                        }
                        style={{
                            left: `${beat.x}%`,
                            height: `${Math.abs(beat.score - 3) * BEAT}%`,
                        }}
                    />
                ))}
                {activeBeat && (
                    <div
                        className={Styles.tip}
                        style={{
                            left: `clamp(120px, ${activeBeat.x}%, calc(100% - 120px))`,
                        }}
                    >
                        <span>
                            <StoreIcon store={activeBeat.store} size={14} />{' '}
                            <Stars score={activeBeat.score} size={14} />
                        </span>
                        <b>{activeBeat.app}</b>
                        <p>{activeBeat.title || activeBeat.text}</p>
                        <small>
                            {activeBeat.author}, {formatDate(activeBeat.date)}
                        </small>
                    </div>
                )}
            </div>
            {openedReview && (
                <ReviewDialog
                    review={openedReview}
                    reviews={reviews}
                    onChange={(review) => setOpenKey(getKey(review))}
                    onClose={() => setOpenKey(null)}
                />
            )}
        </div>
    );
};

export default Beats;
