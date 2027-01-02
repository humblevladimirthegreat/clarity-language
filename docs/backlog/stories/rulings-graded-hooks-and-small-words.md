---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language",
    "engine"
  ],
  "kind": "ruling",
  "audit": "auto"
}
---
Settles what a `/w/` word before a hook claims, and three sentences on which the parser and a page disagree.

**Why `xhigh`:** decisions 4 to 6 change what the solver concludes, with the rows and the page.

*Its ideas are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

**Ideas:**

- `what-a-graded-hook-claims.md`, *What a graded hook claims*:

  > **Problem.**
  >
  > `in-clause-hooks.md#hook-w` lets a `/w/` word stand before any hook: "a hook takes one the same way a `/ɡ/` or `/h/` word does". It says what the word does on a hook between two phrases (`zalazun wemem al zazozon vowurol`, *even Azozon*) and on an extra-noun hook (`wal al blohahal`, *never in a house*). For three other hooks no page says what the sentence then claims:
  >
  > - **A hook at the front.** `welazem al zazozon vowurol` is *Additionally, very much so, Azozon walks*, so the claim stands. With a restrictor it is open: does `zazozon vowurol. wur al zalazun vowurol.` say that Alazun walks, that she sometimes doesn't, or that the point is only sometimes one more? The same question stands after a clause join (`zazozon vowurol xal wur al zalazun vezuvel.`).
  > - **A hook that points back.** `zogozel vezuvel wal ar.` could say that the cat sleeps, and never there, as `wal al blohahal` does, or that it is never there that it sleeps.
  > - **`uom`.** `zazozon vowurol wamezem uom thagom.` could be *slightly against the plan*. `wal uom thagom`, *never against the plan*, could say that he walks as planned, or only that no plan is broken.
  >
  > The reader now keeps the word on the hook. The solver has no row for it: it leaves out a sentence whose front or point-back hook is graded, and one with a restrictor on `uom`, so a learner's question about it gets *unknown*. For a degree word on `uom` it answers the rest and names the word as dropped.

  > **Sketch.**
  >
  > - (a) One rule for every hook: the `/w/` word grades the relation the hook names, and what the hook joins stays claimed. So `wal ar` is *sleeps, never there*, `wur al` leaves Alazun's walk claimed, and `wal uom thagom` denies the clash with the plan. The page says it once, and the solver gets a row each for the front hook, the point-back hook and `uom`.
  > - (b) The parser refuses a restrictor before a front hook and before `uom`, where the sentence is hard to put in English, and keeps the degree words.
  > - Recommended: (a) (medium). It is what the page already does for the other two hooks, and it bans no form that comes naturally.
- `plain-b-stage-words-topic-gl-codes.md`, *Three sentences the parser and their pages disagree on*:

  > **The three.**
  >
  > 1. **A receiver right after a stage word.** `already-still-yet.md#stage-of-change` says *Nothing goes in `/b/` right after any of these four words, so a noun or a name there, such as five dogs or Alazun, isn't a sentence.* The parser refuses a `bl-` word there (`hostedJob`) and takes a plain `/b/` one: `zazozon havel balazun vowurol.` `clause.md#extra-nouns` says that a receiver can stand next to any word, so the page most likely means `bl-` alone, and its wording would change. The claim is marked `pending` in `src/grammar/residue/phase.ts`.
  > 2. **An adjective before a topic word.** `topic.md#topic` says *A topic word takes the same adjectives as any noun.* A noun takes one before it as a `gl-` word (`glamezem zodozel vezuvel.`), and a topic word does not: `zodozel vezuvel. glamezem xodozel zalen vezuvel.` is refused by `linkerMidSentence`, whose message is about a linker. Either the parser takes it, or the page says that a topic word opens its sentence and takes its adjectives after it. The claim is marked `pending` in `src/grammar/topic.ts`.
  > 3. **A code on the generic pronoun.** `pronouns.md#generic-pronoun` says that it *takes no number that counts or ranks*. The parser refuses a code there too (`zeyen grel vowurol.`, `genericNumber`), which neither counts nor ranks. Either the page says *takes no number*, or the parser takes a code. No claim holds the code, since the sentence is silent on it.

**Probes at the refill (2027-01-02),** with `node scripts/parse.mjs` and `node scripts/reading.mjs probe`:

| Said | Asked | Today | Under the picks |
|------|-------|-------|-----------------|
| `zazozon havel balazun vowurol.` | does it parse? | parses, and with `thelom` too | parses |
| `zazozon havel blalazun vowurol.` | does it parse? | refused (`hostedJob`) | refused |
| `glamezem xodozel zalen vezuvel.` | does it parse? | refused (`linkerMidSentence`) | refused |
| `xodozel gamezem zalen vezuvel.` | does it parse? | parses | parses |
| `zeyen grel vowurol.` | does it parse? | refused (`genericNumber`) | refused |
| `zeyen growubal vowurol.` | does it parse? | parses, a kin number | parses |
| `zazozon vowurol. wur al zalazun vowurol.` | `zalazun vowurol.` | *unknown* | *yes* |
| `zazozon vowurol. welazem al zalazun vowurol.` | `zalazun vowurol.` | *unknown* | *yes* |
| `zazozon vowurol xal wur al zalazun vezuvel.` | `zalazun vezuvel.` | *unknown* | *yes* |
| `zogozel vezuvel wal ar.` | `zogozel vezuvel.` | *unknown* | *yes* |
| `zogozel vezuvel wal al blohahal.` | `zogozel vezuvel.` | *unknown* (`noRow hookJob:extraNoun`) | *yes* |
| `zazozon vowurol wal uom thagom.` | `zazozon vowurol.` | *unknown* | *yes* |
| `zazozon vowurol wal uom thagom.` | `zazozon vowurol uom thagom.` | *unknown* | *no* |
| `zazozon vowurol wamezem uom thagom.` | `zazozon vowurol uom thagom.` | *yes*, and `wamezem` is named as dropped | *yes* |

## Decisions settled

The refill settled these by its own recommendation (`agent-ideas.md#settled-decisions`).

1. **A noun in `/b/` right after *already*, *still*, *no longer* or *not yet*.** `already-still-yet.md#stage-of-change` says that nothing goes there, and the parser refuses a `bl-` word alone.
   - (a) The page says that no `bl-` word goes there, and that a plain `/b/` receiver may.
   - (b) The parser refuses a plain `/b/` too, and a receiver has to stand elsewhere.

   **Class:** autonomous, Stated by an owner: `clause.md#extra-nouns` says that "the receiver can stand next to any word, but not between a host and its `bl-` word". **Confidence:** high.
   **Pick:** (a). The learner keeps one rule for the receiver.
2. **A `gl-` adjective before a topic word.** `topic.md#topic` says that a topic word takes the same adjectives as any noun, and that it stands at the start of its sentence.
   - (a) The parser takes `glamezem xodozel`.
   - (b) The page says that a topic word's adjectives come after it, since the topic word opens the sentence.

   **Class:** autonomous, Pages and tools in line. **Confidence:** medium.
   **Pick:** (b). D-32 of `design-decisions.md` has one `/x/` word open a sentence, "so every tool reads the topic from one position". `xodozel gamezem` says the same. `simplify-joins-adjective-swap` moves a noun's plain adjective before it, and has to ask this again.
3. **A code on the generic pronoun** (`zeyen grel`). `pronouns.md#generic-pronoun` rules out a number that counts or ranks, and is silent on a code.
   - (a) The page says that it takes no number but a kin number (`zeyen growubal`).
   - (b) The parser takes a code.

   **Class:** autonomous, Pages and tools in line. **Confidence:** high.
   **Pick:** (a). A code tells one person from another, and `zeyen` means nobody in particular. The parser's message says so already.
4. **A `/w/` word on a hook at the front, or after a clause join** (`wur al zalazun vowurol`, `welazem al …`).
   - (a) It grades the link alone: how much or how often this is one more point. What follows the hook stays claimed.
   - (b) It grades the sentence: *Alazun sometimes walks*.
   - (c) The parser refuses a restrictor there and keeps the degree words.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a), one rule for every hook. `in-clause-hooks.md#hook-w` has a `/w/` word describe "the word *right after* it", and (b) would have it describe the verb. `wal` there is seldom of use, but it costs a learner nothing, so it isn't banned.
5. **A `/w/` word on a hook that points back** (`zogozel vezuvel wal ar.`).
   - (a) As on an extra-noun hook: the cat sleeps, and never there.
   - (b) It is never there that the cat sleeps, and whether it sleeps is left open.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). `ar` stands for `al blohahal`, and the page reads `wal al blohahal` as "*a dog sleeps, never in a house*". The solver has no row for that one either, so it gets one here.
6. **A `/w/` word on `uom`** (`wal uom thagom`, `wamezem uom thagom`).
   - (a) It grades the clash: `wal` denies it and `wamezem` makes it slight. The act stays claimed, and whether it was planned stays *unknown*.
   - (b) `wal uom thagom` says that the act goes as planned.

   **Class:** review later, Meanings. **Confidence:** medium.
   **Pick:** (a). Somebody who breaks no plan need not have one.

**The change.** `in-clause-hooks.md#hook-w` says the one rule of decisions 4 to 6, and `contrary-to.md` gets an example of a graded `uom`. The solver gets a row for each of the front hook, the point-back hook, `uom`, and a restrictor on an extra-noun hook. The two `pending` marks come off with decisions 1 and 2.

**Files:** `docs/grammar/intermediate/in-clause-hooks.md`, `docs/grammar/intermediate/contrary-to.md`, `docs/grammar/beginner/already-still-yet.md`, `docs/grammar/intermediate/topic.md`, `docs/grammar/beginner/pronouns.md`, `src/interpret/read-units.ts`, `src/interpret/translate-steps.ts`, `src/grammar/residue/phase.ts`, `src/grammar/topic.ts`, the hook rows in `src/grammar/hooks/`, and the tests beside them

## Definition of Done

- Every idea is built, or listed under `## Dropped` with its reason.
- Each line of the probe table is a test, and reads as its last column says.
- Each page that a decision names states its pick, with an example.
- Neither claim that decisions 1 and 2 name is `pending`, and `npm run claims` passes.
- Decisions 4, 5 and 6 each have a commit of their own and a line in `docs/backlog/agent-decisions.tsv`.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` changes only what a decision names.
- `npm run round-trip -- --check`, `npm run build` and `npm test` pass.
- `npm run verify -- --changed` passes.
