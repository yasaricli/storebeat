// Utils
import { refreshAll } from '@/lib/apps';
import { readApps } from '@/lib/db';

export const POST = async () => {
    await refreshAll();

    return Response.json(await readApps());
};
