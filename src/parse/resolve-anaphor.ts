/** Binding a resume (**-r**) to its antecedent: the latest earlier word that matches (pronouns.md#resume-r). */

import { type Antecedent, type Ctx, holderRoots } from "./resolve.js";
import { wholeStem } from "../forms/word-reads.js";
import type { LexWord, Pos } from "./types.js";
import { ENDING } from "./ending-jobs.js";
import { ROLE } from "./role-jobs.js";

/** The word of the latest antecedent that passes `pred`, or undefined when none does. */
export function bindLatest(antecedents: Antecedent[], pred: (item: Antecedent) => boolean): LexWord | undefined {
  for (let i = antecedents.length - 1; i >= 0; i--) {
    const item = antecedents[i]!;
    if (pred(item)) return item.word;
  }
  return undefined;
}

/** A word's kind for a resume: the noun roles `/z/`, `/d/`, `/b/` are one kind; every other role letter is its own. */
function resumeKind(pos: Pos | undefined): string | undefined {
  return pos === ROLE.subject || pos === ROLE.object || pos === ROLE.extraNoun ? "noun" : pos;
}

/**
 * A resume binds the most recent word with its stem and its own kind, else the most recent of any kind (a recast);
 * a `-rl` / `-rm` pin narrows both (resume-sense.md#resume-sense, resume-sense.md#resuming-in-a-different-role).
 */
export function bindContent(ctx: Ctx, pronoun: LexWord): void {
  const holder = holderRoots(pronoun);
  const stem = holder.length > 0 ? holder.join("x") : wholeStem(pronoun, ctx.inventory);
  const sense = pronoun.resumeSense;
  const matches = (item: Antecedent) => item.kind === "content" && item.stem === stem && (!sense || item.sense === sense);
  const kind = resumeKind(pronoun.pos);
  const antecedent =
    bindLatest(ctx.antecedents, (item) => matches(item) && resumeKind(item.word.pos) === kind) ?? bindLatest(ctx.antecedents, matches);
  // A name has no sense to pin: a pin that finds no word of its sense, with a name of its stem in reach, binds nothing
  // and is no sentence (the row `resumeSenseName`, pronouns/resume.ts).
  const named = (item: Antecedent) => item.kind === "content" && item.stem === stem && item.word.ending === ENDING.named;
  const pinnedName = Boolean(sense) && !antecedent && Boolean(bindLatest(ctx.antecedents, named));
  ctx.anaphors.push({ pronoun, kind: "content", antecedent, ...(pinnedName ? { pinnedName: true as const } : {}) });
}
