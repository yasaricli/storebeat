import Link from 'next/link';

// Components
import Scroll from '@/components/Scroll';

// Partials
import StoreCell from './StoreCell';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import {
    getAverage,
    getIdentity,
    getStores,
    STORE_NAMES,
} from '@/utils/shortcuts';

// Styles
import Styles from '../styles.module.scss';

// share of 1-2 star ratings over the stores that publish the breakdown; null without one
const calculateUnhappy = (stores) => {
    const all = stores
        .filter((store) => store.histogram)
        .flatMap((store) => Object.entries(store.histogram));
    const total = all.reduce((sum, [, count]) => sum + count, 0);

    return total
        ? all.reduce((sum, [star, count]) => sum + (star <= 2 ? count : 0), 0) /
              total
        : null;
};

const SORTS = {
    average: (a, b) => (b.average ?? 0) - (a.average ?? 0),
    ratings: (a, b) => b.ratings - a.ratings,
    updated: (a, b) => b.updated.localeCompare(a.updated),
};

// Own apps and competitors in one table. settings: { sort }
const Competitors = ({ apps, settings: { sort } }) => {
    const { t, formatDate, formatPercent, formatScore } = useLang();
    const rows = apps
        .map((app) => {
            const stores = getStores(app);

            return {
                app,
                stores: Object.fromEntries(
                    stores.map((store) => [store.key, store])
                ),
                average: getAverage(stores),
                unhappy: calculateUnhappy(stores),
                ratings: stores.reduce((sum, store) => sum + store.ratings, 0),
                updated: stores
                    .map((store) => store.updatedAt)
                    .sort()
                    .at(-1),
            };
        })
        .sort(SORTS[sort]);

    return (
        <section className="card">
            <h2>{t.competitors.title}</h2>
            <p className={Styles.hint}>{t.competitors.hint}</p>
            <Scroll className={Styles.scroll}>
                <table>
                    <thead>
                        <tr>
                            <th>{t.competitors.app}</th>
                            <th>{t.competitors.average}</th>
                            <th>{STORE_NAMES.ios}</th>
                            <th>{STORE_NAMES.android}</th>
                            <th>{t.competitors.unhappy}</th>
                            <th>{t.competitors.updated}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map(
                            ({ app, stores, average, unhappy, updated }) => (
                                <tr
                                    key={app.id}
                                    data-own={!app.competitor || undefined}
                                >
                                    <td>
                                        <Link href={`/app/${app.id}`}>
                                            <img
                                                src={getIdentity(app).icon}
                                                alt=""
                                                width={32}
                                                height={32}
                                            />{' '}
                                            {getIdentity(app).name}
                                            {!app.competitor && (
                                                <span className={Styles.tag}>
                                                    {t.competitors.yours}
                                                </span>
                                            )}
                                        </Link>
                                    </td>
                                    <td>
                                        <b>{formatScore(average)}</b>
                                    </td>
                                    <StoreCell store={stores.ios} />
                                    <StoreCell store={stores.android} />
                                    <td>
                                        {Number.isFinite(unhappy)
                                            ? formatPercent(unhappy)
                                            : '–'}
                                    </td>
                                    <td>{formatDate(updated)}</td>
                                </tr>
                            )
                        )}
                    </tbody>
                </table>
            </Scroll>
        </section>
    );
};

export default Competitors;
