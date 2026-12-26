// Utils
import { addApp } from '@/lib/apps';
import { readApps } from '@/lib/db';
import { parseLink } from '@/lib/links';

export const dynamic = 'force-dynamic';

export const GET = async () => Response.json(await readApps());

// { ios?, android?, competitor? }: store links, at least one
export const POST = async (req) => {
    const body = (await req.json().catch(() => null)) ?? {};
    const links = [];

    for (const store of ['ios', 'android']) {
        if (!body[store]) continue;

        const link = parseLink(body[store]);

        if (link?.store !== store) {
            return Response.json(
                { error: `invalid_${store}` },
                { status: 400 }
            );
        }

        links.push(link);
    }

    if (!links.length) {
        return Response.json({ error: 'no_link' }, { status: 400 });
    }

    try {
        return Response.json(
            { id: await addApp(links, body.competitor === true) },
            { status: 201 }
        );
    } catch (err) {
        console.error('app not added:', err);

        return Response.json({ error: err.message }, { status: 422 });
    }
};
