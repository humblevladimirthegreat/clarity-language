import assert from "node:assert/strict";
import { test } from "node:test";
import { taggedQuote, withClaimQuotes } from "./quote-tags.js";

const SECTION = "First `-r`{data-form=a.b} here.\nA **bold\n`x`{data-form=c.d}** and `zowal` and `x`{data-form=e.f}.";

test("a quote takes the tags its section gives the same spans, and loses an old one", () => {
  assert.equal(taggedQuote(SECTION, "A **bold `x`** and `zowal` and `x`{data-form=old.one}."), "A **bold `x`{data-form=c.d}** and `zowal` and `x`{data-form=e.f}.");
  assert.equal(taggedQuote(SECTION, "Not `x` there."), undefined);
  // A section whose text changed gives its new tags.
  assert.equal(taggedQuote(SECTION.replace("a.b", "g.h"), "First `-r` here."), "First `-r`{data-form=g.h} here.");
  assert.equal(taggedQuote(SECTION, "First `-r` here."), "First `-r`{data-form=a.b} here.");
});

test("only the quotes of a file's claims are written", () => {
  const row = `{ anchor: "p.md#a", quote: "Say \`x\`." }`;
  const file = `export const F = { rows: [{ cite: ${row} }], claims: [{ cite: ${row}, works: "…" }] };\n`;
  const { source, changed } = withClaimQuotes("f.ts", file, (anchor, quote) => (anchor === "p.md#a" ? `${quote}!` : quote));
  assert.equal(changed, 1);
  assert.equal(source, file.replace(/(claims.*?)`x`\."/, '$1`x`.!"'));
});
