/**
 * Ranges and in-clause hooks for the realizer: a range (ranges.md#ranges) or an in-clause hook
 * (in-clause-hooks.md#in-clause) sits between two phrases of one kind, right after the part whose letter its hosted
 * phrase shares (`values.part`). Its label is written from the reader's `values.series` and `values.ending`. A
 * same-role word (same-role-words.md#same-role-words) stands in the same place, labelled by its own sense.
 */
import { ENDING } from "../parse/ending-jobs.js";
import type { MeaningDetail } from "./meaning.js";
import { codeInventory, hookCodeKeyed } from "../parse/word-codes.js";
import { Unrealized } from "./gaps.js";
import { detailsAt, hookWord, hostedOf, inClauseLabels, spanLabels, titledHookWord, type DetailContext, type PlacedDetails } from "./details.js";
import { detailEntry } from "./entries.js";
import { roleCode, type RoleJob } from "../parse/role-jobs.js";

/**
 * A same-role word's detail (same-role-words.md#same-role-words): *before*, *after* and *while* under the same-role
 * word's key, *like* under its relation's own.
 */
export const isSameRole = (detail: MeaningDetail): boolean => detail.key === "lexReading:sameRole" || detail.key === "overlay:likeness:cite";

/**
 * The `range` and `hook` detail realizer (details.ts): a span hook (`hookJob:span`) or an in-clause hook
 * (`hookJob:clause`) and its hosted phrase, attached after its part; and a same-role word with its B, which the `time`
 * and `likeness` realizers hand over ({@link isSameRole}). Other range keys (`reading:fromTo`) have no rule here.
 */
export function rangeDetail(detail: MeaningDetail, out: PlacedDetails, context: DetailContext): boolean {
  if (detail.key !== "hookJob:span" && detail.key !== "hookJob:clause" && !isSameRole(detail)) return false;
  // A span hook with no second end of its own (`zazozon gadamul aol guzemel`): the `/ɡ/` word after it is the clause's
  // predicate (the row `hookJob.span`: "No second number is read as the clause's predicate"), so the hook goes right
  // before it, with the adverbs before the verb, which a verbless clause's predicate stands for. On -n it names the
  // whole clause from the part the reader's `titleLeft` names (`NAME[[z-Azozon | g-tired] | taking-turns | g-sleepy]`),
  // its label carrying no `.named` of its own, as a titled hook's (`titledHookWord`); the body writes the name (claim.ts).
  if (detail.key === "hookJob:span" && !detail.hosted && !detail.content && detail.values["part"] === undefined) {
    const titled = detail.values["ending"] === ENDING.named;
    if (titled) {
      const left = detail.values["titleLeft"];
      if (!left) throw new Unrealized("noRule", "a span hook on -n that names a whole clause with no titled part before it");
      if (out.clauseName !== undefined) throw new Unrealized("noRule", "two span hooks on -n that each name the whole clause");
      out.clauseName = roleCode(left as RoleJob);
    }
    out.before.push((titled ? titledHookWord : hookWord)(detail, spanLabels(codeInventory()), context));
    return true;
  }
  const job = detail.values["part"];
  const hosted = hostedOf(detail);
  if (!job) throw new Unrealized("missingValue", `${detail.key} with no part in the view`);
  const part = roleCode(job as RoleJob);
  // Right after the first phrase (`afterFirstPhrase`), as the row of its job places it.
  const pieces = detailsAt(out, detail.key === "hookJob:span" ? "hookJob.span" : "hookJob.clause", part);
  // A same-role hook on -n makes the whole `A HOOK B` phrase a name (in-clause-hooks.md#in-clause), which carries the -n;
  // so does a range hook on -n, which names the range as a whole (ranges.md#ranges: `NAME[z-Azozon | through | z-Ahelan]`).
  const named = (detail.key === "hookJob:clause" || detail.key === "hookJob:span") && detail.values["ending"] === ENDING.named && !detail.values["gloss"];
  if (named) out.named.add(part);
  const table = detail.key === "hookJob:span" ? spanLabels(codeInventory()) : hookCodeKeyed(inClauseLabels(context.inventory), context.inventory);
  const word = (named ? titledHookWord : hookWord)(detail, table, context);
  pieces.push(word, context.phrase(hosted, part, context.endingOf(hosted)));
  return true;
}

/** Ranges and in-clause hooks among the claim's details. */
export const RANGE_DETAILS = detailEntry(["range", "hook"], rangeDetail);
