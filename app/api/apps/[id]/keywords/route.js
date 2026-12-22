import { parseKeyword } from "@/lib/keywords";
import { addKeyword, removeKeyword } from "@/lib/ranks";

const termOf = async (req) => parseKeyword((await req.json().catch(() => null))?.term);

// { term }; both answer with the app's keywords
export async function POST(req, { params }) {
  const { id } = await params;
  const term = await termOf(req);
  if (!term) return Response.json({ error: "invalid_keyword" }, { status: 400 });
  try {
    return Response.json(await addKeyword(id, term), { status: 201 });
  } catch (err) {
    console.error("keyword not added:", err);
    return Response.json({ error: err.message }, { status: 422 });
  }
}

export async function DELETE(req, { params }) {
  const { id } = await params;
  const keywords = await removeKeyword(id, await termOf(req));
  return keywords ? Response.json(keywords) : Response.json({ error: "keyword_not_found" }, { status: 404 });
}
