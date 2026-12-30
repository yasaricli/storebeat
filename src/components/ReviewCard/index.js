import { useState } from 'react';
import {
    Bug,
    CreditCard,
    Gauge,
    Heart,
    LifeBuoy,
    Lightbulb,
    MessageCircle,
    Pencil,
    Sparkles,
    StickyNote,
    Tag,
} from 'lucide-react';

// Components
import LongText from '@/components/LongText';
import ReviewActions from '@/components/ReviewActions';
import Select from '@/components/Select';
import ShareReview from '@/components/ShareReview';
import Stars from '@/components/Stars';
import StoreIcon from '@/components/StoreIcon';

// Hooks
import useLang from '@/hooks/useLang';

// Store
import useAppsStore from '@/store/useAppsStore';

// Utils
import { CATEGORIES, MAX_NOTE } from '@/lib/marks';

// Styles
import Styles from './styles.module.scss';

export const CATEGORY_ICONS = {
    bug: Bug,
    speed: Gauge,
    request: Lightbulb,
    price: CreditCard,
    support: LifeBuoy,
    praise: Heart,
    other: MessageCircle,
};

// A review with its category and note. showApp: names the app; lines: how many
// before "read all", "none" shows everything
const ReviewCard = ({ review, showApp, lines = 6 }) => {
    const { t, formatDate } = useLang();
    const mark = useAppsStore((state) => state.mark);
    // the text being written, null while not editing
    const [draft, setDraft] = useState(null);
    const isEditing = typeof draft === 'string';
    const [isSaving, setIsSaving] = useState(false);

    const options = [
        {
            value: '',
            label: review.category ? t.reviews.none : t.reviews.pick,
            icon: <Tag size={15} aria-hidden="true" />,
        },
        ...CATEGORIES.map((value) => {
            const Icon = CATEGORY_ICONS[value];

            return {
                value,
                label: t.categories[value],
                icon: <Icon size={15} aria-hidden="true" />,
            };
        }),
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);

        // on failure the text stays, the page header says what went wrong
        if (await mark(review, { note: draft })) setDraft(null);

        setIsSaving(false);
    };

    return (
        // stars take the colour the score has in the review pulse
        <li
            className={Styles.card}
            style={{ '--star': `var(--score-${review.score})` }}
        >
            <div className={Styles.meta}>
                <StoreIcon store={review.store} />
                <Stars score={review.score} />
                <time dateTime={review.date}>{formatDate(review.date)}</time>
                <ShareReview review={review} />
            </div>

            {review.title && <h3>{review.title}</h3>}
            <LongText lines={lines}>{review.text}</LongText>
            <small>
                {[
                    review.author,
                    showApp && review.app,
                    review.version && `v${review.version}`,
                ]
                    .filter(Boolean)
                    .join(', ')}
            </small>

            {review.reply && (
                <blockquote>
                    <b>{t.reviews.reply}</b>
                    {review.reply}
                </blockquote>
            )}

            {!isEditing && review.note && (
                <div className={Styles.note}>
                    <b>{t.reviews.note}</b>
                    <button
                        type="button"
                        onClick={() => setDraft(review.note)}
                        aria-label={t.reviews.editNote}
                    >
                        <Pencil size={14} aria-hidden="true" />
                    </button>
                    <p>{review.note}</p>
                </div>
            )}

            {isEditing && (
                <form
                    className={Styles.editor}
                    onSubmit={handleSubmit}
                    onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                            // only the note, not the dialog the card may be in
                            e.preventDefault();
                            setDraft(null);
                        }

                        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                            e.currentTarget.requestSubmit();
                        }
                    }}
                >
                    <textarea
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        maxLength={MAX_NOTE}
                        rows={3}
                        placeholder={t.reviews.notePlaceholder}
                        aria-label={t.reviews.note}
                        autoFocus
                    />
                    <button
                        type="submit"
                        className="btnPrimary"
                        disabled={isSaving}
                    >
                        {t.reviews.save}
                    </button>
                    <button
                        type="button"
                        className="btn"
                        onClick={() => setDraft(null)}
                    >
                        {t.cancel}
                    </button>
                </form>
            )}

            <footer>
                <Select
                    label={t.reviews.category}
                    value={review.category ?? ''}
                    options={options}
                    onChange={(value) =>
                        mark(review, { category: value || null })
                    }
                    isActive={!!review.category && !review.guessed}
                />
                {review.guessed && review.category && (
                    <span
                        className={Styles.guessed}
                        title={t.reviews.guessedHint}
                    >
                        <Sparkles size={13} aria-hidden="true" />{' '}
                        {t.reviews.guessed}
                    </span>
                )}
                {!isEditing && !review.note && (
                    <button
                        type="button"
                        className={Styles.add}
                        onClick={() => setDraft('')}
                    >
                        <StickyNote size={15} aria-hidden="true" />{' '}
                        {t.reviews.addNote}
                    </button>
                )}
                {!review.isCompetitor && review.score < 4 && (
                    <ReviewActions review={review} />
                )}
            </footer>
        </li>
    );
};

export default ReviewCard;
