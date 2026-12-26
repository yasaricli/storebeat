import { useState } from 'react';

// Components
import Modal from '@/components/Modal';
import ReviewCard from '@/components/ReviewCard';

// Hooks
import useLang from '@/hooks/useLang';

// Styles
import Styles from './styles.module.scss';

const PAGE = 20;

// A list of reviews in a dialog, open for as long as it is rendered
const ReviewsDialog = ({ title, reviews, onClose }) => {
    const { t } = useLang();
    const [limit, setLimit] = useState(PAGE);

    return (
        <Modal title={title} onClose={onClose}>
            <ul className={Styles.list}>
                {reviews.slice(0, limit).map((review) => (
                    <ReviewCard
                        key={review.store + review.id}
                        review={review}
                    />
                ))}
            </ul>
            {reviews.length > limit && (
                <button
                    type="button"
                    className="btn"
                    onClick={() => setLimit(limit + PAGE)}
                >
                    {t.reviews.more}
                </button>
            )}
        </Modal>
    );
};

export default ReviewsDialog;
