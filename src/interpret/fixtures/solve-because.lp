% t:0.0 = c1
% t:0.1 = c2
% t:0.2 = c3
% t:0.3 = c4
% t:0.4 = c5
% t:0.5 = c6
% t:0.6 = c7
% t:0.7 = c8
% t:0.8 = c9
% t:0.9 = c10
% t:0.10 = c11
% t:0.11 = c12
% t:0.12 = c13
% t:0.13 = bc1
% t:0.14 = bc2
% t:0.15 = bc3
% t:0.16 = bc4
% t:0.17 = bc20
% t:0.18 = bc7
% t:0.19 = bc8
% t:0.20 = bc9
% t:0.21 = bc10
% t:0.22 = bc11
% t:0.23 = bc12
% t:0.24 = bc13
% t:0.25 = bc52
% t:0.26 = bc14
% t:0.27 = bc14
% t:0.28 = bc15
% t:0.29 = bc16
% t:0.30 = bc17
% t:0.31 = bc18
% t:0.32 = bc19
% t:0.33 = bc21
% t:0.34 = bc22
% t:0.35 = bc23
% t:0.36 = bc24
% t:0.37 = bc25
% t:0.38 = bc26
% t:1.0 = bc27
% t:1.1 = bc28
% t:1.2 = bc29
% t:1.3 = bc30
% t:1.4 = bc30
% t:1.5 = bc31
% t:1.6 = bc32
% t:1.7 = bc5
% t:1.8 = bc6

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
holds(owuro(z(azozo))) :- on("t:0.0").
fired("t:0.0",owuro(z(azozo))) :- on("t:0.0").
holds(ezuve(z(alazu))) :- on("t:0.0").
fired("t:0.0",ezuve(z(alazu))) :- on("t:0.0").
holds(cause(ezuve(z(alazu)),owuro(z(azozo)))) :- on("t:0.0").
fired("t:0.0",cause(ezuve(z(alazu)),owuro(z(azozo)))) :- on("t:0.0").
mark("t:0.0",closed(bl)) :- on("t:0.0").
fired("t:0.0",mark("t:0.0",closed(bl))) :- on("t:0.0").
% t:0.1
on("t:0.1").
holds(neg(ezuve(z(alazu)))) :- on("t:0.1").
fired("t:0.1",neg(ezuve(z(alazu)))) :- on("t:0.1").
% t:0.2
on("t:0.2").
holds(owuro(z(azozo))) :- on("t:0.2").
fired("t:0.2",owuro(z(azozo))) :- on("t:0.2").
holds(neg(cause(ezuve(z(alazu)),owuro(z(azozo))))) :- on("t:0.2").
fired("t:0.2",neg(cause(ezuve(z(alazu)),owuro(z(azozo))))) :- on("t:0.2").
mark("t:0.2",closed(bl)) :- on("t:0.2").
fired("t:0.2",mark("t:0.2",closed(bl))) :- on("t:0.2").
% t:0.3
on("t:0.3").
holds(neg(owuro(z(azozo)))) :- on("t:0.3").
fired("t:0.3",neg(owuro(z(azozo)))) :- on("t:0.3").
% t:0.4
on("t:0.4").
holds(uduru(z(azozo))) :- on("t:0.4").
fired("t:0.4",uduru(z(azozo))) :- on("t:0.4").
holds(ezuyo(z(alazu))) :- on("t:0.4").
fired("t:0.4",ezuyo(z(alazu))) :- on("t:0.4").
holds(cause(ezuyo(z(alazu)),uduru(z(azozo)))) :- on("t:0.4").
fired("t:0.4",cause(ezuyo(z(alazu)),uduru(z(azozo)))) :- on("t:0.4").
holds(fault(ezuyo(z(alazu)),uduru(z(azozo)))) :- on("t:0.4").
fired("t:0.4",fault(ezuyo(z(alazu)),uduru(z(azozo)))) :- on("t:0.4").
mark("t:0.4",closed(bl)) :- on("t:0.4").
fired("t:0.4",mark("t:0.4",closed(bl))) :- on("t:0.4").
% t:0.5
on("t:0.5").
holds(uduru(z(azozo))) :- on("t:0.5").
fired("t:0.5",uduru(z(azozo))) :- on("t:0.5").
holds(ezuyo(z(alazu))) :- on("t:0.5").
fired("t:0.5",ezuyo(z(alazu))) :- on("t:0.5").
holds(cause(ezuyo(z(alazu)),uduru(z(azozo)))) :- on("t:0.5").
fired("t:0.5",cause(ezuyo(z(alazu)),uduru(z(azozo)))) :- on("t:0.5").
holds(share(ezuyo(z(alazu)),uduru(z(azozo)))) :- on("t:0.5").
fired("t:0.5",share(ezuyo(z(alazu)),uduru(z(azozo)))) :- on("t:0.5").
mark("t:0.5",closed(bl)) :- on("t:0.5").
fired("t:0.5",mark("t:0.5",closed(bl))) :- on("t:0.5").
% t:0.6
on("t:0.6").
holds(uduru(z(azozo))) :- on("t:0.6").
fired("t:0.6",uduru(z(azozo))) :- on("t:0.6").
holds(ezuyo(z(alazu))) :- on("t:0.6").
fired("t:0.6",ezuyo(z(alazu))) :- on("t:0.6").
holds(cause(ezuyo(z(alazu)),uduru(z(azozo)))) :- on("t:0.6").
fired("t:0.6",cause(ezuyo(z(alazu)),uduru(z(azozo)))) :- on("t:0.6").
mark("t:0.6",closed(bl)) :- on("t:0.6").
fired("t:0.6",mark("t:0.6",closed(bl))) :- on("t:0.6").
% t:0.7
on("t:0.7").
holds(owuro(z(azozo))) :- on("t:0.7").
fired("t:0.7",owuro(z(azozo))) :- on("t:0.7").
holds(ezuve(z(alazu))) :- on("t:0.7").
fired("t:0.7",ezuve(z(alazu))) :- on("t:0.7").
holds(cause(ezuve(z(alazu)),owuro(z(azozo)))) :- on("t:0.7").
fired("t:0.7",cause(ezuve(z(alazu)),owuro(z(azozo)))) :- on("t:0.7").
holds(onlyif(c("t:0.7"),o("t:0.7"))) :- on("t:0.7").
fired("t:0.7",onlyif(c("t:0.7"),o("t:0.7"))) :- on("t:0.7").
holds(neg(owuro(z(azozo)))) :- holds(onlyif(c("t:0.7"),o("t:0.7"))), fits(P,c("t:0.7")), holds(neg(P)), on("t:0.7").
fired("t:0.7",neg(owuro(z(azozo)))) :- holds(onlyif(c("t:0.7"),o("t:0.7"))), fits(P,c("t:0.7")), holds(neg(P)), on("t:0.7").
used("t:0.7",neg(owuro(z(azozo))),onlyif(c("t:0.7"),o("t:0.7"))) :- holds(onlyif(c("t:0.7"),o("t:0.7"))), fits(P,c("t:0.7")), holds(neg(P)), on("t:0.7").
used("t:0.7",neg(owuro(z(azozo))),neg(P)) :- holds(onlyif(c("t:0.7"),o("t:0.7"))), fits(P,c("t:0.7")), holds(neg(P)), on("t:0.7").
holds(ezuve(z(alazu))) :- holds(onlyif(c("t:0.7"),o("t:0.7"))), fits(o("t:0.7"),P), holds(P), on("t:0.7").
fired("t:0.7",ezuve(z(alazu))) :- holds(onlyif(c("t:0.7"),o("t:0.7"))), fits(o("t:0.7"),P), holds(P), on("t:0.7").
used("t:0.7",ezuve(z(alazu)),onlyif(c("t:0.7"),o("t:0.7"))) :- holds(onlyif(c("t:0.7"),o("t:0.7"))), fits(o("t:0.7"),P), holds(P), on("t:0.7").
used("t:0.7",ezuve(z(alazu)),P) :- holds(onlyif(c("t:0.7"),o("t:0.7"))), fits(o("t:0.7"),P), holds(P), on("t:0.7").
mark("t:0.7",closed(bl)) :- on("t:0.7").
fired("t:0.7",mark("t:0.7",closed(bl))) :- on("t:0.7").
% t:0.8
on("t:0.8").
holds(owuro(z(azozo))) :- on("t:0.8").
fired("t:0.8",owuro(z(azozo))) :- on("t:0.8").
holds(against(owuro(z(azozo)),plan(sp("a")))) :- on("t:0.8").
fired("t:0.8",against(owuro(z(azozo)),plan(sp("a")))) :- on("t:0.8").
% t:0.9
on("t:0.9").
holds(owuro(z(azozo))) :- on("t:0.9").
fired("t:0.9",owuro(z(azozo))) :- on("t:0.9").
holds(against(owuro(z(azozo)),say(rules,v,close,close,concrete))) :- on("t:0.9").
fired("t:0.9",against(owuro(z(azozo)),say(rules,v,close,close,concrete))) :- on("t:0.9").
holds(say(rules,v,close,close,concrete,owuro(z(azozo)))) :- on("t:0.9").
fired("t:0.9",say(rules,v,close,close,concrete,owuro(z(azozo)))) :- on("t:0.9").
% t:0.10
on("t:0.10").
holds(owuro(z(azozo))) :- on("t:0.10").
fired("t:0.10",owuro(z(azozo))) :- on("t:0.10").
holds(against(owuro(z(azozo)),channel(reported,alazu))) :- on("t:0.10").
fired("t:0.10",against(owuro(z(azozo)),channel(reported,alazu))) :- on("t:0.10").
% t:0.11
on("t:0.11").
holds(say(rules,v,close,open,concrete,owuro(z(azozo)))) :- on("t:0.11").
fired("t:0.11",say(rules,v,close,open,concrete,owuro(z(azozo)))) :- on("t:0.11").
% t:0.12
on("t:0.12").
holds(ehohe(z(ahela))) :- on("t:0.12").
fired("t:0.12",ehohe(z(ahela))) :- on("t:0.12").
% t:0.13
on("t:0.13").
holds(isa(nm("t:0.13",z),erula)) :- on("t:0.13").
fired("t:0.13",isa(nm("t:0.13",z),erula)) :- on("t:0.13").
holds(isa(nm("t:0.13",bl),ugala)) :- on("t:0.13").
fired("t:0.13",isa(nm("t:0.13",bl),ugala)) :- on("t:0.13").
holds(cause(isa(nm("t:0.13",bl),ugala),isa(nm("t:0.13",z),erula))) :- on("t:0.13").
fired("t:0.13",cause(isa(nm("t:0.13",bl),ugala),isa(nm("t:0.13",z),erula))) :- on("t:0.13").
% t:0.14
on("t:0.14").
holds(if(c("t:0.14"),o("t:0.14"))) :- on("t:0.14").
fired("t:0.14",if(c("t:0.14"),o("t:0.14"))) :- on("t:0.14").
holds(isa(nm("t:0.14",z),erula)) :- holds(if(c("t:0.14"),o("t:0.14"))), fits(c("t:0.14"),P), holds(P), on("t:0.14").
fired("t:0.14",isa(nm("t:0.14",z),erula)) :- holds(if(c("t:0.14"),o("t:0.14"))), fits(c("t:0.14"),P), holds(P), on("t:0.14").
used("t:0.14",isa(nm("t:0.14",z),erula),if(c("t:0.14"),o("t:0.14"))) :- holds(if(c("t:0.14"),o("t:0.14"))), fits(c("t:0.14"),P), holds(P), on("t:0.14").
used("t:0.14",isa(nm("t:0.14",z),erula),P) :- holds(if(c("t:0.14"),o("t:0.14"))), fits(c("t:0.14"),P), holds(P), on("t:0.14").
% t:0.15
on("t:0.15").
holds(onlyif(c("t:0.15"),o("t:0.15"))) :- on("t:0.15").
fired("t:0.15",onlyif(c("t:0.15"),o("t:0.15"))) :- on("t:0.15").
holds(neg(ayebe(z(ahela),d(evela)))) :- holds(onlyif(c("t:0.15"),o("t:0.15"))), fits(P,c("t:0.15")), holds(neg(P)), on("t:0.15").
fired("t:0.15",neg(ayebe(z(ahela),d(evela)))) :- holds(onlyif(c("t:0.15"),o("t:0.15"))), fits(P,c("t:0.15")), holds(neg(P)), on("t:0.15").
used("t:0.15",neg(ayebe(z(ahela),d(evela))),onlyif(c("t:0.15"),o("t:0.15"))) :- holds(onlyif(c("t:0.15"),o("t:0.15"))), fits(P,c("t:0.15")), holds(neg(P)), on("t:0.15").
used("t:0.15",neg(ayebe(z(ahela),d(evela))),neg(P)) :- holds(onlyif(c("t:0.15"),o("t:0.15"))), fits(P,c("t:0.15")), holds(neg(P)), on("t:0.15").
holds(ezalo) :- holds(onlyif(c("t:0.15"),o("t:0.15"))), fits(o("t:0.15"),P), holds(P), on("t:0.15").
fired("t:0.15",ezalo) :- holds(onlyif(c("t:0.15"),o("t:0.15"))), fits(o("t:0.15"),P), holds(P), on("t:0.15").
used("t:0.15",ezalo,onlyif(c("t:0.15"),o("t:0.15"))) :- holds(onlyif(c("t:0.15"),o("t:0.15"))), fits(o("t:0.15"),P), holds(P), on("t:0.15").
used("t:0.15",ezalo,P) :- holds(onlyif(c("t:0.15"),o("t:0.15"))), fits(o("t:0.15"),P), holds(P), on("t:0.15").
% t:0.16
on("t:0.16").
holds(owuro(z(azozo))) :- on("t:0.16").
fired("t:0.16",owuro(z(azozo))) :- on("t:0.16").
holds(erula) :- on("t:0.16").
fired("t:0.16",erula) :- on("t:0.16").
holds(cause(erula,owuro(z(azozo)))) :- on("t:0.16").
fired("t:0.16",cause(erula,owuro(z(azozo)))) :- on("t:0.16").
% t:0.17
on("t:0.17").
holds(owuro(z(azozo))) :- on("t:0.17").
fired("t:0.17",owuro(z(azozo))) :- on("t:0.17").
holds(px(v(3),erula)) :- on("t:0.17").
fired("t:0.17",px(v(3),erula)) :- on("t:0.17").
holds(cause(px(v(3),erula),owuro(z(azozo)))) :- on("t:0.17").
fired("t:0.17",cause(px(v(3),erula),owuro(z(azozo)))) :- on("t:0.17").
% t:0.18
on("t:0.18").
holds(isa(nm("t:0.18",z),erula)) :- on("t:0.18").
fired("t:0.18",isa(nm("t:0.18",z),erula)) :- on("t:0.18").
holds(isa(nm("t:0.18",bl),ugala)) :- on("t:0.18").
fired("t:0.18",isa(nm("t:0.18",bl),ugala)) :- on("t:0.18").
holds(cause(isa(nm("t:0.18",bl),ugala),isa(nm("t:0.18",z),erula))) :- on("t:0.18").
fired("t:0.18",cause(isa(nm("t:0.18",bl),ugala),isa(nm("t:0.18",z),erula))) :- on("t:0.18").
holds(onlyif(c("t:0.18"),o("t:0.18"))) :- on("t:0.18").
fired("t:0.18",onlyif(c("t:0.18"),o("t:0.18"))) :- on("t:0.18").
holds(isa(nm("t:0.18",bl),ugala)) :- holds(onlyif(c("t:0.18"),o("t:0.18"))), fits(o("t:0.18"),P), holds(P), on("t:0.18").
fired("t:0.18",isa(nm("t:0.18",bl),ugala)) :- holds(onlyif(c("t:0.18"),o("t:0.18"))), fits(o("t:0.18"),P), holds(P), on("t:0.18").
used("t:0.18",isa(nm("t:0.18",bl),ugala),onlyif(c("t:0.18"),o("t:0.18"))) :- holds(onlyif(c("t:0.18"),o("t:0.18"))), fits(o("t:0.18"),P), holds(P), on("t:0.18").
used("t:0.18",isa(nm("t:0.18",bl),ugala),P) :- holds(onlyif(c("t:0.18"),o("t:0.18"))), fits(o("t:0.18"),P), holds(P), on("t:0.18").
% t:0.19
on("t:0.19").
{ holds(ezuve(z(alazu))) } :- on("t:0.19").
fired("t:0.19",ezuve(z(alazu))) :- holds(ezuve(z(alazu))), on("t:0.19").
holds(owuro(z(azozo))) :- on("t:0.19").
fired("t:0.19",owuro(z(azozo))) :- on("t:0.19").
holds(may(ezuve(z(alazu)))) :- on("t:0.19").
fired("t:0.19",may(ezuve(z(alazu)))) :- on("t:0.19").
holds(cause(may(ezuve(z(alazu))),owuro(z(azozo)))) :- on("t:0.19").
fired("t:0.19",cause(may(ezuve(z(alazu))),owuro(z(azozo)))) :- on("t:0.19").
mark("t:0.19",closed(bl)) :- on("t:0.19").
fired("t:0.19",mark("t:0.19",closed(bl))) :- on("t:0.19").
% t:0.20
on("t:0.20").
via("t:0.20",clues) :- on("t:0.20").
fired("t:0.20",via("t:0.20",clues)) :- on("t:0.20").
holds(owuro(z(azozo))) :- on("t:0.20").
fired("t:0.20",owuro(z(azozo))) :- on("t:0.20").
holds(view(ahela,ezuve(z(alazu)))) :- on("t:0.20").
fired("t:0.20",view(ahela,ezuve(z(alazu)))) :- on("t:0.20").
holds(cause(view(ahela,ezuve(z(alazu))),owuro(z(azozo)))) :- on("t:0.20").
fired("t:0.20",cause(view(ahela,ezuve(z(alazu))),owuro(z(azozo)))) :- on("t:0.20").
mark("t:0.20",closed(bl)) :- on("t:0.20").
fired("t:0.20",mark("t:0.20",closed(bl))) :- on("t:0.20").
% t:0.21
on("t:0.21").
holds(owuro(z(azozo))) :- on("t:0.21").
fired("t:0.21",owuro(z(azozo))) :- on("t:0.21").
holds(say(sp("a"),v,close,open,abstract,owuro(z(azozo)))) :- on("t:0.21").
fired("t:0.21",say(sp("a"),v,close,open,abstract,owuro(z(azozo)))) :- on("t:0.21").
holds(cause(say(sp("a"),v,close,open,abstract,owuro(z(azozo))),owuro(z(azozo)))) :- on("t:0.21").
fired("t:0.21",cause(say(sp("a"),v,close,open,abstract,owuro(z(azozo))),owuro(z(azozo)))) :- on("t:0.21").
mark("t:0.21",closed(bl)) :- on("t:0.21").
fired("t:0.21",mark("t:0.21",closed(bl))) :- on("t:0.21").
% t:0.22
on("t:0.22").
holds(owuro(z(azozo))) :- on("t:0.22").
fired("t:0.22",owuro(z(azozo))) :- on("t:0.22").
holds(erula) :- on("t:0.22").
fired("t:0.22",erula) :- on("t:0.22").
holds(may(cause(erula,owuro(z(azozo))))) :- on("t:0.22").
fired("t:0.22",may(cause(erula,owuro(z(azozo))))) :- on("t:0.22").
{ maybe("t:0.22") } :- on("t:0.22").
fired("t:0.22",maybe("t:0.22")) :- maybe("t:0.22"), on("t:0.22").
holds(cause(erula,owuro(z(azozo)))) :- maybe("t:0.22"), on("t:0.22").
fired("t:0.22",cause(erula,owuro(z(azozo)))) :- maybe("t:0.22"), on("t:0.22").
% t:0.23
on("t:0.23").
holds(neg(owuro(z(azozo)))) :- on("t:0.23").
fired("t:0.23",neg(owuro(z(azozo)))) :- on("t:0.23").
% t:0.24
on("t:0.24").
holds(owuro(z(azozo))) :- on("t:0.24").
fired("t:0.24",owuro(z(azozo))) :- on("t:0.24").
holds(ezuyo(z(alazu))) :- on("t:0.24").
fired("t:0.24",ezuyo(z(alazu))) :- on("t:0.24").
holds(may(cause(ezuyo(z(alazu)),owuro(z(azozo))))) :- on("t:0.24").
fired("t:0.24",may(cause(ezuyo(z(alazu)),owuro(z(azozo))))) :- on("t:0.24").
{ maybe("t:0.24") } :- on("t:0.24").
fired("t:0.24",maybe("t:0.24")) :- maybe("t:0.24"), on("t:0.24").
holds(cause(ezuyo(z(alazu)),owuro(z(azozo)))) :- maybe("t:0.24"), on("t:0.24").
fired("t:0.24",cause(ezuyo(z(alazu)),owuro(z(azozo)))) :- maybe("t:0.24"), on("t:0.24").
holds(fault(ezuyo(z(alazu)),owuro(z(azozo)))) :- maybe("t:0.24"), on("t:0.24").
fired("t:0.24",fault(ezuyo(z(alazu)),owuro(z(azozo)))) :- maybe("t:0.24"), on("t:0.24").
mark("t:0.24",closed(bl)) :- on("t:0.24").
fired("t:0.24",mark("t:0.24",closed(bl))) :- on("t:0.24").
% t:0.25
on("t:0.25").
holds(may(owuro(z(azozo)))) :- on("t:0.25").
fired("t:0.25",may(owuro(z(azozo)))) :- on("t:0.25").
holds(may(ezuyo(z(alazu)))) :- on("t:0.25").
fired("t:0.25",may(ezuyo(z(alazu)))) :- on("t:0.25").
holds(may(cause(ezuyo(z(alazu)),owuro(z(azozo))))) :- on("t:0.25").
fired("t:0.25",may(cause(ezuyo(z(alazu)),owuro(z(azozo))))) :- on("t:0.25").
{ maybe("t:0.25") } :- on("t:0.25").
fired("t:0.25",maybe("t:0.25")) :- maybe("t:0.25"), on("t:0.25").
holds(owuro(z(azozo))) :- maybe("t:0.25"), on("t:0.25").
fired("t:0.25",owuro(z(azozo))) :- maybe("t:0.25"), on("t:0.25").
holds(ezuyo(z(alazu))) :- maybe("t:0.25"), on("t:0.25").
fired("t:0.25",ezuyo(z(alazu))) :- maybe("t:0.25"), on("t:0.25").
holds(cause(ezuyo(z(alazu)),owuro(z(azozo)))) :- maybe("t:0.25"), on("t:0.25").
fired("t:0.25",cause(ezuyo(z(alazu)),owuro(z(azozo)))) :- maybe("t:0.25"), on("t:0.25").
holds(fault(ezuyo(z(alazu)),owuro(z(azozo)))) :- maybe("t:0.25"), on("t:0.25").
fired("t:0.25",fault(ezuyo(z(alazu)),owuro(z(azozo)))) :- maybe("t:0.25"), on("t:0.25").
mark("t:0.25",closed(bl)) :- on("t:0.25").
fired("t:0.25",mark("t:0.25",closed(bl))) :- on("t:0.25").
% t:0.26
on("t:0.26").
holds(ezuve(z(alazu))) :- on("t:0.26").
fired("t:0.26",ezuve(z(alazu))) :- on("t:0.26").
% t:0.27
on("t:0.27").
holds(ezuve(z(alazu))) :- on("t:0.27").
fired("t:0.27",ezuve(z(alazu))) :- on("t:0.27").
{ holds(owuro(z(azozo))) } :- on("t:0.27").
fired("t:0.27",owuro(z(azozo))) :- holds(owuro(z(azozo))), on("t:0.27").
holds(may(owuro(z(azozo)))) :- on("t:0.27").
fired("t:0.27",may(owuro(z(azozo)))) :- on("t:0.27").
holds(cause(ezuve(z(alazu)),may(owuro(z(azozo))))) :- on("t:0.27").
fired("t:0.27",cause(ezuve(z(alazu)),may(owuro(z(azozo))))) :- on("t:0.27").
mark("t:0.27",closed(bl)) :- on("t:0.27").
fired("t:0.27",mark("t:0.27",closed(bl))) :- on("t:0.27").
% t:0.28
on("t:0.28").
holds(owuro(z(azozo))) :- on("t:0.28").
fired("t:0.28",owuro(z(azozo))) :- on("t:0.28").
holds(erula) :- on("t:0.28").
fired("t:0.28",erula) :- on("t:0.28").
holds(cause(erula,owuro(z(azozo)))) :- on("t:0.28").
fired("t:0.28",cause(erula,owuro(z(azozo)))) :- on("t:0.28").
always(owuro(z(azozo))) :- on("t:0.28").
fired("t:0.28",always(owuro(z(azozo)))) :- on("t:0.28").
always(erula) :- on("t:0.28").
fired("t:0.28",always(erula)) :- on("t:0.28").
always(cause(erula,owuro(z(azozo)))) :- on("t:0.28").
fired("t:0.28",always(cause(erula,owuro(z(azozo))))) :- on("t:0.28").
% t:0.29
on("t:0.29").
holds(neg(owuro(z(azozo)))) :- on("t:0.29").
fired("t:0.29",neg(owuro(z(azozo)))) :- on("t:0.29").
never(owuro(z(azozo))) :- on("t:0.29").
fired("t:0.29",never(owuro(z(azozo)))) :- on("t:0.29").
% t:0.30
on("t:0.30").
{ maybe("t:0.30") } :- on("t:0.30").
fired("t:0.30",maybe("t:0.30")) :- maybe("t:0.30"), on("t:0.30").
maybe("t:0.30") :- switch(defaults), on("t:0.30").
fired("t:0.30",maybe("t:0.30")) :- switch(defaults), on("t:0.30").
holds(owuro(z(azozo))) :- maybe("t:0.30"), on("t:0.30").
fired("t:0.30",owuro(z(azozo))) :- maybe("t:0.30"), on("t:0.30").
holds(erula) :- maybe("t:0.30"), on("t:0.30").
fired("t:0.30",erula) :- maybe("t:0.30"), on("t:0.30").
holds(cause(erula,owuro(z(azozo)))) :- maybe("t:0.30"), on("t:0.30").
fired("t:0.30",cause(erula,owuro(z(azozo)))) :- maybe("t:0.30"), on("t:0.30").
% t:0.31
on("t:0.31").
{ holds(erula) } :- on("t:0.31").
fired("t:0.31",erula) :- holds(erula), on("t:0.31").
{ holds(ugala) } :- on("t:0.31").
fired("t:0.31",ugala) :- holds(ugala), on("t:0.31").
some("t:0.31") :- fits(i("t:0.31",1),P1), holds(P1), on("t:0.31").
fired("t:0.31",some("t:0.31")) :- fits(i("t:0.31",1),P1), holds(P1), on("t:0.31").
used("t:0.31",some("t:0.31"),P1) :- fits(i("t:0.31",1),P1), holds(P1), on("t:0.31").
some("t:0.31") :- fits(i("t:0.31",2),P2), holds(P2), on("t:0.31").
fired("t:0.31",some("t:0.31")) :- fits(i("t:0.31",2),P2), holds(P2), on("t:0.31").
used("t:0.31",some("t:0.31"),P2) :- fits(i("t:0.31",2),P2), holds(P2), on("t:0.31").
clash(noneof("t:0.31")) :- not some("t:0.31"), on("t:0.31").
fired("t:0.31",noneof("t:0.31")) :- not some("t:0.31"), on("t:0.31").
holds(erula) :- fits(N2,i("t:0.31",2)), holds(neg(N2)), on("t:0.31").
fired("t:0.31",erula) :- fits(N2,i("t:0.31",2)), holds(neg(N2)), on("t:0.31").
used("t:0.31",erula,neg(N2)) :- fits(N2,i("t:0.31",2)), holds(neg(N2)), on("t:0.31").
holds(ugala) :- fits(N1,i("t:0.31",1)), holds(neg(N1)), on("t:0.31").
fired("t:0.31",ugala) :- fits(N1,i("t:0.31",1)), holds(neg(N1)), on("t:0.31").
used("t:0.31",ugala,neg(N1)) :- fits(N1,i("t:0.31",1)), holds(neg(N1)), on("t:0.31").
holds(neg(ugala)) :- fits(i("t:0.31",1),P1), holds(P1), on("t:0.31").
fired("t:0.31",neg(ugala)) :- fits(i("t:0.31",1),P1), holds(P1), on("t:0.31").
used("t:0.31",neg(ugala),P1) :- fits(i("t:0.31",1),P1), holds(P1), on("t:0.31").
holds(neg(erula)) :- fits(i("t:0.31",2),P2), holds(P2), on("t:0.31").
fired("t:0.31",neg(erula)) :- fits(i("t:0.31",2),P2), holds(P2), on("t:0.31").
used("t:0.31",neg(erula),P2) :- fits(i("t:0.31",2),P2), holds(P2), on("t:0.31").
holds(owuro(z(azozo))) :- on("t:0.31").
fired("t:0.31",owuro(z(azozo))) :- on("t:0.31").
holds(cause(erula,owuro(z(azozo)))) :- holds(erula), on("t:0.31").
fired("t:0.31",cause(erula,owuro(z(azozo)))) :- holds(erula), on("t:0.31").
used("t:0.31",cause(erula,owuro(z(azozo))),erula) :- holds(erula), on("t:0.31").
holds(cause(ugala,owuro(z(azozo)))) :- holds(ugala), on("t:0.31").
fired("t:0.31",cause(ugala,owuro(z(azozo)))) :- holds(ugala), on("t:0.31").
used("t:0.31",cause(ugala,owuro(z(azozo))),ugala) :- holds(ugala), on("t:0.31").
% t:0.32
on("t:0.32").
{ maybe("t:0.32") } :- on("t:0.32").
fired("t:0.32",maybe("t:0.32")) :- maybe("t:0.32"), on("t:0.32").
maybe("t:0.32") :- switch(defaults), on("t:0.32").
fired("t:0.32",maybe("t:0.32")) :- switch(defaults), on("t:0.32").
holds(isa(alazu,enemu)) :- maybe("t:0.32"), on("t:0.32").
fired("t:0.32",isa(alazu,enemu)) :- maybe("t:0.32"), on("t:0.32").
holds(ezuyo(z(azozo))) :- maybe("t:0.32"), on("t:0.32").
fired("t:0.32",ezuyo(z(azozo))) :- maybe("t:0.32"), on("t:0.32").
holds(cause(ezuyo(z(azozo)),isa(alazu,enemu))) :- maybe("t:0.32"), on("t:0.32").
fired("t:0.32",cause(ezuyo(z(azozo)),isa(alazu,enemu))) :- maybe("t:0.32"), on("t:0.32").
holds(fault(ezuyo(z(azozo)),isa(alazu,enemu))) :- maybe("t:0.32"), on("t:0.32").
fired("t:0.32",fault(ezuyo(z(azozo)),isa(alazu,enemu))) :- maybe("t:0.32"), on("t:0.32").
mark("t:0.32",closed(bl)) :- on("t:0.32").
fired("t:0.32",mark("t:0.32",closed(bl))) :- on("t:0.32").
% t:0.33
on("t:0.33").
{ holds(px(v(3),erula)) } :- on("t:0.33").
fired("t:0.33",px(v(3),erula)) :- holds(px(v(3),erula)), on("t:0.33").
{ holds(ugala) } :- on("t:0.33").
fired("t:0.33",ugala) :- holds(ugala), on("t:0.33").
some("t:0.33") :- fits(i("t:0.33",1),P1), holds(P1), on("t:0.33").
fired("t:0.33",some("t:0.33")) :- fits(i("t:0.33",1),P1), holds(P1), on("t:0.33").
used("t:0.33",some("t:0.33"),P1) :- fits(i("t:0.33",1),P1), holds(P1), on("t:0.33").
some("t:0.33") :- fits(i("t:0.33",2),P2), holds(P2), on("t:0.33").
fired("t:0.33",some("t:0.33")) :- fits(i("t:0.33",2),P2), holds(P2), on("t:0.33").
used("t:0.33",some("t:0.33"),P2) :- fits(i("t:0.33",2),P2), holds(P2), on("t:0.33").
clash(noneof("t:0.33")) :- not some("t:0.33"), on("t:0.33").
fired("t:0.33",noneof("t:0.33")) :- not some("t:0.33"), on("t:0.33").
holds(px(v(3),erula)) :- fits(N2,i("t:0.33",2)), holds(neg(N2)), on("t:0.33").
fired("t:0.33",px(v(3),erula)) :- fits(N2,i("t:0.33",2)), holds(neg(N2)), on("t:0.33").
used("t:0.33",px(v(3),erula),neg(N2)) :- fits(N2,i("t:0.33",2)), holds(neg(N2)), on("t:0.33").
holds(ugala) :- fits(N1,i("t:0.33",1)), holds(neg(N1)), on("t:0.33").
fired("t:0.33",ugala) :- fits(N1,i("t:0.33",1)), holds(neg(N1)), on("t:0.33").
used("t:0.33",ugala,neg(N1)) :- fits(N1,i("t:0.33",1)), holds(neg(N1)), on("t:0.33").
holds(neg(ugala)) :- fits(i("t:0.33",1),P1), holds(P1), on("t:0.33").
fired("t:0.33",neg(ugala)) :- fits(i("t:0.33",1),P1), holds(P1), on("t:0.33").
used("t:0.33",neg(ugala),P1) :- fits(i("t:0.33",1),P1), holds(P1), on("t:0.33").
holds(neg(px(v(3),erula))) :- fits(i("t:0.33",2),P2), holds(P2), on("t:0.33").
fired("t:0.33",neg(px(v(3),erula))) :- fits(i("t:0.33",2),P2), holds(P2), on("t:0.33").
used("t:0.33",neg(px(v(3),erula)),P2) :- fits(i("t:0.33",2),P2), holds(P2), on("t:0.33").
holds(owuro(z(azozo))) :- on("t:0.33").
fired("t:0.33",owuro(z(azozo))) :- on("t:0.33").
holds(cause(px(v(3),erula),owuro(z(azozo)))) :- holds(px(v(3),erula)), on("t:0.33").
fired("t:0.33",cause(px(v(3),erula),owuro(z(azozo)))) :- holds(px(v(3),erula)), on("t:0.33").
used("t:0.33",cause(px(v(3),erula),owuro(z(azozo))),px(v(3),erula)) :- holds(px(v(3),erula)), on("t:0.33").
holds(cause(ugala,owuro(z(azozo)))) :- holds(ugala), on("t:0.33").
fired("t:0.33",cause(ugala,owuro(z(azozo)))) :- holds(ugala), on("t:0.33").
used("t:0.33",cause(ugala,owuro(z(azozo))),ugala) :- holds(ugala), on("t:0.33").
% t:0.34
on("t:0.34").
{ holds(owuro(z(azozo))) } :- on("t:0.34").
fired("t:0.34",owuro(z(azozo))) :- holds(owuro(z(azozo))), on("t:0.34").
holds(against(owuro(z(azozo)),plan(sp("a")))) :- holds(owuro(z(azozo))), on("t:0.34").
fired("t:0.34",against(owuro(z(azozo)),plan(sp("a")))) :- holds(owuro(z(azozo))), on("t:0.34").
used("t:0.34",against(owuro(z(azozo)),plan(sp("a"))),owuro(z(azozo))) :- holds(owuro(z(azozo))), on("t:0.34").
holds(may(owuro(z(azozo)))) :- on("t:0.34").
fired("t:0.34",may(owuro(z(azozo)))) :- on("t:0.34").
% t:0.35
on("t:0.35").
holds(owuro(z(azozo))) :- on("t:0.35").
fired("t:0.35",owuro(z(azozo))) :- on("t:0.35").
holds(against(owuro(z(azozo)),plan(alazu))) :- on("t:0.35").
fired("t:0.35",against(owuro(z(azozo)),plan(alazu))) :- on("t:0.35").
% t:0.36
on("t:0.36").
holds(owuro(z(azozo))) :- on("t:0.36").
fired("t:0.36",owuro(z(azozo))) :- on("t:0.36").
holds(against(owuro(z(azozo)),channel(reported,alazu))) :- on("t:0.36").
fired("t:0.36",against(owuro(z(azozo)),channel(reported,alazu))) :- on("t:0.36").
% t:0.37
on("t:0.37").
holds(owuro(z(azozo))) :- on("t:0.37").
fired("t:0.37",owuro(z(azozo))) :- on("t:0.37").
holds(against(owuro(z(azozo)),channel(reported,sp("a")))) :- on("t:0.37").
fired("t:0.37",against(owuro(z(azozo)),channel(reported,sp("a")))) :- on("t:0.37").
% t:0.38
on("t:0.38").
holds(owuro(z(X))) :- holds(isa(X,odoze)), on("t:0.38").
fired("t:0.38",owuro(z(X))) :- holds(isa(X,odoze)), on("t:0.38").
used("t:0.38",owuro(z(X)),isa(X,odoze)) :- holds(isa(X,odoze)), on("t:0.38").
holds(against(owuro(z(X)),plan(sp("a")))) :- holds(isa(X,odoze)), on("t:0.38").
fired("t:0.38",against(owuro(z(X)),plan(sp("a")))) :- holds(isa(X,odoze)), on("t:0.38").
used("t:0.38",against(owuro(z(X)),plan(sp("a"))),isa(X,odoze)) :- holds(isa(X,odoze)), on("t:0.38").
% t:1.0
on("t:1.0").
holds(owuro(z(X))) :- holds(isa(X,odoze)), on("t:1.0").
fired("t:1.0",owuro(z(X))) :- holds(isa(X,odoze)), on("t:1.0").
used("t:1.0",owuro(z(X)),isa(X,odoze)) :- holds(isa(X,odoze)), on("t:1.0").
holds(against(owuro(z(X)),plan(sp("a")))) :- holds(isa(X,odoze)), on("t:1.0").
fired("t:1.0",against(owuro(z(X)),plan(sp("a")))) :- holds(isa(X,odoze)), on("t:1.0").
used("t:1.0",against(owuro(z(X)),plan(sp("a"))),isa(X,odoze)) :- holds(isa(X,odoze)), on("t:1.0").
% t:1.1
on("t:1.1").
holds(isa(azozo,odoze)) :- on("t:1.1").
fired("t:1.1",isa(azozo,odoze)) :- on("t:1.1").
% t:1.2
on("t:1.2").
holds(owuro(z(azozo))) :- on("t:1.2").
fired("t:1.2",owuro(z(azozo))) :- on("t:1.2").
always(owuro(z(azozo))) :- on("t:1.2").
fired("t:1.2",always(owuro(z(azozo)))) :- on("t:1.2").
holds(against(owuro(z(azozo)),plan(sp("a")))) :- on("t:1.2").
fired("t:1.2",against(owuro(z(azozo)),plan(sp("a")))) :- on("t:1.2").
always(against(owuro(z(azozo)),plan(sp("a")))) :- on("t:1.2").
fired("t:1.2",always(against(owuro(z(azozo)),plan(sp("a"))))) :- on("t:1.2").
% t:1.3
on("t:1.3").
holds(ezuyo(z(alazu))) :- on("t:1.3").
fired("t:1.3",ezuyo(z(alazu))) :- on("t:1.3").
% t:1.4
on("t:1.4").
holds(if(c("t:1.4"),o("t:1.4"))) :- on("t:1.4").
fired("t:1.4",if(c("t:1.4"),o("t:1.4"))) :- on("t:1.4").
holds(owuro(z(azozo))) :- holds(if(c("t:1.4"),o("t:1.4"))), fits(c("t:1.4"),P), holds(P), on("t:1.4").
fired("t:1.4",owuro(z(azozo))) :- holds(if(c("t:1.4"),o("t:1.4"))), fits(c("t:1.4"),P), holds(P), on("t:1.4").
used("t:1.4",owuro(z(azozo)),if(c("t:1.4"),o("t:1.4"))) :- holds(if(c("t:1.4"),o("t:1.4"))), fits(c("t:1.4"),P), holds(P), on("t:1.4").
used("t:1.4",owuro(z(azozo)),P) :- holds(if(c("t:1.4"),o("t:1.4"))), fits(c("t:1.4"),P), holds(P), on("t:1.4").
holds(against(owuro(z(azozo)),plan(sp("a")))) :- holds(if(c("t:1.4"),o("t:1.4"))), fits(c("t:1.4"),P), holds(P), on("t:1.4").
fired("t:1.4",against(owuro(z(azozo)),plan(sp("a")))) :- holds(if(c("t:1.4"),o("t:1.4"))), fits(c("t:1.4"),P), holds(P), on("t:1.4").
used("t:1.4",against(owuro(z(azozo)),plan(sp("a"))),if(c("t:1.4"),o("t:1.4"))) :- holds(if(c("t:1.4"),o("t:1.4"))), fits(c("t:1.4"),P), holds(P), on("t:1.4").
used("t:1.4",against(owuro(z(azozo)),plan(sp("a"))),P) :- holds(if(c("t:1.4"),o("t:1.4"))), fits(c("t:1.4"),P), holds(P), on("t:1.4").
holds(neg(ezuyo(z(alazu)))) :- holds(if(c("t:1.4"),o("t:1.4"))), fits(P,o("t:1.4")), holds(neg(P)), on("t:1.4").
fired("t:1.4",neg(ezuyo(z(alazu)))) :- holds(if(c("t:1.4"),o("t:1.4"))), fits(P,o("t:1.4")), holds(neg(P)), on("t:1.4").
used("t:1.4",neg(ezuyo(z(alazu))),if(c("t:1.4"),o("t:1.4"))) :- holds(if(c("t:1.4"),o("t:1.4"))), fits(P,o("t:1.4")), holds(neg(P)), on("t:1.4").
used("t:1.4",neg(ezuyo(z(alazu))),neg(P)) :- holds(if(c("t:1.4"),o("t:1.4"))), fits(P,o("t:1.4")), holds(neg(P)), on("t:1.4").
mark("t:1.4",closed(bl)) :- on("t:1.4").
fired("t:1.4",mark("t:1.4",closed(bl))) :- on("t:1.4").
% t:1.5
on("t:1.5").
holds(if(c("t:1.5"),o("t:1.5"))) :- on("t:1.5").
fired("t:1.5",if(c("t:1.5"),o("t:1.5"))) :- on("t:1.5").
holds(against(if(c("t:1.5"),o("t:1.5")),plan(sp("a")))) :- on("t:1.5").
fired("t:1.5",against(if(c("t:1.5"),o("t:1.5")),plan(sp("a")))) :- on("t:1.5").
holds(owuro(z(azozo))) :- holds(if(c("t:1.5"),o("t:1.5"))), fits(c("t:1.5"),P), holds(P), on("t:1.5").
fired("t:1.5",owuro(z(azozo))) :- holds(if(c("t:1.5"),o("t:1.5"))), fits(c("t:1.5"),P), holds(P), on("t:1.5").
used("t:1.5",owuro(z(azozo)),if(c("t:1.5"),o("t:1.5"))) :- holds(if(c("t:1.5"),o("t:1.5"))), fits(c("t:1.5"),P), holds(P), on("t:1.5").
used("t:1.5",owuro(z(azozo)),P) :- holds(if(c("t:1.5"),o("t:1.5"))), fits(c("t:1.5"),P), holds(P), on("t:1.5").
holds(neg(ezuyo(z(alazu)))) :- holds(if(c("t:1.5"),o("t:1.5"))), fits(P,o("t:1.5")), holds(neg(P)), on("t:1.5").
fired("t:1.5",neg(ezuyo(z(alazu)))) :- holds(if(c("t:1.5"),o("t:1.5"))), fits(P,o("t:1.5")), holds(neg(P)), on("t:1.5").
used("t:1.5",neg(ezuyo(z(alazu))),if(c("t:1.5"),o("t:1.5"))) :- holds(if(c("t:1.5"),o("t:1.5"))), fits(P,o("t:1.5")), holds(neg(P)), on("t:1.5").
used("t:1.5",neg(ezuyo(z(alazu))),neg(P)) :- holds(if(c("t:1.5"),o("t:1.5"))), fits(P,o("t:1.5")), holds(neg(P)), on("t:1.5").
mark("t:1.5",closed(bl)) :- on("t:1.5").
fired("t:1.5",mark("t:1.5",closed(bl))) :- on("t:1.5").
% t:1.6
on("t:1.6").
holds(owuro(z(azozo))) :- on("t:1.6").
fired("t:1.6",owuro(z(azozo))) :- on("t:1.6").
holds(cause(alazu,owuro(z(azozo)))) :- on("t:1.6").
fired("t:1.6",cause(alazu,owuro(z(azozo)))) :- on("t:1.6").
% t:1.7
on("t:1.7").
via("t:1.7",clues) :- on("t:1.7").
fired("t:1.7",via("t:1.7",clues)) :- on("t:1.7").
holds(view(azozo,uduru(z(alazu)))) :- on("t:1.7").
fired("t:1.7",view(azozo,uduru(z(alazu)))) :- on("t:1.7").
holds(view(azozo,erula)) :- on("t:1.7").
fired("t:1.7",view(azozo,erula)) :- on("t:1.7").
holds(view(azozo,cause(erula,uduru(z(alazu))))) :- on("t:1.7").
fired("t:1.7",view(azozo,cause(erula,uduru(z(alazu))))) :- on("t:1.7").
% t:1.8
on("t:1.8").
via("t:1.8",clues) :- on("t:1.8").
fired("t:1.8",via("t:1.8",clues)) :- on("t:1.8").
holds(view(azozo,neg(uduru(z(alazu))))) :- on("t:1.8").
fired("t:1.8",view(azozo,neg(uduru(z(alazu))))) :- on("t:1.8").

% Fits, from match().
fits(c("t:0.7"),ezuve(z(alazu))).
fits(ezuve(z(alazu)),c("t:0.7")).
fits(o("t:0.7"),owuro(z(azozo))).
fits(owuro(z(azozo)),o("t:0.7")).
fits(c("t:0.14"),isa(nm("t:0.13",bl),ugala)).
fits(isa(nm("t:0.13",bl),ugala),c("t:0.14")).
fits(c("t:0.14"),isa(nm("t:0.14",bl),ugala)).
fits(isa(nm("t:0.14",bl),ugala),c("t:0.14")).
fits(c("t:0.14"),isa(nm("t:0.18",bl),ugala)).
fits(isa(nm("t:0.18",bl),ugala),c("t:0.14")).
fits(c("t:0.14"),ugala).
fits(ugala,c("t:0.14")).
fits(o("t:0.14"),isa(nm("t:0.13",z),erula)).
fits(isa(nm("t:0.13",z),erula),o("t:0.14")).
fits(o("t:0.14"),isa(nm("t:0.14",z),erula)).
fits(isa(nm("t:0.14",z),erula),o("t:0.14")).
fits(o("t:0.14"),erula).
fits(erula,o("t:0.14")).
fits(o("t:0.14"),isa(nm("t:0.18",z),erula)).
fits(isa(nm("t:0.18",z),erula),o("t:0.14")).
fits(c("t:0.15"),ezalo).
fits(ezalo,c("t:0.15")).
fits(o("t:0.15"),ayebe(z(ahela),d(evela))).
fits(ayebe(z(ahela),d(evela)),o("t:0.15")).
fits(c("t:0.18"),isa(nm("t:0.13",bl),ugala)).
fits(isa(nm("t:0.13",bl),ugala),c("t:0.18")).
fits(c("t:0.18"),isa(nm("t:0.14",bl),ugala)).
fits(isa(nm("t:0.14",bl),ugala),c("t:0.18")).
fits(c("t:0.18"),isa(nm("t:0.18",bl),ugala)).
fits(isa(nm("t:0.18",bl),ugala),c("t:0.18")).
fits(c("t:0.18"),ugala).
fits(ugala,c("t:0.18")).
fits(o("t:0.18"),isa(nm("t:0.13",z),erula)).
fits(isa(nm("t:0.13",z),erula),o("t:0.18")).
fits(o("t:0.18"),isa(nm("t:0.14",z),erula)).
fits(isa(nm("t:0.14",z),erula),o("t:0.18")).
fits(o("t:0.18"),erula).
fits(erula,o("t:0.18")).
fits(o("t:0.18"),isa(nm("t:0.18",z),erula)).
fits(isa(nm("t:0.18",z),erula),o("t:0.18")).
fits(i("t:0.31",1),isa(nm("t:0.13",z),erula)).
fits(isa(nm("t:0.13",z),erula),i("t:0.31",1)).
fits(i("t:0.31",1),isa(nm("t:0.14",z),erula)).
fits(isa(nm("t:0.14",z),erula),i("t:0.31",1)).
fits(i("t:0.31",1),erula).
fits(erula,i("t:0.31",1)).
fits(i("t:0.31",1),isa(nm("t:0.18",z),erula)).
fits(isa(nm("t:0.18",z),erula),i("t:0.31",1)).
fits(i("t:0.31",2),isa(nm("t:0.13",bl),ugala)).
fits(isa(nm("t:0.13",bl),ugala),i("t:0.31",2)).
fits(i("t:0.31",2),isa(nm("t:0.14",bl),ugala)).
fits(isa(nm("t:0.14",bl),ugala),i("t:0.31",2)).
fits(i("t:0.31",2),isa(nm("t:0.18",bl),ugala)).
fits(isa(nm("t:0.18",bl),ugala),i("t:0.31",2)).
fits(i("t:0.31",2),ugala).
fits(ugala,i("t:0.31",2)).
fits(i("t:0.33",1),px(v(3),erula)).
fits(px(v(3),erula),i("t:0.33",1)).
fits(i("t:0.33",2),isa(nm("t:0.13",bl),ugala)).
fits(isa(nm("t:0.13",bl),ugala),i("t:0.33",2)).
fits(i("t:0.33",2),isa(nm("t:0.14",bl),ugala)).
fits(isa(nm("t:0.14",bl),ugala),i("t:0.33",2)).
fits(i("t:0.33",2),isa(nm("t:0.18",bl),ugala)).
fits(isa(nm("t:0.18",bl),ugala),i("t:0.33",2)).
fits(i("t:0.33",2),ugala).
fits(ugala,i("t:0.33",2)).
fits(c("t:1.4"),ezuyo(z(alazu))).
fits(ezuyo(z(alazu)),c("t:1.4")).
fits(o("t:1.4"),owuro(z(azozo))).
fits(owuro(z(azozo)),o("t:1.4")).
fits(c("t:1.5"),ezuyo(z(alazu))).
fits(ezuyo(z(alazu)),c("t:1.5")).
fits(o("t:1.5"),owuro(z(azozo))).
fits(owuro(z(azozo)),o("t:1.5")).
fits(if(c("t:1.4"),o("t:1.4")),if(c("t:1.5"),o("t:1.5"))).
fits(if(c("t:1.5"),o("t:1.5")),if(c("t:1.4"),o("t:1.4"))).

% Compound and prefix heads, from compoundHeads() and prefixHeads().
head(px(v(3),erula),erula).
