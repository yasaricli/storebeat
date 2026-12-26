import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// system, light or dark. app/layout.js reads the saved one before the first paint
const useThemeStore = create(
    persist(
        (set) => ({
            theme: 'system',

            setTheme: (theme) => {
                document.documentElement.dataset.theme = theme;
                set({ theme });
            },
        }),
        { name: 'storebeat-theme', skipHydration: true }
    )
);

export default useThemeStore;
