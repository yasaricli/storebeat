// Utils
import { readChart } from '@/lib/ranks';

// { store }; answers with the category's top apps and the app's own places
export const POST = async (req, { params }) => {
    const { id } = await params;
    const { store } = (await req.json().catch(() => null)) ?? {};

    try {
        return Response.json(await readChart(id, store));
    } catch (err) {
        return Response.json(
            { error: err.message },
            { status: err.message === 'app_not_found' ? 404 : 502 }
        );
    }
};
