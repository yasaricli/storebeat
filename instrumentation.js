const HOUR = 60 * 60 * 1000;

// Reads the stores every hour while the server runs, so history builds up even
// when nobody has the page open
export const register = async () => {
    if (process.env.NEXT_RUNTIME !== 'nodejs') return;

    const { refreshAll } = await import('./lib/apps.js');
    const { refreshRanks } = await import('./lib/ranks.js');
    const { sendDigest } = await import('./lib/digest.js');

    const run = () =>
        refreshAll()
            .then(refreshRanks)
            .then(sendDigest)
            .catch((err) => console.error('refresh failed:', err));

    run();
    setInterval(run, HOUR);
};
