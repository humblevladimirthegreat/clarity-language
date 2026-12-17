// What the readers of the grammar rows share (the four loaders, the row check and the renderer): a set row expanded
// into its member rows, a row's cites as a list, and a pair exception's sides as frame refs. Pure, with no Node API:
// the parser's and the reader's loaders are in the browser bundle. A member's job comes in as an argument, since the
// job tables are the reader's (`MEMBER_JOBS`, src/interpret/read-rows.ts) and the parser does not read them.
import { membersOf } from "./sets.generated.js";
import type { Accept, AnchorCite, AnchorCites, Compare, ConstructionRow, FrameRef, GrammarFile, JobId, PairSide, SetName, SolverField } from "./types.js";

/** A member's job id by set and member, from the inventory (`closed-words.csv`, `lexicon-overlays.csv`, column `job`). */
export type MemberJobs = Readonly<Partial<Record<SetName, Readonly<Record<string, string>>>>>;

/** What a set row's witness writes where the member's spelling goes (`g{member} zalazun vezuvel.`). */
export const MEMBER = "{member}";
/** What a set row's `same` or `differ` pair writes where a second member's spelling goes: each member after the row's own, in the set's order. */
export const OTHER = "{other}";

/** A member row's id: the set row's `memberId` with the member filled in, else `<id>.<member>`. */
const memberRowId = (row: ConstructionRow, member: string): string => (row.memberId ? row.memberId.split(MEMBER).join(member) : `${row.id}.${member}`);

/**
 * One member's row of a set row: the id `<id>.<member>` (or its `memberId`), the member as the slot's root, its job, its
 * `to` (`reads.toByMember`), its `idKey` and its witnesses, each with `{member}` filled in. A pair that names `{other}` is written once per member after this one in
 * `members`, so the member rows together hold each two members once.
 */
function memberRow(row: ConstructionRow, at: number, member: string, job: string | undefined, members: readonly string[]): ConstructionRow {
  const fill = (text: string): string => text.split(MEMBER).join(member);
  const others = members.slice(members.indexOf(member) + 1);
  const pairs = (list: [string, string][]): [string, string][] =>
    list.flatMap(([a, b]): [string, string][] => {
      if (!a.includes(OTHER) && !b.includes(OTHER)) return [[fill(a), fill(b)]];
      return others.map((other): [string, string] => [fill(a).split(OTHER).join(other), fill(b).split(OTHER).join(other)]);
    });
  const out: ConstructionRow = {
    ...row,
    id: memberRowId(row, member),
    slots: (row.slots ?? []).map((slot, i) => (i === at ? { ...slot, root: member } : slot)),
    accept: row.accept.map((w) => (typeof w === "string" ? fill(w) : { ...w, text: fill(w.text) })),
    reject: row.reject.map((r) => (typeof r === "string" ? fill(r) : { ...r, text: fill(r.text) })),
  };
  delete out.eachMember;
  delete out.memberId;
  if (row.idKey) out.idKey = fill(row.idKey);
  if (row.reads?.job === "fromMember" && job) out.reads = { ...row.reads, job: job as JobId };
  if (row.reads?.toByMember) {
    const { toByMember, ...reads } = out.reads!;
    const to = toByMember?.[member] ?? reads.to;
    out.reads = to === undefined ? reads : { ...reads, to };
  }
  if (row.same) out.same = pairs(row.same);
  if (row.differ) out.differ = pairs(row.differ);
  return out;
}

/**
 * The rows with each `eachMember` row replaced by one row per member of the set its first set-naming slot names, in
 * the set's order and in the set row's place. A row written out under a member row's id stands in place of the
 * generated one. A row without `eachMember` is returned as it is, so a list with no set row comes back unchanged.
 * `jobs` gives each member's job for `reads.job: "fromMember"`; with no job for a member the field stays.
 */
export function expandRows(rows: readonly ConstructionRow[], jobs: MemberJobs = {}): ConstructionRow[] {
  if (!rows.some((row) => row.eachMember)) return [...rows];
  const written = new Set(rows.map((row) => row.id));
  return rows.flatMap((row) => {
    if (!row.eachMember) return [row];
    const at = (row.slots ?? []).findIndex((slot) => slot.set !== undefined && slot.root === undefined);
    const set = at < 0 ? undefined : row.slots![at]!.set!;
    const members = set ? membersOf(set) : [];
    if (!set || members.length === 0) throw new Error(`grammar row ${row.id}: eachMember, but no slot names a set with members`);
    return members.filter((member) => !written.has(memberRowId(row, member))).map((member) => memberRow(row, at, member, jobs[set]?.[member], members));
  });
}

/** The files with their construction rows expanded ({@link expandRows}); a file with no set row is returned as it is. */
export function expandFiles(files: readonly GrammarFile[], jobs: MemberJobs = {}): GrammarFile[] {
  return files.map((file) => (file.constructions?.some((row) => row.eachMember) ? { ...file, constructions: expandRows(file.constructions, jobs) } : file));
}

/** A row's cites as a list: none, one or several. */
export function citesOf(cite: AnchorCites | undefined): AnchorCite[] {
  if (!cite) return [];
  return Array.isArray(cite) ? cite : [cite];
}

/** A row's solver fields as a list: none, one or several (one per row of the translation table it carries). */
export function solvesOf(row: { solve?: SolverField | SolverField[] }): SolverField[] {
  if (!row.solve) return [];
  return Array.isArray(row.solve) ? row.solve : [row.solve];
}

/** The solver field the solver reads for a row: its first entry with rules or a function, as when `solve` was one field. */
export function firstSolve(row: { solve?: SolverField | SolverField[] }): SolverField | undefined {
  return solvesOf(row).find((s) => "fn" in s || "rules" in s);
}

/** The anchor of a `decision`, on `design-decisions.md` unless it names its page: `design-decisions.md#<id>`, `#<id>` or `<id>`. */
export const DECISIONS_PAGE = "design-decisions.md";
export function decisionAnchor(decision: string): string {
  const hash = decision.indexOf("#");
  if (hash < 0) return `${DECISIONS_PAGE}#${decision}`;
  return hash === 0 ? `${DECISIONS_PAGE}${decision}` : decision;
}

/** Where a row sits: its first cite's anchor, else its `site`, else its decision's; undefined for a row with only a note and no site. */
export function rowSite(row: { cite?: AnchorCites | undefined; decision?: string | undefined; site?: string | undefined }): string | undefined {
  return citesOf(row.cite)[0]?.anchor ?? row.site ?? (row.decision ? decisionAnchor(row.decision) : undefined);
}

/** The frame refs a pair exception's side names: one, or each of an *or* list. */
export function sideRefs(side: PairSide): FrameRef[] {
  return typeof side === "string" ? [side] : side.anyOf;
}

/** Whether the side is the frame that carries the holder seam. */
export function sideSeam(side: PairSide): boolean {
  return typeof side !== "string" && side.seam === true;
}

/** A side as one string: `holder`, `stance.may|stance.channel`, `stance.may (seam)`. */
export function sideString(side: PairSide): string {
  return `${sideRefs(side).join("|")}${sideSeam(side) ? " (seam)" : ""}`;
}

/** A row's compares in order: the first that applies decides. */
export function compareList(compare: Compare | Compare[] | undefined): Compare[] {
  if (!compare) return [];
  return Array.isArray(compare) ? compare : [compare];
}

/** A witness's text, with or without its teaching mark. */
export const witnessText = (w: Accept): string => (typeof w === "string" ? w : w.text);

/** Whether a witness is a teaching witness: one the row says is shown on the page. */
export const isTeaching = (w: Accept): boolean => typeof w !== "string" && w.teach === true;
