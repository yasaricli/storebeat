import { useState } from "react";

// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { columnsOf } from "@/utils/shortcuts";

// Styles
import Styles from "../styles.module.scss";

const COUNT = 24;

// How many reviews came in over time, stacked by stars
const Columns = ({ reviews, start, now }) => {
  const { t, fmtDate } = useLang();
  const [active, setActive] = useState(null);
  const columns = columnsOf(reviews, start, now, COUNT);
  const max = Math.max(...columns.map((c) => c.total));

  const track = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    setActive(Math.min(COUNT - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * COUNT))));
  };

  return (
    <div className={Styles.chart}>
      <div className={Styles.scale} aria-hidden="true">
        <span>{max}</span>
        <span>0</span>
      </div>
      <div className={Styles.columns} role="img" aria-label={t.pulse.label(reviews.length, fmtDate(start))} onPointerMove={track} onPointerDown={track} onPointerLeave={() => setActive(null)}>
        {columns.map((c, i) => (
          <div key={c.from} data-active={active === i || undefined}>
            {[5, 4, 3, 2, 1].map((score) => !!c.counts[score] && <i key={score} data-score={score} style={{ height: `${(c.counts[score] / max) * 100}%` }} />)}
          </div>
        ))}
        {active !== null && (
          <div className={Styles.tip} style={{ left: `clamp(120px, ${((active + 0.5) / COUNT) * 100}%, calc(100% - 120px))` }}>
            <small>
              {fmtDate(columns[active].from)} – {fmtDate(columns[active].to)}
            </small>
            <b>{t.reviewCount(columns[active].total, columns[active].total)}</b>
            <ul className={Styles.legend}>
              {[5, 4, 3, 2, 1].map(
                (score) =>
                  !!columns[active].counts[score] && (
                    <li key={score} data-score={score}>
                      {score} ★ <b>{columns[active].counts[score]}</b>
                    </li>
                  ),
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default Columns;
