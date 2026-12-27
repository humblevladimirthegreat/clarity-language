/**
 * The guess test's report (docs/meta/procedures/fresh-reader.md): the judge's misses first, then the shares guessed
 * among taught and proposed forms, the forms by verdict, the forms whose word is taught elsewhere in a part of their
 * own, and what each reader said and went by. It recommends nothing.
 */
import { BANDS } from "../../../src/lint/learning-order.ts";
import { SURE, type Answer } from "./ask.ts";
import { elsewhereOf, itemId, itemSource, type GuessItem } from "./items.ts";
import { knownRight, verdictOf, type Judged, type JudgedEntry, type Said, type Verdict } from "./judge.ts";

/** What a run found out about one form. */
export type FormResult = {
  item: GuessItem;
  /** `agreed` is how many of the judge's `rounds` gave the answer that most gave; with no more than half, the verdict is *different*. */
  readings: { answer: Answer; judged: Judged; agreed: number; rounds: number }[];
  verdict: Verdict;
  said: Said[];
  /** The reading with no summaries, for a taught form; `known` when it gave the meaning. */
  memory?: { answer: Answer; known: boolean };
};

/** Each form's result, in the order of the judge's entries. */
export function formResults(judged: readonly JudgedEntry[], said: readonly Said[]): FormResult[] {
  const memory = new Map<string, NonNullable<FormResult["memory"]>>();
  for (const { entry, judged: [one] } of judged) if (entry.kind === "memory") memory.set(itemId(entry.item), { answer: entry.answers[0]!, known: one!.verdict === "same" });
  return judged.flatMap(({ entry, judged: verdicts, agreed, rounds }) => {
    if (entry.kind !== "read") return [];
    const id = itemId(entry.item);
    const known = memory.get(id);
    return {
      item: entry.item,
      readings: entry.answers.map((answer, i) => ({ answer, judged: verdicts[i]!, agreed: agreed[i]!, rounds })),
      verdict: verdictOf(verdicts),
      said: said.filter((s) => itemId(s.answer.item) === id),
      ...(known ? { memory: known } : {}),
    };
  });
}

/** A form's result as `--json` writes it; `n` is its number in the report's headings. */
export function resultJson(r: FormResult, n: number) {
  const { item } = r;
  const elsewhere = elsewhereOf(item);
  const reading = (a: Answer) => ({ reader: a.reader, english: a.english, means: a.means, sure: a.sure, wentBy: a.wentBy });
  return {
    n,
    form: item.form,
    source: itemSource(item),
    ...(item.from.kind === "taught" ? { band: item.from.band } : { rating: item.from.rating }),
    ...(elsewhere === undefined ? {} : { taughtElsewhere: elsewhere }),
    sentence: item.sentence,
    english: item.english,
    meaning: item.meaning,
    verdict: r.verdict,
    readings: r.readings.map(({ answer, judged, agreed, rounds }) => ({ ...reading(answer), judged, agreed, rounds })),
    ...(r.memory ? { memory: { ...reading(r.memory.answer), known: r.memory.known } } : {}),
    said: r.said.map(({ answer: a, outcome, gloss }) => ({ reader: a.reader, word: a.word, sure: a.sure, wentBy: a.wentBy, outcome, gloss })),
  };
}

/** What the report needs besides the results. */
export type ReportInput = {
  title: string;
  judged: readonly JudgedEntry[];
  results: readonly FormResult[];
  withheld: readonly GuessItem[];
  /** The models, the cost and the taught items' count, a line each. */
  notes: readonly string[];
  /** Number the forms in *What each reader said*, as {@link resultJson} does. */
  numbered?: boolean;
};

const share = (n: number, of: number): string => (of === 0 ? "none asked" : `${n} of ${of} (${Math.round((100 * n) / of)}%)`);
const cell = (text: string): string => text.replace(/\|/g, "\\|").replace(/\s+/g, " ");
const count = <T>(list: readonly T[], test: (t: T) => boolean): number => list.filter(test).length;
const sameReadings = (r: FormResult): number => count(r.readings, (x) => x.judged.verdict === "same");
const rightWords = (r: FormResult): number => count(r.said, (s) => s.outcome === "right");
const quoted = (r: FormResult, at: readonly number[]): string => at.map((i) => `*${r.readings[i]!.answer.means}*`).join(", ");

/** The section or the report a form comes from, with its band or rating. */
const origin = ({ from }: GuessItem): string => (from.kind === "taught" ? `${from.anchor}, ${from.band}` : `${from.report}, ${from.rating}`);

/** A verdict in words, with the readings that the table of verdicts quotes. */
function verdictText(r: FormResult): string {
  const v = r.verdict;
  if (v.kind === "guessed") return "guessed";
  if (v.kind === "mistaken") return `mistaken for \`${v.word}\``;
  if (v.kind === "another") return `another meaning: ${quoted(r, v.readings)}`;
  return `split: ${quoted(r, r.readings.map((_, i) => i))}`;
}

function judgeLines(judged: readonly JudgedEntry[]): string[] {
  const pairs = judged.filter((e) => e.entry.kind === "known");
  const missed = pairs.filter((e) => !knownRight(e));
  const readings = judged.filter((e) => e.entry.kind !== "known").flatMap((e) => e.agreed.map((n) => n < e.rounds));
  return [
    "## The judge's known pairs",
    "",
    `The judge got ${share(missed.length, pairs.length)} wrong.`,
    ...(missed.length ? [""] : []),
    ...missed.flatMap(({ entry }) => (entry.kind === "known" ? [`- *${entry.pair.one}* and *${entry.pair.other}* (${entry.pair.section}): ${entry.pair.same ? "the same, judged different" : "different, judged the same"}`] : [])),
    "",
    `The judge changed its verdict between rounds on ${share(count(readings, (changed) => changed), readings.length)} of the readings.`,
    "",
  ];
}

/** The shares guessed: a row for all taught forms and each band, then for all proposed forms and each rating. */
function shareLines(bar: readonly FormResult[], proposed: readonly FormResult[], known: number): string[] {
  const row = (label: string, of: readonly FormResult[]): string =>
    `| ${label} | ${share(count(of, (r) => r.verdict.kind === "guessed"), of.length)} | ${share(of.reduce((n, r) => n + sameReadings(r), 0), of.reduce((n, r) => n + r.readings.length, 0))} | ${share(of.reduce((n, r) => n + rightWords(r), 0), of.reduce((n, r) => n + r.said.length, 0))} |`;
  const group = (label: string, all: readonly FormResult[], keys: readonly string[], keyOf: (r: FormResult) => string): string[] => [
    row(label, all),
    ...keys.filter((k) => all.some((r) => keyOf(r) === k)).map((k) => row(`${label}, ${k}`, all.filter((r) => keyOf(r) === k))),
  ];
  const bySure = (of: readonly FormResult[], sure: string): string => {
    const readings = of.flatMap((r) => r.readings).filter((x) => x.answer.sure === sure);
    return share(count(readings, (x) => x.judged.verdict === "same"), readings.length);
  };
  return [
    "## The share guessed",
    "",
    "A form is guessed when more than half of its readers gave its meaning. The last two columns count single readers.",
    ...(known ? [`${known} taught ${known === 1 ? "form that a reader knew" : "forms that a reader knew"} with no summaries ${known === 1 ? "is" : "are"} left out.`] : []),
    "",
    "| Forms | Guessed | Readings right | Words right |",
    "|---|---|---|---|",
    ...group("taught", bar, BANDS, (r) => (r.item.from.kind === "taught" ? r.item.from.band : "")),
    ...group("proposed", proposed, ["strong", "possible", "weak"], (r) => (r.item.from.kind === "proposed" ? r.item.from.rating : "")),
    "",
    "Readings right, by how sure the reader was:",
    "",
    "| Sure | Taught | Proposed |",
    "|---|---|---|",
    ...SURE.map((s) => `| ${s} | ${bySure(bar, s)} | ${bySure(proposed, s)} |`),
    "",
  ];
}

const VERDICT_HEADINGS: readonly { kind: Verdict["kind"]; heading: string }[] = [
  { kind: "guessed", heading: "Guessed" },
  { kind: "mistaken", heading: "Mistaken for another word" },
  { kind: "another", heading: "Another meaning" },
  { kind: "split", heading: "Split" },
];

/** A form's row in a table of verdicts. */
const verdictRow = (r: FormResult): string =>
  `| \`${cell(r.item.form)}\` | ${cell(r.item.meaning)} | ${cell(verdictText(r))} | ${sameReadings(r)} of ${r.readings.length} | ${rightWords(r)} of ${r.said.length} | ${origin(r.item)} |`;

function verdictLines(results: readonly FormResult[]): string[] {
  return [
    "## The forms by verdict",
    "",
    ...VERDICT_HEADINGS.flatMap(({ kind, heading }) => {
      const of = results.filter((r) => r.verdict.kind === kind);
      if (of.length === 0) return [];
      return [
        `### ${heading} (${of.length})`,
        "",
        "| Form | Meaning | What readers took it for | Readings right | Words right | From |",
        "|---|---|---|---|---|---|",
        ...of.map(verdictRow),
        "",
      ];
    }),
  ];
}

/** The forms marked as taught elsewhere, each with that section: no share here has a bar. */
function elsewhereLines(results: readonly FormResult[]): string[] {
  if (results.length === 0) return [];
  return [
    "## Forms whose word is taught elsewhere",
    "",
    "The summaries teach each of these words in another place, so a reader had more to go on than with a new form. They count in no share above, and no bar fits them.",
    "",
    `Guessed: ${share(count(results, (r) => r.verdict.kind === "guessed"), results.length)}.`,
    "",
    "| Form | Meaning | What readers took it for | Readings right | Words right | From | Taught in |",
    "|---|---|---|---|---|---|---|",
    ...VERDICT_HEADINGS.flatMap(({ kind }) => results.filter((r) => r.verdict.kind === kind)).map((r) => `${verdictRow(r)} ${elsewhereOf(r.item)} |`),
    "",
  ];
}

/** A list under a heading, or nothing when it is empty. */
const listed = (heading: string, intro: string, lines: readonly string[]): string[] => (lines.length ? [`## ${heading}`, "", intro, "", ...lines, ""] : []);

function judgedText({ judged: j, agreed, rounds }: FormResult["readings"][number]): string {
  if (agreed * 2 <= rounds) return "different, since no answer had most of the rounds";
  return `${j.verdict === "word" ? `the meaning of \`${j.word}\`` : j.verdict}${agreed < rounds ? ` in ${agreed} of ${rounds} rounds` : ""}`;
}

function saidText(s: Said): string {
  const word = s.answer.word ? `\`${s.answer.word}\`` : "nothing";
  if (s.outcome === "another way") return `${word}, another way to say it (${s.gloss})`;
  return `${word}, ${s.outcome}`;
}

function detailLines(r: FormResult, n?: number): string[] {
  const by = (a: Answer): string => `(${a.sure}; went by: ${a.wentBy})`;
  return [
    `### ${n === undefined ? "" : `${n}. `}\`${r.item.form}\` (${origin(r.item)})`,
    "",
    `\`${r.item.sentence}\` *${r.item.english}*`,
    "",
    `Verdict: ${verdictText(r)}`,
    "",
    ...r.readings.map((x) => `- ${x.answer.reader}, ${judgedText(x)}: *${x.answer.english}* The form: *${x.answer.means}* ${by(x.answer)}`),
    ...(r.memory ? [`- with no summaries, ${r.memory.known ? "same" : "not the same"}: *${r.memory.answer.english}* The form: *${r.memory.answer.means}* ${by(r.memory.answer)}`] : []),
    ...r.said.map((s) => `- ${s.answer.reader}: ${saidText(s)} ${by(s.answer)}`),
    "",
  ];
}

/** The report, in its fixed order. */
export function reportLines(input: ReportInput): string[] {
  const taught = input.results.filter((r) => r.item.from.kind === "taught");
  const fromMemory = taught.filter((r) => r.memory?.known);
  const bar = taught.filter((r) => !r.memory?.known);
  const elsewhere = input.results.filter((r) => elsewhereOf(r.item) !== undefined);
  const proposed = input.results.filter((r) => r.item.from.kind === "proposed" && !elsewhere.includes(r));
  const named = (r: FormResult): string => `- \`${r.item.form}\` (${origin(r.item)}): ${r.item.english}`;
  const others = input.results.flatMap((r) => r.said.filter((s) => s.outcome === "another way").map((s) => `- \`${s.answer.word}\` for \`${r.item.form}\`, *${r.item.english}* (${s.gloss})`));
  return [
    `# ${input.title}`,
    "",
    ...input.notes.map((n) => `- ${n}`),
    "",
    ...judgeLines(input.judged),
    ...shareLines(bar, proposed, fromMemory.length),
    ...verdictLines([...proposed, ...bar]),
    ...elsewhereLines(elsewhere),
    ...listed("Taught forms that were not guessed", "The language has these already; whether one should change is the user's to decide.", bar.filter((r) => r.verdict.kind !== "guessed").map((r) => `${named(r)} Readers: ${verdictText(r)}`)),
    ...listed("Taught forms known from memory", "A reader gave the meaning of each with no summaries, so none of them counts in the bar.", fromMemory.map(named)),
    ...listed("Another way to say it", "Readers gave these for a gap. The parser accepts each there, and none is a spelling of the form.", others),
    ...listed("Forms not asked", "The summaries hold each of these forms, so a prompt would have given it away.", input.withheld.map((i) => `- \`${i.form}\` (${itemSource(i)}): ${i.english}`)),
    "## What each reader said",
    "",
    ...input.results.flatMap((r, i) => detailLines(r, input.numbered ? i + 1 : undefined)),
  ];
}
