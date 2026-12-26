import { ChevronLeft, ChevronRight } from 'lucide-react';

// Components
import Modal from '@/components/Modal';
import ReviewCard from '@/components/ReviewCard';

// Hooks
import useLang from '@/hooks/useLang';

// Styles
import Styles from '../styles.module.scss';

// The review behind a beat. Beats of the same stars cover each other, so the
// buttons step through those.
// reviews: newest first
const ReviewDialog = ({ review, reviews, onChange, onClose }) => {
    const { t } = useLang();
    const same = reviews.filter((item) => item.score === review.score);
    const index = same.indexOf(review);

    return (
        <Modal title={review.app} onClose={onClose}>
            <ul>
                <ReviewCard
                    key={review.store + review.id}
                    review={review}
                    lines="none"
                />
            </ul>
            <div className={Styles.steps}>
                <button
                    type="button"
                    className="btn"
                    onClick={() => onChange(same[index + 1])}
                    disabled={index === same.length - 1}
                >
                    <ChevronLeft size={16} aria-hidden="true" /> {t.pulse.older}
                </button>
                <span>
                    {review.score} ★ <b>{same.length - index}</b> /{' '}
                    {same.length}
                </span>
                <button
                    type="button"
                    className="btn"
                    onClick={() => onChange(same[index - 1])}
                    disabled={!index}
                >
                    {t.pulse.newer}{' '}
                    <ChevronRight size={16} aria-hidden="true" />
                </button>
            </div>
        </Modal>
    );
};

export default ReviewDialog;
