import assert from "node:assert/strict";
import { chartOf } from "./chart.js";

const page = (segments) => `<html><script type="application/json" id="serialized-server-data">${JSON.stringify({ data: [{ data: { segments } }] })}</script></html>`;
const free = { chart: "top-free", shelves: [{ items: [{ adamId: "1" }, { adamId: "2" }] }], nextPage: { remainingContent: [{ id: "3" }] } };
const paid = { chart: "top-paid", shelves: [{ items: [{ adamId: "9" }] }], nextPage: null };

assert.deepEqual(chartOf(page([free, paid]), "top-free"), ["1", "2", "3"]);
assert.deepEqual(chartOf(page([free, paid]), "top-paid"), ["9"]);

assert.throws(() => chartOf(page([free]), "top-paid"));
assert.throws(() => chartOf("<html></html>", "top-free"));

console.log("chart ok");
