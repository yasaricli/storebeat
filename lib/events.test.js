import assert from "node:assert/strict";
import { messageFor } from "./events.js";
import { notify } from "./notify.js";

const review = (id, score, date = "2026-12-22T10:00:00Z") => ({ id, score, date, author: "Ada", title: "", text: "It <!channel> crashes" });
const prev = { version: "1.0", reviews: [review("old", 1)] };
const next = { name: "App", url: "https://x", version: "1.0", checkedAt: "2026-12-23T00:00:00Z", reviews: [review("old", 1)] };

assert.equal(messageFor("ios", prev, next), null);
assert.equal(messageFor("ios", prev, { ...next, reviews: [review("good", 5), review("missed", 1, "2026-01-01T00:00:00Z")] }), null);
assert.match(messageFor("ios", prev, { ...next, version: "1.1" }), /App on App Store[\s\S]*1\.1 is live \(was 1\.0\)/);
assert.match(messageFor("android", prev, { ...next, reviews: [review("new", 2)] }), /★★☆☆☆ Ada: It/);
assert.match(messageFor("ios", prev, { ...next, reviews: Array.from({ length: 7 }, (_, i) => review(`n${i}`, 1)) }), /and 2 more/);

// goes to the channels that are set up, and a failing one doesn't throw
const sent = [];
globalThis.fetch = async (url, { body }) => {
  sent.push([url, JSON.parse(body)]);
  return { ok: false, status: 500 };
};
console.error = () => {};
for (const key of ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID", "SLACK_WEBHOOK_URL"]) delete process.env[key];
await notify("hi");
assert.equal(sent.length, 0);
Object.assign(process.env, { TELEGRAM_BOT_TOKEN: "t", TELEGRAM_CHAT_ID: "7", SLACK_WEBHOOK_URL: "https://slack" });
await notify("<!channel>");
assert.deepEqual(sent, [
  ["https://api.telegram.org/bott/sendMessage", { chat_id: "7", text: "<!channel>" }],
  ["https://slack", { text: "&lt;!channel&gt;" }],
]);

console.log("events ok");
