import { useEffect, useId, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

// Components
import ReviewCard from "@/components/ReviewCard";

// Hooks
import useLang from "@/hooks/useLang";

// Styles
import Dialog from "@/styles/dialog.module.scss";
import Styles from "../styles.module.scss";

// The review behind a beat. Beats of the same stars cover each other, so the buttons step through those.
// reviews: newest first
const ReviewDialog = ({ review, reviews, onChange, onClose }) => {
  const { t } = useLang();
  const dialog = useRef();
  const titleId = useId();
  const same = reviews.filter((r) => r.score === review.score);
  const index = same.indexOf(review);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return (
    <dialog ref={dialog} className={Dialog.dialog} aria-labelledby={titleId} onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      <div className={Dialog.sheet}>
        <header>
          <h2 id={titleId}>{review.app}</h2>
          <button type="button" className={Dialog.close} onClick={() => dialog.current.close()} aria-label={t.close}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <ul>
          <ReviewCard key={review.store + review.id} review={review} lines="none" />
        </ul>
        <div className={Styles.steps}>
          <button type="button" className="btn" onClick={() => onChange(same[index + 1])} disabled={index === same.length - 1}>
            <ChevronLeft size={16} aria-hidden="true" /> {t.pulse.older}
          </button>
          <span>
            {review.score} ★ <b>{same.length - index}</b> / {same.length}
          </span>
          <button type="button" className="btn" onClick={() => onChange(same[index - 1])} disabled={!index}>
            {t.pulse.newer} <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default ReviewDialog;
