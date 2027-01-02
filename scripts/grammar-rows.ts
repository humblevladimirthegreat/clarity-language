/**
 * The grammar tables' row tool (src/grammar/): checks the rows, lints the grammar files, reports coverage, rejection
 * statuses, the agent rulings ledger, prose and agent summary verdicts, the form-trigger report and the teaching-witness
 * report (`--teaching`), marks the witnesses pages already show as teaching (`--mark-teaching`), and renders each heading's generated block with its section
 * stamp (src/grammar/stamp.ts), which `--confirm` writes anew. The build runs it as the `grammar rows` job. Its modes combine in one run; the spec below says what each reads and when it fails.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { CliRefusal, defineCli } from "../src/define-cli.mjs";
import { checkGrammarFiles, coverage, pairId, rejectionStatuses, type CoverageItem, type CoverageRegistries, type Finding } from "../src/grammar/check.js";
import { citeProblem, citesIn, partQuote, splitAnchor } from "../src/grammar/cites.js";
import { REJECTION_IDS } from "../src/grammar/ids.generated.js";
import { GRAMMAR_FILES, GRAMMAR_SOURCES } from "../src/grammar/index.js";
import { constructionRegistry, REJECTIONS } from "../src/grammar/registry.js";
import { BLOCK_START, blockSite, headingLines, NO_CITE, pageBlocks, placeBlocks, renderBlocks, wordRuleLines, type Block, type Inventory } from "../src/grammar/render.js";
import { BADGE_START, pageBadges, placeBadges, type Badge } from "../src/grammar/trait-badge.js";
import { badStampLines, blockWithStamp, pageBlocksOf, stampBlocks, stampReport, staleStamps, stampWriter, type StampContext } from "../src/grammar/stamp.js";
import { grammarFilePath, grammarLiteralFiles, lintGrammarLiterals } from "../src/lint/grammar-literals.js";
import { acceptedWith, formTriggers, grammarAbsolutes, hasVerdict, judgedPages, proseVerdicts, rowCites, verdictProblems, type AbsoluteFinding } from "../src/lint/grammar-absolutes.js";
import { splitTagged } from "../src/lint/prose-sentences.js";
import { headingSummaries } from "../src/lint/agent-summaries.js";
import { comparedNow, toCompare, unknownTargets } from "../src/grammar/claim-stamps.js";
import { namedRoots } from "../src/grammar/claim-words.js";
import { claimsOf, parserOutcome } from "../src/grammar/claims.js";
import { briefFiles, COMPARED_FILE, keyGaps, readBriefed, writeBrief, type Briefed } from "./lib/claims-brief.ts";
import { claimFindings, confirmClaims, lacksClaim, needsClaim, readingsWith, readStamps, sentenceLines, sentencesOf, stampLines, tagClaims } from "./lib/grammar-rows-claims.ts";
import { lineFindings, truthFindings } from "../src/truth-check/row-check.js";
import { truthRules } from "../src/truth-check/rules.js";
import { expandFiles, expandRows } from "../src/grammar/expand.js";
import { HOME_KINDS, type HomeKind } from "../src/grammar/summary-homes.js";
import { pageSentences, renderedSummaries, STAGE_PAGES, textRef, type SayTemplate } from "../src/grammar/summary-text.js";
import { templateSay } from "../src/grammar/summary-templates.js";
import { parseWithTables } from "../src/parse/parse-core.js";
import { unlessRejected } from "../src/parse/try-parse.js";
import { adoptTeaching, markTeaching, type Adoption } from "../src/grammar/mark-teaching.js";
import { addVerdicts, type NewCite } from "../src/grammar/add-verdicts.js";
import { adoptableExamples, citedExamples, markableWitnesses, standsIn, teachingGaps, type SectionsOf } from "../src/grammar/teaching.js";
import { pageSections } from "../src/lint/learning-order.js";
import { auditOrder, parseRulings, RULING_RULES, RULINGS_FILE, rulingLine, rulingTargets, type RulingMark } from "../src/grammar/rulings.js";
import type { ConstructionRow, GrammarFile, WordRule } from "../src/grammar/types.js";
import { loadClosedWords } from "../src/closed-words.js";
import { CLASSES } from "../src/interpret/classes.js";
import { loadDefaultTables } from "../src/parse/default-tables.js";
import { PAIR_ROWS } from "../src/parse/scope.js";
import { parseOverlayCsv } from "../src/lexicon-search.js";
import { listMarkdown } from "../src/markdown-files.js";
import { GRAMMAR_DIR, grammarFile, readData, REPO_ROOT } from "../src/repo-paths.js";
import { gitRaw, type GitRun } from "./lib/git-run.ts";
import { tmpPath, tmpRel } from "../src/tmp-paths.js";
import { camelKind } from "./grammar-sets.ts";
import { clip } from "./lib/clip.ts";
import { HAND_WRITTEN, ImpactTraitError, TRAIT_VALUES } from "./lib/grammar-rows-impact-cells.ts";
import { ENGINE_TABLES, impactReport, ImpactNameError, NEW_FORMS, NOT_SEEN, reportLines, SEARCHED, STEPS_HELP, traitReport, type ExampleHit } from "./lib/grammar-rows-impact.ts";
import { showRows, ShowNameError } from "./lib/grammar-rows-show.ts";
import { ownSummaries, reportHomes } from "./lib/grammar-rows-own-text.ts";
import { revRefusal } from "./lib/grammar-git.ts";
import { grammarRefs } from "./page-refs.ts";

const MAX_PRINTED = 30;
const LOG = ["grammar-rows.txt"] as const;
const STATUSES_LOG = ["grammar-rows-statuses.txt"] as const;
const PROSE_LOG = ["grammar-rows-prose.txt"] as const;
const SUMMARIES_LOG = ["grammar-rows-summaries.txt"] as const;
const TRIGGERS_LOG = ["grammar-rows-form-triggers.txt"] as const;
const BANDS = ["beginner", "intermediate", "advanced"] as const;

const CLAIMS_LOG = ["grammar-rows-claims.txt"] as const;
const RULINGS_LOG = ["grammar-rows-rulings.txt"] as const;
const STAMPS_LOG = ["grammar-rows-stamps.txt"] as const;
const IMPACT_LOG = ["grammar-rows-impact.txt"] as const;
/** `--show` prints this many rows named by id in full, however long. */
const SHOWN_WHOLE = 5;

const cli = defineCli({
  summary:
    "The grammar tables' row tool (src/grammar/). A row names its page through its cite: `page.md#id`, the first cite\n" +
    "being where the row sits; a page name selects the files with a row that cites that page. With no flag it runs\n" +
    "--check on every file. Flags combine (the build runs --rulings --check --render --prose). A name after a flag that\n" +
    "takes none (`--render --write PAGE…`) is one more name of the last flag that takes names, and a flag given twice\n" +
    "adds to its names. A page given as a path must be the stage page its name finds (`docs/grammar/intermediate/word-reach.md`\n" +
    "or `intermediate/word-reach.md`); a cheat sheet's path is refused. Prints a summary; a list past about 30 lines goes\n" +
    "to tmp/logs/grammar-rows.txt.",
  flags: {
    check: {
      type: "string",
      value: "FILE",
      gathers: true,
      help:
        "check every row of the files src/grammar/index.ts lists (or only those named, by file or by a page their rows\n" +
        "cite; a file from the repo root or from src/grammar/, `hooks/discourse.ts`): witnesses, same/differ pairs, cites,\n" +
        "solver placeholders (src/grammar/check.ts), that each claim quotes whole sentences (src/lint/claim-sentences.ts), that each rule\n" +
        "sentence of a claimed page (`claimedPages`) has a claim or a noise verdict, and that\n" +
        "each truth rule does, parses, and says something of every gap of its pattern (src/truth-check/row-check.ts)",
    },
    "uncompared-ok": {
      type: "boolean",
      help: "with --check: list the claims and word groups that wait for a reader, but do not fail on them (for a leaf, whose claims are compared after it)",
    },
    page: {
      type: "string",
      value: "PAGE",
      help: "coverage: every construction id, rejection id, classification row and pair row whose anchor is on PAGE, and\nwhether some row names it",
    },
    lint: { type: "string", value: "FILE", gathers: true, help: "the grammar files (or those named) hold literals only (src/lint/grammar-literals.ts)" },
    statuses: {
      type: "boolean",
      help:
        "the rejection ids no row gives a status (`open` or `closed`) or states as a taught rule (`ruled`: a cited\n" +
        "`allowed` row): a count, never a failure; the list goes to tmp/logs/grammar-rows-statuses.txt",
    },
    rulings: {
      type: "boolean",
      help:
        "the agent rulings ledger (src/grammar/agent-rulings.tsv): counts of the unreviewed ones, the list in the audit's\n" +
        "reading order to a log, and a failure on a malformed line or an unknown target",
    },
    prose: {
      type: "string",
      value: "PAGE",
      gathers: true,
      help:
        "each prose sentence with an absolute (always, never, only, every, no) and its verdict (src/lint/grammar-absolutes.ts):\n" +
        "backed by a row's cite, or a `prose.noise` or `prose.pending` entry; with no page, the pages a file judges\n" +
        "(`prose.judged`). Fails on a sentence with no verdict on a judged page, and on a noise or pending quote the page\n" +
        "no longer holds; on a page no file judges, counts only (of the sentences in cited sections). The list goes to\n" +
        "tmp/logs/grammar-rows-prose.txt",
    },
    summaries: {
      type: "string",
      value: "PAGE|BAND",
      gathers: true,
      help:
        "how many agent summary sentences of each stage page come from row text and how many from sentences no row states,\n" +
        "of kind noise or pending (src/grammar/summary-text.ts), and how many from each data home (a reader note, choice\n" +
        "advice, a rejection's near miss, a sound row, the root rules; src/grammar/summary-homes.ts) and from a template (src/grammar/summary-templates.ts), per page and per band; with no name, every stage page, and\n" +
        "a band name (`beginner`) names its stage pages. A page whose summaries are written by hand is counted as such.\n" +
        "A report, never a failure. The list, each sentence with its owner, goes to tmp/logs/grammar-rows-summaries.txt",
    },
    claims: {
      type: "string",
      value: "PAGE|BAND|PAGE#ID",
      gathers: true,
      help:
        "the prose sentences that name a form and either say one thing works like another (*the same way*, *like any*) or are\n" +
        "rule sentences: a row quotes them and they speak of a whole group (*every*, *never*; src/lint/claim-sentences.ts).\n" +
        "Each stands with its claims in plain English, the words each leaves out by rule and how many it tries; one with\n" +
        "none (NO CLAIM) with the rows that quote it, their witnesses and rejection ids; and one with a noise verdict with\n" +
        "its reason. On the pages named (or every stage page), counted per band; a report, never a failure. The list goes\n" +
        "to tmp/logs/grammar-rows-claims.txt; of a section (topic.md#topic) it is printed here, with no count. `npm run claims`\n" +
        "tries the claims",
    },
    brief: {
      type: "string",
      value: "DIR",
      help:
        "with --claims: in place of the list, write into DIR the files of a reader who compares the claims with the pages and\n" +
        "sees nothing else (docs/meta/grammar-tables.md#claims-stamps): sentences.md, groups.md and key.md. They hold every\n" +
        "sentence and word group whose stamp is missing or old; the names after --claims, here PAGE#ID or group:ID, narrow them.\n" +
        "With --confirm-claims, which then takes no names: the brief whose sentences and groups to stamp",
    },
    unclaimed: {
      type: "boolean",
      help: "with --claims: list only the rule sentences with neither a claim nor a noise verdict, and try no claim, so it takes seconds",
    },
    "tag-claims": {
      type: "boolean",
      help: "give the quote of each claim the form tags its page has on the same spans, which `npm run claims` reads a part by;\nrewrites grammar files only, and `--check` fails on a quote whose tags are not its page's",
    },
    "confirm-claims": {
      type: "string",
      value: "PAGE|PAGE#ID|group:ID",
      gathers: true,
      help:
        "confirm a claimed sentence or a word group once a reader that did not write its claims has compared them: prints\n" +
        "each new or changed one of the page, section or group named, its claims in plain English, and stamps it in\n" +
        "data/claim-stamps.csv; written by `agent` in a Claude Code session, else `user`. With --brief DIR, stamps every\n" +
        "sentence and group the brief in DIR lists, once its reader's differences are settled, and names, without stamping it,\n" +
        "each one whose sentence or claims have changed since",
    },
    "form-triggers": {
      type: "string",
      value: "PAGE|BAND",
      gathers: true,
      help:
        "a report, never a failure: the prose sentences that hold a backticked form or letter and one of before, after,\n" +
        "must, cannot, instead, default, and have no verdict (src/lint/grammar-absolutes.ts `formTriggers`); with no name,\n" +
        "those of every stage page, counted per band; a band name names its stage pages. The list goes to tmp/logs/grammar-rows-form-triggers.txt",
    },
    teaching: {
      type: "string",
      value: "PAGE|BAND",
      gathers: true,
      help:
        "each quoted cite of an `allowed` construction row whose section shows none of the row's teaching witnesses and\n" +
        "that has no `noTeaching` reason (src/grammar/teaching.ts), per page, then a total and a count per band; names as\n" +
        "--summaries takes them, and with none every stage page. A report of what --check fails, which fails the build",
    },
    "mark-teaching": {
      type: "string",
      value: "FILE",
      gathers: true,
      help:
        "rewrite the grammar files (or those named, as --lint names them): each plain accept witness that already stands as\n" +
        "an example in a section its row cites becomes a teaching witness, `{ text: \"…\", teach: true }`; renders no page.\n" +
        "It marks every witness it can, whatever --check found; with --unmet, only those that close a finding",
    },
    unmet: {
      type: "boolean",
      help: "with --mark-teaching: mark only the witnesses that stand in a section --teaching lists for their row, and leave the\nother rows alone",
    },
    "adopt-examples": {
      type: "string",
      value: "FILE",
      gathers: true,
      help:
        "rewrite the grammar files (or those named): for each quoted cite --teaching lists, the first example of more than one\n" +
        "word in its section whose parse uses the row (its id or a member row's) becomes a teaching witness of the row; with\n" +
        "--from, the lines of a tab-separated file too, `ROW<TAB>EXAMPLE` or `ROW<TAB>noTeaching<TAB>ANCHOR<TAB>REASON` (ANCHOR a quoted cite's `page.md#id`); renders no page",
    },
    "add-verdicts": {
      type: "string",
      value: "FILE",
      gathers: true,
      help:
        "rewrite the grammar files (or only those named) with the cites of --from, one per\n" +
        "line (src/grammar/add-verdicts.ts): `cite<TAB>ROW<TAB>ANCHOR<TAB>QUOTE` appends a cite to the row; renders no page",
    },
    "own-summaries": {
      type: "string",
      value: "PAGE|BAND",
      gathers: true,
      help:
        "the coverage report of the agent summaries (src/grammar/own-summaries.ts), never a failure: each summary sentence at\n" +
        "the base commit (--base) beside the one the page has now, and each with no counterpart, by section. Names as\n" +
        "--summaries takes them, and with none every stage page. The report goes to tmp/out/summary-coverage.md",
    },
    base: { type: "string", value: "REF", help: "with --own-summaries: the commit whose summaries the report compares with (default: the fork from `main`)" },
    homes: {
      type: "string",
      value: "PAGE|BAND",
      gathers: true,
      help:
        "each owned summary sentence that names a data home beside what the home gives, by what the sentence is about,\n" +
        "never a failure: what a review reads before the owned text goes. Names as --summaries takes them, and with none\n" +
        "every stage page. The report goes to tmp/out/summary-homes.md",
    },
    from: { type: "string", value: "TSV", help: "with --adopt-examples or --add-verdicts: the lines to write, one per line" },
    render: {
      type: "string",
      value: "PAGE|FILE",
      gathers: true,
      help:
        "each heading's generated block (src/grammar/render.ts), beside its agent summary on every grammar page a row cites\n" +
        "(or only the pages named), and after them a trial heading's plain-words trait badge (src/grammar/trait-badge.ts):\n" +
        "fails when a page's blocks or badges are stale. A grammar file (as --check names one, `hooks/joined.ts`) prints its\n" +
        "rows' blocks instead, every anchor's, a meta page's too, then its word rules (which no page block shows); never written.\n" +
        "Also fails a block whose stamp no longer matches its rows (src/grammar/stamp.ts), with or without --write, and prints\n" +
        "the comparison --confirm prints. On a stage page each heading's agent summary line is\n" +
        "written from the sentences the grammar files own (src/grammar/summary-text.ts), and one that differs fails with the\n" +
        "sentences that differ",
    },
    confirm: {
      type: "string",
      value: "PAGE#ID",
      gathers: true,
      help:
        "confirm a section after its prose and agent summary are edited, or read and found still right: prints each of its\n" +
        "blocks' comparison (the rows that changed since the stamp, with the fields that differ, the sentences they quote, the\n" +
        "summary), then writes the page with a new stamp on each block of the section the id is in, saying whether the\n" +
        "section's prose and summary changed since the last stamp; written by `agent` in a Claude Code session, else `user`",
    },
    "bare-confirms": {
      type: "boolean",
      help: "list every block whose last stamp is a confirm that found its section's prose and summary unchanged, with who confirmed it; a report, never a failure",
    },
    write: { type: "boolean", help: "with --render: write the stale blocks, badges and rendered summary lines of the pages (never a grammar file); ends with the cites whose quote --check will refuse as part of a sentence, which do not fail it" },
    trait: {
      type: "string",
      value: "KEY=VALUE",
      help:
        "with --impact: derive the tables again with the trait set on the family rows in view, and print in place of the\n" +
        "report each cell whose value moves (with the sentence its cite quotes), each override that would then disagree with\n" +
        "the derivation, and each pair row that changes; it writes nothing. The box and carry tables read the traits of their\n" +
        "own rows (boundaries.ts, discourse-slots.ts), so a family's trait moves their cells only through its carried slot.\n" +
        "KEY and its values: " + Object.entries(TRAIT_VALUES).map(([k, v]) => `${k} (${v.join(", ")})`).join("; ") + ". Refused for\n" +
        "another value, or with no family row in view",
    },
    impact: {
      type: "string",
      value: "NAME",
      gathers: true,
      help:
        "a report, never a failure, of what a change to the rows NAME selects reaches, run before the change: a construction\n" +
        "id (a set row's id selects its member rows), an id prefix ending in `*`, or a grammar file as --check names one\n" +
        "(every row in it); a NAME that matches no row is refused. Its sections: the rows in view; the teaching sections\n" +
        "their cite fields name, by page, marking a section whose block shows a row in view (it needs --confirm after);\n" +
        "the doc examples whose parse uses a row's id, by page and section, over " + SEARCHED.join(" and ") + ", with the\n" +
        "find.mjs commands that list and rewrite them; the allowed rows no example uses; the other rows whose witnesses\n" +
        "use an id in view; the links into each teaching section (page-refs); the rejection rows in view or in their\n" +
        "files; the regeneration steps that apply; the engine tables (" + ENGINE_TABLES.join(", ") + "): for each family in\n" +
        "view (a family row, or the family a construction row reads) its derived cells, the profile fields its traits give,\n" +
        "its column of the box table and its carried slot's row of the carry table, each with its cite from the cite map\n" +
        "and each override marked, the fields still written by hand (" + HAND_WRITTEN.join(", ") + ") marked so; the box and\n" +
        "slot cells that cite a teaching section in view; and the rows in view a word-kind or shared trait writes, with the\n" +
        "fields it writes. A step applies by these rules: " + STEPS_HELP + ".\n" +
        "Not seen: " + NOT_SEEN + " " + NEW_FORMS + " Past about 30 lines the report goes to tmp/logs/grammar-rows-impact.txt",
    },
    show: {
      type: "string",
      value: "NAME",
      gathers: true,
      help:
        "a report, never a failure: the rows NAME selects, printed short, without their solver notes: a row id, or '~REGEX' (quoted)\n" +
        "for each row with a quote or a witness that matches. Each row's id, file, status, message, slots, quoted cites (for a\n" +
        "~REGEX only those that match) and witnesses, each line clipped. Past about 30 lines the list goes to\n" +
        "tmp/logs/grammar-rows.txt, unless it is " + SHOWN_WHOLE + " rows or fewer named by id. For the page's side: npm run outline -- --prose PAGE#ID --grep REGEX",
    },
  },
  exits: { 0: "no finding", 1: ["a finding", "a coverage id no row names"] },
});

/** A bad argument found after the command line is read: `main` refuses it in one line, with exit 2. */
export class ArgError extends Error {}

export type Args = {
  check?: string[];
  uncomparedOk?: true;
  page?: string;
  lint?: string[];
  render?: string[];
  write?: true;
  statuses?: true;
  prose?: string[];
  summaries?: string[];
  claims?: string[];
  brief?: string;
  unclaimed?: true;
  formTriggers?: string[];
  teaching?: string[];
  markTeaching?: string[];
  unmet?: true;
  adoptExamples?: string[];
  addVerdicts?: string[];
  ownSummaries?: string[];
  base?: string;
  homes?: string[];
  from?: string;
  rulings?: true;
  confirm?: string[];
  tagClaims?: boolean;
  confirmClaims?: string[];
  bareConfirms?: true;
  impact?: string[];
  trait?: string;
  show?: string[];
};

/** The flags and their names, by the spec's rules; a bad argument throws a `CliRefusal` or an `ArgError`. */
export function parseArgs(argv: string[]): Args {
  const { flags } = cli.read(argv);
  const args: Args = {};
  for (const name of ["check", "lint", "prose", "render", "confirm", "claims"] as const) if (flags[name]) args[name] = flags[name];
  if (flags["uncompared-ok"]) args.uncomparedOk = true;
  if (args.uncomparedOk && !args.check) throw new ArgError("--uncompared-ok goes with --check");
  if (flags.brief !== undefined) args.brief = flags.brief;
  if (flags.unclaimed) args.unclaimed = true;
  if (args.unclaimed && (!args.claims || args.brief !== undefined)) throw new ArgError("--unclaimed goes with --claims, and not with --brief");
  if (flags.summaries) args.summaries = flags.summaries;
  if (flags["form-triggers"]) args.formTriggers = flags["form-triggers"];
  if (flags.teaching) args.teaching = flags.teaching;
  if (flags["mark-teaching"]) args.markTeaching = flags["mark-teaching"];
  if (flags.unmet) args.unmet = true;
  if (args.unmet && !args.markTeaching) throw new ArgError("--unmet goes with --mark-teaching");
  if (flags["adopt-examples"]) args.adoptExamples = flags["adopt-examples"];
  if (flags["add-verdicts"]) args.addVerdicts = flags["add-verdicts"];
  if (flags["own-summaries"]) args.ownSummaries = flags["own-summaries"];
  if (flags.homes) args.homes = flags.homes;
  if (flags.base !== undefined) args.base = flags.base;
  if (args.base && !args.ownSummaries) throw new ArgError("--base goes with --own-summaries");
  if (flags.from !== undefined) args.from = flags.from;
  if (args.from && !args.adoptExamples && !args.addVerdicts) throw new ArgError("--from goes with --adopt-examples or --add-verdicts");
  if (args.addVerdicts && !args.from) throw new ArgError("--add-verdicts needs --from TSV");
  if (flags["tag-claims"]) args.tagClaims = true;
  if (flags["confirm-claims"]) args.confirmClaims = flags["confirm-claims"];
  if (args.brief !== undefined && !args.claims === !args.confirmClaims) throw new ArgError("--brief goes with --claims or with --confirm-claims");
  if (args.brief !== undefined && args.confirmClaims?.length) throw new ArgError("--confirm-claims takes names or --brief, not both");
  if (flags["bare-confirms"]) args.bareConfirms = true;
  if (flags.impact) args.impact = flags.impact;
  if (flags.trait !== undefined) args.trait = flags.trait;
  if (args.trait && !args.impact) throw new ArgError("--trait goes with --impact");
  if (flags.show) args.show = flags.show;
  if (args.show?.length === 0) throw new ArgError("--show needs a row id or '~REGEX'");
  if (flags.page !== undefined) args.page = flags.page;
  if (flags.write) args.write = true;
  if (flags.statuses) args.statuses = true;
  if (flags.rulings) args.rulings = true;
  if (args.write && !args.render) throw new ArgError("--write goes with --render");
  // The render reads the grammar files as they were loaded, so it runs after the move, in a run of its own.
  const modes = [args.check, args.page, args.lint, args.render, args.statuses, args.prose, args.summaries, args.claims, args.formTriggers, args.teaching, args.markTeaching, args.adoptExamples, args.addVerdicts, args.ownSummaries, args.homes, args.rulings, args.confirm, args.tagClaims, args.confirmClaims, args.bareConfirms, args.impact, args.show];
  if (modes.every((m) => m === undefined)) args.check = [];
  return args;
}

/**
 * A page argument's file name. A bare name is looked up as before; a path (one with a `/`) is accepted only when the
 * name's lookup finds the file the path names, from the repo root or from docs/grammar/, so a cheat sheet or another
 * folder's page of the same name is refused rather than read as the stage page.
 */
export function pageName(arg: string): string {
  const name = arg.split("/").pop()!;
  const path = name ? grammarPath(name) : undefined;
  if (!arg.includes("/")) {
    if (!path) throw new ArgError(`not a grammar page: ${arg}`);
    return name;
  }
  if (path && (resolve(REPO_ROOT, arg) === path || resolve(GRAMMAR_DIR, arg) === path)) return name;
  throw new ArgError(`${arg} is not a grammar stage page; give a page name (word-reach.md) or its path under docs/grammar/<band>/`);
}

/** Print up to MAX_PRINTED lines; past that, write them all to the log and print where. */
function printList(title: string, lines: string[]): void {
  if (lines.length === 0) return;
  if (lines.length <= MAX_PRINTED) {
    console.log(title);
    for (const l of lines) console.log(`  ${l}`);
    return;
  }
  const path = tmpPath("logs", ...LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${title}\n${lines.map((l) => `  ${l}`).join("\n")}\n`);
  console.log(`${title} ${lines.length} lines, in ${tmpRel("logs", ...LOG)}`);
}

/** The pages a file's cites name (`page.md` of each `page.md#id`). */
function citedPages(file: GrammarFile): Set<string> {
  return new Set(citesIn(file).map((c) => splitAnchor(c.anchor).page).filter(Boolean));
}

/** The files named by file, or by a page one of their rows cites. */
function selectFiles(names: string[]): GrammarFile[] {
  if (names.length === 0) return [...GRAMMAR_FILES];
  const named = (f: GrammarFile, n: string) => f.file === grammarFilePath(n) || citedPages(f).has(n.split("/").pop()!);
  const unknown = names.filter((n) => !GRAMMAR_FILES.some((f) => named(f, n)));
  if (unknown.length) throw new ArgError(`no file in src/grammar/index.ts is, or has a row citing, ${unknown.join(", ")}`);
  return GRAMMAR_FILES.filter((f) => names.some((n) => named(f, n)));
}

/** Whether `--check` passes, by how many lines each of its lists has. `uncomparedOk` (`--uncompared-ok`) leaves out only the claims and word groups that wait for a reader. */
export function checkPasses(counts: { findings: number; claims: number; uncompared: number; truths: number }, uncomparedOk = false): boolean {
  return counts.findings === 0 && counts.claims === 0 && (uncomparedOk || counts.uncompared === 0) && counts.truths === 0;
}

function runCheck(names: string[], uncomparedOk?: boolean): boolean {
  const files = selectFiles(names);
  const tables = loadDefaultTables();
  // A grammar page by name, else a meta page (every-program.ts cites solver.md); undefined is `CheckDeps`'s "no such page", which the check reports as a finding on each cite to it.
  const pageText = (page: string) => {
    for (const path of [grammarFile(page), join(REPO_ROOT, "docs/meta", page)]) if (existsSync(path)) return readFileSync(path, "utf8");
    return undefined;
  };
  // Each page is read once in this check: thousands of claims cite about a hundred pages.
  const texts = new Map<string, string | undefined>();
  const readPage = (page: string) => {
    if (!texts.has(page)) texts.set(page, pageText(page));
    return texts.get(page);
  };
  // Every family of the grammar, so a scoped run derives the cases a member's traits cite from another file's family.
  const families = GRAMMAR_FILES.flatMap((file) => file.families ?? []);
  const { rows, findings } = checkGrammarFiles(files, { tables, readPage, teachingPage: (page) => existsSync(grammarFile(page)), families, sources: GRAMMAR_SOURCES });
  const byKind = new Map<string, number>();
  for (const f of findings) byKind.set(f.kind, (byKind.get(f.kind) ?? 0) + 1);
  const counts = [...byKind].map(([k, n]) => `${n} ${k}`).join(", ");
  console.log(`grammar-rows --check: ${files.length} files, ${rows} rows, ${findings.length} findings${counts ? ` (${counts})` : ""}`);
  printList("findings:", findings.map((f: Finding) => `${f.file} ${f.row} [${f.kind}] ${f.message}`));
  const ofClaims = claimFindings(files, GRAMMAR_SOURCES, readPage);
  const claims = claimsOf(files).length;
  const claimsWrong = ofClaims.reduce((n, { lines }) => n + lines.length, 0);
  if (claims) console.log(`grammar-rows --check: ${claims} claim(s), ${claimsWrong} finding(s)`);
  for (const { title, lines } of ofClaims) printList(title, lines);
  const unstamped = files.length === GRAMMAR_SOURCES.length ? stampLines(claimsOf(GRAMMAR_SOURCES)) : [];
  printList("claims and word groups to compare with what the pages say, by a reader that did not write them, then `npm run grammar-rows -- --confirm-claims PAGE#ID|group:ID`:", unstamped);
  const own = GRAMMAR_SOURCES.filter(({ file }) => files.some((f) => f.file === file));
  const truths = truthRules(own);
  const truthsWrong = [...truthFindings(truths, parserOutcome(tables), readPage), ...lineFindings(own)];
  console.log(`grammar-rows --check: ${truths.length} truth rule(s), ${truthsWrong.length} finding(s)`);
  printList("truth rules that do not hold together, and solver lines with no rule and no reason (docs/meta/truth-check.md#truth-rules):", truthsWrong);
  return checkPasses({ findings: findings.length, claims: claimsWrong, uncompared: unstamped.length, truths: truthsWrong.length }, uncomparedOk);
}

/**
 * The registries coverage reads: the row registry's construction and rejection ids (by code point, so `--page` lists
 * its ids no row names in an order that does not move with the rows), the classification keys (`CLASSES`), the pair
 * table.
 */
function registries(): CoverageRegistries {
  const constructions = constructionRegistry(loadDefaultTables().overlays.values());
  return {
    construction: [...constructions].sort(([a], [b]) => byCodePoint(a, b)).map(([id, e]) => ({ id, anchors: [e.anchor] })),
    rejection: REJECTION_IDS.map((id) => ({ id, anchors: [REJECTIONS[id]!.anchor] })),
    class: Object.entries(CLASSES).map(([id, row]) => ({ id, anchors: [row.anchor] })),
    pair: PAIR_ROWS.map((row) => ({ id: pairId(row.pair[0], row.pair[1]), anchors: row.cases.flatMap((c) => c.anchors) })),
  };
}

const byCodePoint = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

function runPage(page: string): boolean {
  const items = coverage(page, GRAMMAR_FILES, registries());
  const missing = items.filter((i) => !i.named);
  const kinds = ["construction", "rejection", "class", "pair"] as const;
  const counts = kinds.map((k) => `${items.filter((i) => i.kind === k).length} ${k}`).join(", ");
  console.log(`grammar-rows --page ${page}: ${items.length} ids (${counts}); ${missing.length} named by no row`);
  printList("named by no row:", missing.map((i: CoverageItem) => `${i.kind} ${i.id}`));
  return missing.length === 0;
}

function runLint(names: string[]): boolean {
  const findings = lintGrammarLiterals(names.length ? names : undefined);
  console.log(`grammar-rows --lint: ${names.length || grammarLiteralFiles().length} files, ${findings.length} finding(s)`);
  printList("not a literal:", findings.map((f) => `${f.file}:${f.line}: ${f.message}`));
  return findings.length === 0;
}

/** The rejection ids with no status: a count, with the list in the log (each section by code point). Never a failure. */
function runStatuses(): boolean {
  const items = rejectionStatuses(GRAMMAR_FILES, REJECTION_IDS);
  const count = (status: string) => items.filter((i) => i.status === status).length;
  const without = items.filter((i) => i.status === "noStatus" || i.status === "noRow");
  const path = tmpPath("logs", ...STATUSES_LOG);
  mkdirSync(dirname(path), { recursive: true });
  const section = (title: string, status: string) => [`${title} (${count(status)}):`, ...items.filter((i) => i.status === status).map((i) => `  ${i.id}`)];
  const text = [
    `rejection ids: ${items.length}; no status: ${without.length}`,
    ...section("a row enforces it with no status", "noStatus"),
    ...section("no row enforces it", "noRow"),
    ...section("ruled (a cited row states it as a taught rule)", "ruled"),
    ...section("open", "open"),
    ...section("closed", "closed"),
  ];
  writeFileSync(path, `${text.join("\n")}\n`);
  console.log(
    `grammar-rows --statuses: ${without.length} of ${items.length} rejection ids have no status (${count("noRow")} with no row, ${count("noStatus")} with a row that gives none); ${count("ruled")} ruled, ${count("open")} open, ${count("closed")} closed; list in ${tmpRel("logs", ...STATUSES_LOG)}`,
  );
  return true;
}

/**
 * Each page's sentences with an absolute and their verdicts (with no page, the judged pages): counts, the list in the
 * log. Fails on a sentence with no verdict on a judged page, and on a noise or pending entry that fails its cite check.
 */
/**
 * The agent rulings ledger (src/grammar/rulings.ts): fails on a malformed line or a target that is no row id and no
 * `page.md#id` of an existing grammar or meta page; the list, in the audit's reading order, goes to the log.
 */
function runRulings(): boolean {
  const ids = rulingTargets(GRAMMAR_FILES);
  const pageExists = (target: string) => {
    const page = /^([\w.-]+\.md)(#[\w-]+)?$/.exec(target)?.[1];
    return page !== undefined && [grammarFile(page), join(REPO_ROOT, "docs/meta", page)].some((path) => existsSync(path));
  };
  const { rulings, problems } = parseRulings(readFileSync(join(REPO_ROOT, RULINGS_FILE), "utf8"), (t) => ids.has(t) || pageExists(t));
  const open = rulings.filter((r) => !r.reviewed);
  const mark = (m: RulingMark) => open.filter((r) => r.marks.includes(m)).length;
  const byRule = RULING_RULES.map((rule) => [rule, open.filter((r) => r.rule === rule).length] as const).filter(([, n]) => n > 0);
  const path = tmpPath("logs", ...RULINGS_LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${auditOrder(rulings).map(rulingLine).join("\n")}\n`);
  console.log(
    `grammar-rows --rulings: ${rulings.length} ruling(s), ${open.length} unreviewed (${mark("load-bearing")} load-bearing, ${mark("flagged")} flagged, ${mark("tentative")} tentative${byRule.length ? `; ${byRule.map(([rule, n]) => `${n} ${rule}`).join(", ")}` : ""}); ${problems.length} problem(s); list in ${tmpRel("logs", ...RULINGS_LOG)}`,
  );
  printList("problems:", problems.map((p) => `${RULINGS_FILE}:${p.line} ${p.message}`));
  return problems.length === 0;
}

/** A grammar page's Markdown, or undefined when it is no page under docs/grammar/. */
const readGrammarPage = (page: string): string | undefined => (grammarPath(page) ? readFileSync(grammarPath(page)!, "utf8") : undefined);

/** Each stage page (`page.md`) with its band, in band then page order. */
function stagePages(): { page: string; band: string }[] {
  const order = (band: string) => (BANDS as readonly string[]).indexOf(band);
  return listMarkdown(GRAMMAR_DIR)
    .map((path) => relative(GRAMMAR_DIR, path).split("/"))
    .filter((parts) => parts.length === 2 && order(parts[0]!) >= 0)
    .map(([band, page]) => ({ page: page!, band: band! }))
    .sort((a, b) => order(a.band) - order(b.band) || a.page.localeCompare(b.page));
}

/** A page's band: the stage folder it sits in, or `other` (a recipe page, a lesson). */
function bandOf(page: string): string {
  const folder = relative(GRAMMAR_DIR, grammarPath(page) ?? "").split("/")[0]!;
  return (BANDS as readonly string[]).includes(folder) ? folder : "other";
}

/** The pages `--summaries` and `--form-triggers` names give: a band name gives its stage pages, any other name its page (`pageName`). */
export function pagesNamed(names: readonly string[]): string[] {
  const stage = stagePages();
  return [...new Set(names.flatMap((n) => ((BANDS as readonly string[]).includes(n) ? stage.filter((p) => p.band === n).map((p) => p.page) : [pageName(n)])))];
}

/** How many summary sentences of a page or a band come from a row's text and from each kind no row states, and how many of the rows' have a part no field states. */
type Sources = { pages: number; template: number; row: number; noise: number; pending: number; part: number } & Record<HomeKind, number>;
const sourcesLine = (t: Sources) =>
  `${t.template + t.row + t.noise + t.pending + HOME_KINDS.reduce((n, k) => n + t[k], 0)} summary sentence(s): ${t.template} from a template, ${t.row} from row text${t.part ? ` (${t.part} with a pending part)` : ""}, ${t.noise} from noise-kind text, ${t.pending} from pending-kind text` +
  `, ${t.reader} from a reader note, ${t.choose} from choice advice, ${t.near} from a near miss, ${t.sound} from a sound row, ${t.root} from the root rules`;

/** `--summaries`: where each agent summary sentence of the pages comes from, counted per page and per band, and the rules no field states (`pending`), by row. A report. */
function runSummaries(names: string[]): void {
  const pages = names.length ? pagesNamed(names) : stagePages().map((p) => p.page);
  const lines: string[] = [];
  const pageLines: string[] = [];
  const bands = new Map<string, Sources>();
  const missing: string[] = [];
  const say = sayTemplate();
  for (const page of pages) {
    if (!STAGE_PAGES.has(page)) {
      const held = headingSummaries(readFileSync(grammarPath(page)!, "utf8")).flatMap((h) => (h.text === undefined ? [] : splitTagged(h.text)));
      pageLines.push(`grammar-rows --summaries ${page}: ${held.length} summary sentence(s), written by hand`);
      continue;
    }
    const own = [...pageSentences(page, GRAMMAR_SOURCES, say)].flatMap(([id, sentences]) => sentences.map((s) => ({ id, s })));
    const from = (k: "row" | "noise" | "pending" | "template" | HomeKind) => own.filter(({ s }) => s.kind === k).length;
    const homes = Object.fromEntries(HOME_KINDS.map((k) => [k, from(k)])) as Record<HomeKind, number>;
    const count: Sources = { pages: 1, template: from("template"), row: from("row"), noise: from("noise"), pending: from("pending"), part: own.filter(({ s }) => s.pending !== undefined).length, ...homes };
    const band = bands.get(bandOf(page)) ?? { pages: 0, template: 0, row: 0, noise: 0, pending: 0, part: 0, reader: 0, choose: 0, near: 0, sound: 0, root: 0 };
    for (const k of Object.keys(count) as (keyof Sources)[]) band[k] += count[k];
    bands.set(bandOf(page), band);
    pageLines.push(`grammar-rows --summaries ${page}: ${sourcesLine(count)}`);
    for (const { id, s } of own) {
      lines.push(`${page} #${id} [${textRef(s, "")}]${s.why ?? s.pending ? ` why: ${s.why ?? s.pending}` : ""}\n    ${s.says}`);
      const lacks = s.kind === "pending" ? s.why : s.pending;
      if (lacks !== undefined) missing.push(`${s.kind === "pending" ? `no row (${s.file})` : s.owner} | ${page}#${id} | ${lacks}\n    ${s.says}`);
    }
  }
  if (pageLines.length <= MAX_PRINTED) for (const l of pageLines) console.log(l);
  for (const [band, t] of bands) console.log(`grammar-rows --summaries ${band}: ${t.pages} page(s), ${sourcesLine(t)}`);
  const path = tmpPath("logs", ...SUMMARIES_LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${[...pageLines, "", `missing fields: ${missing.length} rule(s) only owned text states, by row, with the field each lacks`, ...missing.sort(), "", "every sentence:", ...lines].join("\n")}\n`);
  console.log(`grammar-rows --summaries: ${missing.length} rule(s) only owned text states, each with the field it lacks`);
  console.log(`list in ${tmpRel("logs", ...SUMMARIES_LOG)}`);
}

/** `--claims --brief`: the files of a reader who compares what nobody has confirmed as it stands, of the targets named or all of it. Writes none, and fails, when their key leaves a part of a slot unexplained, since its reader may judge wrongly. */
function runClaimsBrief(dir: string, targets: string[]): boolean {
  const claims = claimsOf(GRAMMAR_SOURCES);
  const now = comparedNow(claims);
  const stamps = readStamps();
  const unknown = unknownTargets(now, stamps, targets);
  if (unknown.length) throw new ArgError(`--brief: no claimed sentence and no word group is of ${unknown.join(", ")}; name PAGE#ID or group:ID`);
  const gaps = keyGaps(claims);
  if (gaps.length) {
    console.error(`grammar-rows --claims --brief: no file written: the readers' key does not explain ${gaps.length} part(s) of a slot that a claim or a word group uses; add each to its key in scripts/lib/claims-brief.ts:\n${gaps.map((gap) => `  ${gap}`).join("\n")}`);
    return false;
  }
  const tables = loadDefaultTables();
  const pages = stagePages().map(({ page }) => ({ page, markdown: readFileSync(grammarPath(page)!, "utf8") }));
  const files = briefFiles(toCompare(now, stamps, targets), readingsWith(GRAMMAR_FILES, tables), { tables, roots: namedRoots(GRAMMAR_FILES) }, pages);
  for (const line of writeBrief(dir, files)) console.log(line);
  return true;
}

/** `--confirm-claims --brief`: what the brief in `dir` lists, refused when `dir` holds no brief, or one from before it kept the list. */
function briefedIn(dir: string): Briefed[] {
  if (!existsSync(join(dir, COMPARED_FILE))) throw new ArgError(`--brief: ${dir} has no ${COMPARED_FILE}, which --claims --brief writes`);
  return readBriefed(dir);
}

/**
 * `--claims`: each sentence that a claim is for, on the pages named (or every stage page), with its claims; with `unclaimed`, only
 * the rule sentences that need one, trying none. The list of a section named (PAGE#ID) is printed, that of a page goes to the log. A report.
 */
function runClaimsList(names: string[], unclaimed = false): boolean {
  const sections = names.filter((name) => name.includes("#"));
  const whole = names.filter((name) => !name.includes("#"));
  const pages = names.length ? pagesNamed(whole) : stagePages().map((p) => p.page);
  const sentences = sentencesOf(GRAMMAR_FILES, claimsOf(GRAMMAR_SOURCES));
  const read = readingsWith(GRAMMAR_FILES, loadDefaultTables());
  for (const name of sections) {
    const { page: given, id } = splitAnchor(name);
    const page = pageName(given);
    const listed = sentences(page, readFileSync(grammarPath(page)!, "utf8")).filter((s) => s.anchor === `${page}#${id}` && (!unclaimed || lacksClaim(s)));
    console.log(listed.length ? listed.map((sentence) => sentenceLines(sentence, read)).join("\n") : `${name}: no sentence to list (the section has none, or the page has no such section)`);
  }
  if (pages.length === 0) return true;
  const lines: string[] = [];
  const bands = new Map<string, Record<"likeness" | "likenessLeft" | "rules" | "rulesLeft", number>>();
  for (const page of pages) {
    const band = bands.get(bandOf(page)) ?? { likeness: 0, likenessLeft: 0, rules: 0, rulesLeft: 0 };
    bands.set(bandOf(page), band);
    for (const sentence of sentences(page, readFileSync(grammarPath(page)!, "utf8"))) {
      const left = needsClaim(sentence);
      if (sentence.likeness) band.likeness++;
      if (sentence.likeness && left) band.likenessLeft++;
      if (sentence.rule) band.rules++;
      if (sentence.rule && left) band.rulesLeft++;
      if (!unclaimed || lacksClaim(sentence)) lines.push(sentenceLines(sentence, read));
    }
  }
  for (const [band, n] of bands)
    console.log(`grammar-rows --claims ${band}: ${n.likeness} sentence(s) that say one thing works like another, ${n.likenessLeft} with no claim; ${n.rules} rule sentence(s), ${n.rulesLeft} with no claim`);
  const path = tmpPath("logs", ...CLAIMS_LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${lines.join("\n")}\n`);
  if (lines.length) console.log(`list in ${tmpRel("logs", ...CLAIMS_LOG)}`);
  return true;
}

/**
 * `--form-triggers`: the prose sentences with a backticked form or letter and a word of order or requirement that have
 * no verdict, on the pages named (or every stage page), counted per band. A report: it never fails.
 */
function runFormTriggers(names: string[]): boolean {
  const pages = names.length ? pagesNamed(names) : stagePages().map((p) => p.page);
  const options = { verdicts: proseVerdicts(GRAMMAR_FILES), accepted: acceptedWith(loadDefaultTables()) };
  const cites = rowCites(expandFiles(GRAMMAR_FILES));
  const lines: string[] = [];
  const bands = new Map<string, { sentences: number; pages: number }>();
  for (const page of pages) {
    const none = formTriggers(page, readFileSync(grammarPath(page)!, "utf8"), cites, options).filter((f) => !hasVerdict(f));
    const band = bands.get(bandOf(page)) ?? { sentences: 0, pages: 0 };
    band.sentences += none.length;
    band.pages++;
    for (const f of none) lines.push(`${page}:${f.line} #${f.section} [${f.verdict}] (${f.words.join(", ")})\n    ${f.sentence.replace(/\s+/g, " ")}`);
    bands.set(bandOf(page), band);
  }
  const which = names.length ? "the pages named" : "every stage page";
  console.log(`grammar-rows --form-triggers: sentences with a backticked form and a word of order or requirement, and no verdict, on ${which} (a report, never a failure)`);
  for (const [band, t] of bands)
    console.log(`grammar-rows --form-triggers ${band}: ${t.sentences} on ${t.pages} page(s)`);
  const path = tmpPath("logs", ...TRIGGERS_LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${lines.join("\n")}\n`);
  if (lines.length) console.log(`list in ${tmpRel("logs", ...TRIGGERS_LOG)}`);
  return true;
}

/** The pages' sections and Markdown, as the row check builds them, each page read once. */
function sectionsReader(): SectionsOf {
  const pages = new Map<string, ReturnType<SectionsOf>>();
  return (page) => {
    if (!pages.has(page)) {
      const markdown = readGrammarPage(page);
      pages.set(page, markdown === undefined ? undefined : { ...pageSections(page, markdown), markdown });
    }
    return pages.get(page);
  };
}

/** `--teaching`: the quoted cites of `allowed` rows whose section shows no teaching witness, on the pages named (or every stage page), per page, then counted per band. It fails on any, as --check does. */
function runTeaching(names: string[]): boolean {
  const pages = names.length ? pagesNamed(names) : stagePages().map((p) => p.page);
  const gaps = teachingGaps(expandFiles(GRAMMAR_FILES).flatMap((f) => f.constructions ?? []), sectionsReader());
  const lines: string[] = [];
  const bands = new Map<string, { pages: number; gaps: number }>();
  for (const page of pages) {
    const own = gaps.filter((g) => g.page === page);
    if (own.length) lines.push(`${page}: ${own.length}`, ...own.map((g) => `  ${g.row} | ${g.anchor} | "${g.quote.replace(/\s+/g, " ")}"`));
    const band = bands.get(bandOf(page)) ?? { pages: 0, gaps: 0 };
    band.pages++;
    band.gaps += own.length;
    bands.set(bandOf(page), band);
  }
  printList("quoted cites of allowed rows whose section shows no teaching witness:", lines);
  const total = [...bands.values()].reduce((n, b) => n + b.gaps, 0);
  console.log(`grammar-rows --teaching: ${total} quoted cite(s) with no teaching witness on ${pages.length} page(s)`);
  for (const [band, t] of bands) console.log(`grammar-rows --teaching ${band}: ${t.gaps} on ${t.pages} page(s)`);
  return total === 0;
}

/** The `--from` file's lines by row id: `ROW<TAB>EXAMPLE` adds a witness, `ROW<TAB>noTeaching<TAB>ANCHOR<TAB>REASON` a reason for one quoted cite. */
function adoptionsFrom(path: string): Map<string, { witnesses: string[]; reasons: Map<string, string> }> {
  const out = new Map<string, { witnesses: string[]; reasons: Map<string, string> }>();
  for (const line of readFileSync(path, "utf8").split("\n")) {
    if (!line.trim()) continue;
    const cells = line.split("\t");
    const entry = out.get(cells[0]!) ?? { witnesses: [], reasons: new Map<string, string>() };
    out.set(cells[0]!, entry);
    if (cells.length === 2) entry.witnesses.push(cells[1]!);
    else if (cells.length === 4 && cells[1] === "noTeaching" && cells[2]!.includes("#")) entry.reasons.set(cells[2]!, cells[3]!);
    else throw new ArgError(`--from ${path}: not ROW<TAB>EXAMPLE nor ROW<TAB>noTeaching<TAB>ANCHOR<TAB>REASON: ${line}`);
  }
  return out;
}

/** `--adopt-examples`: each grammar file (or those named) rewritten with the section examples that use a row made its teaching witnesses (`adoptableExamples`), and the `--from` lines. */
function runAdoptExamples(names: string[], from: string | undefined): boolean {
  const paths = new Set(names.map(grammarFilePath));
  const unknown = [...paths].filter((p) => !GRAMMAR_FILES.some((f) => f.file === p));
  if (unknown.length) throw new ArgError(`not a file in src/grammar/index.ts: ${unknown.join(", ")}`);
  const sectionsOf = sectionsReader();
  const tables = loadDefaultTables();
  const constructionsOf = (text: string) => unlessRejected(() => parseWithTables(text.normalize("NFC").trim(), tables, { constructions: true }).constructions ?? []);
  const given = from ? adoptionsFrom(from) : new Map<string, { witnesses: string[]; reasons: Map<string, string> }>();
  let added = 0;
  let reasons = 0;
  const unfound = new Set(given.keys());
  for (const file of GRAMMAR_FILES.filter((f) => !paths.size || paths.has(f.file))) {
    const adoptions = new Map<string, Adoption>();
    for (const row of file.constructions ?? []) {
      const own = given.get(row.id);
      const found = from ? [] : adoptableExamples(row, expandRows([row]), sectionsOf, constructionsOf);
      const witnesses = [...found, ...(own?.witnesses ?? [])];
      if (witnesses.length || own?.reasons.size) adoptions.set(row.id, { witnesses, ...(own?.reasons.size ? { reasons: own.reasons } : {}) });
    }
    if (!adoptions.size) continue;
    const path = join(REPO_ROOT, file.file);
    const result = adoptTeaching(file.file, readFileSync(path, "utf8"), adoptions);
    for (const id of adoptions.keys()) if (!result.unfound.includes(id)) unfound.delete(id);
    if (!result.added && !result.reasons) continue;
    writeFileSync(path, result.source);
    added += result.added;
    reasons += result.reasons;
  }
  console.log(`grammar-rows --adopt-examples: ${added} teaching witness(es) and ${reasons} reason(s) written`);
  printList("rows of --from with no row literal in the files read:", [...unfound]);
  return unfound.size === 0;
}

/** `--add-verdicts`: the cites of the `--from` lines written into the grammar files (or only those named), each to the file that holds its row. */
function runAddVerdicts(names: string[], from: string): boolean {
  const paths = new Set(names.map(grammarFilePath));
  const unknown = [...paths].filter((p) => !GRAMMAR_FILES.some((f) => f.file === p));
  if (unknown.length) throw new ArgError(`not a file in src/grammar/index.ts: ${unknown.join(", ")}`);
  const cites = new Map<string, NewCite[]>();
  for (const line of readFileSync(from, "utf8").split("\n").filter((l) => l.trim())) {
    const [kind, ...cells] = line.split("\t");
    if (kind !== "cite" || cells.length !== 3 || !cells[1]!.includes("#")) throw new ArgError(`--from ${from}: not cite<TAB>ROW<TAB>ANCHOR<TAB>QUOTE: ${line}`);
    cites.set(cells[0]!, [...(cites.get(cells[0]!) ?? []), { anchor: cells[1]!, quote: cells[2]! }]);
  }
  const holders = new Map<string, string[]>();
  let citesAdded = 0;
  const written: { path: string; source: string }[] = [];
  for (const file of GRAMMAR_FILES.filter((f) => !paths.size || paths.has(f.file))) {
    const path = join(REPO_ROOT, file.file);
    const result = addVerdicts(file.file, readFileSync(path, "utf8"), cites);
    for (const id of cites.keys()) if (!result.unfound.includes(id)) holders.set(id, [...(holders.get(id) ?? []), file.file]);
    citesAdded += result.cites;
    if (result.cites) written.push({ path, source: result.source });
  }
  const twice = [...holders].filter(([, files]) => files.length > 1).map(([id, files]) => `${id}: ${files.join(", ")}`);
  if (twice.length) throw new ArgError(`rows held by more than one file, nothing written: ${twice.join("; ")}`);
  for (const w of written) writeFileSync(w.path, w.source);
  console.log(`grammar-rows --add-verdicts: ${citesAdded} cite(s) written in ${written.length} file(s)`);
  const unfound = [...cites.keys()].filter((id) => !holders.has(id));
  printList("rows of --from with no row literal in the files read:", unfound);
  return unfound.length === 0;
}

/** `--mark-teaching --unmet`: a written row's markable witnesses that stand in a section where the row, or a member row of it (`expanded`), has a teaching gap. */
export function unmetWitnesses(row: ConstructionRow, expanded: readonly ConstructionRow[], sectionsOf: SectionsOf): string[] {
  const gaps = new Set(teachingGaps(expanded, sectionsOf).map((g) => g.anchor));
  const unmet = citedExamples(row.cite, sectionsOf).filter((c) => gaps.has(c.anchor));
  return markableWitnesses(row, sectionsOf).filter((text) => unmet.some((c) => standsIn(text, c.examples)));
}

/** `--mark-teaching`: each grammar file (or those named) rewritten with its rows' plain witnesses that a cited section already shows marked as teaching (`markableWitnesses`), or with `unmet` only those that close a gap (`unmetWitnesses`). */
function runMarkTeaching(names: string[], unmet = false): boolean {
  const paths = new Set(names.map(grammarFilePath));
  const unknown = [...paths].filter((p) => !GRAMMAR_FILES.some((f) => f.file === p));
  if (unknown.length) throw new ArgError(`not a file in src/grammar/index.ts: ${unknown.join(", ")}`);
  const sectionsOf = sectionsReader();
  let marked = 0;
  let files = 0;
  const unfound: string[] = [];
  for (const file of GRAMMAR_FILES.filter((f) => !paths.size || paths.has(f.file))) {
    const marks = new Map<string, Set<string>>();
    const add = (row: WordRule | ConstructionRow, witnesses: string[]) => {
      if (witnesses.length) marks.set(row.id, new Set(witnesses));
    };
    // Only a construction row can have a gap.
    if (!unmet) for (const row of file.wordRules ?? []) add(row, markableWitnesses(row, sectionsOf));
    for (const row of file.constructions ?? []) add(row, unmet ? unmetWitnesses(row, expandRows([row]), sectionsOf) : markableWitnesses(row, sectionsOf));
    if (!marks.size) continue;
    const path = join(REPO_ROOT, file.file);
    const result = markTeaching(file.file, readFileSync(path, "utf8"), marks);
    unfound.push(...result.unfound.map((u) => `${file.file} ${u}`));
    if (!result.marked) continue;
    writeFileSync(path, result.source);
    marked += result.marked;
    files++;
  }
  console.log(`grammar-rows --mark-teaching: ${marked} witness(es) marked in ${files} file(s)`);
  printList("rows or witnesses with no accept literal in their file:", unfound);
  return true;
}

function runProse(pages: string[]): boolean {
  const judged = judgedPages(GRAMMAR_FILES);
  const names = pages.length ? pages.map(pageName) : [...judged.keys()];
  const verdicts = proseVerdicts(GRAMMAR_FILES);
  const problems = verdictProblems(GRAMMAR_FILES, readGrammarPage);
  const cites = rowCites(expandFiles(GRAMMAR_FILES));
  const options = { verdicts, accepted: acceptedWith(loadDefaultTables()) };
  const lines: string[] = [];
  const missing: string[] = [];
  const kind = (k: "noise" | "pending") => verdicts.filter((v) => v.kind === k).length;
  if (!pages.length) console.log(`grammar-rows --prose: ${names.length} judged page(s); entries: ${kind("noise")} noise, ${kind("pending")} pending`);
  for (const page of names) {
    const isJudged = judged.has(page);
    const found = grammarAbsolutes(page, readFileSync(grammarPath(page)!, "utf8"), cites, options);
    const scope = isJudged ? found : found.filter((f) => f.cited);
    const count = (v: AbsoluteFinding["verdict"]) => scope.filter((f) => f.verdict === v).length;
    const none = scope.filter((f) => !hasVerdict(f));
    const outside = found.length - scope.length;
    console.log(
      `grammar-rows --prose ${page}${isJudged ? " (judged)" : ""}: ${scope.length} sentence(s) with an absolute${isJudged ? "" : " in cited sections"}; ${count("backed")} backed, ${count("noise")} noise, ${count("pending")} pending; ${none.length} with no verdict (${count("accepted")} backed only by a row whose reject witness the engine accepts, ${count("quotedOnly")} quoted by a row that runs nothing, ${count("unquoted")} quoted by nothing)${outside ? `; ${outside} more outside cited sections` : ""}`,
    );
    for (const f of found)
      lines.push(`${page}:${f.line} #${f.section}${f.cited ? "" : " (uncited)"} [${f.verdict}] (${f.words.join(", ")})${f.rows.length ? ` rows: ${f.rows.join("; ")}` : ""}\n    ${f.sentence.replace(/\s+/g, " ")}`);
    if (isJudged) for (const f of none) missing.push(`${page}:${f.line} #${f.section} [${f.verdict}] ${f.sentence.replace(/\s+/g, " ")}`);
  }
  const path = tmpPath("logs", ...PROSE_LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${lines.join("\n")}\n`);
  if (lines.length) console.log(`list in ${tmpRel("logs", ...PROSE_LOG)}`);
  printList("no verdict on a judged page (back it by a row's cite, or add a prose.noise or prose.pending entry):", missing);
  printList("noise and pending entries:", problems.map((p) => `${p.file} ${p.entry}: ${p.message}`));
  return missing.length === 0 && problems.length === 0;
}

/** The inventory rows the renderer shows, by set name: `closed-words.csv` and `lexicon-overlays.csv` (as grammar-sets.ts). */
function loadInventory(): Inventory {
  const inventory: Inventory = {};
  const add = (set: string, entry: Inventory[string][number]) => (inventory[set] ??= []).push(entry);
  for (const row of loadClosedWords())
    add(`closed.${camelKind(row.kind)}`, { member: row.form, form: row.form, english: row.english.replace(/\*/g, ""), job: row.job });
  for (const row of parseOverlayCsv(readData("lexicon-overlays.csv")))
    add(`overlay.${camelKind(row.kind)}`, { member: row.senseForm, form: `${row.pos}${row.senseForm}`, english: row.gloss, job: row.job });
  return inventory;
}

let written: SayTemplate | undefined;
/** The writer of the template sentences, over the inventory read once. */
const sayTemplate = (): SayTemplate => (written ??= templateSay(GRAMMAR_SOURCES, loadInventory()));

/** A grammar page's path, or undefined for a page outside docs/grammar/ (solver.md, design-decisions.md). */
function grammarPath(page: string): string | undefined {
  const path = grammarFile(page);
  return existsSync(path) ? path : undefined;
}

/** A page's badge drift: `missing`, the anchors whose heading's section holds no badge region; `stale`, any other difference. */
export interface BadgeDrift {
  /** The page as `--render --write` leaves it. */
  markdown: string;
  /** Badges whose anchor no heading holds. */
  unplaced: string[];
  missing: string[];
  stale: boolean;
}

/**
 * Tells a missing badge from a stale one on a page whose grammar-rows blocks `withBlocks` has in place: a badge whose
 * heading's section in `markdown` holds no badge region is missing; a region that differs, one under a heading with
 * no badge, or a block that differs makes the page stale.
 */
export function badgeDrift(markdown: string, withBlocks: string, badges: readonly Badge[]): BadgeDrift {
  const badged = placeBadges(withBlocks, badges);
  const lines = markdown.split("\n");
  const headingLine = headingLines(markdown);
  const starts = [...new Set(headingLine.values())].sort((a, b) => a - b);
  const missing = badges
    .filter((b) => {
      const at = headingLine.get(blockSite(b.anchor).id);
      if (at === undefined) return false;
      const next = starts.find((l) => l > at) ?? lines.length;
      return !lines.slice(at + 1, next).includes(BADGE_START);
    })
    .map((b) => b.anchor);
  const present = badges.filter((b) => !missing.includes(b.anchor));
  const stale = placeBadges(withBlocks, present).markdown !== markdown;
  return { markdown: badged.markdown, unplaced: badged.unplaced, missing, stale };
}

/** A page's lines in the check's list: one for its missing badges, one when it is stale. */
export function driftLines(page: string, drift: Pick<BadgeDrift, "missing" | "stale">): string[] {
  const out: string[] = [];
  if (drift.missing.length) out.push(`  ${page}: ${drift.missing.length} trait badge(s) missing`);
  if (drift.stale) out.push(`  ${page}: grammar-rows blocks or trait badges are stale`);
  return out;
}

/**
 * What differs between the agent summaries a page has and those its render gives, per heading: the sentences only the
 * page has (`-`) and only the render has (`+`), tags kept, or that only their order or spacing differs.
 */
export function summaryDrift(page: string, markdown: string, render: string): string[] {
  const lineOf = (text: string) => {
    const lines = text.split("\n");
    return new Map(headingSummaries(text).map((h) => [h.heading.id, h.line === undefined ? "" : lines[h.line]!]));
  };
  const now = lineOf(markdown);
  const sentences = (line: string) => splitTagged(line.replace(/^<!-- Agent summary: ?/, "").replace(/\s*-->\s*$/, "")).map((s) => s.text);
  return [...lineOf(render)].flatMap(([id, line]) => {
    const old = now.get(id)!;
    if (old === line) return [];
    const [a, b] = [sentences(old), sentences(line)];
    const diff = [...a.filter((s) => !b.includes(s)).map((s) => `      - ${s}`), ...b.filter((s) => !a.includes(s)).map((s) => `      + ${s}`)];
    return [`    ${page}#${id}: the agent summary differs from its render (- the page, + the render); edit its owner in src/grammar/, never the page`, ...(diff.length ? diff : ["      only the order, the spacing or the repeats differ"])];
  });
}

/**
 * The anchors of the blocks the render cannot show: one under no heading of its grammar page (`unplaced`), and one on
 * no grammar page (`off`) whose page is no meta page either, a cite to a page that is gone. A block with no cite
 * ({@link NO_CITE}) or on a meta page is shown on no page by design, and is no loss.
 */
export function lostBlocks(off: readonly { anchor: string }[], unplaced: readonly string[], isMetaPage: (page: string) => boolean): string[] {
  const gone = off.filter((b) => b.anchor !== NO_CITE && !isMetaPage(blockSite(b.anchor).page)).map((b) => b.anchor);
  return [...gone, ...unplaced];
}

/** The cites of the files' rows whose quote is no whole sentence or table row of its section, a line each and once each: what `--check` will refuse, found in the time a render has. Cites on meta pages are left to the check. */
export function partCites(files: readonly GrammarFile[], sectionsOf: SectionsOf): string[] {
  // The row lists the check reads for cites; a file's prose verdicts may quote part of a sentence.
  const rowsOf = (file: GrammarFile) => [file.wordRules, file.constructions, file.families, file.everyProgram, file.pairExceptions, file.sounds];
  const problems = files.flatMap((file) =>
    citesIn(rowsOf(file))
      // A bare anchor names no page to read, and the check reports it.
      .filter((cite) => cite.quote !== undefined && splitAnchor(cite.anchor).page && sectionsOf(splitAnchor(cite.anchor).page))
      .flatMap((cite) => citeProblem(cite, sectionsOf) ?? partQuote(cite, sectionsOf) ?? [])
      .map((problem) => `${file.file} ${problem}`),
  );
  return [...new Set(problems)];
}

/**
 * Each grammar page a block's anchor names gets its blocks beside its headings' summaries (src/grammar/render.ts),
 * and each badge `pageBadges` gives under its heading. Without `--write`, a page prints a line for its missing badges
 * and one when it is stale ({@link badgeDrift}); a block on no grammar page (a cite on a meta page, a bare cite, a row
 * with only a note) is counted, never a failure: the check reports a bare cite. A block {@link lostBlocks} names fails.
 */
function runRender(args: string[], write: boolean): boolean {
  const inventory = loadInventory();
  const fileOf = (a: string) => GRAMMAR_FILES.find((f) => f.file === grammarFilePath(a));
  const files = args.filter(fileOf);
  if (files.length && write) throw new ArgError(`--render --write takes pages, not grammar files (${files.join(", ")}); name the pages their rows cite`);
  for (const a of files) printFileBlocks(fileOf(a)!, inventory);
  const pages = args.filter((a) => !fileOf(a));
  if (files.length && !pages.length) return true;
  const byPage = pageBlocks(GRAMMAR_FILES, inventory);
  const badgesByPage = pageBadges(GRAMMAR_FILES);
  const names = pages.map(pageName);
  // A page no row cites any more still has its old blocks taken out.
  const holding = listMarkdown(GRAMMAR_DIR)
    .filter((f) => {
      const text = readFileSync(f, "utf8");
      return text.includes(BLOCK_START) || text.includes(BADGE_START);
    })
    .map((f) => basename(f));
  const targets = names.length ? names : [...new Set([...byPage.keys(), ...badgesByPage.keys(), ...STAGE_PAGES, ...holding])].filter((p) => p && grammarPath(p)).sort();
  const off = [...byPage].filter(([p]) => !names.length && !(p && grammarPath(p))).flatMap(([, bs]) => bs);
  const problems: string[] = [];
  const unplaced: string[] = [];
  let blocks = 0;
  let badges = 0;
  let missing = 0;
  let written = 0;
  const lostBadges: string[] = [];
  const stampProblems: string[] = [];
  const ctx = stampContext();
  for (const page of targets) {
    const path = grammarPath(page)!;
    const markdown = readFileSync(path, "utf8");
    const rel = relative(REPO_ROOT, path);
    stampProblems.push(...stampFindings(rel, markdown, byPage.get(page) ?? []));
    const summaries = renderedSummaries(page, GRAMMAR_SOURCES, sayTemplate());
    const placed = placeBlocks(markdown, stampBlocks(markdown, byPage.get(page) ?? [], ctx), summaries);
    blocks += (byPage.get(page) ?? []).filter((b) => !placed.unplaced.includes(b.anchor)).length;
    unplaced.push(...placed.unplaced);
    const drift = badgeDrift(markdown, placed.markdown, badgesByPage.get(page) ?? []);
    badges += (badgesByPage.get(page)?.length ?? 0) - drift.unplaced.length;
    lostBadges.push(...drift.unplaced);
    missing += drift.missing.length;
    problems.push(...driftLines(rel, drift));
    if (summaries) problems.push(...summaryDrift(rel, markdown, placed.markdown));
    if (drift.markdown === markdown) continue;
    written++;
    if (write) writeFileSync(path, drift.markdown);
  }
  const offNote = off.length ? `; ${off.length} on no grammar page (${[...new Set(off.map((b) => blockSite(b.anchor).page || b.anchor))].join(", ")})` : "";
  const offBadges = [...badgesByPage].filter(([p]) => !grammarPath(p)).flatMap(([, bs]) => bs.map((b) => b.anchor));
  lostBadges.push(...offBadges.filter((a) => !names.length || names.includes(blockSite(a).page)));
  if (lostBadges.length) {
    console.error(
      `Trait badges under no heading (${lostBadges.length}): ${lostBadges.join(", ")}; fix the row's anchor in src/grammar/, or name the heading in BADGE_SKIP (src/grammar/trait-badge.ts); a trait a heading's badge leaves out is in BADGE_OMIT there`,
    );
    return false;
  }
  const lost = lostBlocks(off, unplaced, (page) => existsSync(join(REPO_ROOT, "docs/meta", page)));
  if (lost.length) {
    console.error(`Grammar row blocks on no page or under no heading (${lost.length}): ${lost.join(", ")}; fix the row's anchor in src/grammar/`);
    return false;
  }
  if (stampProblems.length) {
    const path = tmpPath("logs", ...STAMPS_LOG);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, `${stampProblems.join("\n")}\n`);
    console.error(`Section stamps the rows no longer match; read each section's prose and summary, edit them if they no longer say what the rows do, then run \`npm run grammar-rows -- --confirm PAGE#ID\` (list in ${tmpRel("logs", ...STAMPS_LOG)}):`);
    const shown = stampProblems.slice(0, MAX_PRINTED * 2);
    for (const p of shown) console.error(p);
    if (shown.length < stampProblems.length) console.error(`… ${stampProblems.length - shown.length} more line(s) in the list`);
    const all = confirmAll(stampProblems);
    if (all) console.error(all);
  }
  if (write || problems.length === 0) {
    console.log(`grammar-rows --render: ${blocks} block(s) and ${badges} badge(s) on ${targets.length} page(s), ${write ? `${written} page(s) written` : "up to date"}, ${missing} missing${offNote}`);
    if (write) printList("cites the row check will refuse; fix them, then run `npm run grammar-rows -- --check` before the next verify:", partCites(GRAMMAR_FILES, sectionsReader()));
    return stampProblems.length === 0;
  }
  console.error(`Grammar row blocks (${problems.length}):`);
  for (const p of problems) console.error(p);
  console.error("Run `npm run grammar-rows -- --render --write` to refresh.");
  return false;
}

// ── Section stamps ──

/** Who writes a stamp now, and today's date. */
function stampContext(): StampContext {
  return { by: stampWriter(process.env), date: new Date().toISOString().slice(0, 10) };
}

/**
 * The lines of the block that held `stampLine` when it was written: the page at the last commit that added or removed
 * the line (`git log -S`), which wrote the block in step with its stamp. Undefined when git holds no such page.
 */
function stampedBlock(rel: string, stampLine: string, run: GitRun = gitRaw): string[] | undefined {
  const git = (...args: string[]): string => {
    const r = run(REPO_ROOT, ...args);
    if (!r.ok) throw new Error(`git ${args.join(" ")} failed: ${r.out}`);
    return r.out;
  };
  const sha = git("log", "-1", "--format=%H", "-S", stampLine, "--", rel).trim();
  if (!sha) return undefined;
  return blockWithStamp(git("show", `${sha}:${rel}`), stampLine);
}

/** A page's stamp findings: each stamp line that does not parse, and each block whose rows no longer match its stamp, with its comparison. */
function stampFindings(rel: string, markdown: string, blocks: readonly Block[], run: GitRun = gitRaw): string[] {
  const out = badStampLines(markdown).map((l) => `${rel}: not a stamp line, which only the tool writes: ${l}`);
  for (const stale of staleStamps(markdown, blocks)) out.push(...stampReport(rel, markdown, stale, stampedBlock(rel, stale.stampLine, run)), `${CONFIRM_LINE}${basename(rel)}#${blockSite(stale.block.anchor).id}`);
  return out;
}

const CONFIRM_LINE = "  confirm: npm run grammar-rows -- --confirm ";

/**
 * One line naming every stale section of {@link stampFindings}' lines, ready to paste, since the printed detail is
 * capped; empty when none is stale. It is not a stale stamp's line (`STAMP_KEY` in scripts/lib/changed-scope.ts).
 */
export function confirmAll(stampLines: readonly string[]): string {
  const ids = [...new Set(stampLines.filter((l) => l.startsWith(CONFIRM_LINE)).map((l) => l.slice(CONFIRM_LINE.length)))];
  return ids.length ? `confirm (${ids.length}): npm run grammar-rows -- --confirm ${ids.join(" ")}` : "";
}

/**
 * `--confirm PAGE#ID`: each named section's blocks, compared with their stamps, then the page written as `--render
 * --write` writes it, with a new stamp on each block of the section the id is in.
 */
function runConfirm(targets: string[]): boolean {
  const inventory = loadInventory();
  const byPage = pageBlocks(GRAMMAR_FILES, inventory);
  const badgesByPage = pageBadges(GRAMMAR_FILES);
  const ctx = stampContext();
  for (const target of targets) {
    const hash = target.indexOf("#");
    if (hash < 0) throw new ArgError(`--confirm takes PAGE#ID, a section of a grammar page: ${target}`);
    const page = pageName(target.slice(0, hash));
    const id = target.slice(hash + 1);
    const path = grammarPath(page)!;
    const rel = relative(REPO_ROOT, path);
    const markdown = readFileSync(path, "utf8");
    const headingLine = headingLines(placeBlocks(markdown, []).markdown);
    const at = headingLine.get(id);
    if (at === undefined) throw new ArgError(`${page} has no heading or anchor #${id}`);
    const inSection = (b: Block) => headingLine.get(blockSite(b.anchor).id) === at;
    const blocks = (byPage.get(page) ?? []).filter(inSection);
    if (!blocks.length) throw new ArgError(`${page}#${id}: the section holds no generated row block, so it has no stamp`);
    const stale = new Set(staleStamps(markdown, blocks).map((s) => s.block));
    const lines: string[] = [];
    for (const b of blocks) {
      if (stale.has(b)) continue;
      lines.push(`${rel}#${blockSite(b.anchor).id} (${b.file}): the rows are as stamped`);
    }
    lines.push(...stampFindings(rel, markdown, blocks).filter((l) => !l.startsWith("  confirm: ")));
    const placed = placeBlocks(markdown, stampBlocks(markdown, byPage.get(page) ?? [], ctx, inSection), renderedSummaries(page, GRAMMAR_SOURCES, sayTemplate()));
    const badged = placeBadges(placed.markdown, badgesByPage.get(page) ?? []);
    writeFileSync(path, badged.markdown);
    const now = pageBlocksOf(badged.markdown).filter((b) => b.stamp && blocks.some((x) => blockSite(x.anchor).id === b.stamp!.id && x.file === b.file));
    const kinds = [...new Set(now.map((b) => (b.stamp!.kind === "proseUnchanged" ? "prose unchanged" : b.stamp!.kind === "proseChanged" ? "prose changed" : "first stamp")))];
    console.log(`grammar-rows --confirm ${page}#${id}: ${blocks.length} block(s) stamped by ${ctx.by}, ${kinds.join(", ")}`);
    for (const l of lines) console.log(l);
  }
  return true;
}

/** `--bare-confirms`: each block whose last stamp is a confirm that found its section's prose unchanged. A report. */
function runBareConfirms(): boolean {
  const lines: string[] = [];
  for (const path of listMarkdown(GRAMMAR_DIR)) {
    const text = readFileSync(path, "utf8");
    if (!text.includes(BLOCK_START)) continue;
    for (const b of pageBlocksOf(text))
      if (b.stamp?.kind === "proseUnchanged") lines.push(`${basename(path)}#${b.stamp.id} (${b.file}): confirmed by ${b.stamp.by} ${b.stamp.date}`);
  }
  console.log(`grammar-rows --bare-confirms: ${lines.length} block(s) whose last confirm changed no prose or summary`);
  printList("confirmed with no prose change:", lines.sort());
  return true;
}

/**
 * A grammar file's rows as the pages show them: each block's lines, under its anchor (a meta page's or no cite too),
 * then its word rules, which no page block shows (`wordRuleLines`). One write, so a pipe to `head` takes it before it closes.
 */
function printFileBlocks(file: GrammarFile, inventory: Inventory): void {
  const blocks = renderBlocks(file, inventory);
  const out = [`grammar-rows --render ${file.file}: ${blocks.reduce((n, b) => n + b.rows, 0)} row(s) in ${blocks.length} block(s)`];
  for (const b of blocks) {
    const { page } = blockSite(b.anchor);
    out.push("", `${b.anchor}${page && !grammarPath(page) ? " (on no grammar page)" : ""}`, ...b.lines.slice(1, -1).map((l) => `  ${l}`));
  }
  const rules = file.wordRules ?? [];
  if (rules.length) out.push("", `word rules: ${rules.length}`, ...rules.flatMap(wordRuleLines).map((l) => `  ${l}`));
  console.log(out.join("\n"));
}

/** The doc examples whose parse uses each id: one `find.mjs --batch` pass over the searched paths, a query per id. */
function exampleHits(ids: readonly string[]): Map<string, ExampleHit[]> {
  if (ids.length === 0) return new Map();
  const batch = tmpPath("scratch", "grammar-rows-impact.tsv");
  mkdirSync(dirname(batch), { recursive: true });
  writeFileSync(batch, ids.map((id) => `${id}\t--construction ${id}`).join("\n") + "\n");
  const run = spawnSync(process.execPath, ["scripts/find.mjs", "--batch", batch, "--json", "--jobs", "4", ...SEARCHED], { cwd: REPO_ROOT, encoding: "utf8", maxBuffer: 1 << 30 });
  if (run.status !== 0) throw new Error(`find.mjs --batch failed (exit ${run.status}): ${run.stderr.trim()}`);
  const byId = JSON.parse(run.stdout) as Record<string, { file: string; index: number }[]>;
  return new Map(Object.entries(byId).map(([id, hits]) => [id, hits.map((h) => ({ file: h.file, index: h.index }))]));
}

/**
 * `--impact NAME…`: the report of grammar-rows-impact.ts, with its long form in the log; never a failure. With
 * `--trait KEY=VALUE`, the trait trial in its place, which writes nothing.
 */
function runImpact(names: string[], trait?: string): void {
  let tables: ReturnType<typeof loadDefaultTables> | undefined;
  let sections;
  try {
    sections = trait ? traitReport(names, trait, GRAMMAR_FILES) : impactReport(names, {
      files: GRAMMAR_FILES,
      pagePath: (page) => {
        const path = grammarPath(page);
        return path ? relative(REPO_ROOT, path) : undefined;
      },
      readDoc: (path) => readFileSync(join(REPO_ROOT, path), "utf8"),
      exampleHits,
      witnessIds: (text) => unlessRejected(() => parseWithTables(text.normalize("NFC").trim(), (tables ??= loadDefaultTables()), { constructions: true }).constructions ?? []),
      refsTo: (page) => grammarRefs(page),
      sources: GRAMMAR_SOURCES,
    });
  } catch (e) {
    if (e instanceof ImpactNameError || e instanceof ImpactTraitError) throw new ArgError(e.message);
    throw e;
  }
  const lines = reportLines(sections);
  const head = `grammar-rows --impact ${names.join(" ")}${trait ? ` --trait ${trait}` : ""}`;
  if (lines.length <= MAX_PRINTED) {
    console.log(`${head}:`);
    for (const l of lines) console.log(clip(l));
    return;
  }
  const path = tmpPath("logs", ...IMPACT_LOG);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${head}\n${lines.join("\n")}\n`);
  console.log(`${head}: ${lines.length} lines, in ${tmpRel("logs", ...IMPACT_LOG)}`);
  for (const [i, s] of sections.entries()) console.log(`  ${i + 1}. ${s.title} (${s.lines.length})`);
}

/** `--show NAME…`: the rows grammar-rows-show.ts prints, a long list in the log; never a failure. */
function runShow(names: string[]): void {
  try {
    const rows = showRows(names, GRAMMAR_FILES);
    const title = `grammar-rows --show ${names.join(" ")}: ${rows.length} row(s)`;
    const lines = rows.flatMap((r) => r.lines);
    if (rows.length <= SHOWN_WHOLE && names.every((n) => !n.startsWith("~"))) console.log([title, ...lines].join("\n"));
    else if (lines.length) printList(`${title}:`, lines);
    else console.log(title);
  } catch (e) {
    if (e instanceof ShowNameError || e instanceof SyntaxError) throw new ArgError(e.message);
    throw e;
  }
}

function main(): void {
  try {
    runArgs(parseArgs(process.argv.slice(2)));
  } catch (e) {
    if (e instanceof ArgError || e instanceof CliRefusal) cli.refuse(e.message);
    throw e;
  }
}

export function run(argv: string[]): void {
  runArgs(parseArgs(argv));
}

function runArgs(args: Args): void {
  let ok = true;
  if (args.check) ok = runCheck(args.check, args.uncomparedOk) && ok;
  if (args.page) ok = runPage(args.page) && ok;
  if (args.lint) ok = runLint(args.lint) && ok;
  if (args.statuses) ok = runStatuses() && ok;
  if (args.rulings) ok = runRulings() && ok;
  if (args.prose) ok = runProse(args.prose) && ok;
  if (args.summaries) runSummaries(args.summaries);
  if (args.claims && args.brief !== undefined) ok = runClaimsBrief(args.brief, args.claims) && ok;
  else if (args.claims) ok = runClaimsList(args.claims, args.unclaimed) && ok;
  if (args.formTriggers) ok = runFormTriggers(args.formTriggers) && ok;
  if (args.teaching) ok = runTeaching(args.teaching) && ok;
  if (args.confirm) ok = runConfirm(args.confirm) && ok;
  if (args.tagClaims) tagClaims(GRAMMAR_SOURCES, readGrammarPage);
  if (args.confirmClaims) confirmClaims(claimsOf(GRAMMAR_SOURCES), args.brief === undefined ? args.confirmClaims : { briefed: briefedIn(args.brief) }, stampWriter(process.env), new Date().toISOString().slice(0, 10), readingsWith(GRAMMAR_FILES, loadDefaultTables()));
  if (args.bareConfirms) ok = runBareConfirms() && ok;
  if (args.render) ok = runRender(args.render, args.write === true) && ok;
  if (args.markTeaching) ok = runMarkTeaching(args.markTeaching, args.unmet) && ok;
  if (args.adoptExamples) ok = runAdoptExamples(args.adoptExamples, args.from) && ok;
  if (args.addVerdicts) ok = runAddVerdicts(args.addVerdicts, args.from!) && ok;
  const notCommit = args.base === undefined ? null : revRefusal(args.base);
  if (notCommit) throw new ArgError(`--base: ${notCommit}`);
  const named = (names: string[]) => (names.length ? pagesNamed(names) : stagePages().map((p) => p.page));
  if (args.homes) reportHomes(named(args.homes), sayTemplate());
  if (args.ownSummaries) ownSummaries(named(args.ownSummaries), { base: args.base, readPage: readGrammarPage });
  if (args.impact) runImpact(args.impact, args.trait);
  if (args.show) runShow(args.show);
  process.exitCode = ok ? 0 : 1;
}

export { cli };

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
