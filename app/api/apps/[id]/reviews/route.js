// Utils
import { markReview } from '@/lib/apps';
import { parseMark } from '@/lib/marks';

// { store, id, category?, note? }: files a review or puts a note on it
export const PATCH = async (req, { params }) => {
    const { id } = await params;
    const body = (await req.json().catch(() => null)) ?? {};
    const mark = parseMark(body);

    if (!mark) return Response.json({ error: 'invalid_mark' }, { status: 400 });
    if (!(await markReview(id, body.store, body.id, mark))) {
        return Response.json({ error: 'review_not_found' }, { status: 404 });
    }

    return Response.json(mark);
};
