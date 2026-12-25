/**
 * The run of the claims (`npm run claims`, docs/meta/grammar-tables.md#claims) and its cache of passes: a claim whose
 * last pass has the same key is not tried again. The key holds the claim, the kinds of word it tries and what the
 * parser is built from (`parserKey`), so an edit to a page changes no key, a changed claim changes its own alone, a new
 * word changes one only when it is of a new kind, and a change to the parser changes every one.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { PoolOptions } from "../../src/grammar/claim-words.js";
import { bySentence, claimInputs, fillTries, claimOptions, framesOf, filled, isSolved, isTried, runProblem, tryClaim, type Engine, type FiledClaim } from "../../src/grammar/claims.js";
import { sentenceProblems } from "../../src/grammar/claim-checks.js";
import type { GrammarFile } from "../../src/grammar/types.js";
import { inGrammarLiteralScope } from "../../src/lint/grammar-literals.js";
import { scanGraph, scanImports } from "./test-imports.ts";

export const hash = (text: string): string => createHash("sha256").update(text).digest("hex").slice(0, 24);

/** Where the parser and the runner of the claims start: what their import closure holds decides a claim's answer. */
const PARSER_ENTRIES = ["src/grammar/claims.ts", "src/parse/default-tables.ts"] as const;

/** The word lists a pass depends on whole. The dictionary's roots and compounds count by the kinds of word they give. */
const WHOLE_LISTS = ["data/lexicon-overlays.csv", "data/closed-words.csv"] as const;

/** The parts of a grammar file that no rule of the parser reads: what it says of the pages, and the claims. */
const SAID = new Set(["claims", "prose", "summaries", "agentText", "cite", "truth", "noTruth"]);

/** The rows as the parser reads them. */
export const rowsKey = (files: readonly GrammarFile[]): string => hash(JSON.stringify(files, (key, value: unknown) => (SAID.has(key) ? undefined : value)));

/** What the parser is built from: its code, the rows as it reads them, and the lists of closed words. */
export const parserKey = (root: string, files: readonly GrammarFile[]): string => builtFrom(PARSER_ENTRIES, root, files);

/** What an engine is built from: the code its entries reach, the rows as an engine reads them, and the lists of closed words. */
export function builtFrom(entries: readonly string[], root: string, files: readonly GrammarFile[]): string {
  const read = (path: string) => readFileSync(join(root, path), "utf8");
  const code = [...scanGraph(entries, (path) => scanImports(read(path)), (path) => existsSync(join(root, path))).keys()].filter((path) => !(path.startsWith("src/grammar/") && inGrammarLiteralScope(path)));
  return hash([...code, ...WHOLE_LISTS].sort().map((path) => `${path} ${hash(read(path))}`).join("\n") + rowsKey(files));
}

/** The keys of the claims that passed last, each with how many words it was tried on. */
export type Passes = Record<string, number>;

/** A claim or a sentence that fails, with what is wrong. */
export type ClaimFailure = { file: string; anchor: string; quote: string; problem: string };

export type ClaimsRun = { failures: ClaimFailure[]; passes: Passes; ran: FiledClaim[]; kept: number; tried: number };

/** Tries each claim the parser answers that has no kept pass, and checks every sentence's claims together. */
export function runClaims(claims: readonly FiledClaim[], options: PoolOptions, engine: Engine, parser: string, before: Passes): ClaimsRun {
  const out: ClaimsRun = { failures: [], passes: {}, ran: [], kept: 0, tried: 0 };
  const fail = ({ file, claim }: FiledClaim, problem: string) => out.failures.push({ file, ...claim.cite, problem });
  for (const filed of claims) {
    const { claim } = filed;
    if (!isTried(claim) || isSolved(claim)) continue;
    const key = hash(parser + claimInputs(claim, options));
    if (Object.hasOwn(before, key)) {
      out.passes[key] = before[key]!;
      out.kept++;
      continue;
    }
    const run = tryClaim(claim, options, engine);
    out.ran.push(filed);
    out.tried += run.tried;
    const problem = runProblem(claim, run);
    if (problem) fail(filed, problem);
    else out.passes[key] = run.tried;
  }
  for (const group of bySentence(claims)) for (const problem of sentenceProblems(group.map((g) => g.claim), options)) fail(group[0]!, problem);
  return out;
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
