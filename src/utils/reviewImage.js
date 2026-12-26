// The text in lines that fit; a word too long for a line is cut. fits: tells
// whether a text fits on one line
export const wrapLines = (text, fits) => {
    return text.split('\n').flatMap((paragraph) => {
        const lines = [''];

        for (const word of paragraph.trim().split(/\s+/)) {
            const longer = `${lines.at(-1)} ${word}`.trim();

            if (fits(longer)) {
                lines[lines.length - 1] = longer;

                continue;
            }

            if (lines.at(-1)) lines.push('');

            for (const char of word) {
                if (lines.at(-1) && !fits(lines.at(-1) + char)) lines.push('');

                lines[lines.length - 1] += char;
            }
        }

        return lines;
    });
};

// The text, or as much of it as fits on one line
export const cutLine = (text, fits) => {
    if (fits(text)) return text;

    const chars = [...text];

    while (chars.length && !fits(`${chars.join('').trimEnd()}…`)) chars.pop();

    return `${chars.join('').trimEnd()}…`;
};

const WIDTH = 1080;
const MARGIN = 40;
const LEFT = 104;
const INNER = WIDTH - 2 * LEFT;
const ICON = 88;
const LINE = 54;

// Draws a review as a picture 1080 pixels wide and as tall as its text needs,
// in the page's colors.
// icon: the app's, loaded, or nothing; logo: the store's as an svg path of 24
// by 24; about: the line under the author
export const drawReview = (
    canvas,
    { review, icon, logo, storeName, about }
) => {
    const ctx = canvas.getContext('2d');
    const style = getComputedStyle(document.documentElement);
    const color = (name) => style.getPropertyValue(`--${name}`);
    const family = getComputedStyle(document.body).fontFamily;
    const font = (weight, size) => (ctx.font = `${weight} ${size}px ${family}`);

    const wrap = (text) =>
        text
            ? wrapLines(text, (line) => ctx.measureText(line).width <= INNER)
            : [];

    font(650, 40);

    const title = wrap(review.title);

    font(450, 36);

    const text = wrap(review.text);

    const starsY = MARGIN + 64 + ICON + 44;
    const titleY = starsY + 60 + 28;
    const textY = titleY + title.length * LINE + (title.length && 10);
    const footY = textY + text.length * LINE + 36;

    canvas.width = WIDTH;
    canvas.height = footY + 104 + 48 + MARGIN;

    // setting the size cleared the canvas and its settings
    ctx.textBaseline = 'top';

    const write = (content, x, y, name) => {
        ctx.fillStyle = color(name);
        ctx.fillText(content, x, y);
    };

    const cut = (content, width) =>
        cutLine(content, (line) => ctx.measureText(line).width <= width);

    ctx.fillStyle = color('bg');
    ctx.fillRect(0, 0, WIDTH, canvas.height);
    ctx.fillStyle = color('card');
    ctx.beginPath();

    ctx.roundRect(
        MARGIN,
        MARGIN,
        WIDTH - 2 * MARGIN,
        canvas.height - 2 * MARGIN,
        40
    );

    ctx.fill();

    const top = MARGIN + 64;
    const nameX = icon ? LEFT + ICON + 24 : LEFT;

    if (icon) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(LEFT, top, ICON, ICON, 20);
        ctx.clip();
        ctx.drawImage(icon, LEFT, top, ICON, ICON);
        ctx.restore();
    }

    font(650, 38);
    write(cut(review.app, WIDTH - LEFT - nameX), nameX, top + 2, 'text');
    ctx.save();
    ctx.translate(nameX, top + 54);
    ctx.scale(28 / 24, 28 / 24);
    ctx.fillStyle = color(review.store);
    ctx.fill(new Path2D(logo));
    ctx.restore();
    font(450, 28);
    write(storeName, nameX + 40, top + 53, 'text-2');

    font(450, 56);

    const star = ctx.measureText('★').width + 4;

    [1, 2, 3, 4, 5].forEach((score) =>
        write(
            '★',
            LEFT + (score - 1) * star,
            starsY,
            score <= review.score ? 'star' : 'line'
        )
    );

    font(650, 40);
    title.forEach((line, index) =>
        write(line, LEFT, titleY + index * LINE, 'text')
    );
    font(450, 36);
    text.forEach((line, index) =>
        write(line, LEFT, textY + index * LINE, 'text')
    );

    ctx.fillStyle = color('line');
    ctx.fillRect(LEFT, footY, INNER, 2);
    font(650, 32);
    write(cut(review.author ?? '', INNER), LEFT, footY + 30, 'text');
    font(450, 28);
    write(cut(about, INNER), LEFT, footY + 76, 'text-2');
};
