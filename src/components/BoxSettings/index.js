import { useId } from "react";
import { RotateCcw, Settings2 } from "lucide-react";

// Components
import Select from "@/components/Select";

// Hooks
import useLang from "@/hooks/useLang";

// Utils
import { SETTINGS } from "@/utils/settings";

// Styles
import Styles from "./styles.module.scss";

// The settings button in a box's corner and the panel it opens; the browser closes it on Escape or a click elsewhere.
// kind: which settings (src/utils/settings.js); onChange gets every value, or nothing to go back to the defaults
const BoxSettings = ({ kind, title, values, onChange }) => {
  const { t } = useLang();
  const id = useId();
  const fields = Object.entries(SETTINGS[kind]);
  const changed = fields.some(([key, [start]]) => values[key] !== start);
  const nameOf = (key, choice) => {
    const texts = t.settings.choices[key];
    return typeof texts === "function" ? texts(Number(choice)) : texts[choice];
  };

  return (
    <>
      <button type="button" className={Styles.button} popoverTarget={id} aria-label={t.settings.open(title)} title={t.settings.title} data-changed={changed || undefined}>
        <Settings2 size={17} aria-hidden="true" />
      </button>
      <div id={id} popover="auto" className={Styles.panel}>
        <h3>{t.settings.title}</h3>
        {fields.map(([key, [, choices]]) => (
          <div key={key} className={Styles.field}>
            <span aria-hidden="true">{t.settings.names[key]}</span>
            <Select label={t.settings.names[key]} value={values[key]} options={choices.map((value) => ({ value, label: nameOf(key, value) }))} onChange={(value) => onChange({ ...values, [key]: value })} />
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
