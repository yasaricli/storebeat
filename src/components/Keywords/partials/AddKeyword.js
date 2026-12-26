import { useState } from 'react';
import { Plus } from 'lucide-react';

// Hooks
import useLang from '@/hooks/useLang';

// Store
import useAppsStore from '@/store/useAppsStore';

// Styles
import Styles from '../styles.module.scss';

const AddKeyword = ({ appId }) => {
    const { t, errorText } = useLang();
    const addKeyword = useAppsStore((state) => state.addKeyword);
    const [term, setTerm] = useState('');
    const [error, setError] = useState('');
    const [isBusy, setIsBusy] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsBusy(true);
        setError('');

        try {
            await addKeyword(appId, term);
            setTerm('');
        } catch (err) {
            setError(err.message || 'unknown');
        } finally {
            setIsBusy(false);
        }
    };

    return (
        <>
            <form className={Styles.form} onSubmit={handleSubmit}>
                <input
                    value={term}
                    onChange={(e) => setTerm(e.target.value)}
                    maxLength={60}
                    placeholder={t.keywords.placeholder}
                    aria-label={t.keywords.keyword}
                />
                <button className="btn" disabled={isBusy || !term.trim()}>
                    <Plus size={16} aria-hidden="true" />{' '}
                    {isBusy ? t.keywords.busy : t.keywords.add}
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
