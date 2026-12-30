import { Check, Reply } from 'lucide-react';

// Hooks
import useLang from '@/hooks/useLang';

// Store
import useAppsStore from '@/store/useAppsStore';

// Utils
import { getConsole } from '@/utils/shortcuts';

// Styles
import Styles from './styles.module.scss';

// What the owner does about a low review: tick it off, or answer it where the
// store lets them. onHandled: after it was ticked off
const ReviewActions = ({ review, onHandled }) => {
    const { t } = useLang();
    const mark = useAppsStore((state) => state.mark);
    const store = getConsole(review);

    const handleToggle = async () => {
        const handled = !review.handled;

        if ((await mark(review, { handled })) && handled) onHandled?.();
    };

    return (
        <>
            <button
                type="button"
                className={Styles.action}
                onClick={handleToggle}
                aria-pressed={!!review.handled}
            >
                <Check size={15} aria-hidden="true" /> {t.reviews.handled}
            </button>
            {!review.reply && (
                <a
                    className={Styles.action}
                    href={store.url}
                    target="_blank"
                    rel="noreferrer"
                    title={t.reviews.replyIn(store.name)}
                    aria-label={t.reviews.replyIn(store.name)}
                >
                    <Reply size={15} aria-hidden="true" /> {t.reviews.answer}
                </a>
            )}
        </>
    );
};

export default ReviewActions;
