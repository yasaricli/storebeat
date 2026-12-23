import { useEffect, useRef, useState } from "react";

// Hooks
import useLang from "@/hooks/useLang";

// Styles
import Styles from "./styles.module.scss";

// The first lines of a text; when there is more, a click on it or on the button shows the rest
const LongText = ({ children, lines }) => {
  const { t } = useLang();
  const text = useRef();
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);

  // measured, because how much fits depends on the width of the box
  useEffect(() => {
    if (open) return;
    const observer = new ResizeObserver(([{ target }]) => setCut(target.scrollHeight > target.clientHeight));
    observer.observe(text.current);
    return () => observer.disconnect();
  }, [children, open]);

  return (
    <div className={Styles.box}>
      <p ref={text} data-closed={!open || undefined} data-cut={(cut && !open) || undefined} style={{ "--lines": lines }} onClick={cut && !open ? () => setOpen(true) : undefined}>
        {children}
      </p>
      {cut && (
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}>
          {open ? t.reviews.less : t.reviews.all}
        </button>
      )}
    </div>
  );
};

export default LongText;
