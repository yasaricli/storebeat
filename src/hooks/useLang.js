// Store
import useLangStore from "@/store/useLangStore";

// Utils
import { LANGS } from "@/i18n";

// { t, fmtDate, … } in the current language
const useLang = () => LANGS[useLangStore((state) => state.lang) ?? "en"];

export default useLang;
