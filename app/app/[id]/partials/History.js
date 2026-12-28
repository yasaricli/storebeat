// Components
import Scroll from '@/components/Scroll';
import StoreIcon from '@/components/StoreIcon';

// Partials
import Listing from './Listing';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { STORE_NAMES } from '@/utils/shortcuts';

// Styles
import Styles from '../styles.module.scss';

// What changed between two checks; the first check has nothing to compare with
const getChanges = (entry, prev, { t, formatScore, formatSigned }) => {
    if (!prev) return [t.history.started];

    return [
        entry.version !== prev.version && t.history.newVersion(prev.version),
        entry.score !== prev.score &&
            t.history.scoreWas(formatScore(prev.score, 2)),
        entry.ratings !== prev.ratings &&
            t.history.ratingsMoved(formatSigned(entry.ratings - prev.ratings)),
    ].filter(Boolean);
};

// settings: { store }
const History = ({ stores, settings: { store } }) => {
    const lang = useLang();
    const { t, formatDate, formatNumber, formatScore } = lang;
    const entries = stores
        .filter((item) => store === 'all' || item.key === store)
        .flatMap((item) => [
            ...item.history.map((entry, index) => ({
                ...entry,
                store: item.key,
                changes: getChanges(entry, item.history[index - 1], lang),
            })),
            ...(item.changes ?? []).map((listing) => ({
                date: listing.date,
                store: item.key,
                listing,
            })),
        ])
        .sort((a, b) => b.date.localeCompare(a.date));

    return (
        <section className="card">
            <h2>{t.history.title}</h2>
            <p className={Styles.hint}>{t.history.hint}</p>
            <Scroll className={Styles.scroll}>
                <table>
                    <thead>
                        <tr>
                            <th>{t.history.date}</th>
                            <th>{t.store}</th>
                            <th>{t.history.version}</th>
                            <th>{t.history.rating}</th>
                            <th>{t.history.ratings}</th>
                            <th>{t.history.change}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {entries.map((entry) => (
                            <tr
                                key={
                                    entry.store +
                                    entry.date +
                                    (entry.listing?.field ?? '')
                                }
                            >
                                <td>{formatDate(entry.date)}</td>
                                <td>
                                    <span>
                                        <StoreIcon store={entry.store} />{' '}
                                        {STORE_NAMES[entry.store]}
                                    </span>
                                </td>
                                {entry.listing ? (
                                    <td colSpan={4}>
                                        <Listing change={entry.listing} />
                                    </td>
                                ) : (
                                    <>
                                        <td>{entry.version}</td>
                                        <td>{formatScore(entry.score, 2)}</td>
                                        <td>{formatNumber(entry.ratings)}</td>
                                        <td>{entry.changes.join(', ')}</td>
                                    </>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Scroll>
        </section>
    );
};

export default History;
