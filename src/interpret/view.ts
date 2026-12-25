/**
 * A party's view of the log: which turns one party has, how they have each, and the evidence they would mark for what
 * those turns say (evidentiality.md#evidentiality). A view selects from the log's one parse and readings: it never parses
 * a turn again for a party and never strips a frame from a reading. It decides nothing about truth or belief; a verdict
 * or a consumer does.
 *
 * - **said**: the turn's speaker.
 * - **addressed**: each of the turn's addressees, from `LogEntry.addressees` (D16 in log.ts), never the call frames.
 * - **heard** / **saw**: the host's `Turn.witnesses`.
 * - **told**, and `said` / `saw` of one reading: what the text states, the narrated shapes of view-told.ts, read with
 *   `ViewOptions.actions`; with no records, none.
 *
 * A turn that names no addressee is its speaker's alone, but for witnesses. A group call (`yazozonx`) reaches the named
 * party only; its associates have the turn when the host lists them as witnesses. Access is kept per turn by its log
 * index, so turn persons and `listener(N)` ids stay as the whole log gives them.
 *
 * Browser-safe: no Node APIs.
 */
import { ask, type AskOptions, type Host, type Match } from "./ask.js";
import type { ActionRecord } from "./actions.js";
import { evidenceOf } from "./evidence.js";
import { antecedentTurns, readAlone, type Addressee, type Log, type LogEntry } from "./log.js";
import type { ClassifyTables } from "../parse/classify.js";
import { throughAntecedent } from "./steps.js";
import type { Reading, Term } from "./types.js";
import { textAccess } from "./view-told.js";
import { ENDING } from "../grammar/jobs.generated.js";
import { onEnding } from "../forms/word-endings.js";

/** A party: a log speaker key. By default a speaker key that spells a name word (`alazun`) is called by that name. */
export type Party = string;

/** How a party has a turn, strongest first. */
export type Access = "said" | "addressed" | "heard" | "saw" | "told";

/** One turn a party has. */
export type ViewEntry = {
  /** The turn's index in the log (`Log.entries`). */
  turn: number;
  /** How the party has the turn: said it, was addressed, heard, saw, or was told. */
  access: Access;
  /** Who the party has it from: the turn's speaker; for an entry of one reading, the teller (`told`) or the party (`said`). */
  from: Party;
  /** The one reading of the turn this access reaches; absent when it reaches the whole turn. */
  reading?: Reading;
};

export type View = { party: Party; entries: ViewEntry[] };

/** How a party view reaches beyond the log's speakers: who a call names, and the host's action descriptions for told turns. */
export type ViewOptions = {
  /**
   * A call's party as a speaker key, given the party term through its antecedent (as `callParty` in log.ts takes it);
   * undefined when the call reaches no speaker of the log. Unset: a `thing` is the speaker key that spells its name word
   * (`yalazun`, root `alazu`, reaches `alazun`), and any other term reaches no one.
   */
  calledAs?: (term: Term) => string | undefined;
  /** The host's action descriptions (actions.ts): the verbs of the narrated shapes (view-told.ts). Unset: no text access. */
  actions?: ActionRecord[];
};

/** The evidence a party would mark for a match: their own frames, or the channel the access adds. */
export type PartyEvidence =
  | { kind: "own" }
  | {
      kind: "added";
      /** REPORTED for a turn the party was addressed, heard or was told; MEMORY for one they saw. */
      channel: "REPORTED" | "MEMORY";
      /** The speaker key the party has it from. */
      source?: string;
      /** `th#N`: how many hands it passed through to reach the party (evidentiality.md#hand-depth). */
      hand?: number;
    };

/**
 * A match the party has, with how they have its turn and the evidence they would mark for it. `unseen`: the turns outside
 * the view that hold an antecedent of a pronoun in the matched reading (log indices, ascending, distinct); unset when
 * there are none. The match stands on the log's binding; the mark lets a verdict or consumer treat it as unknown.
 */
export type ViewMatch = Match & { turn: number; access: Access; from: Party; evidence: PartyEvidence; unseen?: number[] };

const RANK: Record<Access, number> = { said: 0, addressed: 1, heard: 2, saw: 3, told: 4 };

/** The speaker key that spells a name term's name word (`azozo` → `azozon`), through its antecedent; else undefined. */
export function nameKey(term: Term): Party | undefined {
  const t = throughAntecedent(term);
  return t.kind === "thing" ? onEnding(t.root, ENDING.named) : undefined;
}

/** The speaker key an addressee is: another speaker as is, a call's party by `calledAs` or its name word. */
function addresseeParty(a: Addressee, options: ViewOptions): Party | undefined {
  if (a.kind === "speaker") return a.speaker;
  return options.calledAs ? options.calledAs(throughAntecedent(a.party)) : nameKey(a.party);
}

/**
 * The speaker key a term of a turn names, through its antecedent: a name by `calledAs` or its name word, *I* the turn's
 * speaker, singular *you* the turn's one addressee; else undefined.
 */
function termParty(term: Term, entry: LogEntry, options: ViewOptions): Party | undefined {
  const t = throughAntecedent(term);
  if (t.kind === "speaker") return entry.speaker;
  if (t.kind === "listener") {
    const to = entry.addressees?.to ?? [];
    return to.length === 1 && !t.values?.["plural"] ? addresseeParty(to[0]!, options) : undefined;
  }
  if (t.kind !== "thing") return undefined;
  return options.calledAs ? options.calledAs(t) : nameKey(t);
}

/**
 * The turns `party` has in the log, in log order: each turn they have whole with its strongest access, and after it each
 * reading of a turn they do not have whole that the text gives them (view-told.ts), once per reading, the strongest.
 */
export function view(log: Log, party: Party, options: ViewOptions = {}): View {
  const text = options.actions?.length ? textAccess(log, options.actions, (term, entry) => termParty(term, entry, options)) : [];
  const entries: ViewEntry[] = [];
  log.entries.forEach((entry, turn) => {
    const access: Access[] = [];
    if (entry.speaker === party) access.push("said");
    if ((entry.addressees?.to ?? []).some((a) => addresseeParty(a, options) === party)) access.push("addressed");
    for (const w of entry.witnesses ?? []) if (w.party === party) access.push(w.how);
    if (access.length) {
      const best = access.reduce((a, b) => (RANK[b] < RANK[a] ? b : a));
      entries.push({ turn, access: best, from: entry.speaker });
      return;
    }
    const byReading = new Map<Reading, ViewEntry>();
    for (const t of text) {
      if (t.turn !== turn || t.party !== party) continue;
      const had = byReading.get(t.reading);
      if (!had || RANK[t.access] < RANK[had.access]) byReading.set(t.reading, { turn, access: t.access, from: t.from, reading: t.reading });
    }
    entries.push(...byReading.values());
  });
  return { party, entries };
}

/** A reading is the given one or sits inside it, by reading id. */
const within = (inner: Reading, outer: Reading): boolean => inner === outer || inner.id.startsWith(`${outer.id}/`);

/** The digits of an `Evidence.hand` (`"#2"` → 2); undefined when it has none. */
const handNumber = (hand: string | undefined): number | undefined => {
  const digits = hand?.match(/\d+/)?.[0];
  return digits === undefined ? undefined : Number(digits);
};

/**
 * The evidence a party would mark for a match they have by `access`, from the speaker `from` (the evidence table of
 * evidentiality.md#hand-depth, read by `evidenceOf` only, carried channels included):
 *
 * - `said`: the reading's own frames, nothing added.
 * - `addressed` / `heard`: REPORTED, source the speaker; `th#2` when the speaker's channel is LIVE or MEMORY, `th#N+1`
 *   when it is REPORTED with `th#N`, no hand number for any other channel or none. A reading with a holder takes the
 *   last row: a channel under a holder is the holder's (holder.md#what-the-holder-covers), and the speaker's seam word
 *   says how they know the holder's view, not the claim.
 * - `saw`: MEMORY, the party's own memory of the event.
 * - `told`: as `addressed`, source the teller, the channel read only from `told`, the content the entry reaches and
 *   what it holds: the teller's channel for what they told, never the narrator's for the telling.
 *
 * The speaker's channel is the last `whose: "speaker"` entry with a channel, the one nearest the matched claim.
 */
export function partyEvidence(match: Pick<Match, "path">, access: Access, from: Party, told?: Reading): PartyEvidence {
  if (access === "said") return { kind: "own" };
  if (access === "saw") return { kind: "added", channel: "MEMORY" };
  const reported = { kind: "added", channel: "REPORTED", source: from } as const;
  const all = evidenceOf(match.path);
  const evidence = access === "told" && told ? all.filter((e) => within(e.at.reading, told)) : all;
  if (evidence.some((e) => e.whose === "holder" || e.seam)) return reported;
  const mine = evidence.filter((e) => e.whose === "speaker" && e.channel).at(-1);
  if (mine?.channel === "LIVE" || mine?.channel === "MEMORY") return { ...reported, hand: 2 };
  const hand = mine?.channel === "REPORTED" ? handNumber(mine.hand) : undefined;
  return hand === undefined ? reported : { ...reported, hand: hand + 1 };
}

/**
 * Ask over a party's view: `ask` over the whole log (the question read against the whole log with `readQuestion`, since
 * it is the asker's question about the party), kept to the matches whose top reading's turn the party has, each with its
 * access and evidence. For a match's turn it takes the party's whole-turn entry first, else the strongest entry whose
 * reading is on the match's path (the matched reading or one that holds it). The verdict does not change; a consumer
 * hands these matches to the default verdict or its own. Pronouns keep the log's binding: a match whose matched reading
 * holds a pronoun bound into a turn the party does not have carries that turn in `unseen` (`antecedentTurns` in log.ts).
 */
export function askView<E>(question: Reading, view: View, log: Log, host: Host<E> = {}, options: AskOptions = {}): ViewMatch[] {
  const byTurn = new Map<number, ViewEntry[]>();
  for (const e of view.entries) byTurn.set(e.turn, [...(byTurn.get(e.turn) ?? []), e]);
  const out: ViewMatch[] = [];
  const unseenOf = (reading: Reading): number[] => antecedentTurns(log, reading).filter((t) => !byTurn.has(t));
  for (const m of ask(question, log, host, options)) {
    if (!m.entry) continue;
    const turn = log.entries.indexOf(m.entry);
    const held = byTurn.get(turn) ?? [];
    const onPath = held.filter((e) => e.reading && m.path.readings.includes(e.reading)).sort((a, b) => RANK[a.access] - RANK[b.access]);
    const has = held.find((e) => !e.reading) ?? onPath[0];
    if (!has) continue;
    const unseen = unseenOf(m.reading);
    out.push({ ...m, turn, access: has.access, from: has.from, evidence: partyEvidence(m, has.access, has.from, has.reading), ...(unseen.length ? { unseen } : {}) });
  }
  return out;
}

/**
 * Ask over a party's view, each turn read alone (`readAlone`), so the answer is the same once a turn has left the window.
 * `askView` reads turns in their conversation, which binds a pronoun to what it resumes; here only the host's referents
 * (`Turn.referents`) say what a resume stands for. It is for turns a host writes itself, and it skips a turn that needs
 * the one before it, and one the party has only a reading of. Matches are in log order.
 */
export function recall<E>(question: Reading, view: View, log: Log, tables: ClassifyTables, host: Host<E> = {}, options: AskOptions = {}): Match[] {
  return view.entries.flatMap((e) => {
    const alone = e.reading ? undefined : readAlone(log.entries[e.turn]!, tables);
    return alone ? ask(question, alone, host, options) : [];
  });
}
