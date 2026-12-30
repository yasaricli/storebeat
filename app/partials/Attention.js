import { useState } from 'react';
import { Maximize2 } from 'lucide-react';

// Components
import LongText from '@/components/LongText';
import ReviewActions from '@/components/ReviewActions';
import ReviewsDialog from '@/components/ReviewsDialog';
import Scroll from '@/components/Scroll';
import ShareReview from '@/components/ShareReview';
import Stars from '@/components/Stars';
import StoreIcon from '@/components/StoreIcon';

// Hooks
import useLang from '@/hooks/useLang';

// Store
import useAppsStore from '@/store/useAppsStore';

// Utils
import { DAY } from '@/utils/shortcuts';

// Styles
import Actions from '@/components/ReviewActions/styles.module.scss';
import Styles from '../styles.module.scss';

const WANTED = {
    bad: (review) => review.score <= 2 && !review.reply && !review.handled,
    critical: (review) => review.score <= 3 && !review.reply && !review.handled,
    good: (review) => review.score >= 4,
};

const getKey = (review) => review.store + review.id;

// Recent low reviews nobody answered or ticked off, or the best ones. tabs: picks the
// version; settings: { show, days, limit, version }. Apple doesn't publish
// replies, so only Google Play ones can drop off by themselves.
const Attention = ({
    reviews,
    showApp,
    tabs,
    settings: { show, days, limit, version },
}) => {
    const { t, formatDate } = useLang();
    const mark = useAppsStore((state) => state.mark);
    // keys of the review in the dialog and of the one ticked off last
    const [openKey, setOpenKey] = useState('');
    const [handledKey, setHandledKey] = useState('');
    const opened = reviews.find((review) => getKey(review) === openKey);
    const handled = reviews.find(
        (review) => getKey(review) === handledKey && review.handled
    );
    const found = reviews.filter(
        (review) =>
            WANTED[show](review) &&
            (version === 'all' || review.version === version) &&
            Date.now() - new Date(review.date) < days * DAY
    );
    const good = show === 'good';

    return (
        <section className={`card ${Styles.attention}`}>
            <h2>
                {good ? t.attention.goodTitle : t.attention.title}{' '}
                {!!found.length && (
                    <span className={good ? Styles.tag : Styles.count}>
                        {found.length}
                    </span>
                )}
            </h2>
            <p className={Styles.hint}>{t.attention.hints[show](days)}</p>
            {tabs}
            {handled && (
                <p className={Styles.undo} role="status">
                    {t.attention.handled(handled.author)}
                    {/* the row that had the focus is gone */}
                    <button
                        key={handledKey}
                        type="button"
                        className="btn"
                        onClick={() => mark(handled, { handled: false })}
                        autoFocus
                    >
                        {t.attention.undo}
                    </button>
                </p>
            )}
            {!found.length && (
                <p>{good ? t.reviews.noMatch : t.attention.none}</p>
            )}
            <Scroll className={`cardList ${Styles.reviews}`}>
                <ul className={Styles.rows}>
                    {found.slice(0, limit).map((review) => (
                        <li key={getKey(review)}>
                            <div className={Styles.meta}>
                                <StoreIcon store={review.store} size={14} />
                                <Stars score={review.score} size={14} />
                                {review.store === 'android' && !good && (
                                    <span className={Styles.tag}>
                                        {t.attention.noReply}
                                    </span>
                                )}
                                <time dateTime={review.date}>
                                    {formatDate(review.date)}
                                </time>
                                <ShareReview review={review} />
                            </div>
                            <LongText lines={3}>
                                {[review.title, review.text]
                                    .filter(Boolean)
                                    .join('. ')}
                            </LongText>
                            <small>
                                {[
                                    review.author,
                                    showApp && review.app,
                                    review.version && `v${review.version}`,
                                ]
                                    .filter(Boolean)
                                    .join(', ')}
                            </small>
                            <div className={Styles.actions}>
                                {!good && (
                                    <ReviewActions
                                        review={review}
                                        onHandled={() =>
                                            setHandledKey(getKey(review))
                                        }
                                    />
                                )}
                                <button
                                    type="button"
                                    className={Actions.action}
                                    onClick={() => setOpenKey(getKey(review))}
                                >
                                    <Maximize2 size={14} aria-hidden="true" />{' '}
                                    {t.attention.open}
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </Scroll>
            {found.length > limit && (
                <p className={Styles.hint}>
                    {t.attention.more(found.length - limit)}
                </p>
            )}
            {opened && (
                <ReviewsDialog
                    title={opened.app}
                    reviews={[opened]}
                    onClose={() => setOpenKey('')}
                />
            )}
        </section>
    );
};

export default Attention;
