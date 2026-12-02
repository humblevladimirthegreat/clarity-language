import { type Antecedent, type Ctx, holderRoots, wholeStem } from "./resolve.js";
import type { LexWord } from "./types.js";

export function bindLatest(antecedents: Antecedent[], pred: (item: Antecedent) => boolean): LexWord | undefined {
  for (let i = antecedents.length - 1; i >= 0; i--) {
    const item = antecedents[i]!;
    if (pred(item)) return item.word;
  }
  return undefined;
}

export function bindContent(ctx: Ctx, pronoun: LexWord): void {
  const holder = holderRoots(pronoun);
  const stem = holder.length > 0 ? holder.join("x") : wholeStem(pronoun);
  const sense = pronoun.resumeSense;
  const antecedent = bindLatest(
    ctx.antecedents,
    (item) => item.kind === "content" && item.stem === stem && (!sense || item.sense === sense),
  );
  ctx.anaphors.push({ pronoun, kind: "content", antecedent });
}
