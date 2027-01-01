import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

// @ts-expect-error: a plain .mjs module with no type declarations
import { notes as summaryLineNotes } from "./summary-notes.mjs";
import { ab } from "../../src/ageben-marks.js";

describe("summary-notes: an agent summary edited by hand", () => {
  it("names the grammar file that owns a summary sentence edited by hand on a stage page", () => {
    const root = mkdtempSync(join(tmpdir(), "summary-notes-"));
    try {
      for (const dir of ["docs/grammar/beginner", "src/grammar/hooks"]) mkdirSync(join(root, dir), { recursive: true });
      const page = "docs/grammar/beginner/ends.md";
      const text = ab('# Ends\n\n### Ends {#ends}\n<!-- Agent summary: A \\"stop\\" ends it. `-l` closes. -->\n\nProse.\n', "-l").replaceAll('\\"', '"');
      for (const p of [page, "docs/grammar/say-ends.md"]) writeFileSync(join(root, p), text);
      writeFileSync(join(root, "src/grammar/a.ts"), 'agentText: [{ anchor: "ends.md#ends", says: "A \\"stop\\" ends it." }]');
      writeFileSync(join(root, "src/grammar/hooks/b.ts"), ab('texts: [{ anchor: "ends.md#ends", says: "`-l` closes.", kind: "noise", why: "a cue" }]', "-l"));
      const notes = (tool_name: string, tool_input: object, path = page): string[] => summaryLineNotes({ root, edits: [path], runs: [] }, { tool_name, tool_input });
      const stop = notes("Edit", { old_string: '"stop" ends', new_string: "stop ends" });
      assert.match(stop.join(), /states it, in src\/grammar\/a\.ts\. Then run `npm run grammar-rows -- --render --write ends\.md`/);
      assert.match(notes("Write", { content: text.replace("closes", "shuts") }).join(), /states it, in src\/grammar\/hooks\/b\.ts\./);
      assert.match(notes("MultiEdit", { edits: [{ old_string: "closes. -->", new_string: "closes. More. -->" }] }).join(), /in src\/grammar\/a\.ts or src\/grammar\/hooks\/b\.ts\./);
      assert.match(notes("Bash", { command: `sed -i 's/Agent summary: A/Agent summary: The/' ${page}` }).join(), /--summaries ends\.md` lists each/);
      assert.deepEqual(notes("Edit", { old_string: "Prose.", new_string: "Text." }), [], "prose is edited on the page");
      assert.deepEqual(notes("Edit", { old_string: "closes", new_string: "shuts" }, "docs/grammar/say-ends.md"), [], "a recipe page's summary is written by hand");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
