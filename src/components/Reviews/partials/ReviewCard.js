import { useState } from "react";
import { Bug, CreditCard, Gauge, Heart, LifeBuoy, Lightbulb, MessageCircle, Pencil, StickyNote, Tag } from "lucide-react";

// Components
import Select from "@/components/Select";
import Stars from "@/components/Stars";
import StoreIcon from "@/components/StoreIcon";

// Hooks
import useLang from "@/hooks/useLang";

// Store
import useAppsStore from "@/store/useAppsStore";

// Utils
import { CATEGORIES, MAX_NOTE } from "@/lib/marks";

// Styles
import Styles from "../styles.module.scss";

export const CATEGORY_ICONS = { bug: Bug, speed: Gauge, request: Lightbulb, price: CreditCard, support: LifeBuoy, praise: Heart, other: MessageCircle };

// about six lines, what the card shows before "read all"
const LONG = 230;

const ReviewCard = ({ review: r, showApp }) => {
  const { t, fmtDate } = useLang();
  const mark = useAppsStore((state) => state.mark);
  const [open, setOpen] = useState(false);
  // the text being written, null while not editing
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const long = r.text.length > LONG;

  const options = [
    { value: "", label: t.reviews.pick, icon: <Tag size={15} aria-hidden="true" /> },
    ...CATEGORIES.map((value) => {
      const Icon = CATEGORY_ICONS[value];
      return { value, label: t.categories[value], icon: <Icon size={15} aria-hidden="true" /> };
    }),
  ];

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    // on failure the text stays, the page header says what went wrong
    if (await mark(r, { note: draft })) setDraft(null);
    setSaving(false);
  };

  return (
    // stars take the colour the score has in the review pulse
    <li className={Styles.card} style={{ "--star": `var(--score-${r.score})` }}>
      <div className={Styles.meta}>
        <StoreIcon store={r.store} />
        <Stars score={r.score} />
        <time dateTime={r.date}>{fmtDate(r.date)}</time>
      </div>

      {r.title && <h3>{r.title}</h3>}
      <p className={long && !open ? Styles.clamp : undefined}>{r.text}</p>
      {long && (
        <button type="button" className={Styles.link} onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? t.reviews.less : t.reviews.all}
        </button>
      )}
      <small>{[r.author, showApp && r.app, r.version && `v${r.version}`].filter(Boolean).join(", ")}</small>

      {r.reply && (
        <blockquote>
          <b>{t.reviews.reply}</b>
          {r.reply}
        </blockquote>
      )}

      {draft === null && r.note && (
        <div className={Styles.note}>
          <b>{t.reviews.note}</b>
          <button type="button" onClick={() => setDraft(r.note)} aria-label={t.reviews.editNote}>
            <Pencil size={14} aria-hidden="true" />
          </button>
          <p>{r.note}</p>
        </div>
      )}

      {draft !== null && (
        <form
          className={Styles.editor}
          onSubmit={save}
          onKeyDown={(e) => {
            if (e.key === "Escape") setDraft(null);
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.requestSubmit();
          }}
        >
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={MAX_NOTE} rows={3} placeholder={t.reviews.notePlaceholder} aria-label={t.reviews.note} autoFocus />
          <button type="submit" className="btnPrimary" disabled={saving}>
            {t.reviews.save}
          </button>
          <button type="button" className="btn" onClick={() => setDraft(null)}>
            {t.cancel}
          </button>
        </form>
      )}

      <footer>
        <Select label={t.reviews.category} value={r.category ?? ""} options={options} onChange={(value) => mark(r, { category: value || null })} active={!!r.category} />
        {draft === null && !r.note && (
          <button type="button" className={Styles.add} onClick={() => setDraft("")}>
            <StickyNote size={15} aria-hidden="true" /> {t.reviews.addNote}
          </button>
        )}
      </footer>
    </li>
  );
};

export default ReviewCard;
