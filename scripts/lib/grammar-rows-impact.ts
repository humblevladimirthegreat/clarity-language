/**
 * `grammar-rows --impact NAME…`: what a change to some grammar rows reaches, before the change is made. A report built
 * from the expanded rows of `GRAMMAR_FILES` and the deps the CLI wires (the doc example hits of `find.mjs`, the page
 * references of `page-refs`, the witnesses' parses), so a test can hold it on one file's rows.
 */
import { posix } from "node:path";

import { departuresIn } from "../../src/grammar/cites.js";
import { decisionAnchor, expandRows, rowSite, witnessText } from "../../src/grammar/expand.js";
import { deriveFamilyRow } from "../../src/grammar/traits.js";
import type { ConstructionRow, GrammarFile, WordRule } from "../../src/grammar/types.js";
import type { FamilyRow } from "../../src/grammar/solver-types.js";
import { pageSections } from "../../src/lint/learning-order.js";
import { cellLines, traitRowLines, traitTrial } from "./grammar-rows-impact-cells.ts";

/** A NAME that matches no row: the CLI refuses it. */
export class ImpactNameError extends Error {}

/** One example a `find.mjs` query matched: its file from the repo root and its offset in the file. */
export type ExampleHit = { file: string; index: number };

/** A reference into a grammar page, as `page-refs` finds it: the file it is in, and the id it points at (none for the page). */
export type PageRefIn = { file: string; id: string | undefined };

/** What the report reads beyond the rows. */
export type ImpactDeps = {
  files: readonly GrammarFile[];
  /** A grammar page's path from the repo root (`docs/grammar/beginner/joins.md`), or undefined for a page outside docs/grammar/. */
  pagePath: (page: string) => string | undefined;
  /** A file's text, by its path from the repo root. */
  readDoc: (path: string) => string;
  /** The doc examples whose parse uses each id, by id (`find.mjs --batch` over the searched paths). */
  exampleHits: (ids: readonly string[]) => ReadonlyMap<string, readonly ExampleHit[]>;
  /** The construction ids a witness's parse uses; undefined when it does not parse. */
  witnessIds: (text: string) => readonly string[] | undefined;
  /** Every reference into a grammar page (`page-refs PAGE`). */
  refsTo: (page: string) => readonly PageRefIn[];
  /** The grammar files before their word-kind and shared traits are written out (`GRAMMAR_SOURCES`), for the rows those traits write. */
  sources: readonly GrammarFile[];
};

/** One section of the report: its title and its lines. */
export type ImpactSection = { title: string; lines: string[] };

/** The paths the doc example search walks. */
export const SEARCHED = ["docs/grammar", "src/spec/fixtures"] as const;

/** The Ageben text the search does not walk, so a short list never reads as a full one. */
export const NOT_SEARCHED = [
  "the wizard game's fixed lines (src/game/)",
  "string literals in src/ and scripts/, tests included (pass src or scripts to find.mjs)",
  "data/*.csv cells and TSV corpora outside the searched paths",
  "the meta pages (docs/meta/), design-decisions.md and unassigned-reserved.md among them",
  "row witnesses (the list of other rows reached reads them)",
] as const;

/** The derived engine tables section 9 reads cells from. */
export const ENGINE_TABLES = ["src/parse/scope-profiles.ts", "src/parse/boundaries.ts", "src/parse/discourse-slots.ts"] as const;

/** The kinds of thing the report does not see, which the help names. */
export const NOT_SEEN =
  "engine code a rule runs through beyond the derived tables (the parser code that finds a list's items, say); the realizer's and glosser's code, which no row names (realizer-tables); and the Ageben text the example search does not walk (the wizard game's lines among it), which the report names.";

/** The help's sentence on new forms. */
export const NEW_FORMS =
  "The report lists what today's rows reach; the pages and code a new construction, a new spelling or a spelling rule brings in are still the author's to list.";

// ── Rows in view ──

type ViewRow =
  | { kind: "construction"; id: string; file: string; row: ConstructionRow; written: ConstructionRow }
  | { kind: "wordRule"; id: string; file: string; row: WordRule }
  | { kind: "family"; id: string; file: string; row: FamilyRow };

/** A grammar file's name as `--check` names it: its path below src/grammar/. */
const shortFile = (file: string) => file.replace(/^src\/grammar\//, "");

/** Each written construction row's expanded rows (a set row's member rows, else the row alone), in the file's order. */
function expandedByWritten(file: GrammarFile): { written: ConstructionRow; row: ConstructionRow }[] {
  const written = file.constructions ?? [];
  const expanded = expandRows(written);
  const ids = new Set(written.map((r) => r.id));
  const parentOf = new Map<string, ConstructionRow>();
  for (const w of written) if (w.eachMember) for (const m of expandRows([w])) if (!ids.has(m.id)) parentOf.set(m.id, w);
  return expanded.map((row) => ({ row, written: parentOf.get(row.id) ?? written.find((w) => w.id === row.id)! }));
}

/** Every row of the files: construction rows expanded, word rules, and family rows (`family.<name>`). */
export function allRows(files: readonly GrammarFile[]): ViewRow[] {
  return files.flatMap((f): ViewRow[] => [
    ...expandedByWritten(f).map(({ row, written }) => ({ kind: "construction" as const, id: row.id, file: f.file, row, written })),
    ...(f.wordRules ?? []).map((row) => ({ kind: "wordRule" as const, id: row.id, file: f.file, row })),
    ...(f.families ?? []).map((row) => ({ kind: "family" as const, id: `family.${row.family}`, file: f.file, row })),
  ]);
}

/** Whether NAME selects the row: its id, a set row's id for each member row, an id prefix ending in `*`, or its grammar file. */
function selects(name: string, row: ViewRow): boolean {
  if (name.endsWith(".ts")) return shortFile(row.file) === shortFile(name);
  const ids = row.kind === "construction" ? [row.id, row.written.id] : [row.id];
  return name.endsWith("*") ? ids.some((id) => id.startsWith(name.slice(0, -1))) : ids.includes(name);
}

/** The rows the names select; throws an ImpactNameError naming each NAME that matches no row. */
export function rowsInView(names: readonly string[], files: readonly GrammarFile[]): ViewRow[] {
  const rows = allRows(files);
  const unmatched = names.filter((n) => !rows.some((r) => selects(n, r)));
  if (unmatched.length) throw new ImpactNameError(`--impact: no row matches ${unmatched.join(", ")}`);
  return rows.filter((r) => names.some((n) => selects(n, r)));
}

const statusOf = (r: ViewRow): string => (r.kind === "family" ? "family" : (r.row.status ?? "no status"));
const firstCite = (r: ViewRow): string | undefined => (r.kind === "family" ? r.row.anchor : rowSite(r.row));

// ── Anchors ──

/** The fields whose string value is a page anchor. */
const ANCHOR_KEYS = new Set(["anchor", "taughtAt", "messageAt", "site", "classAnchor"]);
const ANCHOR = /^[\w.-]+\.md(?:#[\w-]+)?$/;

/** Every anchor the value names in a cite field, at any depth (cites, sub-cites, member anchors, class anchors). */
function anchorsIn(value: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(value)) for (const v of value) anchorsIn(v, out);
  else if (value && typeof value === "object") {
    for (const [key, v] of Object.entries(value)) {
      if (ANCHOR_KEYS.has(key) && typeof v === "string" && ANCHOR.test(v)) out.add(v);
      else anchorsIn(v, out);
    }
  }
  return out;
}

const splitAnchor = (anchor: string) => {
  const [page, id] = anchor.split("#") as [string, string | undefined];
  return { page, id: id ?? "" };
};

/** The block anchors of the rows in view: where `--render` puts the block that shows each. */
function blockAnchors(view: readonly ViewRow[]): Set<string> {
  const out = new Set<string>();
  for (const r of view) {
    const site = r.kind === "construction" ? rowSite(r.written) : r.kind === "family" ? r.row.anchor : undefined;
    if (site) out.add(site);
  }
  return out;
}

// ── The report ──

/** Lines grouped under a key line each, keys in first-seen order. */
function grouped(entries: readonly [string, string][]): string[] {
  const groups = new Map<string, string[]>();
  for (const [key, line] of entries) groups.set(key, [...(groups.get(key) ?? []), line]);
  return [...groups].flatMap(([key, lines]) => [key, ...lines.map((l) => `  ${l}`)]);
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** The innermost section of a page holding `index`, as `#slug` (`#` alone before the first heading). */
function sectionAt(sections: ReturnType<typeof pageSections>["sections"], index: number): string {
  let best = sections[0]!;
  for (const s of sections) if (s.offset <= index && s.offset >= best.offset) best = s;
  return best.slug ? `#${best.slug}` : "(before the first heading)";
}

/** The report's nine sections, in order. Never throws but for a NAME that matches no row. */
export function impactReport(names: readonly string[], deps: ImpactDeps): ImpactSection[] {
  const view = rowsInView(names, deps.files);
  const constructions = view.filter((r) => r.kind === "construction");
  const ids = [...new Set(constructions.flatMap((r) => [r.id, r.written.id]))];
  const viewIds = new Set(ids);
  const files = [...new Set(view.map((r) => r.file))];
  const sections: ImpactSection[] = [];

  sections.push({
    title: "Rows in view",
    lines: view.map((r) => `${r.id}  ${shortFile(r.file)}  ${statusOf(r)}  ${firstCite(r) ?? "(no cite)"}`),
  });

  // Teaching sections.
  const rowsAt = new Map<string, Set<string>>();
  for (const r of view) for (const a of anchorsIn(r.kind === "construction" ? [r.row, r.written] : r.row)) rowsAt.set(a, (rowsAt.get(a) ?? new Set()).add(r.id));
  const blocks = blockAnchors(view);
  const anchors = [...rowsAt.keys()].sort();
  sections.push({
    title: "Teaching sections (a block marked needs --confirm after the change)",
    lines: grouped(anchors.map((a) => {
      const { page, id } = splitAnchor(a);
      const n = rowsAt.get(a)!.size;
      return [page, `#${id}  ${n} row(s)${blocks.has(a) ? "  [block shows a row in view]" : ""}${deps.pagePath(page) ? "" : "  (not a grammar page)"}`];
    })),
  });

  // Doc examples.
  const hits = deps.exampleHits(ids);
  const examples = new Map<string, { file: string; index: number; ids: Set<string> }>();
  for (const [id, list] of hits) {
    for (const h of list) {
      const key = `${h.file}:${h.index}`;
      const e = examples.get(key) ?? { file: h.file, index: h.index, ids: new Set<string>() };
      e.ids.add(id);
      examples.set(key, e);
    }
  }
  const bySection = new Map<string, Map<string, number>>();
  const sectionsOf = new Map<string, ReturnType<typeof pageSections>["sections"]>();
  for (const e of examples.values()) {
    let where = "";
    if (e.file.endsWith(".md")) {
      if (!sectionsOf.has(e.file)) sectionsOf.set(e.file, pageSections(posix.basename(e.file), deps.readDoc(e.file)).sections);
      where = sectionAt(sectionsOf.get(e.file)!, e.index);
    }
    const page = bySection.get(e.file) ?? new Map<string, number>();
    page.set(where, (page.get(where) ?? 0) + 1);
    bySection.set(e.file, page);
  }
  const query = ids.length ? `'/^(?:${ids.map(escapeRegex).join("|")})$/'` : "''";
  sections.push({
    title: `Doc examples: ${examples.size} in ${bySection.size} file(s)`,
    lines: [
      ...[...bySection].sort(([a], [b]) => (a < b ? -1 : 1)).flatMap(([file, counts]) => {
        const total = [...counts.values()].reduce((n, c) => n + c, 0);
        const inner = [...counts].filter(([where]) => where).map(([where, n]) => `  ${where}  ${n}`);
        return [`${file}  ${total}`, ...inner];
      }),
      `list them: node scripts/find.mjs --construction ${query} ${SEARCHED.join(" ")} --all`,
      `rewrite them after the change: node scripts/find.mjs --from REV --construction ${query} ${SEARCHED.join(" ")} (with --map or an edit flag, then --write)`,
      `not searched: ${NOT_SEARCHED.join("; ")}`,
    ],
  });

  // Rows with no example.
  const used = new Set([...hits].filter(([, list]) => list.length).map(([id]) => id));
  sections.push({
    title: "Allowed construction rows no doc example uses",
    lines: constructions.filter((r) => r.row.status === "allowed" && !used.has(r.id)).map((r) => `${r.id}  ${shortFile(r.file)}`),
  });

  // Other rows reached through their witnesses.
  const reached: [string, string][] = [];
  for (const r of allRows(deps.files)) {
    if (r.kind === "family" || view.some((v) => v.id === r.id && v.file === r.file)) continue;
    const via = new Set<string>();
    for (const w of r.row.accept) for (const id of deps.witnessIds(witnessText(w)) ?? []) if (viewIds.has(id)) via.add(id);
    if (via.size) reached.push([`${shortFile(r.file)}  ${firstCite(r) ?? "(no cite)"}`, `${r.id}  via ${[...via].sort().join(", ")}`]);
  }
  sections.push({ title: "Other rows reached through their witnesses", lines: grouped(reached.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) });

  // Links in.
  const refs = new Map<string, readonly PageRefIn[]>();
  const linkLines: string[] = [];
  for (const a of anchors) {
    const { page, id } = splitAnchor(a);
    if (!id || !deps.pagePath(page)) continue;
    if (!refs.has(page)) refs.set(page, deps.refsTo(page));
    const counts = { "grammar page": 0, "cheat sheet": 0, "recipe page": 0, other: 0 };
    for (const ref of refs.get(page)!) if (ref.id === id) counts[refKind(ref.file)]++;
    const shown = Object.entries(counts).map(([k, n]) => `${k} ${n}`).join(", ");
    linkLines.push(`${a}  ${shown}  (npm run page-refs -- ${page} --id ${id})`);
  }
  sections.push({ title: "Links into the teaching sections", lines: linkLines });

  // Rejections and decisions.
  const rejections = allRows(deps.files).filter((r) => r.kind !== "family" && files.includes(r.file) && (r.row.status === "open" || r.row.status === "closed"));
  sections.push({
    title: "Rejection rows in view or in their files",
    lines: rejections.map((r) => {
      const row = r.row as ConstructionRow | WordRule;
      const decision = row.status === "closed" && row.decision ? `  ${decisionAnchor(row.decision)}` : "";
      return `${r.id}  ${row.status}${decision}  ${view.some((v) => v.id === r.id && v.file === r.file) ? "in view" : `same file (${shortFile(r.file)})`}`;
    }),
  });

  sections.push({ title: "Generated views to refresh", lines: generatedLines(view, deps) });
  sections.push({ title: "Engine tables: the derived cells a family in view reaches, and the rows a trait in view writes", lines: engineLines(view, anchors, deps) });
  return sections;
}

/** Where a reference sits: a grammar stage page, a cheat sheet, a recipe page (`english.md`, `say-*.md`), or anything else. */
export function refKind(file: string): "grammar page" | "cheat sheet" | "recipe page" | "other" {
  if (/^docs\/grammar\/(?:beginner|intermediate|advanced)\//.test(file)) return "grammar page";
  if (file.startsWith("docs/grammar/cheat-sheets/")) return "cheat sheet";
  if (/^docs\/grammar\/(?:english|say-[\w-]+)\.md$/.test(file)) return "recipe page";
  return "other";
}

// ── Generated views ──

/** Whether some object inside the value has every one of `keys` and one of `any`. */
function hasObject(value: unknown, test: (o: Record<string, unknown>) => boolean): boolean {
  if (Array.isArray(value)) return value.some((v) => hasObject(v, test));
  if (!value || typeof value !== "object") return false;
  const o = value as Record<string, unknown>;
  return test(o) || Object.values(o).some((v) => hasObject(v, test));
}

type Step = {
  command: string;
  /** The rule, as the help states it. */
  when: string;
  /** Each row in view that makes the step apply, with the field. */
  rows: (view: readonly ViewRow[], deps: ImpactDeps) => string[];
};

const fileOf = (deps: ImpactDeps, file: string) => deps.files.find((f) => f.file === file)!;

/** The regeneration steps, with the row fields that make each apply. The help prints `when` from here. */
export const STEPS: readonly Step[] = [
  {
    command: "npm run grammar-rows -- --check FILE…",
    when: "every file of a row in view",
    rows: (view) => [...new Set(view.map((r) => shortFile(r.file)))].map((f) => `${f}: every row`),
  },
  {
    command: "npm run engine-diff -- --diff (with a record saved before the change)",
    when: "a construction row in view",
    rows: (view) => (view.some((r) => r.kind === "construction") ? ["construction rows: what the parser accepts, rejects or reads"] : []),
  },
  {
    command: "UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts",
    when: "a construction row in view, any field (the golden of the expanded rows)",
    rows: (view) => (view.some((r) => r.kind === "construction") ? ["construction rows: the expanded rows' golden, src/grammar/fixtures/expand-rows.jsonl"] : []),
  },
  {
    command: "npm run grammar-rows -- --render --write, then --confirm PAGE#ID",
    when: "a construction or family row in view, through its block at its first cite (any field but the stamp's words-only ones); a family row's traits, members or forms, through its trait badge",
    rows: (view) => {
      const out: string[] = [];
      const written = new Set(view.flatMap((r) => (r.kind === "construction" ? [r.written] : [])));
      for (const w of written) out.push(`${w.id}: block at ${rowSite(w) ?? "(no site)"}${w.eachMember ? " (set row)" : ""}`);
      for (const r of view) {
        if (r.kind === "family") out.push(`${r.id}: block at ${r.row.anchor}${r.row.traits || r.row.members?.some((m) => m.traits) ? "; traits (badge)" : ""}`);
      }
      return out;
    },
  },
  {
    command: "npm run unassigned-rows -- --write",
    when: "a row in view with status open or closed, or a word rule with exceptions",
    rows: (view) =>
      view.flatMap((r) => {
        if (r.kind === "family") return [];
        const out = r.row.status === "open" || r.row.status === "closed" ? [`${r.id}: status ${r.row.status}`] : [];
        if (r.kind === "wordRule" && r.row.exceptions?.length) out.push(`${r.id}: exceptions`);
        return out;
      }),
  },
  {
    command: "npm run grammar-exceptions -- --write",
    when: "a word rule's exceptions; a partner's unlessEnding or except; a template item's except; a family's order other than text, remark or operand; a member's cases; the file's pairExceptions; a cite's exceptionTo",
    rows: (view, deps) => {
      const out: string[] = [];
      for (const r of view) {
        if (r.kind === "wordRule" && r.row.exceptions?.length) out.push(`${r.id}: exceptions`);
        if (departuresIn(r.row).length) out.push(`${r.id}: exceptionTo`);
        if (r.kind === "construction" && r.written === r.row) {
          if (hasObject(r.row, (o) => "side" in o && "need" in o && "slot" in o && ("unlessEnding" in o || Array.isArray(o["except"])))) out.push(`${r.id}: partner unlessEnding / except`);
          if (hasObject(r.row, (o) => "item" in o && Array.isArray(o["except"]))) out.push(`${r.id}: template item except`);
        }
        if (r.kind === "family") {
          // The fields its traits derive count as the row's (traits.ts `deriveFamilyRow`).
          const row = deriveFamilyRow(r.row, deps.files.flatMap((f) => f.families ?? []));
          for (const field of ["remark", "operand"] as const) if (row[field]) out.push(`${r.id}: ${field}`);
          if (row.order !== "text") out.push(`${r.id}: order ${row.order}`);
          for (const m of row.members ?? []) if (m.cases?.length) out.push(`${r.id}: member ${m.id} cases`);
        }
      }
      for (const file of new Set(view.map((r) => r.file))) if (fileOf(deps, file).pairExceptions?.length) out.push(`${shortFile(file)}: pairExceptions`);
      return out;
    },
  },
  {
    command: "npm run grammar-sets",
    when: "a row in view with a message (the rejection ids of ids.generated.ts); the form tables of src/grammar/forms/, which are no rows",
    rows: (view) => view.flatMap((r) => (r.kind !== "family" && r.row.message ? [`${r.id}: message`] : [])),
  },
  {
    command: "npm run cheat-sheet-blocks -- --write",
    when:
      "a family row in view (its scope profile: order, remark, escapes, holderSeam, operand, textCites, members' claims, escapes, cases and anchors); a construction row whose slot names the set parser.JOIN_SERIES (the join-arity blocks, from the arity grid of joins/arity.ts, which is no row)",
    rows: (view) => {
      const joins = new Set(view.flatMap((r) => (r.kind === "construction" && r.written.slots?.some((s) => s.set === "parser.JOIN_SERIES") ? [r.written.id] : [])));
      return [
        ...view.flatMap((r) => (r.kind === "family" ? [`${r.id}: scope profile`] : [])),
        ...[...joins].map((id) => `${id}: slots name parser.JOIN_SERIES (join-arity blocks)`),
      ];
    },
  },
  {
    command: "npm run realizer-tables -- --write",
    when: "never from a row: it reads the realizer's and the glosser's code (src/realize/*.ts, src/parse/gloss-leaf*.ts), so it applies when the change edits that code",
    rows: () => [],
  },
];

function generatedLines(view: readonly ViewRow[], deps: ImpactDeps): string[] {
  return STEPS.flatMap((step) => {
    const rows = step.rows(view, deps);
    if (rows.length === 0) return step.command.startsWith("npm run realizer-tables") ? [`${step.command}  (${step.when})`] : [];
    return [step.command, ...rows.map((l) => `  ${l}`)];
  });
}

// ── Engine tables ──

/** The frame families the rows in view are or read: family rows, and each construction's `reads.family` or `frame:<family>` class. */
function familiesInView(view: readonly ViewRow[]): Set<string> {
  const out = new Set<string>();
  for (const r of view) {
    if (r.kind === "family") out.add(r.row.family);
    if (r.kind === "construction" && r.row.reads) {
      if (r.row.reads.family) out.add(r.row.reads.family);
      const m = /^frame:(\w+)/.exec(r.row.reads.class);
      if (m) out.add(m[1]!);
    }
  }
  return out;
}

function engineLines(view: readonly ViewRow[], anchors: readonly string[], deps: ImpactDeps): string[] {
  const ids = new Set(view.filter((r) => r.kind === "construction").map((r) => r.id));
  const traitRows = traitRowLines(ids, [...new Set(view.map((r) => r.file))], deps.sources);
  return cellLines([...familiesInView(view)].sort(), anchors, deps.files, traitRows);
}

/**
 * `--impact NAME… --trait KEY=VALUE`: the trait trial (grammar-rows-impact-cells.ts `traitTrial`) on the family rows
 * the names select. Throws an ImpactNameError for a NAME that matches no row, an ImpactTraitError for a bad trait or no
 * family row in view.
 */
export function traitReport(names: readonly string[], spec: string, files: readonly GrammarFile[]): ImpactSection[] {
  const families = rowsInView(names, files).flatMap((r) => (r.kind === "family" ? [r.row.family] : []));
  return traitTrial(families, spec, files);
}

/** The report as lines: each section's title with its count, then its lines. */
export function reportLines(sections: readonly ImpactSection[]): string[] {
  return sections.flatMap((s, i) => [`${i + 1}. ${s.title} (${s.lines.length})`, ...s.lines.map((l) => `  ${l}`)]);
}

/** The help's rule for each regeneration step. */
export const STEPS_HELP: string = STEPS.map((s) => `${s.command}: ${s.when}`).join("; ");
