% t:0.0 = cg1
% t:0.1 = cg2
% t:0.2 = cg3
% t:0.3 = cg4
% t:0.4 = cg5
% t:0.5 = cg6
% t:0.6 = cg6
% t:0.7 = cg7
% t:0.8 = cg8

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
holds(eruvo(z(alazu))) :- holds(grp("t:0.0",2)), on("t:0.0").
fired("t:0.0",eruvo(z(alazu))) :- holds(grp("t:0.0",2)), on("t:0.0").
used("t:0.0",eruvo(z(alazu)),grp("t:0.0",2)) :- holds(grp("t:0.0",2)), on("t:0.0").
holds(ezuve(z(ahela))) :- holds(grp("t:0.0",2)), on("t:0.0").
fired("t:0.0",ezuve(z(ahela))) :- holds(grp("t:0.0",2)), on("t:0.0").
used("t:0.0",ezuve(z(ahela)),grp("t:0.0",2)) :- holds(grp("t:0.0",2)), on("t:0.0").
holds(grp("t:0.0",2)) :- fits(i(grp("t:0.0",2),1),P1), holds(P1), fits(i(grp("t:0.0",2),2),P2), holds(P2), on("t:0.0").
fired("t:0.0",grp("t:0.0",2)) :- fits(i(grp("t:0.0",2),1),P1), holds(P1), fits(i(grp("t:0.0",2),2),P2), holds(P2), on("t:0.0").
used("t:0.0",grp("t:0.0",2),P1) :- fits(i(grp("t:0.0",2),1),P1), holds(P1), fits(i(grp("t:0.0",2),2),P2), holds(P2), on("t:0.0").
used("t:0.0",grp("t:0.0",2),P2) :- fits(i(grp("t:0.0",2),1),P1), holds(P1), fits(i(grp("t:0.0",2),2),P2), holds(P2), on("t:0.0").
holds(neg(grp("t:0.0",2))) :- fits(N1,i(grp("t:0.0",2),1)), holds(neg(N1)), on("t:0.0").
fired("t:0.0",neg(grp("t:0.0",2))) :- fits(N1,i(grp("t:0.0",2),1)), holds(neg(N1)), on("t:0.0").
used("t:0.0",neg(grp("t:0.0",2)),neg(N1)) :- fits(N1,i(grp("t:0.0",2),1)), holds(neg(N1)), on("t:0.0").
holds(neg(grp("t:0.0",2))) :- fits(N2,i(grp("t:0.0",2),2)), holds(neg(N2)), on("t:0.0").
fired("t:0.0",neg(grp("t:0.0",2))) :- fits(N2,i(grp("t:0.0",2),2)), holds(neg(N2)), on("t:0.0").
used("t:0.0",neg(grp("t:0.0",2)),neg(N2)) :- fits(N2,i(grp("t:0.0",2),2)), holds(neg(N2)), on("t:0.0").
holds(neg(eruvo(z(alazu)))) :- holds(neg(grp("t:0.0",2))), fits(i(grp("t:0.0",2),2),P2), holds(P2), on("t:0.0").
fired("t:0.0",neg(eruvo(z(alazu)))) :- holds(neg(grp("t:0.0",2))), fits(i(grp("t:0.0",2),2),P2), holds(P2), on("t:0.0").
used("t:0.0",neg(eruvo(z(alazu))),neg(grp("t:0.0",2))) :- holds(neg(grp("t:0.0",2))), fits(i(grp("t:0.0",2),2),P2), holds(P2), on("t:0.0").
used("t:0.0",neg(eruvo(z(alazu))),P2) :- holds(neg(grp("t:0.0",2))), fits(i(grp("t:0.0",2),2),P2), holds(P2), on("t:0.0").
holds(neg(ezuve(z(ahela)))) :- holds(neg(grp("t:0.0",2))), fits(i(grp("t:0.0",2),1),P1), holds(P1), on("t:0.0").
fired("t:0.0",neg(ezuve(z(ahela)))) :- holds(neg(grp("t:0.0",2))), fits(i(grp("t:0.0",2),1),P1), holds(P1), on("t:0.0").
used("t:0.0",neg(ezuve(z(ahela))),neg(grp("t:0.0",2))) :- holds(neg(grp("t:0.0",2))), fits(i(grp("t:0.0",2),1),P1), holds(P1), on("t:0.0").
used("t:0.0",neg(ezuve(z(ahela))),P1) :- holds(neg(grp("t:0.0",2))), fits(i(grp("t:0.0",2),1),P1), holds(P1), on("t:0.0").
{ holds(owuro(z(azozo))) } :- on("t:0.0").
fired("t:0.0",owuro(z(azozo))) :- holds(owuro(z(azozo))), on("t:0.0").
{ holds(grp("t:0.0",2)) } :- on("t:0.0").
fired("t:0.0",grp("t:0.0",2)) :- holds(grp("t:0.0",2)), on("t:0.0").
some("t:0.0") :- fits(i("t:0.0",1),P1), holds(P1), on("t:0.0").
fired("t:0.0",some("t:0.0")) :- fits(i("t:0.0",1),P1), holds(P1), on("t:0.0").
used("t:0.0",some("t:0.0"),P1) :- fits(i("t:0.0",1),P1), holds(P1), on("t:0.0").
some("t:0.0") :- fits(i("t:0.0",2),P2), holds(P2), on("t:0.0").
fired("t:0.0",some("t:0.0")) :- fits(i("t:0.0",2),P2), holds(P2), on("t:0.0").
used("t:0.0",some("t:0.0"),P2) :- fits(i("t:0.0",2),P2), holds(P2), on("t:0.0").
clash(noneof("t:0.0")) :- not some("t:0.0"), on("t:0.0").
fired("t:0.0",noneof("t:0.0")) :- not some("t:0.0"), on("t:0.0").
holds(owuro(z(azozo))) :- fits(N2,i("t:0.0",2)), holds(neg(N2)), on("t:0.0").
fired("t:0.0",owuro(z(azozo))) :- fits(N2,i("t:0.0",2)), holds(neg(N2)), on("t:0.0").
used("t:0.0",owuro(z(azozo)),neg(N2)) :- fits(N2,i("t:0.0",2)), holds(neg(N2)), on("t:0.0").
holds(grp("t:0.0",2)) :- fits(N1,i("t:0.0",1)), holds(neg(N1)), on("t:0.0").
fired("t:0.0",grp("t:0.0",2)) :- fits(N1,i("t:0.0",1)), holds(neg(N1)), on("t:0.0").
used("t:0.0",grp("t:0.0",2),neg(N1)) :- fits(N1,i("t:0.0",1)), holds(neg(N1)), on("t:0.0").
holds(neg(grp("t:0.0",2))) :- fits(i("t:0.0",1),P1), holds(P1), on("t:0.0").
fired("t:0.0",neg(grp("t:0.0",2))) :- fits(i("t:0.0",1),P1), holds(P1), on("t:0.0").
used("t:0.0",neg(grp("t:0.0",2)),P1) :- fits(i("t:0.0",1),P1), holds(P1), on("t:0.0").
holds(neg(owuro(z(azozo)))) :- fits(i("t:0.0",2),P2), holds(P2), on("t:0.0").
fired("t:0.0",neg(owuro(z(azozo)))) :- fits(i("t:0.0",2),P2), holds(P2), on("t:0.0").
used("t:0.0",neg(owuro(z(azozo))),P2) :- fits(i("t:0.0",2),P2), holds(P2), on("t:0.0").
mark("t:0.0",closed(x)) :- on("t:0.0").
fired("t:0.0",mark("t:0.0",closed(x))) :- on("t:0.0").
% t:0.1
on("t:0.1").
holds(eruvo(z(alazu))) :- holds(grp("t:0.1",1)), on("t:0.1").
fired("t:0.1",eruvo(z(alazu))) :- holds(grp("t:0.1",1)), on("t:0.1").
used("t:0.1",eruvo(z(alazu)),grp("t:0.1",1)) :- holds(grp("t:0.1",1)), on("t:0.1").
holds(ezuve(z(ahela))) :- holds(grp("t:0.1",1)), on("t:0.1").
fired("t:0.1",ezuve(z(ahela))) :- holds(grp("t:0.1",1)), on("t:0.1").
used("t:0.1",ezuve(z(ahela)),grp("t:0.1",1)) :- holds(grp("t:0.1",1)), on("t:0.1").
holds(grp("t:0.1",1)) :- fits(i(grp("t:0.1",1),1),P1), holds(P1), fits(i(grp("t:0.1",1),2),P2), holds(P2), on("t:0.1").
fired("t:0.1",grp("t:0.1",1)) :- fits(i(grp("t:0.1",1),1),P1), holds(P1), fits(i(grp("t:0.1",1),2),P2), holds(P2), on("t:0.1").
used("t:0.1",grp("t:0.1",1),P1) :- fits(i(grp("t:0.1",1),1),P1), holds(P1), fits(i(grp("t:0.1",1),2),P2), holds(P2), on("t:0.1").
used("t:0.1",grp("t:0.1",1),P2) :- fits(i(grp("t:0.1",1),1),P1), holds(P1), fits(i(grp("t:0.1",1),2),P2), holds(P2), on("t:0.1").
holds(neg(grp("t:0.1",1))) :- fits(N1,i(grp("t:0.1",1),1)), holds(neg(N1)), on("t:0.1").
fired("t:0.1",neg(grp("t:0.1",1))) :- fits(N1,i(grp("t:0.1",1),1)), holds(neg(N1)), on("t:0.1").
used("t:0.1",neg(grp("t:0.1",1)),neg(N1)) :- fits(N1,i(grp("t:0.1",1),1)), holds(neg(N1)), on("t:0.1").
holds(neg(grp("t:0.1",1))) :- fits(N2,i(grp("t:0.1",1),2)), holds(neg(N2)), on("t:0.1").
fired("t:0.1",neg(grp("t:0.1",1))) :- fits(N2,i(grp("t:0.1",1),2)), holds(neg(N2)), on("t:0.1").
used("t:0.1",neg(grp("t:0.1",1)),neg(N2)) :- fits(N2,i(grp("t:0.1",1),2)), holds(neg(N2)), on("t:0.1").
holds(neg(eruvo(z(alazu)))) :- holds(neg(grp("t:0.1",1))), fits(i(grp("t:0.1",1),2),P2), holds(P2), on("t:0.1").
fired("t:0.1",neg(eruvo(z(alazu)))) :- holds(neg(grp("t:0.1",1))), fits(i(grp("t:0.1",1),2),P2), holds(P2), on("t:0.1").
used("t:0.1",neg(eruvo(z(alazu))),neg(grp("t:0.1",1))) :- holds(neg(grp("t:0.1",1))), fits(i(grp("t:0.1",1),2),P2), holds(P2), on("t:0.1").
used("t:0.1",neg(eruvo(z(alazu))),P2) :- holds(neg(grp("t:0.1",1))), fits(i(grp("t:0.1",1),2),P2), holds(P2), on("t:0.1").
holds(neg(ezuve(z(ahela)))) :- holds(neg(grp("t:0.1",1))), fits(i(grp("t:0.1",1),1),P1), holds(P1), on("t:0.1").
fired("t:0.1",neg(ezuve(z(ahela)))) :- holds(neg(grp("t:0.1",1))), fits(i(grp("t:0.1",1),1),P1), holds(P1), on("t:0.1").
used("t:0.1",neg(ezuve(z(ahela))),neg(grp("t:0.1",1))) :- holds(neg(grp("t:0.1",1))), fits(i(grp("t:0.1",1),1),P1), holds(P1), on("t:0.1").
used("t:0.1",neg(ezuve(z(ahela))),P1) :- holds(neg(grp("t:0.1",1))), fits(i(grp("t:0.1",1),1),P1), holds(P1), on("t:0.1").
{ holds(grp("t:0.1",1)) } :- on("t:0.1").
fired("t:0.1",grp("t:0.1",1)) :- holds(grp("t:0.1",1)), on("t:0.1").
{ holds(owuro(z(azozo))) } :- on("t:0.1").
fired("t:0.1",owuro(z(azozo))) :- holds(owuro(z(azozo))), on("t:0.1").
some("t:0.1") :- fits(i("t:0.1",1),P1), holds(P1), on("t:0.1").
fired("t:0.1",some("t:0.1")) :- fits(i("t:0.1",1),P1), holds(P1), on("t:0.1").
used("t:0.1",some("t:0.1"),P1) :- fits(i("t:0.1",1),P1), holds(P1), on("t:0.1").
some("t:0.1") :- fits(i("t:0.1",2),P2), holds(P2), on("t:0.1").
fired("t:0.1",some("t:0.1")) :- fits(i("t:0.1",2),P2), holds(P2), on("t:0.1").
used("t:0.1",some("t:0.1"),P2) :- fits(i("t:0.1",2),P2), holds(P2), on("t:0.1").
clash(noneof("t:0.1")) :- not some("t:0.1"), on("t:0.1").
fired("t:0.1",noneof("t:0.1")) :- not some("t:0.1"), on("t:0.1").
holds(grp("t:0.1",1)) :- fits(N2,i("t:0.1",2)), holds(neg(N2)), on("t:0.1").
fired("t:0.1",grp("t:0.1",1)) :- fits(N2,i("t:0.1",2)), holds(neg(N2)), on("t:0.1").
used("t:0.1",grp("t:0.1",1),neg(N2)) :- fits(N2,i("t:0.1",2)), holds(neg(N2)), on("t:0.1").
holds(owuro(z(azozo))) :- fits(N1,i("t:0.1",1)), holds(neg(N1)), on("t:0.1").
fired("t:0.1",owuro(z(azozo))) :- fits(N1,i("t:0.1",1)), holds(neg(N1)), on("t:0.1").
used("t:0.1",owuro(z(azozo)),neg(N1)) :- fits(N1,i("t:0.1",1)), holds(neg(N1)), on("t:0.1").
holds(neg(owuro(z(azozo)))) :- fits(i("t:0.1",1),P1), holds(P1), on("t:0.1").
fired("t:0.1",neg(owuro(z(azozo)))) :- fits(i("t:0.1",1),P1), holds(P1), on("t:0.1").
used("t:0.1",neg(owuro(z(azozo))),P1) :- fits(i("t:0.1",1),P1), holds(P1), on("t:0.1").
holds(neg(grp("t:0.1",1))) :- fits(i("t:0.1",2),P2), holds(P2), on("t:0.1").
fired("t:0.1",neg(grp("t:0.1",1))) :- fits(i("t:0.1",2),P2), holds(P2), on("t:0.1").
used("t:0.1",neg(grp("t:0.1",1)),P2) :- fits(i("t:0.1",2),P2), holds(P2), on("t:0.1").
mark("t:0.1",closed(x)) :- on("t:0.1").
fired("t:0.1",mark("t:0.1",closed(x))) :- on("t:0.1").
% t:0.2
on("t:0.2").
holds(ehohe(z(azozo))) :- holds(grp("t:0.2",1)), on("t:0.2").
fired("t:0.2",ehohe(z(azozo))) :- holds(grp("t:0.2",1)), on("t:0.2").
used("t:0.2",ehohe(z(azozo)),grp("t:0.2",1)) :- holds(grp("t:0.2",1)), on("t:0.2").
holds(owuro(z(alazu))) :- holds(grp("t:0.2",1)), on("t:0.2").
fired("t:0.2",owuro(z(alazu))) :- holds(grp("t:0.2",1)), on("t:0.2").
used("t:0.2",owuro(z(alazu)),grp("t:0.2",1)) :- holds(grp("t:0.2",1)), on("t:0.2").
holds(then(ehohe(z(azozo)),owuro(z(alazu)))) :- holds(grp("t:0.2",1)), on("t:0.2").
fired("t:0.2",then(ehohe(z(azozo)),owuro(z(alazu)))) :- holds(grp("t:0.2",1)), on("t:0.2").
used("t:0.2",then(ehohe(z(azozo)),owuro(z(alazu))),grp("t:0.2",1)) :- holds(grp("t:0.2",1)), on("t:0.2").
holds(grp("t:0.2",1)) :- fits(i(grp("t:0.2",1),1),P1), holds(P1), fits(i(grp("t:0.2",1),2),P2), holds(P2), holds(then(ehohe(z(azozo)),owuro(z(alazu)))), on("t:0.2").
fired("t:0.2",grp("t:0.2",1)) :- fits(i(grp("t:0.2",1),1),P1), holds(P1), fits(i(grp("t:0.2",1),2),P2), holds(P2), holds(then(ehohe(z(azozo)),owuro(z(alazu)))), on("t:0.2").
used("t:0.2",grp("t:0.2",1),P1) :- fits(i(grp("t:0.2",1),1),P1), holds(P1), fits(i(grp("t:0.2",1),2),P2), holds(P2), holds(then(ehohe(z(azozo)),owuro(z(alazu)))), on("t:0.2").
used("t:0.2",grp("t:0.2",1),P2) :- fits(i(grp("t:0.2",1),1),P1), holds(P1), fits(i(grp("t:0.2",1),2),P2), holds(P2), holds(then(ehohe(z(azozo)),owuro(z(alazu)))), on("t:0.2").
used("t:0.2",grp("t:0.2",1),then(ehohe(z(azozo)),owuro(z(alazu)))) :- fits(i(grp("t:0.2",1),1),P1), holds(P1), fits(i(grp("t:0.2",1),2),P2), holds(P2), holds(then(ehohe(z(azozo)),owuro(z(alazu)))), on("t:0.2").
holds(neg(grp("t:0.2",1))) :- fits(N1,i(grp("t:0.2",1),1)), holds(neg(N1)), on("t:0.2").
fired("t:0.2",neg(grp("t:0.2",1))) :- fits(N1,i(grp("t:0.2",1),1)), holds(neg(N1)), on("t:0.2").
used("t:0.2",neg(grp("t:0.2",1)),neg(N1)) :- fits(N1,i(grp("t:0.2",1),1)), holds(neg(N1)), on("t:0.2").
holds(neg(grp("t:0.2",1))) :- fits(N2,i(grp("t:0.2",1),2)), holds(neg(N2)), on("t:0.2").
fired("t:0.2",neg(grp("t:0.2",1))) :- fits(N2,i(grp("t:0.2",1),2)), holds(neg(N2)), on("t:0.2").
used("t:0.2",neg(grp("t:0.2",1)),neg(N2)) :- fits(N2,i(grp("t:0.2",1),2)), holds(neg(N2)), on("t:0.2").
{ holds(grp("t:0.2",1)) } :- on("t:0.2").
fired("t:0.2",grp("t:0.2",1)) :- holds(grp("t:0.2",1)), on("t:0.2").
{ holds(eruvo(z(ahela))) } :- on("t:0.2").
fired("t:0.2",eruvo(z(ahela))) :- holds(eruvo(z(ahela))), on("t:0.2").
some("t:0.2") :- fits(i("t:0.2",1),P1), holds(P1), on("t:0.2").
fired("t:0.2",some("t:0.2")) :- fits(i("t:0.2",1),P1), holds(P1), on("t:0.2").
used("t:0.2",some("t:0.2"),P1) :- fits(i("t:0.2",1),P1), holds(P1), on("t:0.2").
some("t:0.2") :- fits(i("t:0.2",2),P2), holds(P2), on("t:0.2").
fired("t:0.2",some("t:0.2")) :- fits(i("t:0.2",2),P2), holds(P2), on("t:0.2").
used("t:0.2",some("t:0.2"),P2) :- fits(i("t:0.2",2),P2), holds(P2), on("t:0.2").
clash(noneof("t:0.2")) :- not some("t:0.2"), on("t:0.2").
fired("t:0.2",noneof("t:0.2")) :- not some("t:0.2"), on("t:0.2").
holds(grp("t:0.2",1)) :- fits(N2,i("t:0.2",2)), holds(neg(N2)), on("t:0.2").
fired("t:0.2",grp("t:0.2",1)) :- fits(N2,i("t:0.2",2)), holds(neg(N2)), on("t:0.2").
used("t:0.2",grp("t:0.2",1),neg(N2)) :- fits(N2,i("t:0.2",2)), holds(neg(N2)), on("t:0.2").
holds(eruvo(z(ahela))) :- fits(N1,i("t:0.2",1)), holds(neg(N1)), on("t:0.2").
fired("t:0.2",eruvo(z(ahela))) :- fits(N1,i("t:0.2",1)), holds(neg(N1)), on("t:0.2").
used("t:0.2",eruvo(z(ahela)),neg(N1)) :- fits(N1,i("t:0.2",1)), holds(neg(N1)), on("t:0.2").
holds(neg(eruvo(z(ahela)))) :- fits(i("t:0.2",1),P1), holds(P1), on("t:0.2").
fired("t:0.2",neg(eruvo(z(ahela)))) :- fits(i("t:0.2",1),P1), holds(P1), on("t:0.2").
used("t:0.2",neg(eruvo(z(ahela))),P1) :- fits(i("t:0.2",1),P1), holds(P1), on("t:0.2").
holds(neg(grp("t:0.2",1))) :- fits(i("t:0.2",2),P2), holds(P2), on("t:0.2").
fired("t:0.2",neg(grp("t:0.2",1))) :- fits(i("t:0.2",2),P2), holds(P2), on("t:0.2").
used("t:0.2",neg(grp("t:0.2",1)),P2) :- fits(i("t:0.2",2),P2), holds(P2), on("t:0.2").
% t:0.3
on("t:0.3").
holds(eruvo(z(alazu))) :- holds(grp("t:0.3",1)), on("t:0.3").
fired("t:0.3",eruvo(z(alazu))) :- holds(grp("t:0.3",1)), on("t:0.3").
used("t:0.3",eruvo(z(alazu)),grp("t:0.3",1)) :- holds(grp("t:0.3",1)), on("t:0.3").
holds(ezuve(z(ahela))) :- holds(grp("t:0.3",1)), on("t:0.3").
fired("t:0.3",ezuve(z(ahela))) :- holds(grp("t:0.3",1)), on("t:0.3").
used("t:0.3",ezuve(z(ahela)),grp("t:0.3",1)) :- holds(grp("t:0.3",1)), on("t:0.3").
holds(grp("t:0.3",1)) :- fits(i(grp("t:0.3",1),1),P1), holds(P1), fits(i(grp("t:0.3",1),2),P2), holds(P2), on("t:0.3").
fired("t:0.3",grp("t:0.3",1)) :- fits(i(grp("t:0.3",1),1),P1), holds(P1), fits(i(grp("t:0.3",1),2),P2), holds(P2), on("t:0.3").
used("t:0.3",grp("t:0.3",1),P1) :- fits(i(grp("t:0.3",1),1),P1), holds(P1), fits(i(grp("t:0.3",1),2),P2), holds(P2), on("t:0.3").
used("t:0.3",grp("t:0.3",1),P2) :- fits(i(grp("t:0.3",1),1),P1), holds(P1), fits(i(grp("t:0.3",1),2),P2), holds(P2), on("t:0.3").
holds(neg(grp("t:0.3",1))) :- fits(N1,i(grp("t:0.3",1),1)), holds(neg(N1)), on("t:0.3").
fired("t:0.3",neg(grp("t:0.3",1))) :- fits(N1,i(grp("t:0.3",1),1)), holds(neg(N1)), on("t:0.3").
used("t:0.3",neg(grp("t:0.3",1)),neg(N1)) :- fits(N1,i(grp("t:0.3",1),1)), holds(neg(N1)), on("t:0.3").
holds(neg(grp("t:0.3",1))) :- fits(N2,i(grp("t:0.3",1),2)), holds(neg(N2)), on("t:0.3").
fired("t:0.3",neg(grp("t:0.3",1))) :- fits(N2,i(grp("t:0.3",1),2)), holds(neg(N2)), on("t:0.3").
used("t:0.3",neg(grp("t:0.3",1)),neg(N2)) :- fits(N2,i(grp("t:0.3",1),2)), holds(neg(N2)), on("t:0.3").
holds(neg(eruvo(z(alazu)))) :- holds(neg(grp("t:0.3",1))), fits(i(grp("t:0.3",1),2),P2), holds(P2), on("t:0.3").
fired("t:0.3",neg(eruvo(z(alazu)))) :- holds(neg(grp("t:0.3",1))), fits(i(grp("t:0.3",1),2),P2), holds(P2), on("t:0.3").
used("t:0.3",neg(eruvo(z(alazu))),neg(grp("t:0.3",1))) :- holds(neg(grp("t:0.3",1))), fits(i(grp("t:0.3",1),2),P2), holds(P2), on("t:0.3").
used("t:0.3",neg(eruvo(z(alazu))),P2) :- holds(neg(grp("t:0.3",1))), fits(i(grp("t:0.3",1),2),P2), holds(P2), on("t:0.3").
holds(neg(ezuve(z(ahela)))) :- holds(neg(grp("t:0.3",1))), fits(i(grp("t:0.3",1),1),P1), holds(P1), on("t:0.3").
fired("t:0.3",neg(ezuve(z(ahela)))) :- holds(neg(grp("t:0.3",1))), fits(i(grp("t:0.3",1),1),P1), holds(P1), on("t:0.3").
used("t:0.3",neg(ezuve(z(ahela))),neg(grp("t:0.3",1))) :- holds(neg(grp("t:0.3",1))), fits(i(grp("t:0.3",1),1),P1), holds(P1), on("t:0.3").
used("t:0.3",neg(ezuve(z(ahela))),P1) :- holds(neg(grp("t:0.3",1))), fits(i(grp("t:0.3",1),1),P1), holds(P1), on("t:0.3").
holds(neg(grp("t:0.3",1))) :- on("t:0.3").
fired("t:0.3",neg(grp("t:0.3",1))) :- on("t:0.3").
holds(neg(owuro(z(azozo)))) :- on("t:0.3").
fired("t:0.3",neg(owuro(z(azozo)))) :- on("t:0.3").
% t:0.4
on("t:0.4").
holds(neg(owuro(z(azozo)))) :- on("t:0.4").
fired("t:0.4",neg(owuro(z(azozo)))) :- on("t:0.4").
% t:0.5
on("t:0.5").
holds(eruvo(z(alazu))) :- on("t:0.5").
fired("t:0.5",eruvo(z(alazu))) :- on("t:0.5").
% t:0.6
on("t:0.6").
holds(ezuve(z(ahela))) :- on("t:0.6").
fired("t:0.6",ezuve(z(ahela))) :- on("t:0.6").
% t:0.7
on("t:0.7").
holds(neg(eruvo(z(ahela)))) :- on("t:0.7").
fired("t:0.7",neg(eruvo(z(ahela)))) :- on("t:0.7").
% t:0.8
on("t:0.8").
holds(eruvo(z(alazu))) :- on("t:0.8").
fired("t:0.8",eruvo(z(alazu))) :- on("t:0.8").

% Fits, from match().
fits(i("t:0.0",1),owuro(z(azozo))).
fits(owuro(z(azozo)),i("t:0.0",1)).
fits(i(grp("t:0.0",2),1),eruvo(z(alazu))).
fits(eruvo(z(alazu)),i(grp("t:0.0",2),1)).
fits(i(grp("t:0.0",2),2),ezuve(z(ahela))).
fits(ezuve(z(ahela)),i(grp("t:0.0",2),2)).
fits(i(grp("t:0.1",1),1),eruvo(z(alazu))).
fits(eruvo(z(alazu)),i(grp("t:0.1",1),1)).
fits(i(grp("t:0.1",1),2),ezuve(z(ahela))).
fits(ezuve(z(ahela)),i(grp("t:0.1",1),2)).
fits(i("t:0.1",2),owuro(z(azozo))).
fits(owuro(z(azozo)),i("t:0.1",2)).
fits(i(grp("t:0.2",1),1),ehohe(z(azozo))).
fits(ehohe(z(azozo)),i(grp("t:0.2",1),1)).
fits(i(grp("t:0.2",1),2),owuro(z(alazu))).
fits(owuro(z(alazu)),i(grp("t:0.2",1),2)).
fits(i("t:0.2",2),eruvo(z(ahela))).
fits(eruvo(z(ahela)),i("t:0.2",2)).
fits(i(grp("t:0.3",1),1),eruvo(z(alazu))).
fits(eruvo(z(alazu)),i(grp("t:0.3",1),1)).
fits(i(grp("t:0.3",1),2),ezuve(z(ahela))).
fits(ezuve(z(ahela)),i(grp("t:0.3",1),2)).
fits(i("t:0.0",2),grp("t:0.0",2)).
fits(grp("t:0.0",2),i("t:0.0",2)).
fits(i("t:0.1",1),grp("t:0.1",1)).
fits(grp("t:0.1",1),i("t:0.1",1)).
fits(i("t:0.2",1),grp("t:0.2",1)).
fits(grp("t:0.2",1),i("t:0.2",1)).
fits(i("t:0.3",1),grp("t:0.3",1)).
fits(grp("t:0.3",1),i("t:0.3",1)).
