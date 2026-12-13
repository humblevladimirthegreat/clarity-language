// The sidebar JSON merge driver: mergeSidebar on texts, the driver script's one run on three files, and git's text
// merge as the fallback (recorded git, git-scenes/sidebar.ts).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { replay } from "../lib/git-replay.ts";
import { BASE, item, NOT_JSON, SCENES, sidebar, text, unit } from "../lib/git-scenes/sidebar.ts";
import { mergeSidebar } from "./sidebar.ts";

describe("sidebar mergeSidebar", () => {
  it("keeps both items added after the same item, ours first", () => {
    const ours = sidebar([unit("First words", "phonology", "o1", "words", "sentences"), unit("Second", "s1", "s2")]);
    const theirs = sidebar([unit("First words", "phonology", "t1", "words", "sentences"), unit("Second", "s1", "s2")]);
    const want = sidebar([unit("First words", "phonology", "o1", "t1", "words", "sentences"), unit("Second", "s1", "s2")]);
    assert.deepEqual(mergeSidebar(text(BASE), text(ours), text(theirs)), { text: text(want), conflict: false });
  });

  it("applies one side's move and drop beside the other's add, and merges an item's text like a cell", () => {
    const ours = sidebar([unit("First words", "words", "phonology", "sentences"), unit("Second", "s2")]);
    const theirs = structuredClone(BASE);
    theirs.beginnerUnits[0]!.items.push(item("t1"));
    theirs.beginnerUnits[1]!.items[1]!.text = "Second two";
    const want = sidebar([unit("First words", "words", "phonology", "sentences", "t1"), unit("Second", "s2")]);
    // Ours dropped s1 and theirs left it; theirs renamed s2, which ours left in place.
    want.beginnerUnits[1]!.items[0]!.text = "Second two";
    assert.deepEqual(mergeSidebar(text(BASE), text(ours), text(theirs)), { text: text(want), conflict: false });
  });

  it("conflicts on an item moved to different places, around its lines only", () => {
    const ours = sidebar([unit("First words", "words", "phonology", "sentences"), unit("Second", "s1", "s2")]);
    const theirs = sidebar([unit("First words", "words", "sentences", "phonology"), unit("Second", "s1", "s2")]);
    const merged = mergeSidebar(text(BASE), text(ours), text(theirs));
    assert.equal(merged?.conflict, true);
    const phonology = ['        {', '          "text": "PHONOLOGY",', '          "link": "/phonology"', '        },'];
    const lines = merged!.text.split("\n");
    const at = lines.indexOf("<<<<<<< ours");
    assert.deepEqual(lines.slice(at - 4, at + 12), [
      '        {', '          "text": "WORDS",', '          "link": "/words"', '        },',
      "<<<<<<< ours", ...phonology, "=======", ">>>>>>> theirs",
      '        {', '          "text": "SENTENCES",', '          "link": "/sentences"', '        },',
      "<<<<<<< ours",
    ]);
    assert.deepEqual(lines.slice(at + 12, at + 18), ["=======", ...phonology.slice(0, 3), '        }', ">>>>>>> theirs"]);
    assert.equal(lines.filter((l) => l.startsWith("<<<<<<<")).length, 2);
  });

  it("conflicts on an item's text changed differently, and on an item changed on one side and dropped on the other", () => {
    const ours = structuredClone(BASE);
    ours.beginnerUnits[1]!.items[0]!.text = "One";
    const theirs = structuredClone(BASE);
    theirs.beginnerUnits[1]!.items[0]!.text = "Uno";
    const merged = mergeSidebar(text(BASE), text(ours), text(theirs))!;
    assert.equal(merged.conflict, true);
    assert.match(merged.text, /<<<<<<< ours\n {8}\{\n {10}"text": "One",\n {10}"link": "\/s1"\n {8}\},\n=======\n {8}\{\n {10}"text": "Uno",\n {10}"link": "\/s1"\n {8}\},\n>>>>>>> theirs\n/);
    const dropped = sidebar([unit("First words", "phonology", "words", "sentences"), unit("Second", "s2")]);
    assert.equal(mergeSidebar(text(BASE), text(ours), text(dropped))?.conflict, true);
  });

  it("merges a unit added in one section beside an item added to a unit of another", () => {
    const ours = sidebar(BASE.beginnerUnits, [unit("Middle", "m1"), unit("Later", "l1")]);
    const theirs = sidebar([unit("First words", "phonology", "words", "sentences"), unit("Second", "s1", "s2", "s3")]);
    assert.deepEqual(mergeSidebar(text(BASE), text(ours), text(theirs)), { text: text(sidebar(theirs.beginnerUnits, ours.intermediateUnits)), conflict: false });
  });

  it("falls back to git's text merge when a side is not JSON", () => {
    assert.deepEqual(replay(SCENES, "fallback").result, { status: 0, text: NOT_JSON });
  });
});

describe("sidebar driver script", () => {
  it("as git runs it on %O %A %B: two sides moving one item to different places conflict, and the driver exits 1", () => {
    const dir = mkdtempSync(join(tmpdir(), "sidebar-driver-script-"));
    try {
      const [o, a, b] = ["O", "A", "B"].map((name) => join(dir, name)) as [string, string, string];
      const ours = text(sidebar([unit("First words", "words", "phonology", "sentences"), unit("Second", "s1", "s2")]));
      const theirs = text(sidebar([unit("First words", "words", "sentences", "phonology"), unit("Second", "s1", "s2")]));
      writeFileSync(o, text(BASE));
      writeFileSync(a, ours);
      writeFileSync(b, theirs);
      const script = join(dirname(fileURLToPath(import.meta.url)), "sidebar.ts");
      const run = spawnSync(process.execPath, ["--import", "tsx", script, o, a, b], { encoding: "utf8" });
      assert.equal(run.status, 1, run.stderr);
      assert.equal(readFileSync(a, "utf8"), mergeSidebar(text(BASE), ours, theirs)!.text);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
