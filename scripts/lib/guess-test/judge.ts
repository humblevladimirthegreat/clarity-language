/**
 * How the guess test scores what its readers said (docs/meta/procedures/fresh-reader.md). A second model compares the
 * English of each reading with the item's, and sees nothing that says whether the form is taught; its known pairs are
 * mixed in. Code scores the words that readers gave for a gap, and the parser says which other words it accepts there.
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

export type JudgeCall = { entries: JudgeEntry[]; system: string; prompt: string; schema: object };

/** The most forms one judging call compares, its known pairs apart. */
export const ENTRIES_PER_CALL = 15;

export const JUDGE_SYSTEM =
  "You compare the meanings of English sentences, each a translation of one sentence of another language. " +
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

const TASK = [
  "Under each number is what a sentence means, then one or more people's readings of the same sentence, each with a letter. Some readings add, in square brackets, what the person took one word of the sentence to mean. Judge each reading on its own against the meaning. Give one answer for each reading: `n`, `reading` (its letter), and `verdict`:",
  "",
  "- `same`: someone told the reading would learn what the meaning says. Wording, word order, *he*, *she* or *they*, and a literal or a natural style make no difference. Where the meaning ends in a note in brackets, the note says what the sentence leaves open: a reading need not repeat it, but one that goes against it is not the same.",
  "- `word`: not the same, and the reading takes the word for one of those listed under **Words**. Give that one in `word`, as it is spelled there.",
  "- `different`: anything else. A reading that leaves out, adds or changes a part of the meaning is different, however many words the two share.",
  "",
  "Give `word` as an empty string for the other two verdicts. For `different`, give `group`: the same short label for those readings of one number that agree with each other on what the sentence means, and a label of its own for a reading that agrees with none. Leave `group` empty for the other two verdicts.",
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

/**
 * The judging calls for the readings of a run: a form's readings together, its reading with no summaries as an entry
 * of its own, and the known pairs dealt out among the calls and spread through each.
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
  // The readings with no summaries come last, so a form seldom stands twice in one call.
  const all = [...forms.values()].sort((a, b) => Number(a.kind === "memory") - Number(b.kind === "memory"));
  const count = Math.ceil(all.length / ENTRIES_PER_CALL);
  return Array.from({ length: count }, (_, c) => {
    const entries: JudgeEntry[] = all.slice(c * ENTRIES_PER_CALL, (c + 1) * ENTRIES_PER_CALL);
    const pairs = known.filter((_, i) => i % count === c);
    pairs.forEach((pair, i) => entries.splice(Math.floor(((i + 1) * entries.length) / (pairs.length + 1)), 0, { kind: "known", pair }));
    return { entries, system: JUDGE_SYSTEM, prompt: judgePrompt(entries), schema: JUDGE_SCHEMA };
  });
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
export type JudgedEntry = { entry: JudgeEntry; judged: Judged[] };

/** The judge's answers in a call's reply; a reply that leaves a reading out, gives one twice, or names an unlisted word throws. */
export function readJudging(call: JudgeCall, reply: Pick<CompleteResult, "text" | "structured">): JudgedEntry[] {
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
