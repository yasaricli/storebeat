import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';

// shortcut: one JSON file, one server process; move to MongoDB for several
// processes or users
const FILE = 'data/apps.json';
const DIGEST_FILE = 'data/digest.json';

const read = async (file, fallback) => {
    try {
        return JSON.parse(await readFile(file, 'utf8'));
    } catch (err) {
        if (err.code === 'ENOENT') return fallback;

        throw err;
    }
};

const write = async (file, data) => {
    await mkdir('data', { recursive: true });
    // an interrupted write must not corrupt the real file
    await writeFile(`${file}.tmp`, JSON.stringify(data));
    await rename(`${file}.tmp`, file);
};

export const readApps = () => read(FILE, []);

// { sentAt }: when the last weekly summary went out
export const readDigest = () => read(DIGEST_FILE, {});
export const writeDigest = (digest) => write(DIGEST_FILE, digest);

// Writes run one after another; the queue is on globalThis because Next can
// load this module more than once
export const updateApps = (change) => {
    const run = (globalThis.__storebeatWrite ?? Promise.resolve()).then(
        async () => {
            const apps = await readApps();
            const result = change(apps);

            await write(FILE, apps);

            return result;
        }
    );

    globalThis.__storebeatWrite = run.catch(() => {});

    return run;
};
