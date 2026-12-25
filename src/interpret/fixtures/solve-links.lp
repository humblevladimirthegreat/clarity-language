% t:0.0 = lk1
% t:0.1 = lk1
% t:0.2 = lk2
% t:0.3 = lk2
% t:0.4 = lk3
% t:1.0 = lk8
% t:2.0 = lk4
% t:2.1 = lk4
% t:2.2 = lk5
% t:2.3 = lk5
% t:2.4 = lk12
% t:3.0 = lk13
% t:4.0 = lk14
% t:5.0 = lk14
% t:6.0 = lk19
% t:6.1 = lk19
% t:6.2 = lk19
% t:6.3 = lk20
% t:6.4 = lk21
% t:7.0 = lk9
% t:8.0 = lk22
% t:8.1 = lk23
% t:9.0 = lk23
% t:10.0 = lk10
% t:11.0 = lk24
% t:12.0 = lk24
% t:13.0 = lk11
% t:13.1 = lk25
% t:14.0 = lk25
% t:15.0 = lk16
% t:16.0 = lk26
% t:17.0 = lk26
% t:18.0 = lk18
% t:19.0 = lk27
% t:20.0 = lk27
% t:20.1 = lk40
% t:21.0 = lk40
% t:21.1 = lk28
% t:21.2 = lk29
% t:21.3 = lk29
% t:21.4 = lk30
% t:21.5 = lk30
% t:21.6 = lk31
% t:21.7 = lk31
% t:21.8 = lk32
% t:21.9 = lk32
% t:21.10 = lk33
% t:21.11 = lk33
% t:21.12 = lk37
% t:22.0 = lk37
% t:22.1 = lk38
% t:23.0 = lk38
% t:23.1 = lk39
% t:24.0 = lk39
% t:24.1 = lk42
% t:24.2 = lk42
% t:25.0 = lk42
% t:25.1 = lk43
% t:26.0 = lk43
% t:26.1 = lk34
% t:26.2 = lk35
% t:26.3 = lk36
% t:26.4 = lk44
% t:26.5 = lk45
% t:26.6 = lk46
% t:26.7 = lk47
% t:26.8 = lk48
% t:26.9 = lk49
% t:26.10 = lk49
% t:26.11 = lk50
% t:26.12 = lk51
% t:26.13 = lk51
% t:26.14 = lk41
% t:26.15 = lk41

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
% t:0.1
on("t:0.1").
holds(eruvo(z(alazu))) :- on("t:0.1").
fired("t:0.1",eruvo(z(alazu))) :- on("t:0.1").
holds(cause(owuro(z(azozo)),eruvo(z(alazu)))) :- on("t:0.1").
fired("t:0.1",cause(owuro(z(azozo)),eruvo(z(alazu)))) :- on("t:0.1").
% t:0.2
on("t:0.2").
holds(neg(ezuve(z(alazu)))) :- on("t:0.2").
fired("t:0.2",neg(ezuve(z(alazu)))) :- on("t:0.2").
% t:0.3
on("t:0.3").
holds(eruvo(z(alazu))) :- on("t:0.3").
fired("t:0.3",eruvo(z(alazu))) :- on("t:0.3").
% t:0.4
on("t:0.4").
holds(ehohe(z(azozo))) :- on("t:0.4").
fired("t:0.4",ehohe(z(azozo))) :- on("t:0.4").
% t:1.0
on("t:1.0").
holds(ehohe(z(azozo))) :- on("t:1.0").
fired("t:1.0",ehohe(z(azozo))) :- on("t:1.0").
% t:2.0
on("t:2.0").
% t:2.1
on("t:2.1").
holds(eruvo(z(alazu))) :- on("t:2.1").
fired("t:2.1",eruvo(z(alazu))) :- on("t:2.1").
% t:2.2
on("t:2.2").
holds(ayebe(z(azozo),d(odoze))) :- on("t:2.2").
fired("t:2.2",ayebe(z(azozo),d(odoze))) :- on("t:2.2").
% t:2.3
on("t:2.3").
holds(eruvo(z(odoze))) :- on("t:2.3").
fired("t:2.3",eruvo(z(odoze))) :- on("t:2.3").
% t:2.4
on("t:2.4").
holds(owuro(z(alazu))) :- on("t:2.4").
fired("t:2.4",owuro(z(alazu))) :- on("t:2.4").
% t:3.0
on("t:3.0").
holds(neg(owuro(z(alazu)))) :- on("t:3.0").
fired("t:3.0",neg(owuro(z(alazu)))) :- on("t:3.0").
% t:4.0
on("t:4.0").
holds(owuro(z(azozo))) :- on("t:4.0").
fired("t:4.0",owuro(z(azozo))) :- on("t:4.0").
% t:5.0
on("t:5.0").
holds(owuro(z(azozo))) :- on("t:5.0").
fired("t:5.0",owuro(z(azozo))) :- on("t:5.0").
% t:6.0
on("t:6.0").
holds(isa(nm("t:6.0",z),odoze)) :- on("t:6.0").
fired("t:6.0",isa(nm("t:6.0",z),odoze)) :- on("t:6.0").
holds(isa(nm("t:6.0",d),ugede)) :- on("t:6.0").
fired("t:6.0",isa(nm("t:6.0",d),ugede)) :- on("t:6.0").
holds(ayebe(z(nm("t:6.0",z)),d(nm("t:6.0",d)))) :- on("t:6.0").
fired("t:6.0",ayebe(z(nm("t:6.0",z)),d(nm("t:6.0",d)))) :- on("t:6.0").
% t:6.1
on("t:6.1").
holds(isa(nm("t:6.1",z),ogoze)) :- on("t:6.1").
fired("t:6.1",isa(nm("t:6.1",z),ogoze)) :- on("t:6.1").
holds(ayebe(z(nm("t:6.1",z)),d(nm("t:6.0",z)))) :- on("t:6.1").
fired("t:6.1",ayebe(z(nm("t:6.1",z)),d(nm("t:6.0",z)))) :- on("t:6.1").
% t:6.2
on("t:6.2").
holds(owuro(z(nm("t:6.0",z)))) :- on("t:6.2").
fired("t:6.2",owuro(z(nm("t:6.0",z)))) :- on("t:6.2").
% t:6.3
on("t:6.3").
holds(ezuve(z(X))) :- holds(isa(X,ogoze)), on("t:6.3").
fired("t:6.3",ezuve(z(X))) :- holds(isa(X,ogoze)), on("t:6.3").
used("t:6.3",ezuve(z(X)),isa(X,ogoze)) :- holds(isa(X,ogoze)), on("t:6.3").
% t:6.4
on("t:6.4").
holds(isa(azozo,ogoze)) :- on("t:6.4").
fired("t:6.4",isa(azozo,ogoze)) :- on("t:6.4").
% t:7.0
on("t:7.0").
holds(neg(isa(azozo,ogoze))) :- on("t:7.0").
fired("t:7.0",neg(isa(azozo,ogoze))) :- on("t:7.0").
% t:8.0
on("t:8.0").
holds(owuro(z(ls("t:8.0",z)))) :- on("t:8.0").
fired("t:8.0",owuro(z(ls("t:8.0",z)))) :- on("t:8.0").
holds(owuro(z(X))) :- member(ls("t:8.0",z),X,G), on("t:8.0").
fired("t:8.0",owuro(z(X))) :- member(ls("t:8.0",z),X,G), on("t:8.0").
% t:8.1
on("t:8.1").
holds(ehohe(z(azozo))) :- on("t:8.1").
fired("t:8.1",ehohe(z(azozo))) :- on("t:8.1").
% t:9.0
on("t:9.0").
holds(owuro(z(alazu))) :- on("t:9.0").
fired("t:9.0",owuro(z(alazu))) :- on("t:9.0").
% t:10.0
on("t:10.0").
holds(owuro(z(alazu))) :- on("t:10.0").
fired("t:10.0",owuro(z(alazu))) :- on("t:10.0").
% t:11.0
on("t:11.0").
holds(eruvo(z(alazu))) :- on("t:11.0").
fired("t:11.0",eruvo(z(alazu))) :- on("t:11.0").
% t:12.0
on("t:12.0").
holds(owuro(z(azozo))) :- on("t:12.0").
fired("t:12.0",owuro(z(azozo))) :- on("t:12.0").
% t:13.0
on("t:13.0").
holds(owuro(z(alazu))) :- on("t:13.0").
fired("t:13.0",owuro(z(alazu))) :- on("t:13.0").
holds(owuro(z(azozo))) :- on("t:13.0").
fired("t:13.0",owuro(z(azozo))) :- on("t:13.0").
% t:13.1
on("t:13.1").
holds(owuro(z(azozo))) :- on("t:13.1").
fired("t:13.1",owuro(z(azozo))) :- on("t:13.1").
% t:14.0
on("t:14.0").
holds(ezuve(z(alazu))) :- on("t:14.0").
fired("t:14.0",ezuve(z(alazu))) :- on("t:14.0").
% t:15.0
on("t:15.0").
% t:16.0
on("t:16.0").
holds(isa(nm("t:16.0",z),uvaya)) :- on("t:16.0").
fired("t:16.0",isa(nm("t:16.0",z),uvaya)) :- on("t:16.0").
holds(owuro(z(nm("t:16.0",z)))) :- on("t:16.0").
fired("t:16.0",owuro(z(nm("t:16.0",z)))) :- on("t:16.0").
% t:17.0
on("t:17.0").
holds(owuro(z(alazu))) :- on("t:17.0").
fired("t:17.0",owuro(z(alazu))) :- on("t:17.0").
% t:18.0
on("t:18.0").
% t:19.0
on("t:19.0").
holds(owuro(z(azozo))) :- on("t:19.0").
fired("t:19.0",owuro(z(azozo))) :- on("t:19.0").
% t:20.0
on("t:20.0").
holds(isa(ahela,odoze)) :- on("t:20.0").
fired("t:20.0",isa(ahela,odoze)) :- on("t:20.0").
% t:20.1
on("t:20.1").
holds(eruvo(z(alazu))) :- on("t:20.1").
fired("t:20.1",eruvo(z(alazu))) :- on("t:20.1").
% t:21.0
on("t:21.0").
holds(owuro(z(azozo))) :- on("t:21.0").
fired("t:21.0",owuro(z(azozo))) :- on("t:21.0").
holds(eruvo(z(alazu))) :- on("t:21.0").
fired("t:21.0",eruvo(z(alazu))) :- on("t:21.0").
% t:21.1
on("t:21.1").
never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))) :- on("t:21.1").
fired("t:21.1",never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w))))) :- on("t:21.1").
clash(never(eba(z(listener(24))))) :- never(eba(z(listener(24)))), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
fired("t:21.1",never(eba(z(listener(24))))) :- never(eba(z(listener(24)))), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
used("t:21.1",never(eba(z(listener(24)))),never(eba(z(listener(24))))) :- never(eba(z(listener(24)))), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
used("t:21.1",never(eba(z(listener(24)))),never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w))))) :- never(eba(z(listener(24)))), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
clash(never(P)) :- never(P), fits(P,eba(z(listener(24)))), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
fired("t:21.1",never(P)) :- never(P), fits(P,eba(z(listener(24)))), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
used("t:21.1",never(P),never(P)) :- never(P), fits(P,eba(z(listener(24)))), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
used("t:21.1",never(P),never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w))))) :- never(P), fits(P,eba(z(listener(24)))), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
clash(always(eba(z(listener(24))))) :- always(eba(z(listener(24)))), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
fired("t:21.1",always(eba(z(listener(24))))) :- always(eba(z(listener(24)))), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
used("t:21.1",always(eba(z(listener(24)))),always(eba(z(listener(24))))) :- always(eba(z(listener(24)))), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
used("t:21.1",always(eba(z(listener(24)))),never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w))))) :- always(eba(z(listener(24)))), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
clash(always(P)) :- always(P), fits(eba(z(listener(24))),P), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
fired("t:21.1",always(P)) :- always(P), fits(eba(z(listener(24))),P), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
used("t:21.1",always(P),always(P)) :- always(P), fits(eba(z(listener(24))),P), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
used("t:21.1",always(P),never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w))))) :- always(P), fits(eba(z(listener(24))),P), never(except(eba(z(listener(24))),w(dt("lexReading:standIn","blarl",cl(avobo(z(we(24)),w(dt("hookJob:extraNoun","al",ohaha,w)))),w)))), on("t:21.1").
% t:21.2
on("t:21.2").
holds(ehohe(z(azozo),w(dt("hookJob:extraNoun","el",ohaha,w)))) :- on("t:21.2").
fired("t:21.2",ehohe(z(azozo),w(dt("hookJob:extraNoun","el",ohaha,w)))) :- on("t:21.2").
% t:21.3
on("t:21.3").
holds(ehohe(z(alazu),w(dt("hookJob:extraNoun","el",ohaha,w)))) :- on("t:21.3").
fired("t:21.3",ehohe(z(alazu),w(dt("hookJob:extraNoun","el",ohaha,w)))) :- on("t:21.3").
% t:21.4
on("t:21.4").
holds(ehohe(z(azozo),w(dt("hookJob:extraNoun","el",ohaha,w)))) :- on("t:21.4").
fired("t:21.4",ehohe(z(azozo),w(dt("hookJob:extraNoun","el",ohaha,w)))) :- on("t:21.4").
% t:21.5
on("t:21.5").
holds(neg(ehohe(z(alazu),w(dt("hookJob:extraNoun","el",ohaha,w))))) :- on("t:21.5").
fired("t:21.5",neg(ehohe(z(alazu),w(dt("hookJob:extraNoun","el",ohaha,w))))) :- on("t:21.5").
% t:21.6
on("t:21.6").
holds(isa(nm("t:21.6",d),ana)) :- on("t:21.6").
fired("t:21.6",isa(nm("t:21.6",d),ana)) :- on("t:21.6").
holds(aruyo(z(azozo),d(nm("t:21.6",d)),w(dt("hookJob:extraNoun","aol",abewo,w)))) :- on("t:21.6").
fired("t:21.6",aruyo(z(azozo),d(nm("t:21.6",d)),w(dt("hookJob:extraNoun","aol",abewo,w)))) :- on("t:21.6").
% t:21.7
on("t:21.7").
holds(aruyo(z(alazu),w(dt("hookJob:extraNoun","aol",abewo,w)))) :- on("t:21.7").
fired("t:21.7",aruyo(z(alazu),w(dt("hookJob:extraNoun","aol",abewo,w)))) :- on("t:21.7").
% t:21.8
on("t:21.8").
holds(ehohe(z(alazu))) :- on("t:21.8").
fired("t:21.8",ehohe(z(alazu))) :- on("t:21.8").
% t:21.9
on("t:21.9").
holds(ezuyo(z(azozo),d(cl(ehohe(z(alazu)))))) :- on("t:21.9").
fired("t:21.9",ezuyo(z(azozo),d(cl(ehohe(z(alazu)))))) :- on("t:21.9").
% t:21.10
on("t:21.10").
holds(ezuyo(z(azozo),d(cl(ehohe)),b(alazu))) :- on("t:21.10").
fired("t:21.10",ezuyo(z(azozo),d(cl(ehohe)),b(alazu))) :- on("t:21.10").
% t:21.11
on("t:21.11").
holds(alo(z(alazu),d(cl(ehohe)))) :- on("t:21.11").
fired("t:21.11",alo(z(alazu),d(cl(ehohe)))) :- on("t:21.11").
% t:21.12
holds(eruvo(z(alazu))) :- on("t:21.12").
fired("t:21.12",eruvo(z(alazu))) :- on("t:21.12").
% t:22.0
on("t:22.0").
holds(ezuve(z(alazu))) :- on("t:22.0").
fired("t:22.0",ezuve(z(alazu))) :- on("t:22.0").
% t:22.1
holds(eruvo(z(alazu))) :- on("t:22.1").
fired("t:22.1",eruvo(z(alazu))) :- on("t:22.1").
% t:23.0
on("t:23.0").
holds(ezuve(z(alazu))) :- on("t:23.0").
fired("t:23.0",ezuve(z(alazu))) :- on("t:23.0").
% t:23.1
on("t:23.1").
holds(isa(nm("t:23.1",z),uvaya)) :- on("t:23.1").
fired("t:23.1",isa(nm("t:23.1",z),uvaya)) :- on("t:23.1").
holds(owuro(z(nm("t:23.1",z)))) :- on("t:23.1").
fired("t:23.1",owuro(z(nm("t:23.1",z)))) :- on("t:23.1").
% t:24.0
on("t:24.0").
holds(neg(owuro(z(alazu)))) :- on("t:24.0").
fired("t:24.0",neg(owuro(z(alazu)))) :- on("t:24.0").
% t:24.1
on("t:24.1").
holds(isa(alazu,ebeze)) :- on("t:24.1").
fired("t:24.1",isa(alazu,ebeze)) :- on("t:24.1").
% t:24.2
on("t:24.2").
holds(ewobo(z(X))) :- holds(isa(X,ebeze)), X!=alazu, on("t:24.2").
fired("t:24.2",ewobo(z(X))) :- holds(isa(X,ebeze)), X!=alazu, on("t:24.2").
used("t:24.2",ewobo(z(X)),isa(X,ebeze)) :- holds(isa(X,ebeze)), X!=alazu, on("t:24.2").
% t:25.0
on("t:25.0").
holds(neg(ewobo(z(alazu)))) :- on("t:25.0").
fired("t:25.0",neg(ewobo(z(alazu)))) :- on("t:25.0").
% t:25.1
on("t:25.1").
holds(ewobo(z(ls("t:25.1",z)))) :- on("t:25.1").
fired("t:25.1",ewobo(z(ls("t:25.1",z)))) :- on("t:25.1").
holds(ewobo(z(X))) :- member(ls("t:25.1",z),X,G), X!=alazu, on("t:25.1").
fired("t:25.1",ewobo(z(X))) :- member(ls("t:25.1",z),X,G), X!=alazu, on("t:25.1").
holds(neg(ewobo(z(X)))) :- named(X), X!=alazu, X!=azozo, on("t:25.1").
fired("t:25.1",neg(ewobo(z(X)))) :- named(X), X!=alazu, X!=azozo, on("t:25.1").
% t:26.0
on("t:26.0").
holds(neg(ewobo(z(alazu)))) :- on("t:26.0").
fired("t:26.0",neg(ewobo(z(alazu)))) :- on("t:26.0").
% t:26.1
on("t:26.1").
holds(isa(nm("t:26.1",d),abeda)) :- on("t:26.1").
fired("t:26.1",isa(nm("t:26.1",d),abeda)) :- on("t:26.1").
holds(ugudo(z(azozo),d(nm("t:26.1",d)))) :- on("t:26.1").
fired("t:26.1",ugudo(z(azozo),d(nm("t:26.1",d)))) :- on("t:26.1").
holds(ozeda(z(azozo),d(nm("t:26.1",d)))) :- on("t:26.1").
fired("t:26.1",ozeda(z(azozo),d(nm("t:26.1",d)))) :- on("t:26.1").
% t:26.2
on("t:26.2").
holds(owuro(z(azozo))) :- on("t:26.2").
fired("t:26.2",owuro(z(azozo))) :- on("t:26.2").
holds(eruvo(z(azozo))) :- on("t:26.2").
fired("t:26.2",eruvo(z(azozo))) :- on("t:26.2").
% t:26.3
on("t:26.3").
holds(owuro(z(X))) :- member(ls("t:26.3",z),X,1), on("t:26.3").
fired("t:26.3",owuro(z(X))) :- member(ls("t:26.3",z),X,1), on("t:26.3").
holds(eruvo(z(X))) :- member(ls("t:26.3",z),X,2), on("t:26.3").
fired("t:26.3",eruvo(z(X))) :- member(ls("t:26.3",z),X,2), on("t:26.3").
mark("t:26.3",closed(z)) :- on("t:26.3").
fired("t:26.3",mark("t:26.3",closed(z))) :- on("t:26.3").
mark("t:26.3",closed(v)) :- on("t:26.3").
fired("t:26.3",mark("t:26.3",closed(v))) :- on("t:26.3").
% t:26.4
on("t:26.4").
holds(owuro(z(azozo))) :- on("t:26.4").
fired("t:26.4",owuro(z(azozo))) :- on("t:26.4").
holds(eruvo(z(azozo))) :- on("t:26.4").
fired("t:26.4",eruvo(z(azozo))) :- on("t:26.4").
% t:26.5
on("t:26.5").
holds(isa(nm("t:26.5",d1),abeda)) :- on("t:26.5").
fired("t:26.5",isa(nm("t:26.5",d1),abeda)) :- on("t:26.5").
holds(isa(nm("t:26.5",d2),alede)) :- on("t:26.5").
fired("t:26.5",isa(nm("t:26.5",d2),alede)) :- on("t:26.5").
holds(ugudo(z(azozo),d(nm("t:26.5",d1)))) :- on("t:26.5").
fired("t:26.5",ugudo(z(azozo),d(nm("t:26.5",d1)))) :- on("t:26.5").
holds(ozeda(z(azozo),d(nm("t:26.5",d2)))) :- on("t:26.5").
fired("t:26.5",ozeda(z(azozo),d(nm("t:26.5",d2)))) :- on("t:26.5").
% t:26.6
on("t:26.6").
holds(owuro(z(azozo))) :- on("t:26.6").
fired("t:26.6",owuro(z(azozo))) :- on("t:26.6").
holds(ezuve(z(alazu))) :- on("t:26.6").
fired("t:26.6",ezuve(z(alazu))) :- on("t:26.6").
holds(then(owuro(z(azozo)),ezuve(z(alazu)))) :- on("t:26.6").
fired("t:26.6",then(owuro(z(azozo)),ezuve(z(alazu)))) :- on("t:26.6").
% t:26.7
on("t:26.7").
holds(ezuve(z(alazu))) :- on("t:26.7").
fired("t:26.7",ezuve(z(alazu))) :- on("t:26.7").
% t:26.8
on("t:26.8").
holds(ewobo(z(ls("t:26.8/m0",z)))) :- on("t:26.8").
fired("t:26.8",ewobo(z(ls("t:26.8/m0",z)))) :- on("t:26.8").
holds(ewobo(z(X))) :- member(ls("t:26.8/m0",z),X,G), X!=alazu, on("t:26.8").
fired("t:26.8",ewobo(z(X))) :- member(ls("t:26.8/m0",z),X,G), X!=alazu, on("t:26.8").
holds(neg(ewobo(z(X)))) :- named(X), X!=alazu, X!=azozo, on("t:26.8").
fired("t:26.8",neg(ewobo(z(X)))) :- named(X), X!=alazu, X!=azozo, on("t:26.8").
holds(neg(ewobo(z(alazu)))) :- on("t:26.8").
fired("t:26.8",neg(ewobo(z(alazu)))) :- on("t:26.8").
% t:26.9
holds(owuro(z(azozo))) :- on("t:26.9").
fired("t:26.9",owuro(z(azozo))) :- on("t:26.9").
% t:26.10
on("t:26.10").
holds(ezuve(z(alazu))) :- on("t:26.10").
fired("t:26.10",ezuve(z(alazu))) :- on("t:26.10").
holds(cause(owuro(z(azozo)),ezuve(z(alazu)))) :- on("t:26.10").
fired("t:26.10",cause(owuro(z(azozo)),ezuve(z(alazu)))) :- on("t:26.10").
% t:26.11
on("t:26.11").
holds(varn(z(azozo),d(cl(ehohe(z(alazu)))))) :- on("t:26.11").
fired("t:26.11",varn(z(azozo),d(cl(ehohe(z(alazu)))))) :- on("t:26.11").
% t:26.12
on("t:26.12").
holds(ehohe(z(alazu))) :- on("t:26.12").
fired("t:26.12",ehohe(z(alazu))) :- on("t:26.12").
% t:26.13
on("t:26.13").
holds(vuorn(z(azozo),d(cl(ehohe(z(alazu)))))) :- on("t:26.13").
fired("t:26.13",vuorn(z(azozo),d(cl(ehohe(z(alazu)))))) :- on("t:26.13").
% t:26.14
on("t:26.14").
holds(view(notional("t:26.14"),owuro(z(azozo)))) :- on("t:26.14").
fired("t:26.14",view(notional("t:26.14"),owuro(z(azozo)))) :- on("t:26.14").
% t:26.15
on("t:26.15").
holds(view(notional("t:26.14"),ehohe(z(azozo)))) :- on("t:26.15").
fired("t:26.15",view(notional("t:26.14"),ehohe(z(azozo)))) :- on("t:26.15").
holds(neg(owuro(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
fired("t:26.1",neg(owuro(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
holds(neg(eruvo(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
fired("t:26.1",neg(eruvo(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
holds(neg(ezuve(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
fired("t:26.1",neg(ezuve(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
holds(neg(ehohe(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
fired("t:26.1",neg(ehohe(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
holds(neg(ayebe(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
fired("t:26.1",neg(ayebe(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
holds(neg(eba(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
fired("t:26.1",neg(eba(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
holds(neg(avobo(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
fired("t:26.1",neg(avobo(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
holds(neg(aruyo(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
fired("t:26.1",neg(aruyo(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
holds(neg(ezuyo(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
fired("t:26.1",neg(ezuyo(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
holds(neg(alo(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
fired("t:26.1",neg(alo(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
holds(neg(ewobo(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
fired("t:26.1",neg(ewobo(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
holds(neg(varn(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
fired("t:26.1",neg(varn(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
holds(neg(vuorn(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
fired("t:26.1",neg(vuorn(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
holds(neg(elseact(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
fired("t:26.1",neg(elseact(z(azozo),d(nm("t:26.1",d))))) :- on("t:26.1").
holds(neg(ezuve(z(azozo)))) :- on("t:26.2").
fired("t:26.2",neg(ezuve(z(azozo)))) :- on("t:26.2").
holds(neg(ehohe(z(azozo)))) :- on("t:26.2").
fired("t:26.2",neg(ehohe(z(azozo)))) :- on("t:26.2").
holds(neg(ayebe(z(azozo)))) :- on("t:26.2").
fired("t:26.2",neg(ayebe(z(azozo)))) :- on("t:26.2").
holds(neg(eba(z(azozo)))) :- on("t:26.2").
fired("t:26.2",neg(eba(z(azozo)))) :- on("t:26.2").
holds(neg(avobo(z(azozo)))) :- on("t:26.2").
fired("t:26.2",neg(avobo(z(azozo)))) :- on("t:26.2").
holds(neg(aruyo(z(azozo)))) :- on("t:26.2").
fired("t:26.2",neg(aruyo(z(azozo)))) :- on("t:26.2").
holds(neg(ezuyo(z(azozo)))) :- on("t:26.2").
fired("t:26.2",neg(ezuyo(z(azozo)))) :- on("t:26.2").
holds(neg(alo(z(azozo)))) :- on("t:26.2").
fired("t:26.2",neg(alo(z(azozo)))) :- on("t:26.2").
holds(neg(ewobo(z(azozo)))) :- on("t:26.2").
fired("t:26.2",neg(ewobo(z(azozo)))) :- on("t:26.2").
holds(neg(ugudo(z(azozo)))) :- on("t:26.2").
fired("t:26.2",neg(ugudo(z(azozo)))) :- on("t:26.2").
holds(neg(ozeda(z(azozo)))) :- on("t:26.2").
fired("t:26.2",neg(ozeda(z(azozo)))) :- on("t:26.2").
holds(neg(varn(z(azozo),d(cl(ehohe(z(alazu))))))) :- on("t:26.2").
fired("t:26.2",neg(varn(z(azozo),d(cl(ehohe(z(alazu))))))) :- on("t:26.2").
holds(neg(vuorn(z(azozo)))) :- on("t:26.2").
fired("t:26.2",neg(vuorn(z(azozo)))) :- on("t:26.2").
holds(neg(elseact(z(azozo)))) :- on("t:26.2").
fired("t:26.2",neg(elseact(z(azozo)))) :- on("t:26.2").
holds(neg(owuro(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
fired("t:26.5",neg(owuro(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
holds(neg(eruvo(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
fired("t:26.5",neg(eruvo(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
holds(neg(ezuve(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
fired("t:26.5",neg(ezuve(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
holds(neg(ehohe(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
fired("t:26.5",neg(ehohe(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
holds(neg(ayebe(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
fired("t:26.5",neg(ayebe(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
holds(neg(eba(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
fired("t:26.5",neg(eba(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
holds(neg(avobo(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
fired("t:26.5",neg(avobo(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
holds(neg(aruyo(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
fired("t:26.5",neg(aruyo(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
holds(neg(ezuyo(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
fired("t:26.5",neg(ezuyo(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
holds(neg(alo(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
fired("t:26.5",neg(alo(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
holds(neg(ewobo(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
fired("t:26.5",neg(ewobo(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
holds(neg(varn(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
fired("t:26.5",neg(varn(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
holds(neg(vuorn(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
fired("t:26.5",neg(vuorn(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
holds(neg(elseact(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").
fired("t:26.5",neg(elseact(z(azozo),d(nm("t:26.5",d1))))) :- on("t:26.5").

% Fits, from match().
fits(owuro(z(azozo),d(nm("t:26.1",d))),owuro(z(azozo),d(nm("t:26.5",d1)))).
fits(eruvo(z(azozo),d(nm("t:26.1",d))),eruvo(z(azozo),d(nm("t:26.5",d1)))).
fits(ezuve(z(azozo),d(nm("t:26.1",d))),ezuve(z(azozo),d(nm("t:26.5",d1)))).
fits(ehohe(z(azozo),d(nm("t:26.1",d))),ehohe(z(azozo),d(nm("t:26.5",d1)))).
fits(ayebe(z(azozo),d(nm("t:26.1",d))),ayebe(z(azozo),d(nm("t:26.5",d1)))).
fits(eba(z(azozo),d(nm("t:26.1",d))),eba(z(azozo),d(nm("t:26.5",d1)))).
fits(avobo(z(azozo),d(nm("t:26.1",d))),avobo(z(azozo),d(nm("t:26.5",d1)))).
fits(aruyo(z(azozo),d(nm("t:26.1",d))),aruyo(z(azozo),d(nm("t:26.5",d1)))).
fits(ezuyo(z(azozo),d(nm("t:26.1",d))),ezuyo(z(azozo),d(nm("t:26.5",d1)))).
fits(alo(z(azozo),d(nm("t:26.1",d))),alo(z(azozo),d(nm("t:26.5",d1)))).
fits(ewobo(z(azozo),d(nm("t:26.1",d))),ewobo(z(azozo),d(nm("t:26.5",d1)))).
fits(varn(z(azozo),d(nm("t:26.1",d))),varn(z(azozo),d(nm("t:26.5",d1)))).
fits(vuorn(z(azozo),d(nm("t:26.1",d))),vuorn(z(azozo),d(nm("t:26.5",d1)))).
fits(elseact(z(azozo),d(nm("t:26.1",d))),elseact(z(azozo),d(nm("t:26.5",d1)))).
fits(ezuve(z(azozo)),ezuve(z(azozo),d(nm("t:26.1",d)))).
fits(ezuve(z(azozo)),ezuve(z(azozo),d(nm("t:26.5",d1)))).
fits(ehohe(z(azozo)),ehohe(z(azozo),w(dt("hookJob:extraNoun","el",ohaha,w)))).
fits(ehohe(z(azozo)),ehohe(z(azozo),d(nm("t:26.1",d)))).
fits(ehohe(z(azozo)),ehohe(z(azozo),d(nm("t:26.5",d1)))).
fits(ayebe(z(azozo)),ayebe(z(azozo),d(odoze))).
fits(ayebe(z(azozo)),ayebe(z(azozo),d(nm("t:26.1",d)))).
fits(ayebe(z(azozo)),ayebe(z(azozo),d(nm("t:26.5",d1)))).
fits(eba(z(azozo)),eba(z(azozo),d(nm("t:26.1",d)))).
fits(eba(z(azozo)),eba(z(azozo),d(nm("t:26.5",d1)))).
fits(avobo(z(azozo)),avobo(z(azozo),d(nm("t:26.1",d)))).
fits(avobo(z(azozo)),avobo(z(azozo),d(nm("t:26.5",d1)))).
fits(aruyo(z(azozo)),aruyo(z(azozo),d(nm("t:21.6",d)),w(dt("hookJob:extraNoun","aol",abewo,w)))).
fits(aruyo(z(azozo)),aruyo(z(azozo),d(nm("t:26.1",d)))).
fits(aruyo(z(azozo)),aruyo(z(azozo),d(nm("t:26.5",d1)))).
fits(ezuyo(z(azozo)),ezuyo(z(azozo),d(cl(ehohe(z(alazu)))))).
fits(ezuyo(z(azozo)),ezuyo(z(azozo),d(cl(ehohe)),b(alazu))).
fits(ezuyo(z(azozo)),ezuyo(z(azozo),d(nm("t:26.1",d)))).
fits(ezuyo(z(azozo)),ezuyo(z(azozo),d(nm("t:26.5",d1)))).
fits(alo(z(azozo)),alo(z(azozo),d(nm("t:26.1",d)))).
fits(alo(z(azozo)),alo(z(azozo),d(nm("t:26.5",d1)))).
fits(ewobo(z(azozo)),ewobo(z(azozo),d(nm("t:26.1",d)))).
fits(ewobo(z(azozo)),ewobo(z(azozo),d(nm("t:26.5",d1)))).
fits(ugudo(z(azozo)),ugudo(z(azozo),d(nm("t:26.1",d)))).
fits(ugudo(z(azozo)),ugudo(z(azozo),d(nm("t:26.5",d1)))).
fits(ozeda(z(azozo)),ozeda(z(azozo),d(nm("t:26.1",d)))).
fits(ozeda(z(azozo)),ozeda(z(azozo),d(nm("t:26.5",d2)))).
fits(vuorn(z(azozo)),vuorn(z(azozo),d(cl(ehohe(z(alazu)))))).
fits(vuorn(z(azozo)),vuorn(z(azozo),d(nm("t:26.1",d)))).
fits(vuorn(z(azozo)),vuorn(z(azozo),d(nm("t:26.5",d1)))).
fits(elseact(z(azozo)),elseact(z(azozo),d(nm("t:26.1",d)))).
fits(elseact(z(azozo)),elseact(z(azozo),d(nm("t:26.5",d1)))).
fits(owuro(z(azozo),d(nm("t:26.5",d1))),owuro(z(azozo),d(nm("t:26.1",d)))).
fits(eruvo(z(azozo),d(nm("t:26.5",d1))),eruvo(z(azozo),d(nm("t:26.1",d)))).
fits(ezuve(z(azozo),d(nm("t:26.5",d1))),ezuve(z(azozo),d(nm("t:26.1",d)))).
fits(ehohe(z(azozo),d(nm("t:26.5",d1))),ehohe(z(azozo),d(nm("t:26.1",d)))).
fits(ayebe(z(azozo),d(nm("t:26.5",d1))),ayebe(z(azozo),d(nm("t:26.1",d)))).
fits(eba(z(azozo),d(nm("t:26.5",d1))),eba(z(azozo),d(nm("t:26.1",d)))).
fits(avobo(z(azozo),d(nm("t:26.5",d1))),avobo(z(azozo),d(nm("t:26.1",d)))).
fits(aruyo(z(azozo),d(nm("t:26.5",d1))),aruyo(z(azozo),d(nm("t:26.1",d)))).
fits(ezuyo(z(azozo),d(nm("t:26.5",d1))),ezuyo(z(azozo),d(nm("t:26.1",d)))).
fits(alo(z(azozo),d(nm("t:26.5",d1))),alo(z(azozo),d(nm("t:26.1",d)))).
fits(ewobo(z(azozo),d(nm("t:26.5",d1))),ewobo(z(azozo),d(nm("t:26.1",d)))).
fits(varn(z(azozo),d(nm("t:26.5",d1))),varn(z(azozo),d(nm("t:26.1",d)))).
fits(vuorn(z(azozo),d(nm("t:26.5",d1))),vuorn(z(azozo),d(nm("t:26.1",d)))).
fits(elseact(z(azozo),d(nm("t:26.5",d1))),elseact(z(azozo),d(nm("t:26.1",d)))).

% Members, from claimMemberLists().
member(ls("t:8.0",z),odoze,1).
member(ls("t:8.0",z),ogoze,2).
member(ls("t:25.1",z),azozo,1).
member(ls("t:25.1",z),alazu,2).
member(ls("t:26.3",z),azozo,1).
member(ls("t:26.3",z),alazu,2).
member(ls("t:26.8/m0",z),azozo,1).
member(ls("t:26.8/m0",z),alazu,2).

% Everyone: who the log names, and `else` for whoever it does not.
any(X) :- named(X).
any(X) :- holds(isa(X,K)).
named(else).
named(azozo).
named(alazu).
any(nm("t:6.0",z)).
any(nm("t:6.0",d)).
any(nm("t:6.1",z)).
any(nm("t:16.0",z)).
named(ahela).
any(nm("t:21.6",d)).
any(nm("t:23.1",z)).
any(nm("t:26.1",d)).
any(nm("t:26.5",d1)).
any(nm("t:26.5",d2)).
