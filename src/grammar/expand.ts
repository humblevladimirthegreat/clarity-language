// What the readers of the grammar rows share (the four loaders, the row check and the renderer): a set row expanded
// into its member rows, a row's cites as a list, and a pair exception's sides as frame refs. Pure, with no Node API:
// the parser's and the reader's loaders are in the browser bundle. A member's job comes in as an argument, since the
// job tables are the reader's (`MEMBER_JOBS`, src/interpret/read-rows.ts) and the parser does not read them.
import { GRAMMAR_SETS } from "./sets.generated.js";
import type { AnchorCite, AnchorCites, Compare, ConstructionRow, FrameRef, GrammarFile, JobId, PairSide, SetName } from "./types.js";

/** A member's job id by set and member, from the inventory (`closed-words.csv`, `lexicon-overlays.csv`, column `job`). */
export type MemberJobs = Readonly<Partial<Record<SetName, Readonly<Record<string, string>>>>>;

/** What a set row's witness writes where the member's spelling goes (`g{member} zalazun vezuvel.`). */
export const MEMBER = "{member}";

const membersOf = (set: SetName): readonly string[] => (GRAMMAR_SETS as Record<string, { members: readonly string[] }>)[set]?.members ?? [];

/** A member row's id: the set row's `memberId` with the member filled in, else `<id>.<member>`. */
const memberRowId = (row: ConstructionRow, member: string): string => (row.memberId ? row.memberId.split(MEMBER).join(member) : `${row.id}.${member}`);

/** One member's row of a set row: the id `<id>.<member>` (or its `memberId`), the member as the slot's root, its job, its witnesses. */
function memberRow(row: ConstructionRow, at: number, member: string, job: string | undefined): ConstructionRow {
  const fill = (text: string): string => text.split(MEMBER).join(member);
  const out: ConstructionRow = {
    ...row,
    id: memberRowId(row, member),
    slots: (row.slots ?? []).map((slot, i) => (i === at ? { ...slot, root: member } : slot)),
    accept: row.accept.map(fill),
    reject: row.reject.map((r) => (typeof r === "string" ? fill(r) : { ...r, text: fill(r.text) })),
  };
  delete out.eachMember;
  delete out.memberId;
  if (row.reads?.job === "fromMember" && job) out.reads = { ...row.reads, job: job as JobId };
  if (row.same) out.same = row.same.map(([a, b]): [string, string] => [fill(a), fill(b)]);
  if (row.differ) out.differ = row.differ.map(([a, b]): [string, string] => [fill(a), fill(b)]);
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
    return members.filter((member) => !written.has(memberRowId(row, member))).map((member) => memberRow(row, at, member, jobs[set]?.[member]));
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

/** The anchor of a `decision`, on `design-decisions.md` unless it names its page: `design-decisions.md#id`, `#id` or `id`. */
export const DECISIONS_PAGE = "design-decisions.md";
export function decisionAnchor(decision: string): string {
  const hash = decision.indexOf("#");
  if (hash < 0) return `${DECISIONS_PAGE}#${decision}`;
  return hash === 0 ? `${DECISIONS_PAGE}${decision}` : decision;
}

/** Where a row sits: its first cite's anchor, else its decision's; undefined for a row with only a note. */
export function rowSite(row: { cite?: AnchorCites; decision?: string }): string | undefined {
  return citesOf(row.cite)[0]?.anchor ?? (row.decision ? decisionAnchor(row.decision) : undefined);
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
