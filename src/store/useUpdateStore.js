import { create } from 'zustand';

// The newer version of Storebeat, null while there is none
const useUpdateStore = create((set) => ({
    latest: null,

    // nothing depends on it, so a failed check just shows nothing
    check: async () => {
        const res = await fetch('/api/update').catch(() => null);

        if (res?.ok) set(await res.json());
    },
}));

export default useUpdateStore;
