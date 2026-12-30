import { create } from 'zustand';

// errors carry the server's code, shown with errorText from useLang
const request = async (url, options) => {
    const res = await fetch(url, options);
    const body = res.status === 204 ? null : await res.json().catch(() => null);

    if (!res.ok) throw new Error(body?.error || 'unknown');

    return body;
};

// Tracked apps as the server last sent them.
const useAppsStore = create((set, get) => ({
    apps: [],
    isLoaded: false,
    isRefreshing: false,
    error: '',

    load: async () => {
        // a new try shows as loading again
        if (!get().isLoaded) set({ error: '' });

        try {
            set({
                apps: await request('/api/apps'),
                isLoaded: true,
                error: '',
            });
        } catch (err) {
            set({ error: err.message });
        }
    },

    // reads the stores again right now
    refresh: async () => {
        set({ isRefreshing: true });

        try {
            set({
                apps: await request('/api/refresh', { method: 'POST' }),
                error: '',
            });
        } catch (err) {
            set({ error: err.message });
        } finally {
            set({ isRefreshing: false });
        }
    },

    // links: { ios, android, country, competitor }; throws so the dialog can show what's wrong
    add: async (links) => {
        await request('/api/apps', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(links),
        });

        await get().load();
    },

    // change: { category }, { note } or { handled }; review: one from getReviews
    mark: async ({ appId, store, id }, change) => {
        try {
            const saved = await request(`/api/apps/${appId}/reviews`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ store, id, ...change }),
            });

            const write = (app) => {
                const reviews = app.stores[store].reviews.map((review) =>
                    review.id === id ? { ...review, ...saved } : review
                );

                return {
                    ...app,
                    stores: {
                        ...app.stores,
                        [store]: { ...app.stores[store], reviews },
                    },
                };
            };

            set({
                apps: get().apps.map((app) =>
                    app.id === appId ? write(app) : app
                ),
                error: '',
            });

            return true;
        } catch (err) {
            set({ error: err.message });

            return false;
        }
    },

    // throws so the box can show what's wrong
    addKeyword: async (id, term) => {
        const keywords = await request(`/api/apps/${id}/keywords`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ term }),
        });

        set({
            apps: get().apps.map((app) =>
                app.id === id ? { ...app, keywords } : app
            ),
        });
    },

    removeKeyword: async (id, term) => {
        try {
            const keywords = await request(`/api/apps/${id}/keywords`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ term }),
            });

            set({
                apps: get().apps.map((app) =>
                    app.id === id ? { ...app, keywords } : app
                ),
                error: '',
            });
        } catch (err) {
            set({ error: err.message });
        }
    },

    // the category's top apps, read right now; throws so the dialog can show what's wrong
    readChart: async (id, store) => {
        const { points, chart } = await request(`/api/apps/${id}/charts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ store }),
        });

        set({
            apps: get().apps.map((app) =>
                app.id === id
                    ? { ...app, charts: { ...app.charts, [store]: points } }
                    : app
            ),
        });

        return chart;
    },

    remove: async (id) => {
        try {
            await request(`/api/apps/${id}`, { method: 'DELETE' });
            set({ apps: get().apps.filter((app) => app.id !== id), error: '' });

            return true;
        } catch (err) {
            set({ error: err.message });

            return false;
        }
    },
}));

export default useAppsStore;
