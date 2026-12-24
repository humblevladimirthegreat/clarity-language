/**
 * Admission (docs/meta/knowledge-store.md#admission): the gate each proposed entry goes through, and who must confirm it.
 * `admit` works the whole layer out again from its text each time, so withdrawing a confirmation or dropping a batch
 * undoes nothing by hand. Browser-safe: no Node APIs.
 */
import { checkPermission, type Unread } from "../agent/permissions/check.js";
import { span } from "../agent/permissions/act.js";
import { ROLE } from "../grammar/jobs.generated.js";
import { sameReadings } from "../interpret/equal.js";
import type { Log } from "../interpret/log.js";
import { readText } from "../interpret/read.js";
import { clashes } from "../interpret/solve-browser.js";
import type { Claim } from "../interpret/types.js";
import type { ClassifyTables } from "../parse/classify.js";
import { bareClaim, turnsThat } from "./claims.js";
import { asStore, derivedResults, type Derived } from "./derived.js";
import type { Batch, Layer } from "./layer.js";
import { hashOf } from "./hash.js";
import { hashesOf, nameOf, withoutNames, withSource } from "./names.js";
import { methodCycles } from "./methods.js";
import { liveEntries, namesOf, type Entry } from "./pack.js";
import { spellGloss } from "./spell.js";
import { withEntries, type Store } from "./store.js";
import { usersOf } from "./users.js";

/** The packs whose world lets an entry of any type pass on the gate alone. */
const GATE_ALONE: ReadonlySet<string> = new Set(["wizard"]);

/** *Uses it*: the act a confirmation grants, whose `/d/` each check fills with an entry's id. */
const USE = `${span(ROLE.object, "id")} | v-have-in-use`;

/** One clash an entry joins: the stored entries in its core, and the solver's words for it. */
export type EntryClash = { atom: string; entries: string[]; english: string };

/** What the gate found, by the ids of stored entries. */
export type GateReport = {
  /** The entry that already says this; nothing else was asked. */
  duplicate?: string;
  /** Entries `sameReadings` can call neither the same nor different. */
  unsettled: string[];
  /** The entries that the entry's name labels now, and leaves when this one is stored. */
  moves?: string[];
  /** The entries that use what the name labels now, for someone to look at again: a method with the tool as a step, or an entry derived from it. */
  usedBy?: string[];
  /** Each way that the entry's method would use itself through the store's methods ({@link methodCycles}). */
  cycles?: string[][];
  /** The ids in the entry's `from` that name nothing that stands. */
  unsupported?: string[];
  /** Entries whose claim this one denies. */
  denies: string[];
  clashes: EntryClash[];
  /** The entries this one already follows from. */
  follows?: string[];
  /** Why the solver gave no answer. */
  unchecked?: string;
};

/**
 * `stored`; `duplicate` and `follows`, not stored since the store has it already; `waits`, for the confirmer;
 * `forbidden`, since the confirmer said it may not be used; and `refused`, since its method would use itself, which no
 * one can confirm.
 */
export type Outcome = "stored" | "duplicate" | "follows" | "waits" | "forbidden" | "refused";

export type Admitted = { entry: Entry; batch: string; outcome: Outcome; gate: GateReport };

/** `store`: the confirmed store with what was admitted. `unread`: the confirmer's turns that could not be read, one of which may forbid an entry. */
export type Admission = { store: Store; entries: Admitted[]; unread: Unread[] };

export type AdmitOptions = {
  tables: ClassifyTables;
  /** Whose turns confirm, as the log names speakers. Anyone else's change nothing. */
  confirmer: string;
  /** The name word of the agent that uses the store, as the permissions check takes it. */
  agent: string;
  /** How two texts are compared; `sameReadings`, unless a test needs a verdict no pair of texts gives today. */
  compare?: typeof sameReadings;
  /** Slices and solver rules kept from an earlier call with the same tables; made afresh by default. */
  derived?: Derived;
};

// ── The gate ────────────────────────────────────────────────────────────────

/** The live entries whose claim `entry` denies. */
function deniedBy(store: Store, live: readonly Entry[], entry: Entry, own: Log, tables: ClassifyTables): string[] {
  const denied = new Set<number>();
  for (const reading of entry.readings) {
    const question = bareClaim(reading);
    if (turnsThat(question, own, "denial", tables, { widen: true }).length) for (const turn of turnsThat(question, store.log, "yes", tables, { widen: true })) denied.add(turn);
  }
  return live.filter((e) => denied.has(e.turn)).map((e) => e.id);
}

/** Entries that are admitted together: one entry, or every line of one tool. */
type Unit = { entries: Entry[]; tool: boolean };

function unitsOf({ pack }: Batch): Unit[] {
  const tools = new Map<string, Unit>();
  return pack.entries.flatMap((entry) => {
    if (entry.tool === undefined) return [{ entries: [entry], tool: false }];
    const known = tools.get(entry.tool);
    if (known) known.entries.push(entry);
    const unit = known ?? { entries: [entry], tool: true };
    tools.set(entry.tool, unit);
    return known ? [] : [unit];
  });
}

/** The entries of `ids`, readings of the store's log or readings nested in them, in the store's order. */
function entriesOf(store: Store, ids: readonly string[]): string[] {
  const top = new Set(ids.map((id) => id.split("/")[0]));
  return store.entries.filter((e) => e.readings.some((r) => top.has(r.id))).map((e) => e.id);
}

/** Whether the entry clashes with its slice of the store, or follows from it. */
async function solved(store: Store, entry: Entry, tables: ClassifyTables, derived: Derived): Promise<Pick<GateReport, "clashes" | "follows" | "unchecked">> {
  const slice = await derived.slice(store, entry.readings);
  const { log } = slice;
  const own = new Set(entry.readings.map((r) => r.id));
  const found = await clashes({ ...log, readings: [...log.readings, ...entry.readings] }, asStore(tables));
  if (found.refused !== undefined) return { clashes: [], unchecked: found.refused };
  const joined = found.clashes
    .filter((c) => c.readings.some((id) => own.has(id.split("/")[0]!)))
    .map((c) => ({ atom: c.atom, entries: entriesOf(store, c.readings), english: c.english }));
  if (joined.length) return { clashes: joined };
  const because: string[] = [];
  for (const reading of entry.readings) {
    const answer = await derived.follows(slice, reading);
    if (answer.verdict === "refused") return { clashes: [], unchecked: answer.english ?? "the solver refused" };
    if (answer.verdict !== "yes") return { clashes: [] };
    because.push(...answer.because);
  }
  return { clashes: [], follows: entriesOf(store, because) };
}

/** What the gate finds for each entry of a unit against the store. */
async function gate(all: Store, unit: Unit, from: Batch, { tables, compare = sameReadings, derived }: AdmitOptions & { derived: Derived }): Promise<GateReport[]> {
  const ofType = (s: Store): Entry[] => liveEntries(s).filter((e) => (e.type === "tool") === unit.tool);
  // The lookup: a stored entry with the unit's hash says the same, so nothing is compared. Two tools may share a line (a
  // need, a result), and a tool's hash is of all its lines.
  const known = ofType(all);
  const [hash] = await hashesOf(unit.entries, tables);
  const knownHashes = await hashesOf(known, tables);
  const twins = known.filter((_, i) => knownHashes[i] === hash);
  if (twins.length) {
    const lines = await Promise.all(twins.map((e) => hashOf(e.readings, tables)));
    return Promise.all(unit.entries.map(async (entry) => ({ duplicate: twins[lines.indexOf(await hashOf(entry.readings, tables))]!.id, unsettled: [], denies: [], clashes: [] })));
  }
  // An entry whose name moves is checked against the store without what the name labels now.
  const store = withoutNames(all, new Set(unit.entries.map(nameOf)));
  const live = ofType(store);
  const left = all.entries.filter((e) => !store.entries.includes(e)).map((e) => e.id);
  // Asked of the store before the change, whose description the methods were written to.
  const users = left.length ? usersOf(all, nameOf(unit.entries[0]!), tables).map((e) => e.id) : [];
  const names = new Set(liveEntries(store).flatMap(namesOf));
  // The store has no cycle, so each one found goes through the unit.
  const cycles = unit.entries.some((e) => e.type === "method") ? methodCycles([...store.entries, ...unit.entries], tables) : [];
  return Promise.all(
    unit.entries.map(async (entry): Promise<GateReport> => {
      const missing = (entry.from ?? []).filter((id) => !names.has(id));
      const unsettled = live.filter((e) => compare(entry.text, e.text, tables).verdict === "unsettled").map((e) => e.id);
      const found = { unsettled, ...(left.length && { moves: left }), ...(users.length && { usedBy: users }), ...(cycles.length && { cycles }), ...(missing.length && { unsupported: missing }) };
      // The solver concludes nothing from a tool's line, and claims a source's sentence as the store's own.
      if (unit.tool || entry.owner?.kind === "told") return { ...found, denies: [], clashes: [] };
      const said = from.pack.log.entries.filter((e) => e.at === entry.turn);
      const own: Log = { ...from.pack.log, entries: said, readings: entry.readings };
      return { ...found, denies: deniedBy(store, live, entry, own, tables), ...(await solved(store, entry, tables, derived)) };
    }),
  );
}

// ── Confirming ──────────────────────────────────────────────────────────────

function useClaim(tables: ClassifyTables): Claim {
  const spelled = spellGloss(USE, tables);
  if ("why" in spelled) throw new Error(`the act of using an entry does not spell: ${spelled.why}`);
  return readText(spelled.text, tables)[0]!.claim;
}

type Confirmation = "allowed" | "forbidden" | "silent";

/** An id a batch gave a claim. `key`: the claim's hash, with its tool's for a tool's line, which two tools may share. */
type Label = { id: string; batch: Batch; key: string };

async function labelsOf({ batches, dropped }: Layer, tables: ClassifyTables): Promise<Label[]> {
  const each = [...batches, ...dropped.map((d) => d.batch)].map(async (batch) => {
    const { entries } = batch.pack;
    const hashes = await hashesOf(entries, tables);
    return Promise.all(entries.map(async (e, i) => ({ id: e.id, batch, key: `${hashes[i]} ${await hashOf(e.readings, tables)}` })));
  });
  return (await Promise.all(each)).flat();
}

/**
 * What the confirmer says of an entry's claim, under its own id or another batch's id for the same claim. A turn over an
 * id is about the entry that had it then: said after its batch was proposed, and before another batch took the id. A
 * dropped batch's ids count for a batch that was beside it. A ban under any id wins.
 */
async function confirmation(layer: Layer, batch: Batch, id: string, labels: readonly Label[], claim: Claim, { tables, confirmer, agent }: AdmitOptions): Promise<{ says: Confirmation; unread: Unread[] }> {
  const { key } = labels.find((l) => l.batch === batch && l.id === id)!;
  const beside = (b: Batch): boolean => layer.batches.includes(b) || layer.dropped.some((d) => d.batch === b && d.beside.includes(batch));
  const said = new Set<Confirmation>();
  const missed: Unread[] = [];
  for (const label of labels.filter((l) => l.key === key && beside(l.batch))) {
    const until = Math.min(...labels.filter((l) => l.id === label.id && l.batch.at > label.batch.at).map((l) => l.batch.at));
    const turns = layer.says.filter((t) => t.speaker === confirmer && t.at > label.batch.at && t.at <= until);
    if (!turns.length) continue;
    const { verdict, basis, unread } = await checkPermission(turns, { claim, agent, roles: { [ROLE.object]: { payload: label.id } } }, { tables });
    said.add(verdict === "allow" ? "allowed" : basis === "forbidden" ? "forbidden" : "silent");
    missed.push(...unread);
  }
  return { says: said.has("forbidden") ? "forbidden" : said.has("allowed") ? "allowed" : "silent", unread: missed };
}

/** Whether the gate leaves the entry to the confirmer: it denies, clashes with or takes the name of what is stored, rests on what is not, or the solver could not say. */
const asks = (g: GateReport): boolean => g.moves !== undefined || g.unsupported !== undefined || g.denies.length > 0 || g.clashes.length > 0 || g.unchecked !== undefined;

function outcomeOf(entry: Entry, batch: Batch, report: GateReport, says: Confirmation): Outcome {
  if (says === "forbidden") return "forbidden";
  if (report.duplicate !== undefined) return "duplicate";
  if (report.cycles) return "refused";
  if (report.follows) return "follows";
  if (says === "allowed") return "stored";
  return !asks(report) && (entry.type === "fact" || GATE_ALONE.has(batch.into)) ? "stored" : "waits";
}

/** Every proposed entry through the gate, batch by batch, each against the store with what was admitted before it. */
export async function admit(layer: Layer, given: AdmitOptions): Promise<Admission> {
  const { tables } = given;
  const options = { ...given, derived: given.derived ?? derivedResults(tables) };
  const claim = useClaim(tables);
  let { store } = layer;
  const entries: Admitted[] = [];
  const unread = new Map<string, Unread>();
  const labels = await labelsOf(layer, tables);
  for (const batch of layer.batches)
    for (const unit of unitsOf(batch)) {
      const reports = await gate(store, unit, batch, options);
      const outcomes: Outcome[] = [];
      for (const [i, entry] of unit.entries.entries()) {
        const { says, unread: missed } = await confirmation(layer, batch, entry.id, labels, claim, options);
        for (const u of missed) unread.set(`${u.at} ${u.text}`, u);
        outcomes.push(outcomeOf(entry, batch, reports[i]!, says));
      }
      // A tool with a line missing would be another tool, so its lines are stored together or not at all.
      const held = (["forbidden", "refused", "waits"] as const).find((o) => outcomes.includes(o));
      unit.entries.forEach((entry, i) => entries.push({ entry, batch: batch.name, outcome: held ?? outcomes[i]!, gate: reports[i]! }));
      // What a duplicate rests on joins the stored entry's sources, so the claim stands while any of them holds.
      if (outcomes.every((o) => o === "duplicate"))
        for (const [i, { id, from }] of unit.entries.entries()) store = withSource(store, reports[i]!.duplicate!, { id, batch: batch.name, ...(from && { from }) });
      if (outcomes.every((o) => o === "stored")) store = withEntries(withoutNames(store, new Set(unit.entries.map(nameOf))), batch.pack, unit.entries.map((e) => ({ ...e, batch: batch.name })));
    }
  return { store, entries, unread: [...unread.values()] };
}
