import { ExternalLink } from 'lucide-react';

// Components
import Chart from '@/components/Chart';
import Stars from '@/components/Stars';
import StoreIcon from '@/components/StoreIcon';

// Partials
import Fact from './partials/Fact';
import Histogram from './partials/Histogram';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { STORE_NAMES } from '@/utils/shortcuts';

// Styles
import Styles from './styles.module.scss';

// One store's side of an app. isFull: adds the breakdown, release notes and the
// rest of the facts.
const StorePanel = ({ appId, store, isFull }) => {
    const {
        t,
        errorText,
        formatDate,
        formatMB,
        formatNumber,
        formatScore,
        timeAgo,
    } = useLang();

    // lib/stores.js saves this text when Google Play gives no single value
    const varies = (value) =>
        value === 'Varies by device' ? t.panel.varies : value;

    return (
        <section className={Styles.panel} aria-label={STORE_NAMES[store.key]}>
            <header className={Styles.head}>
                <StoreIcon store={store.key} size={18} />
                <h3>{STORE_NAMES[store.key]}</h3>
                <span className={Styles.country} title={t.panel.country}>
                    {store.link.country.toUpperCase()}
                </span>
                {isFull && (
                    <a
                        href={store.url}
                        target="_blank"
                        rel="noreferrer"
                        className={Styles.open}
                    >
                        {t.panel.open}{' '}
                        <ExternalLink size={14} aria-hidden="true" />
                    </a>
                )}
            </header>

            <div className={Styles.score}>
                <b>{formatScore(store.score)}</b>
                <div>
                    <Stars score={store.score} />
                    <span>
                        {t.panel.ratings(
                            store.ratings,
                            formatNumber(store.ratings)
                        )}
                    </span>
                </div>
            </div>

            <Chart appId={appId} store={store} />

            {isFull && store.histogram && (
                <Histogram histogram={store.histogram} />
            )}

            <dl className={Styles.facts}>
                <Fact label={t.panel.version}>{varies(store.version)}</Fact>
                <Fact label={t.panel.updated}>
                    <span title={timeAgo(store.updatedAt)}>
                        {formatDate(store.updatedAt)}
                    </span>
                </Fact>
                <Fact label={t.panel.released}>
                    {formatDate(store.released)}
                </Fact>
                {store.key === 'android' ? (
                    <Fact label={t.panel.installs}>
                        {formatNumber(store.installs)}
                    </Fact>
                ) : (
                    <Fact label={t.panel.size}>{formatMB(store.size)}</Fact>
                )}
                {isFull && (
                    <>
                        <Fact label={t.panel.requires}>
                            {varies(store.minOs)}
                        </Fact>
                        <Fact label={t.panel.age}>{store.age}</Fact>
                        <Fact label={t.panel.category}>{store.category}</Fact>
                    </>
                )}
            </dl>

            {isFull && (
                <div className={Styles.notes}>
                    <h4>{t.panel.notes(varies(store.version))}</h4>
                    <p>{store.notes || t.panel.noNotes}</p>
                </div>
            )}

            {store.error && (
                <p className={Styles.error}>
                    {t.panel.failed(
                        errorText(store.error),
                        timeAgo(store.checkedAt)
                    )}
                </p>
            )}
        </section>
    );
};

export default StorePanel;
