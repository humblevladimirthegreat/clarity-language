// The stamps of the claims (grammar-tables.md#claims-stamps): one line of data/claim-stamps.csv for each claimed sentence
// and each word group, that says who last compared it and on which day. A sentence's hash is of its words and its claims,
// and a group's of its phrases, its places and its slots, so a changed one fails until someone compares it again
// (`stampFindings`) and confirms it (`confirmed`). No hash holds the words tried, so a new root changes none.
import { createHash } from "node:crypto";

import { invariant } from "../assert.js";
import { parseCsv, serializeCsv } from "../csv.js";
import { normalizeQuote } from "./check.js";
import { bySentence, type FiledClaim } from "./claims.js";
import type { StampBy } from "./stamp.js";
import { WORD_GROUPS } from "./word-groups.js";

/** What each stamp line holds: `of` is a sentence's anchor or `group:ID`, and `says` how the sentence or the group's phrases begin, for whoever reads the file. */
const COLUMNS = ["of", "hash", "by", "date", "says"] as const;
export type ClaimStamp = Record<(typeof COLUMNS)[number], string>;

/** Something that is compared: a sentence with its claims, or a group. */
export type Compared = { of: string; hash: string; says: string; claims: FiledClaim[] };

const hash = (value: unknown): string => createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 12);

/** How much of a sentence a stamp shows. */
const SAYS = 60;

/** Every sentence that has a claim, and every word group, as they stand. */
export function comparedNow(claims: readonly FiledClaim[], groups: Record<string, { phrases: readonly string[] }> = WORD_GROUPS): Compared[] {
  const sentences = bySentence(claims).map((own): Compared => {
    const { anchor, quote } = own[0]!.claim.cite;
    return { of: anchor, hash: hash([normalizeQuote(quote), own.map(({ claim: { cite: _, ...said } }) => said)]), says: quote.replace(/\s+/g, " ").slice(0, SAYS), claims: own };
  });
  return [...Object.entries(groups).map(([id, group]): Compared => ({ of: `group:${id}`, hash: hash(group), says: group.phrases.join(", ").slice(0, SAYS), claims: [] })), ...sentences];
}

/** The stamps of a file's text. */
export const parseStamps = (text: string, file: string): ClaimStamp[] => parseCsv(text, file, { requireCols: [...COLUMNS] }).rows as ClaimStamp[];

/** The file's text for a list of stamps, sorted by what each is of, so that two branches' new lines rarely meet. */
export const stampsText = (stamps: readonly ClaimStamp[]): string => serializeCsv(COLUMNS, [...stamps].sort((a, b) => (a.of === b.of ? (a.hash < b.hash ? -1 : 1) : a.of < b.of ? -1 : 1)));

const key = ({ of, hash }: { of: string; hash: string }): string => `${of} ${hash}`;

/** What is not confirmed as it stands, and the stamps of what is gone or changed. */
export function stampState(now: readonly Compared[], stamps: readonly ClaimStamp[]): { unconfirmed: Compared[]; stale: ClaimStamp[] } {
  const kept = new Set(stamps.map(key));
  const live = new Set(now.map(key));
  return { unconfirmed: now.filter((c) => !kept.has(key(c))), stale: stamps.filter((s) => !live.has(key(s))) };
}

/** The stamps once what `targets` names is confirmed: `PAGE`, `PAGE#ID` or `group:ID`. Throws on a target nothing is of. A stale stamp of a target goes. */
export function confirmed(now: readonly Compared[], stamps: readonly ClaimStamp[], targets: readonly string[], by: StampBy, date: string): { stamps: ClaimStamp[]; confirmed: Compared[] } {
  const hits = (target: string, of: string): boolean => of === target || of.startsWith(`${target}#`);
  for (const target of targets) invariant(now.some((c) => hits(target, c.of)) || stamps.some((s) => hits(target, s.of)), `no claimed sentence and no word group is of ${target}`);
  const named = ({ of }: { of: string }): boolean => targets.some((target) => hits(target, of));
  const { unconfirmed, stale } = stampState(now, stamps);
  const fresh = unconfirmed.filter(named);
  const gone = new Set(stale.filter(named).map(key));
  return { stamps: [...stamps.filter((s) => !gone.has(key(s))), ...fresh.map(({ of, hash, says }) => ({ of, hash, by, date, says }))], confirmed: fresh };
}
