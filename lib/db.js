import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';

// shortcut: one JSON file, one server process; move to MongoDB for several
// processes or users
const FILE = 'data/apps.json';

export const readApps = async () => {
    try {
        return JSON.parse(await readFile(FILE, 'utf8'));
    } catch (err) {
        if (err.code === 'ENOENT') return [];

        throw err;
    }
};

// Writes run one after another; the queue is on globalThis because Next can
// load this module more than once
export const updateApps = (change) => {
    const run = (globalThis.__storebeatWrite ?? Promise.resolve()).then(
        async () => {
            const apps = await readApps();
            const result = change(apps);

            await mkdir('data', { recursive: true });
            // an interrupted write must not corrupt the real file
            await writeFile(`${FILE}.tmp`, JSON.stringify(apps));
            await rename(`${FILE}.tmp`, FILE);

            return result;
        }
    );

    globalThis.__storebeatWrite = run.catch(() => {});

    return run;
};
