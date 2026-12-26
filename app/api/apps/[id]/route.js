// Utils
import { removeApp } from '@/lib/apps';

export const DELETE = async (_req, { params }) => {
    const { id } = await params;

    if (!(await removeApp(id))) {
        return Response.json({ error: 'app_not_found' }, { status: 404 });
    }

    return new Response(null, { status: 204 });
};
