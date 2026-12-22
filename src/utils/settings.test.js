import assert from "node:assert/strict";
import { LANGS } from "../i18n/index.js";
import { SETTINGS, settingsOf } from "./settings.js";

assert.deepEqual(settingsOf("changes"), { days: "7" });
assert.deepEqual(settingsOf("attention", { days: "90", show: "gone" }), { show: "bad", days: "90", limit: "5" });

// every setting and choice has a name in every language
for (const { t } of Object.values(LANGS)) {
  for (const fields of Object.values(SETTINGS)) {
    for (const [key, [start, choices]] of Object.entries(fields)) {
      assert.ok(choices.includes(start));
      assert.ok(t.settings.names[key], key);
      const texts = t.settings.choices[key];
      for (const c of choices) assert.ok(typeof texts === "function" ? texts(Number(c)) : texts[c], `${key} ${c}`);
    }
  }
}

console.log("settings ok");
