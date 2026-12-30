// Components
import Scroll from '@/components/Scroll';
import StoreIcon from '@/components/StoreIcon';

// Partials
import Written from './Written';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { DAY, getChanges, getIdentity, getStores } from '@/utils/shortcuts';

// Styles
import Styles from '../styles.module.scss';

// What moved on each store in the last days. settings: { days }
const Changes = ({ apps, settings: { days } }) => {
    const { t, formatDate, formatScore, formatSigned } = useLang();
    const rows = apps.flatMap((app) =>
        getStores(app).map((store) => ({
            ...store,
            app: getIdentity(app).name,
            ...getChanges(store, days),
        }))
    );

    return (
        <section className={`card ${Styles.changes}`}>
            <h2>{t.changes.title(Number(days))}</h2>
            <p className={Styles.hint}>{t.changes.hint}</p>
            <Scroll className={`cardList ${Styles.fill}`}>
                <ul className={Styles.rows}>
                    {rows.map((row) => (
                        <li key={row.link.id} className={Styles.change}>
                            <StoreIcon store={row.key} />
                            <div>
                                {apps.length > 1 && <b>{row.app}</b>}
                                {row.released && (
                                    <p>
                                        {t.changes.released(
                                            row.version,
                                            formatDate(row.updatedAt)
                                        )}
                                    </p>
                                )}
                                <Written reviews={row.reviews} days={days} />
                                {row.listing.map((field, index) => (
                                    <p key={index}>
                                        {t.history.listing[field]}
                                    </p>
                                ))}
                                {/* nothing to say: an empty paragraph takes no room */}
                                <p>
                                    {[
                                        !!row.ratingsAdded &&
                                            t.changes.ratings(
                                                formatSigned(row.ratingsAdded)
                                            ),
                                        row.scoreFrom !== row.scoreTo &&
                                            t.changes.score(
                                                formatScore(row.scoreFrom, 2),
                                                formatScore(row.scoreTo, 2)
                                            ),
                                    ]
                                        .filter(Boolean)
                                        .join('. ')}
                                </p>
                                {/* until that many days have passed, ratings are compared with the day tracking started */}
                                {Date.now() - new Date(row.history[0].date) <
                                    days * DAY && (
                                    <small>
                                        {t.changes.since(
                                            formatDate(row.history[0].date)
                                        )}
                                    </small>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            </Scroll>
        </section>
    );
};

export default Changes;
