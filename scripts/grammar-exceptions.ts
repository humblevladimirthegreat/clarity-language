/**
 * The generated list of docs/meta/grammar-exceptions.md: every exception the grammar rows of src/grammar/ state to
 * their own rule, read from the rows' exception fields (word-rule exceptions, partner and template exceptions, scope
 * order other than text order, pair exceptions, a cite's `exceptionTo`) and the join grid's fixed phrases. Prose states
 * none of them: a rule's exception the rows do not hold is missing from the list until a row holds it.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import { invariant } from "../src/assert.js";
import { defineCli } from "../src/define-cli.mjs";
import { defaultFormInventory } from "../src/forms/inventory.js";
import { isMemberJob, memberSpelling } from "../src/forms/set-jobs.js";
import { stripFormTags } from "../src/forms/form-tag.js";
import { departuresIn, isSectionRule, splitAnchor } from "../src/grammar/cites.js";
import { rowSite, sideString } from "../src/grammar/expand.js";
import { GRAMMAR_FILES } from "../src/grammar/index.js";
import { JOIN_ARITY } from "../src/grammar/joins/arity.js";
import { endingSpellings, slotString } from "../src/grammar/render.js";
import { deriveFamilyRow } from "../src/grammar/traits.js";
import type { GrammarFile, Partner, Slot } from "../src/grammar/types.js";
import type { DerivedFamilyRow, PairException } from "../src/grammar/solver-types.js";
import type { ArityCell } from "../src/grammar/claim-types.js";
import { pageRelPath } from "../docs/grammar/.vitepress/lib/reading-order.js";
import { REPO_ROOT } from "../src/repo-paths.js";

const PAGE = "grammar-exceptions.md";
const PAGE_PATH = join(REPO_ROOT, "docs/meta", PAGE);
const ARITY_FILE = "src/grammar/joins/arity.ts";
const START = "<!-- generated:grammar-exceptions (npm run grammar-exceptions -- --write; do not edit) -->";
const END = "<!-- /generated -->";

const cli = defineCli({
  summary:
    "The generated list of docs/meta/grammar-exceptions.md: each exception a grammar row states to its own rule, by kind,\n" +
    "with the section it sits in. Prints a summary. With no flag it checks the page, as --check.",
  flags: {
    write: { type: "boolean", help: `write the list on the page, between \`${START}\` and \`${END}\`` },
    check: { type: "boolean", help: "exit 1 when the page's list is stale; the default when no flag is given" },
  },
  exits: { 0: "the page is current, or written", 1: "the page is stale, or has no generated markers" },
});

/** The kinds, in the order the page lists them, each with the sentence that heads its table. */
export const KINDS = {
  rule: "Rule exceptions: a case a row holds that the page states as an exception to another rule, in the page's words.",
  wordRule: "Word rules: a feature's rule that does not hold for a named slot.",
  partner: "Partners: a word's partner rule that does not hold on an ending, or for a host and partner pair.",
  template: "Templates: a position that takes what its item takes, except the words a slot picks out.",
  order: "Scope order: a word that does not follow text order (the earlier word covers the later one).",
  pair: "Frame pairs: a word that covers only the link when it is right before a hinge, not the claims the hinge joins.",
  idiom: "Fixed phrases: a join grid cell whose reading the vowel and the ending do not give.",
  solverPair: "Solver pairs: two frames whose claims the solver writes by rules of their own, or not at all. No page teaches one as an exception, so the design search does not count them.",
} as const;

export type Kind = keyof typeof KINDS;
export type GrammarException = { kind: Kind; row: string; what: string; site: string | undefined; file: string; decision?: string };

/** A series root as the page shows it: spelled as the tree spells its job (`standIn root a`), as a learner reads it. */
const rootShown = (root: string): string => (isMemberJob("parser.JOIN_SERIES", root) ? memberSpelling("parser.JOIN_SERIES", root, defaultFormInventory()) : root);

/** A slot as the page shows it, its series roots spelled (`rootShown`). */
const shownSlot = (slot: Slot): string =>
  slotString({ ...slot, ...(typeof slot.root !== "string" ? {} : { root: rootShown(slot.root) }), ...(slot.roots === undefined ? {} : { roots: slot.roots.map(rootShown) }) });

const slots = (ss: readonly Slot[]): string => ss.map(shownSlot).join(", ");
function partnerExceptions(p: Partner): string[] {
  const head = `${p.need} partner ${p.side} ${shownSlot(p.slot)}`;
  const out: string[] = [];
  if (p.unlessEnding?.length) out.push(`${head}: not on -${endingSpellings(p.unlessEnding).join(" / -")}`);
  for (const e of p.except ?? []) out.push(`${head}: not for ${shownSlot(e.host)} + ${shownSlot(e.partner)}`);
  return out;
}

/** A template item's position name, or `(group)` for a combinator. */
function positionName(item: unknown): string {
  const name = (item as { name?: unknown }).name;
  return typeof name === "string" ? name : "(group)";
}

/** Each partner and template exception anywhere inside a row. */
function nestedExceptions(value: unknown, push: (kind: Kind, what: string) => void): void {
  if (Array.isArray(value)) {
    for (const v of value) nestedExceptions(v, push);
    return;
  }
  if (!value || typeof value !== "object") return;
  const obj = value as Record<string, unknown>;
  if ("side" in obj && "need" in obj && "slot" in obj) for (const w of partnerExceptions(obj as Partner)) push("partner", w);
  if ("item" in obj && Array.isArray(obj["except"])) push("template", `${positionName(obj["item"])}: except ${slots(obj["except"] as Slot[])}`);
  for (const v of Object.values(obj)) nestedExceptions(v, push);
}

const ORDER_WORDS = { covers: "covers its whole clause, wherever it sits", commutes: "commutes with every frame" } as const;

function familyExceptions(f: DerivedFamilyRow, push: (e: Omit<GrammarException, "kind" | "file"> & { kind: Kind }) => void): void {
  if (f.order !== "text") push({ kind: "order", row: f.family, what: ORDER_WORDS[f.order], site: f.orderCite?.anchor ?? f.anchor });
  if (f.remark) push({ kind: "order", row: f.family, what: "a remark: outside what the act word asks, though that comes first, and commutes with another remark", site: f.remark.anchor });
  if (f.operand) push({ kind: "order", row: f.family, what: `the ${f.operand.families.join(" / ")} word right after it is its operand, so it commutes with that family elsewhere`, site: f.operand.cite.anchor });
  for (const m of f.members ?? []) {
    for (const c of m.cases ?? []) {
      const what = c.order === "commutes" ? `commutes with ${c.with}` : `covers ${c.with}, wherever each sits`;
      push({ kind: "order", row: `${f.family}.${m.id}`, what, site: c.cites[0]?.anchor ?? m.anchor });
    }
  }
}

function pairWhat(p: PairException): string {
  const rules = p.rules === "noRow" ? "no solver row yet" : p.rules === "data" ? "data-driven" : `${p.rules.length} rule${p.rules.length === 1 ? "" : "s"} of its own`;
  return `${sideString(p.over)} over ${sideString(p.under)}${p.in ? ` (in the ${p.in})` : ""}${p.rightBefore ? " (right before it)" : ""}: ${rules}`;
}

/** Every exception the grammar files and the join grid state. */
export function grammarExceptions(files: readonly GrammarFile[]): GrammarException[] {
  const out: GrammarException[] = [];
  const families = files.flatMap((file) => file.families ?? []);
  for (const file of files) {
    const add = (e: Omit<GrammarException, "file">): void => void out.push({ ...e, file: file.file });
    for (const rule of file.wordRules ?? []) {
      for (const e of rule.exceptions ?? []) add({ kind: "wordRule", row: `${rule.id}.${e.id}`, what: `${rule.feature}: not on ${shownSlot(e.slot)} (${e.status})`, site: rowSite(rule) });
    }
    for (const row of file.constructions ?? []) {
      const site = rowSite(row);
      nestedExceptions(row, (kind, what) => add({ kind, row: row.id, what, site }));
    }
    for (const row of [...(file.wordRules ?? []), ...(file.constructions ?? []), ...(file.sounds ?? [])]) out.push(...ruleExceptions(row.id, row, file.file));
    for (const f of file.families ?? []) out.push(...ruleExceptions(`family ${f.family}`, f, file.file));
    for (const p of file.pairExceptions ?? []) out.push(...ruleExceptions("pair", p, file.file));
    for (const f of file.families ?? []) familyExceptions(deriveFamilyRow(f, families), add);
    for (const p of file.pairExceptions ?? []) add({ kind: p.rightBefore ? "pair" : "solverPair", row: "pair", what: pairWhat(p), site: rowSite(p), ...(p.decision ? { decision: p.decision } : {}) });
  }
  for (const c of JOIN_ARITY as readonly ArityCell[]) {
    out.push(...ruleExceptions("join arity", c, ARITY_FILE));
    if (!c.idiom) continue;
    const what = `\`${memberSpelling("parser.JOIN_SERIES", c.series, defaultFormInventory())}\` + \`-${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", c.ending, defaultFormInventory())}\`, ${ITEMS_BEFORE[c.items]}: ${c.use}, ${c.english}`;
    out.push({ kind: "idiom", row: "join arity", what, site: c.cite?.anchor, file: ARITY_FILE });
  }
  return out;
}

/** A quoted sentence as the list shows it: one line, its form tags and link targets left out. */
const sentenceShown = (quote: string): string => stripFormTags(quote).replace(/\]\([^)]*\)/g, "]").replace(/\s+/g, " ").trim();

/** Each exception a value's cites state (`exceptionTo`), with the rule it departs from. */
function ruleExceptions(row: string, value: unknown, file: string): GrammarException[] {
  return departuresIn(value).map((d) => {
    invariant(d.quote !== undefined, `${file} ${row}: ${d.anchor} names the rule ${d.rule} and quotes no sentence`);
    return { kind: "rule", row, what: `to ${isSectionRule(d.rule) ? sectionLink(d.rule) : `\`${d.rule}\``}: ${sentenceShown(d.quote)}`, site: d.anchor, file };
  });
}

const ITEMS_BEFORE = ["no item before", "one item before"] as const;

const cell = (s: string): string => s.replace(/\|/g, "\\|");

/** A section (`page.md#id`) as a link from the page of the list. */
function sectionLink(site: string): string {
  const { page, id } = splitAnchor(site);
  const meta = existsSync(join(REPO_ROOT, "docs/meta", page));
  return `[${site}](${meta ? page : `../grammar/${pageRelPath(page)}`}${id ? `#${id}` : ""})`;
}

const where = (site: string | undefined, file: string): string => (site ? sectionLink(site) : `\`${file}\` (no cite)`);

/** The list as Markdown: one table per kind, in page order within it. */
export function exceptionLines(items: readonly GrammarException[]): string[] {
  const lines: string[] = [];
  for (const kind of Object.keys(KINDS) as Kind[]) {
    const of = items.filter((e) => e.kind === kind).sort((a, b) => (a.site ?? "~").localeCompare(b.site ?? "~") || a.row.localeCompare(b.row) || a.what.localeCompare(b.what));
    lines.push(`### ${KINDS[kind].split(":")[0]} (${of.length})`, "", KINDS[kind], "");
    if (!of.length) {
      lines.push("None today.", "");
      continue;
    }
    lines.push("| Where | Row | Exception |", "|-------|-----|-----------|");
    const rows = of.map((e) => `| ${where(e.site, e.file)} | \`${cell(e.row)}\` | ${cell(e.what)} |`);
    lines.push(...rows.filter((r, i) => rows.indexOf(r) === i));
    lines.push("");
  }
  return lines;
}

/** The page with its generated part replaced, or undefined when the page has no markers. */
export function withList(page: string, lines: readonly string[]): string | undefined {
  const start = page.indexOf(START);
  const end = page.indexOf(END, start);
  if (start < 0 || end < 0) return undefined;
  return `${page.slice(0, start)}${START}\n\n${lines.join("\n")}\n${page.slice(end)}`;
}

function run(argv: string[]): void {
  const { flags } = cli.read(argv);
  const items = grammarExceptions(GRAMMAR_FILES);
  const page = readFileSync(PAGE_PATH, "utf8");
  const next = withList(page, exceptionLines(items));
  const counts = (Object.keys(KINDS) as Kind[]).map((k) => `${k} ${items.filter((e) => e.kind === k).length}`).join(", ");
  if (next === undefined) {
    console.log(`grammar-exceptions: docs/meta/${PAGE} has no \`${START}\` … \`${END}\` markers`);
    process.exitCode = 1;
    return;
  }
  if (flags.write) {
    if (next !== page) writeFileSync(PAGE_PATH, next);
    console.log(`grammar-exceptions --write: ${items.length} exceptions (${counts}); docs/meta/${PAGE} ${next === page ? "unchanged" : "written"}`);
    return;
  }
  const fresh = next === page;
  console.log(`grammar-exceptions --check: ${items.length} exceptions (${counts}); ${fresh ? "the page is current" : `docs/meta/${PAGE} is stale: run npm run grammar-exceptions -- --write`}`);
  process.exitCode = fresh ? 0 : 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) run(process.argv.slice(2));
