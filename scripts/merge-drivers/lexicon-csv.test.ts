// The lexicon CSV merge driver: mergeLexicon on texts, one real `git merge` in a throwaway repository (test-repo.ts)
// whose config runs the driver (the driver script's one run), and git's text merge as the fallback.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { gitCalls, gitFail, mockGit } from "../lib/git-mock.ts";
import { keyColumns, mergeLexicon } from "./lexicon-csv.ts";
import { runDriver, textMerge } from "./lib.ts";
import { dropRepo, makeDriverRepo, mergeBranches } from "./test-repo.ts";

const HEADER = "emoji,concrete,root,kind,shape,size,onset,abstract,mnemonic,english_by_pos,english_aliases,core";
const row = (root: string, concrete: string, core = "") => `😀,${concrete},${root},mind,holds,,g,${concrete} sense,"${concrete}, a mnemonic",,,${core}`;
const csv = (...rows: string[]) => [HEADER, ...rows].join("\n") + "\n";
const FILE = "data/lexicon-published.csv";
const BASE = csv(row("agebe", "glasses"), row("ugoma", "grin"), row("babe", "ball"));

describe("lexicon-csv mergeLexicon", () => {
  it("keeps both sides' rows added after one row, ours first, and untouched rows byte for byte", () => {
    const ours = csv(row("agebe", "glasses"), row("ugoma", "grin"), row("babe", "ball"), row("dede", "door"));
    const theirs = csv(row("agebe", "glasses"), row("ugoma", "grin"), row("babe", "ball"), row("fafe", "fan"));
    assert.deepEqual(mergeLexicon(BASE, ours, theirs), { text: csv(row("agebe", "glasses"), row("ugoma", "grin"), row("babe", "ball"), row("dede", "door"), row("fafe", "fan")), conflict: false });
  });

  it("takes both sides' changes to different cells of one row or to adjacent rows, and conflicts on one cell changed differently", () => {
    const ours = csv(row("agebe", "glasses", "a.md#x"), row("ugoma", "grin"), row("babe", "ball"));
    const theirs = csv(row("agebe", "spectacles"), row("ugoma", "grin"), row("babe", "ball"));
    assert.deepEqual(mergeLexicon(BASE, ours, theirs), { text: csv(row("agebe", "spectacles", "a.md#x"), row("ugoma", "grin"), row("babe", "ball")), conflict: false });

    const adjacent = csv(row("agebe", "glasses"), row("ugoma", "grin", "b.md#y"), row("babe", "ball"));
    assert.deepEqual(mergeLexicon(BASE, ours, adjacent), { text: csv(row("agebe", "glasses", "a.md#x"), row("ugoma", "grin", "b.md#y"), row("babe", "ball")), conflict: false });

    const other = csv(row("agebe", "glasses", "b.md#y"), row("ugoma", "grin"), row("babe", "ball"));
    assert.deepEqual(mergeLexicon(BASE, ours, other), {
      text: [HEADER, "<<<<<<< ours", row("agebe", "glasses", "a.md#x"), "=======", row("agebe", "glasses", "b.md#y"), ">>>>>>> theirs", row("ugoma", "grin"), row("babe", "ball"), ""].join("\n"),
      conflict: true,
    });
  });

  it("drops a row one side dropped and the other left alone, and conflicts on a row dropped and changed", () => {
    const dropped = csv(row("agebe", "glasses"), row("babe", "ball"));
    assert.deepEqual(mergeLexicon(BASE, BASE, dropped), { text: dropped, conflict: false });
    const changed = csv(row("agebe", "glasses"), row("ugoma", "smile"), row("babe", "ball"));
    assert.deepEqual(mergeLexicon(BASE, changed, dropped), {
      text: [HEADER, row("agebe", "glasses"), "<<<<<<< ours", row("ugoma", "smile"), "=======", ">>>>>>> theirs", row("babe", "ball"), ""].join("\n"),
      conflict: true,
    });
  });

  it("falls back to the text merge on a header that differs, a key not unique, or a file it has no key for", () => {
    assert.equal(mergeLexicon(BASE, BASE.replace("core", "core2"), BASE), null);
    assert.equal(mergeLexicon(BASE, csv(row("agebe", "glasses"), row("agebe", "x")), BASE), null);
    assert.equal(mergeLexicon("a,b\n1,2\n", "a,b\n1,3\n", "a,b\n1,2\n"), null);
    // A short row is no fallback: it throws, naming the side and line.
    const short = csv(row("agebe", "glasses"), "😀,grin,ugoma");
    assert.throws(() => mergeLexicon(BASE, short, BASE), /lexicon CSV \(ours\) line 3: 3 fields, but the header has 12/);
  });

  it("keys the overlays by sense_form and pos together, the compounds by stem", () => {
    const header = "sense_form,pos,emoji,kind,gloss,definition,mnemonic,anchor,job";
    assert.deepEqual(keyColumns(header.split(",")), [0, 1]);
    assert.deepEqual(keyColumns("stem,left,join,right,concrete,abstract,mnemonic,core".split(",")), [0]);
    const base = [header, "unam,th,🗳️,sake,autonomy,,,,", "unam,w,🗳️,sake,autonomy,,,,", ""].join("\n");
    const ours = base.replace("unam,th,🗳️,sake,autonomy", "unam,th,🗳️,sake,choice");
    const theirs = base.replace("unam,w,🗳️,sake,autonomy", "unam,w,🗳️,sake,agency");
    assert.deepEqual(mergeLexicon(base, ours, theirs), { text: ours.replace("unam,w,🗳️,sake,autonomy", "unam,w,🗳️,sake,agency"), conflict: false });
  });

  it("finds each real lexicon file's key and it is unique", () => {
    const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
    for (const file of ["lexicon-published.csv", "lexicon-compounds.csv", "lexicon-overlays.csv"]) {
      const text = readFileSync(join(root, "data", file), "utf8");
      assert.deepEqual(mergeLexicon(text, text, text), { text, conflict: false }, file);
    }
  });
});

describe("lexicon-csv in git", () => {
  let repo = "";
  afterEach(() => dropRepo(repo));

  it("merge: two branches changing one row's cell differently conflict on that row only", () => {
    repo = makeDriverRepo({ [FILE]: BASE });
    const ours = csv(row("agebe", "glasses"), row("ugoma", "grin", "a.md#x"), row("babe", "ball"));
    const theirs = csv(row("agebe", "glasses"), row("ugoma", "grin", "b.md#y"), row("babe", "ball"));
    assert.equal(mergeBranches(repo, { [FILE]: ours }, { [FILE]: theirs }, "merge"), 1);
    assert.equal(
      readFileSync(join(repo, FILE), "utf8"),
      [HEADER, row("agebe", "glasses"), "<<<<<<< ours", row("ugoma", "grin", "a.md#x"), "=======", row("ugoma", "grin", "b.md#y"), ">>>>>>> theirs", row("babe", "ball"), ""].join("\n"),
    );
  });
});

describe("lexicon-csv text merge", () => {
  it("reads git merge-file's result from ours, a failure as a conflict, and throws when git did not start", () => {
    const dir = mkdtempSync(join(tmpdir(), "lexicon-text-merge-"));
    try {
      const [o, a, b] = ["O", "A", "B"].map((name) => join(dir, name));
      writeFileSync(a!, "merged\n");
      const conflict = mockGit({ "merge-file": gitFail("") });
      assert.deepEqual(textMerge(o!, a!, b!, conflict), { text: "merged\n", conflict: true });
      assert.deepEqual(gitCalls(conflict), [`merge-file -L ours -L base -L theirs ${a} ${o} ${b}`]);
      assert.deepEqual(textMerge(o!, a!, b!, mockGit({ "merge-file": "" })), { text: "merged\n", conflict: false });
      assert.throws(() => textMerge(o!, a!, b!, mockGit({ "merge-file": gitFail("spawn git ENOENT", "spawn") })), /git merge-file failed: spawn git ENOENT/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("lexicon-csv driver, in process", () => {
  it("writes a clean merge to %A and exits 0, and falls back to git's text merge on a header that differs", () => {
    const dir = mkdtempSync(join(tmpdir(), "lexicon-driver-"));
    try {
      const [o, a, b] = ["O", "A", "B"].map((name) => join(dir, name)) as [string, string, string];
      const run = (ours: string) => {
        writeFileSync(o, BASE);
        writeFileSync(a, ours);
        writeFileSync(b, BASE);
        return { status: runDriver("lexicon-csv", [o, a, b], mergeLexicon), text: readFileSync(a, "utf8") };
      };
      assert.deepEqual(run(BASE + row("dede", "door") + "\n"), { status: 0, text: BASE + row("dede", "door") + "\n" });
      assert.deepEqual(run(BASE.replace("core", "core2")), { status: 0, text: BASE.replace("core", "core2") });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
