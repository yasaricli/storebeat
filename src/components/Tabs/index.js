import { useEffect, useRef } from "react";

// Styles
import Styles from "./styles.module.scss";

// One choice out of a row of them. options: [{ value, label, Icon?, count? }]; wrap: more rows on wide screens instead of scrolling
const Tabs = ({ label, value, options, onChange, wrap }) => {
  const list = useRef();

  // the chosen one may be out of sight; scrollIntoView would move the page as well
  useEffect(() => {
    const { offsetLeft, offsetWidth } = list.current.querySelector("[aria-pressed='true']");
    list.current.scrollLeft = offsetLeft - (list.current.clientWidth - offsetWidth) / 2;
  }, [value]);

  return (
    <div ref={list} className={Styles.tabs} data-wrap={wrap || undefined} role="group" aria-label={label}>
      {options.map(({ value: key, label: text, Icon, count }) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>
          {Icon && <Icon size={15} aria-hidden="true" />}
          {text} {Number.isInteger(count) && <span>{count}</span>}
        </button>
      ))}
    </div>
  );
};

export default Tabs;
