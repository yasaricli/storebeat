'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { LayoutDashboard, Monitor, Moon, RefreshCw, Sun } from 'lucide-react';
// Lucide has no brand icons
import { SiGithub } from 'react-icons/si';

// Components
import AddAppDialog from '@/components/AddAppDialog';
import Select from '@/components/Select';

// Partials
import FullscreenButton from './partials/FullscreenButton';

// Hooks
import useLang from '@/hooks/useLang';

// Store
import useAppsStore from '@/store/useAppsStore';
import useLangStore from '@/store/useLangStore';
import useLayoutStore from '@/store/useLayoutStore';
import useThemeStore from '@/store/useThemeStore';

// Utils
import { LANG_NAMES } from '@/i18n';
import { version } from '../../../package.json';
import { getStores } from '@/utils/shortcuts';

// Styles
import Styles from './styles.module.scss';

const LANG_OPTIONS = Object.entries(LANG_NAMES).map(([value, label]) => ({
    value,
    label,
    short: value.toUpperCase(),
}));

// each click goes to the next one
const THEMES = {
    system: { Icon: Monitor, next: 'light' },
    light: { Icon: Sun, next: 'dark' },
    dark: { Icon: Moon, next: 'system' },
};

const Shell = ({ children }) => {
    const apps = useAppsStore((state) => state.apps);
    const isLoaded = useAppsStore((state) => state.isLoaded);
    const isRefreshing = useAppsStore((state) => state.isRefreshing);
    const error = useAppsStore((state) => state.error);
    const load = useAppsStore((state) => state.load);
    const refresh = useAppsStore((state) => state.refresh);
    const lang = useLangStore((state) => state.lang);
    const detect = useLangStore((state) => state.detect);
    const setLang = useLangStore((state) => state.setLang);
    const isEditing = useLayoutStore((state) => state.isEditing);
    const setIsEditing = useLayoutStore((state) => state.setIsEditing);
    const loadLayout = useLayoutStore((state) => state.load);
    const theme = useThemeStore((state) => state.theme);
    const setTheme = useThemeStore((state) => state.setTheme);
    const { t, errorText, timeAgo } = useLang();
    const { Icon: ThemeIcon, next: nextTheme } = THEMES[theme];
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
        if (lang) document.documentElement.lang = lang;
    }, [lang]);

    return (
        <div className={Styles.shell}>
            <header className={Styles.head}>
                <div className={Styles.brand}>
                    <Link href="/" className={Styles.logo}>
                        <img src="/icon.svg" alt="" width={32} height={32} />{' '}
                        Storebeat
                    </Link>
                    <a
                        href="https://github.com/yasaricli/storebeat"
                        target="_blank"
                        rel="noreferrer"
                        className={Styles.quiet}
                        aria-label={`GitHub, v${version}`}
                        title="GitHub"
                    >
                        <SiGithub size={17} aria-hidden="true" />
                        <span>v{version}</span>
                    </a>
                </div>
                {lang && (
                    <div className={Styles.actions}>
                        {!!apps.length && (
                            <>
                                <button
                                    type="button"
                                    className={Styles.quiet}
                                    onClick={refresh}
                                    disabled={isRefreshing}
                                    aria-label={t.refresh}
                                    title={t.refresh}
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
                                <button
                                    type="button"
                                    className={Styles.quiet}
                                    onClick={() => setIsEditing(!isEditing)}
                                    aria-pressed={isEditing}
                                    aria-label={t.layout.edit}
                                    title={t.layout.edit}
                                >
                                    <LayoutDashboard
                                        size={17}
                                        aria-hidden="true"
                                    />
                                </button>
                            </>
                        )}
                        <button
                            type="button"
                            className={Styles.quiet}
                            onClick={() => setTheme(nextTheme)}
                            aria-label={t.themes[theme]}
                            title={t.themes[theme]}
                        >
                            <ThemeIcon size={17} aria-hidden="true" />
                        </button>
                        <FullscreenButton />
                        <span className={Styles.lang}>
                            <Select
                                label={t.language}
                                value={lang}
                                options={LANG_OPTIONS}
                                onChange={setLang}
                            />
                        </span>
                        {!!apps.length && <AddAppDialog />}
                    </div>
                )}
            </header>
            {lang && error && (
                <p className={Styles.error} role="alert">
                    {errorText(error)}
                </p>
            )}
            {lang &&
                (isLoaded
                    ? children
                    : !error && <p className={Styles.loading}>{t.loading}</p>)}
        </div>
    );
};

export default Shell;
