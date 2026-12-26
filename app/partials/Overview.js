// Components
import Pulse from '@/components/Pulse';

// Partials
import Stat from './Stat';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { DAY, getAverage } from '@/utils/shortcuts';

// Styles
import Styles from '../styles.module.scss';

// All apps together. tabs: picks the version; settings: the ones of Pulse
const Overview = ({ stores, reviews, tabs, settings }) => {
    const { t, formatNumber, formatScore } = useLang();

    return (
        <section className={`card ${Styles.overview}`}>
            <dl className={Styles.stats}>
                <Stat
                    label={t.home.average}
                    value={formatScore(getAverage(stores))}
                />
                <Stat
                    label={t.home.ratings}
                    value={formatNumber(
                        stores.reduce((sum, store) => sum + store.ratings, 0)
                    )}
                />
                <Stat
                    label={t.home.installs}
                    value={formatNumber(
                        stores.reduce(
                            (sum, store) => sum + (store.installs ?? 0),
                            0
                        )
                    )}
                />
                <Stat
                    label={t.home.recent}
                    value={formatNumber(
                        reviews.filter(
                            (review) =>
                                Date.now() - new Date(review.date) < 30 * DAY
                        ).length
                    )}
                />
            </dl>
            <div className={Styles.pulse}>
                <h2>{t.pulse.title}</h2>
                {tabs}
                <Pulse reviews={reviews} settings={settings} />
            </div>
        </section>
    );
};

export default Overview;
