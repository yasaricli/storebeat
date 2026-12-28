'use client';

import { X } from 'lucide-react';

// Components
import ConfirmDialog from '@/components/ConfirmDialog';
import Rank from '@/components/Rank';
import Scroll from '@/components/Scroll';
import StoreIcon from '@/components/StoreIcon';

// Partials
import AddKeyword from './partials/AddKeyword';
import Trend from './partials/Trend';

// Hooks
import useLang from '@/hooks/useLang';

// Store
import useAppsStore from '@/store/useAppsStore';

// Utils
import { CHART_DEPTH, SEARCH_DEPTH } from '@/lib/keywords';
import { getIdentity, getStores, STORE_NAMES } from '@/utils/shortcuts';

// Styles
import Styles from './styles.module.scss';

// Where the app is in the stores' search and category charts. name: the app's,
// for pages that show several; settings: { days }
const Keywords = ({ app, name, settings }) => {
    const { t } = useLang();
    const apps = useAppsStore((state) => state.apps);
    const removeKeyword = useAppsStore((state) => state.removeKeyword);
    const stores = getStores(app);
    const keywords = app.keywords ?? [];
    const days = Number(settings.days);

    const getRivals = (keyword) =>
        apps
            .filter((item) => item.competitor)
            .map((item) => ({
                name: getIdentity(item).name,
                places: stores
                    .filter((store) => keyword.rivals[store.key]?.[item.id])
                    .map((store) => ({
                        store: store.key,
                        rank: keyword.rivals[store.key][item.id],
                    })),
            }))
            .filter((rival) => rival.places.length);

    const hasRivals = keywords.some((keyword) => getRivals(keyword).length);

    return (
        <section className="card">
            <h2>{[t.keywords.title, name].filter(Boolean).join(', ')}</h2>
            <p className={Styles.hint}>{t.keywords.hint}</p>

            <ul className={Styles.charts}>
                {stores
                    .filter((store) => app.charts?.[store.key]?.length)
                    .map((store) => (
                        <li key={store.key}>
                            <StoreIcon store={store.key} />
                            <span>
                                {store.free === false
                                    ? t.keywords.paidChart(store.category)
                                    : t.keywords.freeChart(store.category)}
                            </span>
                            <Rank
                                points={app.charts[store.key]}
                                days={days}
                                depth={CHART_DEPTH}
                            />
                        </li>
                    ))}
            </ul>

            {!!keywords.length && (
                <Scroll className={Styles.scroll}>
                    <table>
                        <thead>
                            <tr>
                                <th>{t.keywords.keyword}</th>
                                {stores.map((store) => (
                                    <th key={store.key}>
                                        {STORE_NAMES[store.key]}
                                    </th>
                                ))}
                                <th>{t.keywords.trend}</th>
                                {hasRivals && <th>{t.keywords.rivals}</th>}
                                <th aria-label={t.app.remove} />
                            </tr>
                        </thead>
                        <tbody>
                            {keywords.map((keyword) => (
                                <tr key={keyword.term}>
                                    <td>{keyword.term}</td>
                                    {stores.map((store) => (
                                        <td key={store.key}>
                                            <Rank
                                                points={
                                                    keyword.ranks[store.key]
                                                }
                                                days={days}
                                                depth={SEARCH_DEPTH[store.key]}
                                            />
                                        </td>
                                    ))}
                                    <td>
                                        <Trend ranks={keyword.ranks} />
                                    </td>
                                    {hasRivals && (
                                        <td>
                                            {getRivals(keyword).map((rival) => (
                                                <span
                                                    key={rival.name}
                                                    className={Styles.rival}
                                                >
                                                    {rival.name}
                                                    {rival.places.map(
                                                        (place) => (
                                                            <span
                                                                key={
                                                                    place.store
                                                                }
                                                            >
                                                                <StoreIcon
                                                                    store={
                                                                        place.store
                                                                    }
                                                                    size={13}
                                                                />{' '}
                                                                {place.rank}
                                                            </span>
                                                        )
                                                    )}
                                                </span>
                                            ))}
                                        </td>
                                    )}
                                    <td>
                                        <ConfirmDialog
                                            title={t.keywords.removeTitle(
                                                keyword.term
                                            )}
                                            text={t.keywords.removeText}
                                            action={t.app.remove}
                                            onConfirm={() =>
                                                removeKeyword(
                                                    app.id,
                                                    keyword.term
                                                )
                                            }
                                        >
                                            <X
                                                size={16}
                                                role="img"
                                                aria-label={t.keywords.removeLabel(
                                                    keyword.term
                                                )}
                                            />
                                        </ConfirmDialog>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Scroll>
            )}

            <AddKeyword appId={app.id} />
        </section>
    );
};

export default Keywords;
