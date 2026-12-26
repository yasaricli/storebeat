// Store link -> { store, id, country }; null when it isn't one
export const parseLink = (link) => {
    let url;

    try {
        url = new URL(String(link).trim());
    } catch {
        return null;
    }

    if (
        url.hostname === 'apps.apple.com' ||
        url.hostname === 'itunes.apple.com'
    ) {
        const id = url.pathname.match(/\/id(\d+)\/?$/)?.[1];
        const country =
            url.pathname.match(/^\/([a-z]{2})\//i)?.[1].toLowerCase() ?? 'tr';

        return id ? { store: 'ios', id, country } : null;
    }

    if (
        url.hostname === 'play.google.com' &&
        url.pathname === '/store/apps/details'
    ) {
        const id = url.searchParams.get('id') ?? '';
        const gl = url.searchParams.get('gl') ?? '';

        return /^[a-z]\w*(\.\w+)+$/i.test(id)
            ? {
                  store: 'android',
                  id,
                  country: /^[a-z]{2}$/i.test(gl) ? gl.toLowerCase() : 'tr',
              }
            : null;
    }

    return null;
};
