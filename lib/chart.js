// The ids of a category chart ("top-free", "top-paid") from its App Store page:
// the first ones are shown, the rest wait in nextPage.
// Throws when the page looks different, so a change at Apple isn't saved as
// "not in the chart"
export const parseChart = (html, chart) => {
    const [, json] =
        html.match(
            /<script[^>]*id="serialized-server-data"[^>]*>([\s\S]*?)<\/script>/
        ) ?? [];
    const segment =
        json &&
        JSON.parse(json).data?.[0]?.data?.segments?.find(
            (item) => item.chart === chart
        );
    const shown =
        segment?.shelves?.flatMap((shelf) =>
            shelf.items.map((app) => app.adamId)
        ) ?? [];

    if (!shown.length) {
        throw new Error(`App Store page without a ${chart} chart`);
    }

    return [
        ...shown,
        ...(segment.nextPage?.remainingContent ?? []).map((app) => app.id),
    ];
};
