// Components
import StoreIcon from '@/components/StoreIcon';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { calculateFiveStars, STORE_NAMES } from '@/utils/shortcuts';

// Styles
import Styles from './styles.module.scss';

// How far each store is from the wanted rating. name: the app's, for pages that
// show several; settings: { target }
const Goal = ({ stores, name, settings: { target } }) => {
    const { t, formatNumber, formatScore } = useLang();
    const rated = stores.filter((store) => store.ratings && store.histogram);

    return (
        <section className="card">
            <h2>
                {t.goal.title}
                {name && `, ${name}`}
            </h2>
            <p className={Styles.hint}>
                {t.goal.hint(formatScore(Number(target)))}
            </p>
            {!rated.length && <p>{t.goal.empty}</p>}
            <ul className={Styles.list}>
                {rated.map((store) => {
                    const count = calculateFiveStars(target, store.histogram);

                    return (
                        <li key={store.key}>
                            <div>
                                <StoreIcon store={store.key} size={16} />{' '}
                                {STORE_NAMES[store.key]}
                                {store.key === 'android' && !!count && (
                                    <span className={Styles.tag}>
                                        {t.goal.estimate}
                                    </span>
                                )}
                                <small>
                                    {t.goal.now(formatScore(store.score, 2))}
                                </small>
                            </div>
                            <b>
                                {count
                                    ? t.goal.needed(count, formatNumber(count))
                                    : t.goal.reached}
                            </b>
                            {store.key === 'android' && !!count && (
                                <p>{t.goal.estimateHint}</p>
                            )}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
};

export default Goal;
