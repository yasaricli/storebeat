import { useId } from "react";
import { RotateCcw, Settings2 } from "lucide-react";

// Components
import Select from "@/components/Select";

// Hooks
import useLang from "@/hooks/useLang";

// Styles
import Styles from "./styles.module.scss";

// The settings in a box's corner: the only one itself, or a button and the panel it opens; the browser closes it on Escape or a click elsewhere.
// fields: { setting: [default, choices] }; onChange gets every value, or nothing to go back to the defaults
const BoxSettings = ({ fields, title, values, onChange }) => {
  const { t } = useLang();
  const id = useId();
  const entries = Object.entries(fields);
  const changed = entries.some(([key, [start]]) => values[key] !== start);
  const nameOf = (key, choice) => {
    const texts = t.settings.choices[key];
    return typeof texts === "function" ? texts(Number(choice)) : texts[choice];
  };

  const fieldOf = ([key, [start, choices]], alone) => (
    <Select
      label={alone ? `${t.settings.names[key]}, ${title}` : t.settings.names[key]}
      value={values[key]}
      // a bare number says nothing without the name next to it
      options={choices.map((value) => ({ value, label: nameOf(key, value), short: alone && key === "limit" ? `${t.settings.names[key]}: ${nameOf(key, value)}` : undefined }))}
      onChange={(value) => onChange({ ...values, [key]: value })}
      active={alone && values[key] !== start}
    />
  );

  if (entries.length === 1) return <div className={Styles.single}>{fieldOf(entries[0], true)}</div>;

  return (
    <>
      <button type="button" className={Styles.button} popoverTarget={id} aria-label={t.settings.open(title)} title={t.settings.title} data-changed={changed || undefined}>
        <Settings2 size={17} aria-hidden="true" />
      </button>
      <div id={id} popover="auto" className={Styles.panel}>
        <h3>{t.settings.title}</h3>
        {entries.map((entry) => (
          <div key={entry[0]} className={Styles.field}>
            <span aria-hidden="true">{t.settings.names[entry[0]]}</span>
            {fieldOf(entry)}
          </div>
        ))}
        {changed && (
          <button type="button" className={Styles.reset} onClick={() => onChange()}>
            <RotateCcw size={14} aria-hidden="true" /> {t.settings.reset}
          </button>
        )}
      </div>
    </>
  );
};

export default BoxSettings;
