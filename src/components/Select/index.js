import { Check, ChevronDown } from "lucide-react";

// Styles
import Styles from "./styles.module.scss";

// A real <select>, so keyboard, screen readers and phones work as usual. Chrome and Edge also draw the styled menu
// (appearance: base-select); other browsers keep the same box and open their own menu.
// options: [{ value, label, icon?, short? }], values are strings, short: shown in the closed box instead of the label; active: marks the box, for a filter that is on
const Select = ({ label, value, options, onChange, active }) => {
  const current = options.find((o) => o.value === value);

  return (
    <span className={Styles.wrap}>
      <select className={Styles.select} value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} data-set={active || undefined}>
        <button type="button">
          {current.icon}
          {current.short ?? current.label}
        </button>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.icon}
            <span>{o.label}</span>
            <Check size={16} className={Styles.check} aria-hidden="true" />
          </option>
        ))}
      </select>
      <ChevronDown size={16} className={Styles.arrow} aria-hidden="true" />
    </span>
  );
};

export default Select;
