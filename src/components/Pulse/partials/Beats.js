import { useState } from "react";

// Components
import Stars from "@/components/Stars";
import StoreIcon from "@/components/StoreIcon";

// Hooks
import useLang from "@/hooks/useLang";

// Styles
import Styles from "../styles.module.scss";

// Every review as a beat: up for 4-5 stars, down for 1-2, on the line for 3
const Beats = ({ reviews, start, now }) => {
  const { t, fmtDate } = useLang();
  const [active, setActive] = useState(null);
  const beats = reviews.map((r) => ({ ...r, x: ((new Date(r.date) - start) / (now - start)) * 100 }));

  const track = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 100;
    setActive(beats.reduce((best, b) => (Math.abs(b.x - x) < Math.abs(best.x - x) ? b : best)));
  };

  return (
    <div className={Styles.chart}>
      <div className={Styles.scale} aria-hidden="true">
        <span>5 ★</span>
        <span>3 ★</span>
        <span>1 ★</span>
      </div>
      <div className={Styles.plot} role="img" aria-label={t.pulse.label(beats.length, fmtDate(start))} onPointerMove={track} onPointerDown={track} onPointerLeave={() => setActive(null)}>
        {beats.map((b) => (
          <i key={b.store + b.id} data-score={b.score} data-down={b.score < 3 || undefined} data-active={active?.id === b.id || undefined} style={{ left: `${b.x}%`, height: `${Math.abs(b.score - 3) * 22}%` }} />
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
    </div>
  );
};

export default Beats;
