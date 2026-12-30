const RELEASE_URL =
    'https://api.github.com/repos/yasaricli/storebeat/releases/latest';
const CACHE_SECONDS = 6 * 60 * 60;

// The version of a release tag when it is newer than the running one, else null
export const getNewer = (tag, version) => {
    const latest = /^v?(\d+\.\d+\.\d+)$/.exec(tag)?.[1];

    return latest?.localeCompare(version, 'en', { numeric: true }) > 0
        ? latest
        : null;
};

export const fetchLatestTag = async () => {
    const res = await fetch(RELEASE_URL, {
        next: { revalidate: CACHE_SECONDS },
        signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);

    return (await res.json()).tag_name;
};
