'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

// Components
import Modal from '@/components/Modal';
import Select from '@/components/Select';

// Hooks
import useLang from '@/hooks/useLang';

// Store
import useAppsStore from '@/store/useAppsStore';

// Utils
import { COUNTRIES, parseLink } from '@/lib/links';

// Styles
import Styles from '@/styles/dialog.module.scss';

const EMPTY = { ios: '', android: '', competitor: false };

// the country the browser is set to: tr-TR and tr are both Turkey
const getCountry = () => {
    const region = new Intl.Locale(navigator.language)
        .maximize()
        .region?.toLowerCase();

    return COUNTRIES.includes(region) ? region : 'us';
};

// label: next to the plus; without one it is only a plus
const AddAppDialog = ({ label }) => {
    const { lang, t, errorText } = useLang();
    const add = useAppsStore((state) => state.add);
    const [isOpen, setIsOpen] = useState(false);
    const [links, setLinks] = useState(EMPTY);
    const [error, setError] = useState('');
    const [isBusy, setIsBusy] = useState(false);

    const names = new Intl.DisplayNames([lang], { type: 'region' });
    const countries = COUNTRIES.map((value) => ({
        value,
        label: names.of(value.toUpperCase()),
    })).sort((a, b) => a.label.localeCompare(b.label, lang));
    const needsCountry = ['ios', 'android'].some((store) => {
        const link = parseLink(links[store]);

        return link && !link.country;
    });

    const handleOpen = () => {
        setLinks({ ...EMPTY, country: getCountry() });
        setError('');
        setIsOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const form = e.currentTarget;

        setIsBusy(true);
        setError('');

        try {
            await add(links);
            // closed by the browser, so the focus goes back to the button
            form.closest('dialog').close();
        } catch (err) {
            setError(err.message || 'unknown');
        } finally {
            setIsBusy(false);
        }
    };

    const renderField = (store, name, placeholder) => (
        <label className={Styles.field}>
            <span>{name}</span>
            <input
                type="url"
                placeholder={placeholder}
                value={links[store]}
                onChange={(e) =>
                    setLinks({ ...links, [store]: e.target.value })
                }
            />
        </label>
    );

    return (
        <>
            <button
                type="button"
                className="btnPrimary"
                onClick={handleOpen}
                aria-label={label ?? t.add.button}
            >
                <Plus size={18} aria-hidden="true" /> {label}
            </button>

            {isOpen && (
                <Modal title={t.add.title} onClose={() => setIsOpen(false)}>
                    <form className={Styles.form} onSubmit={handleSubmit}>
                        {renderField(
                            'ios',
                            t.add.ios,
                            'https://apps.apple.com/us/app/…/id123456789'
                        )}
                        {renderField(
                            'android',
                            t.add.android,
                            'https://play.google.com/store/apps/details?id=…'
                        )}
                        {needsCountry && (
                            <div className={Styles.country}>
                                <span>
                                    {t.add.country}
                                    <small>{t.add.countryHint}</small>
                                </span>
                                <Select
                                    label={t.add.country}
                                    value={links.country}
                                    options={countries}
                                    onChange={(country) =>
                                        setLinks({ ...links, country })
                                    }
                                />
                            </div>
                        )}
                        <label className={Styles.check}>
                            <input
                                type="checkbox"
                                checked={links.competitor}
                                onChange={(e) =>
                                    setLinks({
                                        ...links,
                                        competitor: e.target.checked,
                                    })
                                }
                            />
                            <span>
                                {t.add.competitor}
                                <small>{t.add.competitorHint}</small>
                            </span>
                        </label>
                        <p
                            className={error ? Styles.error : Styles.hint}
                            role={error ? 'alert' : undefined}
                        >
                            {error ? errorText(error) : t.add.hint}
                        </p>
                        <button
                            className="btnPrimary"
                            disabled={isBusy || !(links.ios || links.android)}
                        >
                            {isBusy ? t.add.busy : t.add.button}
                        </button>
                    </form>
                </Modal>
            )}
        </>
    );
};

export default AddAppDialog;
