// Components
import LongText from '@/components/LongText';
import Scroll from '@/components/Scroll';
import ShareReview from '@/components/ShareReview';
import Stars from '@/components/Stars';
import StoreIcon from '@/components/StoreIcon';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { DAY } from '@/utils/shortcuts';

// Styles
import Styles from '../styles.module.scss';

const WANTED = {
    bad: (review) => review.score <= 2 && !review.reply,
    critical: (review) => review.score <= 3 && !review.reply,
    good: (review) => review.score >= 4,
};

// Recent low reviews nobody answered, or the best ones. tabs: picks the
// version; settings: { show, days, limit, version }. Apple doesn't publish
// replies, so only Google Play ones can drop off early.
const Attention = ({
    reviews,
    showApp,
    tabs,
    settings: { show, days, limit, version },
}) => {
    const { t, formatDate } = useLang();
    const found = reviews.filter(
        (review) =>
            WANTED[show](review) &&
            (version === 'all' || review.version === version) &&
            Date.now() - new Date(review.date) < days * DAY
    );
    const good = show === 'good';

    return (
        <section className="card">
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
            {!found.length && (
                <p>{good ? t.reviews.noMatch : t.attention.none}</p>
            )}
            <Scroll className="cardList">
                <ul className={Styles.rows}>
                    {found.slice(0, limit).map((review) => (
                        <li key={review.store + review.id}>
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
                        </li>
                    ))}
                </ul>
            </Scroll>
            {found.length > limit && (
                <p className={Styles.hint}>
                    {t.attention.more(found.length - limit)}
                </p>
            )}
        </section>
    );
};

export default Attention;
