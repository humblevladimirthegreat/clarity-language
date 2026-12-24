---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ]
}
---
Written at the user's request of 2026-12-24. User decision, 2026-12-24: *every day* is `hual` plus the time (`hual blazurom`), and *per day* is the divider plus the time (`hrubal blazurom`, `hrudol blazurom`); one story for both.

**Design authority:** [restrictors](../../grammar/beginner/restrictors.md) (`always-hual`, `sometimes-anytime-some-other-time`) and [a number as how often](../../grammar/intermediate/number-roles.md#number-as-adverb-by-marker), which this story extends as **Design** below says. How a row holds a rule is [grammar-tables.md](../../meta/grammar-tables.md#changing)'s.

Effort is `xhigh` because every spelling here parses already and the solver already answers for it, wrongly, so a wrong reading could pass every check.

## Problem

- **The taught form is long.** [How often](../../grammar/say-amounts.md#frequency-words) says *daily* as `herom blual gazurom` (*while every day*), 7 syllables for 2, and the design search audit lists it with *weekly* and *monthly*.
- **What it claims is unsettled.** No page says whether one missed day makes *Azozon walks daily* false (idea `frequency-binder-row.md`).
- **The short form parses with no taught meaning, and the solver drops the time.** `hual blazurom` is read as plain *always*, so *every day* clashes with *not now*, and *never on Mondays* with *walks*. Each line is one file given to `node scripts/reading.mjs probe FILE`:
  - `zazozon vowurol hual blazurom. zazozon vowurol vul.` → `clash t:0.0 t:0.1`, should be no clash
  - `zazozon vowurol hal blolerom grobal. zazozon vowurol.` → `clash t:0.0 t:0.1`, should be no clash
  - `zazozon vowurol hrudol blazurom. zazozon vowurol vul.` → `clash t:0.0 t:0.1`, should be no clash
- **The divider's digit is taught without a time.** `hrugel` is *every third*, and `hrubal` takes a kind of member (*per person*), but no page puts the two together as *every third day*.

## Goals

- *Daily*, *weekly*, *every Monday* and *every night* are one short rule, with no new words.
- A learner can say *every day without fail*, *every day as a rule* and *once a day on average*, and knows which one they said.

## Design

### A time after a restrictor

A `bl-` noun for a time or an event right after a restrictor on `/h/` says what the restrictor counts over. The restrictor's vowels and endings read as they do alone, over those times instead of over every moment:

| Ageben | Reading |
|---|---|
| `hual blazurom` | every day: each day has a walk in it, and one day without one makes the claim false |
| `huam blazurom` | every day as a rule; there may be exceptions (English *daily*) |
| `har blazurom` | on some day or days |
| `her blazurom` | on any day, whichever you pick |
| `hur blazurom` | on some other day |
| `hal blazurom`, `ham blazurom` | on no day; on no day as far as I know |
| `hor blazurom` | on the preferred day |

- **Any time or event.** `hual blogorom` *every week*, `hual blamalom` *every month*, `hual blovuvam` *every year*, `hual blanurul` *every night*, `hual blolerom grobal` *every Monday*, `hal blolerom grobal` *never on a Monday*, `hual blahelom blavelum blal` *every spring and every fall*, `hual blerulal` *every time it rains*. A noun for neither (`hual blazozon`) keeps the reading it has today, and no page teaches it.
- **It says on each, not all through.** `hual blazurom` is not *all day long*, and it says nothing about the moment of speaking: *Azozon walks every day* and *Azozon isn't walking* can both be true. Bare `hual` still covers every moment.
- **Occasion words before the restrictor** keep their job: `herulal hual blazurom` is *every day except when it rains*.
- **Under a question,** `har` is the blank as it is alone: `yel har blazurom zahelan vowurol.` *On which day does Ahelan walk?*
- **In a command,** `yol vowurol hual blazurom.` is a standing order for each day.
- **Reach** is as for the bare restrictor: the earlier of two whole-claim words covers the later.

### A time after the divider

`hrubal` (÷1) and the other dividers on `/h/` take a time as they take a kind of member: the clause's count is for each stretch of that many units.

| Ageben | Reading |
|---|---|
| `hragel hrubal blazurom` | three times a day (as today) |
| `hrubal blazurom` | once a day |
| `hrudol blazurom` | once every two days (*every other day*) |
| `hrugel blogorom` | once every three weeks |
| `hradol hrugel blazurom` | twice every three days |

- **A count left out is one.** `hrabal hrubal blazurom` and `hrubal blazurom` say the same. When the clause counts its object, that is the count: `zazozon dogozelx gragel hrudol blazurom vayebel.` *Azozon sees three cats every two days.*
- **It is a rate, not a promise about each day.** Two walks one day and none the next still fit `hrubal blazurom`, where `hual blazurom` would be false. The two pages say this about each other.
- **Near miss:** `hual blazurom grodol` is not *every other day*. The rank picks out a day that is second in some order (*every second day of the month*).

### What stays

- `herom blual` + a quality still reads as *while every …*; the recipes give the short form in its place.
- `hual blazurom gradol` (*every two days*) stays refused (`hostedJob`), since a counted unit there is an offset from now. Its advice names the divider: `hrudol blazurom`.
- A restrictor on `/w/` takes no time (`wual blazurom guzemel` stays `blNoHost`): `zazozon guzemel hual blazurom.` says it.
- *A daily walk*, on a noun, goes on the verb, as *a regular visitor* does.

### Not chosen

`design-decisions.md` records these with their reasons:

- **`-x` on a time adverb** (`hazuromx`, as in *works nights*): the shortest, but a plural says *more than one day*, not *every day*, and it would make sense on time words only. `reserved.pluralOnPos` stays open.
- **Roots for *daily*, *weekly* and so on:** one word to learn for each unit, and none for *every night* or *every Monday*.
- **One form for both jobs:** *every day* and *once a day* differ on a day without a walk, so each has its own.

**Where to start.** `npm run grammar-rows -- --impact restrictor.always restrictor.sometimes restrictor.onlyWhen` and `-- --impact number.pos.adverb`. No doc example has a `bl-` word after a restrictor (`node scripts/find.mjs --seq 'reading=restrictor' 'raw=^bl' --count` gives 0), so none changes its reading. `node scripts/find.mjs --seq 'raw=herom' 'raw=blual'` lists the 8 uses of the long form (6 in `say-amounts.md`, 2 in `say-tense.md`), rewritten by hand. The solver reads a restrictor in `restrictorBody` (`src/interpret/translate-body.ts`), which already keeps a claim with listed occasions apart from the plain one. The stock time units are the `offset` roots of `src/grammar/hosted-kinds.ts`. By hand, beside what the tools list:

- **Pages:** `restrictors.md` (a section of its own after *Sometimes / anytime / some other time*, with drills), `number-as-adverb-by-marker` on `number-roles.md` (with a drill), `frequency-words` and `per-unit` on `say-amounts.md`, the *whenever* and *would walk every day* rows of `say-tense.md`, and the tables of `cheat-sheets/restrictors-spans.md` and `cheat-sheets/numbers.md`.
- **Meta:** STC-151 (*each day*) and STC-182 (*every spring and fall*) of `syntax-test-corpus.md` and the note on them; the idea `frequency-binder-row.md`, cut to what is left of it, a solver row for `herom blual` + a quality.

## Definition of Done

- A `bl-` noun after a restrictor on `/h/` is held by a grammar row of its own that says what the restrictor counts over, with a witness for `hual`, `huam`, `har`, `her`, `hur`, `hal` and one with an occasion word before the restrictor.
- A solver test shows that `hual blazurom` does not clash with the plain denial, clashes with bare `hal`, and does not make the plain claim follow, while bare `hual` answers as today.
- A solver test shows that `hal blolerom grobal` does not clash with the plain claim, and that `huam blazurom` clashes with neither the plain claim nor its denial.
- A solver test shows that a divider with a stock time unit (`hrubal blazurom`, `hrudol blazurom`, `hragel hrubal blazurom`) does not clash with the plain denial and clashes with bare `hal`, while `hrubal bleyel` answers as today.
- A test shows `yel har blazurom zahelan vowurol.` read as a question whose blank is the day.
- [Restrictors](../../grammar/beginner/restrictors.md) teaches a time after a restrictor in a section of its own: strict `hual` against open `huam`, the other restrictors, that it is not *all day long*, and that it can be true together with *isn't walking*; its Practice drills it.
- [A number as how often](../../grammar/intermediate/number-roles.md#number-as-adverb-by-marker) teaches the divider with a time: the digit, the count left out, a count on the object, and rate against *every day*; its Practice drills it.
- [How often](../../grammar/say-amounts.md#frequency-words) gives *every day*, *daily*, *weekly*, *monthly*, *annually*, *every night*, *every Monday* and *some days* with a restrictor and a time, and [per hour](../../grammar/say-amounts.md#per-unit) gives *once a day*, *every other day* and *twice every three days* with the divider.
- The *whenever* row of `say-tense.md` gives `hual` + the event, and its past-habit row says *would walk every day* with the day.
- `hual blazurom gradol` is still refused, and what the parser prints for it names `hrudol blazurom`.
- The English helper answers *every day*, *daily*, *weekly*, *every Monday*, *every other day* and *twice a week* with these forms, with a case for each in `src/english-helper/cases.tsv`.
- The two cheat sheets have a row for each form, and `syntax-test-corpus.md` says STC-151 and STC-182 with a restrictor and a time.
- `design-decisions.md` holds each point of **Not chosen** with its reason, and `frequency-binder-row.md` holds only what is left of it.
- `npm run engine-diff -- --diff` changes only texts that hold a `bl-` word after a restrictor, or a divider on `/h/` with a time.
- `npm run round-trip -- --check` and `npm run build` pass.
- `npm run verify -- --since origin/main` passes.
