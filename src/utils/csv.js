// A cell starting with one of these would run as a formula in Excel and Sheets;
// reviews are written by strangers
const cell = (value) => {
    const text = String(value ?? '');

    return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
};

// rows: arrays of values, the first one holds the titles. The mark in front
// makes Excel read it as UTF-8
export const toCsv = (rows) =>
    `\uFEFF${rows.map((row) => row.map(cell).join(',')).join('\r\n')}`;
