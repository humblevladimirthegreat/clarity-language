/**
 * The code a person approves a plan by (docs/meta/plan-executor.md#approval): made from the plan's text alone, so that a
 * changed word asks for a new approval. Browser-safe: Web Crypto makes the digest, so a code is a promise.
 */
import { digest } from "../knowledge/hash.js";

/** The code's length in hex digits: long enough that trying texts until one has the same code takes years. */
const DIGITS = 16;

/** What an opaque span holds is kept as it is; outside one, spacing and capitals say nothing. */
const SPAN = /(<[^>]*>)/;

/** A plan's Ageben with one spacing, in lowercase, and closed by a period. */
export function plainText(text: string): string {
  const plain = text
    .split(SPAN)
    .map((part, i) => (i % 2 ? part : part.toLowerCase().replace(/([{}.])/g, " $1 ").replace(/\s+/g, " ").replace(/ \./g, ".")))
    .join("")
    .trim();
  return plain.endsWith(".") ? plain : `${plain}.`;
}

export const approvalCode = async (text: string): Promise<string> => (await digest(plainText(text))).slice(0, DIGITS);
