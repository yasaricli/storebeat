// Utils
import { fetchLatestTag, getNewer } from '@/lib/update';
import { version } from '../../../package.json';

// { latest }: the version to update to, null when this is the newest
export const GET = async () => {
    try {
        return Response.json({
            latest: getNewer(await fetchLatestTag(), version),
        });
    } catch (err) {
        console.error('new version not checked:', err.message);

        return Response.json({ latest: null });
    }
};
