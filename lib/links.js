// Countries with an App Store, to pick from when a link doesn't name one
export const COUNTRIES =
    'ae af ag ai al am ao ar at au az ba bb be bf bg bh bj bm bn bo br bs bt bw by bz ca cd cg ch ci cl cm cn co cr cv cy cz de dk dm do dz ec ee eg es fi fj fm fr ga gb gd ge gh gm gr gt gw gy hk hn hr hu id ie il in iq is it jm jo jp ke kg kh kn kr kw ky kz la lb lc lk lr lt lu lv ly ma md me mg mk ml mm mn mo mr ms mt mu mv mw mx my mz na ne ng ni nl no np nr nz om pa pe pg ph pk pl pt pw py qa ro rs ru rw sa sb sc se sg si sk sl sn sr st sv sz tc td th tj tm tn to tr tt tw tz ua ug us uy uz vc ve vg vn vu xk ye za zm zw'.split(
        ' '
    );

// Store link -> { store, id, country }; null when it isn't one. country is
// missing when the link doesn't name it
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
        const country = url.pathname
            .match(/^\/([a-z]{2})\//i)?.[1]
            .toLowerCase();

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
                  country: gl.match(/^[a-z]{2}$/i)?.[0].toLowerCase(),
              }
            : null;
    }

    return null;
};
