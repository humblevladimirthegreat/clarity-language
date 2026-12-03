// The generated part of a grammar heading's block (`npm run grammar-rows -- --render PAGE`): from a page's rows, the
// forms with their English and jobs, each slot template as one string, the partner, the reach, what the family
// covers, the preferred form, and one accepted and one rejected witness. One line per fact, for agents.
//
// Pure: the inventory comes in as an argument (scripts/grammar-rows.ts loads it from closed-words.csv and
// lexicon-overlays.csv); parser sets are read from GRAMMAR_SETS.
//
// Format, stable across pages (render.test.ts shows it):
//   <!-- generated:grammar-rows -->
//   rows: N (src/grammar/FILE.ts)                    the heading's row count
//   rests on: PAGE#ID                                 only when the rows' anchor is on another page
//   form FORM = ENGLISH | job JOB | set SET           one per inventory member a row's slot names
//   row ID | SHAPE | STATUS[ | rejects REJECTION][ | each member of SET]   then its facts, indented two spaces:
//     slot: …  partner: …  template: …  reach: …  reads: …  compare: …  prefer: …  same-as: …  predicate: …
//     solve: …  note: …  decision: …  no spelling: …  also cites: …  accept: …  reject: …
//   family F | seat S | order O | forms KEY/REACH, …  then: covers, composes with, carries, short reply, asks,
//                                                     boundary (with its cells: `member blocks, grounds passes (link)`)
//   pair OVER over UNDER: RULES                       a pair exception; a side is `a|b` for an or list, `(seam)` after it
//   <!-- /generated -->
// A slot: `LETTERS root R {SET} -ENDINGS !-NOT +SEAM`, `*` for any word. A template position: `name:slot` with
// `?` `*` `+` `{min,max}`, parentheses round a slot of several parts, `…` for the rest of the clause. A combinator:
// `(a | b)` a choice, `(a b)` a group, `(a)?` optional, `(a)+` or `(a){min,max}` repeated, `(a - slot)` an exclusion.
// A compare list is `first then second`; a rule with a trace id ends `% trace ID`. A row with no cite sits under its
// decision's anchor, or in a block of its own (`(no cite)`) when it has only a note.
import { citesOf, compareList, rowSite, sideString } from "./expand.js";
import { GRAMMAR_SETS } from "./sets.generated.js";
import type {
  ConstructionRow,
  FamilyRow,
  GrammarFile,
  MemberEnglish,
  PairException,
  Partner,
  Preference,
  Reads,
  Reject,
  Slot,
  SlotTemplate,
  SolverField,
  SolverRule,
  TemplateItem,
} from "./types.js";

export const BLOCK_START = "<!-- generated:grammar-rows -->";
export const BLOCK_END = "<!-- /generated -->";

/** One inventory row as the renderer shows it: the member a slot names, the written form, its English and job. */
export type InventoryEntry = { member: string; form: string; english: string; job?: string };
/** Inventory rows by set name (`closed.discourseHook`, `overlay.joinRelation`). Parser sets come from GRAMMAR_SETS. */
export type Inventory = Record<string, InventoryEntry[]>;

/** One heading's block: the anchor it sits under (`page.md#id`), and its lines with the markers. */
export type Block = { anchor: string; onPage: boolean; rows: number; lines: string[] };

/** `page.md#id`, `#id` and `id` → page and id; a bare id is on `ownPage`. */
function split(anchor: string, ownPage: string): { page: string; id: string } {
  const hash = anchor.indexOf("#");
  if (hash < 0) return { page: ownPage, id: anchor };
  return { page: anchor.slice(0, hash) || ownPage, id: anchor.slice(hash + 1) };
}

const key = (anchor: string, ownPage: string): string => {
  const { page, id } = split(anchor, ownPage);
  return `${page}#${id}`;
};

// ---------------------------------------------------------------- dense strings

/** A slot as one string: letters, root, set, endings, seam (`g -n {overlay.joinRelation}`, `th -l|m|r +x`). */
export function slotString(slot: Slot): string {
  const parts: string[] = [];
  if (slot.letters?.length) parts.push(slot.letters.join("|"));
  if (slot.root) parts.push(`root ${slot.root}`);
  if (slot.set) parts.push(`{${slot.set}}`);
  if (slot.endings?.length) parts.push(`-${slot.endings.join("|")}`);
  if (slot.notEndings?.length) parts.push(`!-${slot.notEndings.join("|")}`);
  if (slot.seam) parts.push(`+${slot.seam}`);
  return parts.length ? parts.join(" ") : "*";
}

function count(p: { min: number; max?: number }): string {
  const { min, max } = p;
  if (min === 1 && max === 1) return "";
  if (min === 0 && max === 1) return "?";
  if (min === 0 && max === undefined) return "*";
  if (min === 1 && max === undefined) return "+";
  return `{${min},${max ?? ""}}`;
}

/** A slot template as one string: `[list] host:h|th first:b members:b* join:b {parser.JOIN_SERIES}`. */
export function templateString(t: SlotTemplate): string {
  return `[${t.scope}] ${t.positions.map(itemString).join(" ")}`;
}

/** One template item: a position (`name:slot?`), or a combinator in parentheses. */
function itemString(item: TemplateItem): string {
  if ("choice" in item) return `(${item.choice.map(itemString).join(" | ")})`;
  if ("group" in item) return `(${item.group.map(itemString).join(" ")})`;
  if ("optional" in item) return `(${itemString(item.optional)})?`;
  if ("repeat" in item) return `(${itemString(item.repeat)})${count({ min: item.min ?? 1, max: item.max }) || "{1,1}"}`;
  if ("item" in item) return `(${itemString(item.item)} - ${item.except.map(slotString).join(" - ")})`;
  const what = item.rest ? "…" : item.slot ? slotString(item.slot) : "*";
  return `${item.name}:${what.includes(" ") ? `(${what})` : what}${count(item)}`;
}

/** A partner as one string: `after b [optional, adjacent, max 1]`. */
export function partnerString(p: Partner): string {
  const notes: string[] = [p.need, p.adjacent ? "adjacent" : "not adjacent"];
  if (p.count !== undefined) notes.push(`max ${p.count}`);
  if (p.whenEnding?.length) notes.push(`when -${p.whenEnding.join("|")}`);
  if (p.unlessEnding?.length) notes.push(`unless -${p.unlessEnding.join("|")}`);
  return `${p.side} ${slotString(p.slot)} [${notes.join(", ")}]`;
}

function readsString(r: Reads): string {
  const parts = [r.class];
  if (r.family) parts.push(`family ${r.family}`);
  if (r.edge) parts.push(`edge ${r.edge}`);
  if (r.job) parts.push(r.job === "fromMember" ? "job from the word's row" : `job:${r.job}`);
  if (r.reach) parts.push(`reach ${r.reach}`);
  if (r.classKey && r.classKey !== r.edge) parts.push(`key ${r.classKey}`);
  if (r.attaches) parts.push(`attaches to the ${r.attaches}`);
  if (r.to) parts.push(`to ${r.to}`);
  return parts.join(" | ");
}

function preferString(p: Preference): string {
  const parts: string[] = [];
  if (p.preferSlot) parts.push(`slot ${p.preferSlot}`);
  if (p.implied) parts.push(`implied when absent: ${p.implied}`);
  if (p.preferSpelling) parts.push(`spelling ${p.preferSpelling}`);
  if (p.realize) parts.push(`realizer ${p.realize}`);
  return parts.join(" | ");
}

const ruleString = (r: SolverRule): string => `${r.body.length ? `${r.head} :- ${r.body.join(", ")}.` : `${r.head}.`}${r.trace ? ` % trace ${r.trace}` : ""}`;

function solveString(s: SolverField): string {
  if ("fn" in s) return `fn ${s.fn}`;
  const parts = [`takes ${s.takes.join(", ")}`];
  if (s.noRule) parts.push("no rule of its own");
  if (s.rules.length) parts.push(s.rules.map(ruleString).join(" "));
  if (s.withdraws?.length) parts.push(`withdraws ${s.withdraws.join(", ")}`);
  return parts.join(" | ");
}

const rejectString = (r: Reject): string => (typeof r === "string" ? r : `${r.text} (${r.rejection})`);

// ---------------------------------------------------------------- forms

/**
 * The inventory members a slot names: by set and root; a root with no set is shown as itself. A parser set has no
 * inventory row, so its members take their form and English from the file's `memberEnglish`.
 */
function slotForms(slot: Slot, inventory: Inventory, english: readonly MemberEnglish[]): { set: string; entries: InventoryEntry[] }[] {
  if (slot.set) {
    const rows = inventory[slot.set];
    if (rows) {
      const entries = rows.filter((e) => (!slot.root || e.member === slot.root) && (!slot.letters || slot.letters.some((l) => e.form.startsWith(l) || e.form === e.member)));
      return [{ set: slot.set, entries }];
    }
    const members = (GRAMMAR_SETS as Record<string, { members: readonly string[] }>)[slot.set]?.members ?? [];
    const given = (m: string) => english.find((e) => e.set === slot.set && e.member === m);
    return [{ set: slot.set, entries: members.filter((m) => !slot.root || m === slot.root).map((m) => ({ member: m, form: given(m)?.form ?? m, english: given(m)?.english ?? "" })) }];
  }
  if (slot.root) return [{ set: "", entries: [{ member: slot.root, form: slot.root, english: "" }] }];
  return [];
}

/** One line per form: forms sharing a member, English and job go on one line (`gan / han`). */
function formLines(rows: ConstructionRow[], inventory: Inventory, english: readonly MemberEnglish[]): string[] {
  const seen = new Map<string, { forms: string[]; english: string; job?: string; set: string }>();
  for (const row of rows)
    for (const slot of row.slots ?? [])
      for (const { set, entries } of slotForms(slot, inventory, english))
        for (const e of entries) {
          const k = `${set}\0${e.member}\0${e.english}\0${e.job ?? ""}`;
          const prior = seen.get(k);
          if (!prior) seen.set(k, { forms: [e.form], english: e.english, job: e.job, set });
          else if (!prior.forms.includes(e.form)) prior.forms.push(e.form);
        }
  return [...seen.values()].map((f) => {
    const parts = [`form ${f.forms.join(" / ")} = ${f.english || (f.set ? "(no English: a parser set member)" : "(no English)")}`];
    parts.push(f.job ? `job ${f.job}` : "no job");
    parts.push(f.set ? `set ${f.set}` : "no inventory row");
    return parts.join(" | ");
  });
}

// ---------------------------------------------------------------- rows

function rowLines(row: ConstructionRow): string[] {
  const head = [`row ${row.id}`, row.shape, row.status];
  if (row.rejection) head.push(`rejects ${row.rejection}`);
  const memberSet = row.eachMember ? row.slots?.find((s) => s.set && !s.root)?.set : undefined;
  if (memberSet) head.push(`each member of ${memberSet}`);
  const out = [head.join(" | ")];
  const fact = (name: string, value: string | undefined) => {
    if (value) out.push(`  ${name}: ${value}`);
  };
  fact("slot", row.slots?.map(slotString).join(" ; "));
  fact("partner", row.partner && partnerString(row.partner));
  fact("template", row.placement && templateString(row.placement));
  fact("reach", row.reach);
  fact("reads", row.reads && readsString(row.reads));
  fact("compare", row.compare && `${compareList(row.compare).join(" then ")}${row.keepEnding ? " (keeps the ending)" : ""}`);
  fact("prefer", row.prefer && preferString(row.prefer));
  for (const r of row.readsAs ?? []) fact("same-as", `${r.left} = ${r.right}`);
  fact("predicate", row.predicate && `${row.predicate} (kept as code)`);
  fact("solve", row.solve && solveString(row.solve));
  fact("note", row.note);
  fact("decision", row.decision);
  fact("no spelling", row.noSpelling ? "the rule rejects a shape, so the row has no witness" : undefined);
  fact("also cites", citesOf(row.cite).slice(1).map((c) => c.anchor).join(", "));
  fact("accept", row.accept[0]);
  fact("reject", row.reject[0] && rejectString(row.reject[0]));
  return out;
}

function familyLines(f: FamilyRow): string[] {
  const forms = f.forms.map((x) => `${x.key}/${x.reach}`).join(", ");
  const out = [`family ${f.family} | seat ${f.seat} | order ${f.order} | forms ${forms}`];
  const fact = (name: string, value: string | undefined) => {
    if (value) out.push(`  ${name}: ${value}`);
  };
  fact("covers", f.wrap?.map((w) => `${w.kind} (premises ${w.premises})`).join(" then "));
  fact("composes with", f.composesWith?.join(", "));
  fact("carries", f.carries && [f.carries.slot, ...(f.carries.members ?? [])].join(" "));
  fact("in a short reply", f.inShortReply);
  fact("asks", f.asks ? "changes what a question asks" : undefined);
  fact("claims", f.claims === false ? "makes no claim" : undefined);
  const cells = (f.boundaryCells ?? []).map((c) => `${c.nested} ${c.verdict === "passes" ? `passes (${c.via})` : "blocks"}`);
  fact("boundary", cells.length ? `${f.boundaryColumn} | ${cells.join(", ")}` : f.boundaryColumn);
  return out;
}

function pairLine(p: PairException): string {
  const rules = typeof p.rules === "string" ? (p.rules === "noRow" ? "no solver row" : "data-driven") : p.rules.map(ruleString).join(" ");
  return `pair ${sideString(p.over)} over ${sideString(p.under)}: ${rules}`;
}

// ---------------------------------------------------------------- blocks

/** The block of the rows with no cite and no decision (an open rejection row with only a note). */
export const NO_CITE = "(no cite)";

/** The blocks of one grammar file, one per anchor its rows rest on, in first-row order; on-page anchors first. */
export function renderBlocks(file: GrammarFile, inventory: Inventory): Block[] {
  type Group = { rows: ConstructionRow[]; families: FamilyRow[]; pairs: PairException[] };
  const groups = new Map<string, Group>();
  const group = (anchor: string | undefined): Group => {
    const k = anchor === undefined ? NO_CITE : key(anchor, file.page);
    let g = groups.get(k);
    if (!g) groups.set(k, (g = { rows: [], families: [], pairs: [] }));
    return g;
  };
  for (const row of file.constructions ?? []) group(rowSite(row)).rows.push(row);
  for (const f of file.families ?? []) group(f.anchor).families.push(f);
  for (const p of file.pairExceptions ?? []) group(rowSite(p)).pairs.push(p);

  const blocks = [...groups].map(([anchor, g]): Block => {
    const onPage = anchor.startsWith(`${file.page}#`);
    const n = g.rows.length + g.families.length + g.pairs.length;
    const lines = [BLOCK_START, `rows: ${n} (${file.file})`];
    if (!onPage) lines.push(`rests on: ${anchor}`);
    lines.push(...formLines(g.rows, inventory, file.memberEnglish ?? []));
    for (const f of g.families) lines.push(...familyLines(f));
    for (const row of g.rows) lines.push(...rowLines(row));
    for (const p of g.pairs) lines.push(pairLine(p));
    lines.push(BLOCK_END);
    return { anchor, onPage, rows: n, lines };
  });
  return [...blocks.filter((b) => b.onPage), ...blocks.filter((b) => !b.onPage)];
}
