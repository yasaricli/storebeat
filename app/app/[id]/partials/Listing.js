// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { diffLines } from "@/utils/shortcuts";

// Styles
import Styles from "../styles.module.scss";

// A change of the store page, with what was there before
const Listing = ({ change }) => {
  const { t } = useLang();
  if (change.field === "name") return t.history.renamed(change.from);
  if (change.field !== "description") return t.history.listing[change.field];
  const { removed, added } = diffLines(change.from, change.to);

  return (
    <details className={Styles.diff}>
      <summary>{t.history.listing.description}</summary>
      {removed.map((line, i) => (
        <del key={i}>{line}</del>
      ))}
      {added.map((line, i) => (
        <ins key={i}>{line}</ins>
      ))}
    </details>
  );
};

export default Listing;
