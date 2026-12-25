% t:0.0 = p1
% t:0.1 = p2
% t:0.2 = p3
% t:0.3 = p4
% t:0.4 = p5
% t:0.5 = p6
% t:0.6 = p7
% t:0.7 = p8
% t:0.8 = p9
% t:0.9 = k53
% t:0.10 = k53
% t:0.11 = k38
% t:0.12 = k54
% t:0.13 = k40
% t:0.14 = k41
% t:0.15 = k42
% t:0.16 = k43
% t:0.17 = k44
% t:0.18 = k45
% t:0.19 = k46
% t:0.20 = k55
% t:0.21 = k37
% t:0.22 = k47
% t:0.23 = k48
% t:0.24 = k49
% t:0.25 = k50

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
holds(say(rules,v,close,open,concrete,owuro(z(azozo)))) :- on("t:0.0").
fired("t:0.0",say(rules,v,close,open,concrete,owuro(z(azozo)))) :- on("t:0.0").
% t:0.1
on("t:0.1").
holds(say(rules,v,close,close,concrete,owuro(z(azozo)))) :- on("t:0.1").
fired("t:0.1",say(rules,v,close,close,concrete,owuro(z(azozo)))) :- on("t:0.1").
% t:0.2
on("t:0.2").
holds(owuro(z(azozo))) :- on("t:0.2").
fired("t:0.2",owuro(z(azozo))) :- on("t:0.2").
% t:0.3
on("t:0.3").
holds(say(alazu,v,close,open,abstract,owuro(z(azozo)))) :- on("t:0.3").
fired("t:0.3",say(alazu,v,close,open,abstract,owuro(z(azozo)))) :- on("t:0.3").
% t:0.4
on("t:0.4").
holds(say(ahela,v,close,close,abstract,owuro(z(azozo)))) :- on("t:0.4").
fired("t:0.4",say(ahela,v,close,close,abstract,owuro(z(azozo)))) :- on("t:0.4").
% t:0.5
on("t:0.5").
holds(say(alazu,d,close,open,abstract,ayebe(z(azozo),d(alazu)))) :- on("t:0.5").
fired("t:0.5",say(alazu,d,close,open,abstract,ayebe(z(azozo),d(alazu)))) :- on("t:0.5").
% t:0.6
on("t:0.6").
holds(say(rules,v,close,back,concrete,owuro(z(azozo)))) :- on("t:0.6").
fired("t:0.6",say(rules,v,close,back,concrete,owuro(z(azozo)))) :- on("t:0.6").
% t:0.7
on("t:0.7").
holds(say(sp("a"),v,back,open,abstract,owuro(z(azozo)))) :- on("t:0.7").
fired("t:0.7",say(sp("a"),v,back,open,abstract,owuro(z(azozo)))) :- on("t:0.7").
% t:0.8
on("t:0.8").
holds(say(sp("a"),v,close,close,abstract,owuro(z(azozo)))) :- on("t:0.8").
fired("t:0.8",say(sp("a"),v,close,close,abstract,owuro(z(azozo)))) :- on("t:0.8").
% t:0.9
on("t:0.9").
holds(ezuyo(z(alazu))) :- on("t:0.9").
fired("t:0.9",ezuyo(z(alazu))) :- on("t:0.9").
% t:0.10
on("t:0.10").
holds(say(rules,v,close,open,concrete,owuro(z(azozo)))) :- fits(c("t:0.10"),P), holds(P), on("t:0.10").
fired("t:0.10",say(rules,v,close,open,concrete,owuro(z(azozo)))) :- fits(c("t:0.10"),P), holds(P), on("t:0.10").
used("t:0.10",say(rules,v,close,open,concrete,owuro(z(azozo))),P) :- fits(c("t:0.10"),P), holds(P), on("t:0.10").
holds(neg(ezuyo(z(alazu)))) :- fits(P,o("t:0.10")), holds(neg(say(rules,v,close,open,concrete,P))), on("t:0.10").
fired("t:0.10",neg(ezuyo(z(alazu)))) :- fits(P,o("t:0.10")), holds(neg(say(rules,v,close,open,concrete,P))), on("t:0.10").
used("t:0.10",neg(ezuyo(z(alazu))),neg(say(rules,v,close,open,concrete,P))) :- fits(P,o("t:0.10")), holds(neg(say(rules,v,close,open,concrete,P))), on("t:0.10").
mark("t:0.10",closed(bl)) :- on("t:0.10").
fired("t:0.10",mark("t:0.10",closed(bl))) :- on("t:0.10").
% t:0.11
on("t:0.11").
holds(ezuyo(z(alazu))) :- on("t:0.11").
fired("t:0.11",ezuyo(z(alazu))) :- on("t:0.11").
% t:0.12
on("t:0.12").
holds(isa(azozo,odoze)) :- on("t:0.12").
fired("t:0.12",isa(azozo,odoze)) :- on("t:0.12").
% t:0.13
on("t:0.13").
holds(say(rules,v,close,open,concrete,owuro(z(X)))) :- holds(isa(X,odoze)), on("t:0.13").
fired("t:0.13",say(rules,v,close,open,concrete,owuro(z(X)))) :- holds(isa(X,odoze)), on("t:0.13").
used("t:0.13",say(rules,v,close,open,concrete,owuro(z(X))),isa(X,odoze)) :- holds(isa(X,odoze)), on("t:0.13").
% t:0.14
on("t:0.14").
holds(say(rules,v,close,close,concrete,owuro(z(X)))) :- holds(isa(X,odoze)), on("t:0.14").
fired("t:0.14",say(rules,v,close,close,concrete,owuro(z(X)))) :- holds(isa(X,odoze)), on("t:0.14").
used("t:0.14",say(rules,v,close,close,concrete,owuro(z(X))),isa(X,odoze)) :- holds(isa(X,odoze)), on("t:0.14").
% t:0.15
on("t:0.15").
holds(say(rules,v,close,open,concrete,owuro(z(every(odoze))))) :- on("t:0.15").
fired("t:0.15",say(rules,v,close,open,concrete,owuro(z(every(odoze))))) :- on("t:0.15").
holds(say(rules,v,close,open,concrete,owuro(z(X)))) :- holds(isa(X,odoze)), on("t:0.15").
fired("t:0.15",say(rules,v,close,open,concrete,owuro(z(X)))) :- holds(isa(X,odoze)), on("t:0.15").
used("t:0.15",say(rules,v,close,open,concrete,owuro(z(X))),isa(X,odoze)) :- holds(isa(X,odoze)), on("t:0.15").
% t:0.16
on("t:0.16").
holds(say(rules,v,close,close,concrete,owuro(z(every(odoze))))) :- on("t:0.16").
fired("t:0.16",say(rules,v,close,close,concrete,owuro(z(every(odoze))))) :- on("t:0.16").
holds(say(rules,v,close,close,concrete,owuro(z(X)))) :- holds(isa(X,odoze)), on("t:0.16").
fired("t:0.16",say(rules,v,close,close,concrete,owuro(z(X)))) :- holds(isa(X,odoze)), on("t:0.16").
used("t:0.16",say(rules,v,close,close,concrete,owuro(z(X))),isa(X,odoze)) :- holds(isa(X,odoze)), on("t:0.16").
% t:0.17
on("t:0.17").
holds(say(rules,v,close,open,concrete,owuro(z(ls("t:0.17",z))))) :- on("t:0.17").
fired("t:0.17",say(rules,v,close,open,concrete,owuro(z(ls("t:0.17",z))))) :- on("t:0.17").
holds(say(rules,v,close,open,concrete,owuro(z(X)))) :- member(ls("t:0.17",z),X,G), on("t:0.17").
fired("t:0.17",say(rules,v,close,open,concrete,owuro(z(X)))) :- member(ls("t:0.17",z),X,G), on("t:0.17").
mark("t:0.17",closed(z)) :- on("t:0.17").
fired("t:0.17",mark("t:0.17",closed(z))) :- on("t:0.17").
% t:0.18
on("t:0.18").
holds(say(rules,v,close,close,concrete,owuro(z(ls("t:0.18",z))))) :- on("t:0.18").
fired("t:0.18",say(rules,v,close,close,concrete,owuro(z(ls("t:0.18",z))))) :- on("t:0.18").
holds(say(rules,v,close,close,concrete,owuro(z(X)))) :- member(ls("t:0.18",z),X,G), on("t:0.18").
fired("t:0.18",say(rules,v,close,close,concrete,owuro(z(X)))) :- member(ls("t:0.18",z),X,G), on("t:0.18").
mark("t:0.18",closed(z)) :- on("t:0.18").
fired("t:0.18",mark("t:0.18",closed(z))) :- on("t:0.18").
% t:0.19
on("t:0.19").
holds(say(ls("t:0.19",b),b,close,open,resume,ezuyo(z(azozo),b(ls("t:0.19",b))))) :- on("t:0.19").
fired("t:0.19",say(ls("t:0.19",b),b,close,open,resume,ezuyo(z(azozo),b(ls("t:0.19",b))))) :- on("t:0.19").
holds(say(X,b,close,open,resume,ezuyo(z(azozo),b(X)))) :- member(ls("t:0.19",b),X,G), on("t:0.19").
fired("t:0.19",say(X,b,close,open,resume,ezuyo(z(azozo),b(X)))) :- member(ls("t:0.19",b),X,G), on("t:0.19").
mark("t:0.19",closed(b)) :- on("t:0.19").
fired("t:0.19",mark("t:0.19",closed(b))) :- on("t:0.19").
% t:0.20
on("t:0.20").
clash(say(rules,v,close,back,concrete,notall("t:0.20"))) :- fits(i("t:0.20",1),P1), holds(say(rules,v,close,back,concrete,P1)), fits(i("t:0.20",2),P2), holds(say(rules,v,close,back,concrete,P2)), on("t:0.20").
fired("t:0.20",say(rules,v,close,back,concrete,notall("t:0.20"))) :- fits(i("t:0.20",1),P1), holds(say(rules,v,close,back,concrete,P1)), fits(i("t:0.20",2),P2), holds(say(rules,v,close,back,concrete,P2)), on("t:0.20").
used("t:0.20",say(rules,v,close,back,concrete,notall("t:0.20")),say(rules,v,close,back,concrete,P1)) :- fits(i("t:0.20",1),P1), holds(say(rules,v,close,back,concrete,P1)), fits(i("t:0.20",2),P2), holds(say(rules,v,close,back,concrete,P2)), on("t:0.20").
used("t:0.20",say(rules,v,close,back,concrete,notall("t:0.20")),say(rules,v,close,back,concrete,P2)) :- fits(i("t:0.20",1),P1), holds(say(rules,v,close,back,concrete,P1)), fits(i("t:0.20",2),P2), holds(say(rules,v,close,back,concrete,P2)), on("t:0.20").
% t:0.21
on("t:0.21").
holds(say(rules,v,close,open,concrete,if(ezuyo(z(alazu)),owuro(z(azozo))))) :- on("t:0.21").
fired("t:0.21",say(rules,v,close,open,concrete,if(ezuyo(z(alazu)),owuro(z(azozo))))) :- on("t:0.21").
% t:0.22
on("t:0.22").
holds(say(rules,v,close,open,concrete,if(ezuyo(z(alazu)),owuro(z(azozo))))) :- on("t:0.22").
fired("t:0.22",say(rules,v,close,open,concrete,if(ezuyo(z(alazu)),owuro(z(azozo))))) :- on("t:0.22").
% t:0.23
on("t:0.23").
holds(say(rules,v,close,open,concrete,may(owuro(z(azozo))))) :- on("t:0.23").
fired("t:0.23",say(rules,v,close,open,concrete,may(owuro(z(azozo))))) :- on("t:0.23").
% t:0.24
on("t:0.24").
holds(say(rules,v,close,open,concrete,against(owuro(z(azozo)),plan(sp("a"))))) :- on("t:0.24").
fired("t:0.24",say(rules,v,close,open,concrete,against(owuro(z(azozo)),plan(sp("a"))))) :- on("t:0.24").
% t:0.25
on("t:0.25").
holds(say(rules,v,close,open,concrete,because(ezuyo(z(alazu)),owuro(z(azozo))))) :- on("t:0.25").
fired("t:0.25",say(rules,v,close,open,concrete,because(ezuyo(z(alazu)),owuro(z(azozo))))) :- on("t:0.25").

% Fits, from match().
fits(c("t:0.10"),ezuyo(z(alazu))).
fits(ezuyo(z(alazu)),c("t:0.10")).
fits(o("t:0.10"),owuro(z(azozo))).
fits(owuro(z(azozo)),o("t:0.10")).
fits(i("t:0.20",1),owuro(z(azozo))).
fits(owuro(z(azozo)),i("t:0.20",1)).
fits(i("t:0.20",2),owuro(z(alazu))).
fits(owuro(z(alazu)),i("t:0.20",2)).
fits(owuro(z(ls("t:0.18",z))),owuro(z(ls("t:0.17",z)))).

% Members, from claimMemberLists().
member(ls("t:0.17",z),azozo,1).
member(ls("t:0.17",z),alazu,2).
member(ls("t:0.18",z),azozo,1).
member(ls("t:0.18",z),alazu,2).
member(ls("t:0.19",b),ahela,1).
member(ls("t:0.19",b),alazu,2).
