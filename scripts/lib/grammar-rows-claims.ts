// The claim modes of `npm run grammar-rows` (docs/meta/grammar-tables.md#claims): `--claims`, the sentences with a claim
// and those with none, each claim in plain English; `--confirm-claims`, which stamps a sentence or a word group once
// someone has compared it; `--tag-claims`, which gives their quotes the form tags of the pages; and what `--check` says of the claims' quotes, the stamps and the claimed pages.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { stripFormTags } from "../../src/forms/form-tag.js";
import { taggedQuote, withClaimQuotes } from "../../src/forms/quote-tags.js";
import { claimReading } from "../../src/grammar/claim-reading.js";
import { comparedNow, confirmed, parseStamps, stampState, stampsText, type ClaimStamp, type Compared } from "../../src/grammar/claim-stamps.js";
import { namedRoots } from "../../src/grammar/claim-words.js";
import { claimsOf, isTried, parserOutcome, tryClaim, type FiledClaim } from "../../src/grammar/claims.js";
import { splitAnchor } from "../../src/grammar/cites.js";
import { expandFiles } from "../../src/grammar/expand.js";
import type { StampBy } from "../../src/grammar/stamp.js";
import type { Cite, GrammarFile } from "../../src/grammar/types.js";
import { claimSentences, quoteProblem, quotes, type PageSentence } from "../../src/lint/claim-sentences.js";
import { pageSections } from "../../src/lint/learning-order.js";
import { proseVerdicts, rowCites, type RowCite } from "../../src/lint/grammar-absolutes.js";
import type { ClassifyTables } from "../../src/parse/classify.js";
import { REPO_ROOT } from "../../src/repo-paths.js";
import type { Briefed } from "./claims-brief.ts";

/** Where the stamps are kept. */
export const STAMPS_FILE = "data/claim-stamps.csv";

export const readStamps = (): ClaimStamp[] => parseStamps(readFileSync(join(REPO_ROOT, STAMPS_FILE), "utf8"), STAMPS_FILE);

/** Reads a claim in plain English after trying its words on the parser, a solver's claim by the parser alone. */
export function readingsWith(files: readonly GrammarFile[], tables: ClassifyTables): (claim: FiledClaim) => string {
  const options = { tables, roots: namedRoots(files) };
  const engine = { parse: parserOutcome(tables) };
  return ({ claim }) => claimReading(claim, isTried(claim) ? tryClaim(claim, options, engine) : undefined);
}

/** A sentence that a claim is for, with its claims. */
export type ListedSentence = PageSentence & { claims: readonly FiledClaim[] };

/** Whether a sentence needs a claim: it has none, and no `noise` verdict says that it states no rule. */
export const needsClaim = ({ claims, noise }: Pick<ListedSentence, "claims" | "noise">): boolean => claims.length === 0 && noise === undefined;

/** Whether a sentence is a rule sentence that needs a claim, which a claimed page may not have; `--claims --unclaimed` lists these. */
export const lacksClaim = (sentence: Pick<ListedSentence, "claims" | "noise" | "rule">): boolean => sentence.rule && needsClaim(sentence);

/** The sentences of a page that a claim is for, each with its claims, by what the files' rows quote. The rows are read once, for every page asked for. */
export function sentencesOf(files: readonly GrammarFile[], claims: readonly FiledClaim[]): (page: string, markdown: string) => ListedSentence[] {
  const cites = rowCites(expandFiles(files));
  const verdicts = proseVerdicts(files);
  return (page, markdown) => claimSentences(page, markdown, cites, verdicts).map((sentence) => ({ ...sentence, claims: claims.filter(({ claim }) => quotes(claim, sentence)) }));
}

/** How many of a row's witnesses of each kind a list shows. */
const SHOWN_WITNESSES = 3;

/** The first few texts of a row, with how many more it has. */
const textsShown = (texts: readonly string[]): string =>
  `${texts.slice(0, SHOWN_WITNESSES).map((text) => `\`${text}\``).join(" ")}${texts.length > SHOWN_WITNESSES ? ` and ${texts.length - SHOWN_WITNESSES} more` : ""}`;

/** A row that quotes a sentence with no claim: its id, what it takes, and what it refuses by each rejection id, which a claim can start from. */
function rowLine({ row, source }: RowCite): string {
  const refused = new Map<string, string[]>(source?.rejection === undefined ? [] : [[source.rejection, []]]);
  for (const reject of source?.reject ?? []) {
    const [text, by] = typeof reject === "string" ? [reject, source!.rejection ?? "no id"] : [reject.text, reject.rejection];
    refused.set(by, [...(refused.get(by) ?? []), text]);
  }
  return [
    `    row ${row}`,
    ...(source?.accept.length ? [`      takes ${textsShown(source.accept.map((accept) => (typeof accept === "string" ? accept : accept.text)))}`] : []),
    ...[...refused].map(([by, texts]) => `      refuses by ${by}${texts.length ? `: ${textsShown(texts)}` : ""}`),
  ].join("\n");
}

/** One sentence of the list, with the reading of each of its claims, or with none, why it needs none or the rows that quote it. */
export function sentenceLines(sentence: Omit<ListedSentence, "likeness" | "rule">, read: (claim: FiledClaim) => string): string {
  const { anchor, text, claims, noise, rows } = sentence;
  const first = new Map(rows.map((cite) => [cite.row, cite]));
  return [
    `${anchor}${needsClaim(sentence) ? " NO CLAIM" : ""}`,
    `    ${text.replace(/\s+/g, " ")}`,
    ...claims.map((filed) => `    - (${filed.file}) ${read(filed)}`),
    ...(claims.length || noise === undefined ? [] : [`    noise: ${noise}`]),
    ...(needsClaim(sentence) ? [...first.values()].map(rowLine) : []),
  ].join("\n");
}

/** A claim's quote with the form tags its section gives the same spans; as it is when the section does not hold it, which {@link quoteProblem} reports. */
function tagsOf({ anchor, quote }: Cite, readPage: (page: string) => string | undefined): string {
  const { page, id } = splitAnchor(anchor);
  const markdown = readPage(page);
  const section = markdown === undefined ? undefined : pageSections(page, markdown).anchors.get(id);
  return (section && taggedQuote(markdown!.slice(section.offset, section.end), quote)) ?? quote;
}

/** `--tag-claims`: gives the quote of each claim the form tags of its page, and says how many it changed. */
export function tagClaims(files: readonly GrammarFile[], readPage: (page: string) => string | undefined): void {
  let changed = 0;
  for (const { file } of files.filter(({ claims }) => claims?.length)) {
    const path = join(REPO_ROOT, file);
    const text = readFileSync(path, "utf8");
    const out = withClaimQuotes(file, text, (anchor, quote) => tagsOf({ anchor, quote }, readPage));
    if (out.changed) writeFileSync(path, out.source);
    changed += out.changed;
  }
  console.log(`grammar-rows --tag-claims: ${changed} quote(s) changed`);
}

/** Something `--check` fails on: what it is and how to mend it, and a line for each case. */
export type ClaimFindings = { title: string; lines: string[] };

/**
 * What `--check` says of the claims of `files`: the quotes that are no whole sentence, and on the pages they list as
 * claimed, each rule sentence with neither a claim nor a `noise` verdict, as `--claims` prints it. `sources` are all the
 * grammar files, whose rows and claims a page's sentences are matched with.
 */
export function claimFindings(files: readonly GrammarFile[], sources: readonly GrammarFile[], readPage: (page: string) => string | undefined): ClaimFindings[] {
  const quoteLines = claimsOf(files).flatMap(({ file, claim }) => {
    const problem = quoteProblem(claim.cite, readPage);
    return problem ? [`${file} ${problem}`] : [];
  });
  const tagLines = claimsOf(files).flatMap(({ file, claim: { cite } }) => (tagsOf(cite, readPage) === cite.quote ? [] : [`${file} ${cite.anchor}: "${cite.quote}"`]));
  const pages = files.flatMap(({ file, claimedPages = [] }) => claimedPages.map((page) => ({ file, page })));
  const sentences = pages.length ? sentencesOf(sources, claimsOf(sources)) : undefined;
  const unclaimed = pages.flatMap(({ file, page }) => {
    const markdown = readPage(page);
    if (markdown === undefined) return [`${file} lists ${page}, which is no page`];
    // A sentence that needs a claim has none to read.
    return sentences!(page, markdown).filter(lacksClaim).map((s) => sentenceLines(s, () => ""));
  });
  return [
    { title: "claims whose quote is wrong (quote whole sentences of the section, and check that the claim still says what they do):", lines: quoteLines },
    { title: "claims whose quote has not the form tags of its page (write them with `npm run grammar-rows -- --tag-claims`):", lines: tagLines },
    { title: "rule sentences of a claimed page with no claim (write one in the file whose rows cite the section, or give a `noise` verdict when it states no rule: docs/meta/grammar-tables.md#claimed-pages):", lines: unclaimed },
  ];
}

/** What `--check` says of the stamps: one line for each sentence or group nobody has compared as it stands, and for each stamp of one that is gone. */
export function stampLines(claims: readonly FiledClaim[]): string[] {
  const { unconfirmed, stale } = stampState(comparedNow(claims), readStamps());
  return [...unconfirmed.map(({ of, says }) => `${of}: "${says}…" is not compared as it stands`), ...stale.map(({ of, says }) => `${of}: the stamp of "${says}…" is of what is no longer there`)];
}

/**
 * The stamps once what a brief lists is confirmed, as `confirmed` gives them for targets: `changed` is what stands no
 * longer as the brief had it, which gets no stamp, and neither does a sentence of the same section the brief left out.
 */
export function confirmedAsBriefed(now: readonly Compared[], stamps: readonly ClaimStamp[], briefed: readonly Briefed[], by: StampBy, date: string): { stamps: ClaimStamp[]; confirmed: Compared[]; changed: Briefed[] } {
  const key = ({ of, hash }: { of: string; hash: string }): string => `${of} ${hash}`;
  const live = new Set(now.map(key));
  const listed = new Set(briefed.map(key));
  const all = confirmed(now, stamps, briefed.filter((item) => live.has(key(item))).map(({ of }) => of), by, date);
  const unread = new Set(all.confirmed.map(key)).difference(listed);
  return { stamps: all.stamps.filter((s) => !unread.has(key(s))), confirmed: all.confirmed.filter((c) => listed.has(key(c))), changed: briefed.filter((item) => !live.has(key(item))) };
}

/** `--confirm-claims`: prints what is new or changed of the pages, sections or groups named, or of what a brief lists, each claim in plain English, and stamps it. */
export function confirmClaims(claims: readonly FiledClaim[], targets: readonly string[] | { briefed: readonly Briefed[] }, by: StampBy, date: string, read: (claim: FiledClaim) => string): void {
  const now = comparedNow(claims);
  const { stamps, confirmed: fresh, changed } = "briefed" in targets ? confirmedAsBriefed(now, readStamps(), targets.briefed, by, date) : { ...confirmed(now, readStamps(), targets, by, date), changed: [] };
  const shown = ({ of, says, claims: own }: Compared): string => [`${of}: ${own.length ? stripFormTags(own[0]!.claim.cite.quote) : says}`, ...own.map((filed) => `    - ${read(filed)}`)].join("\n");
  for (const compared of fresh) console.log(shown(compared));
  writeFileSync(join(REPO_ROOT, STAMPS_FILE), stampsText(stamps));
  for (const { of, says } of changed) console.log(`not stamped, changed since the brief: ${of}: "${says}…"`);
  console.log(`grammar-rows --confirm-claims: ${fresh.length} sentence(s) or group(s) stamped by ${by}${changed.length ? `, ${changed.length} changed since the brief and not stamped` : ""}`);
}
