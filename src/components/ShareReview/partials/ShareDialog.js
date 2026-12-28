import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';

// Components
import Modal from '@/components/Modal';
import Scroll from '@/components/Scroll';
import StoreIcon from '@/components/StoreIcon';

// Hooks
import useLang from '@/hooks/useLang';

// Utils
import { drawReview } from '@/utils/reviewImage';
import { STORE_NAMES } from '@/utils/shortcuts';

// Styles
import Dialog from '@/styles/dialog.module.scss';
import Styles from '../styles.module.scss';

const PLATFORMS = { ios: 'iOS', android: 'Android' };

// the picture is fine without the icon, so a failure is no error
const loadIcon = async (src) => {
    const img = new Image();

    // or the canvas couldn't be saved
    img.crossOrigin = 'anonymous';
    img.src = src;

    return img.decode().then(
        () => img,
        () => {}
    );
};

const ShareDialog = ({ review, onClose }) => {
    const { t, formatDate } = useLang();
    const canvasRef = useRef(null);
    const logoRef = useRef(null);
    const [isReady, setIsReady] = useState(false);
    const about = [
        PLATFORMS[review.store],
        review.version && `${t.panel.version} ${review.version}`,
        formatDate(review.date),
    ]
        .filter(Boolean)
        .join(' · ');

    useEffect(() => {
        let isGone = false;

        const draw = async () => {
            const [icon] = await Promise.all([
                loadIcon(review.icon),
                document.fonts.ready,
            ]);

            if (isGone) return;

            drawReview(canvasRef.current, {
                review,
                icon,
                logo: logoRef.current.querySelector('path').getAttribute('d'),
                storeName: STORE_NAMES[review.store],
                about,
            });

            setIsReady(true);
        };

        draw();

        return () => {
            isGone = true;
        };
    }, [review, about]);

    const handleDownload = () =>
        canvasRef.current.toBlob((blob) => {
            const url = URL.createObjectURL(blob);

            Object.assign(document.createElement('a'), {
                href: url,
                download: `storebeat-review-${review.store}-${review.date.slice(0, 10)}.png`,
            }).click();

            URL.revokeObjectURL(url);
        });

    return (
        <Modal title={t.share.title} onClose={onClose}>
            <span ref={logoRef} hidden>
                <StoreIcon store={review.store} />
            </span>
            <Scroll className={Styles.preview}>
                <canvas
                    ref={canvasRef}
                    role="img"
                    aria-label={[
                        review.app,
                        t.outOfFive(review.score),
                        review.title,
                        review.text,
                        review.author,
                        about,
                    ]
                        .filter(Boolean)
                        .join('. ')}
                />
            </Scroll>
            <div className={Dialog.foot}>
                <button
                    type="button"
                    className="btnPrimary"
                    onClick={handleDownload}
                    disabled={!isReady}
                >
                    <Download size={16} aria-hidden="true" /> {t.share.download}
                </button>
            </div>
        </Modal>
    );
};

export default ShareDialog;
