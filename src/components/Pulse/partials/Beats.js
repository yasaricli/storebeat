import { useState } from "react";

// Components
import Stars from "@/components/Stars";
import StoreIcon from "@/components/StoreIcon";

// Partials
import ReviewDialog from "./ReviewDialog";

// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { BEAT, beatAt } from "@/utils/shortcuts";

// Styles
import Styles from "../styles.module.scss";

// Every review as a beat: up for 4-5 stars, down for 1-2, on the line for 3. A click opens it
const Beats = ({ reviews, start, now }) => {
  const { t, fmtDate } = useLang();
  const [active, setActive] = useState(null);
  // which one is open: marking it replaces the review itself
  const [openKey, setOpenKey] = useState(null);
  const keyOf = (r) => r.store + r.id;
  const opened = reviews.find((r) => keyOf(r) === openKey);
  const beats = reviews.map((r) => ({ ...r, x: ((new Date(r.date) - start) / (now - start)) * 100 }));

  const under = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    return beatAt(beats, e.clientX - box.left, e.clientY - box.top, box);
  };
  const track = (e) => setActive(under(e));

  const open = (e) => {
    setOpenKey(keyOf(under(e)));
    setActive(null);
  };

  return (
    <div className={Styles.chart}>
      <div className={Styles.scale} aria-hidden="true">
        <span>5 ★</span>
        <span>3 ★</span>
        <span>1 ★</span>
      </div>
      <div className={Styles.plot} role="img" aria-label={t.pulse.label(beats.length, fmtDate(start))} onPointerMove={track} onPointerDown={track} onPointerLeave={() => setActive(null)} onClick={open}>
        {beats.map((b) => (
          <i key={keyOf(b)} data-score={b.score} data-down={b.score < 3 || undefined} data-active={(active && keyOf(active) === keyOf(b)) || undefined} style={{ left: `${b.x}%`, height: `${Math.abs(b.score - 3) * BEAT}%` }} />
        ))}
        {active && (
          <div className={Styles.tip} style={{ left: `clamp(120px, ${active.x}%, calc(100% - 120px))` }}>
            <span>
              <StoreIcon store={active.store} size={14} /> <Stars score={active.score} size={14} />
            </span>
            <b>{active.app}</b>
            <p>{active.title || active.text}</p>
            <small>
              {active.author}, {fmtDate(active.date)}
            </small>
          </div>
        )}
      </div>
      {opened && <ReviewDialog review={opened} reviews={reviews} onChange={(r) => setOpenKey(keyOf(r))} onClose={() => setOpenKey(null)} />}
    </div>
  );
};

export default Beats;
