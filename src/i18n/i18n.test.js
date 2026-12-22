import assert from "node:assert/strict";
import { LANGS, pickLang } from "./index.js";

// every language has the same texts, and the same ones take values
const shape = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "object" ? shape(v) : typeof v]));
assert.deepEqual(shape(LANGS.tr.t), shape(LANGS.en.t));
assert.deepEqual(shape(LANGS.de.t), shape(LANGS.en.t));

assert.equal(pickLang(["fr-FR", "de-AT", "en"]), "de");
assert.equal(pickLang(["TR"]), "tr");
assert.equal(pickLang(["fr"]), "en");
assert.equal(pickLang([]), "en");

assert.equal(LANGS.tr.fmtScore(3.5), "3,5");
assert.equal(LANGS.en.fmtScore(null), "–");
assert.equal(LANGS.tr.fmtPercent(0.35), "%35");
assert.equal(LANGS.en.fmtSigned(42), "+42");
assert.equal(LANGS.tr.timeAgo(Date.now()), "az önce");
assert.equal(LANGS.de.errorText("no such code"), LANGS.de.t.errors.unknown);

console.log("i18n ok");
