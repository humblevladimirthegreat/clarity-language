# Grammar rulings: settling what the move onto rows left open

**Status:** READY, 2026-12-15. *User decisions*, 2026-12-15: all thirteen of [decisions](#open-decisions), on the agent's recommendations, 3, 6, 9 and 10 as the agent revised them that day, and 5 on the user's own reading (`yal yaol.` *surely this statement is true*, and each other act word applied to the answer); each is built in the story named on it. Written from the fourteen rulings ideas of `docs/backlog/ideas/grammar-tables/` (`grammar-tables-*-rulings.md`), each a batch of the move onto rows, deleted in the commit that adds this epic; `git log --diff-filter=D -1 -- docs/backlog/ideas/grammar-tables/grammar-tables-clause-rulings.md` finds it, and `git show C^:PATH` shows any of them. Every item of those files is below, in a story's section or an open decision, except the first leftovers' item 2, which needs no ruling and moved to `grammar-tables-leftovers.md`. *Decided by agent:* 2026-12-15, story `rulings-roles-intention`: item 3, `-n` on any role compound names no one, since `roles.md#the-extra-b-party-b` says that with `-l`, `-m` or `-n` a role word is *any* such participant (autonomous, following the grammar, not flagged, commit `rulings-roles-intention C1: role rows settle items 1, 2, 3, 5, 9 and 10`); 2026-12-15, story `rulings-roles-intention`: item 9, an `allowed` cited row with no `site`, since `check.ts` refuses a `site` on an `allowed` row (autonomous, pages and tools in line, not flagged, commit `rulings-roles-intention C1: role rows settle items 1, 2, 3, 5, 9 and 10`); 2026-12-15, story `rulings-roles-intention`: item 10, `v` has no role compound, so the row is `allowed` and cited on `role-parts.md#content-of-the-event`, which states it (autonomous, stated by an owner, not flagged, commit `rulings-roles-intention C1: role rows settle items 1, 2, 3, 5, 9 and 10`); 2026-12-15, story `rulings-roles-intention`: item 7's equal rule, the built-in ability and `wodaxam` before the plain word compare as one reading, since `can-and-cant.md#ability-fallback` says `oda` on `/w/` takes *the same `x`, vowel, and ending* (autonomous, following the grammar, not flagged, commit `rulings-roles-intention C2: can on one adjective by its vowel (item 7)`); 2026-12-15, story `rulings-roles-intention`: decision 6's engine, one key, `overlay:ability:h`, for the clause-wide hostless ability on `/h/` and `/v/` rather than a new `overlay:ability:v`, since the user made the two forms one reading and the solver, standing and realizer already key `:h`; the rejection is a new id, `odaSlot` (letters `h`, `w`, `v`), not `abilitySlot`, whose message names `/v/` and `/g/`, and its reservation sits under *Role compounds* beside `reserved.abilitySlot` (autonomous, following the user's decision, not flagged, commit `rulings-roles-intention K1: oda on /v/ reads as on /h/, and oda on any other letter or as a name is rejected (decision 6)`). *User decisions*, 2026-12-15, story `rulings-feelings-topic`: FT3 takes rule 1's intuitive branch, since the parser reads `xazozon zodozel om zalen vowurol.` as the same-role hook *or rather* (in-clause-hooks.md#in-clause), as it reads `zodozel om zazozon`: the form stays accepted as an accept witness of the topic pronoun's row, and `topic.md#topic-pronoun` corrects its stale `balen` to `blalen`, the form its own example uses (`om balen` is rejected, `hookPlainLandmark`). FT1 also keys each say word of the `sayStands` ranking by its reading and its term, `s(I, Say)`, a change to the every-program rank rules that `solver.md#adding-a-row` makes the user's: two say words of one clause otherwise share a reading, and `zazozon vowurol hwovam hwuvum.` would rank to no say word where `permission-consent.md#say-precedence` says the ban holds.

**Related:** [settling a difference](../../meta/grammar-tables.md#settling), [changing a family with rows](../../meta/grammar-tables.md#changing), [statuses](../../meta/grammar-tables.md#statuses), [cites and verdicts](../../meta/grammar-tables.md#verdicts), [section stamps](../../meta/grammar-tables.md#stamps), [rewriting examples after a grammar change](../../meta/procedures/read-ageben.md#rewrite-examples), [unassigned and reserved forms](../../meta/unassigned-reserved.md), [design decisions](../../meta/design-decisions.md), [classification table](../../meta/interpreter.md#classification-table), [translation table](../../meta/solver.md#translation-table); code `src/grammar/`, `src/parse/`, `src/interpret/`; the idea `grammar-tables-leftovers.md` (the rules still in code and the fields they wait on); the epic `prose-in-step.md`, whose judging stories meet these rows next.

**Areas:** `language`, `engine`

**Design authority:** the rules of [settling a difference](../../meta/grammar-tables.md#settling) (ten on 2026-12-15), the authority since `609aaf6ba` made the rows the design authority, applied to each item of [the stories' sections](#the-stories) by the rule named for it; and each of [decisions](#open-decisions) as its User decision says. The forms and readings each item changes are named on the item. Nothing else changes.

## Problem

Each batch of the move onto rows moved a family with the engines' output unchanged, so where a page and an engine disagreed the row copied the engine and the batch logged the difference in a rulings idea. Fourteen such files hold about 160 items: page sentences the parser does not enforce, readings a page teaches and the reader or solver leaves out, reservation rows whose spelling parses, rejections raised under another family's id, anchors and comments gone stale. Since `609aaf6ba` the rows are the design authority and [settling a difference](../../meta/grammar-tables.md#settling) gives the rules that settle most of these, but no story applies them. Until one does, a judged page keeps `pending` verdicts for rules the engine breaks, and the `prose-in-step.md` judging stories meet the same differences again, one sentence at a time.

## Goals

1. Every item is settled on its row by the rule that covers it, with the row, the page, the engine and the doc examples changing in one change.
2. Each item no rule settles is put to the user once, here, and built in its family's story once settled.
3. The `prose-in-step.md` judging stories meet rows that already state the settled rule.

## Non-goals

- No new field for its own sake. A story adds a row field only when a ruling needs one, as option (c) of open question 1 of `grammar-tables-leftovers.md` recommends; a rule that stays code with no ruling stays on that idea's list.
- No judging of sentences the rulings files did not log: that is `prose-in-step.md`'s.
- No respelling of a lexicon root, unless rule 10 settles an item (none does today).

## Design

### How every story works
<a id="how"></a>

- **Repro first.** Before any change, the story runs every repro line of its items, batched per [batch per task](../../meta/procedures/read-ageben.md#parsing): one `node scripts/parse.mjs` call, one `node scripts/reading.mjs` call and one `npm run -s rejection-of` call. `rejection-of` replaces the deleted probe `tmp/scratch/rej.ts` that some repro lines named: it prints `reject <id>`, an error class, or `accept #hash` for each sentence. An item whose repro no longer shows the difference is already settled; the handoff records the output, and the story changes nothing for it.
- **The named rule.** Each item names the rule of [settling a difference](../../meta/grammar-tables.md#settling) that covers it, by number. The story applies it as the rule says, with the steps of [changing a family with rows](../../meta/grammar-tables.md#changing): row, page, engine, `find.mjs` rewrite, `grammar-rows --check`, `engine-diff --diff`, regenerated views and confirmed stamps, in one change per item or per cluster of items on one row.
- **Two further labels.** *Page* marks an item where the row and the engine already agree and the page is silent or says less: the page teaches what the row states, and the row gains the cite (a reservation row whose rejection a cited sentence states counts as ruled). *Text* marks a stale anchor, homing, comment, summary, advice or witness: fixed in the story of its family, with no change to what parses or reads.
- **Where a rule gives a choice, the class decides who makes it** ([decision classes](../../meta/procedures/conducting.md#decision-classes)). Rule 1's intuitive branch adds a form, and rule 3's `allowed` branch gives a reading to a reserved spelling: both are *review later*, a line of the agent decisions ledger (`docs/backlog/agent-decisions.tsv`). A settling that would go against a [design decisions](../../meta/design-decisions.md) entry, or an item the repro shows no named rule fits, is *blocking*: the phase parks it.
- **Measured breakage.** An item that rejects a form a doc example uses gives its count below where it was measured on 2026-12-15. Every story measures again at its start with the query its items name, and after its parser change runs `node scripts/find.mjs --from REV --count`, `REV` the commit before the change, then rewrites per [rewriting examples](../../meta/procedures/read-ageben.md#rewrite-examples).
- **Decisions** the user settled are built in the story named on each, as [decisions](#open-decisions) states it, by the steps of the rule it names.

### The stories
<a id="the-stories"></a>

One story for each rulings file, or a pair of small ones; the speech-dependents and numbers files, too large for one, are two stories each. Items keep their file's numbers; a story section names the file it comes from.

### Word endings and the clause
<a id="clause"></a>

From `grammar-tables-clause-rulings.md`; story `rulings-clause`. Rows `src/grammar/endings.ts`, `src/grammar/clause/`.

1. **Greeting** (`word-endings.md#greeting`): [decision 1](#open-decisions).
2. **Abstract `-m`** (`word-endings.md#abstract-m`): `-m` on a root with no published abstract is no word, and the parser has no rejection, only the lexicon check. `node scripts/parse.mjs --check-lexicon ovemem` → `not in the lexicon: ovemem`. Rule 1: the reject witness goes on the row that cites the sentence, checked with the lexicon on, since only the lexicon tells the abstracts apart.
3. **One of a name** (`proper-names.md#name-instance--ln`): the parser rejects `-ln` on a role-pronoun root and on a `gl-` word, which the section does not teach. `node scripts/parse.mjs --check-lexicon zuweln zawaln zayaln zeyeln zaleln glazozoln` → each `ERROR … never on a pronoun root`. Page: the section states both, and `nameInstanceSlot` gains the cite.
4. **Direct object** (`clause.md#direct-object-d`): moving the roles keeps the meaning, but the binder order follows the text. `node scripts/reading.mjs 'zodozel dogozel vayebel.' 'dogozel zodozel vayebel.'` → binder `"zodozel"` first, then `"dogozel"` first. Rule 5: a `same` pair with two new members, and the reader reads them alike.
5. **Extra nouns** (`clause.md#extra-nouns`): *a verb has at most one receiver* is raised as a joins rule. `node scripts/parse.mjs 'zazozon vezuyol balazun bahelan.'` → `ERROR … joins.md#right-close`. Rule 4: the witness on the joins row, the clause section a further cite.
6. **Adjectives** (`clause.md#adjectives-ɡ`): `sentence.gPackage.G` reads `slot:hosted` (the `/^(hUnitRule|gPackage)\.[BG]$/` pattern of `classes.ts`), not `slot:adj`, and fires on a `gl-` word. `node scripts/parse.mjs --constructions 'glonumul yodozel.'` lists `sentence.gPackage.G`. Rule 6: the `/ɡ/` adjective reads as the adjective the page teaches; `engine-diff` shows the readings this changes, and each is meant.
7. **Extra detail on an adjective** (`clause.md#adjective-detail-w`): a `/w/` word before a sentence-opening noun fails with no id. `node scripts/parse.mjs 'welazem zodozel vowurol.'` → `ERROR found \`zodozel\` after \`welazem\` …`, where `zodozel welazem dogozel vayebel.` gives `wNoHost`. Rule 4: `wNoHost` raises it.
8. **Adjectives before the noun** (`left-bound-adjectives.md#left-bound-adjectives`): the page says `glonumul zodozel` means the same as `zodozel gonumul`; the reader keys them `slot:gl` and `slot:adj`. Rule 5: `word.gl` gets the `same` pair, and the reader reads the two alike.
9. **`/w/` after a `gl-` word**: `node scripts/parse.mjs --check-lexicon 'glonumul welazem zodozel'` → a generic `ERROR found \`glonumul\` in unitNoGlue …`. Rule 4: the `/w/` word has no adjective to describe, so `wNoHost` raises it, with the witness on that row.
10. **Two `gl-` words**: [decision 13](#open-decisions).
11. **The seven open reservations** of these pages, `blNoHost`, `blListItem`, `glNoNoun`, `predicateBeforeNoun`, `wNoHost`, `reserved.leanL` and `nameInstanceSlot`: Page, for each whose page can state the rejection in a sentence; one it cannot stays `open` with its note.

### Speech moves and dependents
<a id="speech-dependents"></a>

From `grammar-tables-speech-dependents-rulings.md`, with item 18 from the compounds batch; stories `rulings-speech-dependents` (items 1 to 7, 9, 17 and 18) and `rulings-stand-ins` (items 8 and 10 to 16, after it). Rows `src/grammar/speech/`, `src/grammar/dependents/`.

1. **Reactions** (`speech-moves.md#interjections-reactions`): a reaction's turn word and its `/ɡ/` package read `edge:vocative`, the call's key. `node scripts/parse.mjs --constructions 'yemel gelazem.'`. Rule 6: the reaction reads as the page teaches it, with a key of its own if the reader has none.
2. **Describing a turn word** (`more-turn-words.md#describe-turn-word`): the page teaches *A call takes none*, but `turnWordModifier` is `open`, and the same id also carries a second rule (no `gl-`, `/ɡ/` or `/w/` on a number cheer or a span). `node scripts/parse.mjs --check-lexicon 'welazem yalazun.' 'yrawagel gelazem.'` → the same message for both. Page for the call half; rule 4 for the cheer and span half, which gets an id of its own, since a message about calls misleads there.
3. **Stacked questions** (`more-turn-words.md#stacked-questions`): `yol yel vabuvul dubogal zawan.` and `yol yel ? vabuvul dubogal zawan.` are *the same request*; the reader gives the second a tone attitude. Rule 5.
4. **Showing your tone** (`tone-marks.md#showing-your-tone`): `?!` and `!?` sound the same; `node scripts/reading.mjs '?!zalazun dodozel vayebel.' '!?zalazun dodozel vayebel.'` → `mark ?!` and `mark !?`. Rule 5.
5. **Dependent clauses** (`dependents.md#dependent-clauses`): *`darl` never goes on the noun* fails with the joins id. `node scripts/parse.mjs 'zazozon vayebel dodozel darl zodozel veruvol.'` → `… joins.md#right-close`. Rule 4.
6. **Because, although** (`dependents.md#hinges`): solver row 59 makes a `bl-` noun after `thezem` the obstacle; a name is left. `reading.mjs probe` on `zazozon vowurol thezem blalazun.` → `left t:0.0 noRow overlay:clause_hinge:th`. Rule 6.
7. **So that** (`dependents.md#so-that`): D-64's letterless same-role `ovam` fails with a bare-word error, not `retiredPurposeHinge`. `node scripts/parse.mjs 'zazozon ovam vowurol.'`. Rule 4, and the hand entry becomes generated.
8. **Practice** (`dependents.md#beginner-practice`): Fix it 1 parses, with `barl` a `/b/` stand-in after a bare `thezem`, so `standInHost` does not run: `node scripts/parse.mjs 'zalazun vebumol thezem barl zagayul.'`. Rule 1: `standInHost` runs after a bare hinge too. Fix it 2 (`zazozon balazun darl vezuyol zagayul veruvol.`) fails with the short-reply error: rule 4.
9. **Sentence linkers** (`sentence-linkers.md#sentence-linkers`): firm `-l` on *meanwhile*, *next*, *by the way* is reserved, and each spelling parses as a topic word. `node scripts/parse.mjs 'zalazun veruvol. xugorol zazozon vowurol.' 'zalazun veruvol. xevewol zazozon vowurol.' 'zalazun veruvol. xavedal zazozon vowurol.'`. Rule 3: the spelling has a reading, so the reservation is of a reading, a row with `noSpelling`, and the hand entry becomes generated.
10. **Stand-in vowels** (`stand-in-vowels.md#stand-in`): a dropped inner `/z/` is allowed only after `dorl` / `durl` in the outer `/d/` with one plain `/b/`; the parser accepts it everywhere and leaves the subject empty. `node scripts/parse.mjs --check-lexicon 'zazozon vezuyol balazun darl vehohel.' 'zazozon valom dorl vehohel.' 'zazozon vowurol thahum blarl vehohel.'`. Rule 1.
11. **`thohem blurl`**: the sentence after `blurl` is the condition that must not hold; `reading.mjs probe --program` gives `… thohem blarl …` and `… thohem blurl …` one program, with no `neg`. Rule 6.
12. **`/y/` and `/x/` stand-in spellings**, reserved `open`, parse: `node scripts/parse.mjs --check-lexicon yarl yarth yarn xarth xarn xurth`. Rule 3.
13. **`-x` on a stand-in** fails with `joinPlural`: `node scripts/parse.mjs --check-lexicon darlx`. Rule 4.
14. **`gohevem` after `-rl`** raises `unpickedEnding`, not `unpickedStandIn`: `node scripts/parse.mjs --check-lexicon 'zazozon vezuyol darl gohevem zalazun vehohel.'`. Rule 4.
15. **Pointing back** (`stand-in-vowels.md#stand-in-back`): `standInRole` anchors `#stand-in`, but its sentence is in `#stand-in-back`. Text. The sentence names no `/v/` while `varl`, `varm`, `varth` parse (`--check-lexicon varl varm varth`): Page, if `/v/`'s named `-rn` verbs do not already account for it.
16. **Verbs that name a speech act** (`stand-in-roles.md#speech-act-verbs`): `reading.mjs probe` on `zazozon varn zalazun vehohel.` → `left t:0.0 noRow slot:dependent`. Rule 6.
17. **§ Turn words of `unassigned-reserved.md`**: D-43's spellings (`yohumal bazozon.`, `yalazun bazozon.`) fail with `shortReplyNoSentence`, `welazem yel` with `turnMidSentence`, and D-59's `yul yul yul vowurol.` with no id. Rule 4 for each, and the entries become generated.
18. **An `/x/` compound** (compounds batch, item 15): `node scripts/reading.mjs 'xodozexohahal zalazun veruvol.'` → `link linker unit:linker`, while `dependents/linkers.ts` calls an `/x/` compound a topic word. Rule 8: one reading at the opener's slot, and the other page or comment is reworded.

### Compounds, pronouns and plurality
<a id="compounds-pronouns"></a>

From `grammar-tables-compounds-pronouns-rulings.md` (its item 15 is under [speech moves and dependents](#speech-dependents)); story `rulings-compounds-pronouns`. Rows `src/grammar/compounds.ts`, `src/grammar/pronouns/`, `src/grammar/plurality.ts`.

1. **Two roots, one word** (`compounds.md#two-roots-one-word`): `word.family.x` is homed on `sakes.md#met`. Text: homed on the section that teaches it.
2. **Saying how long you can talk** (`conversation-length.md#conversation-length`): the bid in a clause body raises `abilitySlot`. `node scripts/parse.mjs 'zalazun zazozoxon veruvol.'`. Rule 4: the section is a further cite of that row.
3. The same, the status: the page states the rule and `compounds.bidInClause` is `open`. Page.
4. The same, the witness `zalazun zazozoxon veruvol.` also has two `/z/` nouns. Text: the row keeps `zalazun dazozoxon vayebel.` as its reject witness.
5. The same, one token with two readings (`yalazuxon.` a call, `alazuxen.` a greeting): matches `interpreter.md`. No change; confirm.
6. **Share** (`pronouns.md#share`): [decision 10](#open-decisions).
7. **One sense of a root** (`resume-sense.md#resume-sense`): *a name has no sense to pin*, and the parser reads `zazozorl` as a plain resume. `node scripts/parse.mjs --check-lexicon 'zazozon vowurol. zazozorl vayebel.'` (`zazozorm` the same). Rule 1.
8. **Naming with a tag** (`tag-pronouns.md#naming-with-a-tag`): *a pseudonym names people only*; `zodozel zwan vowurol.` parses. Rule 2: the page says what `zwan` on a thing means or why it is odd. 20 doc examples hold `zwan`; none breaks.
9. **Associative group** (`plurality.md#associative`): the trace names `word.plural.x` and `word.plural.th`, which no row holds; the pages teach `-x` on a topic word and a holder. `node scripts/parse.mjs --constructions 'xazozonx zazozon vowurol.' 'zalazun theyomazozonx vudurul.'`. Rule 6: rows for both, with keys, and `constructionKey`'s `word.plural.*` map reads them.
10. The same, the indefinite group: `zogozelx` gets a plain term, apart from `-nx` / `-rx`. Rule 6.
11. **Collective** (`collectives.md#verbs-v`): `shared:collective` is anchored on `#verbs-v`, its rule taught under `#adjectives-g`. Text.
12. The same, the unnamed co-agents of a collective act, which no field or engine reads. Rule 6: the reader or solver gains them, and the row states it.
13. **Addressing several people** (`collectives.md#vocatives-y`, `#addressing-several-people`): `node scripts/reading.mjs 'yawanx. zawanx vehohel.'` prints the call's party `yawanx (named)`, while `interpreter.md` says a `yawanx` call names no one new. Rule 6, by what the page teaches; `interpreter.md` follows.
14. **Every word that takes `-x`** (`plurality.md#where-x-sits`): the table lists no holder and no topic word, which take `-x`. Page.

### Predication, questions and fill-ask
<a id="predication-questions"></a>

From `grammar-tables-predication-questions-rulings.md`; story `rulings-predication-questions`. Rows `src/grammar/predication/`, `src/grammar/questions/`, `src/grammar/fill-ask.ts`.

1. **Identity, `-x` on `gorel`** (`predication.md#identity`): `reserved.identityPlural` is `open`, and `zalazun gorelx blazozon.` parses. Rule 3.
2. **Identity, `goren` / `gorer`** (D-33): both parse with other readings. Rule 3: a reservation of a reading, so `noSpelling`.
3. **Identity, a `/z/` or `/d/` second label**: the forms raise `joinlessRun` and `shortReplyNoSentence`, and `reserved.identityLabelLetter` stands in with `noWord`. `node scripts/parse.mjs 'zalazun gorel zazozon.' 'zalazun gorel dazozon.'`. Rule 4.
4. **Identity, `sentence.gPackage.B`** is homed on `#identity` while its key's anchor is `clause.md#extra-nouns`. Text.
5. **Polar particle, the topic-only question** (`questions.md#polar-particle`, D-31): `yel xazozon.` parses. Rule 3: `closed` under D-31, and the engine rejects it.
6. **Polar particle, D-31's *And you?***: `yel zazozon zam.` parses only after a sentence, as the row's advice says. No change; confirm.
7. **Fill-ask** (`questions.md#fill-ask`), *leave no join `-r` in the answer*: `node scripts/parse.mjs --check-lexicon 'yel zar vowurol. zar.'` parses. Rule 1.
8. **Fill-ask, the one-noun citation answer**: [decision 8](#open-decisions).
9. **Fill-all** (`questions.md#fill-all`), *put all the blanks first*: `yel zazozon dar vayebel.` parses. Rule 1, whose intuitive branch is likely here.
10. **Check-backs** (`polar-inventory.md#check-backs`): [decision 5](#open-decisions).
11. **What kind?** (`fill-ask-jobs.md#what-kind`): [decision 8](#open-decisions).
12. **Short replies** (`fill-ask-jobs.md#short-replies`), a lone `vul`: `node scripts/parse.mjs --check-lexicon --constructions 'zodozer gelazem. vul.'` lists `reading.join`, not `reading.shortReply`. Rule 6.
13. **Short replies**, *a reply never reaches past a quote*: `sentenceBeforeReply` (`resolve.ts`) stops only at a goodbye. Probe first; rule 1 if a reply reaches past a quote.
14. **Short replies**, D-80's advice example `wal guzemel.` is right only as a reply. Text: the advice shows it after a sentence.
15. **Fix it** (`questions.md#beginner-fix-it`), item 1 `yol bar zalazun vezuvel.` is marked `lint: error` and parses; its errors are of meaning. Rule 2: the item teaches the meaning error, and its marker matches what the parser does.
16. **`reading.bareQuestion`'s summary** says `yol. / yom.` where the trace and page give `yel.` / `yem.`. Text.

### Spans and causation
<a id="spans-causation"></a>

From `grammar-tables-spans-causation-rulings.md`; story `rulings-spans-causation`. Rows `src/grammar/spans/`, `src/grammar/causation/`.

1. **Spans under `/y/`** (`spans.md#y-spans`): a mention under `/y/` fails `turnWordModifier`, since `ySpanType` checks `(` only. `node scripts/parse.mjs --check-lexicon 'glegol y[odoze].'`. Rule 4: `ySpanType` raises it, since the call message misleads.
2. **Loans** (`spans.md#loans`), *letters outside the brackets are always lowercase*: `zazozon D<kimchi> vayebel.` parses. Rule 1.
3. **Asides** (`spans.md#asides-th`): every turn with a span is left `noRow unit:writingSpan`, so `? zazozon vezuvel.` after `zazozon vezuvel th(zalazun vezuvel).` is `unknown`. Rule 6.
4. **Topics in a quote** (`quote-contents.md#topic-quotes`): `zazozon vowurol th(xodozel zalen gamezem).` parses. Rule 1.
5. **Topics in a quote**, *a `-r` inside a cite can't point outside it*: check `node scripts/reading.mjs 'xazozon zalazun d[zazozor vowurol] vezuyol.'`; rule 1 if it binds the outer Azozon.
6. **Scope islands** (`scope-islands.md#scope-islands`), *at most one island*: `{ hogugem zazozon } { hogugem dodozel } vayebel.` parses. Rule 1.
7. **Scope islands**, *islands do not nest*: rejected by `islandSlotRole`. Rule 4.
8. **Scope islands**, *no role letter on the edges*: the word grammar rejects `z{ … }` with no id. Rule 4.
9. **Causation, Fix it 1** (`causation.md`), `zahelan vozuyel gebem bezalol.`, marked `lint: error`, parses. Rule 1 for a form error, rule 2 for a meaning error, by what the item teaches.
10. **Cause, Fix it 1** (`cause.md`), a person after a because hinge: `zuwovol vezohul thewom thahum blalazun.` parses. Rule 2.
11. **Choosing the hinge** (`because-and-iff.md#choosing-a-hinge`): [decision 4](#open-decisions).
12. **Choosing the hinge**, *`thahum blalazun` never means the person Alazun*. Rule 2 (one doc example holds `thahum` with a name).
13. **Closed hinges** (`because-and-iff.md#closed-hinges`): `thohel` and `thebel` make the same claim as `thewum`; `same` pairs on `overlay.ohel.th` and `overlay.ebel.th` read differently. Rule 5.
14. **Fault** (`fault.md#fault`), *never `thahul blalazun`*. Rule 2 (28 doc examples hold `thahul` with a `bl-` noun; none breaks).
15. **Fault**, *`thahul` with a thing noun contradicts itself*: `zazozon vudurul thahul blerulal.` parses. Rule 2.

### Sakes and restrictors
<a id="sakes-restrictors"></a>

From `grammar-tables-sakes-restrictors-rulings.md`; story `rulings-sakes-restrictors`. Rows `src/grammar/sakes/`, `src/grammar/restrictors/`.

1. **Word shape** (`sakes.md#word-shape`), *never `-n`*: `-rl`, `-rm` and `-rn` on a sake word parse (`zazozon vezuyol thuwatharl.`), and `sakeEnding` rejects `-n` only. Rule 1 for `-rn`; `-rl` / `-rm` by the page's list of endings (0 doc examples hold any of the three).
2. **Word shape**, a stacked stance vowel is rejected (`zazozon guwathaol.`, `sakeStackedVowel`, `open`) and no sentence says so. Page.
3. **Sake inventory** (`sakes.md#sake-inventory`): no sentence of the H3 that anchors `sakeSlot` states it. Text: the row cites where it is stated.
4. **Comparing against a stance** (`bars.md#bars`): the `barKind` entry leaves out the unmet, prescription and motive stances the engine rejects as bars (`zazozon thobathum zol bral vavurol.`). Page.
5. **Comparing against a stance**, line 44: the page reads `theyomalazun` before `thagom` as Alazun's plan; the gloss gives `th-CLUES-Alazun`. Rule 6.
6. **Sometimes / anytime** (`restrictors.md#sometimes-anytime-some-other-time`): `RESTRICTOR_GROUP` keys on the series alone, so `har` traces `restrictor.onlyWhen` and `her` `restrictor.set`. Text: each traces its own job.
7. **On the following adjective** (`#on-the-following-adjective-w`): the bare `/w/` forms beyond `wal wam wual wuam war wer wur wor` are reserved and all parse (`zazozon wel guzemel.`). Rule 3.
8. **A whole sentence as the occasion** (`more-occasions.md#occasions-vs-a-dependent-when`): rejected through the hosted stand-in rule. `node scripts/parse.mjs 'zazozon vowurol hal blarl zalazun veruvol.'`. Rule 4.
9. **Either when, not when** (`more-occasions.md#more-occasions`): `hel hael huel` trace `restrictor.set` anchored elsewhere, `hul` / `hum` trace `restrictor.sometimes`. Text.
10. **Either when**: the example after *Open `hem` also allows or never* glosses `zazozon vowurol herulal hanurul hem.` as *not when it rains*; the parser reads `h-when-one.open`. Page: the example follows the row.
11. **Ranked** (`#ranked-with-listed-occasions`): the bare `hel` … `haom` words are reserved and all parse (`zazozon vowurol hol.`). Rule 3.
12. **At some time** (`#unspecified-member-r`): `haer` fails with the joins id `stackedJoinResume`, and no sentence of the page states it. Rule 4, and Page.

### Comparatives and relations
<a id="comparatives-relations"></a>

From `grammar-tables-comparatives-relations-rulings.md`; story `rulings-comparatives-relations`. Rows `src/grammar/comparatives/`, `src/grammar/relations/`.

1. **Whose** (`social-ties.md#genitive`), *`om` never takes a person on the left*: `zazozon om balazun vowurol.` parses. Rule 2 (34 doc examples hold `om` before a `bl-` name; none breaks).
2. **Whose**, *`gegunum` never does either*: `zazozon gegunum blalazun vowurol.` parses. Rule 2.
3. **Likeness** (`relations.md#likeness`): on `/h/` with a joined subject the reader gives no model and no distribute. `node scripts/reading.mjs 'zazozon zalazun zal hewem vowurol.'` (also `heham`, `hanem`). Rule 6.
4. **Same-role words** (`same-role-words.md#same-role-words`): the reader gives B a hook detail and no claim. `node scripts/reading.mjs 'zazozon abam zahelan vowurol.' 'zazozon ewem zalazun vowurol.'`. Rule 6.
5. **As-of** (`as-of.md#as-of`), a `/ɡ/` pair with an offset: `npm run -s rejection-of -- 'zalazun dohahal genam blrul vudurul.' 'zalazun dohahal genam blazurom grugel vudurul.'` → both accepted. Rule 1.
6. **As-of**, two pairs on one noun: `'zalazun dohahal genam bl_#22,7 gunom bl_#23,7 vudurul.'` accepted. Rule 1.
7. **As-of**, a bare person as the snapshot: `'zazozon henam blalazun vehohel.' 'zazozon hunom blalazun vehohel.' 'zazozon thenam blalazun thomam vehohel.'` accepted. Rule 2.
8. **As-of**, a resume with nothing to resume or of the other word: `'zalazun henar vudurul.' 'zalazun thunor thomam vudurul.' 'zalazun wenar gamahum vudurul.' 'zalazun henam bl_#22,7 vudurul. xazozon hunor vowurol.'` accepted. Rule 1, a cross-sentence check.
9. **As-of**, a separate `h_#22,7` beside the pair: `'zazozon henam bl_#22,7 h_#22,7 vehohel.'` accepted. Rule 2: the page says it repeats the date.
10. **As-of**, a restrictor after the pair is read as the page says. No change; confirm.
11. **The as-of `-l` spellings** (`henal`, `hunol`, `thenal`, `thunol`, `genal`, `gunol`) are the published roots `enal` / `unol`. Rule 3: § *Closed-root endings* of `unassigned-reserved.md` drops *and the as-of hinges*.

### Roles and intention
<a id="roles-intention"></a>

From `grammar-tables-roles-intention-rulings.md`; story `rulings-roles-intention`. Rows `src/grammar/roles/`, `src/grammar/intention/`.

1. **Role compounds** (`roles.md#role-compounds`), *never one piece of another compound*: `npm run -s rejection-of -- 'zodozwuzeduyol vezuvel.'` → accepted. Rule 1.
2. **Role compounds**, `doxezuvel` and others, whose reading `design-decisions.md#hooked-parts-and-the-result` retires, parse as hook-prefix words. Rule 3: a reservation of a reading, `noSpelling`, and the entry becomes generated.
3. **Saying someone does it** (`roles.md#saying-someone-does-it`): `ywozebebun` glosses its stem as a name. `node scripts/parse.mjs 'ywozebebun.'`. Rule 6.
4. **Content of the event** (`role-parts.md#content-of-the-event`): [decision 9](#open-decisions).
5. **Content of the event**, `reserved.roleNonPart` (`zweyual`, `hweral`) is `open` while `design-decisions.md` § *Kind indefinites* retires both. Rule 3: `closed` with that decision.
6. **Who sets the bar** (`stance-bars.md#who-sets-the-bar`): [decision 7](#open-decisions).
7. **Ability** (`can-and-cant.md#can-be-role-ability`): `node scripts/reading.mjs 'zalazun gwuzaruyoxam.'` gives no ability frame. Rules 6 and 7: encoded as the verb's ability is, with a `same` pair.
8. **When there is no single verb** (`can-and-cant.md#ability-fallback`): [decision 6](#open-decisions).
9. **`dwugar` / `dwuwar`** (`pointerOtherState`, `pointerOtherExtent`, no row): `role-parts.md` states they are not words. Page: a row cited `allowed` on that sentence, with a `site`, since its placement key collides with `reserved.roleNonPart`'s.
10. **`v` in a role compound** (`zwavowurel`, rejected with no id): Page if `roles.md` states it, else a reservation row, `open`, with its note.

### Numbers
<a id="numbers"></a>

From `grammar-tables-numbers-rulings.md`; stories `rulings-numbers` (items 1 to 10 and 20 to 22) and `rulings-numbers-special-values` (items 11 to 19, after it). Rows `src/grammar/numbers/`, `src/grammar/numeric-prefixes.ts`.

1. **Number endings** (`number-markers.md#number-endings`): no sentence states `numberResumeUnbound` outright. Page.
2. **Number endings**, a resume's digits: [decision 2](#open-decisions).
3. **Body** (`#body`), *a word with no digits stops at the marker symbol*: `npm run -s rejection-of -- 'zalazun g+l vayebel.'` → accepted. Rule 1 (0 doc examples).
4. **Writing style** (`#writing-style`), *a number built onto a content root is always spelled out*. Rule 4: a further cite on `numeric.spelledBody`.
5. **Letter codes** (`#letter-codes`, D-61): the entry keeps `_e`, `_1e`, `_5e3` and zero×exp closed; the parser reads them as codes (`'zazozon debebul g_1e vozedal.'`). Rule 3; first check whether the reading agrees with D-61 (*in a code, `e` is always the vowel letter*), and park the item if it does not.
6. **Letter codes**, *no comma between letters and digits*: `'zazozon debebul g_b,12 vozedal.'` accepted. Rule 1 (1 doc example, `z_b,12`, the page's own counter-example).
7. **Letter codes**, *a code with a letter always shows its ending by a mark*: `g_n` parses with no mark. Rule 1.
8. **Number as degree** (`number-roles.md#number-as-degree`): `w#N` outside the `zol` / `zuol` frame raises `degreePlaceShape`. Rule 4.
9. **From the end** (`stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo`), *so the number takes no exponent*: `'zanal g#-2e3 vuzuvem.'` accepted. Rule 8: `generations.md` teaches `g#-1e2` and `g#-1e0` (8 doc examples in 3 files), so the row keeps the exponent and the stacked-markers sentence is reworded.
10. **Stacked markers** (`#stacked-markers`): `rao` / `rae` are no word in any order. No change; confirm the rows' notes.
11. **Zero × exponent** (`special-values.md#zero-exponent`), *Mantissa `0` + named exp `0`*: `'zazozon g+0e0 vayebel.'` (also `v+0e0`, `h+0e0`, `y+0e0`, `g#0e0`) accepted, read as zero to the ones place. Rule 3.
12. **Zero × exponent**, *Other `±0eN`*: settled by `simplify-numbers-magnitude-and-spelling` on 2026-12-10. Confirm.
13. **Zero × exponent**, *only amounts take `±0e-1`*: `'zazozon g#0e-1 vayebel.'` accepted. Rule 1 (0 doc examples).
14. **Zero × exponent**, the `/y/` zero-exp overlay: `'yrumowul.'` accepted. Rule 3.
15. **Zero × exponent**, the `/x/` overlays 3 and 4: `'xramowal zazozon vayebel.' 'xromowal zazozon vayebel.'` (also `xrawubayamol`, `xruwubayamol`). Rule 3.
16. **Special values** (`#special-values`), `/y/` 1: `'yruwal.'` (also `y-e.`, `yruwam.`, `y~-e.`). Rule 3.
17. **Special values**, `/y/` 3: `'yrawan.'` accepted; `'yrawar.'` → `numberResumeUnbound` unless a number came before. Rule 3.
18. **Special values**, `/x/` 1: `'xrawal zazozon vayebel.'` (also `x+e`, `xruwal`, `x-e`). Rule 3.
19. **Special values**, `/x/` 2, its `rue` half: `'xruewal zazozon vayebel.'` (also `x#_e`). Rule 3.
20. **Measure phrases** (`measures-and-percent.md#measure-phrases`), *no `bl-` word after the amount*: rejected only on a hosted `/b/`. `'zazozon duberem grazal blalazun varal.' 'zazozon bozerom gradol blalazun vowurol.'` accepted. Rule 1.
21. **Percent** (`#percent-and-percentage-points`), *only a `ra` or `ru` number takes `yo` or `yu`*: `'zogozelx g#25% vehohel.' 'zogozelx grodozayol vehohel.'` accepted. Rule 1 (0 doc examples for `#…%`).
22. **Percent**, *leave the exponent syllables off*: `'zogozelx g+2e3% vehohel.'` accepted. Rule 1 (0 doc examples).

The two absolutes of `measures-and-percent.md#fractions` stay `pending`: no construction id names a fraction, and no ruling needs one.

### The close: tables, refactor and error detail
<a id="close-tables-refactor"></a>

From `grammar-tables-close-tables-rulings.md` (CT) and `grammar-tables-close-refactor-rulings.md` (CF), with the first leftovers' item 1; story `rulings-close-tables-refactor`. None of these is a page sentence the parser breaks: they sit between a row, its text, a type and the engine.

- **CT1, the gloss-override key** (`interpreter.md#classification-table`): the paragraph now spells `overlay:<kind>:*:<gloss>`, as `overlayClassKey` builds it. No row needs a per-letter override. No change; confirm with `npm run -s class-row -- overlay:clause_hinge`.
- **CT2, frame keys with no construction id** (`interpreter.md#construction-ids`): `slot:newMember` and `slot:th`. `npm run -s class-row -- --ids slot unit | grep -B1 '(none)'`. Text: an id on a row where a construction gives the key, otherwise `interpreter.md` states that a frame key reached only through the solver has none.
- **CT3, `has` or `allowed` on a number body**: [decision 12](#open-decisions).
- **CT4 to CT6, `rua` / `rue` on `/w/`, a special value on them, and `wrewar`**: [decision 3](#open-decisions).
- **CT7, `th#` with digits that are no plain count** (`evidentiality.md#hand-depth`): `th#2,3`, `th#2.5`, `th#2e3`, `th#50%`, `th#3e`, `th#2%` raise `handDepth`. `node scripts/parse.mjs 'zazozon th#2,3 vowurol.'`. Rule 4: they keep `handDepth` unless its message (*counts the hands*) misleads for them.
- **CF1, `standInHostUndo` on any `u` stand-in** (`dependents.md#hinges`): the message names `burl`, the row's slot says `letters: ["th"]`, the code reads no letter. `npm run -s rejection-of -- 'zazozon vowurol thovam durl zalazun vezuvel.'`. Rule 1: the page's sentence decides the letters, and the row, the code and the message follow it.
- **CF2, a zone refuses every hosted stand-in**, a grounds channel's `blarl` too, which the unit list accepts: `'zazozon vowurol uom theyom blarl zalazun vezuvel.'` → `standInHost`. Rule 8.
- **CF3, `retiredDespiteHinge`'s `grounds: false`** has no witness, since `blNoHost` rejects first. Text: the field gets a witness or goes.
- **CF4, `asOfOffset`'s slot** names all of `overlay.clauseHinge`; the code reads only the `as-of.*` glosses. Text: the slot names what the page teaches.
- **CF5, `NumberBody.sign` on a numeric prefix**, and **CF6, `Slot.body`**: [decision 12](#open-decisions). CF6's comment in `src/grammar/types.ts` is Text, fixed with the decision.
- **CF7, `number.reserved.degreeCount`**: [decision 3](#open-decisions).
- **CF8, the say pair exceptions** of `src/grammar/hinge.ts` name `C` and `S` where the program writes `P`. Text: the pair texts match the program, and the solver reads them in place of the say wrap, with the golden unchanged.
- **First leftovers 1, the detail of a sides row's error**: [decision 11](#open-decisions).

### Feelings, topic and word reach
<a id="feelings-topic"></a>

From `grammar-tables-feelings-topic-rulings.md` (FT) and `grammar-tables-close-rulings.md` (CL); story `rulings-feelings-topic`. Rows `src/grammar/feelings/`, `src/grammar/topic.ts`, `src/grammar/knowing/say.ts`, `src/grammar/word-reach.ts`.

- **FT1, two say words in one clause** (`permission-consent.md#say-reach`): `reading.mjs probe` on `zazozon vowurol hwovam hwuvum.`, `zuwen dodozel om balazun vowurol hwudar hwevam blalazun.` and `zazozon vowurol hwuval hwuvul.` → `left t:0.0 noRow wordFamily:say`, while two turns clash. Rules 6 and 7: the solver reads them with the say encoding it already has.
- **FT2, a stale anchor** `permission-consent.md#requirement` in `src/interpret/solve.ts` and `translate.ts`. Text.
- **FT3, the topic pronoun** (`topic.md#topic-pronoun`), *the word after `om` is always `balen`*: `npm run -s rejection-of -- 'xazozon zodozel om zalen vowurol.'` → accepted. Rule 1 (0 doc examples).
- **CL1, the stance word** (`word-reach.md#reach-sizes`): the page calls `thevemem` a stance word, as `clause.md` teaches it; the reader frames it `attitude`. `node scripts/reading.mjs 'thevemem zazozon vowurol xam zalazun veruvol.'`. Rule 8: one name at that slot, the one the pages teach, unless `attitude` is the reader's frame for every word the feelings pages call an attitude, in which case `word-reach.md` takes that name. The sentence's `pending` verdict also waits on a list `cite` for a boundary cell.

## Open decisions
<a id="open-decisions"></a>

1. **A citation with no period at the end of the text** (clause item 1). The page says it is no greeting; the reader gives `azozon` with no period the greeting frame. `printf 'azozon\n' > f && node scripts/reading.mjs probe f` → `left t:0.0 noRow reading:greeting`. Options: (a) the page stands, and the reader gives a period-less citation no greeting frame; (b) the page says a lone citation greets with or without a period. **Recommendation: (medium)** (a): the period is what makes the citation a turn, so a name on a sign or a heading stays a label and greets no one. Built in `rulings-clause`.

   **User decision (2026-12-15):** the page stands. A citation greets only as a turn its period ends; the reader gives a period-less citation (`azozon` at the end of the text) no greeting frame, so a name on a sign or a heading is a label. Repro: `printf 'azozon\n' > f && node scripts/reading.mjs probe f` → `left t:0.0 noRow reading:greeting`. Rule 2. Built in `rulings-clause`.

2. **A number resume's digits** (numbers item 2). `npm run -s rejection-of -- 'zazozon d_7 vayebel. zalazun d=_8 vayebel.'` → accepted, while `'zazozon dragel vayebel. zalazun d=_3 vayebel.'` → `numberResumeUnbound`. Options: (a) a resume repeats the digits of the number it points back to; (b) any digits, the marker alone finding the antecedent. **Recommendation: (medium)** (a): every example on the page repeats them, and `d=_8` pointing back to *7* reads as a slip or a second number. Built in `rulings-numbers`.

   **User decision (2026-12-15):** a resume repeats the digits of the number it points back to, and `d=_8` after `d_7` is rejected as `d=_3` after `dragel` is. Repro: `npm run -s rejection-of -- 'zazozon d_7 vayebel. zalazun d=_8 vayebel.'` → accepted. Rule 1, the form rule the engine misses. Built in `rulings-numbers`.

3. **The degree blank and the degree count** (close-refactor item 7; close-tables items 4 to 6). The blank `w#_r` takes any marker (`'zazozon zol w#_r gelazem.'` accepted); `wrual` and `wruel` are rejected while `wruer` is accepted, where the page names `ra`, `ru` and `re`; a special value on `rua` / `rue` (`wruawal`, `wruewar`, `wruawamor`, …) raises `degreeNumber`; and the labelled blank `wrewar` (and `wrewamor`) is rejected while `wrer` is accepted, with no field to tell them apart. Options: (a) the page's three markers only, blank or counted: `wruer` and every marker beyond `ra` / `ru` / `re` on the blank are rejected, and so are the specials and `wrewar`; (b) the engine's: the blank takes every marker, and the page names the rest; (c) (a), with the labelled blank `wrewar` allowed as a named degree, through a code-group field (`NumberBody.code`). **Recommendation: (low)** (a): it keeps one short list for the learner; what would settle it is a reading for a signed or labelled degree that a learner would reach for. Built in `rulings-close-tables-refactor`, with numbers item 8 already on its row.

   **User decision (2026-12-15):** The degree slot: a number on `/w/` is only what the page teaches, the rank `w#N` (N from 2, `wrodol`), the how-much blank `wrar`, and the rank blank `wror` in rank shape (`yel zodozel zol wror gelazem.` *which place is the dog in size?*). Every other number on `/w/`, blank or not, is rejected under `number.reserved.degreeCount`: `wrer`, `wrur` (read today as *how far below zero*), `wruer`, `wrual`, `wruel`, a special value on `rua` / `rue` (`wruawal`, `wruewar`, `wruawamor`, …), `wrewar`, `wrewamor` and the field unit's `w#_r`. No code-group field. (The option this replaces named `ra`, `ru` and `re` as the page's markers; the page names only `w#N` and `wrar`.) Repro: `npm run -s rejection-of -- 'zazozon zol wrer gelazem.' 'zazozon zol wrur gelazem.' 'zazozon zol wruer gelazem.' 'zazozon zol w#_r gelazem.' 'zazozon zol wrewar gelazem.'` → accepted four times, then `degreeNumber`. Rule 1, with numbers item 8 already on its row. Built in `rulings-close-tables-refactor`.

4. **A hinge stack with no stand-in** (spans-causation item 11). `hingeStack` fires only when the second hinge hosts a stand-in: `node scripts/parse.mjs --check-lexicon 'zazozon vowurol thahum thebem blerulal.'` parses, `… thahum thebem blarl zalazun vezuvel.` → `ERROR … hinge stacks are …`. Options: (a) a stack is rejected with or without a stand-in, `open` with no reading yet; (b) the stack with a noun has a reading (*because, only if it rains*) the page teaches. **Recommendation: (medium)** (a): no page teaches a reading for two hinges at once, and one rule for the stack is easier to learn than a split by what follows. Built in `rulings-spans-causation`.

   **User decision (2026-12-15):** a stack of two hinges is rejected with or without a stand-in, `open` with no reading yet. Repro: `node scripts/parse.mjs --check-lexicon 'zazozon vowurol thahum thebem blerulal.'` parses. Rule 1. Built in `rulings-spans-causation`.

5. **Check-backs with any act word** (predication-questions item 10). The page teaches a check-back as `yel` or `yem` and a polar word; `leftEdgeTag` takes any act word: `node scripts/parse.mjs --check-lexicon 'yal yaol.'` → `y-statement | y-yes`. Options: (a) only `yel` / `yem`, and the rest are rejected with `checkBackBody`'s id; (b) any act word, and the page teaches what `yal yaol.` means. **Recommendation: (medium)** (a): a check-back asks, and a statement act before a polar word has no reading a learner would reach for. Built in `rulings-predication-questions`.

   **User decision (2026-12-15):** any act word opens a check-back, read as that act applied to the polar answer, and `polar-inventory.md#check-backs` teaches each. `yel` / `yem` ask for the answer, as now; `yal` asserts it yourself: `yal yaol.` *surely this statement is true*, stronger than a bare `yaol.` after your own statement, which backs it up, so the two are no `same` pair; `yol` orders the listener to give it: `yol yael.` *say yes!*; `yul` forbids it: `yul yuel.` *don't say no*. Repro: `node scripts/parse.mjs --check-lexicon 'yal yaol.' 'yol yael.' 'yul yuel.'` → `y-statement | y-yes`, `y-command | y-sure`, `y-prohibition | y-refuse-option`. Rules 6 and 7: the row states each reading, with its classification key. Built in `rulings-predication-questions`.

6. **Ability on a noun, a name or `/th/`** (roles-intention item 8). The page teaches `oda` on `/h/` or `/w/`, and no ability on a noun, a name or an `/h/` word apart from the special word; `npm run -s rejection-of -- 'zodaxol vowurol.' 'zazozon dodaxol vayebel.' 'zazozon vodaxol.' 'zazozon thodaxol vowurol.'` → accepted four times, `/th/` read as a frame. No word reaches the frame keys `overlay:ability:h` and `:w`. Options: (a) the page stands, and the engine rejects the hostless root on the other letters; (b) every letter takes it, and the pages teach each reading; (c) (a), with `/th/` allowed as an ability stance. **Recommendation: (low)** (a): the page's fallback exists for a missing verb, and a noun or a name that *can* has no taught reading; what would settle it is whether *the capable one* comes up in the practice sets. Built in `rulings-roles-intention`.

   **User decision (2026-12-15):** Ability with no single verb on other letters: `oda` on `/v/` is allowed, a `same` pair with `/h/`: `zazozon vodaxol.` = `zazozon hodaxol.` *Azozon can't right now*, and `can-and-cant.md#ability-fallback` teaches it. The hostless root on every other letter but `/h/` and `/w/`, `/th/` and the nouns included, and as a name, is rejected, `open` with no reading. Repro: `npm run -s rejection-of -- 'zodaxol vowurol.' 'zazozon dodaxol vayebel.' 'zazozon vodaxol.' 'zazozon thodaxol vowurol.'` → accepted four times, `/th/` read as a frame. Rules 5 and 1. Built in `rulings-roles-intention`.

7. **WANT with a time-offset `/b/`** (roles-intention item 6). `stance-bars.md#who-sets-the-bar` says *WANT takes no `/b/*`; `npm run -s rejection-of -- 'zanal thalom blugorum gragel zuol garolem.'` → accepted, while a person `/b/` → `intentionHost`. Options: (a) the page gains the exception: a time offset names when, not whose, and is allowed; (b) the engine rejects it too. **Recommendation: (medium)** (a): the offset is intuitive and names no holder, so the page's reason does not reach it. Built in `rulings-roles-intention`.

   **User decision (2026-12-15):** the page gains the exception. `stance-bars.md#who-sets-the-bar` says a time offset names when, not whose, and WANT takes it; a person `/b/` stays `intentionHost`. Repro: `npm run -s rejection-of -- 'zanal thalom blugorum gragel zuol garolem.'` → accepted. Rule 1, the intuitive branch. Built in `rulings-roles-intention`.

8. **Citation answers to blanks** (predication-questions items 8 and 11). The page allows a one-noun citation answer only to `zar` or `dar`. The trace reads that answer as a greeting, and only the reader's `fillAnswers` links it (`node scripts/parse.mjs --constructions 'yel zar vowurol. azozon.'` lists `reading.greeting`, no `reading.blankAnswer`); after other blanks a citation parses and answers nothing (`'yel bar zahelan vowurol. azozon.' 'yel gar zodozel. azozon.'`). Options: (a) the page stands: the trace gives `reading.blankAnswer` for `zar` / `dar`, and a citation after another blank is rejected; (b) a citation answers any blank whose role it can fill; (c) (a), with the citation after another blank left a greeting, as today. **Recommendation: (low)** (b): an answer by the bare name is what a learner says, and the blank already gives the role; what would settle it is why the page limits it, which neither the page nor `design-decisions.md` says. Built in `rulings-predication-questions`.

   **User decision (2026-12-15):** a one-noun citation answers any blank whose role it can fill, not only `zar` / `dar`; the trace gives each such answer `reading.blankAnswer`, not `reading.greeting`, and the page that limits it to `zar` / `dar` drops the limit. A citation that cannot fill the blank's role reads as today. Repro: `node scripts/parse.mjs --constructions 'yel zar vowurol. azozon.' 'yel bar zahelan vowurol. azozon.' 'yel gar zodozel. azozon.'`. Rules 1 and 6. Built in `rulings-predication-questions`.

9. **A statement as a turn for `dwuyer`** (roles-intention item 4). A turn is recorded only when its utterance has a head, so `npm run -s rejection-of -- 'zazozon vowurol. zahelan dwuyer vayebel.' 'yal zazozon vowurol. zahelan dwuyer vayebel.' 'zazozon vowurol. zahelan dwuyur vayebel.'` → `pointerUnbound` three times, while `yel …` before it is accepted. Options: (a) every sentence is a turn, and `dwuyer` points to the latest; (b) only a headed turn, and the page says so. **Recommendation: (medium)** (a): the page lists a remark among turns, and most sentences a learner writes have no head, so (b) makes `dwuyer` fail where it is most useful. Note that `yal …` is headed and still fails, so the engine also misses its own rule. Built in `rulings-roles-intention`.

   **User decision (2026-12-15):** every sentence is a turn, a statement with no act word included, and `dwuyer` points to the latest; the engine's turn record no longer needs a head. Repro: `npm run -s rejection-of -- 'zazozon vowurol. zahelan dwuyer vayebel.' 'yal zazozon vowurol. zahelan dwuyer vayebel.' 'zazozon vowurol. zahelan dwuyur vayebel.'` → `pointerUnbound` three times. Rule 2. Built in `rulings-roles-intention`.

10. **Whether a share points at the person or the part** (compounds-pronouns item 6). The page says a share names the person's part; the reader binds it to the person. `node scripts/reading.mjs 'zazozon dalazun vabuvul. zahelan dwuzem vayebel.'` → `d pronoun dwuzem -> zazozon`; the gloss is `d-←episode-agent.same.part`. Options: (a) the page stands, and the reader binds the part, as a term of its own; (b) it binds the person, and the page says the part is the role the person had. **Recommendation: (low)** (a): the gloss and the page agree, and *the same part* is what lets a learner say *the one who did that* about a role, not a person; what would settle it is whether the solver can hold a part term. Built in `rulings-compounds-pronouns`.

   **User decision (2026-12-15):** A share points at the part: the page stands. The reader binds `dwuzem` to the participant's part in the event, a term of its own, never the person, so the reading keeps what the share is for, praise or blame for an act with no claim about the person. If the solver cannot hold a part term, the phase parks that limit as blocking and binds nothing to the person. Repro: `node scripts/reading.mjs 'zazozon dalazun vabuvul. zahelan dwuzem vayebel.'` → `d pronoun dwuzem -> zazozon`. Rules 2 and 7. Built in `rulings-compounds-pronouns`.

11. **What a sides row's error names** (first leftovers item 1). Since E7 the token walk runs `stackedHookResume` as a sides row, so its error names the span: `node scripts/parse.mjs 'zazozon oer wemem zahelan vezuvel.'` → `ERROR zazozon oer wemem: …`, where it named `oer` alone before. Options: (a) every sides row names the span, as `hookSameRole` and `rangeEndpointKind` do; (b) every sides row names the hook alone. **Recommendation: (medium)** (a): the span shows the learner which words the rule compared, and one shape for every sides row needs no exception. Built in `rulings-close-tables-refactor`.

   **User decision (2026-12-15):** every sides row's error names the span, as `hookSameRole`, `rangeEndpointKind` and now `stackedHookResume` do. Repro: `node scripts/parse.mjs 'zazozon oer wemem zahelan vezuvel.'` → `ERROR zazozon oer wemem: …`. Text, for any sides row that names less. Built in `rulings-close-tables-refactor`.

12. **The number-body fields** (close-tables item 3; close-refactor items 5 and 6). `NumberBody`'s `groups`, `decimal`, `percent` and `percentPoints` mean *has one* to the parser and *allowed* in the `numeric.body.*` templates; `NumberBody.sign` and `body: {}` pick a numeric-prefix word (`bodyStem`) where `offsetSign` and `enforceIntentionHost` read `family.kind === "number"`; and `numeric.reserved.rankFromEndSpecial` states a prefix body its site does not read (`'zruowaxobewom vayebel.'` → `specialValueMarker` from `enforcePrefixSpecialValueMarker`). No output differs today. Options: (a) each field means *has one*, the templates state only what is required, and a body slot reads a numeric prefix's body wherever a row names one; (b) two fields per property, *has* and *allows*. **Recommendation: (medium)** (a): one meaning per field is what a row reader can check, and no template needs *allowed* stated. Built in `rulings-close-tables-refactor`.

   **User decision (2026-12-15):** each of `NumberBody`'s fields means *has one*; the `numeric.body.*` templates state only what is required; and a body slot reads a numeric prefix's body wherever a row names one (`offsetSign`, `enforceIntentionHost`, `numeric.reserved.rankFromEndSpecial`), with CF6's comment in `src/grammar/types.ts` true to it. Repro: `node scripts/parse.mjs 'zruowaxobewom vayebel.'` → `specialValueMarker` from `enforcePrefixSpecialValueMarker`. No output changes. Built in `rulings-close-tables-refactor`.

13. **Two `gl-` words before one noun** (clause item 10), on which the page is silent: `node scripts/parse.mjs --check-lexicon 'glonumul glelazem zodozel vowurol.'` → a generic `ERROR found \`glonumul\` in sentence …`. Options: (a) allowed, each read as its `/ɡ/` adjective after the noun, and the page says so; (b) rejected with an id of its own, and the page says so. **Recommendation: (medium)** (a): the page says the extra `l` only moves the adjective, two adjectives after a noun are fine, and a learner who has moved one will move two. Built in `rulings-clause`.

   **User decision (2026-12-15):** allowed, each read as its `/ɡ/` adjective after the noun, and `left-bound-adjectives.md#left-bound-adjectives` says so. Repro: `node scripts/parse.mjs --check-lexicon 'glonumul glelazem zodozel vowurol.'` → a generic `ERROR found \`glonumul\` …`. Rule 1, the intuitive branch. Built in `rulings-clause`.
