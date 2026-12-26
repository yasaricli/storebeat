const post = async (name, url, body) => {
    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(15000),
        });

        if (!res.ok) throw new Error(`answered ${res.status}`);
    } catch (err) {
        // never log the url: it carries the token. shortcut: a failed message
        // is not retried
        console.error(`${name} message not sent:`, err.message);
    }
};

// Sends to every channel set up in .env; does nothing when there is none
export const notify = async (text) => {
    const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, SLACK_WEBHOOK_URL } =
        process.env;

    await Promise.all([
        TELEGRAM_BOT_TOKEN &&
            TELEGRAM_CHAT_ID &&
            post(
                'Telegram',
                `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
                { chat_id: TELEGRAM_CHAT_ID, text }
            ),
        // escaped so a review can't ping the channel with <!channel>
        SLACK_WEBHOOK_URL &&
            post('Slack', SLACK_WEBHOOK_URL, {
                text: text
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;'),
            }),
    ]);
};
