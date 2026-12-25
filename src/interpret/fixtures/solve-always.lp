% t:0.0 = a1
% t:0.1 = a2
% t:0.2 = a3
% t:0.3 = a4
% t:0.4 = a5
% t:0.5 = a6
% t:0.6 = a7
% t:0.7 = a8
% t:0.8 = a9

% Generic rules (docs/meta/solver.md).
clash(P) :- holds(P), holds(neg(P)), not apart(P, P).
clash(Q) :- holds(neg(Q)), holds(P), fits(Q, P), not apart(Q, P).
holds(isa(X, H)) :- holds(isa(X, C)), head(C, H), switch(widen).
fired(widen, isa(X, H)) :- holds(isa(X, C)), head(C, H), switch(widen).
used(widen, isa(X, H), isa(X, C)) :- holds(isa(X, C)), head(C, H), switch(widen).
holds(neg(P)) :- candidate(P), not holds(P), switch(closed).
% A holder's view (R2-1 row 1, R2-2): one holder's views clash; two holders' never do, nor a view and your claim.
clash(view(H, P)) :- holds(view(H, P)), holds(view(H, neg(P))), not apart(view(H, P), view(H, P)).
clash(view(H, Q)) :- holds(view(H, neg(Q))), holds(view(H, P)), fits(Q, P), not apart(view(H, Q), view(H, P)).
% Rank and ties (R4c decision 1, R4c-2, D17): a rank one way and the other, or a closed tie and a rank, on one scale.
clash(more(S, B, A)) :- holds(more(S, A, B)), holds(more(S, B, A)).
clash(tie(S, A, B, concrete)) :- holds(tie(S, A, B, concrete)), holds(more(S, A, B)).
% A place on a scale (D22): one place per member and scale, and a place below the top denies the top.
clash(place(S, A, M)) :- holds(place(S, A, N)), holds(place(S, A, M)), N != M.
holds(neg(most(S, A))) :- holds(place(S, A, N)), N != rk(1).
fired(place, neg(most(S, A))) :- holds(place(S, A, N)), N != rk(1).
used(place, neg(most(S, A)), place(S, A, N)) :- holds(place(S, A, N)), N != rk(1).
% Say words (R2-7): the same party, part, reach and ending, allow or require against forbid; e clashes with nothing.
clash(say(W, P, R, close, E, T)) :- holds(say(W, P, R, open, E, T)), holds(say(W, P, R, close, E, T)).
clash(say(W, P, R, close, E, T)) :- holds(say(W, P, R, back, E, T)), holds(say(W, P, R, close, E, T)).
clash(say(W, P, R, close, E, Q)) :- holds(say(W, P, R, open, E, T)), holds(say(W, P, R, close, E, Q)), fits(Q, T).
clash(say(W, P, R, close, E, Q)) :- holds(say(W, P, R, back, E, T)), holds(say(W, P, R, close, E, Q)), fits(Q, T).
clash(say(W, P, R, close, E, T, X)) :- holds(say(W, P, R, open, E, T, X)), holds(say(W, P, R, close, E, T, X)).
clash(say(W, P, R, close, E, T, X)) :- holds(say(W, P, R, back, E, T, X)), holds(say(W, P, R, close, E, T, X)).
clash(say(W, P, R, close, E, Q, X)) :- holds(say(W, P, R, open, E, T, X)), holds(say(W, P, R, close, E, Q, X)), fits(Q, T).
clash(say(W, P, R, close, E, Q, X)) :- holds(say(W, P, R, back, E, T, X)), holds(say(W, P, R, close, E, Q, X)), fits(Q, T).
% A requirement gives permission (R2-8).
holds(say(W, P, R, open, E, T)) :- holds(say(W, P, R, back, E, T)).
fired(requires, say(W, P, R, open, E, T)) :- holds(say(W, P, R, back, E, T)).
used(requires, say(W, P, R, open, E, T), say(W, P, R, back, E, T)) :- holds(say(W, P, R, back, E, T)).
holds(say(W, P, R, open, E, T, X)) :- holds(say(W, P, R, back, E, T, X)).
fired(requires, say(W, P, R, open, E, T, X)) :- holds(say(W, P, R, back, E, T, X)).
used(requires, say(W, P, R, open, E, T, X), say(W, P, R, back, E, T, X)) :- holds(say(W, P, R, back, E, T, X)).
% A ban denies the matching permission (permission-consent.md#permission).
holds(neg(say(W, P, R, open, E, T))) :- holds(say(W, P, R, close, E, T)).
fired(bans, neg(say(W, P, R, open, E, T))) :- holds(say(W, P, R, close, E, T)).
used(bans, neg(say(W, P, R, open, E, T)), say(W, P, R, close, E, T)) :- holds(say(W, P, R, close, E, T)).
holds(neg(say(W, P, R, open, E, Q))) :- holds(say(W, P, R, close, E, T)), fits(T, Q).
fired(bans, neg(say(W, P, R, open, E, Q))) :- holds(say(W, P, R, close, E, T)), fits(T, Q).
used(bans, neg(say(W, P, R, open, E, Q)), say(W, P, R, close, E, T)) :- holds(say(W, P, R, close, E, T)), fits(T, Q).
holds(neg(say(W, P, R, open, E, T, X))) :- holds(say(W, P, R, close, E, T, X)).
fired(bans, neg(say(W, P, R, open, E, T, X))) :- holds(say(W, P, R, close, E, T, X)).
used(bans, neg(say(W, P, R, open, E, T, X)), say(W, P, R, close, E, T, X)) :- holds(say(W, P, R, close, E, T, X)).
holds(neg(say(W, P, R, open, E, Q, X))) :- holds(say(W, P, R, close, E, T, X)), fits(T, Q).
fired(bans, neg(say(W, P, R, open, E, Q, X))) :- holds(say(W, P, R, close, E, T, X)), fits(T, Q).
used(bans, neg(say(W, P, R, open, E, Q, X)), say(W, P, R, close, E, T, X)) :- holds(say(W, P, R, close, E, T, X)), fits(T, Q).
% An act against a stated ban (R2-9): data, never a clash.
holds(against(T, say(W, P, R, close, E))) :- holds(T), holds(say(W, P, R, close, E, T)).
fired(against, against(T, say(W, P, R, close, E))) :- holds(T), holds(say(W, P, R, close, E, T)).
used(against, against(T, say(W, P, R, close, E)), T) :- holds(T), holds(say(W, P, R, close, E, T)).
used(against, against(T, say(W, P, R, close, E)), say(W, P, R, close, E, T)) :- holds(T), holds(say(W, P, R, close, E, T)).
holds(against(T, say(W, P, R, close, E))) :- holds(T), holds(say(W, P, R, close, E, Q)), fits(Q, T).
fired(against, against(T, say(W, P, R, close, E))) :- holds(T), holds(say(W, P, R, close, E, Q)), fits(Q, T).
used(against, against(T, say(W, P, R, close, E)), T) :- holds(T), holds(say(W, P, R, close, E, Q)), fits(Q, T).
used(against, against(T, say(W, P, R, close, E)), say(W, P, R, close, E, Q)) :- holds(T), holds(say(W, P, R, close, E, Q)), fits(Q, T).
holds(against(T, say(W, P, R, close, E, X))) :- holds(T), holds(say(W, P, R, close, E, T, X)).
fired(against, against(T, say(W, P, R, close, E, X))) :- holds(T), holds(say(W, P, R, close, E, T, X)).
used(against, against(T, say(W, P, R, close, E, X)), T) :- holds(T), holds(say(W, P, R, close, E, T, X)).
used(against, against(T, say(W, P, R, close, E, X)), say(W, P, R, close, E, T, X)) :- holds(T), holds(say(W, P, R, close, E, T, X)).
holds(against(T, say(W, P, R, close, E, X))) :- holds(T), holds(say(W, P, R, close, E, Q, X)), fits(Q, T).
fired(against, against(T, say(W, P, R, close, E, X))) :- holds(T), holds(say(W, P, R, close, E, Q, X)), fits(Q, T).
used(against, against(T, say(W, P, R, close, E, X)), T) :- holds(T), holds(say(W, P, R, close, E, Q, X)), fits(Q, T).
used(against, against(T, say(W, P, R, close, E, X)), say(W, P, R, close, E, Q, X)) :- holds(T), holds(say(W, P, R, close, E, Q, X)), fits(Q, T).
% Which say word holds on an act (row 6): withdrawal, then tacit after stated, then the ban, then the rules over a person.
sayAt(s(I, say(W, P, R, A, E, T)), W, k(P, R), A, E, T) :- fired(I, say(W, P, R, A, E, T)), on(I).
sayAt(s(I, say(W, P, R, A, E, T, X)), W, k(P, R, X), A, E, T) :- fired(I, say(W, P, R, A, E, T, X)), on(I).
stops(J, W, k(P, R), A, E, T) :- fired(J, nolonger(say(W, P, R, A, E, T))), on(J).
stops(J, W, k(P, R, X), A, E, T) :- fired(J, nolonger(say(W, P, R, A, E, T, X))), on(J).
withdrawn(s(I, S), J) :- sayAt(s(I, S), W, K, close, E, T), sayAt(s(J, Q), W, K, B, E, T), later(J, I), B != close, B != front.
withdrawn(s(I, S), J) :- sayAt(s(I, S), W, K, A, E, T), sayAt(s(J, Q), W, K, close, E, T), later(J, I), A != close, A != front.
withdrawn(s(I, S), J) :- sayAt(s(I, S), W, K, A, E, T), stops(J, W, K, A, E, T), later(J, I).
lifted(I) :- withdrawn(I, J).
live(I, W, A, E) :- sayAt(I, W, K, A, E, T), ask(T), not lifted(I).
stated(I) :- live(I, W, A, concrete).
stated(I) :- live(I, W, A, abstract).
anyStated :- stated(I).
cand(I, W, A) :- live(I, W, A, E), stated(I).
cand(I, W, A) :- live(I, W, A, resume), not anyStated.
beats(J, I, ban) :- cand(J, V, close), cand(I, W, A), A != close, A != back.
beats(J, I, rules) :- cand(J, rules, close), cand(I, W, back), W != rules.
beats(J, I, rules) :- cand(J, rules, back), cand(I, W, close), W != rules.
beats(J, I, ban) :- cand(J, V, close), cand(I, W, back), V != rules, W != rules.
beaten(I) :- beats(J, I, X).
sayHolds(I) :- cand(I, W, A), not beaten(I).

% t:0.0
on("t:0.0").
holds(ozuye(z(ahela))) :- on("t:0.0").
fired("t:0.0",ozuye(z(ahela))) :- on("t:0.0").
always(ozuye(z(ahela))) :- on("t:0.0").
fired("t:0.0",always(ozuye(z(ahela)))) :- on("t:0.0").
% t:0.1
on("t:0.1").
holds(neg(ozuye(z(ahela)))) :- on("t:0.1").
fired("t:0.1",neg(ozuye(z(ahela)))) :- on("t:0.1").
% t:0.2
on("t:0.2").
holds(neg(eruvo(z(alazu)))) :- on("t:0.2").
fired("t:0.2",neg(eruvo(z(alazu)))) :- on("t:0.2").
never(eruvo(z(alazu))) :- on("t:0.2").
fired("t:0.2",never(eruvo(z(alazu)))) :- on("t:0.2").
% t:0.3
on("t:0.3").
holds(eruvo(z(alazu))) :- on("t:0.3").
fired("t:0.3",eruvo(z(alazu))) :- on("t:0.3").
% t:0.4
on("t:0.4").
{ holds(ehohe(z(azozo))) } :- not holds(neg(ehohe(z(azozo)))), on("t:0.4").
fired("t:0.4",ehohe(z(azozo))) :- holds(ehohe(z(azozo))), not holds(neg(ehohe(z(azozo)))), on("t:0.4").
holds(ehohe(z(azozo))) :- not holds(neg(ehohe(z(azozo)))), switch(defaults), on("t:0.4").
fired("t:0.4",ehohe(z(azozo))) :- not holds(neg(ehohe(z(azozo)))), switch(defaults), on("t:0.4").
% t:0.5
on("t:0.5").
always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))) :- on("t:0.5").
fired("t:0.5",always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal"))))) :- on("t:0.5").
clash(never(owuro(z(azozo)))) :- never(owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), on("t:0.5").
fired("t:0.5",never(owuro(z(azozo)))) :- never(owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), on("t:0.5").
used("t:0.5",never(owuro(z(azozo))),never(owuro(z(azozo)))) :- never(owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), on("t:0.5").
used("t:0.5",never(owuro(z(azozo))),always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal"))))) :- never(owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), on("t:0.5").
clash(never(P)) :- never(P), fits(P,owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), on("t:0.5").
fired("t:0.5",never(P)) :- never(P), fits(P,owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), on("t:0.5").
used("t:0.5",never(P),never(P)) :- never(P), fits(P,owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), on("t:0.5").
used("t:0.5",never(P),always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal"))))) :- never(P), fits(P,owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), on("t:0.5").
clash(never(except(owuro(z(azozo)),w(dt("unit:adverb","herulal"))))) :- never(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), on("t:0.5").
fired("t:0.5",never(except(owuro(z(azozo)),w(dt("unit:adverb","herulal"))))) :- never(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), on("t:0.5").
used("t:0.5",never(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))),never(except(owuro(z(azozo)),w(dt("unit:adverb","herulal"))))) :- never(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), on("t:0.5").
used("t:0.5",never(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))),always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal"))))) :- never(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), always(except(owuro(z(azozo)),w(dt("unit:adverb","herulal")))), on("t:0.5").
% t:0.6
on("t:0.6").
holds(neg(owuro(z(azozo)))) :- on("t:0.6").
fired("t:0.6",neg(owuro(z(azozo)))) :- on("t:0.6").
holds(neg(ehohe(z(azozo)))) :- on("t:0.6").
fired("t:0.6",neg(ehohe(z(azozo)))) :- on("t:0.6").
% t:0.7
on("t:0.7").
holds(owuro(z(azozo),w(dt("unit:adverb","hahunom")))) :- on("t:0.7").
fired("t:0.7",owuro(z(azozo),w(dt("unit:adverb","hahunom")))) :- on("t:0.7").
always(owuro(z(azozo),w(dt("unit:adverb","hahunom")))) :- on("t:0.7").
fired("t:0.7",always(owuro(z(azozo),w(dt("unit:adverb","hahunom"))))) :- on("t:0.7").
% t:0.8
on("t:0.8").
always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))) :- on("t:0.8").
fired("t:0.8",always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom"))))) :- on("t:0.8").
clash(never(owuro(z(azozo)))) :- never(owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), on("t:0.8").
fired("t:0.8",never(owuro(z(azozo)))) :- never(owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), on("t:0.8").
used("t:0.8",never(owuro(z(azozo))),never(owuro(z(azozo)))) :- never(owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), on("t:0.8").
used("t:0.8",never(owuro(z(azozo))),always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom"))))) :- never(owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), on("t:0.8").
clash(never(P)) :- never(P), fits(P,owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), on("t:0.8").
fired("t:0.8",never(P)) :- never(P), fits(P,owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), on("t:0.8").
used("t:0.8",never(P),never(P)) :- never(P), fits(P,owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), on("t:0.8").
used("t:0.8",never(P),always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom"))))) :- never(P), fits(P,owuro(z(azozo))), always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), on("t:0.8").
clash(never(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom"))))) :- never(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), on("t:0.8").
fired("t:0.8",never(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom"))))) :- never(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), on("t:0.8").
used("t:0.8",never(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))),never(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom"))))) :- never(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), on("t:0.8").
used("t:0.8",never(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))),always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom"))))) :- never(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), always(except(owuro(z(azozo)),w(dt("unit:adverb","hahunom")))), on("t:0.8").

% Fits, from match().
fits(owuro(z(azozo)),owuro(z(azozo),w(dt("unit:adverb","herulal")))).
fits(owuro(z(azozo)),owuro(z(azozo),w(dt("unit:adverb","hahunom")))).
