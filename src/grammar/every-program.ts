// The solver rules every program gets, which belong to no construction (cites on solver-encoding.md).
//
// `everyProgram` is the generic block in the order the solver writes it (`GENERIC` in src/interpret/translate.ts),
// one row per rule; the block's comment lines are not rows, nor a rule's `fired` / `used` twins, which follow
// from the row's `trace` id, head and body. A `.to` row is the same rule with the seventh argument `X` (a pair
// reach's `to(X)`). The pilot's pair exceptions sit in the owning family's file (holder.ts), not here.
import type { GrammarFileWith } from "./types.js";

export const grammar: GrammarFileWith<"everyProgram"> = {
  file: "src/grammar/every-program.ts",
  everyProgram: [
    {
      id: "clash",
      rule: { head: "clash(P)", body: ["holds(P)", "holds(neg(P))", "not apart(P, P)"], kind: "clash" },
      noTruth: "No sentence says that two claims cannot both hold: it is what the count finds when no world makes a statement true.",
      cite: { anchor: "solver-encoding.md#the-generic-rules", quote: "A claim clashes with its own denial: `clash(P) :- holds(P), holds(neg(P)), not apart(P, P).`" },
      table: {
        row: 3,
        title: "A clash: a claim and its denial",
        keys: "(generic, over rows 1 and 2)",
        anchors: "`joins.md#negation-u`",
        program: "`clash(P) :- holds(P), holds(neg(P)), not apart(P, P).` and, where the terms differ but fit, `clash(Q) :- holds(neg(Q)), holds(P), fits(Q, P), not apart(Q, P).`; `apart` is row 100's, for a claim and a denial of two times, and row 38's, for *always* within a stretch of time",
      },
    },
    {
      id: "clash.fits",
      rule: { head: "clash(Q)", body: ["holds(neg(Q))", "holds(P)", "fits(Q, P)", "not apart(Q, P)"], kind: "clash" },
      noTruth: "No sentence says that two claims cannot both hold: it is what the count finds when no world makes a statement true.",
      cite: { anchor: "solver-encoding.md#the-generic-rules", quote: "The denial of Q clashes with a claim that says at least Q: `clash(Q) :- holds(neg(Q)), holds(P), fits(Q, P), not apart(Q, P).`" },
      table: {
        row: 3,
        title: "A clash: a claim and its denial",
        keys: "(generic, over rows 1 and 2)",
        anchors: "`joins.md#negation-u`",
        program: "`clash(P) :- holds(P), holds(neg(P)), not apart(P, P).` and, where the terms differ but fit, `clash(Q) :- holds(neg(Q)), holds(P), fits(Q, P), not apart(Q, P).`; `apart` is row 100's, for a claim and a denial of two times, and row 38's, for *always* within a stretch of time",
      },
    },
    {
      id: "widen",
      rule: { head: "holds(isa(X, H))", body: ["holds(isa(X, C))", "head(C, H)", "switch(widen)"], kind: "holds", trace: "widen" },
      cite: { anchor: "solver-encoding.md#the-generic-rules", quote: "With the `widen` switch, whatever is of a kind is of the kind that its last root names: `holds(isa(X, H)) :- holds(isa(X, C)), head(C, H), switch(widen).`" },
    },
    {
      id: "closed",
      rule: { head: "holds(neg(P))", body: ["candidate(P)", "not holds(P)", "switch(closed)"], kind: "holds" },
      cite: { anchor: "solver-encoding.md#the-generic-rules", quote: "With the `closed` switch, a candidate that does not hold is denied: `holds(neg(P)) :- candidate(P), not holds(P), switch(closed).`" },
    },
    {
      id: "view.clash",
      rule: { head: "clash(view(H, P))", body: ["holds(view(H, P))", "holds(view(H, neg(P)))", "not apart(view(H, P), view(H, P))"], kind: "clash" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "One holder's views clash through the generic rules, wrapped: `clash(view(H, P)) :- holds(view(H, P)), holds(view(H, neg(P))), not apart(view(H, P), view(H, P)).` and its `fits` form; two holders differ in `H` and never clash, and a view never clashes with your claim (`src/interpret/solve.test.ts`)." },
    },
    {
      id: "view.clash.fits",
      rule: { head: "clash(view(H, Q))", body: ["holds(view(H, neg(Q)))", "holds(view(H, P))", "fits(Q, P)", "not apart(view(H, Q), view(H, P))"], kind: "clash" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "One holder's views clash through the generic rules, wrapped: `clash(view(H, P)) :- holds(view(H, P)), holds(view(H, neg(P))), not apart(view(H, P), view(H, P)).` and its `fits` form; two holders differ in `H` and never clash, and a view never clashes with your claim (`src/interpret/solve.test.ts`)." },
    },
    {
      id: "rank.clash",
      rule: { head: "clash(more(S, B, A))", body: ["holds(more(S, A, B))", "holds(more(S, B, A))"], kind: "clash" },
      cite: { anchor: "solver.md#translation-table", quote: "A rank one way and the other clash: `clash(more(S, B, A)) :- holds(more(S, A, B)), holds(more(S, B, A)).`" },
    },
    {
      id: "tie.clash",
      rule: { head: "clash(tie(S, A, B, concrete))", body: ["holds(tie(S, A, B, concrete))", "holds(more(S, A, B))"], kind: "clash" },
      cite: { anchor: "solver.md#translation-table", quote: "Only a closed tie clashes with a rank of its two members: `clash(tie(S, A, B, concrete)) :- holds(tie(S, A, B, concrete)), holds(more(S, A, B)).`" },
    },
    {
      id: "place.clash",
      rule: { head: "clash(place(S, A, M))", body: ["holds(place(S, A, N))", "holds(place(S, A, M))", "N != M"], kind: "clash" },
      cite: { anchor: "solver.md#translation-table", quote: "One member holds one place per scale, and a place below the top denies the top: `clash(place(S, A, M)) :- holds(place(S, A, N)), holds(place(S, A, M)), N != M.` and `holds(neg(most(S, A))) :- holds(place(S, A, N)), N != rk(1).`" },
    },
    {
      id: "place",
      rule: { head: "holds(neg(most(S, A)))", body: ["holds(place(S, A, N))", "N != rk(1)"], kind: "holds", trace: "place" },
      cite: { anchor: "solver.md#translation-table", quote: "One member holds one place per scale, and a place below the top denies the top: `clash(place(S, A, M)) :- holds(place(S, A, N)), holds(place(S, A, M)), N != M.` and `holds(neg(most(S, A))) :- holds(place(S, A, N)), N != rk(1).`" },
    },
    {
      id: "say.clash.open",
      rule: { head: "clash(say(W, P, R, close, E, T))", body: ["holds(say(W, P, R, open, E, T))", "holds(say(W, P, R, close, E, T))"], kind: "clash" },
      cite: [
        { anchor: "solver.md#holders-and-say-words", quote: "Same `Who`, `Part`, `Reach`, `Ending` and a fitting act, with answers `open` (allow) and `close` (forbid), or `back` (require) and `close`: `clash(say(W, P, R, close, E, T)) :- holds(say(W, P, R, open, E, T)), holds(say(W, P, R, close, E, T)).`, the `back` line, and the `fits` forms." },
        { anchor: "permission-consent.md#say-reach", quote: "Two say words about the same act contradict each other only when one allows or requires it and the other forbids it, and they share everything else: the same source (the same \`bl-\` word, or none), whose say, reach, and ending." },
      ],
    },
    {
      id: "say.clash.back",
      rule: { head: "clash(say(W, P, R, close, E, T))", body: ["holds(say(W, P, R, back, E, T))", "holds(say(W, P, R, close, E, T))"], kind: "clash" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "Same `Who`, `Part`, `Reach`, `Ending` and a fitting act, with answers `open` (allow) and `close` (forbid), or `back` (require) and `close`: `clash(say(W, P, R, close, E, T)) :- holds(say(W, P, R, open, E, T)), holds(say(W, P, R, close, E, T)).`, the `back` line, and the `fits` forms." },
    },
    {
      id: "say.clash.open.fits",
      rule: { head: "clash(say(W, P, R, close, E, Q))", body: ["holds(say(W, P, R, open, E, T))", "holds(say(W, P, R, close, E, Q))", "fits(Q, T)"], kind: "clash" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "Same `Who`, `Part`, `Reach`, `Ending` and a fitting act, with answers `open` (allow) and `close` (forbid), or `back` (require) and `close`: `clash(say(W, P, R, close, E, T)) :- holds(say(W, P, R, open, E, T)), holds(say(W, P, R, close, E, T)).`, the `back` line, and the `fits` forms." },
    },
    {
      id: "say.clash.back.fits",
      rule: { head: "clash(say(W, P, R, close, E, Q))", body: ["holds(say(W, P, R, back, E, T))", "holds(say(W, P, R, close, E, Q))", "fits(Q, T)"], kind: "clash" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "Same `Who`, `Part`, `Reach`, `Ending` and a fitting act, with answers `open` (allow) and `close` (forbid), or `back` (require) and `close`: `clash(say(W, P, R, close, E, T)) :- holds(say(W, P, R, open, E, T)), holds(say(W, P, R, close, E, T)).`, the `back` line, and the `fits` forms." },
    },
    {
      id: "say.clash.open.to",
      rule: { head: "clash(say(W, P, R, close, E, T, X))", body: ["holds(say(W, P, R, open, E, T, X))", "holds(say(W, P, R, close, E, T, X))"], kind: "clash" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "Pair reach `e` on `z` / `d` / `b` keeps its `bl-` word as a seventh argument, `to(X)`." },
    },
    {
      id: "say.clash.back.to",
      rule: { head: "clash(say(W, P, R, close, E, T, X))", body: ["holds(say(W, P, R, back, E, T, X))", "holds(say(W, P, R, close, E, T, X))"], kind: "clash" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "Pair reach `e` on `z` / `d` / `b` keeps its `bl-` word as a seventh argument, `to(X)`." },
    },
    {
      id: "say.clash.open.fits.to",
      rule: { head: "clash(say(W, P, R, close, E, Q, X))", body: ["holds(say(W, P, R, open, E, T, X))", "holds(say(W, P, R, close, E, Q, X))", "fits(Q, T)"], kind: "clash" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "Pair reach `e` on `z` / `d` / `b` keeps its `bl-` word as a seventh argument, `to(X)`." },
    },
    {
      id: "say.clash.back.fits.to",
      rule: { head: "clash(say(W, P, R, close, E, Q, X))", body: ["holds(say(W, P, R, back, E, T, X))", "holds(say(W, P, R, close, E, Q, X))", "fits(Q, T)"], kind: "clash" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "Pair reach `e` on `z` / `d` / `b` keeps its `bl-` word as a seventh argument, `to(X)`." },
    },
    {
      id: "requires",
      rule: { head: "holds(say(W, P, R, open, E, T))", body: ["holds(say(W, P, R, back, E, T))"], kind: "holds", trace: "requires" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "`holds(say(W, P, R, open, E, T)) :- holds(say(W, P, R, back, E, T)).` (`fired` id `requires`)." },
    },
    {
      id: "requires.to",
      rule: { head: "holds(say(W, P, R, open, E, T, X))", body: ["holds(say(W, P, R, back, E, T, X))"], kind: "holds", trace: "requires" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "Pair reach `e` on `z` / `d` / `b` keeps its `bl-` word as a seventh argument, `to(X)`." },
    },
    {
      id: "bans",
      rule: { head: "holds(neg(say(W, P, R, open, E, T)))", body: ["holds(say(W, P, R, close, E, T))"], kind: "holds", trace: "bans" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "`holds(neg(say(W, P, R, open, E, Q))) :- holds(say(W, P, R, close, E, T)), fits(T, Q).` and the plain form, `fired` id `bans`." },
    },
    {
      id: "bans.fits",
      rule: { head: "holds(neg(say(W, P, R, open, E, Q)))", body: ["holds(say(W, P, R, close, E, T))", "fits(T, Q)"], kind: "holds", trace: "bans" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "`holds(neg(say(W, P, R, open, E, Q))) :- holds(say(W, P, R, close, E, T)), fits(T, Q).` and the plain form, `fired` id `bans`." },
    },
    {
      id: "bans.to",
      rule: { head: "holds(neg(say(W, P, R, open, E, T, X)))", body: ["holds(say(W, P, R, close, E, T, X))"], kind: "holds", trace: "bans" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "Pair reach `e` on `z` / `d` / `b` keeps its `bl-` word as a seventh argument, `to(X)`." },
    },
    {
      id: "bans.fits.to",
      rule: { head: "holds(neg(say(W, P, R, open, E, Q, X)))", body: ["holds(say(W, P, R, close, E, T, X))", "fits(T, Q)"], kind: "holds", trace: "bans" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "Pair reach `e` on `z` / `d` / `b` keeps its `bl-` word as a seventh argument, `to(X)`." },
    },
    {
      id: "against",
      rule: { head: "holds(against(T, say(W, P, R, close, E)))", body: ["holds(T)", "holds(say(W, P, R, close, E, T))"], kind: "holds", trace: "against" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "`holds(against(T, say(W, P, R, close, E))) :- holds(T), holds(say(W, P, R, close, E, T)).` (`fired` id `against`): never a clash." },
    },
    {
      id: "against.fits",
      rule: { head: "holds(against(T, say(W, P, R, close, E)))", body: ["holds(T)", "holds(say(W, P, R, close, E, Q))", "fits(Q, T)"], kind: "holds", trace: "against" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "against.to",
      rule: { head: "holds(against(T, say(W, P, R, close, E, X)))", body: ["holds(T)", "holds(say(W, P, R, close, E, T, X))"], kind: "holds", trace: "against" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "Pair reach `e` on `z` / `d` / `b` keeps its `bl-` word as a seventh argument, `to(X)`." },
    },
    {
      id: "against.fits.to",
      rule: { head: "holds(against(T, say(W, P, R, close, E, X)))", body: ["holds(T)", "holds(say(W, P, R, close, E, Q, X))", "fits(Q, T)"], kind: "holds", trace: "against" },
      cite: { anchor: "solver.md#holders-and-say-words", quote: "Pair reach `e` on `z` / `d` / `b` keeps its `bl-` word as a seventh argument, `to(X)`." },
    },
    {
      id: "say.at",
      rule: { head: "sayAt(s(I, say(W, P, R, A, E, T)), W, k(P, R), A, E, T)", body: ["fired(I, say(W, P, R, A, E, T))", "on(I)"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.at.to",
      rule: { head: "sayAt(s(I, say(W, P, R, A, E, T, X)), W, k(P, R, X), A, E, T)", body: ["fired(I, say(W, P, R, A, E, T, X))", "on(I)"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.stops",
      rule: { head: "stops(J, W, k(P, R), A, E, T)", body: ["fired(J, nolonger(say(W, P, R, A, E, T)))", "on(J)"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.stops.to",
      rule: { head: "stops(J, W, k(P, R, X), A, E, T)", body: ["fired(J, nolonger(say(W, P, R, A, E, T, X)))", "on(J)"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.withdrawn.ban",
      rule: { head: "withdrawn(s(I, S), J)", body: ["sayAt(s(I, S), W, K, close, E, T)", "sayAt(s(J, Q), W, K, B, E, T)", "later(J, I)", "B != close", "B != front"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.withdrawn.grant",
      rule: { head: "withdrawn(s(I, S), J)", body: ["sayAt(s(I, S), W, K, A, E, T)", "sayAt(s(J, Q), W, K, close, E, T)", "later(J, I)", "A != close", "A != front"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.withdrawn.nolonger",
      rule: { head: "withdrawn(s(I, S), J)", body: ["sayAt(s(I, S), W, K, A, E, T)", "stops(J, W, K, A, E, T)", "later(J, I)"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.lifted",
      rule: { head: "lifted(I)", body: ["withdrawn(I, J)"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.live",
      rule: { head: "live(I, W, A, E)", body: ["sayAt(I, W, K, A, E, T)", "ask(T)", "not lifted(I)"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.stated.concrete",
      rule: { head: "stated(I)", body: ["live(I, W, A, concrete)"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.stated.abstract",
      rule: { head: "stated(I)", body: ["live(I, W, A, abstract)"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.anyStated",
      rule: { head: "anyStated", body: ["stated(I)"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.cand.stated",
      rule: { head: "cand(I, W, A)", body: ["live(I, W, A, E)", "stated(I)"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.cand.tacit",
      rule: { head: "cand(I, W, A)", body: ["live(I, W, A, resume)", "not anyStated"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.beats.ban",
      rule: { head: "beats(J, I, ban)", body: ["cand(J, V, close)", "cand(I, W, A)", "A != close", "A != back"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.beats.rule.ban",
      rule: { head: "beats(J, I, rules)", body: ["cand(J, rules, close)", "cand(I, W, back)", "W != rules"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.beats.rule.require",
      rule: { head: "beats(J, I, rules)", body: ["cand(J, rules, back)", "cand(I, W, close)", "W != rules"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.beats.ban.require",
      rule: { head: "beats(J, I, ban)", body: ["cand(J, V, close)", "cand(I, W, back)", "V != rules", "W != rules"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.beaten",
      rule: { head: "beaten(I)", body: ["beats(J, I, X)"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
    {
      id: "say.holds",
      rule: { head: "sayHolds(I)", body: ["cand(I, W, A)", "not beaten(I)"], kind: "marker" },
      cite: { anchor: "solver.md#holders-and-say-words" },
    },
  ],
};
