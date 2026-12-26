import { useState } from 'react';
import { Share2 } from 'lucide-react';

// Partials
import ShareDialog from './partials/ShareDialog';

// Hooks
import useLang from '@/hooks/useLang';

// Styles
import Styles from './styles.module.scss';

// The button that turns a review into a picture to save. review: one from getReviews
const ShareReview = ({ review }) => {
    const { t } = useLang();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                className={Styles.button}
                onClick={() => setIsOpen(true)}
                aria-label={t.share.title}
                title={t.share.title}
            >
                <Share2 size={15} aria-hidden="true" />
            </button>
            {isOpen && (
                <ShareDialog review={review} onClose={() => setIsOpen(false)} />
            )}
        </>
    );
};

export default ShareReview;
