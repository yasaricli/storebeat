'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';

// Components
import AddAppDialog from '@/components/AddAppDialog';

// Partials
import SettingsDialog from './partials/SettingsDialog';

// Hooks
import useLang from '@/hooks/useLang';

// Store
import useAppsStore from '@/store/useAppsStore';
import useLangStore from '@/store/useLangStore';
import useLayoutStore from '@/store/useLayoutStore';
import useThemeStore from '@/store/useThemeStore';
import useUpdateStore from '@/store/useUpdateStore';

// Utils
import { getStores } from '@/utils/shortcuts';

// Styles
import Styles from './styles.module.scss';

const Shell = ({ children }) => {
    const apps = useAppsStore((state) => state.apps);
    const isLoaded = useAppsStore((state) => state.isLoaded);
    const isRefreshing = useAppsStore((state) => state.isRefreshing);
    const error = useAppsStore((state) => state.error);
    const load = useAppsStore((state) => state.load);
    const refresh = useAppsStore((state) => state.refresh);
    const lang = useLangStore((state) => state.lang);
    const detect = useLangStore((state) => state.detect);
    const loadLayout = useLayoutStore((state) => state.load);
    const checkUpdate = useUpdateStore((state) => state.check);
    const { t, errorText, timeAgo } = useLang();
    const checkedAt = apps
        .flatMap((app) => getStores(app).map((store) => store.checkedAt))
        .sort()[0];

    // the server reads the stores every hour; pick that up when coming back to the tab
    useEffect(() => {
        load();
        window.addEventListener('focus', load);

        return () => window.removeEventListener('focus', load);
    }, [load]);

    // these live in the browser, so they can only be read after the first render
    useEffect(() => {
        loadLayout();
        detect();
        useThemeStore.persist.rehydrate();
    }, [loadLayout, detect]);

    useEffect(() => {
        checkUpdate();
    }, [checkUpdate]);

    useEffect(() => {
        if (lang) document.documentElement.lang = lang;
    }, [lang]);

    return (
        <div className={Styles.shell}>
            <header className={Styles.head}>
                <Link href="/" className={Styles.logo}>
                    <img src="/icon.svg" alt="" width={32} height={32} />{' '}
                    Storebeat
                </Link>
                {lang && (
                    <div className={Styles.actions}>
                        {!!apps.length && (
                            <button
                                type="button"
                                className={Styles.quiet}
                                onClick={refresh}
                                disabled={isRefreshing}
                                aria-label={t.refresh}
                            >
                                <RefreshCw
                                    size={16}
                                    className={isRefreshing ? 'spin' : ''}
                                    aria-hidden="true"
                                />
                                <span>
                                    {isRefreshing
                                        ? t.refreshing
                                        : timeAgo(checkedAt)}
                                </span>
                            </button>
                        )}
                        <SettingsDialog />
                        {!!apps.length && <AddAppDialog />}
                    </div>
                )}
            </header>
            {lang && error && (
                <div className={Styles.error} role="alert">
                    {errorText(error)}
                    {!isLoaded && (
                        <button type="button" className="btn" onClick={load}>
                            {t.retry}
                        </button>
                    )}
                </div>
            )}
            {lang &&
                (isLoaded
                    ? children
                    : !error && <p className={Styles.loading}>{t.loading}</p>)}
        </div>
    );
};

export default Shell;
