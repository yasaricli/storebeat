import { useEffect, useId, useRef, useState } from "react";
import { Download, Share2, X } from "lucide-react";

// Components
import StoreIcon from "@/components/StoreIcon";

// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { drawReview } from "@/utils/reviewImage";
import { STORE_NAMES } from "@/utils/shortcuts";

// Styles
import Dialog from "@/styles/dialog.module.scss";
import Styles from "./styles.module.scss";

const PLATFORMS = { ios: "iOS", android: "Android" };

// the picture is fine without the icon, so a failure is no error
const loadIcon = async (src) => {
  const img = new Image();
  // or the canvas couldn't be saved
  img.crossOrigin = "anonymous";
  img.src = src;
  return img.decode().then(
    () => img,
    () => {},
  );
};

const ShareDialog = ({ review: r, onClose }) => {
  const { t, fmtDate } = useLang();
  const dialog = useRef();
  const canvas = useRef();
  const logo = useRef();
  const titleId = useId();
  const [ready, setReady] = useState(false);
  const about = [PLATFORMS[r.store], r.version && `${t.panel.version} ${r.version}`, fmtDate(r.date)].filter(Boolean).join(" · ");

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  useEffect(() => {
    let gone = false;
    const draw = async () => {
      const [icon] = await Promise.all([loadIcon(r.icon), document.fonts.ready]);
      if (gone) return;
      drawReview(canvas.current, { review: r, icon, logo: logo.current.querySelector("path").getAttribute("d"), storeName: STORE_NAMES[r.store], about });
      setReady(true);
    };
    draw();
    return () => {
      gone = true;
    };
  }, [r, about]);

  const download = () =>
    canvas.current.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      Object.assign(document.createElement("a"), { href: url, download: `storebeat-review-${r.store}-${r.date.slice(0, 10)}.png` }).click();
      URL.revokeObjectURL(url);
    });

  // React passes close on to the dialog this one may be in
  const close = (e) => {
    e.stopPropagation();
    onClose();
  };

  return (
    <dialog ref={dialog} className={Dialog.dialog} aria-labelledby={titleId} onClose={close} onClick={(e) => e.target === dialog.current && dialog.current.close()}>
      <div className={Dialog.sheet}>
        <header>
          <h2 id={titleId}>{t.share.title}</h2>
          <button type="button" className={Dialog.close} onClick={() => dialog.current.close()} aria-label={t.close}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <span ref={logo} hidden>
          <StoreIcon store={r.store} />
        </span>
        <div className={Styles.preview}>
          <canvas ref={canvas} role="img" aria-label={[r.app, t.outOfFive(r.score), r.title, r.text, r.author, about].filter(Boolean).join(". ")} />
        </div>
        <div className={Dialog.foot}>
          <button type="button" className="btnPrimary" onClick={download} disabled={!ready}>
            <Download size={16} aria-hidden="true" /> {t.share.download}
          </button>
        </div>
      </div>
    </dialog>
  );
};

// The button that turns a review into a picture to save. review: one from reviewsOf
const ShareReview = ({ review }) => {
  const { t } = useLang();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className={Styles.button} onClick={() => setOpen(true)} aria-label={t.share.title} title={t.share.title}>
        <Share2 size={15} aria-hidden="true" />
      </button>
      {open && <ShareDialog review={review} onClose={() => setOpen(false)} />}
    </>
  );
};

export default ShareReview;
