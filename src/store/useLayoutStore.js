import { create } from 'zustand';

const ORDERS = 'storebeat-layout';
const SETTINGS = 'storebeat-settings';

const read = (key) => {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? {};
    } catch {
        return {};
    }
};

// Where the boxes are and what is set on them, kept in this browser.
// orders: { page: [box ids] }, settings: { "page/box id": { setting: value } };
// pages are "home" and "app"
const useLayoutStore = create((set, get) => ({
    orders: {},
    settings: {},
    isEditing: false,

    load: () => set({ orders: read(ORDERS), settings: read(SETTINGS) }),
    setIsEditing: (isEditing) => set({ isEditing }),

    // no order: back to the default
    setOrder: (page, order) => {
        const orders = { ...get().orders, [page]: order };

        localStorage.setItem(ORDERS, JSON.stringify(orders));
        set({ orders });
    },

    // no values: back to the defaults
    setSettings: (box, values) => {
        const settings = { ...get().settings, [box]: values };

        localStorage.setItem(SETTINGS, JSON.stringify(settings));
        set({ settings });
    },
}));

export default useLayoutStore;
