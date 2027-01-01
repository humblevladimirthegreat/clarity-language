// Generated blocks on cheat sheets (docs/meta/procedures/cheat-sheets.md#cheat-sheets).
//
// A sheet marks a block the data owns:
//
//   <!-- generated: SOURCE [key=value …] -->
//   …table…
//   <!-- /generated -->
//
// and this script rebuilds the table from the data. Run as a check (the build runs it), it writes
// nothing; it can also rewrite every stale block in place, or print one source's table.
//
// Sources:
// Sources:
// - `overlays` — rows of data/lexicon-overlays.csv, filtered by `pos=` and
//   `kind=` (`|`-separated). Sake rows are left out unless `kind=` names them;
//   the `sakes` source shows them by root. `skip=` / `take=` slice the sorted
//   rows so a too-tall table can split across `<PageBreak />` (same columns).
// - `sakes` — one row per sake root, as the `/th/` word for *serves* and *detracts from*.
// - `closed-words` — closed-root words with a fixed reading (special pronouns,
//   sentence linkers), read from data/closed-words.csv (kinds `pronoun` and `linker`).
// - `scope-profiles` — which word covers which: text order and the rules of their
//   own, from the family profiles (src/parse/scope-profiles.ts). Takes `skip=` /
//   `take=` like `overlays`.
// - `boundaries` — what reaches into each box, from the boundary table
//   (src/parse/boundaries.ts); each cell links to the section that states it.
// - `discourse-slots` — what carries past a period and what ends it, from the
//   discourse slot table (src/parse/discourse-slots.ts).
// - `join-arity` — each join word's reading with one item or none, from the arity grid
//   (src/grammar/joins/arity.ts). `series=` (join series by job: `inOrder`, `andOr`) and `items=` pick a page's slice, `stage=B` the
//   Beginner cells without their SHARED readings, and `layout=grid` puts both counts on one row.
//
// Two parameters work on any source's table:
// - `columns=` keeps the source's columns it names by header, in its order (`columns=Ageben|English`).
// - `hand=` names hand-written columns, after the source's, whose cells are kept by the row's form: a mixed
//   table. A form that left the source fails as an orphan cell, and the block is left as it is; a form with
//   no hand cell fails until one is written (scripts/lib/generated-tables.ts).
//
// Blocks sit on the cheat sheets and on the stage pages (beginner/, intermediate/, advanced/).
//
// Every row links to the section that teaches it, with that section's stage.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { defineCli } from "../src/define-cli.mjs";
import { loadClosedWords } from "../src/closed-words.js";
import { defaultFormInventory } from "../src/forms/inventory.js";
import { memberJob, memberSpelling, memberText } from "../src/forms/set-jobs.js";
import { ENDING, ROLE } from "../src/grammar/jobs.generated.js";
import { parseOverlayCsv, senseFormRoot, type OverlayRow } from "../src/lexicon-search.js";
import { overlaySpelling } from "../src/parse/classify.js";
import { pageSections, type Band, type PageSections } from "../src/lint/learning-order.js";
import { lineNumberAt } from "../src/retie/tokens.js";
import { BOUNDARIES, BOUNDARY_COLUMNS, type BoundaryCell, type BoundaryColumn, type NestedKind } from "../src/parse/boundaries.js";
import { DISCOURSE_SLOTS, END_EVENTS, type EndCell, type EndEvent, type SlotId } from "../src/parse/discourse-slots.js";
import { HOLDER, PROFILES, TEXT_ORDER, type FamilyProfile, type MemberProfile } from "../src/parse/scope-profiles.js";
import type { FrameFamily, FrameMember } from "../src/parse/scope.js";
import { JOIN_ARITY } from "../src/grammar/joins/arity.js";
import type { ArityCell } from "../src/grammar/claim-types.js";
import type { Ending } from "../src/parse/types.js";
import { grammarFile, readData, REPO_ROOT } from "../src/repo-paths.js";
import { generatedTable } from "../src/page-contracts.js";
import { cell, keepHandColumns, parseTable, pickColumns, renderTable } from "./lib/generated-tables.js";

const grammarDir = join(REPO_ROOT, "docs", "grammar");

/** A whole block: its opening marker (source, parameters), its body and its closing marker. */
const BLOCK_RE = new RegExp(`(${generatedTable.pattern!.source}\\n)([\\s\\S]*?)(<!--\\s*\\/generated\\s*-->)`, "g");

const STAGE: Record<Band, string> = { beginner: "B", intermediate: "I", advanced: "A" };

type Params = Record<string, string[]>;

/** A cell the data must fill: throws naming `what` (the row or page) when it is empty. */
function filled<T extends string>(value: T | undefined, what: string): T {
  if (!value) throw new Error(`${what} is empty`);
  return value;
}

// ---------------------------------------------------------------- sections

const pageCache = new Map<string, { title: string; sections: PageSections }>();

function page(file: string) {
  if (!pageCache.has(file)) {
    const markdown = readFileSync(grammarFile(file), "utf8");
    const title = filled(/^#\s+(.+?)(?:\s*\{#[^}]+\})?\s*$/m.exec(markdown)?.[1], `the H1 title of ${file}`);
    pageCache.set(file, { title, sections: pageSections(file, markdown) });
  }
  return pageCache.get(file)!;
}

const plain = (s: string) => s.replace(/[*`]/g, "").replace(/\s*\{#[^}]+\}$/, "").trim();

/** A section's title, its site link (`/page#id`), and its stage letter. */
function sectionRef(anchor: string): { title: string; href: string; stage: string } {
  const [file, id] = anchor.split("#") as [string, string | undefined];
  const p = page(file);
  const section = id ? p.sections.anchors.get(id) : undefined;
  if (id && !section) throw new Error(`anchor ${anchor} lands in no section`);
  const title = !section || section.level <= 2 ? plain(p.title) : plain(section.title);
  const href = `/${file.replace(/\.md$/, "")}${id ? `#${id}` : ""}`;
  const band = filled(section?.band, `the stage band of ${anchor}`);
  return { title, href, stage: STAGE[band] };
}

/** `[Section title](/page#id)` and the section's stage letter. */
function sectionCell(anchor: string): { link: string; stage: string } {
  const { title, href, stage } = sectionRef(anchor);
  return { link: `[${title}](${href})`, stage };
}

/** `[text](/page#id)`: a cell that links its own words to the section that states it. */
const linkedText = (text: string, anchor: string) => `[${text}](${sectionRef(anchor).href})`;

/** The latest stage among a row's sections (B before I before A). */
function latestStage(anchors: readonly string[]): string {
  const order = Object.values(STAGE);
  return anchors.map((a) => sectionRef(a).stage).reduce((best, s) => (order.indexOf(s) > order.indexOf(best) ? s : best), "");
}

// ---------------------------------------------------------------- sources

const table = (header: string[], rows: string[][]): string => renderTable({ header, rows });

/** An overlay row as written: a mention marker is a left-bound adjective (`markMentions`, spans-as-words.md#mention). */
const overlayForm = (o: OverlayRow) => (o.kind === "mention" ? `${memberText("form.roleLetter", ROLE.adjective)}${memberText("form.wordMark", "hosted")}${o.senseForm}` : overlaySpelling(o));

const overlays = () => parseOverlayCsv(readData("lexicon-overlays.csv"));

/** The rows `skip=` / `take=` keep, so a too-tall table can split across `<PageBreak />`. */
function sliceRows<T>(rows: T[], params: Params): T[] {
  const skip = Number((params["skip"] ?? ["0"])[0]);
  const takeRaw = params["take"]?.[0];
  const take = takeRaw == null ? undefined : Number(takeRaw);
  if (!Number.isInteger(skip) || skip < 0) throw new Error(`skip= needs a non-negative integer`);
  if (take != null && (!Number.isInteger(take) || take < 0)) throw new Error(`take= needs a non-negative integer`);
  return rows.slice(skip, take == null ? undefined : skip + take);
}

function overlayRows(params: Params): string {
  const pos = params["pos"];
  const kind = params["kind"];
  const sorted = overlays()
    .filter((o) => (!pos || pos.includes(o.pos)) && (kind ? kind.includes(o.kind) : o.kind !== "sake"))
    .map((o) => ({ form: overlayForm(o), o }))
    .sort((a, b) => a.form.localeCompare(b.form));
  const rows = sliceRows(sorted, params);
  return table(
    ["Ageben", "English", "Taught in", "Stage"],
    rows.map(({ form, o }) => {
      const { link, stage } = sectionCell(o.anchor);
      return [`\`${form}\``, cell(filled(o.definition || o.gloss, `the English (definition or gloss) of overlay ${form}`)), link, stage];
    }),
  );
}

function sakeRows(): string {
  const stance = memberText("form.roleLetter", ROLE.stance);
  const byRoot = new Map<string, OverlayRow>();
  for (const o of overlays()) {
    if (o.kind === "sake" && o.pos === stance) byRoot.set(senseFormRoot(o.senseForm), o);
  }
  return table(
    ["Serves", "Detracts from", "Sake", "Taught in", "Stage"],
    [...byRoot]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([root, o]) => {
        const { link, stage } = sectionCell(o.anchor);
        return [`\`${stance}${root}tham\``, `\`${stance}${root}thum\``, cell(o.definition.replace(/ sake\b/, "")), link, stage];
      }),
  );
}

/** Kinds of data/closed-words.csv rows the cheat sheets show. */
const SHOWN_CLOSED_KINDS: ReadonlySet<string> = new Set(["pronoun", "linker"]);

function closedWordRows(): string {
  return table(
    ["Ageben", "English", "Taught in", "Stage"],
    loadClosedWords()
      .filter((w) => SHOWN_CLOSED_KINDS.has(w.kind))
      .sort((a, b) => a.form.localeCompare(b.form))
      .map((w) => {
        const { link, stage } = sectionCell(w.anchor);
        return [`\`${w.form}\``, w.english, link, stage];
      }),
  );
}

// ---------------------------------------------------------------- scope

/** Learner names of the frame families that have a profile. */
const FAMILY_NAMES: Partial<Record<FrameFamily, string>> = {
  force: "the act word",
  call: "a call",
  stance: "a stance word",
  hinge: "a *because* or *if* hinge",
  polarity: "*not*",
  mirative: "MIRATIVE",
  attitude: "your attitude",
  sake: "a sake word on the clause",
  contrary: "*contrary to* with its stance",
  say: "a say word",
  holder: "the seam word of a holder",
  intention: "a want, plan, decision, or try",
  ability: "*can*",
  phase: "*already*, *still*, or *yet*",
  residue: "RESIDUE or FORMER",
  notional: "NOTIONAL",
  occasion: "a restrictor",
  binder: "an *every* phrase or a newly mentioned noun",
};

/** Learner names of the profile members a rule names. */
const MEMBER_NAMES: Record<string, string> = {
  repeat: "a doubled act word",
  greeting: "a greeting",
  channel: "a channel",
  "speaker-attitude": "your attitude",
  "open-attitude": "*hopefully* or *I doubt*",
  feeling: "a feeling word",
  prescription: "a *should* for a sake",
  aim: "a want, plan, or decision",
  former: "FORMER",
};

/** The learner name of the other side of a case against one member of a family (`MemberCase.member`). */
const CASE_MEMBER_NAMES: Partial<Record<FrameMember, string>> = { handCount: "a hand count" };

/** The other side of a member case: the one member it names, or its whole family. */
function caseOtherName(c: { with: FrameFamily; member?: FrameMember }): string {
  if (!c.member) return familyName(c.with);
  const name = CASE_MEMBER_NAMES[c.member];
  if (!name) throw new Error(`no learner name for the case member \`${c.member}\` (CASE_MEMBER_NAMES)`);
  return name;
}

/** The learner names of the carried frames, by carry kind (`MemberProfile.insideCarried`). */
const CARRY_NAMES: Readonly<Record<NonNullable<MemberProfile["insideCarried"]>[number], string>> = { channel: "a channel", holder: "a holder", notional: "NOTIONAL" };

function familyName(family: FrameFamily): string {
  const name = FAMILY_NAMES[family];
  if (!name) throw new Error(`no learner name for the frame family \`${family}\` (FAMILY_NAMES)`);
  return name;
}

function memberName(member: MemberProfile): string {
  const name = MEMBER_NAMES[member.id];
  if (!name) throw new Error(`no learner name for the profile member \`${member.id}\` (MEMBER_NAMES)`);
  return name;
}

/** First letter up, past any leading emphasis. */
const cap = (s: string) => s.replace(/^([*_]*)(\p{L})/u, (_, mark: string, letter: string) => mark + letter.toUpperCase());

/** `a, b, or c` */
function orList(items: string[]): string {
  return items.length <= 2 ? items.join(" or ") : `${items.slice(0, -1).join(", ")}, or ${items.at(-1)}`;
}

type RuleRow = { word: string; rule: string; anchors: string[] };

/**
 * A member's own rules: what it claims, what it stays outside of, and its cases against other families. A member with no
 * rule of its own (one only a pair exception tells apart) needs no learner name.
 */
function memberRules(m: MemberProfile): RuleRow[] {
  const rows: Omit<RuleRow, "word">[] = [];
  if (m.claims === false) rows.push({ rule: "Claims nothing: it takes no carried frame and ends none", anchors: [m.anchor] });
  if (m.escapes?.includes("carried")) {
    const inside = m.insideCarried?.map((kind) => CARRY_NAMES[kind]);
    rows.push({ rule: inside?.length ? `Stays yours, outside a carried frame, except a carried ${orList(inside)}, which covers it` : "Stays yours, outside a carried frame", anchors: [m.anchor] });
  }
  if (m.claimed) rows.push({ rule: `Part of the claim: a question asks about it${m.remarkUnder ? `, and in a ${m.remarkUnder} it is only a remark` : ""}`, anchors: [m.claimed] });
  const groups: { order: "commutes" | "over"; anchors: string[]; with: string[] }[] = [];
  for (const c of m.cases ?? []) {
    const same = groups.find((g) => g.order === c.order && g.anchors.join() === c.anchors.join());
    if (same) same.with.push(caseOtherName(c));
    else groups.push({ order: c.order, anchors: [...c.anchors], with: [caseOtherName(c)] });
  }
  for (const g of groups) {
    const others = orList(g.with);
    const rule = g.order === "commutes" ? `Its order with ${others} changes nothing` : `Covers ${others}, wherever it sits`;
    rows.push({ rule, anchors: g.anchors });
  }
  return rows.map((row) => ({ word: cap(memberName(m)), ...row }));
}

/**
 * A family with an operand (`uom` and the word right after it) is one frame about just that word, so it stays off the
 * text-order row: it keeps text order only against the families its text anchors name, and a frame of an operand family
 * elsewhere in the clause takes no order against it.
 */
function operandRules(p: FamilyProfile, word: string): RuleRow[] {
  if (!p.operand) return [];
  const textWith = (p.text ?? []).filter((t) => t.with);
  if (!textWith.length) throw new Error(`the operand family \`${p.family}\` names no family it keeps text order with (its textCites \`with\`)`);
  const others = orList(p.operand.families.map(familyName));
  return [
    ...textWith.map((t) => {
      const names = t.with!.map(familyName);
      return { word, rule: `Against ${[...names.slice(0, -1), `or ${names.at(-1)}`].join("; ")}: the earlier covers the later`, anchors: t.anchors };
    }),
    { word, rule: `Its order with ${others} elsewhere in the clause changes nothing`, anchors: [p.operand.anchor] },
  ];
}

function familyRules(p: FamilyProfile): RuleRow[] {
  const word = cap(familyName(p.family));
  const rows: RuleRow[] = [...operandRules(p, word)];
  if (p.order === "covers") rows.push({ word, rule: "Covers its whole clause, wherever it sits", anchors: [p.orderAnchor!] });
  if (p.order === "commutes") rows.push({ word, rule: "Changes nothing claimed, so its place changes nothing", anchors: [p.orderAnchor!] });
  if (p.remark) rows.push({ word, rule: "A remark: stays yours and outside what is asked", anchors: [p.remark] });
  if (p.escapes?.holder) rows.push({ word, rule: "Stays yours under a holder", anchors: [p.escapes.holder] });
  if (p.holderSeam) rows.push({ word, rule: "A holder named on the word covers it, by the word's shape", anchors: [p.holderSeam] });
  return [...rows, ...(p.members ?? []).flatMap(memberRules)];
}

function profileRows(params: Params): string {
  const textOrder = PROFILES.filter((p) => p.order === "text" && !p.operand).map((p) => familyName(p.family));
  const rows: RuleRow[] = [
    { word: cap(textOrder.join("; ")), rule: "The earlier covers the later", anchors: [TEXT_ORDER] },
    ...PROFILES.flatMap(familyRules),
    { word: "The seam word of a holder", rule: "Covers every other word the holder owns, before or after it", anchors: [HOLDER] },
  ];
  return table(
    ["Word", "Rule", "Taught in", "Stage"],
    sliceRows(rows, params).map((r) => [r.word, r.rule, r.anchors.map((a) => sectionCell(a).link).join(", "), latestStage(r.anchors)]),
  );
}

/** Learner names of the boxes (kinds of nested reading). */
const BOX_NAMES: Record<NestedKind, string> = {
  member: "A clause in a join",
  standInDependent: "A dependent a stand-in names",
  slotDependent: "A dependent in a slot",
  grounds: "The next sentence, when a stand-in points to it",
  island: "An island, or a verb-list item with words of its own",
  quote: "A quote",
  aside: "An aside",
};

/** Short learner headers of the boundary columns, in the table's column order. */
const BOUNDARY_HEADERS: Record<BoundaryColumn, string> = {
  outerFrames: "Framing words around it",
  holder: "Holder around it",
  carryStart: "A channel in it starts your frame",
  carryEnd: "A frame in it ends yours",
  carried: "Your carried frame",
  binder: "*Every* phrase, new noun",
  boundTag: "Bound tag",
  tone: "Tone mark at the start",
};

/** `yes` / `no` linked to the section that states it; a dash where no page states it yet. */
function verdictCell(verdict: string, anchor: string, words: Record<string, string>): string {
  return verdict === "unstated" ? "—" : linkedText(words[verdict]!, anchor);
}

function boundaryRows(): string {
  const columns = Object.keys(BOUNDARY_COLUMNS) as BoundaryColumn[];
  return table(
    ["Box", ...columns.map((c) => BOUNDARY_HEADERS[c]), "Stage"],
    BOUNDARIES.map((row) => {
      const cells: BoundaryCell[] = columns.map((c) => row.cells[c]);
      const anchors = cells.map((c) => c.anchor).filter(Boolean);
      return [BOX_NAMES[row.kind], ...cells.map((c) => verdictCell(c.verdict, c.anchor, { passes: "yes", blocks: "no" })), latestStage(anchors)];
    }),
  );
}

/** An ending as the learner reads it, `-r`. */
const ending = (job: Ending): string => `-${memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", job, defaultFormInventory())}`;

/** Learner names of the slots and of what reads each. */
const slotNames = (): Record<SlotId, { what: string; readBy: string }> => ({
  carriedFrame: { what: "Your frame: a channel, a holder, or NOTIONAL", readBy: "Your later statements with no frame of their own" },
  topic: { what: "The topic", readBy: "A topic pronoun" },
  resume: { what: "The most recent word with each stem", readBy: `A resume on \`${ending(ENDING.resume)}\`` },
  rolePointer: { what: "The latest sentence with someone in each part", readBy: "A role pointer" },
  tag: { what: "Who each tag names", readBy: `A tag on \`${ending(ENDING.resume)}\`` },
  standInBack: { what: "The latest content of each kind", readBy: `A stand-in on \`${ending(ENDING.standInBack)}\`` },
  hookResume: { what: "The latest landmark", readBy: `A hook on \`${ending(ENDING.resume)}\`` },
  asOfResume: { what: "The latest as-of pair of each letter", readBy: `An as-of word on \`${ending(ENDING.resume)}\` (\`henar\`)` },
  supposition: { what: "The NOTIONAL supposition", readBy: "A question with NOTIONAL" },
  sentenceBefore: { what: "The sentence before", readBy: "A sentence linker, a discourse hook, or a polar word" },
  answer: { what: "A question's blank", readBy: "The sentence right after the question" },
  listener: { what: "Who *you* is", readBy: "`zawan` (*you*) in a turn with no call" },
  addressees: { what: "Who *you all* is: everyone you have called", readBy: "`zawanx` (*you all*)" },
});

const EVENT_NAMES: Record<EndEvent, string> = {
  newValue: "a new one",
  statementWord: "a written statement word",
  byTheWay: "*by the way*",
  next: "*next*",
  goodbye: "a goodbye",
};

/**
 * An event that ends the value, linked. A goodbye whose own sentence no page states yet says only that it ends the
 * value for the sentences after it; an unstated cell says no page states it yet.
 */
function endCell(event: EndEvent, cell: EndCell): string | undefined {
  const name = EVENT_NAMES[event];
  if (cell.verdict === "unstated") return `${name} (no page says yet)`;
  if (cell.verdict === "keeps") return undefined;
  if (cell.eventSentence) return linkedText(`${name}, for the sentences after it`, cell.anchor);
  return linkedText(cell.everyone ? `${name} by either speaker` : name, cell.anchor);
}

function slotRows(): string {
  const events = Object.keys(END_EVENTS) as EndEvent[];
  return table(
    ["What carries", "Read by", "Ends with", "Speakers", "Into a quote", "Into an aside", "Stage"],
    DISCOURSE_SLOTS.map((row) => {
      const names = slotNames()[row.id];
      const ends = events.map((e) => endCell(e, row.endedBy[e])).filter((c): c is string => c !== undefined);
      const anchors = [...events.map((e) => row.endedBy[e].anchor), row.kept.anchor, row.quote.anchor, row.aside.anchor].filter(Boolean);
      return [
        names.what,
        names.readBy,
        ends.join(", "),
        verdictCell(row.kept.verdict, row.kept.anchor, { speaker: "each their own", shared: "shared" }),
        verdictCell(row.quote.verdict, row.quote.anchor, { passes: "yes", blocks: "no" }),
        verdictCell(row.aside.verdict, row.aside.anchor, { passes: "yes", blocks: "no" }),
        latestStage(anchors),
      ];
    }),
  );
}

/** The arity grid's cells a block's `series=`, `items=` and `stage=` keep; `layout=grid` gives one row per join word. */
function arityRows(params: Params): string {
  const series = params["series"]?.map((job) => memberJob("parser.JOIN_SERIES", job)); // throws on letters, which a trade moves
  const items = params["items"]?.map(Number);
  const stage = params["stage"]?.[0];
  const cells = JOIN_ARITY.filter(
    (c) => (!series || series.includes(c.series)) && (!items || items.includes(c.items)) && (!stage || c.stage === stage),
  );
  if (!cells.length) throw new Error("no arity cell matches the block's parameters");
  const english = (c: ArityCell, grid = false) =>
    cell(c.english + (c.shared && stage !== "B" ? `; + SHARED ${c.shared}` : "") + (grid && c.idiom ? " (idiom)" : ""));
  const subject = memberText("form.roleLetter", ROLE.subject);
  const word = (c: ArityCell) => memberSpelling("parser.JOIN_SERIES", c.series, defaultFormInventory()) + memberSpelling("parser.WORD_ENDING_CONSTRUCTIONS", c.ending, defaultFormInventory());
  if (params["layout"]?.[0] === "grid") {
    const rows = new Map<string, [ArityCell | undefined, ArityCell | undefined]>();
    for (const c of cells) {
      const row = rows.get(word(c)) ?? [undefined, undefined];
      row[c.items === 1 ? 0 : 1] = c;
      rows.set(word(c), row);
    }
    return table(
      ["Ageben", "One item", "No items"],
      [...rows].map(([key, [one, none]]) => [`\`${subject}${key}\``, one ? english(one, true) : "—", none ? english(none, true) : "—"]),
    );
  }
  const form = (c: ArityCell) => `\`${subject}${word(c)}\``;
  if (items?.length === 1) return table(["Ageben", "Use", "English"], cells.map((c) => [form(c), cell(c.use), english(c)]));
  return table(["Ageben", "Items", "English"], cells.map((c) => [form(c), c.items === 1 ? "one" : "none", english(c)]));
}

const SOURCES: Record<string, (params: Params) => string> = {
  overlays: overlayRows,
  sakes: sakeRows,
  "closed-words": closedWordRows,
  "scope-profiles": profileRows,
  boundaries: boundaryRows,
  "discourse-slots": slotRows,
  "join-arity": arityRows,
};

// ---------------------------------------------------------------- main

function parseParams(text: string): Params {
  const out: Params = {};
  for (const m of text.matchAll(/([\w-]+)=(\S+)/g)) out[m[1]!] = m[2]!.split("|");
  return out;
}

/** Every page that may hold a block, relative to docs/grammar/: the cheat sheets and the stage pages. */
function sheetFiles(): string[] {
  return ["cheat-sheets", "beginner", "intermediate", "advanced"].flatMap((dir) =>
    readdirSync(join(grammarDir, dir))
      .filter((f) => f.endsWith(".md"))
      .map((f) => `${dir}/${f}`),
  );
}

const cli = defineCli({
  summary:
    "Check or refresh the generated blocks on the cheat sheets and stage pages, each rebuilt from the data its source names\n" +
    "(`<!-- generated: SOURCE [key=value …] -->` … `<!-- /generated -->`). A check by default (the build runs it): writes nothing.",
  flags: {
    write: { type: "boolean", help: "rewrite every stale block in place on each sheet that has one" },
    print: {
      type: "string",
      value: "SOURCE",
      help: `print one source's table on stdout and write nothing; \`key=value\` words after SOURCE are its parameters,\nas in a block's marker. Sources: ${Object.keys(SOURCES).join(", ")}`,
      more: (word) => /^[\w-]+=/.test(word),
      check: (source) => Object.hasOwn(SOURCES, source) || `a source (${Object.keys(SOURCES).join(", ")})`,
    },
  },
  exits: {
    0: "every block is up to date (or written), or the table printed",
    1: ["a block is stale (without --write)", "a block names an unknown source", "a block's source fails"],
  },
});

/** The source's table with `columns=` applied: the block's generated part, before any `hand=` column. */
function sourceTable(source: string, params: Params): string {
  const made = SOURCES[source]!(params);
  return params["columns"] ? renderTable(pickColumns(parseTable(made), params["columns"])) : made;
}

/** `--print SOURCE [key=value …]`: one source's table on stdout; nothing is written. */
function printSource(source: string, paramText: string): void {
  process.stdout.write(sourceTable(source, parseParams(paramText)));
}

function refreshSheets(write: boolean): void {
  const problems: string[] = [];
  let blocks = 0;

  for (const file of sheetFiles()) {
    const path = join(grammarDir, file);
    const markdown = readFileSync(path, "utf8");
    if (!markdown.includes("<!-- generated:")) continue;
    let stale = false;
    const next = markdown.replace(BLOCK_RE, (whole, open: string, source: string, paramText: string, body: string, close: string, index: number) => {
      blocks++;
      const where = `${file}:${lineNumberAt(markdown, index)}`;
      if (!Object.hasOwn(SOURCES, source)) {
        problems.push(`${where}: unknown generated source \`${source}\` (known: ${Object.keys(SOURCES).join(", ")})`);
        return whole;
      }
      const params = parseParams(paramText);
      let fresh: string;
      try {
        fresh = sourceTable(source, params);
        const hand = params["hand"];
        if (hand) {
          const merged = keepHandColumns(parseTable(fresh), body, hand);
          if (merged.orphans.length) {
            for (const o of merged.orphans) problems.push(`${where}: orphan cell: ${o} left the source; move or drop its hand-written text, then write again`);
            return whole;
          }
          for (const e of merged.empty) problems.push(`${where}: ${e}; write it inside the block`);
          fresh = renderTable(merged.table);
        }
        // fallback: a block whose data throws is reported as a problem, which fails the run (exit code 1)
      } catch (e) {
        problems.push(`${where}: ${(e as Error).message}`);
        return whole;
      }
      if (fresh === body) return whole;
      stale = true;
      if (!write) problems.push(`${where}: generated \`${source}\` block is stale`);
      return open + fresh + close;
    });
    if (stale && write) {
      writeFileSync(path, next);
      console.log(`refreshed ${file}`);
    }
  }

  if (problems.length) {
    console.error(`Cheat sheet generated blocks (${problems.length}):`);
    for (const p of problems) console.error(`  ${p}`);
    if (!write) console.error("Run `npm run cheat-sheet-blocks -- --write` to refresh.");
    process.exitCode = 1;
  } else {
    console.log(`OK: ${blocks} generated cheat sheet block(s) ${write ? "written" : "up to date"}.`);
  }
}

const { flags } = cli.parse(process.argv.slice(2));
if (flags.print) {
  const [source, ...params] = flags.print;
  printSource(source!, params.join(" "));
} else refreshSheets(flags.write);
