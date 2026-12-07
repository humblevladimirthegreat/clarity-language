/**
 * A party's view of the log: which turns one party has, how they have each, and the evidence they would mark for what
 * those turns say (evidentiality.md#evidentiality). A view selects from the log's one parse and readings: it never parses
 * a turn again for a party and never strips a frame from a reading. It decides nothing about truth or belief; a verdict
 * or a consumer does.
 *
 * - **said**: the turn's speaker.
 * - **addressed**: each of the turn's addressees, from `LogEntry.addressees` (D16 in log.ts), never the call frames.
 * - **heard** / **saw**: the host's `Turn.witnesses`.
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
import type { Addressee, Log } from "./log.js";
import { throughAntecedent } from "./steps.js";
import type { Reading, Term } from "./types.js";

/** A party: a log speaker key. By default a speaker key that spells a name word (`alazun`) is called by that name. */
export type Party = string;

/** How a party has a turn, strongest first. */
export type Access = "said" | "addressed" | "heard" | "saw";

/** One turn a party has. */
export type ViewEntry = {
  /** The turn's index in the log (`Log.entries`). */
  turn: number;
  access: Access;
  /** The speaker the turn came from. */
  from: Party;
  /** The one reading of the turn this access reaches; absent when it reaches the whole turn. */
  reading?: Reading;
};

export type View = { party: Party; entries: ViewEntry[] };

export type ViewOptions = {
  /**
   * A call's party as a speaker key, given the party term through its antecedent (as `callParty` in log.ts takes it);
   * undefined when the call reaches no speaker of the log. Unset: a `thing` is the speaker key that spells its name word
   * (`yalazun`, root `alazu`, reaches `alazun`), and any other term reaches no one.
   */
  calledAs?: (term: Term) => string | undefined;
  /** The host's action descriptions (actions.ts), for narrated tellings; the view's core reads none. */
  actions?: ActionRecord[];
};

/** The evidence a party would mark for a match: their own frames, or the channel the access adds. */
export type PartyEvidence =
  | { kind: "own" }
  | {
      kind: "added";
      channel: "REPORTED" | "MEMORY";
      /** The speaker key the party has it from. */
      source?: string;
      /** `th#N`: how many hands it passed through to reach the party (evidentiality.md#hand-depth). */
      hand?: number;
    };

/** A match the party has, with how they have its turn and the evidence they would mark for it. */
export type ViewMatch = Match & { turn: number; access: Access; from: Party; evidence: PartyEvidence };

const RANK: Record<Access, number> = { said: 0, addressed: 1, heard: 2, saw: 3 };

/** The speaker key that spells a name term's name word (`azozo` → `azozon`), through its antecedent; else undefined. */
export function nameKey(term: Term): Party | undefined {
  const t = throughAntecedent(term);
  return t.kind === "thing" ? `${t.root}n` : undefined;
}

/** The speaker key an addressee is: another speaker as is, a call's party by `calledAs` or its name word. */
function addresseeParty(a: Addressee, options: ViewOptions): Party | undefined {
  if (a.kind === "speaker") return a.speaker;
  return options.calledAs ? options.calledAs(throughAntecedent(a.party)) : nameKey(a.party);
}

/** The turns `party` has in the log, in log order, each with its strongest access. */
export function view(log: Log, party: Party, options: ViewOptions = {}): View {
  const entries: ViewEntry[] = [];
  log.entries.forEach((entry, turn) => {
    const access: Access[] = [];
    if (entry.speaker === party) access.push("said");
    if ((entry.addressees?.to ?? []).some((a) => addresseeParty(a, options) === party)) access.push("addressed");
    for (const w of entry.witnesses ?? []) if (w.party === party) access.push(w.how);
    if (!access.length) return;
    const best = access.reduce((a, b) => (RANK[b] < RANK[a] ? b : a));
    entries.push({ turn, access: best, from: entry.speaker });
  });
  return { party, entries };
}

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
 *
 * The speaker's channel is the last `whose: "speaker"` entry with a channel, the one nearest the matched claim.
 */
export function partyEvidence(match: Pick<Match, "path">, access: Access, from: Party): PartyEvidence {
  if (access === "said") return { kind: "own" };
  if (access === "saw") return { kind: "added", channel: "MEMORY" };
  const reported = { kind: "added", channel: "REPORTED", source: from } as const;
  const evidence = evidenceOf(match.path);
  if (evidence.some((e) => e.whose === "holder" || e.seam)) return reported;
  const mine = evidence.filter((e) => e.whose === "speaker" && e.channel).at(-1);
  if (mine?.channel === "LIVE" || mine?.channel === "MEMORY") return { ...reported, hand: 2 };
  const hand = mine?.channel === "REPORTED" ? handNumber(mine.hand) : undefined;
  return hand === undefined ? reported : { ...reported, hand: hand + 1 };
}

/**
 * Ask over a party's view: `ask` over the whole log (the question read against the whole log with `readQuestion`, since
 * it is the asker's question about the party), kept to the matches whose top reading's turn the party has, each with its
 * access and evidence. The verdict does not change; a consumer hands these matches to the default verdict or its own.
 * Pronouns keep the log's binding.
 */
export function askView<E>(question: Reading, view: View, log: Log, host: Host<E> = {}, options: AskOptions = {}): ViewMatch[] {
  const byTurn = new Map<number, ViewEntry[]>();
  for (const e of view.entries) byTurn.set(e.turn, [...(byTurn.get(e.turn) ?? []), e]);
  const out: ViewMatch[] = [];
  for (const m of ask(question, log, host, options)) {
    if (!m.entry) continue;
    const turn = log.entries.indexOf(m.entry);
    const top = m.path.readings[0];
    const held = byTurn.get(turn) ?? [];
    const has = held.find((e) => !e.reading) ?? held.find((e) => e.reading === top);
    if (!has) continue;
    out.push({ ...m, turn, access: has.access, from: has.from, evidence: partyEvidence(m, has.access, has.from) });
  }
  return out;
}
