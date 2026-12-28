import { useEffect, useState } from 'react';
import { Maximize, Minimize } from 'lucide-react';

// Hooks
import useLang from '@/hooks/useLang';

// Styles
import Styles from '../styles.module.scss';

const FullscreenButton = () => {
    const { t } = useLang();
    const [isFullscreen, setIsFullscreen] = useState(false);
    const Icon = isFullscreen ? Minimize : Maximize;
    const label = isFullscreen ? t.fullscreen.exit : t.fullscreen.enter;

    // Escape leaves it too, without a click on the button
    useEffect(() => {
        const sync = () => setIsFullscreen(!!document.fullscreenElement);

        sync();
        document.addEventListener('fullscreenchange', sync);

        return () => document.removeEventListener('fullscreenchange', sync);
    }, []);

    const handleClick = () =>
        isFullscreen
            ? document.exitFullscreen()
            : document.documentElement.requestFullscreen();

    // iPhones can't show a page in full screen
    if (!document.fullscreenEnabled) return null;

    return (
        <button
            type="button"
            className={`${Styles.quiet} ${Styles.fullscreen}`}
            onClick={handleClick}
            aria-label={label}
            title={label}
        >
            <Icon size={17} aria-hidden="true" />
        </button>
    );
};

export default FullscreenButton;
