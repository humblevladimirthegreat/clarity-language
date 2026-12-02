/**
 * Grounds links for the realizer (evidentiality.md#evidence-clause, causation.md#if, dependents.md#hinges): `blarl` makes
 * the next sentence the content of the frame or time hinge that hosts it. The hosting word writes its `blarl`, and
 * reading the realized sentence before its realized next sentence ties the two again, so the link writes no word.
 */
import { linkEntry } from "./entries.js";

/** A grounds link: made again by the hosted `blarl` its frame or time hinge writes. */
export const GROUNDS_LINKS = linkEntry(["grounds"], () => true);
