// Utils
import { parseKeyword } from '@/lib/keywords';
import { addKeyword, removeKeyword } from '@/lib/ranks';

const parseTerm = async (req) =>
    parseKeyword((await req.json().catch(() => null))?.term);

// { term }; both answer with the app's keywords
export const POST = async (req, { params }) => {
    const { id } = await params;
    const term = await parseTerm(req);

    if (!term) {
        return Response.json({ error: 'invalid_keyword' }, { status: 400 });
    }

    try {
        return Response.json(await addKeyword(id, term), { status: 201 });
    } catch (err) {
        console.error('keyword not added:', err);

        return Response.json({ error: err.message }, { status: 422 });
    }
};

export const DELETE = async (req, { params }) => {
    const { id } = await params;
    const keywords = await removeKeyword(id, await parseTerm(req));

    return keywords
        ? Response.json(keywords)
        : Response.json({ error: 'keyword_not_found' }, { status: 404 });
};
