% t:0.0 = m1
% t:0.1 = m2
% t:0.2 = m3
% t:0.3 = m4
% t:0.4 = m5
% t:0.5 = m6
% t:0.6 = m10
% t:0.7 = m11
% t:0.8 = m11
% t:0.9 = m12
% t:0.10 = m13
% t:0.11 = m14
% t:0.12 = m15
% t:0.13 = m16
% t:0.14 = m17
% t:0.15 = m18
% t:0.16 = m19
% t:0.17 = my1
% t:0.18 = my2
% t:0.19 = my3
% t:0.20 = my3
% t:0.21 = my4
% t:0.22 = my5
% t:0.23 = my6
% t:0.24 = my7
% t:0.25 = my8
% t:0.26 = my9
% t:0.27 = my10
% t:0.28 = my11
% t:0.29 = my12
% t:0.30 = my13
% t:0.31 = my14
% t:0.32 = my15
% t:0.33 = my16
% t:0.34 = my16
% t:0.35 = my18
% t:0.36 = m7
% t:0.37 = m8
% t:0.38 = m9
% t:0.39 = b6
% t:0.40 = my17
% t:0.41 = my17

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
{ holds(uduru(z(alazu))) } :- on("t:0.0").
fired("t:0.0",uduru(z(alazu))) :- holds(uduru(z(alazu))), on("t:0.0").
holds(may(uduru(z(alazu)))) :- on("t:0.0").
fired("t:0.0",may(uduru(z(alazu)))) :- on("t:0.0").
% t:0.1
on("t:0.1").
holds(neg(uduru(z(alazu)))) :- on("t:0.1").
fired("t:0.1",neg(uduru(z(alazu)))) :- on("t:0.1").
% t:0.2
on("t:0.2").
holds(uduru(z(alazu))) :- on("t:0.2").
fired("t:0.2",uduru(z(alazu))) :- on("t:0.2").
% t:0.3
on("t:0.3").
{ holds(uduru(z(alazu))) } :- on("t:0.3").
fired("t:0.3",uduru(z(alazu))) :- holds(uduru(z(alazu))), on("t:0.3").
holds(may(uduru(z(alazu)))) :- on("t:0.3").
fired("t:0.3",may(uduru(z(alazu)))) :- on("t:0.3").
% t:0.4
on("t:0.4").
{ holds(neg(uduru(z(alazu)))) } :- on("t:0.4").
fired("t:0.4",neg(uduru(z(alazu)))) :- holds(neg(uduru(z(alazu)))), on("t:0.4").
holds(may(neg(uduru(z(alazu))))) :- on("t:0.4").
fired("t:0.4",may(neg(uduru(z(alazu))))) :- on("t:0.4").
% t:0.5
on("t:0.5").
holds(uduru(z(alazu))) :- on("t:0.5").
fired("t:0.5",uduru(z(alazu))) :- on("t:0.5").
% t:0.6
on("t:0.6").
{ holds(if(c("t:0.6"),o("t:0.6"))) } :- on("t:0.6").
fired("t:0.6",if(c("t:0.6"),o("t:0.6"))) :- holds(if(c("t:0.6"),o("t:0.6"))), on("t:0.6").
holds(may(if(c("t:0.6"),o("t:0.6")))) :- on("t:0.6").
fired("t:0.6",may(if(c("t:0.6"),o("t:0.6")))) :- on("t:0.6").
holds(ehohe(z(alazu))) :- holds(if(c("t:0.6"),o("t:0.6"))), fits(c("t:0.6"),P), holds(P), on("t:0.6").
fired("t:0.6",ehohe(z(alazu))) :- holds(if(c("t:0.6"),o("t:0.6"))), fits(c("t:0.6"),P), holds(P), on("t:0.6").
used("t:0.6",ehohe(z(alazu)),if(c("t:0.6"),o("t:0.6"))) :- holds(if(c("t:0.6"),o("t:0.6"))), fits(c("t:0.6"),P), holds(P), on("t:0.6").
used("t:0.6",ehohe(z(alazu)),P) :- holds(if(c("t:0.6"),o("t:0.6"))), fits(c("t:0.6"),P), holds(P), on("t:0.6").
holds(neg(owuro(z(azozo)))) :- holds(if(c("t:0.6"),o("t:0.6"))), fits(P,o("t:0.6")), holds(neg(P)), on("t:0.6").
fired("t:0.6",neg(owuro(z(azozo)))) :- holds(if(c("t:0.6"),o("t:0.6"))), fits(P,o("t:0.6")), holds(neg(P)), on("t:0.6").
used("t:0.6",neg(owuro(z(azozo))),if(c("t:0.6"),o("t:0.6"))) :- holds(if(c("t:0.6"),o("t:0.6"))), fits(P,o("t:0.6")), holds(neg(P)), on("t:0.6").
used("t:0.6",neg(owuro(z(azozo))),neg(P)) :- holds(if(c("t:0.6"),o("t:0.6"))), fits(P,o("t:0.6")), holds(neg(P)), on("t:0.6").
mark("t:0.6",closed(bl)) :- on("t:0.6").
fired("t:0.6",mark("t:0.6",closed(bl))) :- on("t:0.6").
% t:0.7
on("t:0.7").
holds(owuro(z(azozo))) :- on("t:0.7").
fired("t:0.7",owuro(z(azozo))) :- on("t:0.7").
% t:0.8
on("t:0.8").
holds(if(c("t:0.8"),may(o("t:0.8")))) :- on("t:0.8").
fired("t:0.8",if(c("t:0.8"),may(o("t:0.8")))) :- on("t:0.8").
{ holds(ehohe(z(alazu))) } :- holds(if(c("t:0.8"),may(o("t:0.8")))), fits(c("t:0.8"),P), holds(P), on("t:0.8").
fired("t:0.8",ehohe(z(alazu))) :- holds(ehohe(z(alazu))), holds(if(c("t:0.8"),may(o("t:0.8")))), fits(c("t:0.8"),P), holds(P), on("t:0.8").
used("t:0.8",ehohe(z(alazu)),if(c("t:0.8"),may(o("t:0.8")))) :- holds(ehohe(z(alazu))), holds(if(c("t:0.8"),may(o("t:0.8")))), fits(c("t:0.8"),P), holds(P), on("t:0.8").
used("t:0.8",ehohe(z(alazu)),P) :- holds(ehohe(z(alazu))), holds(if(c("t:0.8"),may(o("t:0.8")))), fits(c("t:0.8"),P), holds(P), on("t:0.8").
mark("t:0.8",closed(bl)) :- on("t:0.8").
fired("t:0.8",mark("t:0.8",closed(bl))) :- on("t:0.8").
% t:0.9
on("t:0.9").
holds(owuro(z(azozo))) :- on("t:0.9").
fired("t:0.9",owuro(z(azozo))) :- on("t:0.9").
% t:0.10
on("t:0.10").
holds(if(may(c("t:0.10")),o("t:0.10"))) :- on("t:0.10").
fired("t:0.10",if(may(c("t:0.10")),o("t:0.10"))) :- on("t:0.10").
holds(may(P)) :- fits(c("t:0.10"),P), holds(P), on("t:0.10").
fired("t:0.10",may(P)) :- fits(c("t:0.10"),P), holds(P), on("t:0.10").
used("t:0.10",may(P),P) :- fits(c("t:0.10"),P), holds(P), on("t:0.10").
holds(ehohe(z(alazu))) :- holds(if(may(c("t:0.10")),o("t:0.10"))), fits(c("t:0.10"),P), holds(may(P)), on("t:0.10").
fired("t:0.10",ehohe(z(alazu))) :- holds(if(may(c("t:0.10")),o("t:0.10"))), fits(c("t:0.10"),P), holds(may(P)), on("t:0.10").
used("t:0.10",ehohe(z(alazu)),if(may(c("t:0.10")),o("t:0.10"))) :- holds(if(may(c("t:0.10")),o("t:0.10"))), fits(c("t:0.10"),P), holds(may(P)), on("t:0.10").
used("t:0.10",ehohe(z(alazu)),may(P)) :- holds(if(may(c("t:0.10")),o("t:0.10"))), fits(c("t:0.10"),P), holds(may(P)), on("t:0.10").
mark("t:0.10",closed(bl)) :- on("t:0.10").
fired("t:0.10",mark("t:0.10",closed(bl))) :- on("t:0.10").
% t:0.11
on("t:0.11").
{ maybe("t:0.11") } :- on("t:0.11").
fired("t:0.11",maybe("t:0.11")) :- maybe("t:0.11"), on("t:0.11").
{ holds(owuro(z(azozo))) } :- maybe("t:0.11"), on("t:0.11").
fired("t:0.11",owuro(z(azozo))) :- holds(owuro(z(azozo))), maybe("t:0.11"), on("t:0.11").
{ holds(eruvo(z(azozo))) } :- maybe("t:0.11"), on("t:0.11").
fired("t:0.11",eruvo(z(azozo))) :- holds(eruvo(z(azozo))), maybe("t:0.11"), on("t:0.11").
some("t:0.11") :- fits(i("t:0.11",1),P1), holds(P1), maybe("t:0.11"), on("t:0.11").
fired("t:0.11",some("t:0.11")) :- fits(i("t:0.11",1),P1), holds(P1), maybe("t:0.11"), on("t:0.11").
used("t:0.11",some("t:0.11"),P1) :- fits(i("t:0.11",1),P1), holds(P1), maybe("t:0.11"), on("t:0.11").
some("t:0.11") :- fits(i("t:0.11",2),P2), holds(P2), maybe("t:0.11"), on("t:0.11").
fired("t:0.11",some("t:0.11")) :- fits(i("t:0.11",2),P2), holds(P2), maybe("t:0.11"), on("t:0.11").
used("t:0.11",some("t:0.11"),P2) :- fits(i("t:0.11",2),P2), holds(P2), maybe("t:0.11"), on("t:0.11").
clash(noneof("t:0.11")) :- not some("t:0.11"), maybe("t:0.11"), on("t:0.11").
fired("t:0.11",noneof("t:0.11")) :- not some("t:0.11"), maybe("t:0.11"), on("t:0.11").
holds(owuro(z(azozo))) :- fits(N2,i("t:0.11",2)), holds(neg(N2)), maybe("t:0.11"), on("t:0.11").
fired("t:0.11",owuro(z(azozo))) :- fits(N2,i("t:0.11",2)), holds(neg(N2)), maybe("t:0.11"), on("t:0.11").
used("t:0.11",owuro(z(azozo)),neg(N2)) :- fits(N2,i("t:0.11",2)), holds(neg(N2)), maybe("t:0.11"), on("t:0.11").
holds(eruvo(z(azozo))) :- fits(N1,i("t:0.11",1)), holds(neg(N1)), maybe("t:0.11"), on("t:0.11").
fired("t:0.11",eruvo(z(azozo))) :- fits(N1,i("t:0.11",1)), holds(neg(N1)), maybe("t:0.11"), on("t:0.11").
used("t:0.11",eruvo(z(azozo)),neg(N1)) :- fits(N1,i("t:0.11",1)), holds(neg(N1)), maybe("t:0.11"), on("t:0.11").
holds(neg(eruvo(z(azozo)))) :- fits(i("t:0.11",1),P1), holds(P1), maybe("t:0.11"), on("t:0.11").
fired("t:0.11",neg(eruvo(z(azozo)))) :- fits(i("t:0.11",1),P1), holds(P1), maybe("t:0.11"), on("t:0.11").
used("t:0.11",neg(eruvo(z(azozo))),P1) :- fits(i("t:0.11",1),P1), holds(P1), maybe("t:0.11"), on("t:0.11").
holds(neg(owuro(z(azozo)))) :- fits(i("t:0.11",2),P2), holds(P2), maybe("t:0.11"), on("t:0.11").
fired("t:0.11",neg(owuro(z(azozo)))) :- fits(i("t:0.11",2),P2), holds(P2), maybe("t:0.11"), on("t:0.11").
used("t:0.11",neg(owuro(z(azozo))),P2) :- fits(i("t:0.11",2),P2), holds(P2), maybe("t:0.11"), on("t:0.11").
% t:0.12
on("t:0.12").
{ holds(isa(ahela,ogoze)) } :- on("t:0.12").
fired("t:0.12",isa(ahela,ogoze)) :- holds(isa(ahela,ogoze)), on("t:0.12").
holds(may(isa(ahela,ogoze))) :- on("t:0.12").
fired("t:0.12",may(isa(ahela,ogoze))) :- on("t:0.12").
% t:0.13
on("t:0.13").
{ holds(ezuve(z(X))) } :- holds(isa(X,ogoze)), not holds(neg(ezuve(z(X)))), on("t:0.13").
fired("t:0.13",ezuve(z(X))) :- holds(ezuve(z(X))), holds(isa(X,ogoze)), not holds(neg(ezuve(z(X)))), on("t:0.13").
used("t:0.13",ezuve(z(X)),isa(X,ogoze)) :- holds(ezuve(z(X))), holds(isa(X,ogoze)), not holds(neg(ezuve(z(X)))), on("t:0.13").
holds(ezuve(z(X))) :- holds(isa(X,ogoze)), not holds(neg(ezuve(z(X)))), switch(defaults), on("t:0.13").
fired("t:0.13",ezuve(z(X))) :- holds(isa(X,ogoze)), not holds(neg(ezuve(z(X)))), switch(defaults), on("t:0.13").
used("t:0.13",ezuve(z(X)),isa(X,ogoze)) :- holds(isa(X,ogoze)), not holds(neg(ezuve(z(X)))), switch(defaults), on("t:0.13").
% t:0.14
on("t:0.14").
likely("t:0.14",v(70)) :- on("t:0.14").
fired("t:0.14",likely("t:0.14",v(70))) :- on("t:0.14").
{ holds(uduru(z(alazu))) } :- on("t:0.14").
fired("t:0.14",uduru(z(alazu))) :- holds(uduru(z(alazu))), on("t:0.14").
% t:0.15
on("t:0.15").
holds(uduru(z(alazu))) :- on("t:0.15").
fired("t:0.15",uduru(z(alazu))) :- on("t:0.15").
% t:0.16
on("t:0.16").
holds(neg(uduru(z(alazu)))) :- on("t:0.16").
fired("t:0.16",neg(uduru(z(alazu)))) :- on("t:0.16").
% t:0.17
on("t:0.17").
{ maybe("t:0.17") } :- on("t:0.17").
fired("t:0.17",maybe("t:0.17")) :- maybe("t:0.17"), on("t:0.17").
holds(owuro(z(ls("t:0.17",z)))) :- maybe("t:0.17"), on("t:0.17").
fired("t:0.17",owuro(z(ls("t:0.17",z)))) :- maybe("t:0.17"), on("t:0.17").
holds(may(owuro(z(ls("t:0.17",z))))) :- on("t:0.17").
fired("t:0.17",may(owuro(z(ls("t:0.17",z))))) :- on("t:0.17").
holds(owuro(z(X))) :- member(ls("t:0.17",z),X,G), maybe("t:0.17"), on("t:0.17").
fired("t:0.17",owuro(z(X))) :- member(ls("t:0.17",z),X,G), maybe("t:0.17"), on("t:0.17").
holds(neg(owuro(z(X)))) :- named(X), X!=alazu, X!=azozo, maybe("t:0.17"), on("t:0.17").
fired("t:0.17",neg(owuro(z(X)))) :- named(X), X!=alazu, X!=azozo, maybe("t:0.17"), on("t:0.17").
% t:0.18
on("t:0.18").
{ maybe("t:0.18") } :- on("t:0.18").
fired("t:0.18",maybe("t:0.18")) :- maybe("t:0.18"), on("t:0.18").
clash(notall("t:0.18")) :- fits(i("t:0.18",1),P1), holds(P1), fits(i("t:0.18",2),P2), holds(P2), maybe("t:0.18"), on("t:0.18").
fired("t:0.18",notall("t:0.18")) :- fits(i("t:0.18",1),P1), holds(P1), fits(i("t:0.18",2),P2), holds(P2), maybe("t:0.18"), on("t:0.18").
used("t:0.18",notall("t:0.18"),P1) :- fits(i("t:0.18",1),P1), holds(P1), fits(i("t:0.18",2),P2), holds(P2), maybe("t:0.18"), on("t:0.18").
used("t:0.18",notall("t:0.18"),P2) :- fits(i("t:0.18",1),P1), holds(P1), fits(i("t:0.18",2),P2), holds(P2), maybe("t:0.18"), on("t:0.18").
% t:0.19
on("t:0.19").
holds(owuro(z(azozo))) :- on("t:0.19").
fired("t:0.19",owuro(z(azozo))) :- on("t:0.19").
% t:0.20
on("t:0.20").
holds(eruvo(z(azozo))) :- on("t:0.20").
fired("t:0.20",eruvo(z(azozo))) :- on("t:0.20").
% t:0.21
on("t:0.21").
{ holds(say(sp("a"),v,close,open,abstract,owuro(z(azozo)))) } :- on("t:0.21").
fired("t:0.21",say(sp("a"),v,close,open,abstract,owuro(z(azozo)))) :- holds(say(sp("a"),v,close,open,abstract,owuro(z(azozo)))), on("t:0.21").
holds(may(say(sp("a"),v,close,open,abstract,owuro(z(azozo))))) :- on("t:0.21").
fired("t:0.21",may(say(sp("a"),v,close,open,abstract,owuro(z(azozo))))) :- on("t:0.21").
% t:0.22
on("t:0.22").
{ maybe("t:0.22") } :- on("t:0.22").
fired("t:0.22",maybe("t:0.22")) :- maybe("t:0.22"), on("t:0.22").
holds(owuro(z(X))) :- holds(isa(X,odoze)), maybe("t:0.22"), on("t:0.22").
fired("t:0.22",owuro(z(X))) :- holds(isa(X,odoze)), maybe("t:0.22"), on("t:0.22").
used("t:0.22",owuro(z(X)),isa(X,odoze)) :- holds(isa(X,odoze)), maybe("t:0.22"), on("t:0.22").
% t:0.23
on("t:0.23").
{ holds(owuro(z(X))) } :- holds(isa(X,odoze)), on("t:0.23").
fired("t:0.23",owuro(z(X))) :- holds(owuro(z(X))), holds(isa(X,odoze)), on("t:0.23").
used("t:0.23",owuro(z(X)),isa(X,odoze)) :- holds(owuro(z(X))), holds(isa(X,odoze)), on("t:0.23").
holds(may(owuro(z(X)))) :- holds(isa(X,odoze)), on("t:0.23").
fired("t:0.23",may(owuro(z(X)))) :- holds(isa(X,odoze)), on("t:0.23").
used("t:0.23",may(owuro(z(X))),isa(X,odoze)) :- holds(isa(X,odoze)), on("t:0.23").
% t:0.24
on("t:0.24").
holds(isa(azozo,odoze)) :- on("t:0.24").
fired("t:0.24",isa(azozo,odoze)) :- on("t:0.24").
% t:0.25
on("t:0.25").
{ maybe("t:0.25") } :- on("t:0.25").
fired("t:0.25",maybe("t:0.25")) :- maybe("t:0.25"), on("t:0.25").
holds(owuro(z(azozo))) :- maybe("t:0.25"), on("t:0.25").
fired("t:0.25",owuro(z(azozo))) :- maybe("t:0.25"), on("t:0.25").
always(owuro(z(azozo))) :- maybe("t:0.25"), on("t:0.25").
fired("t:0.25",always(owuro(z(azozo)))) :- maybe("t:0.25"), on("t:0.25").
% t:0.26
on("t:0.26").
{ holds(owuro(z(azozo))) } :- on("t:0.26").
fired("t:0.26",owuro(z(azozo))) :- holds(owuro(z(azozo))), on("t:0.26").
holds(may(owuro(z(azozo)))) :- on("t:0.26").
fired("t:0.26",may(owuro(z(azozo)))) :- on("t:0.26").
always(may(owuro(z(azozo)))) :- on("t:0.26").
fired("t:0.26",always(may(owuro(z(azozo))))) :- on("t:0.26").
clash(always(may(owuro(z(azozo))))) :- never(owuro(z(azozo))), on("t:0.26").
fired("t:0.26",always(may(owuro(z(azozo))))) :- never(owuro(z(azozo))), on("t:0.26").
used("t:0.26",always(may(owuro(z(azozo)))),never(owuro(z(azozo)))) :- never(owuro(z(azozo))), on("t:0.26").
clash(always(may(owuro(z(azozo))))) :- never(P), fits(P,owuro(z(azozo))), on("t:0.26").
fired("t:0.26",always(may(owuro(z(azozo))))) :- never(P), fits(P,owuro(z(azozo))), on("t:0.26").
used("t:0.26",always(may(owuro(z(azozo)))),never(P)) :- never(P), fits(P,owuro(z(azozo))), on("t:0.26").
% t:0.27
on("t:0.27").
holds(neg(owuro(z(azozo)))) :- on("t:0.27").
fired("t:0.27",neg(owuro(z(azozo)))) :- on("t:0.27").
never(owuro(z(azozo))) :- on("t:0.27").
fired("t:0.27",never(owuro(z(azozo)))) :- on("t:0.27").
% t:0.28
on("t:0.28").
holds(neg(owuro(z(azozo)))) :- on("t:0.28").
fired("t:0.28",neg(owuro(z(azozo)))) :- on("t:0.28").
% t:0.29
on("t:0.29").
holds(neg(owuro(z(azozo)))) :- on("t:0.29").
fired("t:0.29",neg(owuro(z(azozo)))) :- on("t:0.29").
holds(neg(eruvo(z(azozo)))) :- on("t:0.29").
fired("t:0.29",neg(eruvo(z(azozo)))) :- on("t:0.29").
% t:0.30
on("t:0.30").
holds(owuro(z(azozo))) :- on("t:0.30").
fired("t:0.30",owuro(z(azozo))) :- on("t:0.30").
% t:0.31
on("t:0.31").
holds(onlyif(may(c("t:0.31")),o("t:0.31"))) :- on("t:0.31").
fired("t:0.31",onlyif(may(c("t:0.31")),o("t:0.31"))) :- on("t:0.31").
holds(may(P)) :- fits(c("t:0.31"),P), holds(P), on("t:0.31").
fired("t:0.31",may(P)) :- fits(c("t:0.31"),P), holds(P), on("t:0.31").
used("t:0.31",may(P),P) :- fits(c("t:0.31"),P), holds(P), on("t:0.31").
holds(neg(owuro(z(azozo)))) :- holds(onlyif(may(c("t:0.31")),o("t:0.31"))), fits(P,c("t:0.31")), holds(neg(may(P))), on("t:0.31").
fired("t:0.31",neg(owuro(z(azozo)))) :- holds(onlyif(may(c("t:0.31")),o("t:0.31"))), fits(P,c("t:0.31")), holds(neg(may(P))), on("t:0.31").
used("t:0.31",neg(owuro(z(azozo))),onlyif(may(c("t:0.31")),o("t:0.31"))) :- holds(onlyif(may(c("t:0.31")),o("t:0.31"))), fits(P,c("t:0.31")), holds(neg(may(P))), on("t:0.31").
used("t:0.31",neg(owuro(z(azozo))),neg(may(P))) :- holds(onlyif(may(c("t:0.31")),o("t:0.31"))), fits(P,c("t:0.31")), holds(neg(may(P))), on("t:0.31").
{ holds(ezuve(z(alazu))) } :- holds(onlyif(may(c("t:0.31")),o("t:0.31"))), fits(o("t:0.31"),P), holds(P), on("t:0.31").
fired("t:0.31",ezuve(z(alazu))) :- holds(ezuve(z(alazu))), holds(onlyif(may(c("t:0.31")),o("t:0.31"))), fits(o("t:0.31"),P), holds(P), on("t:0.31").
used("t:0.31",ezuve(z(alazu)),onlyif(may(c("t:0.31")),o("t:0.31"))) :- holds(ezuve(z(alazu))), holds(onlyif(may(c("t:0.31")),o("t:0.31"))), fits(o("t:0.31"),P), holds(P), on("t:0.31").
used("t:0.31",ezuve(z(alazu)),P) :- holds(ezuve(z(alazu))), holds(onlyif(may(c("t:0.31")),o("t:0.31"))), fits(o("t:0.31"),P), holds(P), on("t:0.31").
holds(may(ezuve(z(alazu)))) :- holds(onlyif(may(c("t:0.31")),o("t:0.31"))), fits(o("t:0.31"),P), holds(P), on("t:0.31").
fired("t:0.31",may(ezuve(z(alazu)))) :- holds(onlyif(may(c("t:0.31")),o("t:0.31"))), fits(o("t:0.31"),P), holds(P), on("t:0.31").
used("t:0.31",may(ezuve(z(alazu))),onlyif(may(c("t:0.31")),o("t:0.31"))) :- holds(onlyif(may(c("t:0.31")),o("t:0.31"))), fits(o("t:0.31"),P), holds(P), on("t:0.31").
used("t:0.31",may(ezuve(z(alazu))),P) :- holds(onlyif(may(c("t:0.31")),o("t:0.31"))), fits(o("t:0.31"),P), holds(P), on("t:0.31").
mark("t:0.31",closed(bl)) :- on("t:0.31").
fired("t:0.31",mark("t:0.31",closed(bl))) :- on("t:0.31").
% t:0.32
on("t:0.32").
holds(iff(may(c("t:0.32")),o("t:0.32"))) :- on("t:0.32").
fired("t:0.32",iff(may(c("t:0.32")),o("t:0.32"))) :- on("t:0.32").
holds(may(P)) :- fits(c("t:0.32"),P), holds(P), on("t:0.32").
fired("t:0.32",may(P)) :- fits(c("t:0.32"),P), holds(P), on("t:0.32").
used("t:0.32",may(P),P) :- fits(c("t:0.32"),P), holds(P), on("t:0.32").
holds(owuro(z(azozo))) :- holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(c("t:0.32"),P), holds(may(P)), on("t:0.32").
fired("t:0.32",owuro(z(azozo))) :- holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(c("t:0.32"),P), holds(may(P)), on("t:0.32").
used("t:0.32",owuro(z(azozo)),iff(may(c("t:0.32")),o("t:0.32"))) :- holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(c("t:0.32"),P), holds(may(P)), on("t:0.32").
used("t:0.32",owuro(z(azozo)),may(P)) :- holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(c("t:0.32"),P), holds(may(P)), on("t:0.32").
holds(neg(owuro(z(azozo)))) :- holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(P,c("t:0.32")), holds(neg(may(P))), on("t:0.32").
fired("t:0.32",neg(owuro(z(azozo)))) :- holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(P,c("t:0.32")), holds(neg(may(P))), on("t:0.32").
used("t:0.32",neg(owuro(z(azozo))),iff(may(c("t:0.32")),o("t:0.32"))) :- holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(P,c("t:0.32")), holds(neg(may(P))), on("t:0.32").
used("t:0.32",neg(owuro(z(azozo))),neg(may(P))) :- holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(P,c("t:0.32")), holds(neg(may(P))), on("t:0.32").
{ holds(ezuve(z(alazu))) } :- holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(o("t:0.32"),P), holds(P), on("t:0.32").
fired("t:0.32",ezuve(z(alazu))) :- holds(ezuve(z(alazu))), holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(o("t:0.32"),P), holds(P), on("t:0.32").
used("t:0.32",ezuve(z(alazu)),iff(may(c("t:0.32")),o("t:0.32"))) :- holds(ezuve(z(alazu))), holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(o("t:0.32"),P), holds(P), on("t:0.32").
used("t:0.32",ezuve(z(alazu)),P) :- holds(ezuve(z(alazu))), holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(o("t:0.32"),P), holds(P), on("t:0.32").
holds(may(ezuve(z(alazu)))) :- holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(o("t:0.32"),P), holds(P), on("t:0.32").
fired("t:0.32",may(ezuve(z(alazu)))) :- holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(o("t:0.32"),P), holds(P), on("t:0.32").
used("t:0.32",may(ezuve(z(alazu))),iff(may(c("t:0.32")),o("t:0.32"))) :- holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(o("t:0.32"),P), holds(P), on("t:0.32").
used("t:0.32",may(ezuve(z(alazu))),P) :- holds(iff(may(c("t:0.32")),o("t:0.32"))), fits(o("t:0.32"),P), holds(P), on("t:0.32").
mark("t:0.32",closed(bl)) :- on("t:0.32").
fired("t:0.32",mark("t:0.32",closed(bl))) :- on("t:0.32").
% t:0.33
on("t:0.33").
holds(ezuve(z(alazu))) :- on("t:0.33").
fired("t:0.33",ezuve(z(alazu))) :- on("t:0.33").
% t:0.34
on("t:0.34").
holds(onlyif(c("t:0.34"),may(o("t:0.34")))) :- on("t:0.34").
fired("t:0.34",onlyif(c("t:0.34"),may(o("t:0.34")))) :- on("t:0.34").
{ holds(owuro(z(azozo))) } :- holds(onlyif(c("t:0.34"),may(o("t:0.34")))), fits(c("t:0.34"),P), holds(P), on("t:0.34").
fired("t:0.34",owuro(z(azozo))) :- holds(owuro(z(azozo))), holds(onlyif(c("t:0.34"),may(o("t:0.34")))), fits(c("t:0.34"),P), holds(P), on("t:0.34").
used("t:0.34",owuro(z(azozo)),onlyif(c("t:0.34"),may(o("t:0.34")))) :- holds(owuro(z(azozo))), holds(onlyif(c("t:0.34"),may(o("t:0.34")))), fits(c("t:0.34"),P), holds(P), on("t:0.34").
used("t:0.34",owuro(z(azozo)),P) :- holds(owuro(z(azozo))), holds(onlyif(c("t:0.34"),may(o("t:0.34")))), fits(c("t:0.34"),P), holds(P), on("t:0.34").
holds(neg(owuro(z(azozo)))) :- holds(onlyif(c("t:0.34"),may(o("t:0.34")))), fits(P,c("t:0.34")), holds(neg(P)), on("t:0.34").
fired("t:0.34",neg(owuro(z(azozo)))) :- holds(onlyif(c("t:0.34"),may(o("t:0.34")))), fits(P,c("t:0.34")), holds(neg(P)), on("t:0.34").
used("t:0.34",neg(owuro(z(azozo))),onlyif(c("t:0.34"),may(o("t:0.34")))) :- holds(onlyif(c("t:0.34"),may(o("t:0.34")))), fits(P,c("t:0.34")), holds(neg(P)), on("t:0.34").
used("t:0.34",neg(owuro(z(azozo))),neg(P)) :- holds(onlyif(c("t:0.34"),may(o("t:0.34")))), fits(P,c("t:0.34")), holds(neg(P)), on("t:0.34").
mark("t:0.34",closed(bl)) :- on("t:0.34").
fired("t:0.34",mark("t:0.34",closed(bl))) :- on("t:0.34").
% t:0.35
on("t:0.35").
holds(abuvu(z(azozo),d(alazu))) :- on("t:0.35").
fired("t:0.35",abuvu(z(azozo),d(alazu))) :- on("t:0.35").
% t:0.36
on("t:0.36").
{ holds(view(azozo,uduru(z(alazu)))) } :- on("t:0.36").
fired("t:0.36",view(azozo,uduru(z(alazu)))) :- holds(view(azozo,uduru(z(alazu)))), on("t:0.36").
holds(may(view(azozo,uduru(z(alazu))))) :- on("t:0.36").
fired("t:0.36",may(view(azozo,uduru(z(alazu))))) :- on("t:0.36").
% t:0.37
on("t:0.37").
via("t:0.37",reported) :- on("t:0.37").
fired("t:0.37",via("t:0.37",reported)) :- on("t:0.37").
holds(view(azozo,neg(uduru(z(alazu))))) :- on("t:0.37").
fired("t:0.37",view(azozo,neg(uduru(z(alazu))))) :- on("t:0.37").
% t:0.38
on("t:0.38").
via("t:0.38",clues) :- on("t:0.38").
fired("t:0.38",via("t:0.38",clues)) :- on("t:0.38").
holds(view(azozo,may(uduru(z(alazu))))) :- on("t:0.38").
fired("t:0.38",view(azozo,may(uduru(z(alazu))))) :- on("t:0.38").
% t:0.39
on("t:0.39").
{ holds(view(azozo,uduru(z(alazu)))) } :- on("t:0.39").
fired("t:0.39",view(azozo,uduru(z(alazu)))) :- holds(view(azozo,uduru(z(alazu)))), on("t:0.39").
holds(may(view(azozo,uduru(z(alazu))))) :- on("t:0.39").
fired("t:0.39",may(view(azozo,uduru(z(alazu))))) :- on("t:0.39").
% t:0.40
on("t:0.40").
via("t:0.40",clues) :- on("t:0.40").
fired("t:0.40",via("t:0.40",clues)) :- on("t:0.40").
holds(view(azozo,uduru(z(alazu)))) :- on("t:0.40").
fired("t:0.40",view(azozo,uduru(z(alazu)))) :- on("t:0.40").
% t:0.41
on("t:0.41").
via("t:0.41",clues) :- on("t:0.41").
fired("t:0.41",via("t:0.41",clues)) :- on("t:0.41").
holds(view(azozo,may(ezuve(z(alazu))))) :- on("t:0.41").
fired("t:0.41",view(azozo,may(ezuve(z(alazu))))) :- on("t:0.41").
holds(neg(uduru(z(azozo)))) :- maybe("t:0.11"), on("t:0.11").
fired("t:0.11",neg(uduru(z(azozo)))) :- maybe("t:0.11"), on("t:0.11").
holds(neg(ehohe(z(azozo)))) :- maybe("t:0.11"), on("t:0.11").
fired("t:0.11",neg(ehohe(z(azozo)))) :- maybe("t:0.11"), on("t:0.11").
holds(neg(ezuve(z(azozo)))) :- maybe("t:0.11"), on("t:0.11").
fired("t:0.11",neg(ezuve(z(azozo)))) :- maybe("t:0.11"), on("t:0.11").
holds(neg(abuvu(z(azozo)))) :- maybe("t:0.11"), on("t:0.11").
fired("t:0.11",neg(abuvu(z(azozo)))) :- maybe("t:0.11"), on("t:0.11").
holds(neg(elseact(z(azozo)))) :- maybe("t:0.11"), on("t:0.11").
fired("t:0.11",neg(elseact(z(azozo)))) :- maybe("t:0.11"), on("t:0.11").

% Fits, from match().
fits(c("t:0.6"),owuro(z(azozo))).
fits(owuro(z(azozo)),c("t:0.6")).
fits(o("t:0.6"),ehohe(z(alazu))).
fits(ehohe(z(alazu)),o("t:0.6")).
fits(c("t:0.8"),owuro(z(azozo))).
fits(owuro(z(azozo)),c("t:0.8")).
fits(o("t:0.8"),ehohe(z(alazu))).
fits(ehohe(z(alazu)),o("t:0.8")).
fits(c("t:0.10"),owuro(z(azozo))).
fits(owuro(z(azozo)),c("t:0.10")).
fits(o("t:0.10"),ehohe(z(alazu))).
fits(ehohe(z(alazu)),o("t:0.10")).
fits(i("t:0.11",1),owuro(z(azozo))).
fits(owuro(z(azozo)),i("t:0.11",1)).
fits(i("t:0.11",2),eruvo(z(azozo))).
fits(eruvo(z(azozo)),i("t:0.11",2)).
fits(i("t:0.18",1),owuro(z(azozo))).
fits(owuro(z(azozo)),i("t:0.18",1)).
fits(i("t:0.18",2),eruvo(z(azozo))).
fits(eruvo(z(azozo)),i("t:0.18",2)).
fits(c("t:0.31"),ezuve(z(alazu))).
fits(ezuve(z(alazu)),c("t:0.31")).
fits(o("t:0.31"),owuro(z(azozo))).
fits(owuro(z(azozo)),o("t:0.31")).
fits(c("t:0.32"),ezuve(z(alazu))).
fits(ezuve(z(alazu)),c("t:0.32")).
fits(o("t:0.32"),owuro(z(azozo))).
fits(owuro(z(azozo)),o("t:0.32")).
fits(c("t:0.34"),ezuve(z(alazu))).
fits(ezuve(z(alazu)),c("t:0.34")).
fits(o("t:0.34"),owuro(z(azozo))).
fits(owuro(z(azozo)),o("t:0.34")).
fits(abuvu(z(azozo)),abuvu(z(azozo),d(alazu))).
fits(onlyif(may(c("t:0.31")),o("t:0.31")),iff(may(c("t:0.32")),o("t:0.32"))).

% Members, from claimMemberLists().
member(ls("t:0.17",z),azozo,1).
member(ls("t:0.17",z),alazu,2).

% Everyone: who the log names, and `else` for whoever it does not.
any(X) :- named(X).
any(X) :- holds(isa(X,K)).
named(else).
named(alazu).
named(azozo).
named(ahela).
