// The claim modes of `npm run grammar-rows` (docs/meta/grammar-tables.md#claims): `--claims`, the sentences with a claim
// and those with none, each claim in plain English; `--confirm-claims`, which stamps a sentence or a word group once
// someone has compared it; and what `--check` says of the stamps.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { claimReading } from "../../src/grammar/claim-reading.js";
import { comparedNow, confirmed, parseStamps, stampState, stampsText, type ClaimStamp, type Compared } from "../../src/grammar/claim-stamps.js";
import { namedRoots } from "../../src/grammar/claim-words.js";
import { isTried, parserOutcome, tryClaim, type FiledClaim } from "../../src/grammar/claims.js";
import type { StampBy } from "../../src/grammar/stamp.js";
import type { GrammarFile } from "../../src/grammar/types.js";
import type { PageSentence } from "../../src/lint/claim-sentences.js";
import type { ClassifyTables } from "../../src/parse/classify.js";
import { REPO_ROOT } from "../../src/repo-paths.js";

/** Where the stamps are kept. */
export const STAMPS_FILE = "data/claim-stamps.csv";

const readStamps = (): ClaimStamp[] => parseStamps(readFileSync(join(REPO_ROOT, STAMPS_FILE), "utf8"), STAMPS_FILE);

/** Reads a claim in plain English after trying its words on the parser, a solver's claim by the parser alone. */
export function readingsWith(files: readonly GrammarFile[], tables: ClassifyTables): (claim: FiledClaim) => string {
  const options = { tables, roots: namedRoots(files) };
  const engine = { parse: parserOutcome(tables) };
  return ({ claim }) => claimReading(claim, isTried(claim) ? tryClaim(claim, options, engine) : undefined);
}

/** One sentence of the list, with the reading of each of its claims. */
export function sentenceLines(sentence: PageSentence, own: readonly FiledClaim[], read: (claim: FiledClaim) => string): string {
  return [`${sentence.anchor}${own.length ? "" : " NO CLAIM"}`, `    ${sentence.text.replace(/\s+/g, " ")}`, ...own.map((filed) => `    - (${filed.file}) ${read(filed)}`)].join("\n");
}

/** What `--check` says of the stamps: one line for each sentence or group nobody has compared as it stands, and for each stamp of one that is gone. */
export function stampLines(claims: readonly FiledClaim[]): string[] {
  const stamps = readStamps();
  // Until every claim of the trial is on groups and compared (claims-match-sentences C5), the file holds no line.
  if (stamps.length === 0) return [];
  const { unconfirmed, stale } = stampState(comparedNow(claims), stamps);
  return [...unconfirmed.map(({ of, says }) => `${of}: "${says}…" is not compared as it stands`), ...stale.map(({ of, says }) => `${of}: the stamp of "${says}…" is of what is no longer there`)];
}

/** `--confirm-claims`: prints what is new or changed of the pages, sections or groups named, each claim in plain English, and stamps it. */
export function confirmClaims(claims: readonly FiledClaim[], targets: readonly string[], by: StampBy, date: string, read: (claim: FiledClaim) => string): void {
  const { stamps, confirmed: fresh } = confirmed(comparedNow(claims), readStamps(), targets, by, date);
  const shown = ({ of, says, claims: own }: Compared): string => [`${of}: ${own.length ? own[0]!.claim.cite.quote : says}`, ...own.map((filed) => `    - ${read(filed)}`)].join("\n");
  for (const compared of fresh) console.log(shown(compared));
  writeFileSync(join(REPO_ROOT, STAMPS_FILE), stampsText(stamps));
  console.log(`grammar-rows --confirm-claims: ${fresh.length} sentence(s) or group(s) stamped by ${by}`);
}
