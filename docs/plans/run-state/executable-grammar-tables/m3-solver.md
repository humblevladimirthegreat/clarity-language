# M3 survey: the solver's translation table as data

Unit M3 of `executable-grammar-tables.md`, phase P1. Read-only survey, made at commit `bb72fba1`. It lists, for each row of the [translation table](../../../meta/solver.md#translation-table) (main rows 1 to 50, *Holders and say words* 1 to 9, *Because, fault and contrary-to* 10 to 14, *MAY and* or 15 to 21): the function that finds the construction and the reading parts it takes, the rule templates it writes, and whether both fit data or need a named function. Then the frame wraps, each written once, their composition checked against every pair row, the every-program rules as templates, and the pilot worklist (holder, discourse hook, join-relation).

Code is cited as `file:line`, all under `src/interpret/`: [translate.ts](../../../../src/interpret/translate.ts), [translate-conditions.ts](../../../../src/interpret/translate-conditions.ts), [translate-helpers.ts](../../../../src/interpret/translate-helpers.ts), [translate-links.ts](../../../../src/interpret/translate-links.ts), [translate-say.ts](../../../../src/interpret/translate-say.ts), [translate-sake.ts](../../../../src/interpret/translate-sake.ts), [translate-types.ts](../../../../src/interpret/translate-types.ts), [solve.ts](../../../../src/interpret/solve.ts). Short names: `T.` = `translate.ts`, `C.` = `translate-conditions.ts`, `H.` = `translate-helpers.ts`, `L.` = `translate-links.ts`, `S.` = `translate-say.ts`, `K.` = `translate-sake.ts`, `Y.` = `translate-types.ts`.

Each rule below also writes its `fired` and `used` twins; `Translator.rule` (`T.405`) derives them from head and body, so a template never states them.

## How the code is shaped today

- **One dispatcher.** `Translator.reading` (`T.510`) tries the whole-reading rows first (noun hinge `C.319`, sake `K.45`, clause sequence `L.222`, fragment `H.266`, talk-only readings `L.122`/`L.152`), then sorts the reading's frames into `Frames` (`T.452`, type `Y.131`) and runs about 25 combination guards (`T.546` to `T.636`) that leave a reading `noRow`. Then `wrapOf` (`S.80`) sets the wrap, and `Translator.body` (`T.692`) writes the rows.
- **The wraps already exist as state.** `Ctx` (`Y.125`) carries `wrap` (view / say, `Y.57`), `choice` (MAY's choice), `gate` (`maybe(Id)` in every body), `deny`, and `every` (a bound universal). `Translator.rule` (`T.405`) applies `choice` and `gate` to every rule; `Translator.w` (`T.687`, via `wrapText` `Y.70`) applies `wrap` to a term. So the design's wraps match how the engine already composes; what is not data today is the guard list (which pairs have a row) and the per-pair branches inside `body`, `hinge` and `because`.
- **The term encoder is shared.** `claim` (`T.375`), `term` (`T.209`), `firstMention` (`T.283`), `detail` (`T.327`) and `kind` (`T.355`) write `T` for every row. They stay named functions: the placeholder `T` is their output, not something a row spells.

## Placeholders (proposed closed list)

The design names `T`, `Id`, `c(Id)`, `T[X]`. The templates below need these, and no others:

| Placeholder | Meaning | Written by |
|---|---|---|
| `Id` | the reading's id, quoted | `Ctx.id` |
| `T` | the head's claim term | `claim` `T.375` |
| `T[X]` | `T` with the bound list or member list as the variable `X` | `Ctx.subst`, `T.755` |
| `T[k]`, `T[a][b]`, `T[v]` | `T` with list item k (two lists: a, b; a verb list: verb v) | `substituted` `T.994`, `substitutedAll` `T.999`, `verbJoin` `T.1022` |
| `c(Id)`, `o(Id)` | a hinge's condition and outcome slots | `hinge` `C.214` |
| `c(Id,X)`, `o(Id,X)` | the same per member of a universal hinge | `hinge` `C.214`, `finish` `T.1275` |
| `i(Id,k)` | item k of a list (whole-list denial, *or* bounds) | `T.785`, `orList` `C.372` |
| `Cond`, `Out` | the condition clause's term and the outcome term (`T` of the head) | `hinge` `C.203`, `because` `C.39` |
| `K` | the bound or first-mention kind | `name(instance.root)` `T.750` |
| `H` | the holder term | `holderOf` `S.198` (named function) |
| `Say` | `say(W, P, R, A, E[, to(X)])`, a say word's five or six fields | `sayWrap` `S.136` (named function) |
| `Z` | a contrary zone's term | `zoneOf` `S.165` (named function) |
| `T@to` | the claim term of the reading a link points to | link `to`, `plainTerms` `T.680` |
| `…k` | repeat the literal or rule for each item k (each pair, each i < j) | per row |

Clingo variables in templates (`P`, `P1`, `Q`, `N`, `G`, `X`) are not placeholders; they stay as written.

## Main rows 1 to 50

Verdict: **data** = a pattern plus templates; **data + fn** = templates, with one placeholder or fact set computed by a named function; **fn** = needs a named function, with the reason.

| # | Finds it (parts taken) | Templates | Verdict |
|---|---|---|---|
| 1 | `body` `T.692`, heads loop `T.871`; the claim (verb, roles, predicate) | `holds(T) :- on(Id).`; predicate `/ɡ/`: `holds(isa(X, K))`, hosting `bl-`: `holds(isa(X, kd(K, w(D))))` | data (T by the encoder) |
| 2 | `body` `T.696`: a list term with frame `joinSeries:u` / `:ue` | `holds(neg(T[k])) :- on(Id).` …k | data |
| 3 | none (generic) | every-program, below | data (every-program) |
| 4 | `body` `T.775`: a `u` list whose last part is empty, its inner join (`joinOf` `H.284`) | `clash(notall(Id)) :- fits(i(Id,k),Pk), holds(Pk) …k, on(Id).` plus slot facts `i(Id,k)` | data |
| 5 | `hinge` `C.173`; frame `overlay:clause_hinge:*`, gloss `if` (`CONDITIONAL` `H.336`), condition via `condition` `C.14` (hosted clause, `standInBack`, `grounds` link) | `holds(if(c(Id),o(Id))) :- on(Id).`; `holds(Out) :- holds(if(c(Id),o(Id))), fits(c(Id),P), holds(P), on(Id).`; `holds(neg(Cond)) :- holds(if(c(Id),o(Id))), fits(P,o(Id)), holds(neg(P)), on(Id).` | data + fn (`condition` picks one of three sources) |
| 6 | as 5, gloss `only-if` | `holds(onlyif(c(Id),o(Id))) :- on(Id).`; `holds(neg(Out)) :- holds(onlyif(..)), fits(P,c(Id)), holds(neg(P)), on(Id).`; `holds(Cond) :- holds(onlyif(..)), fits(o(Id),P), holds(P), on(Id).` | data + fn (as 5) |
| 7 | as 5, gloss `iff` | `holds(iff(c(Id),o(Id))) :- on(Id).` and the four rules of 5 and 6 over `iff(..)` | data + fn (as 5) |
| 8 | `body` `T.728`: frame `joinSeries:ua` / `joinSeries:u:kind` with a hosted list; `universalInstance` step | `holds(T[X]) :- holds(isa(X,K)), on(Id).`; verb denied: `holds(neg(T[X])) :- …` | data + fn (`universalInstance` finds K; `excepted` `L.57` adds `X != M`) |
| 9 | `body` `T.767`: `joinSeries:u:kind`, no verb, one role | `clash(none(Id)) :- holds(isa(X,K)), on(Id).` | data |
| 10 | `body` `T.743` (open `zuam`), `open` `T.905` | `{ holds(T[X]) } :- holds(isa(X,K)), not holds(neg(T[X])), on(Id).`; `holds(T[X]) :- holds(isa(X,K)), not holds(neg(T[X])), switch(defaults), on(Id).` | data |
| 11 | `members` `T.1150` over `claimMemberLists` (step); `joinSeries:a` lists | `holds(T[X]) :- member(ls(Id,P),X,G), on(Id).`; paired: `holds(T[X,Y]) :- member(ls(Id,z),X,G), member(ls(Id,d),Y,G), on(Id).`; facts `member(ls(Id,P),X,G).` | data + fn (the `member` facts come from the step) |
| 12 | `finish` `T.1311`: compound heads from the lexicon | facts `head(C,H).`; the widen rule is every-program | fn (lexicon lookup) |
| 13 | `firstMention` `T.296`; `finish` `T.1321` | `count(nm(Id,P),V)`; facts `less(V1,V2).`, `same(V1,V2).`, `within(V,R).` | fn (`compareValues`, `inRange` `H.103` compute the facts) |
| 14 | `firstMention` `T.283`, `witness` `T.423`; frame `slot:newMember`; existence `existenceClaim` `H.351` | `holds(isa(nm(Id,P),K)) :- on(Id).`; `count(nm(Id,P),V) :- on(Id).`; `detail(nm(Id,P),D) :- on(Id).` | data (the `nm` constant is the encoder's) |
| 15 | `body` `T.817`: `lexReading:restrictor`, series + ending | `hual`: `holds(T) :- on(Id).` + `always(T) :- on(Id).`; `hal`: `holds(neg(T))` + `never(T)`; `huam`: row 10's two rules on `T`; listed occasions (`Frame.occasions`): the marker only | data (job by series + ending) |
| 16 | `readingFrames` `T.452` → `standalone`; notes `T.672` | none; frame to `Translation.notes` | data (a `notes` field) |
| 17 | `ranked` `T.928` | `holds(more(S,Xi,Xj)) :- on(Id).` …i<j (`zaol` reversed) | data + fn (`ranked` finds the scale and member order) |
| 18 | `hinge` `C.207` (`hingeDenied` `H.195`) | `holds(neg(if(c(Id),o(Id)))) :- on(Id).` (likewise `onlyif`, `iff`); no rule of 5 to 7 | data (pair exception: polarity over hinge, below) |
| 19 | `prepare` `solve.ts:342`, `hits` `solve.ts:427` | none: the question's term `if(c(Q),o(Q))` with its claim off; answered in TypeScript | fn (job, not a rule) |
| 20 | `nounHinge` `H.209` (finder), `nounHinge` `C.319` (rows) | outcome `isa(nm(Id,z),K)`, condition `isa(nm(Id,bl),K2)`; *if*: term + forward; *only if*: term + back; *iff*: both; *because*: both claimed + `cause(..)` | data |
| 21 | `nounCondition` `C.306` inside `hinge` / `because` | rows 5 to 7 and 10 with `Cond` = the kind `K` | data |
| 22 | `hinge` `C.173` with a universal body; member expansion in `finish` `T.1275` | `holds(if(c(Id),o(Id))) :- on(Id).`; `holds(if(c(Id,X),o(Id,X))) :- holds(if(c(Id),o(Id))), holds(isa(X,K)), on(Id).`; rows 5 to 7 over `c(Id,X)` / `o(Id,X)` with `holds(isa(X,K))` in each body | data + fn (slots and member conditionals built per stated member at `finish`) |
| 23 | `ranked` `T.928` | `holds(most(S,A)) :- on(Id).` | data |
| 24 | `ranked` `T.928` | `holds(tie(S,A,B,E)) :- on(Id).` …ordered pairs; factor: `holds(ratio(S,A,B,V)) :- on(Id).` | data + fn (ratio's inverse fit lives in `match`) |
| 25 | `body` `T.696`: `joinSeries:ue` | as row 2 | data |
| 26 | `body` `T.697`, `substitutedAll` `T.999` | `holds(neg(T[a][b])) :- on(Id).` …a, b | data |
| 27 | `sharedDetails` `T.1142`, `members` `T.1181`; `verbJoin` `T.1022` (`verbShared` link) | `detail(nm(Id,P),D) :- on(Id).` per member; `holds(T[v]) :- on(Id).` per verb | data |
| 28 | `asOne` `T.1093` | `holds(T[A][B]) :- on(Id).` …ordered pairs A ≠ B | data |
| 29 | `asOne` `T.1093` | `holds(isa(ls(Id,z),K)) :- on(Id).` | data |
| 30 | `ownChannel` `H.249`, `T.545`; `carry:channel` link `T.549` | row 1; frames to notes | data |
| 31 | `groundsOf` `S.63`, `T.641` | row 1 on the claim; `holds(E) :- on(Id).`; `holds(grounds(E,T)) :- on(Id).` | data |
| 32 | `ranked` `T.928` | `holds(place(S,A,N)) :- on(Id).`; the clash and `neg(most(..))` lines are every-program | data |
| 33 | `talkOf` `L.122`, `talkRules` `L.172` | none (notes); `xahom`: `holds(cause(T@to,T)) :- on(Id).` | data (needs `T@to`) |
| 34 | `talkOf` `L.130`, `talkRules` `L.152` | `ao`: `holds(T@to) :- on(Id).`; `uo`: `holds(neg(T@to)) :- on(Id).`; a negative body (`negativeBody` `H.160`) flips the sign | fn (`answerable` `H.147`, the flip, witness hand-over) |
| 35 | `talkOf` `L.128` | none (notes) | data |
| 36 | `talkOf` `L.126` | none (notes) | data |
| 37 | `talkOf` `L.128`, `KEPT_HOOKS` `L.21` (by gloss) | none (notes) | data (gloss set → job `kept`) |
| 38 | `body` `T.820`: restrictor with a hosted clause | row 15's marker with the occasion as a detail of `T` | data |
| 39 | `resumedDetails` `L.82` | `T` gains `dt("hookJob:extraNoun",V,L,w)` | fn (finding the resumed hook) |
| 40 | `term` `T.209` on a `standInBack` link | the role's term is `cl(T@to)`; no rule of its own | data (encoder) |
| 41 | `pointBack` `L.40`, `withdrawn` `L.48`; `WITHDRAW_HOOKS` `L.35` | none; drops `on(@to).` from the program | data, but not a rule: needs a field (`withdraws`) |
| 42 | `pointBack` `L.40`, `excepted` `L.57`; `EXCEPT_HOOKS` `L.37` | none of its own; the `to` reading's universal or member rule takes `X != M` | fn (edits another reading's rules) |
| 43 | `verbJoin` `T.1022` | `holds(T[v]) :- on(Id).` …v | data |
| 44 | `verbJoin` `T.1022` (paired) | `holds(T[v][X]) :- member(ls(Id,z),X,v), on(Id).` …v | data |
| 45 | `wrapOf` `S.92` | the view wrap with `H` = `notional(Id)` (or the carried reading's) | data (wrap view; `H` rule below) |
| 46 | `fill` `solve.ts:773` | none | fn (job) |
| 47 | `duringOf` `L.184`, `duringRules` `L.201` | row 1 on the claim; `holds(E2) :- on(Id).`; `holds(while(T,E2)) :- on(Id).` | data |
| 48 | `sakeOf` `K.28`, `sakeRow` `K.45` | `holds(sake(Thing,Who,Sake,Stance,Ending)) :- on(Id).`, `Who` default the turn speaker | data |
| 49 | `reportedQuestion` `S.241` | row 1, the inner blank as the constant `blank` | data (encoder) |
| 50 | `clauseSequence` `L.222`, `thenRules` `L.261` | rows 1 and 2 per member under the outer `on(Id)`; `holds(then(E1,E2)) :- on(Id).` per `xan` step | data + fn (members are nested readings, each with its own id) |

## The wraps, each written once

Each family's wrap, as the code applies it. "Head" is a rule's head term; "premises" are the `holds` literals in its body.

| Wrap | What it does | Code |
|---|---|---|
| **view(H)** | head and every premise `t` ↦ `view(H, t)`, the kind premise `isa(X,K)` too, a clash head too (`clash(view(H, notall(Id)))`); a marker takes the wrapped term (`always(view(H, T))`); never writes `holds(T)` | `Translator.w` `T.687`, `wrapText` `Y.70`, `wrapOf` `S.80` |
| **say(Say)** | head only: `t` ↦ `say(W,P,R,A,E,t)`; premises stay unwrapped (the kind, a hinge's condition) | `sayWrap` `S.136`, `T.758`, `C.221` |
| **may-choice** | `holds(t) :- B.` ↦ `{ holds(t) } :- B.`, plus `holds(may(t)) :- on(Id).` (no gate, no choice) | `Translator.rule` `T.407`, `mayRow` `T.889` |
| **may-gate** | adds `{ maybe(Id) } :- on(Id).` and `maybe(Id)` to every body | `T.721`, `Translator.rule` `T.408` |
| **may-term** | `t` ↦ `may(t)` (the holder's own MAY, `Wrap.may`; a hinge slot) | `wrapText` `Y.73`, `hinge` `C.240` |
| **deny** | head `t` ↦ `neg(t)` | `lit` `T.801`, `Ctx.deny` |
| **marker(always / never)** | adds `always(t) :- B.` (`hual`) or denies and adds `never(t)` (`hal`); listed occasions keep the marker only | `T.859` |
| **bind(K)** | `t` ↦ `t[X]`, body gains `holds(isa(X,K))` (and `X != M` per exception) | `T.728` to `T.771` |
| **members(L)** | `t` ↦ `t[X]`, body gains `member(ls(Id,P),X,G)` | `members` `T.1150` |
| **mark(Z)** | a sibling `holds(against(t, Z)) :- B.` beside each head; under a choice `B` is `holds(t)`; a say zone also claims `say(.., t)` | `T.875` to `T.883` |

A **hinge** (rows 5 to 7) and **because** (row 10) are not wraps: they are rows that write a term and rules. What a wrap over a hinge acts on is the hinge's term, `if(c(Id), o(Id))`; this is how the code already treats MAY, a denial and a zone over a hinge.

**Composition, on paper.** In covering order (the earlier word covers the later), apply the innermost term wrap first (`may-term`, `say`, `view`: term functions nest, so `view(H, say(.., T))`), then the rule-level transforms (bind / members, deny, marker, mark, may-choice, may-gate) from the inside out. This reproduces `wrapText` (`Y.70`) and `Translator.rule` (`T.405`).

## Pair rows: does the composition give exactly their rules?

Interpretation: "rows 15 to 21" are the *MAY and* or rows; the main table's own combinations (18, 19, 22, 42, 44) and *Because* 10 to 14 are listed too, since they are pairs of the same kind. **yes** = the composition above gives exactly the row's rules; **no** = an exception with its own templates.

| Row | Covering order | Composition gives | Exactly? |
|---|---|---|---|
| Main 18 | polarity over hinge | deny on the term `neg(if(..))`, but the hinge's rules would still run | **no**: deny on a hinge also drops rows 5 to 7 (`C.248`) |
| Main 19 | force over hinge | a question asks the hinge's term | yes (the question job, not a rule) |
| Main 22 | binder over hinge | bind(K) on each hinge rule; no member term `if(c(Id,X),o(Id,X))`, no per-member slots | **no**: needs the member term and `finish`'s per-member expansion (`T.1275`) |
| Main 42, 44 | hook / pairing over members | — | **no**: rows of their own (edit another reading; pair verbs by index) |
| Holders 1 | view over a claim | `holds(view(H,T))`; denial inside: `view(H, neg(T))` | yes |
| Holders 2 | carried view | as Holders 1, `H` from the link | yes (`H` from the `carry:holder` link's reading, `S.117`) |
| Holders 3 | — | who `H` is | **fn**: `holderOf` `S.198` (named, first mention, `grp`, `we`, `generic`, listener, `-r`) |
| Holders 4, *if* | view over hinge | view on term, heads and premises | yes |
| Holders 4, universals | view over bind | `isa` premise wrapped too | yes (view wraps premises) |
| Holders 4, *not both*, *no K* | view over row 4 / 9 | `clash(view(H, notall(Id)))`, `clash(view(H, none(Id)))` | yes |
| Holders 4, restrictors | view over marker | `holds(view(H,T))`, `always(view(H,T))` | yes |
| Holders 4, say under holder | view over say | `view(H, say(.., T))`; the say clash rules wrapped | yes, plus the every-program `VIEW_SAY` block when present |
| Holders 4, *or* | view over an *or* list | — | **engine has no row**: see *Differences* |
| Holders 5 | say over a claim | `holds(say(..,T))` | yes (`Who` by `sayWrap` `S.136`, fn) |
| Holders 5, hinge over say (R4a-9) | hinge over say | say on the term `say(.., if(..))` | **no**: no conditional term; condition unwrapped, outcome wrapped; back rule over `neg(say(..))` (`C.192`, `C.221`) |
| Holders 5, binder over say (R4a-10) | bind over say | `holds(say(.., T[X])) :- holds(isa(X,K))` | yes, because say leaves premises unwrapped |
| Holders 5, say over universal or list (R4a-11) | say over bind / members | per-member say terms | **no**: the whole stays one term `T[every(K)]` / `ls(Id,P)`, per member only for answers `a` and `o` (`T.761`) |
| Holders 5, say over hinge / because / MAY / zone (R4a-12) | say over a rule-making family | wrapped rules | **no**: data only, `holds(say(.., D)) :- on(Id).`, D the inner term, no rules (`sayData` `S.17`) |
| Holders 6 to 9 | — | — | every-program (below) |
| Because 10, in a view | view over because | three wrapped atoms | yes |
| Because 10, condition with its own frame | (inside the condition) | the condition reading translated with its own wrap: `may(T)` with its choice, `view(H,T)`, `say(..,T)` | yes |
| Because 10, MAY before the hinge (R4b-5) | MAY over because | gate over all three | **no**: the gate covers only `cause` and its marker; Out and Cond stay claimed; adds `holds(may(cause(C,O)))` (`C.150`) |
| Because 10, hinge over MAY (R4b-6) | because over MAY | may-choice on Out, `cause(Cond, may(Out))` | yes, if MAY's term is `may(Out)` |
| Because 10, under `hual` | marker over because | three atoms, each with `always(..)` | yes |
| Because 10, under `huam` | open over because | row 10's choice per atom | **no**: one gate over all three, `maybe(Id) :- switch(defaults), on(Id).` (`C.139`) |
| Because 10, with *or* | because over / under *or* | — | **no**: per item `holds(cause(C[k],O)) :- holds(C[k]), on(Id).` (`C.103`) |
| Because 11 | polarity on the hinge | deny on all three | **no**: Out claimed, `neg(cause(..))`, Cond unstated (`C.156`) |
| Because 12 | — | row 10 + marker `fault` / `share` | yes (a marker by gloss) |
| Because 13 | hinge over because | — | **no**: two hinges on one condition (row 10 + row 6) |
| Because 14 | zone mark | `holds(T)`, `holds(against(T,Z))` | yes (`Z` by `zoneOf` `S.165`, fn) |
| Because 14, beside MAY | mark with may-choice | `against(T,Z) :- holds(T)` | yes |
| Because 14, on a closed universal | mark over bind | `against(T[X],Z) :- holds(isa(X,K))` | yes |
| Because 14, bare `hual` / `hal` | mark with marker | `hual`: `against` + `always(against(..))` | `hual` yes; `hal` **no** (marks nothing, `T.862`) |
| Because 14, with a hinge | either order | hinge over zone: mark on Out where derived; zone over hinge: mark on the term | yes, both orders |
| MAY 15 | may-choice on a claim | `{ holds(T) }`, `holds(may(T))`; under a MAY holder `may(view(H,T))` | yes |
| MAY 15, possibly not | may-choice over deny | `{ holds(neg(T)) }`, `holds(may(neg(T)))` | yes (the engine writes both; the page names only the first) |
| MAY 15, MAY denied | polarity over MAY | `neg(may(T))` | **no**: row 1's `holds(T)` (`mayDenied` `H.177`) |
| MAY 16 | view over MAY | `view(H, may(T))` (may-term inside a view) | **no** as composition: MAY is a choice outside a view and a term inside one (`T.618`); see *Differences* for the page's text |
| MAY 17, over *or* | gate over the *or* row | yes | yes |
| MAY 17, over a hinge | may-choice over the term | `{ holds(if(..)) }`, `holds(may(if(..)))` | yes |
| MAY 17, hinge over MAY | hinge over may-term | `if(c(Id), may(o(Id)))`, forward a choice | **no**: no back rule; *only if* forward stays plain (D19) (`C.276`) |
| MAY 17, over members | gate over members | gated member rules; `may(T)` on the list term, ungated | yes, if `may(..)` stays outside the gate |
| MAY 17, over a whole-list denial | gate over row 4 / 21 | gated clash rules | yes |
| MAY 17, over a say word | may-choice over say | `{ holds(say(..,T)) }`, `holds(may(say(..,T)))` | yes |
| MAY 17, MAY over a closed universal | gate over bind | gated row 8 | **no** in one point: no `may(T[X])` marker, unlike over members (`T.889`) |
| MAY 17, binder over MAY | bind over may-choice | per member choice and `may(T[X])` | yes |
| MAY 17, over `hual` / `hal` | gate over marker | gated rule and marker | yes |
| MAY 17, `hual` over MAY | marker over may | — | **no**: `may(T)`, `always(may(T))`, the choice, and two own clash rules (`T.830`) |
| MAY 18 | MAY on the condition | `if(may(c(Id)), o(Id))` | **no**: the hinge's body reads `holds(may(P))`; a rule writes `may(P)` per hinge (`C.264`) |
| MAY 19 to 21 | rows, not pairs | — | 19: may-choice + `likely(Id,V)` (`T.1240`); 20 and 21: `orBounds` `C.380`, `notOne` `C.397`, data with `…k` |

**Exceptions** (own templates needed): Main 18, Main 22, Main 42 and 44 (rows of their own), R4a-9, R4a-11, R4a-12, R4b-5, `huam` over because, because with *or*, Because 11, Because 13, `hal` with a zone, MAY denied, MAY 16 (holder over MAY), hinge over MAY, MAY over a closed universal (no marker), `hual` over MAY, MAY 18.

**Guards.** Every pair not in the table is `noRow` today by one of the guards at `T.546` to `T.636`, `T.700`, `T.716`, `C.51` to `C.66`, `C.181` to `C.211`. A pair row's absence in data must stay `noRow`, so the composition needs an allow list of pairs, not "everything composes".

## Every-program rules

From `GENERIC` (`T.81`), `sayRules` (`T.50`) and the *against* lines (`T.101`). `[, X]` means the line is written twice, with and without a seventh argument.

```prolog
clash(P) :- holds(P), holds(neg(P)).
clash(Q) :- holds(neg(Q)), holds(P), fits(Q, P).
holds(isa(X, H)) :- holds(isa(X, C)), head(C, H), switch(widen).          % fired/used id widen
holds(neg(P)) :- candidate(P), not holds(P), switch(closed).
clash(view(H, P)) :- holds(view(H, P)), holds(view(H, neg(P))).
clash(view(H, Q)) :- holds(view(H, neg(Q))), holds(view(H, P)), fits(Q, P).
clash(more(S, B, A)) :- holds(more(S, A, B)), holds(more(S, B, A)).
clash(tie(S, A, B, l)) :- holds(tie(S, A, B, l)), holds(more(S, A, B)).
clash(place(S, A, M)) :- holds(place(S, A, N)), holds(place(S, A, M)), N != M.
holds(neg(most(S, A))) :- holds(place(S, A, N)), N != rk(1).               % fired/used id place
% say words, each [, X]; answers a and o against u:
clash(say(W, P, R, u, E, T)) :- holds(say(W, P, R, a, E, T)), holds(say(W, P, R, u, E, T)).
clash(say(W, P, R, u, E, T)) :- holds(say(W, P, R, o, E, T)), holds(say(W, P, R, u, E, T)).
clash(say(W, P, R, u, E, Q)) :- holds(say(W, P, R, a, E, T)), holds(say(W, P, R, u, E, Q)), fits(Q, T).
clash(say(W, P, R, u, E, Q)) :- holds(say(W, P, R, o, E, T)), holds(say(W, P, R, u, E, Q)), fits(Q, T).
holds(say(W, P, R, a, E, T)) :- holds(say(W, P, R, o, E, T)).               % id requires
holds(neg(say(W, P, R, a, E, T))) :- holds(say(W, P, R, u, E, T)).          % id bans
holds(neg(say(W, P, R, a, E, Q))) :- holds(say(W, P, R, u, E, T)), fits(T, Q).
holds(against(T, say(W, P, R, u, E))) :- holds(T), holds(say(W, P, R, u, E, T)).   % id against
holds(against(T, say(W, P, R, u, E))) :- holds(T), holds(say(W, P, R, u, E, Q)), fits(Q, T).
```

- **Conditional block.** `VIEW_SAY` (`T.77`): the say-word lines above with every say term wrapped in `view(V, ..)`, written only when a reading holds a say word in a view (`finish` `T.1333`).
- **Facts, per program** (`finish` `T.1263`): `switch(S).` per host switch (`T.1326`); `candidate(T).` per pooled term under `closed` (`T.1329`); `fits(..)` from `match()` (`T.1295`), the conditional pairs (`conditionalPairs` `T.1212`); `member(..)` (`T.1150`); `head(C,H).` (`T.1311`); `less`, `same`, `within` (`T.1321`); `on(Id).` per reading.
- **Job rules** (`solve.ts`): `:- clash(P).` for clash-free worlds (`solve.ts:130`, `solve.ts:929`); `giveUp`'s choice over `on/1` with `:~ not on(Id).` (`solve.ts:1092`); the attack relation `ATTACKS` (`solve.ts:1176`: `gen_rule/1`, `src/2`, eight `rebut/2` lines, `att/2` both ways); ASPARTIX `ORDER` and `ENCODINGS` (`solve.ts:1198`, `solve.ts:1209`), a fixed third-party program better kept as text than as templates.

## Pilot worklist (E3)

- **Holder**: Holders 1 to 4 and the say-in-view bullet of 5; main 18 (denied conditional in a view), 45 (NOTIONAL as a holder); Because 10 in a view, its condition with its own holder (R4b-4), Because 14's *whose zone* (`zoneOf` `S.165`); MAY 15 under a MAY holder, MAY 16. Code: `wrapOf` `S.80`, `holderOf` `S.198`, `GENERIC`'s view clashes (`T.89`), `VIEW_SAY` (`T.77`), the view `rebut` lines (`solve.ts:1184`). Evidence page: `pilot-holder.md` (run-state of `checkable-section-rules.md`).
- **Discourse hooks**: main 37 (kept, `KEPT_HOOKS` `L.21`), 41 (withdraw, `WITHDRAW_HOOKS` `L.35`), 42 (except, `EXCEPT_HOOKS` `L.37`), all found by gloss in `talkOf` `L.122`. Not discourse but next to it: 39 (point-back, `hookJob:resume`) and 27's hook detail (`om bahelan`).
- **Join-relations**: none. No row names them; `zugedal gan bluwedal.` reads through row 1's hosting predicate: `holds(isa(nm("t:0.0",z),kd(gan,w(dt("lexReading:joinRelation","gan",uweda,w))))) :- on("t:0.0").`

## Differences seen (not hunted)

1. **Holders row 4 says the *or* rows run inside a view; the engine has no row.** `zalazun theyomazozon dodozel dogozel del vayebel.` prints `left t:0.0 noRow joinSeries:e` (guard `T.716`: `ors.length && … ctx.wrap`); without the holder it gets row 20.
2. **MAY row 16, holder on MAY.** Page: `{ holds(view(H, T)) }` and `{ holds(view(H, neg(T))) }`. `zalazun thomamazozon vezuvel.` prints `{ holds(view(azozo,ezuve(z(alazu)))) } :- on("t:0.0").` and `holds(may(view(azozo,ezuve(z(alazu))))) :- on("t:0.0").`: no `neg` choice, and a `may(view(..))` line, which row 15 states.
3. **MAY row 15, possibly not.** Page names only `{ holds(neg(T)) } :- on(Id).`; `zazozon thomam vowurol vul.` also prints `holds(may(neg(owuro(z(azozo))))) :- on("t:0.0").` (an omission on the page, likely not a bug).
