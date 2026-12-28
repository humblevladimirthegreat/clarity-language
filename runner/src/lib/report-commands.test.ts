import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { commandPattern } from "./report-commands.ts";

const finds = (entries: string[], command: string): boolean => new RegExp(commandPattern(entries)).test(command);

describe("report-commands", () => {
  it("finds an npm script by its whole name, and a script file by its path, with the words that must follow", () => {
    for (const command of ["npm run rows", "npm run -s rows -- --all"]) assert.ok(finds(["rows"], command), command);
    for (const command of ["npm run rows:all", "npm run rows-all", "npm run -s other"]) assert.ok(!finds(["rows"], command), command);
    for (const command of ["node tools/find.mjs x", "npx --no-install tsx /w/tools/find.mjs", "tsx tools/find.mjs"]) assert.ok(finds(["tools/find.mjs"], command), command);
    assert.ok(!finds(["tools/find.mjs"], "node tools/findXmjs"), "a dot is a dot");
    assert.ok(finds(["query -- show"], "npm run query -- show a"));
    assert.ok(!finds(["query -- show"], "npm run query -- edit a"));
    assert.ok(!finds([], ""), "no entry, no match");
  });
});
