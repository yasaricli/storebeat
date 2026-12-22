// Hooks
import useLang from "@/hooks/useLang";

// Styles
import Styles from "./styles.module.scss";

const Stars = ({ score, size = 16 }) => {
  const { t, fmtScore } = useLang();

  return (
    <span className={Styles.stars} role="img" aria-label={score == null ? t.panel.noRatings : t.outOfFive(fmtScore(score))} style={{ fontSize: size, "--fill": `${((score ?? 0) / 5) * 100}%` }}>
      ★★★★★
    </span>
  );
};

export default Stars;
