// What the readers of the grammar rows share (the four loaders, the row check and the renderer): a set row expanded
// into its member rows, a row's cites as a list, and a pair exception's sides as frame refs. Pure, with no Node API:
// the parser's and the reader's loaders are in the browser bundle. A member's job comes in as an argument, since the
// job tables are the reader's (`MEMBER_JOBS`, src/interpret/read-rows.ts) and the parser does not read them.
import { ANAPHORS } from "./anaphors.js";
import type { RejectionId } from "./ids.generated.js";
import { RETIRED_ROOTS } from "./retired-roots.js";
import { membersOf } from "./sets.generated.js";
import { CODE_TABLE } from "../forms/code-table.js";
import type { Pos } from "../parse/types.js";
import { ROLE } from "./jobs.generated.js";
import { isJobList, listedSet, listGroups, type ListName } from "../forms/job-lists.js";
import { type JobSet, memberJob, memberOfText, memberOfTextIn, memberText } from "../forms/set-jobs.js";
import type { Accept, AnaphorEntry, AnchorCite, AnchorCites, Cites, Compare, ConstructionRow, GrammarFile, JobId, Partner, Reject, RetiredRoot, SetName } from "./types.js";
import type { FrameRef, PairSide, SolverField } from "./solver-types.js";


/** A member's job id by set and member, from the inventory (`closed-words.csv`, `lexicon-overlays.csv`, column `job`). */
export type MemberJobs = Readonly<Partial<Record<SetName, Readonly<Record<string, string>>>>>;

/** What a set row's witness writes where the member's spelling goes (`g{member} zalazun vezuvel.`). */
export const MEMBER = "{member}";
/** What a set row's `same` or `differ` pair writes where a second member's spelling goes: each member after the row's own, in the set's order. */
export const OTHER = "{other}";

/** The sets whose members are join series (the code table's `series` part, form-tables.md#code-table). */
const SERIES_SETS: ReadonlySet<string> = new Set(CODE_TABLE.filter((row) => row.part === "series").map((row) => row.set));

/**
 * The closed sets a row names by job: those of the code table whose members are whole words, senses, pronouns or
 * hooks (form-tables.md#code-table), so a set that gains such a row is keyed by job with it. A member row's root, id and idKey, a `memberEntries` key and a slot's
 * `root` hold the member's job (`question`), never its letters.
 * The degree words, whole words that every reader reads by job (`degreeJob`), are keyed so too.
 */
const KEYED_BY_JOB: ReadonlySet<JobSet> = new Set([...CODE_TABLE.filter((row) => row.part === "word" || row.part === "sense" || row.part === "rootEnding" || row.part === "hook").map((row) => row.set as JobSet), "parser.DEGREE_WORDS"]);

/** Whether a row names a set's members by job ({@link KEYED_BY_JOB}). */
export const isKeyedByJob = (set: string): set is JobSet => KEYED_BY_JOB.has(set as JobSet);

/** The job a job list names the member spelled `member` by; throws on one the list does not name. */
function listedJob(list: ListName, member: string): string {
  for (const { set, jobs } of listGroups(list)) {
    const job = memberOfTextIn(set as JobSet, member);
    if (job !== undefined && jobs.includes(job)) return job;
  }
  throw new Error(`${member} spells no member of ${list}`);
}

/** The spelling a witness writes for the member of `set` a row names by `key` ({@link memberKey}). */
export function keySpelling(set: string, key: string): string {
  const base = isJobList(set) ? listedSet(set, key) : set;
  if (base === undefined) throw new Error(`${set} names no job ${key}`);
  return isJobList(set) || isKeyedByJob(set) ? memberText(base as JobSet, memberJob(base as JobSet, key)) : key;
}

/**
 * How a row names a set's member (a member row's id, idKey and root, a `memberEntries` key): a join series by its job
 * (`rankMore`, `SERIES`), a member of a set keyed by job by its job (`memberOfCode`), one a job list names by that
 * job, any other member by its spelling. A witness spells it ({@link keySpelling}).
 */
export const memberKey = (set: string, member: string): string =>
  isJobList(set) ? listedJob(set, member) : SERIES_SETS.has(set) ? memberOfText("parser.JOIN_SERIES", member) : isKeyedByJob(set) ? memberOfText(set, member) : member;

/** A member row's id: the set row's `memberId` with the member's key filled in, else `<id>.<key>`. */
const memberRowId = (row: ConstructionRow, key: string): string => (row.memberId ? row.memberId.split(MEMBER).join(key) : `${row.id}.${key}`);

/**
 * One member's row of a set row: the id `<id>.<key>` (or its `memberId`), the member's key ({@link memberKey}) as the
 * slot's root, its job, its `to` (`reads.toByMember`) and its `idKey` with the key filled in, and its witnesses with its
 * spelling filled in. A pair that names `{other}` is written once per member after this one in
 * `members`, so the member rows together hold each two members once.
 */
function memberRow(row: ConstructionRow, at: number, member: string, key: string, job: string | undefined, members: readonly string[]): ConstructionRow {
  const fill = (text: string): string => text.split(MEMBER).join(member);
  const others = members.slice(members.indexOf(member) + 1);
  const pairs = (list: [string, string][]): [string, string][] =>
    list.flatMap(([a, b]): [string, string][] => {
      if (!a.includes(OTHER) && !b.includes(OTHER)) return [[fill(a), fill(b)]];
      return others.map((other): [string, string] => [fill(a).split(OTHER).join(other), fill(b).split(OTHER).join(other)]);
    });
  const out: ConstructionRow = {
    ...row,
    id: memberRowId(row, key),
    slots: (row.slots ?? []).map((slot, i) => (i === at ? { ...slot, root: key } : slot)),
    accept: row.accept.map((w) => (typeof w === "string" ? fill(w) : { ...w, text: fill(w.text) })),
    reject: row.reject.map((r) => (typeof r === "string" ? fill(r) : { ...r, text: fill(r.text) })),
  };
  delete out.eachMember;
  delete out.memberId;
  // The set row owns its summary text once (summary-text.ts), not once per member.
  delete out.agentText;
  delete out.choose;
  if (typeof out.reader === "object") {
    const { prompt } = out.reader;
    delete out.reader;
    if (prompt !== undefined) out.reader = prompt;
  }
  if (row.idKey) out.idKey = row.idKey.split(MEMBER).join(key);
  if (row.reads?.job === "fromMember" && job) out.reads = { ...row.reads, job: job as JobId };
  if (row.reads?.toByMember) {
    const { toByMember, ...reads } = out.reads!;
    const to = toByMember?.[key] ?? reads.to;
    out.reads = to === undefined ? reads : { ...reads, to };
  }
  if (row.same) out.same = pairs(row.same);
  if (row.differ) out.differ = pairs(row.differ);
  return out;
}

/** The retired roots by id, as a lookup that may miss. */
const RETIRED: Readonly<Record<string, RetiredRoot | undefined>> = RETIRED_ROOTS;

/** The ten roles, in the order a complement's roles are written. */
const ROLES: readonly Pos[] = [ROLE.subject, ROLE.object, ROLE.extraNoun, ROLE.verb, ROLE.adjective, ROLE.adverb, ROLE.nextDescriber, ROLE.stance, ROLE.joiner, ROLE.act];


/** Whether a row states one of the traits that `writeTraitRows` writes out: a word-kind trait or a shared table's. */
const hasTrait = (row: ConstructionRow): boolean =>
  row.seats !== undefined ||
  row.endings !== undefined ||
  row.complementOf !== undefined ||
  row.retired !== undefined ||
  row.members !== undefined ||
  row.anaphor !== undefined ||
  row.sharedAfter !== undefined ||
  row.partner?.offset !== undefined;

/** A cite field as a list. */
const citeList = <C>(cite: C | C[] | undefined): C[] => (cite === undefined ? [] : Array.isArray(cite) ? cite : [cite]);

/**
 * The rows a folded group (`members`) stands for: one per key, in key order, the key (the member's key, {@link memberKey})
 * as the root of the row's first slot that names a set and no root and filled for `{member}` in `memberId` and `idKey`,
 * and the member's spelling filled in the row's witnesses; a list field of the member's follows the row's, any other
 * replaces it.
 */
function writeMembers(row: ConstructionRow, fail: (row: ConstructionRow, what: string) => never): ConstructionRow[] {
  if (row.eachMember || !row.memberId) fail(row, "members needs a memberId and no eachMember");
  const at = (row.slots ?? []).findIndex((slot) => slot.set !== undefined && slot.root === undefined);
  if (at < 0) fail(row, "members, but no slot names a set with no root");
  const set = row.slots![at]!.set!;
  return Object.entries(row.members!).map(([member, own]) => {
    const spelling = keySpelling(set, member);
    const fill = (text: string): string => text.split(MEMBER).join(spelling);
    const fillKey = (text: string): string => text.split(MEMBER).join(member);
    const accept = (list: readonly Accept[]): Accept[] => list.map((w) => (typeof w === "string" ? fill(w) : { ...w, text: fill(w.text) }));
    const reject = (list: readonly Reject[]): Reject[] => list.map((r) => (typeof r === "string" ? fill(r) : { ...r, text: fill(r.text) }));
    const pairs = (list: readonly [string, string][] | undefined): [string, string][] => (list ?? []).map(([a, b]): [string, string] => [fill(a), fill(b)]);
    const out: ConstructionRow = {
      ...row,
      ...own,
      id: fillKey(row.memberId!),
      slots: row.slots!.map((slot, i) => (i === at ? { ...slot, root: member } : slot)),
      accept: [...accept(row.accept), ...(own.accept ?? [])],
      reject: [...reject(row.reject), ...(own.reject ?? [])],
    };
    delete out.members;
    delete out.memberId;
    if (row.idKey) out.idKey = fillKey(row.idKey);
    if (row.same || own.same) out.same = [...pairs(row.same), ...(own.same ?? [])];
    if (row.differ || own.differ) out.differ = [...pairs(row.differ), ...(own.differ ?? [])];
    if (row.cite !== undefined && own.cite !== undefined) out.cite = [...citeList(row.cite), ...citeList(own.cite)] as Cites;
    if (row.agentText && own.agentText) out.agentText = [...row.agentText, ...own.agentText];
    if (row.noTeaching && own.noTeaching) out.noTeaching = { ...row.noTeaching, ...own.noTeaching };
    return out;
  });
}

/** A partner with its offset written out: `amount` as the partner's `slot`. */
function writeOffset(partner: Partner): Partner {
  if (!partner.offset) return partner;
  if (partner.amount) throw new Error("an offset partner states its own amount");
  const { offset: _offset, ...rest } = partner;
  return { ...rest, amount: partner.slot };
}

/** A row with its shared-table traits written out: `anaphor` from `ANAPHORS` (its classKey, dependsOn, or rejection and bind), `sharedAfter`, and a partner's `offset`. */
function writeShared(row: ConstructionRow, fail: (row: ConstructionRow, what: string) => never): ConstructionRow {
  const out: ConstructionRow = { ...row };
  if (row.anaphor) {
    const { kind, side } = row.anaphor;
    const entry: AnaphorEntry = ANAPHORS[kind];
    const reading = side === "bound" || entry.unbound === "open";
    if (side === "unbound" && !entry.unbound) fail(row, `anaphor ${kind} unbound, but ANAPHORS gives the kind no unbound row`);
    if (reading) {
      if (!row.reads || row.reads.classKey !== undefined) fail(row, "an anaphor reading states its reads with no classKey of its own");
      const dependsOn = side === "bound" ? entry.dependsOn : "none";
      if (dependsOn !== undefined) {
        if (row.dependsOn !== undefined) fail(row, "an anaphor row states the dependsOn its kind gives");
        out.dependsOn = dependsOn;
      }
      out.reads = { ...row.reads!, classKey: `anaphor:${kind}` };
    } else {
      if (row.rejection !== undefined || row.bind !== undefined) fail(row, "a rejected unbound anaphor row states its own rejection or bind");
      out.rejection = row.id as RejectionId;
      out.bind = { kind, state: "unbound" };
    }
    delete out.anaphor;
  }
  if (row.sharedAfter) {
    if (row.partner || row.at) fail(row, "sharedAfter with a partner or at of its own");
    const { series, root } = row.sharedAfter;
    out.partner = { side: "before", need: "required", adjacent: true, slot: root === undefined ? { set: series } : { set: series, root } };
    out.at = ["afterListJoin"];
    delete out.sharedAfter;
  }
  if (row.partner?.offset) {
    try {
      out.partner = writeOffset(row.partner);
    } catch (error) {
      fail(row, (error as Error).message);
    }
  }
  return out;
}

/** The roles a row's slots name, each slot's roles. */
const slotRoles = (row: ConstructionRow): Pos[] => (row.slots ?? []).flatMap((slot) => slot.roles ?? []);

/**
 * The rows with the word-kind traits written out (grammar-tables.md#rows), each in its row's place: `seats`
 * and `endings` as the row's `slots` and `slotsList: "allowed"`; a `complementOf` row's rejection id from its twin, and
 * its slots, where it states none, as the roles left over (a twin whose slots list what is allowed) or the twin's own;
 * a `retired` row's rejection id, slots and message from `RETIRED_ROOTS`. Before those, the shared tables' traits: a
 * `members` row as its member rows, an `anaphor` row's fields from `ANAPHORS`, a `sharedAfter` row's partner and
 * position, and an `offset` partner's amount. A list with no trait comes back unchanged.
 * Throws on a twin that is not in the list, a complement that states its rejection, two complements of one twin that
 * leave out their slots, no role left over, a retired row with no entry, and a row that states a field its shared
 * trait writes.
 */
export function writeTraitRows(source: readonly ConstructionRow[]): ConstructionRow[] {
  if (!source.some(hasTrait)) return [...source];
  const fail = (row: ConstructionRow, what: string): never => {
    throw new Error(`grammar row ${row.id}: ${what}`);
  };
  const rows = source.flatMap((row) => (row.members ? writeMembers(row, fail) : [row])).map((row) => writeShared(row, fail));
  const own = (row: ConstructionRow): ConstructionRow => {
    const out: ConstructionRow = { ...row };
    if (row.seats || row.endings) {
      if (row.slots || row.slotsList) fail(row, "seats or endings with slots of its own");
      out.slots = [row.seats ? { roles: row.seats } : { endings: row.endings! }];
      out.slotsList = "allowed";
    }
    delete out.seats;
    delete out.endings;
    return out;
  };
  const byId = new Map(rows.map((row) => [row.id, own(row)]));
  return rows.map((row) => {
    const out = byId.get(row.id)!;
    if (row.retired) {
      const entry = RETIRED[row.id] ?? fail(row, "retired, but RETIRED_ROOTS has no entry for it");
      if (row.rejection || row.slots || row.message) fail(row, "retired, but it states its rejection, slots or message");
      Object.assign(out, { rejection: row.id as RejectionId, slots: entry.slots, message: entry.message });
      if (!row.predicate) out.slotsList = "rejected";
      delete out.retired;
    }
    if (row.complementOf) {
      const twin = byId.get(row.complementOf) ?? fail(row, `complementOf ${row.complementOf}, which is no row of its file`);
      if (row.rejection) fail(row, "a complement states its rejection; its twin's stands");
      if (twin.rejection) out.rejection = twin.rejection;
      if (!row.slots) {
        if (twin.slotsList === "allowed") {
          const seats = slotRoles(twin);
          if (!seats.length) fail(row, `its twin ${row.complementOf} names no roles to leave over`);
          const siblings = rows.filter((other) => other.complementOf === row.complementOf && other !== row);
          if (siblings.some((other) => !other.slots)) fail(row, `two complements of ${row.complementOf} leave out their slots`);
          const taken = new Set([...seats, ...siblings.flatMap(slotRoles)]);
          const rest = ROLES.filter((role) => !taken.has(role));
          if (!rest.length) fail(row, `no role is left over from ${row.complementOf}`);
          out.slots = [{ roles: rest }];
          out.slotsList = "rejected";
        } else {
          if (twin.slots) out.slots = twin.slots;
          if (twin.slotsList) out.slotsList = twin.slotsList;
        }
      }
      delete out.complementOf;
    }
    return out;
  });
}

/**
 * The rows with their word-kind traits written out ({@link writeTraitRows}) and each `eachMember` row replaced by one
 * row per member of the set its first set-naming slot names, in the set's order and in the set row's place. A row
 * written out under a member row's id stands in place of the generated one. A row without `eachMember` or a trait is
 * returned as it is, so a list with neither comes back unchanged.
 * `jobs` gives each member's job for `reads.job: "fromMember"`; with no job for a member the field stays.
 */
export function expandRows(source: readonly ConstructionRow[], jobs: MemberJobs = {}): ConstructionRow[] {
  const rows = writeTraitRows(source);
  if (!rows.some((row) => row.eachMember)) return rows;
  // A set row's own id is no written row: a member may take it (`overlay.mirative.stance`, the member whose job is its set's).
  const written = new Set(rows.filter((row) => !row.eachMember).map((row) => row.id));
  return rows.flatMap((row) => {
    if (!row.eachMember) return [row];
    const at = (row.slots ?? []).findIndex((slot) => slot.set !== undefined && slot.root === undefined);
    const set = at < 0 ? undefined : row.slots![at]!.set!;
    const members = set ? membersOf(set) : [];
    if (!set || members.length === 0) throw new Error(`grammar row ${row.id}: eachMember, but no slot names a set with members`);
    return members
      .filter((member) => !written.has(memberRowId(row, memberKey(set, member))))
      .map((member) => memberRow(row, at, member, memberKey(set, member), jobs[set]?.[member], members));
  });
}

/** The files with their construction rows expanded ({@link expandRows}); a file with no set row is returned as it is. */
export function expandFiles(files: readonly GrammarFile[], jobs: MemberJobs = {}): GrammarFile[] {
  return files.map((file) => (file.constructions?.some((row) => row.eachMember || hasTrait(row)) ? { ...file, constructions: expandRows(file.constructions, jobs) } : file));
}

/** The files with their word-kind traits written out ({@link writeTraitRows}); a file with none is returned as it is. */
export function writeTraitFiles(files: readonly GrammarFile[]): GrammarFile[] {
  return files.map((file) => (file.constructions?.some(hasTrait) ? { ...file, constructions: writeTraitRows(file.constructions) } : file));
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
