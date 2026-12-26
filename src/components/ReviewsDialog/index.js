import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";

// Components
import ReviewCard from "@/components/ReviewCard";

// Hooks
import useLang from "@/hooks/useLang";

// Styles
import Dialog from "@/styles/dialog.module.scss";
import Styles from "./styles.module.scss";

const PAGE = 20;

// A list of reviews in a dialog, open for as long as it is rendered
const ReviewsDialog = ({ title, reviews, onClose }) => {
  const { t } = useLang();
  const dialog = useRef();
  const titleId = useId();
  const [limit, setLimit] = useState(PAGE);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return (
    <dialog ref={dialog} className={Dialog.dialog} aria-labelledby={titleId} onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      <div className={Dialog.sheet}>
        <header>
          <h2 id={titleId}>{title}</h2>
          <button type="button" className={Dialog.close} onClick={() => dialog.current.close()} aria-label={t.close}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <ul className={Styles.list}>
          {reviews.slice(0, limit).map((r) => (
            <ReviewCard key={r.store + r.id} review={r} />
          ))}
        </ul>
        {reviews.length > limit && (
          <button type="button" className="btn" onClick={() => setLimit(limit + PAGE)}>
            {t.reviews.more}
          </button>
        )}
      </div>
    </dialog>
  );
};

export default ReviewsDialog;
