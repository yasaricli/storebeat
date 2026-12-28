'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';

// Components
import Modal from '@/components/Modal';
import Rank from '@/components/Rank';
import Scroll from '@/components/Scroll';
import StoreIcon from '@/components/StoreIcon';

// Hooks
import useLang from '@/hooks/useLang';

// Store
import useAppsStore from '@/store/useAppsStore';

// Utils
import { CHART_DEPTH } from '@/lib/keywords';

// Styles
import Dialog from '@/styles/dialog.module.scss';
import Styles from './styles.module.scss';

// The app's place in its category; a click lists the category's top apps.
// store: one from getStores
const Chart = ({ appId, store }) => {
    const { t, errorText, formatScore } = useLang();
    const ownRef = useRef(null);
    const apps = useAppsStore((state) => state.apps);
    const readChart = useAppsStore((state) => state.readChart);
    const [isOpen, setIsOpen] = useState(false);
    const [chart, setChart] = useState([]);
    const [error, setError] = useState('');
    const [isBusy, setIsBusy] = useState(false);
    const name =
        store.free === false
            ? t.keywords.paidChart(store.category)
            : t.keywords.freeChart(store.category);

    const getTrackedLabel = (id) => {
        const app = apps.find((item) => item.stores[store.key]?.link.id === id);

        return app && (app.competitor ? t.chart.rival : t.competitors.yours);
    };

    useEffect(() => {
        // in braces: newer browsers return a promise here, which React would
        // take for a clean-up
        ownRef.current?.scrollIntoView({ block: 'center' });
    }, [chart, isOpen]);

    const handleOpen = async () => {
        setIsOpen(true);

        if (isBusy) return;

        setIsBusy(true);
        setError('');

        try {
            setChart(await readChart(appId, store.key));
        } catch (err) {
            setError(err.message || 'unknown');
        } finally {
            setIsBusy(false);
        }
    };

    return (
        <>
            <button type="button" className={Styles.open} onClick={handleOpen}>
                <Rank points={store.chart} days={7} depth={CHART_DEPTH} />
                <span>
                    {name}
                    <small>{t.chart.open}</small>
                </span>
                <ChevronRight size={18} aria-hidden="true" />
            </button>

            {isOpen && (
                <Modal
                    title={t.chart.title(store.category)}
                    onClose={() => setIsOpen(false)}
                >
                    <p className={Styles.about}>
                        <StoreIcon store={store.key} size={16} /> {name},{' '}
                        {store.link.country.toUpperCase()}
                    </p>
                    {error && (
                        <p className={Dialog.error} role="alert">
                            {errorText(error)}
                        </p>
                    )}
                    {isBusy && !chart.length && (
                        <p role="status">{t.chart.busy}</p>
                    )}
                    {!!chart.length &&
                        !chart.some((item) => item.id === store.link.id) && (
                            <p className={Dialog.hint}>
                                {t.keywords.beyond(CHART_DEPTH)}
                            </p>
                        )}
                    {!!chart.length && (
                        <Scroll className={Styles.list}>
                            <ol>
                                {chart.map((item) => (
                                    <li
                                        key={item.id}
                                        ref={
                                            item.id === store.link.id
                                                ? ownRef
                                                : undefined
                                        }
                                        data-own={
                                            item.id === store.link.id ||
                                            undefined
                                        }
                                    >
                                        <a
                                            href={item.url}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <b>{item.rank}</b>
                                            <img
                                                src={item.icon}
                                                alt=""
                                                width={40}
                                                height={40}
                                                loading="lazy"
                                            />
                                            <span>
                                                {item.name}
                                                <small>
                                                    {[
                                                        getTrackedLabel(
                                                            item.id
                                                        ),
                                                        item.developer,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(', ')}
                                                </small>
                                            </span>
                                            <span className={Styles.score}>
                                                {formatScore(item.score)}{' '}
                                                <i aria-hidden="true">★</i>
                                            </span>
                                        </a>
                                    </li>
                                ))}
                            </ol>
                        </Scroll>
                    )}
                </Modal>
            )}
        </>
    );
};

export default Chart;
