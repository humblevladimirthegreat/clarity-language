/**
 * Vocabulary flashcard decks for Anki (docs/meta/flashcards.md): the band packs, the lookup pack and the
 * Claritish pack, as .apkg files and one .tsv per note type.
 *
 * After packaging, scripts/flashcards-check.py imports every pack into a throwaway Anki collection.
 * When .venv lacks `anki` (requirements-publish.txt only), the check is skipped with a warning, unless
 * flashcard code changed since origin/main: then it fails (docs/meta/flashcards.md#import-check).
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { readUntracked } from "./lib/git-files.ts";
import { git, type GitRun } from "./lib/git-run.ts";

import { claritishLessons, lessonPages, levelReviewPages } from "../docs/grammar/.vitepress/lib/reading-order.js";
import { claritishPackJson, claritishTsv, loadClaritishPack } from "../src/flashcards-claritish.js";
import { buildNotes, loadFlashcardInputs, PACK_IDS, packJson, type PackId } from "../src/flashcards.js";
import { buildPack, noteCards, packTsvs } from "../src/flashcards-packs.js";
import { defineCli } from "../src/define-cli.mjs";
import { REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath } from "../src/tmp-paths.js";

/** Paths whose change needs the Anki import check to run: the generator, packager and checker, and the Python pins. */
const CHECK_PATHS = /^(src\/flashcards|scripts\/flashcards|requirements[^/]*\.txt$)/;

const cli = defineCli({
  summary:
    "Builds the Anki flashcard packs into tmp/out/flashcards/: ageben-<pack>.apkg for each band pack and the lookup pack,\n" +
    "with one .tsv per note type (ageben-<pack>.tsv, -overlay.tsv, -set.tsv), and claritish.apkg with claritish.tsv;\n" +
    "then imports every pack into a throwaway Anki collection to check it.",
  flags: {
    pack: {
      type: "string",
      value: "LIST",
      help: `only these packs, comma-separated (${PACK_IDS.join(", ")}); default every pack`,
      check: (value) => value.split(",").every((pack) => (PACK_IDS as readonly string[]).includes(pack)) || `a comma list of ${PACK_IDS.join(", ")}`,
    },
    out: { type: "string", value: "DIR", path: true, help: "another output directory than tmp/out/flashcards/" },
    "tsv-only": { type: "boolean", help: "write the .tsv files only: skip the genanki step and the Anki check (no .venv needed)" },
    "no-check": { type: "boolean", help: "package, but skip the Anki check (no `anki` in .venv needed)" },
  },
  exits: {
    0: "every pack built (and checked, unless skipped)",
    1: ["no .venv/bin/python and no --tsv-only", ".venv has no anki and flashcard code changed since origin/main", "packaging or the Anki check failed (with its own exit code)"],
  },
});

/** Files changed since this branch left origin/main (HEAD when there is no remote), committed or not, plus untracked ones; undefined when git fails. */
export function changedFiles(run: GitRun = git): string[] | undefined {
  const out = (...args: string[]) => {
    const r = run(REPO_ROOT, ...args);
    return r.ok ? r.out : undefined;
  };
  const base = out("merge-base", "HEAD", "origin/main") || "HEAD";
  const diff = out("diff", "--name-only", base);
  const untracked = readUntracked(REPO_ROOT, run);
  if (diff === undefined || !untracked.ok) return undefined;
  return [...diff.split("\n").filter(Boolean), ...untracked.paths];
}

/**
 * Whether to run the Anki import check. Without `anki` in .venv it is skipped with a warning,
 * unless flashcard code changed (or git can't tell): then the run fails before packaging.
 */
function shouldCheck(python: string): boolean {
  if (spawnSync(python, ["-c", "import anki"], { stdio: "ignore" }).status === 0) return true;
  const changed = changedFiles();
  const relevant = changed?.filter((path) => CHECK_PATHS.test(path));
  if (relevant === undefined || relevant.length > 0) {
    const why = relevant ? `flashcard code changed (${relevant.join(", ")})` : "git could not list changed files";
    throw new Error(`.venv has no anki and ${why}: \`.venv/bin/pip install -r requirements.txt\` to run the import check`);
  }
  console.log("warning: Anki import check skipped: .venv has no anki and no flashcard code changed since origin/main (install requirements.txt to run it)");
  return false;
}

function main(): void {
  const { flags } = cli.parse(process.argv.slice(2));
  const options = {
    packs: (flags.pack?.split(",") ?? [...PACK_IDS]) as PackId[],
    out: flags.out ?? tmpPath("out", "flashcards"),
    tsvOnly: flags["tsv-only"],
    noCheck: flags["no-check"],
  };
  const pages = lessonPages();
  const inputs = loadFlashcardInputs(pages, levelReviewPages);
  const notes = buildNotes(inputs);
  const python = join(REPO_ROOT, ".venv", "bin", "python");
  if (!options.tsvOnly && !existsSync(python)) {
    throw new Error("no .venv/bin/python: create it with `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`, or pass --tsv-only");
  }
  const check = !options.tsvOnly && !options.noCheck && shouldCheck(python);
  mkdirSync(options.out, { recursive: true });

  const packed: string[] = [];
  const packageJson = (base: string, json: object) => {
    writeFileSync(`${base}.json`, `${JSON.stringify(json, null, 1)}\n`);
    const run = spawnSync(python, [join(REPO_ROOT, "scripts", "flashcards-package.py"), `${base}.json`, `${base}.apkg`], { stdio: "inherit" });
    if (run.status !== 0) process.exit(run.status ?? 1);
    packed.push(`${base}.json`);
  };
  for (const id of options.packs) {
    if (id === "claritish") {
      const pack = loadClaritishPack(claritishLessons);
      const base = join(options.out, "claritish");
      writeFileSync(`${base}.tsv`, claritishTsv(pack));
      if (!options.tsvOnly) {
        packageJson(base, claritishPackJson(pack));
      }
      console.log(`${id}: ${pack.notes.length} notes in ${pack.decks.length} deck(s), release ${pack.releaseId} → ${base}.${options.tsvOnly ? "tsv" : "apkg"}`);
      continue;
    }
    const pack = buildPack(id, notes, inputs);
    const base = join(options.out, `ageben-${id}`);
    for (const tsv of packTsvs(pack)) writeFileSync(`${base}${tsv.suffix}.tsv`, tsv.text);
    const packNotes = pack.decks.flatMap((d) => d.notes);
    const cards = packNotes.reduce((n, note) => n + noteCards(note), 0);
    if (!options.tsvOnly) {
      packageJson(base, packJson(pack));
    }
    console.log(`${id}: ${packNotes.length} notes, ${cards} cards in ${pack.decks.length} deck(s) → ${base}.${options.tsvOnly ? "tsv" : "apkg"}`);
  }
  if (check && packed.length > 0) {
    const run = spawnSync(python, [join(REPO_ROOT, "scripts", "flashcards-check.py"), ...packed], { stdio: "inherit" });
    if (run.status !== 0) process.exit(run.status ?? 1);
  }
}

main();
