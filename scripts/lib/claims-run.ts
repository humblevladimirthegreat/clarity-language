/**
 * The run of the claims (`npm run claims`, docs/meta/grammar-tables.md#claims) and its cache of passes: a claim whose
 * last pass has the same key is not tried again. The key holds the claim, the kinds of word it tries and what its engine
 * (the parser, or the solver) is built from, so an edit to a page changes no key, a changed claim changes its own alone,
 * a new word changes one only when it is of a new kind, and a change to the engine changes every one.
 *
 * Finding the words a claim tries is most of the work of a run that tries nothing, so each pass also keeps a `quick` key
 * of what the words are found from (`wordsKey`). A claim with the same quick key is passed over before its words are found.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { invariant } from "../../src/assert.js";
import type { NamedRoots, PoolOptions } from "../../src/grammar/claim-words.js";
import { bySentence, claimInputs, fillTries, claimOptions, framesOf, filled, isSolved, isTried, runProblem, textsOf, tryClaim, type ClaimRun, type Engine, type FiledClaim, type TriedClaim, type TriedText } from "../../src/grammar/claims.js";
import { sentenceProblems } from "../../src/grammar/claim-checks.js";
import type { GrammarFile } from "../../src/grammar/types.js";
import { NO_GROUP, WORD_GROUPS } from "../../src/grammar/word-groups.js";
import { inGrammarLiteralScope } from "../../src/lint/grammar-literals.js";
import { scanGraph, scanImports } from "./test-imports.ts";

export const hash = (text: string): string => createHash("sha256").update(text).digest("hex").slice(0, 24);

/** Where the parser and the runner of the claims start: what their import closure holds decides a claim's answer. */
const PARSER_ENTRIES = ["src/grammar/claims.ts", "src/parse/default-tables.ts"] as const;

/** The word lists a pass depends on whole. The dictionary's roots and compounds count by the kinds of word they give. */
const WHOLE_LISTS = ["data/lexicon-overlays.csv", "data/closed-words.csv"] as const;

/** The parts of a grammar file that no rule of the parser reads: what it says of the pages, and the claims. */
const SAID = new Set(["claims", "claimedPages", "prose", "summaries", "agentText", "cite", "truth", "noTruth"]);

/** The rows as the parser reads them. */
export const rowsKey = (files: readonly GrammarFile[]): string => hash(JSON.stringify(files, (key, value: unknown) => (SAID.has(key) ? undefined : value)));

/** What the parser is built from: its code, the rows as it reads them, and the lists of closed words. */
export const parserKey = (root: string, files: readonly GrammarFile[]): string => builtFrom(PARSER_ENTRIES, root, files);

/** What the checks of a sentence's claims together (`sentenceProblems`) are built from. */
export const checksKey = (root: string, files: readonly GrammarFile[]): string => builtFrom(["src/grammar/claim-checks.ts", "src/parse/default-tables.ts"], root, files);

/** The dictionary's lists, which a claim's words are found in. */
const DICTIONARY = ["data/lexicon-published.csv", "data/lexicon-compounds.csv"] as const;

/** What the claims' words are found from beside an engine's code: the dictionary, the roots the rows name and the word groups. */
export const wordsKey = (root: string, named: NamedRoots): string =>
  hash(JSON.stringify([DICTIONARY.map((path) => hash(readFileSync(join(root, path), "utf8"))), [...named].map(([word, roles]) => [word, [...roles]]), WORD_GROUPS, NO_GROUP]));

/** What an engine is built from: the code its entries reach, the rows as an engine reads them, and the lists of closed words. */
export function builtFrom(entries: readonly string[], root: string, files: readonly GrammarFile[]): string {
  const read = (path: string) => readFileSync(join(root, path), "utf8");
  const code = [...scanGraph(entries, (path) => scanImports(read(path)), (path) => existsSync(join(root, path))).keys()].filter((path) => !(path.startsWith("src/grammar/") && inGrammarLiteralScope(path)));
  return hash([...code, ...WHOLE_LISTS].sort().map((path) => `${path} ${hash(read(path))}`).join("\n") + rowsKey(files));
}

/** The claims that passed last, by key, each with how many words it was tried on and its quick key; and the keys of the sentences whose claims passed together. */
export type Passes = { claims: Record<string, { tried: number; quick: string }>; sentences: string[] };

export const NO_PASSES: Passes = { claims: {}, sentences: [] };

/** Whether a kept file has the shape of {@link Passes}; one of an older shape is no pass. */
export const arePasses = (value: Partial<Passes> | null): boolean => typeof value?.claims === "object" && value.claims !== null && Array.isArray(value.sentences);

/** A claim or a sentence that fails, with what is wrong. */
export type ClaimFailure = { file: string; anchor: string; quote: string; problem: string };

export type ClaimsRun = { failures: ClaimFailure[]; passes: Passes["claims"]; ran: FiledClaim[]; kept: number; tried: number };

/**
 * Who answers claims: which ones it takes, the words one tries, how it tries it (on words found before, when `tries`
 * holds them), and what its answer depends on (`inputs`) beside its code (`key`).
 */
export type Answerer = {
  who: "parser" | "solver";
  takes: (claim: TriedClaim) => boolean;
  words: (claim: TriedClaim) => TriedText[][];
  run: (claim: TriedClaim, tries?: readonly TriedText[][]) => ClaimRun | Promise<ClaimRun>;
  inputs: (claim: TriedClaim) => string;
  key: string;
};

/** The parser as the claims' answerer: it takes each claim the solver does not. */
export const byParser = (options: PoolOptions, engine: Engine, key: string): Answerer => ({
  who: "parser",
  takes: (claim) => !isSolved(claim),
  words: (claim) => textsOf(claim, options),
  run: (claim, tries) => tryClaim(claim, options, engine, tries),
  inputs: (claim) => claimInputs(claim, options),
  key,
});

const failureOf = ({ file, claim }: FiledClaim, problem: string): ClaimFailure => ({ file, ...claim.cite, problem });

/** A claim with no kept pass. */
export type LeftClaim = FiledClaim & { claim: TriedClaim };
/** Tries the claims a run has left, and gives a result for each in order. */
export type TryClaims = (left: readonly LeftClaim[]) => Promise<ClaimRun[]>;

/** The answerer on each claim in turn, in this process. */
export const inTurn = (by: Answerer): TryClaims => async (left) => {
  const runs: ClaimRun[] = [];
  for (const { claim } of left) runs.push(await by.run(claim));
  return runs;
};

/**
 * Tries each claim the answerer takes that has no kept pass, all of them through `tryLeft`. `words` is the
 * {@link wordsKey}. The failures and passes come in the claims' order, whoever tried them.
 */
export async function runClaims(claims: readonly FiledClaim[], by: Answerer, words: string, before: Passes["claims"], tryLeft: TryClaims = inTurn(by)): Promise<ClaimsRun> {
  const byQuick = new Map(Object.entries(before).map(([key, { quick }]) => [quick, key]));
  const taken = claims.filter((filed): filed is LeftClaim => isTried(filed.claim) && by.takes(filed.claim)).map((filed) => {
    const { claim } = filed;
    const quick = hash(JSON.stringify([by.key, words, claim]));
    const key = byQuick.get(quick) ?? hash(by.key + by.inputs(claim));
    return { filed, quick, key, kept: Object.hasOwn(before, key) ? before[key] : undefined };
  });
  const ran = taken.filter(({ kept }) => !kept).map(({ filed }) => filed);
  const runs = await tryLeft(ran);
  invariant(runs.length === ran.length, () => `${ran.length} claim(s) were left to try, and ${runs.length} came back`);
  const out: ClaimsRun = { failures: [], passes: {}, ran, kept: taken.length - ran.length, tried: 0 };
  const results = runs.values();
  for (const { filed, quick, key, kept } of taken) {
    if (kept) {
      out.passes[key] = { ...kept, quick };
      continue;
    }
    const run = results.next().value!;
    out.tried += run.tried;
    const problem = runProblem(filed.claim, run);
    if (problem) out.failures.push(failureOf(filed, problem));
    else out.passes[key] = { tried: run.tried, quick };
  }
  return out;
}

/** Each sentence's claims, in order, with the key of their pass (`checks`, {@link checksKey}; `words`, {@link wordsKey}). */
const keyedSentences = (claims: readonly FiledClaim[], checks: string, words: string): { group: FiledClaim[]; key: string }[] =>
  bySentence(claims).map((group) => ({ group, key: hash(JSON.stringify([checks, words, group.map((g) => g.claim)])) }));

/** The sentences whose claims did not pass together before, by their place in `bySentence`: those {@link checkSentences} has to check. */
export function sentencesLeft(claims: readonly FiledClaim[], checks: string, words: string, before: Passes["sentences"]): number[] {
  const passed = new Set(before);
  return keyedSentences(claims, checks, words).flatMap(({ key }, place) => (passed.has(key) ? [] : [place]));
}

/** What is wrong with the sentences at `places` ({@link sentencesLeft}), for each in order. */
export function problemsAt(places: readonly number[], claims: readonly FiledClaim[], options: PoolOptions): string[][] {
  const sentences = bySentence(claims);
  return places.map((place) => {
    const group = sentences[place];
    invariant(group, () => `sentence ${place} is not among the claims' ${sentences.length}`);
    return sentenceProblems(group.map((g) => g.claim), options);
  });
}

/**
 * Checks each sentence's claims together, less those that passed before. `found` is what {@link problemsAt} gave for
 * {@link sentencesLeft}, when another process has checked them; without it they are checked here.
 */
export function checkSentences(claims: readonly FiledClaim[], options: PoolOptions, checks: string, words: string, before: Passes["sentences"], found?: readonly string[][]): { failures: ClaimFailure[]; passes: string[] } {
  const left = sentencesLeft(claims, checks, words, before);
  const problems = found ?? problemsAt(left, claims, options);
  invariant(problems.length === left.length, () => `${left.length} sentence(s) were left to check, and ${problems.length} came back`);
  const problemsOf = new Map(left.map((place, nth) => [place, problems[nth]!]));
  const failures: ClaimFailure[] = [];
  const passes: string[] = [];
  for (const [place, { group, key }] of keyedSentences(claims, checks, words).entries()) {
    const wrong = problemsOf.get(place);
    if (!wrong?.length) passes.push(key);
    else failures.push(...wrong.map((problem) => failureOf(group[0]!, problem)));
  }
  return { failures, passes };
}

/** Two words of one kind the parser answers differently for: the kinds are too wide. */
export type Disagreement = FiledClaim & { kind: string; one: string; other: string };

/** Tries every word of each claim, not one of a kind, and gives each kind whose words disagree, with how many words were tried. */
export function everyWord(claims: readonly FiledClaim[], options: PoolOptions, engine: Engine): { tried: number; disagree: Disagreement[] } {
  const every = { ...options, every: true };
  const disagree: Disagreement[] = [];
  let tried = 0;
  for (const filed of claims) {
    const { claim } = filed;
    if (!isTried(claim) || isSolved(claim)) continue;
    for (const fill of claim.fill) {
      const kinds = new Map<string, { answer: string; text: string }>();
      const split = new Set<string>();
      for (const { text, kind } of fillTries(fill, claimOptions(claim, every))) {
        tried++;
        const answer = framesOf(claim).map((frame) => engine.parse(filled(frame, text))).map((o) => (o.ok ? "holds" : o.why)).join(" | ");
        const first = kinds.get(kind);
        if (!first) kinds.set(kind, { answer, text });
        else if (first.answer !== answer && !split.has(kind)) {
          split.add(kind);
          disagree.push({ ...filed, kind, one: `${first.text}: ${first.answer}`, other: `${text}: ${answer}` });
        }
      }
    }
  }
  return { tried, disagree };
}
