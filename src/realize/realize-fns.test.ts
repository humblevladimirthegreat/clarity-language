import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { prefersNumberShorthand } from "../parse/morph-gloss-labels.js";
import { REPO_ROOT } from "../repo-paths.js";
import { REALIZE_FNS, type RealizeFn } from "./realize-fns.js";
import { preferRows } from "./rows.js";

/**
 * The functions of the `site` entries, by name: they live where a realizer file may not import them, so the test holds
 * them, and a rename fails `tsc` here.
 */
const SITE_FNS: Readonly<Record<string, RealizeFn>> = { prefersNumberShorthand };

/** Every `prefer.realize` a row gives, with the row that gives it. */
function realizeNames(): { row: string; realize: string }[] {
  return preferRows().flatMap((row) => (row.prefer.realize ? [{ row: row.id, realize: row.prefer.realize }] : []));
}

describe("realize-fns", () => {
  it("registers every realize a grammar row gives", () => {
    const unknown = realizeNames().filter((n) => !Object.hasOwn(REALIZE_FNS, n.realize));
    assert.deepEqual(unknown, [], unknown.map((n) => `${n.row}: realize ${n.realize} is not a key of REALIZE_FNS`).join("\n"));
  });

  it("holds no name that no row gives", () => {
    const given = new Set(realizeNames().map((n) => n.realize));
    const unnamed = Object.keys(REALIZE_FNS).filter((name) => !given.has(name));
    assert.deepEqual(unnamed, [], unnamed.map((name) => `${name}: no row gives it as realize`).join("\n"));
  });

  it("holds a function and a reason under every name", () => {
    const bad = Object.entries(REALIZE_FNS)
      .filter(([name, e]) => typeof (e.fn ?? SITE_FNS[name]) !== "function" || !e.why.trim() || (e.fn !== undefined) === (e.site !== undefined))
      .map(([name]) => name);
    assert.deepEqual(bad, []);
  });

  it("finds each site entry's function in its site file", () => {
    const missing = Object.entries(REALIZE_FNS)
      .filter(([, e]) => e.site !== undefined)
      .filter(([name, e]) => !SITE_FNS[name] || !new RegExp(`^export function ${name}\\b`, "m").test(readFileSync(join(REPO_ROOT, e.site!), "utf8")))
      .map(([name, e]) => `${name}: not an exported function of ${e.site}`);
    assert.deepEqual(missing, []);
  });
});
