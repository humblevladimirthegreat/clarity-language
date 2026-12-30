% t:0.0 = ph1
% t:0.1 = ph2
% t:0.2 = ph3
% t:0.3 = ph4
% t:0.4 = ph5
% t:0.5 = ph6
% t:0.6 = ph7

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

% Stages of change (row 72): what always and never say of one, and a claim that no longer holds.
ended(P, J) :- stopped(J, P), holds(P).
ended(P, J) :- stopped(J, Q), holds(P), fits(Q, P).
restated(P, J) :- ended(P, J), fired(I, P), turn(I, N), turn(J, M), N >= M.
outdated(P, J) :- ended(P, J), not restated(P, J).
lapsed(P) :- outdated(P, J).
denied(Q, J) :- stopped(J, T), fired(I, neg(Q)), turn(I, N), turn(J, M), N < M.
apart(P, P) :- outdated(P, J), not denied(P, J).
apart(Q, P) :- outdated(P, J), holds(neg(Q)), fits(Q, P), not denied(Q, J).
stopped("t:0.3", owuro(z(azozo),w(dt("hookJob:extraNoun","el",ohaha,w)))) :- on("t:0.3").
turn("t:0.0", 0).
turn("t:0.1", 1).
turn("t:0.2", 2).
turn("t:0.3", 3).
turn("t:0.4", 4).
turn("t:0.5", 5).
turn("t:0.6", 6).

% t:0.0
on("t:0.0").
holds(owuro(z(azozo))) :- on("t:0.0").
fired("t:0.0",owuro(z(azozo))) :- on("t:0.0").
holds(already(owuro(z(azozo)))) :- on("t:0.0").
fired("t:0.0",already(owuro(z(azozo)))) :- on("t:0.0").
% t:0.1
on("t:0.1").
holds(ozuye(z(azozo))) :- on("t:0.1").
fired("t:0.1",ozuye(z(azozo))) :- on("t:0.1").
holds(still(ozuye(z(azozo)))) :- on("t:0.1").
fired("t:0.1",still(ozuye(z(azozo)))) :- on("t:0.1").
% t:0.2
on("t:0.2").
holds(neg(uduru(z(alazu)))) :- on("t:0.2").
fired("t:0.2",neg(uduru(z(alazu)))) :- on("t:0.2").
holds(notyet(uduru(z(alazu)))) :- on("t:0.2").
fired("t:0.2",notyet(uduru(z(alazu)))) :- on("t:0.2").
% t:0.3
on("t:0.3").
holds(neg(owuro(z(azozo),w(dt("hookJob:extraNoun","el",ohaha,w))))) :- on("t:0.3").
fired("t:0.3",neg(owuro(z(azozo),w(dt("hookJob:extraNoun","el",ohaha,w))))) :- on("t:0.3").
holds(nolonger(owuro(z(azozo),w(dt("hookJob:extraNoun","el",ohaha,w))))) :- on("t:0.3").
fired("t:0.3",nolonger(owuro(z(azozo),w(dt("hookJob:extraNoun","el",ohaha,w))))) :- on("t:0.3").
mark("t:0.3",tighter(bl,"huvum")) :- on("t:0.3").
fired("t:0.3",mark("t:0.3",tighter(bl,"huvum"))) :- on("t:0.3").
% t:0.4
on("t:0.4").
holds(isa(nm("t:0.4",d),ogoze)) :- on("t:0.4").
fired("t:0.4",isa(nm("t:0.4",d),ogoze)) :- on("t:0.4").
detail(nm("t:0.4",d),dt("slot:adj",still("guzemel"))) :- on("t:0.4").
fired("t:0.4",detail(nm("t:0.4",d),dt("slot:adj",still("guzemel")))) :- on("t:0.4").
holds(ayebe(z(azozo),d(nm("t:0.4",d)))) :- on("t:0.4").
fired("t:0.4",ayebe(z(azozo),d(nm("t:0.4",d)))) :- on("t:0.4").
% t:0.5
on("t:0.5").
holds(isa(nm("t:0.5",d),ogoze)) :- on("t:0.5").
fired("t:0.5",isa(nm("t:0.5",d),ogoze)) :- on("t:0.5").
detail(nm("t:0.5",d),dt("slot:adj",nolonger("guzemel"))) :- on("t:0.5").
fired("t:0.5",detail(nm("t:0.5",d),dt("slot:adj",nolonger("guzemel")))) :- on("t:0.5").
holds(ayebe(z(azozo),d(nm("t:0.5",d)))) :- on("t:0.5").
fired("t:0.5",ayebe(z(azozo),d(nm("t:0.5",d)))) :- on("t:0.5").
% t:0.6
on("t:0.6").
holds(ehohe(z(alazu))) :- on("t:0.6").
fired("t:0.6",ehohe(z(alazu))) :- on("t:0.6").
holds(still(ehohe(z(alazu)))) :- on("t:0.6").
fired("t:0.6",still(ehohe(z(alazu)))) :- on("t:0.6").
mark("t:0.6",present) :- on("t:0.6").
fired("t:0.6",mark("t:0.6",present)) :- on("t:0.6").
mark("t:0.6",by("live")) :- on("t:0.6").
fired("t:0.6",mark("t:0.6",by("live"))) :- on("t:0.6").
