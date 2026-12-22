import { useState } from "react";
import { Plus } from "lucide-react";

// Hooks
import useLang from "@/hooks/useLang";

// Store
import useAppsStore from "@/store/useAppsStore";

// Styles
import Styles from "../styles.module.scss";

const AddKeyword = ({ appId }) => {
  const { t, errorText } = useLang();
  const addKeyword = useAppsStore((state) => state.addKeyword);
  const [term, setTerm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await addKeyword(appId, term);
      setTerm("");
    } catch (err) {
      setError(err.message || "unknown");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <form className={Styles.form} onSubmit={submit}>
        <input value={term} onChange={(e) => setTerm(e.target.value)} maxLength={60} placeholder={t.keywords.placeholder} aria-label={t.keywords.keyword} />
        <button className="btn" disabled={busy || !term.trim()}>
          <Plus size={16} aria-hidden="true" /> {busy ? t.keywords.busy : t.keywords.add}
        </button>
      </form>
      {error && (
        <p className={Styles.error} role="alert">
          {errorText(error)}
        </p>
      )}
    </>
  );
};

export default AddKeyword;
