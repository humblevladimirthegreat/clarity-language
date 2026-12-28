/**
 * How the guess test scores what its readers said (docs/meta/procedures/fresh-reader.md). A second model compares what
 * each reader took the form for with the English of the item, and sees nothing that says whether the form is taught; its
 * known pairs are mixed in, compared as whole sentences. It compares everything in several rounds, and what most of them say counts. Code scores the words that
 * readers gave for a gap, and the parser says which other words it accepts there.
 */
import { CONSONANT_LETTERS, VOWEL_LETTERS } from "../../../src/finger-code.ts";
import type { ClassifyTables } from "../../../src/parse/classify.ts";
import type { PlannedCall } from "../design-search/spending.ts";
import { scorePrediction, type Scored } from "../fresh-reader.ts";
import type { CompleteResult } from "../models/provider.ts";
import type { Answer } from "./ask.ts";
import { itemId, withGap, type GuessItem } from "./items.ts";
import { KNOWN_PAIRS, type KnownPair } from "./known.ts";

// ── What the parser accepts ──

/** The score of a text the parser accepts with no unknown root; undefined for any other. */
function accepted(text: string, tables: ClassifyTables): Scored | undefined {
  const scored = scorePrediction({ sentence: text, verdict: "accept", restsOn: "" }, tables);
  return scored.outcome === "match" ? scored : undefined;
}

/** A word a reader may take a form for: one the parser accepts, with its gloss. */
export type NearWord = { word: string; gloss: string };

const LETTERS = [...VOWEL_LETTERS, ...CONSONANT_LETTERS];

/** Every spelling one letter away from a form, with a letter changed, dropped or added; `th` is one letter. */
export function oneLetterAway(form: string): string[] {
  const units = form.match(/th|[\s\S]/g) ?? [];
  const out = new Set<string>();
  const put = (at: number, drop: number, letter: string): void => void out.add([...units.slice(0, at), letter, ...units.slice(at + drop)].join(""));
  const isLetter = (unit: string | undefined): boolean => unit !== undefined && LETTERS.includes(unit);
  for (let i = 0; i <= units.length; i++) {
    if (isLetter(units[i])) for (const letter of ["", ...LETTERS]) put(i, 1, letter);
    if (isLetter(units[i]) || isLetter(units[i - 1])) for (const letter of LETTERS) put(i, 0, letter);
  }
  out.delete(form);
  return [...out].filter((s) => s.trim() !== "" && !/^\s|\s$|\s\s/.test(s));
}

/** The accepted words one letter away from a form, those with a gloss to show the judge. */
export const nearWords = (form: string, tables: ClassifyTables): NearWord[] =>
  oneLetterAway(form).flatMap((word) => {
    const gloss = accepted(word, tables)?.reading;
    return gloss === undefined ? [] : [{ word, gloss }];
  });

// ── Saying it ──

/** How a word given for a gap scores: one of the item's spellings, another word the parser accepts there, or neither. */
export type Said = { answer: Answer; outcome: "right" | "another way" | "wrong"; gloss?: string };

const plain = (word: string): string => word.toLowerCase().replace(/`/g, "").replace(/[.,?!]+(?=\s|$)/g, "").replace(/\s+/g, " ").trim();

export function scoreSaid(answer: Answer, tables: ClassifyTables): Said {
  const word = plain(answer.word ?? "");
  if (answer.item.spellings.some((s) => plain(s) === word)) return { answer, outcome: "right" };
  const other = word === "" ? undefined : accepted(withGap(answer.item, word), tables);
  return other ? { answer, outcome: "another way", gloss: other.reading ?? "no gloss" } : { answer, outcome: "wrong" };
}

// ── What the judge is asked ──

/** One meaning and the readings to compare with it: a form's readers, its reader with no summaries, or a known pair. */
export type JudgeEntry =
  | { kind: "read" | "memory"; item: GuessItem; answers: Answer[]; near: NearWord[] }
  | { kind: "known"; pair: KnownPair };

/** One call of a round; `reader` is the name its reply is recorded under. */
export type JudgeCall = { reader: string; entries: JudgeEntry[]; system: string; prompt: string; schema: object };

/** The most forms one judging call compares, its known pairs apart. */
export const ENTRIES_PER_CALL = 15;

export const JUDGE_SYSTEM =
  "You compare the meanings of English sentences, each a translation of one sentence of another language, or of one part of such a sentence. " +
  "Answer only with the JSON the schema asks for.";

const VERDICTS = ["same", "different", "word"] as const;

const JUDGE_SCHEMA = {
  type: "object",
  properties: {
    answers: {
      type: "array",
      items: {
        type: "object",
        properties: {
          n: { type: "integer" },
          reading: { type: "string" },
          verdict: { type: "string", enum: [...VERDICTS] },
          word: { type: "string" },
          group: { type: "string" },
        },
        required: ["n", "reading", "verdict", "word", "group"],
      },
    },
  },
  required: ["answers"],
};

/**
 * What the judge is to do. A reading ends in what its reader took the form to mean, and that alone counts; a known pair
 * has no such ending. The item's own `meaning` is not shown: a taught form's is a gloss, which would tell it from an idea.
 */
const TASK = [
  "Under each number is what a sentence means, then one or more people's readings of the same sentence, each with a letter. The people were asked about one part of the sentence, a word or a few. Where a reading ends in square brackets, they hold what the person took that part to mean. Judge each reading on its own against the meaning.",
  "",
  "- **With square brackets**, only the asked part counts. See from the brackets, and from the words that stand for the part in the reading, what the person took it to mean. Find what the meaning says in that place, and compare the two. A difference anywhere else makes none here: another verb, thing or name, another tense, a question for a statement, something added. When the brackets and the rest of the reading disagree about the part, go by the brackets. They may describe the part as a grammar would: go by what the description comes to, not by its terms. But when they only name a kind of word, and the reading doesn't show its meaning either, the person has not said what it means.",
  "- **Without square brackets**, the whole sentence counts, every part of it.",
  "",
  "The meaning doesn't mark the asked part. When it says something for which the reading has nothing at all, neither in the brackets nor as a wrong word in its place, take that for the asked part, which the person missed.",
  "",
  "Give one answer for each reading: `n`, `reading` (its letter), and `verdict`:",
  "",
  "- `same`: someone told the reading would learn what the meaning says, in what counts. Wording, word order, *he*, *she* or *they*, and a literal or a natural style make no difference. Where the meaning ends in a note in brackets, the note says what the sentence leaves open: a reading need not repeat it, but one that goes against it is not the same.",
  "- `word`: not the same, and the reading takes the asked part for one of those listed under **Words**. Give that one in `word`, as it is spelled there.",
  "- `different`: anything else. A reading that leaves out, adds or changes a part of the meaning, in what counts, is different, however many words the two share. So is one that is only near the meaning.",
  "",
  "Give `word` as an empty string for the other two verdicts. For `different`, give `group`: the same short label for those readings of one number that agree with each other on what counts, and a label of its own for a reading that agrees with none. Leave `group` empty for the other two verdicts.",
  "",
  "The words under **Words** have shorthand glosses. A letter before a hyphen is the word's place in the sentence: `z` who acts, `v` the action, `d` what is acted on, `b` one more noun, `g` a word about a noun, `h` how or when, `w` a detail of the next word, `th` the speaker's own view.",
];

const letterOf = (i: number): string => String.fromCharCode(97 + i);

/** An entry's meaning, and its readings in letter order. */
function sides(entry: JudgeEntry): { meaning: string; readings: string[]; near: NearWord[] } {
  if (entry.kind === "known") return { meaning: entry.pair.one, readings: [entry.pair.other], near: [] };
  return { meaning: entry.item.english, readings: entry.answers.map((a) => `${a.english} [${a.means}]`), near: entry.near };
}

/** The prompt of one judging call. */
export const judgePrompt = (entries: readonly JudgeEntry[]): string =>
  [
    ...TASK,
    "",
    ...entries.flatMap((entry, i) => {
      const { meaning, readings, near } = sides(entry);
      return [
        `### ${i + 1}`,
        "",
        `Meaning: ${meaning}`,
        ...readings.map((r, k) => `${letterOf(k)}. ${r}`),
        ...(near.length ? [`Words: ${near.map((w) => `\`${w.word}\` ${w.gloss}`).join("; ")}`] : []),
        "",
      ];
    }),
  ].join("\n");

/** How often the judge compares each reading, each time in another call. A verdict is what most of its rounds gave. */
export const JUDGE_ROUNDS = 3;

/** The name a round's replies are recorded under, so that no round takes another's reply to the same prompt. */
const roundName = (round: number): string => (round === 0 ? "judge" : `judge-${round + 1}`);

/** Which call each entry goes to, by round: the first round in order, each later one with entries it has met least. */
function dealRounds(entries: readonly { item: GuessItem }[]): number[][] {
  const count = Math.ceil(entries.length / ENTRIES_PER_CALL);
  const room = Math.ceil(entries.length / count);
  const ids = entries.map((e) => itemId(e.item));
  const rounds = [entries.map((_, i) => Math.floor(i / ENTRIES_PER_CALL))];
  while (rounds.length < JUDGE_ROUNDS) {
    const calls = Array.from({ length: count }, (): number[] => []);
    const met = (a: number, b: number): number => (ids[a] === ids[b] ? JUDGE_ROUNDS : rounds.filter((r) => r[a] === r[b]).length);
    const round = entries.map((_, i) => {
      const cost = (call: readonly number[]): number => call.reduce((n, other) => n + met(i, other), 0);
      const open = calls.flatMap((call, c) => (call.length < room ? [{ c, cost: cost(call), size: call.length }] : []));
      const { c } = open.reduce((best, o) => (o.cost < best.cost || (o.cost === best.cost && o.size < best.size) ? o : best));
      calls[c]!.push(i);
      return c;
    });
    rounds.push(round);
  }
  return rounds;
}

/**
 * The judging calls for the readings of a run, round by round: a form's readings together, its reading with no
 * summaries as an entry of its own, and the known pairs dealt out among a round's calls and spread through each.
 * Every round holds the same entries, in other company and in another order.
 */
export function planJudging(answers: readonly Answer[], nearOf: (form: string) => NearWord[], known: readonly KnownPair[] = KNOWN_PAIRS): JudgeCall[] {
  const forms = new Map<string, Extract<JudgeEntry, { item: GuessItem }>>();
  for (const answer of answers) {
    if (answer.direction === "say") continue;
    const key = `${answer.direction} ${itemId(answer.item)}`;
    const entry = forms.get(key);
    if (entry) entry.answers.push(answer);
    else forms.set(key, { kind: answer.direction, item: answer.item, answers: [answer], near: nearOf(answer.item.form) });
  }
  if (forms.size === 0) return [];
  // The readings with no summaries come last, so a form seldom stands twice in one call.
  const all = [...forms.values()].sort((a, b) => Number(a.kind === "memory") - Number(b.kind === "memory"));
  const pairs = known.map((pair): JudgeEntry => ({ kind: "known", pair }));
  const count = Math.ceil(all.length / ENTRIES_PER_CALL);
  return dealRounds(all).flatMap((callOf, round) =>
    Array.from({ length: count }, (_, c) => {
      const mine = all.filter((_, i) => callOf[i] === c);
      const from = Math.floor((round * mine.length) / JUDGE_ROUNDS);
      const entries: JudgeEntry[] = [...mine.slice(from), ...mine.slice(0, from)];
      const dealt = pairs.filter((_, i) => (i + round) % count === c);
      dealt.forEach((pair, i) => entries.splice(Math.floor(((i + 1) * entries.length) / (dealt.length + 1)), 0, pair));
      return { reader: roundName(round), entries, system: JUDGE_SYSTEM, prompt: judgePrompt(entries), schema: JUDGE_SCHEMA };
    }),
  );
}

/** The judge's output for one reading, in tokens. */
const OUTPUT_PER_READING = 45;

/** A judging call as the estimator reads it. */
export const plannedJudging = (call: JudgeCall): PlannedCall => ({
  promptChars: call.system.length + call.prompt.length,
  output: OUTPUT_PER_READING * call.entries.reduce((n, e) => n + sides(e).readings.length, 0),
});

// ── What the judge said ──

/** The judge on one reading: `word` names the accepted word, and `group` is shared by the different readings that agree. */
export type Judged = { verdict: "same" } | { verdict: "word"; word: string } | { verdict: "different"; group: string };

/** One entry with the judge's answer on each of its readings, in order. */
export type RoundEntry = { entry: JudgeEntry; judged: Judged[] };

/** An entry with the answer that most rounds gave on each reading, and how many of its rounds gave it. */
export type JudgedEntry = RoundEntry & { agreed: number[]; rounds: number };

/** The judge's answers in a call's reply; a reply that leaves a reading out, gives one twice, or names an unlisted word throws. */
export function readJudging(call: JudgeCall, reply: Pick<CompleteResult, "text" | "structured">): RoundEntry[] {
  const body = (reply.structured ?? JSON.parse(reply.text.match(/\{[\s\S]*\}/)?.[0] ?? "null")) as { answers?: Record<string, unknown>[] } | null;
  if (!Array.isArray(body?.answers)) throw new Error("the judge: malformed reply: no `answers` array");
  return call.entries.map((entry, i) => {
    const { readings, near } = sides(entry);
    const judged = readings.map((_, k): Judged => {
      const at = `the judge on number ${i + 1}, reading ${letterOf(k)}`;
      const got = body.answers!.filter((a) => a["n"] === i + 1 && String(a["reading"]).replace(/\W/g, "").toLowerCase() === letterOf(k));
      if (got.length !== 1) throw new Error(`${at}: ${got.length} answers`);
      const { verdict } = got[0]!;
      if (verdict === "same") return { verdict };
      if (verdict === "different") return { verdict, group: String(got[0]!["group"] ?? "").trim().toLowerCase() || `alone ${letterOf(k)}` };
      if (verdict !== "word") throw new Error(`${at}: \`${String(verdict)}\` is not one of ${VERDICTS.join(", ")}`);
      const word = String(got[0]!["word"] ?? "").replace(/`/g, "").trim();
      if (!near.some((w) => w.word === word)) throw new Error(`${at}: \`${word}\` is not one of its words`);
      return { verdict, word };
    });
    return { entry, judged };
  });
}

/** What rounds vote on: the verdict, with its word. A group is left out, since its label means something only inside one call. */
const voteOf = (j: Judged): string => (j.verdict === "word" ? `word ${j.word}` : j.verdict);

/** Whether a round gave two readings one meaning that is not the item's. */
const sameGroup = (a: Judged, b: Judged): boolean => a.verdict === "different" && b.verdict === "different" && a.group === b.group;

/**
 * Each entry's rounds put together, in the first round's order. A reading on which no answer has more than half of the
 * rounds counts as different, and agrees with no other. Two different readings agree when more than half of the rounds
 * gave them one group.
 */
export function mergeRounds(judged: readonly RoundEntry[]): JudgedEntry[] {
  const byEntry = new Map<JudgeEntry, Judged[][]>();
  for (const { entry, judged: one } of judged) byEntry.set(entry, [...(byEntry.get(entry) ?? []), one]);
  return [...byEntry].map(([entry, rounds]) => {
    const most = (n: number): boolean => n * 2 > rounds.length;
    const merged: Judged[] = [];
    const agreed = rounds[0]!.map((_, k) => {
      const answers = rounds.map((r) => r[k]!);
      const votes = (a: Judged): number => answers.filter((b) => voteOf(b) === voteOf(a)).length;
      const top = answers.reduce((best, a) => (votes(a) > votes(best) ? a : best));
      const partner = merged.find((m, j) => m.verdict === "different" && most(rounds.filter((r) => sameGroup(r[j]!, r[k]!)).length));
      merged.push(most(votes(top)) && top.verdict !== "different" ? top : (partner ?? { verdict: "different", group: letterOf(k) }));
      return votes(top);
    });
    return { entry, judged: merged, agreed, rounds: rounds.length };
  });
}

/** Whether the judge got a known pair right. */
export const knownRight = (e: JudgedEntry): boolean => e.entry.kind === "known" && (e.judged[0]!.verdict === "same") === e.entry.pair.same;

/** A form's verdict from its readers, by what most of them (more than half) took it to mean. */
export type Verdict = { kind: "guessed" } | { kind: "mistaken"; word: string } | { kind: "another"; readings: number[] } | { kind: "split" };

export function verdictOf(judged: readonly Judged[]): Verdict {
  const most = (test: (j: Judged) => boolean): number[] | undefined => {
    const at = judged.flatMap((j, i) => (test(j) ? [i] : []));
    return at.length * 2 > judged.length ? at : undefined;
  };
  if (most((j) => j.verdict === "same")) return { kind: "guessed" };
  for (const one of judged) {
    if (one.verdict === "word" && most((j) => j.verdict === "word" && j.word === one.word)) return { kind: "mistaken", word: one.word };
    const agreeing = one.verdict === "different" ? most((j) => j.verdict === "different" && j.group === one.group) : undefined;
    if (agreeing) return { kind: "another", readings: agreeing };
  }
  return { kind: "split" };
}
