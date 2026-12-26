import { create } from 'zustand';

// Utils
import { LANGS, pickLang } from '@/i18n';

const KEY = 'storebeat-lang';

// lang is null until the browser tells which one it is, so nothing shows in the
// wrong language first
const useLangStore = create((set) => ({
    lang: null,

    // the language picked earlier, or the browser's
    detect: () => {
        const saved = localStorage.getItem(KEY);

        set({
            lang: Object.hasOwn(LANGS, saved ?? '')
                ? saved
                : pickLang(navigator.languages),
        });
    },

    setLang: (lang) => {
        localStorage.setItem(KEY, lang);
        set({ lang });
    },
}));

export default useLangStore;
