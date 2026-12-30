import { useEffect, useState } from 'react';
import {
    LayoutDashboard,
    Maximize,
    Minimize,
    Monitor,
    Moon,
    Settings,
    Sun,
} from 'lucide-react';
// Lucide has no brand icons
import { SiGithub } from 'react-icons/si';

// Components
import Modal from '@/components/Modal';
import Tabs from '@/components/Tabs';

// Hooks
import useLang from '@/hooks/useLang';

// Store
import useAppsStore from '@/store/useAppsStore';
import useLangStore from '@/store/useLangStore';
import useLayoutStore from '@/store/useLayoutStore';
import useThemeStore from '@/store/useThemeStore';
import useUpdateStore from '@/store/useUpdateStore';

// Utils
import { LANG_NAMES } from '@/i18n';
import { version } from '../../../../package.json';

// Styles
import Styles from '../styles.module.scss';

const REPO = 'https://github.com/yasaricli/storebeat';

const LANG_OPTIONS = Object.entries(LANG_NAMES).map(([value, label]) => ({
    value,
    label,
}));

const THEME_ICONS = { system: Monitor, light: Sun, dark: Moon };

// The button in the header and the dialog it opens
const SettingsDialog = () => {
    const { t } = useLang();
    const hasApps = useAppsStore((state) => !!state.apps.length);
    const lang = useLangStore((state) => state.lang);
    const setLang = useLangStore((state) => state.setLang);
    const setIsEditing = useLayoutStore((state) => state.setIsEditing);
    const theme = useThemeStore((state) => state.theme);
    const setTheme = useThemeStore((state) => state.setTheme);
    const latest = useUpdateStore((state) => state.latest);
    const [isOpen, setIsOpen] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const FullscreenIcon = isFullscreen ? Minimize : Maximize;

    // Escape leaves it too, without a click on the button
    useEffect(() => {
        const sync = () => setIsFullscreen(!!document.fullscreenElement);

        sync();
        document.addEventListener('fullscreenchange', sync);

        return () => document.removeEventListener('fullscreenchange', sync);
    }, []);

    // closed by the browser, so the focus goes back to the button
    const close = (e) => e.currentTarget.closest('dialog').close();

    const handleCustomize = (e) => {
        close(e);
        setIsEditing(true);
    };

    const handleFullscreen = (e) => {
        close(e);

        if (isFullscreen) return document.exitFullscreen();

        return document.documentElement.requestFullscreen();
    };

    return (
        <>
            <button
                type="button"
                className={Styles.quiet}
                onClick={() => setIsOpen(true)}
                aria-label={
                    latest
                        ? `${t.settings.title}, ${t.update.available(latest)}`
                        : t.settings.title
                }
                data-update={latest ? true : undefined}
            >
                <Settings size={17} aria-hidden="true" />
            </button>

            {isOpen && (
                <Modal
                    title={t.settings.title}
                    onClose={() => setIsOpen(false)}
                >
                    {latest && (
                        <div className={Styles.update}>
                            <strong>{t.update.available(latest)}</strong>
                            <a
                                href={`${REPO}/releases/tag/v${latest}`}
                                target="_blank"
                                rel="noreferrer"
                            >
                                {t.update.news}
                            </a>
                            <a
                                href={`${REPO}#run-it-with-docker`}
                                target="_blank"
                                rel="noreferrer"
                            >
                                {t.update.how}
                            </a>
                        </div>
                    )}

                    <div className={Styles.setting}>
                        <span aria-hidden="true">{t.theme}</span>
                        <Tabs
                            label={t.theme}
                            value={theme}
                            options={Object.entries(THEME_ICONS).map(
                                ([value, Icon]) => ({
                                    value,
                                    label: t.themes[value],
                                    Icon,
                                })
                            )}
                            onChange={setTheme}
                        />
                    </div>
                    <div className={Styles.setting}>
                        <span aria-hidden="true">{t.language}</span>
                        <Tabs
                            label={t.language}
                            value={lang}
                            options={LANG_OPTIONS}
                            onChange={setLang}
                        />
                    </div>

                    <div className={Styles.settingButtons}>
                        {hasApps && (
                            <button
                                type="button"
                                className="btn"
                                onClick={handleCustomize}
                            >
                                <LayoutDashboard size={16} aria-hidden="true" />{' '}
                                {t.layout.edit}
                            </button>
                        )}
                        {/* iPhones can't show a page in full screen */}
                        {document.fullscreenEnabled && (
                            <button
                                type="button"
                                className="btn"
                                onClick={handleFullscreen}
                            >
                                <FullscreenIcon size={16} aria-hidden="true" />{' '}
                                {isFullscreen
                                    ? t.fullscreen.exit
                                    : t.fullscreen.enter}
                            </button>
                        )}
                    </div>

                    <a
                        href={REPO}
                        target="_blank"
                        rel="noreferrer"
                        className={Styles.about}
                    >
                        <SiGithub size={15} aria-hidden="true" /> Storebeat v
                        {version}
                    </a>
                </Modal>
            )}
        </>
    );
};

export default SettingsDialog;
