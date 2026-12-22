// What a review can be filed under; the names are in src/i18n
export const CATEGORIES = ["bug", "speed", "request", "price", "support", "praise", "other"];

export const MAX_NOTE = 1000;

// The part of a request body that may be written on a review: { category?, note? }, null clears it. Null when it's not valid.
export function parseMark(body) {
  const mark = {};
  if (body.category !== undefined) {
    if (body.category !== null && !CATEGORIES.includes(body.category)) return null;
    mark.category = body.category;
  }
  if (body.note !== undefined) {
    if (body.note !== null && (typeof body.note !== "string" || body.note.length > MAX_NOTE)) return null;
    mark.note = body.note?.trim() || null;
  }
  return Object.keys(mark).length ? mark : null;
}
