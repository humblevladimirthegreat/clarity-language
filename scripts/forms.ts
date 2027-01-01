/**
 * `npm run forms`: the forms drill (docs/meta/forms-drill.md#forms-drill), which trades the members of a set among
 * themselves, respells the doc examples and row witnesses that use the set, and reports per set whether the engines
 * give the same values up to the respelling; the forms map (`--map REV`), which `retie-docs --forms` applies; and the
 * fragment tagger (`--tag-fragments`, src/forms/tag-fragments.ts).
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { formsCorpus } from "../src/forms/corpus.js";
import { compareLines, drillContext, drillSet, resultLine, resultLines, savedSet, verdictOf, type SavedSet } from "../src/forms/drill.js";
import { DRILLED_SETS, partIndex } from "../src/forms/drill-sets.js";
import { changeLine, commitOf, formsMap, readSpellingInventory, serializeFormsMap } from "../src/forms/map.js";
import { isNamedPage } from "../src/forms/fragments.js";
import { pageWorklist, RULE_TAG_COMMIT, tagsAdded, worklistLines } from "../src/forms/tag-worklist.js";
import { judgedPageNames, leftCandidates, pageTags, placeHandTags, readHandTags, writeTags, type PageTags } from "../src/forms/tag-fragments.js";
import { readRequired } from "../src/fs-required.js";
import { listMarkdown } from "../src/markdown-files.js";
import { GRAMMAR_DIR, REPO_ROOT } from "../src/repo-paths.js";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { DATA_FORMS_OUTPUT, IDS_OUTPUT, OUTPUT as SETS_OUTPUT, WORD_GRAMMAR } from "./grammar-sets.ts";
import { clip } from "./lib/clip.js";
import { parseJobs } from "./lib/engine-diff-record.js";
import { type DrillInputs, drillInputs, movedSummary, saveLastRefusal } from "./lib/forms-drill-last.js";
import { drillSets, drillSetsOn, throwLine, withNewSets, type SetOutcome } from "./lib/forms-drill-run.js";
import { startDrillShards } from "./lib/forms-drill-shard.js";
import { changedFilesBetween } from "./lib/git-diff.ts";
import { gitRaw } from "./lib/git-run.ts";
import { holdHeavyLock } from "../.runner/node_modules/story-runner/src/exports/locks.ts";

/** The saved per-set result of the last full drill, which `--compare` reads and `--save`, `--save-last` and `--save-new` write. */
const BASELINE = join(REPO_ROOT, "src/forms/drill-baseline.json");
/** How many child processes a full drill runs in without `--jobs`; a drill of named sets runs in this one. */
const FULL_DRILL_JOBS = 4;
/** The last full drill's results and the inputs it ran on, which `--save-last` reads. */
const LAST = tmpPath("state", "forms-drill-last.json");
type LastDrill = DrillInputs & { sets: Record<string, SavedSet> };
const inputsNow = (): DrillInputs => drillInputs(REPO_ROOT, ["src", "data", "docs/grammar"], relative(REPO_ROOT, BASELINE));
const LOG = ["forms-drill.log"] as const;
/** The map `--map` writes when no `--out` is given. */
const MAP = ["forms-map.json"] as const;
/** The word parser `npm run generate:word` compiles from the word grammar. */
const WORD_PARSER = ["src/generated/word-parser.js", "src/generated/word-parser.d.ts"] as const;
/** Every file `--map` may write again before it reads the tree: what `grammar-sets` writes, then the word parser. */
const WORD_GRAMMAR_FILES = [DATA_FORMS_OUTPUT, SETS_OUTPUT, IDS_OUTPUT, WORD_GRAMMAR, ...WORD_PARSER] as const;
/** The tagger's full list: each tag it writes, each `review` line, and each fragment it leaves. */
const TAG_LOG = ["forms-tag-fragments.log"] as const;
/** The worklist: each page's tags to read, on the lines that hold them. */
const WORKLIST_LOG = ["forms-tag-worklist.log"] as const;
/** The pages whose worklist someone has read, by path from the repo root (src/forms/tag-worklist.ts). */
const TAGS_READ = join(REPO_ROOT, "src/forms/tags-read.json");

const cli = defineCli({
  summary:
    "The forms drill: for each set, every member takes the next member's spelling; the doc examples and row\n" +
    "witnesses that use the set are respelled, and the parser, reader, realizer and solver run on them, under the\n" +
    "traded inventory, which every engine reads through its tables, and on the originals under the default. A word of\n" +
    "a set of the code table (src/forms/code-table.ts) is read as its job's code, parser.* sets included, so those\n" +
    "sets are row-driven; the realizer writes role letters by job, but the parser still reads some by letter. Modes:\n" +
    "  --drill [SET…]   one line per set (all sets when none is named): row-driven, or how many texts differ with the\n" +
    "                   first three; the members held back and the row that says why; what the members are made of.\n" +
    "                   The full report, with each first difference's texts, goes to tmp/logs/forms-drill.log.\n" +
    "  --drill SET… --all  writes every differing text of the named sets to the log, not only the first three.\n" +
    "                   A set whose drill throws gets a `SET: throws MESSAGE` line, the rest still run, and the run\n" +
    "                   exits 1 after its summary.\n" +
    "  --drill --save   also writes every set's result to src/forms/drill-baseline.json (a full drill only; nothing\n" +
    "                   when a set threw). --compare beside it compares with what was just saved, so it always passes.\n" +
    "  --drill --save-new  adds only the sets the baseline lacks, and leaves its other entries as they are (a full\n" +
    "                   drill only; nothing when a set threw). --compare beside it compares with the baseline as it\n" +
    "                   was, an added set being new, not moved.\n" +
    "  --drill --save-last  writes the last full drill's results there without running one, and prints how many sets\n" +
    "                   moved. Refuses unless src/, data/ and docs/grammar/ are committed and as that drill read them.\n" +
    "  --drill --compare  also prints each set whose result moved from src/forms/drill-baseline.json, and exits 1 on\n" +
    "                   one; sets that only have more texts, all else the same, get one line together and pass. With\n" +
    "                   sets named, compares only those sets.\n" +
    "  --drill --jobs N  drills the sets over N child processes (scripts/lib/forms-drill-shard.ts), with the same output:\n" +
    "                   4 for a full drill, 1 for named sets when it is not given. Over 1, the run is a heavy run: it\n" +
    "                   waits for a heavy-build slot. A full drill takes about 4 minutes, and 8 with --jobs 1.\n" +
    "  --map REV        writes the map between the inventories of git revision REV and of the working tree (every\n" +
    "                   form table, closed-word kind and overlay kind, by job): per changed set, each member moved\n" +
    "                   (job, old and new spelling), the jobs added or removed, and what the members are made of. One\n" +
    "                   line per changed set; the map goes to tmp/state/forms-map.json, or --out PATH. It first writes\n" +
    "                   the files generated from the form tables again when they are stale (grammar-sets --write, then\n" +
    "                   generate:word), since the corpus is read with the tree's word grammar, and names them: they are\n" +
    "                   committed with the trade.\n" +
    "  --tag-fragments  a dry run of the fragment tagger on the grammar pages: each untagged fragment on a page a\n" +
    "                   family file judges takes the one member of its section's sets it spells, else the one form of\n" +
    "                   any set it spells, form.letter set aside as a candidate. A fragment with a second reading no\n" +
    "                   rule weighs is left (bare x: the joiner, a compound's seam, the plural). Every tag but the\n" +
    "                   section rule's is a review line. Prints the counts; the review lines, the tags and each fragment left, with its\n" +
    "                   page and line, go to tmp/logs/forms-tag-fragments.log, each left one with its candidates (on\n" +
    "                   every page) and, when it spells no member, its splits into two parts. --write writes the tags.\n" +
    "  --tag-fragments --apply FILE  writes the hand tags FILE lists, one tab-separated line each: page:line, the span\n" +
    "                   as written, and the tag (a member's SET.JOB, none, or a sequence tag such as\n" +
    "                   form.roleLetter.extraNoun+'l'). Several lines for one span on one line tag its fragments in\n" +
    "                   order; SPAN#N for the span replaces the tag of the line's Nth fragment of that span. Refuses\n" +
    "                   the whole file, writing nothing, on any line that fails.\n" +
    "  --tag-fragments --worklist  lists the tags the rules wrote on a fragment with a second reading, on every page\n" +
    "                   src/forms/tags-read.json does not name: the count per page, and in\n" +
    "                   tmp/logs/forms-tag-worklist.log each line that holds one, the fragment written ‹SPAN#N tag›.\n" +
    "                   Read each one's sentence, correct the wrong ones with --apply, then add the page to the file.",
  flags: {
    drill: { type: "string", gathers: true, value: "SET", help: "run the drill on the named sets, or on every set when none is named" },
    all: { type: "boolean", help: "with --drill, write every differing text to the log, not only the first three" },
    save: { type: "boolean", help: "write the results to src/forms/drill-baseline.json (with a full --drill); --compare beside it compares with what was just saved" },
    "save-new": { type: "boolean", help: "add only the sets src/forms/drill-baseline.json lacks (with a full --drill)" },
    "save-last": { type: "boolean", help: "with --drill, write the last full drill's results to src/forms/drill-baseline.json, running none" },
    compare: { type: "boolean", help: "compare the results with src/forms/drill-baseline.json; exit 1 when one moved (more texts alone is no move)" },
    jobs: { type: "string", value: "N", check: (value) => (/^[1-9]\d*$/.test(value) ? true : "a positive whole number"), help: "with --drill, how many child processes drill the sets (default 4 for a full drill, 1 for named sets)" },
    map: { type: "string", value: "REV", help: "write the map between the inventories of git revision REV and of the working tree" },
    out: { type: "string", value: "PATH", path: true, help: "where --map writes the map (default tmp/state/forms-map.json)" },
    "tag-fragments": { type: "boolean", help: "tag the grammar pages' untagged fragments a rule decides (a dry run without --write)" },
    write: { type: "boolean", help: "with --tag-fragments, write the tags to the pages" },
    worklist: { type: "boolean", help: "with --tag-fragments, list the rules' tags whose fragment has a second reading, on the pages not read yet" },
    apply: { type: "string", value: "FILE", path: true, help: "with --tag-fragments, write the hand tags FILE lists (nothing when a line fails)" },
  },
  exits: { 0: "the drill ran (and, with --compare, no set's result moved from the baseline, more texts alone being no move), the map was written, or the tagger ran", 1: "a set's drill threw (its line says so, the rest still ran, and --save or --save-new wrote no baseline); --save-last refused; with --compare, a set's result moved from the baseline; with --apply, a line of the file fails and nothing was written" },
});

/**
 * The files generated from the form tables, written again from the tree's tables: `grammar-sets --write` (the set
 * files and the word grammar's generated blocks), then `generate:word` when the word grammar is newer than its parser.
 * Returns each file whose text changed.
 */
function regenerateWordGrammar(): string[] {
  const read = (file: string): string => readRequired(join(REPO_ROOT, file));
  const before = new Map(WORD_GRAMMAR_FILES.map((file) => [file, read(file)]));
  execFileSync("npm", ["run", "--silent", "grammar-sets", "--", "--write"], { cwd: REPO_ROOT, stdio: ["ignore", "ignore", "inherit"] });
  const mtime = (file: string): number => statSync(join(REPO_ROOT, file)).mtimeMs;
  if (read(WORD_GRAMMAR) !== before.get(WORD_GRAMMAR) || mtime(WORD_PARSER[0]) < mtime(WORD_GRAMMAR)) {
    execFileSync("npm", ["run", "--silent", "generate:word"], { cwd: REPO_ROOT, stdio: "inherit" });
  }
  return WORD_GRAMMAR_FILES.filter((file) => read(file) !== before.get(file));
}

/**
 * `--map REV`: writes the map between REV's inventory and the tree's, and prints one line per changed set. The word
 * grammar is regenerated first; when that wrote a file, the modules this process loaded are stale, so the map is
 * written by a fresh run of the same command.
 */
function writeMap(rev: string, out: string | undefined): void {
  const commit = commitOf(rev);
  if (commit === undefined) return cli.refuse(`--map: ${rev} names no commit`);
  const regenerated = regenerateWordGrammar();
  if (regenerated.length > 0) {
    console.log(`Wrote ${regenerated.join(", ")} from the tree's form tables: commit them with the trade.`);
    execFileSync("npm", ["run", "--silent", "forms", "--", "--map", rev, ...(out === undefined ? [] : ["--out", out])], { cwd: REPO_ROOT, stdio: "inherit" });
    return;
  }
  const map = formsMap(rev, commit, readSpellingInventory(rev), readSpellingInventory(), (parser) => partIndex(formsCorpus().map((item) => item.text), parser));
  const path = out ?? tmpPath("state", ...MAP);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, serializeFormsMap(map));
  for (const change of map.sets) console.log(clip(changeLine(change)));
  const moved = map.sets.reduce((sum, change) => sum + change.moved.length, 0);
  const summary = map.sets.length ? `${map.sets.length} sets changed, ${moved} members moved` : "no spelling differs";
  console.log(`${summary} between ${rev} (${commit.slice(0, 9)}) and the tree. Map: ${relative(REPO_ROOT, path)}`);
}

/** One log line for a fragment: where it is, its span and section, and what the rules made of it. */
function fragmentLine(kind: string, rel: string, f: { line: number; span: string; section: string; summary: boolean }, rest: string): string {
  return `${kind}\t${rel}:${f.line}\t${f.span}\t#${f.section}${f.summary ? " (summary)" : ""}\t${rest}`;
}

/** `--tag-fragments [--write]`: tags each fragment a rule decides, and lists the rest. */
function tagFragments(write: boolean): void {
  const judged = judgedPageNames();
  const results: { file: string; rel: string; text: string; result: PageTags }[] = [];
  for (const file of listMarkdown(GRAMMAR_DIR)) {
    const text = readFileSync(file, "utf8");
    const page = basename(file);
    const isJudged = judged.has(page) && isNamedPage(file);
    results.push({ file, rel: relative(REPO_ROOT, file), text, result: pageTags(text, page, isJudged) });
  }
  const log: string[] = ["kind\tpage:line\tspan\tsection\ttag or candidates"];
  const byRule = new Map<string, number>();
  const leftByPage = new Map<string, number>();
  let leftUnjudged = 0;
  let written = 0;
  for (const { file, rel, text, result } of results) {
    for (const t of result.tags) {
      byRule.set(t.rule, (byRule.get(t.rule) ?? 0) + 1);
      log.push(fragmentLine(t.review ? "review" : "tag", rel, t.fragment, `{data-form=${t.tag}} by the ${t.rule} rule${t.review ? `; any set: ${t.fragment.anySet.join(" ")}` : ""}`));
    }
    for (const f of result.left) {
      leftByPage.set(rel, (leftByPage.get(rel) ?? 0) + 1);
      if (!result.judged) leftUnjudged += 1;
      const why = `${result.judged ? "" : "page judged by no family file; "}${leftCandidates(f, basename(rel))}`;
      log.push(fragmentLine("left", rel, f, why));
    }
    if (write && result.tags.length) {
      writeFileSync(file, writeTags(text, result.tags));
      written += 1;
    }
  }
  const path = tmpPath("logs", ...TAG_LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, [...log, ""].join("\n"));
  const tagged = [...byRule.values()].reduce((a, b) => a + b, 0);
  const reviews = tagged - (byRule.get("section") ?? 0);
  const left = [...leftByPage.values()].reduce((a, b) => a + b, 0);
  const pages = write ? written : results.filter((r) => r.result.tags.length).length;
  const rules = [...byRule].map(([rule, n]) => `${n} by the ${rule} rule`).join(", ");
  console.log(tagged ? `${write ? "wrote" : "would write"} ${tagged} tags on ${pages} pages: ${rules}; ${reviews} review lines` : "no untagged fragment a rule decides");
  const top = [...leftByPage].sort((a, b) => b[1] - a[1]).slice(0, 10);
  console.log(`left ${left} fragments, ${leftUnjudged} of them on pages no family file judges; the most: ${top.map(([rel, n]) => `${basename(rel)} ${n}`).join(", ")}`);
  console.log(`Each tag, review line and fragment left: ${tmpRel("logs", ...TAG_LOG)}`);
}

/** `--tag-fragments --apply FILE`: writes the hand tags the file lists, or nothing when a line fails. */
function applyHandTags(file: string): void {
  const { tags, problems: malformed } = readHandTags(readRequired(file));
  const read = (page: string): string | undefined => {
    const path = join(REPO_ROOT, page);
    return page.endsWith(".md") && !relative(GRAMMAR_DIR, path).startsWith("..") && existsSync(path) ? readFileSync(path, "utf8") : undefined;
  };
  const { pages, problems } = placeHandTags(tags, read);
  const all = [...malformed, ...problems];
  if (all.length) {
    for (const problem of all) console.error(`  ${problem}`);
    console.error(`--apply: ${all.length} of the ${tags.length + malformed.length} lines of ${relative(REPO_ROOT, file)} fail; nothing written`);
    process.exitCode = 1;
    return;
  }
  let written = 0;
  for (const [page, { text, tags: placed }] of pages) {
    writeFileSync(join(REPO_ROOT, page), writeTags(text, placed));
    console.log(`${page}: ${placed.length} tags`);
    written += placed.length;
  }
  console.log(`wrote ${written} hand tags on ${pages.size} pages`);
}

/** `--tag-fragments --worklist`: lists the rules' tags still to read, page by page. */
function listWorklist(): void {
  const git = (...args: string[]): string => execFileSync("git", args, { cwd: REPO_ROOT, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 });
  const readPages = new Set(JSON.parse(readRequired(TAGS_READ)) as string[]);
  const dir = relative(REPO_ROOT, GRAMMAR_DIR);
  const changed = changedFilesBetween(REPO_ROOT, gitRaw, `${RULE_TAG_COMMIT}^`, RULE_TAG_COMMIT, dir).filter((path) => path.endsWith(".md"));
  const log: string[] = [];
  const counts: [string, number][] = [];
  const gone: string[] = [];
  for (const path of changed) {
    if (readPages.has(path)) continue;
    if (!existsSync(join(REPO_ROOT, path))) {
      gone.push(path);
      continue;
    }
    const page = basename(path);
    const text = readFileSync(join(REPO_ROOT, path), "utf8");
    const tags = pageWorklist(text, page, tagsAdded(git("show", `${RULE_TAG_COMMIT}^:${path}`), git("show", `${RULE_TAG_COMMIT}:${path}`), page));
    if (!tags.length) continue;
    counts.push([path, tags.length]);
    log.push(...worklistLines(path, text, tags), "");
  }
  const out = tmpPath("logs", ...WORKLIST_LOG);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, log.join("\n"));
  for (const [path, n] of counts) console.log(`${path}: ${n}`);
  if (gone.length) console.log(`moved or deleted since ${RULE_TAG_COMMIT}, so not listed: ${gone.join(", ")}`);
  const total = counts.reduce((sum, [, n]) => sum + n, 0);
  console.log(total ? `${total} tags to read on ${counts.length} pages. Each one's line: ${tmpRel("logs", ...WORKLIST_LOG)}` : "no tag left to read");
}

/** The saved sets of the baseline file. */
function readBaseline(): Record<string, SavedSet> {
  return (JSON.parse(readFileSync(BASELINE, "utf8")) as { sets: Record<string, SavedSet> }).sets;
}

function writeBaseline(sets: Record<string, SavedSet>): void {
  writeFileSync(BASELINE, `${JSON.stringify({ sets }, null, 2)}\n`);
  console.log("saved src/forms/drill-baseline.json");
}

/** `--drill --save-last`: the last full drill's results as the baseline, when its inputs are the tree's. */
function saveLast(): void {
  if (!existsSync(LAST)) return cli.refuse("--save-last found no full drill's results: run --drill --save");
  const last = JSON.parse(readFileSync(LAST, "utf8")) as LastDrill;
  const refusal = saveLastRefusal(last, inputsNow());
  if (refusal !== undefined) {
    console.log(`--save-last wrote nothing: ${refusal}. Commit src/, data/ and docs/grammar/, then run --drill --save`);
    process.exitCode = 1;
    return;
  }
  console.log(`against the baseline: ${movedSummary(readBaseline(), last.sets)}`);
  writeBaseline(last.sets);
}

async function main(): Promise<void> {
  const { flags } = cli.parse(process.argv.slice(2));
  const drill = flags.drill;
  if ((flags.write || flags.worklist || flags.apply !== undefined) && !flags["tag-fragments"]) return cli.refuse("--write, --apply and --worklist go with --tag-fragments");
  if (flags["tag-fragments"]) {
    if (drill !== undefined || flags.map !== undefined) return cli.refuse("--tag-fragments is a mode of its own: name no --drill or --map");
    if (flags.worklist) {
      if (flags.write || flags.apply !== undefined) return cli.refuse("--worklist only lists: name no --write or --apply");
      return listWorklist();
    }
    if (flags.apply !== undefined) {
      if (flags.write) return cli.refuse("--apply writes the file's tags itself: name no --write");
      return applyHandTags(flags.apply);
    }
    return tagFragments(flags.write === true);
  }
  if (flags.map !== undefined && drill !== undefined) return cli.refuse("--map and --drill are two modes: name one");
  if (flags.all && drill === undefined) return cli.refuse("--all goes with --drill: give --drill SET…");
  if (flags.jobs !== undefined && drill === undefined) return cli.refuse("--jobs goes with --drill");
  if (flags.out !== undefined && flags.map === undefined) return cli.refuse("--out names where --map writes: give --map REV");
  if (flags.map !== undefined) {
    if (flags.save || flags["save-last"] || flags["save-new"] || flags.compare) return cli.refuse("--save, --save-last, --save-new and --compare go with --drill, not --map");
    return writeMap(flags.map, flags.out);
  }
  if (flags["save-last"]) {
    if (!drill || drill.length || flags.save || flags["save-new"] || flags.compare || flags.all) return cli.refuse("--save-last goes with a bare --drill: name no set, --save, --save-new, --compare or --all");
    return saveLast();
  }
  if (drill === undefined) return cli.refuse("name a mode: --drill [SET…], --map REV or --tag-fragments (see --help)");
  const sets = drill.length ? drill : Object.keys(DRILLED_SETS);
  const unknown = sets.filter((set) => !Object.hasOwn(DRILLED_SETS, set));
  if (unknown.length) cli.refuse(`no set the drill trades is named ${unknown.join(", ")}`);
  if (flags.save && drill.length) cli.refuse("--save writes a full drill's results: name no set");
  if (flags["save-new"] && drill.length) cli.refuse("--save-new writes from a full drill: name no set");
  if (flags["save-new"] && flags.save) cli.refuse("--save writes every set, --save-new only the new ones: name one");
  const jobs = Math.min(parseJobs(flags.jobs, drill.length ? 1 : FULL_DRILL_JOBS), sets.length);
  if (jobs > 1) await holdHeavyLock(REPO_ROOT);
  const inputs = drill.length ? undefined : inputsNow();
  const saved: Record<string, SavedSet> = {};
  const log: string[] = [];
  const counts = new Map<string, number>();
  let threw = 0;
  const report = (outcome: SetOutcome): void => {
    if (outcome.error !== undefined) {
      console.log(clip(throwLine(outcome)));
      log.push(throwLine(outcome));
      threw += 1;
      return;
    }
    const { result } = outcome;
    console.log(clip(resultLine(result)));
    log.push(...resultLines(result));
    saved[outcome.set] = savedSet(result);
    counts.set(verdictOf(result), (counts.get(verdictOf(result)) ?? 0) + 1);
  };
  if (jobs > 1) {
    const sizes = existsSync(BASELINE) ? (JSON.parse(readFileSync(BASELINE, "utf8")) as { sets: Record<string, SavedSet> }).sets : {};
    const shards = startDrillShards(jobs, flags.all);
    try {
      await drillSetsOn(shards.workers, sets, (set) => sizes[set]?.texts ?? 0, report);
    } finally {
      shards.close();
    }
  } else await drillSets(sets, drillContext(formsCorpus()), flags.all, drillSet, report);
  const traded = (counts.get("row-driven") ?? 0) + (counts.get("differs") ?? 0);
  const summary = `${counts.get("row-driven") ?? 0} of ${traded} traded sets row-driven; ${counts.get("differs") ?? 0} differ, ${counts.get("unused") ?? 0} unused, ${counts.get("no-trade") ?? 0} with no trade (under two members a word spells), ${threw} throw`;
  const path = tmpPath("logs", ...LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, [...log, summary, ""].join("\n"));
  console.log(`${summary}. Full report: ${tmpRel("logs", ...LOG)}`);
  if (inputs && !threw) {
    mkdirSync(dirname(LAST), { recursive: true });
    writeFileSync(LAST, `${JSON.stringify({ ...inputs, sets: saved } satisfies LastDrill)}\n`);
  }
  let added: string[] = [];
  if ((flags.save || flags["save-new"]) && threw) console.log(`wrote no src/forms/drill-baseline.json: ${threw} sets threw, and a baseline without them would pass the next --compare`);
  else if (flags.save) writeBaseline(saved);
  else if (flags["save-new"]) {
    const next = withNewSets(existsSync(BASELINE) ? readBaseline() : {}, saved);
    added = next.added;
    if (added.length) writeFileSync(BASELINE, `${JSON.stringify({ sets: next.sets }, null, 2)}\n`);
    console.log(added.length ? `new in src/forms/drill-baseline.json: ${added.join(", ")}` : "src/forms/drill-baseline.json already has every set");
  }
  if (flags.compare) {
    if (!existsSync(BASELINE)) throw new Error("forms drill: no src/forms/drill-baseline.json to compare with; run --drill --save");
    // `--save-new` left the old entries alone, so the file still holds what they were; the sets it added are not moves.
    const named = Object.fromEntries(Object.entries(readBaseline()).filter(([set]) => sets.includes(set) && !added.includes(set)));
    for (const set of added) delete saved[set];
    const { moved, grown } = compareLines(named, saved);
    if (moved.length) console.log(`against the baseline:\n${moved.map((line) => `  ${line}`).join("\n")}`);
    if (grown.length) console.log(`${grown.length} ${grown.length === 1 ? "set has" : "sets have"} more texts than the baseline, results unchanged`);
    if (!moved.length && !grown.length) console.log("every set matches the baseline");
    if (moved.length) process.exitCode = 1;
  }
}

await main();
