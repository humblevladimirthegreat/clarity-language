# Rulings for the claims that wait

**Status:** IDEA, 2026-12-27. The 73 `pending` claims of the epic `prose-claims.md`, from its first story to its last (`claims-advanced`), brought into one list as the epic closed.
**Related:** [settling a difference](../../../meta/grammar-tables.md#settling), [claims](../../../meta/grammar-tables.md#claims), the claims with `pending` under `src/grammar/`, `numeric-prefix-bodies.md`, `page-parser-rulings.md`.

## Problem

A claim is `pending` when a page's sentence and an engine differ, and the fix would change what the parser accepts or how a form reads. Until the user says which side changes, a learner who does what the page says gets a refusal, or no refusal where the page promises one, and the solver answers some questions against the page.

## Sketch

Each line is settled on its row, and the page, the parser or the solver changes with it. The build then asks for the mark to come off, since a `pending` claim that comes true fails. A number in brackets is how many claims the line holds.

### The parser and a page differ

| Page | The page says | What the parser does | Looks wrong |
|---|---|---|---|
| [A new one](../../../grammar/beginner/pronouns.md#a-new-one), [everything](../../../grammar/beginner/joins.md#everything-ua) (2) | `dw-` can copy any common noun | refuses it after a noun on a pronoun's root: `zazozon duwel vayebel. zalazun dwudel vayebel.` | the parser |
| [Role letters](../../../grammar/beginner/clause.md#role-letters), [adjectives before the noun](../../../grammar/beginner/left-bound-adjectives.md#left-bound-adjectives), [a property](../../../grammar/beginner/predication.md#property-is-adj) (4) | a plain `/ɡ/` word right after the verb has no reading | takes one when a noun or a `bl-` word follows: `vowurol gonumul zodozel.` | the parser |
| [Dependent clauses](../../../grammar/beginner/dependents.md#dependent-clauses) (1) | the words before `darl` go in any order | refuses an `/h/` or `/th/` word right before it: `zazozon vezuyol balazun hadurom darl zodozel veruvol.` | the parser |
| [Hinges](../../../grammar/beginner/dependents.md#hinges) (1) | `hezem blarl` always has a sentence after it | takes a code or a rank with none: `zazozon vowurol hezem bl_7.` | the parser |
| [Short replies](../../../grammar/beginner/fill-ask-jobs.md#short-replies) (1) | `welazem.` grades the one `/ɡ/`, `/h/` or `/th/` word before | finds none when that word is a compound or a restrictor: `yel zazozon vowurol hal. welazem.` | the parser |
| [Can on a role](../../../grammar/beginner/can-and-cant.md#can-be-role-ability) (1) | the ability vowel on a role compound works only on `/ɡ/` | takes it on `bl-` too: `zazozon vowurol hewem blwuzagebexal.` | the parser |
| [Respectively](../../../grammar/intermediate/list-structure.md#respectively) (2) | `wohevem`, and no other `/w/` word, goes before a hooked join | has it the other way round on `/h/`: takes `welazem hexam blohahal`, refuses `wohevem hexam blohahal` | the parser |
| [Respectively](../../../grammar/intermediate/list-structure.md#respectively) (1) | `wubam` goes nowhere else | refuses it, but names no rule: `wubam glal zalazun vowurol.` | the parser's message |
| [The kind itself](../../../grammar/intermediate/universals-domains.md#kind-reference) (1) | adjectives said of the kind stay singular | takes `-x` on a joined one: `zuan gogozel gerulolx guzemel gal.` | the parser |
| [Sentence linkers](../../../grammar/intermediate/sentence-linkers.md#sentence-linkers) (4) | only turn words or a fronted hook come before a linker or a topic word | takes a greeting with a time offer (`zalazun veruvol. azozoxan xezem zazozon vowurol.`), and names no rule for a second `/x/` word (`xahom xezem`) | the parser, and its message |
| [Stand-in vowels](../../../grammar/intermediate/stand-in-vowels.md#stand-in) (4) | `gohevem` goes right after an `-rm` stand-in, or `glohevem` right before it | refuses both on `blarm`: `zazozon vowurol hewem blarm gohevem zalazun vehohel.` | the parser for `gohevem` (2); the page for `glohevem` (2), since no `bl-` noun takes a `gl-` word before it |
| [Hand depth](../../../grammar/intermediate/evidentiality.md#hand-depth) (2) | `th#N` with LIVE or MEMORY is not used | refuses the pair in the main clause alone: `zazozon vowurol xam zalazun thevum throdol vudurul.` | the parser |
| [Imagining a scene](../../../grammar/intermediate/notional.md#notional-as-if-framing) (1) | a date goes in `/b/` right after NOTIONAL, and `blrel` is one | refuses `zazozon theyum blrel vowurol.`, and `blrel` after MAY, PLAN and WANT | the parser |
| [Landmark's own front](../../../grammar/intermediate/viewpoint.md#landmark-facing), [which compound](../../../grammar/intermediate/compound-families.md#which-family-is-this) (6) | an arrow root with `th` and `e` always takes a landmark | takes it with none off `/ɡ/` and `/h/`, where no `bl-` word could name one: `zewuhothel vehohel.` | the parser (medium); or the page says that the word stands only on `/ɡ/`, `gl-` and `/h/` |
| [Locative relations](../../../grammar/intermediate/locative-relations.md#locative-relations) (1) | a hook and a relation root take their landmark the same way | takes `al blral` and refuses `hegalom blral`, and a tag on `-l` (`blwal`) the same way | the parser |
| [The topic](../../../grammar/intermediate/topic.md#topic) (1) | a topic word takes a noun's adjectives and hooks | refuses an adjective and a hook with a clause: `xodozel gadamul zalen vezuvel.` | ruled on 2026-12-25: the parser for the adjective, the page for the hook; two follow-ups hold the work |
| [Hook compounds](../../../grammar/advanced/hook-compounds.md#hook-compounds) (1) | the word on the left is one the dictionary has | takes `zazozon dezahol vowuromul.`, though *walk* has no `vowurom` | the parser |
| [A longer count of parts](../../../grammar/advanced/numeric-derivation.md#longer-part-count) (2) | a body of a thousand or more is said in groups, each after the first with three digits | takes a rank with groups of any length (`drobathegexobewom`) and one run with no `the` (`dragemomomoxobewom`), as free numbers have | the page: *may be said in groups*, and a thousandth draft is `zrobamomomoxobewom` |
| [The umpteenth place](../../../grammar/advanced/special-values.md#the-umpteenth-place-toward-the-end-or-the-start) (2) | a number with a digitless exponent takes no percent | takes it: `zogozelx grabayowal vuzuvem.`, `grabayuwul` | the parser |
| [The wiped rank](../../../grammar/advanced/special-values.md#ordinal-rank-annihilated-0e) (1) | `xromowal` is the one such word under `/x/` | takes `xromowul zazozon vayebel.`, which no page reads | the parser |
| [From the end](../../../grammar/advanced/stacked-markers.md#from-the-end-end-relative-ordinal-marker-uo) (1) | `#-` takes no digitless exponent | takes one after any digit but 0 and 1: `zanal gruogewal vuzuvem.` | the parser; `numeric-prefix-bodies.md` asks the same |
| [Verbs that name a speech act](../../../grammar/advanced/stand-in-roles.md#speech-act-verbs) (1) | no plain `/b/` word stands right after the verb | takes a stand-in there: `zazozon varn barl zalazun vehohel.` | either: refuse it, or *a plain `/b/` word that is no stand-in* |
| [Verbs that name a speech act](../../../grammar/advanced/stand-in-roles.md#speech-act-verbs) (2) | any other word that opens a sentence can follow the verb | refuses a `/ɡ/` word before a stand-in when the verb has a subject: `zodozel varn gamahum zarl zazozon vowurol.` | the parser: without `zodozel` it takes the same words |
| [Editorial close and close-all](../../../grammar/advanced/span-nesting.md#close-forms-complete-editorial-close-all) (1) | `\|` closes every span still open | doesn't let it close an open `<…>`: `zazozon d[zalazun varuyol d<README \|] vezuyol.` | either: `<…>` keeps its text as spelled, so the page may say *every cite and aside* |
| [Editorial close and close-all](../../../grammar/advanced/span-nesting.md#close-forms-complete-editorial-close-all) (1) | a mark goes just inside the bracket | refuses one right after an inner bracket, and takes it after a space: `zazozon d[azozon th(hugowul)\|] vezuyol.` | the parser |

### The solver and a page differ

The page says the sensible thing in each, so the solver looks wrong, except where the line says otherwise. If you agree, none of these needs a ruling one by one.

| Page | After | the solver says |
|---|---|---|
| [A new one](../../../grammar/beginner/pronouns.md#a-new-one) (2) | `zazozon dodozel gerulol vayebel. zalazun dwudel vayebel.` | that the new dog is red too |
| [Short replies](../../../grammar/beginner/fill-ask-jobs.md#short-replies) (2) | `yel zazozon zul vowurol. yuol tholezem.` | that Azozon walks and doesn't; the same with `dul` |
| [Person-role `-x`](../../../grammar/beginner/plurality.md#person-role-x) (1) | `yazozon. zawanx vehohel.` | that `zazozonx vehohel`, with Azozon's associates |
| [Opaque and loan words](../../../grammar/beginner/spans.md#loans), [a span's role](../../../grammar/beginner/spans.md#pos) (2) | `zazozon d<koala> vayebel.` | that `d@<koala>`, a foreign name, is the same |
| [Endings of a plan](../../../grammar/beginner/intention.md#endings-how-much-of-the-plan-is-worked-out), [what changes](../../../grammar/beginner/review.md#beginner-what-changes) (2) | `zuwen thagor vowurol.` | that the steps are laid out (`thagom`) |
| [Four hooks](../../../grammar/intermediate/in-clause-hooks.md#in-clause) (1) | `zuvayal em zazozon vowurol.` | `el` too: that Azozon alone takes the family's place, where `em` leaves others possible |
| [Parallel chains](../../../grammar/intermediate/in-clause-hooks.md#parallel-chains) (1) | `zuvayal el zazozon ul zalazun vowurol.` | `zazozon ul zalazun`, so that the last hook goes with B. The page may be the side to change: its rule may not be meant for an A that B replaces |
| [Same-role words](../../../grammar/intermediate/same-role-words.md#same-role-words) (1) | `zuvayal am zazozon al zalazun vowurol.` | `zazozon al zalazun`, the later hook on B |
| [Result](../../../grammar/intermediate/more-hinges.md#result-hinge) (2) | `zazozon welazem gadamul. zazozon gadamul hahom blarl zalazun veruvol.` | that being *so very* tired led to the run; and with `welazem hadurom` before `hahom` it no longer says that the walk did |
| [Closed hinges](../../../grammar/intermediate/because-and-iff.md#closed-hinges) (4) | `zazozon vowurol herol blarl zalazun vehohel.` | *unknown* to `herom`, *while*, though *only while* says it; the same with `gerol` |
| [Whose stake](../../../grammar/intermediate/for-a-sake.md#whose-stake) (1) | `zewal gawethal.` | that the sake is Azozon's (`blazozon`) |
| [Naming with a tag](../../../grammar/intermediate/tag-pronouns.md#naming-with-a-tag) (1) | `zazozon zwal dalazun vayebel. zahelan dwam vayebel.` | that Ahelan sees Azozon, not what Azozon did |
| [Collective adjectives](../../../grammar/intermediate/collectives.md#adjectives-g) (1) | `zavonalx garolemx.` | *no* to `zul gavonal garolem.`, as if the pile were one of the boxes |
| [Between, across, around](../../../grammar/intermediate/locative-relations.md#locative-relations) (1) | `zalazun vehohel hedam bledavolx.` | that Alazun sits between *a* train |
| [Reach across scenes](../../../grammar/intermediate/role-parts.md#reach) (1) | `zodozel gubulel vowurol. zwozel veruvol.` | that the new dog is the black one |
| [A return](../../../grammar/intermediate/topic.md#topic-return) (1) | `zazozon vowurol. xazozor zalen vehohel.` | *unknown* to `zazozon vehohel.` |
| [Allowed joins by role letter](../../../grammar/advanced/join-limits.md#allowed-joins-by-pos) (1) | `zazozon zalazun zal valx.` | *no* to `zazozon vozuyel.`: it reads *do nothing together* as *do nothing* |
| [Endings and items](../../../grammar/advanced/hooked-joins.md#hooked-joins-endings) (1) | `zexor blohahal vezuvel.` | `zor`, so whoever ranks highest at the house ranks highest of all |

## Open questions

1. **Does the exact form say its looser twin?** Each pair is on a page, and none says: *at* (`el`) and *near* (`em`), *exactly 1,000 parts* (`dramoxaram`) and *about 1,000* (`dramomxaram`), *5 or more* (`oel`) and *about 5 or more* (`oem`). The solver answers *unknown* to each today. (a) Yes, everywhere: whoever is at the house is near it. (b) Yes for numbers, not for places. (c) No. **Recommendation (medium):** (a), since the pages call `-m` a *looser version* of the same relation, and a learner takes a looser one to hold wherever the exact one does.
2. **Does *any one of those at the house* say *any one*?** After `zexer blohahal vezuvel.` the solver says *yes* to `zer vezuvel.`, and no page settles it. **Recommendation (low):** *unknown*, as for `zexor` and `zor`, since *any one* there is any of a larger group.
3. **Does a closed list of adjectives rule out other qualities?** [Joins](../../../grammar/beginner/joins.md#join-endings) says of every join that closed `-l` leaves out what is not listed, and further down that closed `gal` after a row of adjectives *makes the same claim as the bare row*, which rules out nothing. After `zazozon gelazem guzemel gal.` the solver says *unknown* to `zazozon godozel.`, as the second sentence has it, so one claim of [general claims](../../../grammar/intermediate/usually-vs-must.md#general-claims) is `pending`. **Recommendation (medium):** keep what the solver does, and let the first sentence except adjectives: nobody who says *big and sleepy* lists every quality a thing has.
