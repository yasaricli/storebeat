import { useId } from 'react';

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
import { getTopics } from '@/utils/topics';

// Styles
import Styles from '@/styles/bars.module.scss';

// enough to see what the word is about, the rest is in Reviews
const SHOWN = 5;

// What 1 and 2 star reviews talk about. names: of the apps, not a topic; tabs:
// picks the version; settings: { days, limit, version }
const Topics = ({
    reviews,
    names,
    tabs,
    settings: { days, limit, version },
}) => {
    const { t, formatDate } = useLang();
    // one open at a time
    const group = useId();
    const bad = reviews.filter(
        (review) =>
            review.score < 3 &&
            (version === 'all' || review.version === version) &&
            Date.now() - new Date(review.date) < days * DAY
    );
    const topics = getTopics(bad, names).slice(0, limit);

    return (
        <section className="card">
            <h2>{t.topics.title}</h2>
            <p className={Styles.hint}>{t.topics.hint(days, bad.length)}</p>
            {tabs}
            {!topics.length && <p>{t.topics.empty}</p>}
            <Scroll className="cardList">
                <ul className={Styles.list}>
                    {topics.map((topic) => (
                        <li key={topic.word}>
                            <details name={group}>
                                <summary>
                                    <b>{topic.word}</b>
                                    <span className={Styles.track}>
                                        <i
                                            style={{
                                                width: `${(topic.reviews.length / bad.length) * 100}%`,
                                            }}
                                        />
                                    </span>
                                    <small>
                                        {t.reviewCount(
                                            topic.reviews.length,
                                            topic.reviews.length
                                        )}
                                    </small>
                                </summary>
                                {topic.reviews.slice(0, SHOWN).map((review) => (
                                    <blockquote key={review.store + review.id}>
                                        <span>
                                            <StoreIcon
                                                store={review.store}
                                                size={13}
                                            />{' '}
                                            <Stars
                                                score={review.score}
                                                size={12}
                                            />{' '}
                                            {formatDate(review.date)}{' '}
                                            <ShareReview review={review} />
                                        </span>
                                        <LongText lines={4}>
                                            {[review.title, review.text]
                                                .filter(Boolean)
                                                .join('. ')}
                                        </LongText>
                                    </blockquote>
                                ))}
                            </details>
                        </li>
                    ))}
                </ul>
            </Scroll>
        </section>
    );
};

export default Topics;
