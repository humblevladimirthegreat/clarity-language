// The solver rules every program gets, which belong to no construction (cites on solver.md).
//
// `everyProgram` is the generic block in the order the solver writes it (`GENERIC` in src/interpret/translate.ts),
// one row per rule; a rule's `fired` / `used` twins and the block's comment lines are not rows. A `.to` row is the
// same rule with the seventh argument `X` (a pair reach's `to(X)`). `pairExceptions` holds the pairs among the pilot's
// families whose rules the wraps do not compose (`m3-solver.md` § Pair rows).
import type { GrammarFile } from "./types.js";

export const grammar = {
  page: "solver.md",
  file: "src/grammar/every-program.ts",
  everyProgram: [
    {
      id: "clash",
      rule: { head: "clash(P)", body: ["holds(P)", "holds(neg(P))"], kind: "clash" },
      cite: { anchor: "#encoding", quote: "clash(P) :- holds(P), holds(neg(P))." },
    },
    {
      id: "clash.fits",
      rule: { head: "clash(Q)", body: ["holds(neg(Q))", "holds(P)", "fits(Q, P)"], kind: "clash" },
      cite: { anchor: "#encoding", quote: "clash(Q) :- holds(neg(Q)), holds(P), fits(Q, P)." },
    },
    {
      id: "widen",
      rule: { head: "holds(isa(X, H))", body: ["holds(isa(X, C))", "head(C, H)", "switch(widen)"], kind: "holds" },
      cite: { anchor: "#encoding", quote: "holds(isa(X, H)) :- holds(isa(X, C)), head(C, H), switch(widen)." },
    },
    {
      id: "closed",
      rule: { head: "holds(neg(P))", body: ["candidate(P)", "not holds(P)", "switch(closed)"], kind: "holds" },
      cite: { anchor: "#encoding", quote: "holds(neg(P)) :- candidate(P), not holds(P), switch(closed)." },
    },
    {
      id: "view.clash",
      rule: { head: "clash(view(H, P))", body: ["holds(view(H, P))", "holds(view(H, neg(P)))"], kind: "clash" },
      cite: { anchor: "#holders-and-say-words", quote: "clash(view(H, P)) :- holds(view(H, P)), holds(view(H, neg(P)))." },
    },
    {
      id: "view.clash.fits",
      rule: { head: "clash(view(H, Q))", body: ["holds(view(H, neg(Q)))", "holds(view(H, P))", "fits(Q, P)"], kind: "clash" },
      cite: { anchor: "#holders-and-say-words", quote: "and its `fits` form" },
    },
    {
      id: "rank.clash",
      rule: { head: "clash(more(S, B, A))", body: ["holds(more(S, A, B))", "holds(more(S, B, A))"], kind: "clash" },
      cite: { anchor: "#translation-table", quote: "clash(more(S, B, A)) :- holds(more(S, A, B)), holds(more(S, B, A))." },
    },
    {
      id: "tie.clash",
      rule: { head: "clash(tie(S, A, B, l))", body: ["holds(tie(S, A, B, l))", "holds(more(S, A, B))"], kind: "clash" },
      cite: { anchor: "#translation-table", quote: "clash(tie(S, A, B, l)) :- holds(tie(S, A, B, l)), holds(more(S, A, B))." },
    },
    {
      id: "place.clash",
      rule: { head: "clash(place(S, A, M))", body: ["holds(place(S, A, N))", "holds(place(S, A, M))", "N != M"], kind: "clash" },
      cite: { anchor: "#translation-table", quote: "clash(place(S, A, M)) :- holds(place(S, A, N)), holds(place(S, A, M)), N != M." },
    },
    {
      id: "place",
      rule: { head: "holds(neg(most(S, A)))", body: ["holds(place(S, A, N))", "N != rk(1)"], kind: "holds" },
      cite: { anchor: "#translation-table", quote: "holds(neg(most(S, A))) :- holds(place(S, A, N)), N != rk(1)." },
    },
    {
      id: "say.clash.a",
      rule: { head: "clash(say(W, P, R, u, E, T))", body: ["holds(say(W, P, R, a, E, T))", "holds(say(W, P, R, u, E, T))"], kind: "clash" },
      cite: { anchor: "#holders-and-say-words", quote: "clash(say(W, P, R, u, E, T)) :- holds(say(W, P, R, a, E, T)), holds(say(W, P, R, u, E, T))." },
    },
    {
      id: "say.clash.o",
      rule: { head: "clash(say(W, P, R, u, E, T))", body: ["holds(say(W, P, R, o, E, T))", "holds(say(W, P, R, u, E, T))"], kind: "clash" },
      cite: { anchor: "#holders-and-say-words", quote: "the `o` line" },
    },
    {
      id: "say.clash.a.fits",
      rule: { head: "clash(say(W, P, R, u, E, Q))", body: ["holds(say(W, P, R, a, E, T))", "holds(say(W, P, R, u, E, Q))", "fits(Q, T)"], kind: "clash" },
      cite: { anchor: "#holders-and-say-words", quote: "and the `fits` forms" },
    },
    {
      id: "say.clash.o.fits",
      rule: { head: "clash(say(W, P, R, u, E, Q))", body: ["holds(say(W, P, R, o, E, T))", "holds(say(W, P, R, u, E, Q))", "fits(Q, T)"], kind: "clash" },
      cite: { anchor: "#holders-and-say-words", quote: "and the `fits` forms" },
    },
    {
      id: "say.clash.a.to",
      rule: { head: "clash(say(W, P, R, u, E, T, X))", body: ["holds(say(W, P, R, a, E, T, X))", "holds(say(W, P, R, u, E, T, X))"], kind: "clash" },
      cite: { anchor: "#holders-and-say-words", quote: "keeps its `bl-` word as a seventh argument, `to(X)`" },
    },
    {
      id: "say.clash.o.to",
      rule: { head: "clash(say(W, P, R, u, E, T, X))", body: ["holds(say(W, P, R, o, E, T, X))", "holds(say(W, P, R, u, E, T, X))"], kind: "clash" },
      cite: { anchor: "#holders-and-say-words", quote: "keeps its `bl-` word as a seventh argument, `to(X)`" },
    },
    {
      id: "say.clash.a.fits.to",
      rule: { head: "clash(say(W, P, R, u, E, Q, X))", body: ["holds(say(W, P, R, a, E, T, X))", "holds(say(W, P, R, u, E, Q, X))", "fits(Q, T)"], kind: "clash" },
      cite: { anchor: "#holders-and-say-words", quote: "keeps its `bl-` word as a seventh argument, `to(X)`" },
    },
    {
      id: "say.clash.o.fits.to",
      rule: { head: "clash(say(W, P, R, u, E, Q, X))", body: ["holds(say(W, P, R, o, E, T, X))", "holds(say(W, P, R, u, E, Q, X))", "fits(Q, T)"], kind: "clash" },
      cite: { anchor: "#holders-and-say-words", quote: "keeps its `bl-` word as a seventh argument, `to(X)`" },
    },
    {
      id: "requires",
      rule: { head: "holds(say(W, P, R, a, E, T))", body: ["holds(say(W, P, R, o, E, T))"], kind: "holds" },
      cite: { anchor: "#holders-and-say-words", quote: "holds(say(W, P, R, a, E, T)) :- holds(say(W, P, R, o, E, T))." },
    },
    {
      id: "requires.to",
      rule: { head: "holds(say(W, P, R, a, E, T, X))", body: ["holds(say(W, P, R, o, E, T, X))"], kind: "holds" },
      cite: { anchor: "#holders-and-say-words", quote: "keeps its `bl-` word as a seventh argument, `to(X)`" },
    },
    {
      id: "bans",
      rule: { head: "holds(neg(say(W, P, R, a, E, T)))", body: ["holds(say(W, P, R, u, E, T))"], kind: "holds" },
      cite: { anchor: "#holders-and-say-words", quote: "and the plain form, `fired` id `bans`" },
    },
    {
      id: "bans.fits",
      rule: { head: "holds(neg(say(W, P, R, a, E, Q)))", body: ["holds(say(W, P, R, u, E, T))", "fits(T, Q)"], kind: "holds" },
      cite: { anchor: "#holders-and-say-words", quote: "holds(neg(say(W, P, R, a, E, Q))) :- holds(say(W, P, R, u, E, T)), fits(T, Q)." },
    },
    {
      id: "bans.to",
      rule: { head: "holds(neg(say(W, P, R, a, E, T, X)))", body: ["holds(say(W, P, R, u, E, T, X))"], kind: "holds" },
      cite: { anchor: "#holders-and-say-words", quote: "keeps its `bl-` word as a seventh argument, `to(X)`" },
    },
    {
      id: "bans.fits.to",
      rule: { head: "holds(neg(say(W, P, R, a, E, Q, X)))", body: ["holds(say(W, P, R, u, E, T, X))", "fits(T, Q)"], kind: "holds" },
      cite: { anchor: "#holders-and-say-words", quote: "keeps its `bl-` word as a seventh argument, `to(X)`" },
    },
    {
      id: "against",
      rule: { head: "holds(against(T, say(W, P, R, u, E)))", body: ["holds(T)", "holds(say(W, P, R, u, E, T))"], kind: "holds" },
      cite: { anchor: "#holders-and-say-words", quote: "holds(against(T, say(W, P, R, u, E))) :- holds(T), holds(say(W, P, R, u, E, T))." },
    },
    {
      id: "against.fits",
      rule: { head: "holds(against(T, say(W, P, R, u, E)))", body: ["holds(T)", "holds(say(W, P, R, u, E, Q))", "fits(Q, T)"], kind: "holds" },
      cite: { anchor: "#holders-and-say-words" },
    },
    {
      id: "against.to",
      rule: { head: "holds(against(T, say(W, P, R, u, E, X)))", body: ["holds(T)", "holds(say(W, P, R, u, E, T, X))"], kind: "holds" },
      cite: { anchor: "#holders-and-say-words", quote: "keeps its `bl-` word as a seventh argument, `to(X)`" },
    },
    {
      id: "against.fits.to",
      rule: { head: "holds(against(T, say(W, P, R, u, E, X)))", body: ["holds(T)", "holds(say(W, P, R, u, E, Q, X))", "fits(Q, T)"], kind: "holds" },
      cite: { anchor: "#holders-and-say-words", quote: "keeps its `bl-` word as a seventh argument, `to(X)`" },
    },
  ],
  pairExceptions: [
    {
      // A holder on its own MAY (`zalazun thomamazozon vezuvel.`): the choice is the view, and the marker wraps it.
      over: "holder",
      under: "stance.may",
      rules: [
        { head: "{ holds(view(H, T)) }", body: ["on(Id)"], kind: "choice" },
        { head: "holds(may(view(H, T)))", body: ["on(Id)"], kind: "marker" },
      ],
      cite: { anchor: "#may-and-or-worlds", quote: "(under a MAY holder, `may(view(H, T))`)" },
    },
  ],
} satisfies GrammarFile;
