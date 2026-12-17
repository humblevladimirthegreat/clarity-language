// Closed words with a fixed English reading: data/closed-words.csv.
//
// One row per word: the spelled `form`, its `english` reading (with `*…*` markup),
// its `kind`, the `anchor` (`page.md#id`) of the section that teaches it, the `cue` that
// leads to the meaning, worded as the anchor's page states it, and, for a word the reader gives by
// meaning (a discourse hook), its `job` id. The `job` column may be left off the header.
// The cheat sheets and the flashcards read these rows; `closed-words.test.ts`
// checks that every form parses and is spelled in its anchor section.
import { parseCsv } from "./csv.js";
import { readData } from "./repo-paths.js";

export const CLOSED_WORD_HEADERS = ["form", "english", "kind", "anchor", "cue"] as const;
/** Optional last column: the job id the reader gives the word (discourse hooks). */
export const CLOSED_WORD_JOB_HEADER = "job";

export const CLOSED_WORD_KINDS = ["pronoun", "linker", "polar", "stance", "turn", "discourse-hook", "point-back-hook"] as const;
export type ClosedWordKind = (typeof CLOSED_WORD_KINDS)[number];

export const CLOSED_WORDS_FILE = "closed-words.csv";

/** One row of data/closed-words.csv. */
export type ClosedWordRow = {
  /** The word as written (`uwen`). */
  form: string;
  /** English reading, with `*…*` markup. */
  english: string;
  kind: ClosedWordKind;
  /** `page.md#id`: the section that teaches the word. */
  anchor: string;
  /** The memory cue, as the anchor's page words it (Markdown inline: `*…*`, backticks). */
  cue: string;
  /** The job id the reader gives the word, where its row has one (discourse hooks). */
  job?: string;
};

const KIND_SET: ReadonlySet<string> = new Set(CLOSED_WORD_KINDS);

/** Parse closed-words CSV text; throws on a wrong header, an empty field, an unknown kind, a bad anchor, or a duplicate row. */
export function parseClosedWordsCsv(text: string): ClosedWordRow[] {
  const { headers, rows } = parseCsv(text, "data/closed-words.csv");
  const expected = CLOSED_WORD_HEADERS.join(",");
  if (headers.join(",") !== expected && headers.join(",") !== `${expected},${CLOSED_WORD_JOB_HEADER}`) {
    throw new Error(`Unexpected closed-words CSV header: ${headers.join(",")}`);
  }
  const seen = new Set<string>();
  return rows.map((row, index) => {
    const line = index + 2;
    const [form, english, kind, anchor, cue] = CLOSED_WORD_HEADERS.map((h) => (row[h] ?? "").trim()) as [
      string,
      string,
      string,
      string,
      string,
    ];
    for (const [name, value] of [["form", form], ["english", english], ["kind", kind], ["anchor", anchor], ["cue", cue]] as const) {
      if (!value) throw new Error(`closed-words.csv line ${line}: missing ${name}`);
    }
    if (!KIND_SET.has(kind)) {
      throw new Error(`closed-words.csv line ${line}: unknown kind ${kind} (expected ${CLOSED_WORD_KINDS.join(", ")})`);
    }
    if (!/^[\w-]+\.md#[\w-]+$/.test(anchor)) {
      throw new Error(`closed-words.csv line ${line}: anchor ${anchor} is not page.md#id`);
    }
    const key = `${form}\0${english}`;
    if (seen.has(key)) throw new Error(`closed-words.csv line ${line}: duplicate row ${form} (${english})`);
    seen.add(key);
    const job = (row[CLOSED_WORD_JOB_HEADER] ?? "").trim();
    if (job && !/^[a-z][A-Za-z]*$/.test(job)) throw new Error(`closed-words.csv line ${line}: job ${job} is not a camelCase id`);
    return { form, english, kind: kind as ClosedWordKind, anchor, cue, ...(job ? { job } : {}) };
  });
}

/** Rows of data/closed-words.csv, in file order. */
export function loadClosedWords(): ClosedWordRow[] {
  return parseClosedWordsCsv(readData(CLOSED_WORDS_FILE));
}
