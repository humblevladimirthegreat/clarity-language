---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [
    "wizard-talk"
  ],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Has the reader record which words of a short reply went where, so the realizer writes the reply from that record instead of working it out again with one more branch for each kind of reply.

**Ideas:**

- `short-reply-said-part-from-the-rebuild.md`, *Write a short reply from what the rebuild added*:

  > The reader rebuilds a short reply as its full sentence (`src/interpret/reply-clause.ts`): its words fill a blank, replace the one word of their kind, or are added. The realizer then works the other way, in `saidPart`: it takes the rebuilt reading, drops what the sentence before said, and writes the rest. Each reply kind whose rebuilt reading does not split cleanly into carried and new parts got a branch of its own when a trip stopped on it:
  >
  > - a lone `vul` on a verbless claim, as its denial alone (`2e076c240`, *grammar-gaps.md 1b: … V1 lone vul after a verbless claim*), and its `/ɡ/` predicate list (`deniedPredicate`);
  > - a lone `vul` after a place claim, as `vul` alone, its landmark carried (`4f602b29d`, `lone-vul-after-place-claim` C2: `deniedPlace`);
  > - a reply to an asked `/w/` restrictor, as the restrictor alone (`571a6b695`, `verbless-sentences.md`: `answeredRestrictor`);
  > - a reply of `om` + `bl-` alone, as the pair alone, its noun carried (`grammar-follow-ups-2026-12-17` C12, *decide the short-reply realizer fix*: `genitiveReplaced`).
  >
  > Each branch rebuilds by hand, from the two readings, a fact the reader already knew when it made the splice: which unit of the sentence before the reply's words went into, and which they replaced. The next reply the rebuild accepts whose new part sits inside a carried term (a degree word on a carried adjective, a hook on a carried landmark, a member added to a carried list) will be written with its whole term, read back as another sentence, and fail as the `om` reply did, until one more branch is added.

**State at the refill (2026-12-22):** holds, and the failures the idea predicts happen:

| Two turns | What the realizer writes for the reply |
|-----------|----------------------------------------|
| `zodozel guzemel vowurol. welazem.` | nothing: `gap:noSpell`, the whole of *very sleepy dog* |
| `zodozel gonumul vowurol. wohalal.` | the same gap |
| `zazozon dodozel guzemel vayebel. welazem.` | the same gap, on the object |
| `zazozon vowurol el blohahal guzemel. welazem.` | `el blohahal welazem guzemel.`, another sentence |
| `zazozon vowurol hewem blodozel. welazem.` | `welazem hewem blodozel.`, another sentence |
| `zazozon vowurol el blohahal om blahelan. om blazozon.` | `el blohahal om blazozon.`, another sentence |
| `yel zar vowurol xal zogozel vehohel. zazozon.` | the whole join, read as another answer |

Two more are longer than what was said but read back the same: `zazozon gonumul. welazem.` comes back as `welazem gonumul.`, and `zodozel om blalazun vowurol xal zogozel vehohel. om blazozon.` as the whole sentence.

Half of the record exists. `012dbff10` (`gap-classes-short-replies`) made the rebuild return what the reply *carries* (`Carried`, `src/interpret/reply-clause.ts:42`), which passes through `setCarried` (line 56), `carryOver` (`src/interpret/normalize.ts:92`), `project` (`src/realize/meaning.ts:203-209`) and `carriedParts` (line 216). What the reply *said* is not recorded.

**The idea is wrong on one point.** It says that only rebuilt replies need the record. A lone `vul` after a claim with no verb is not rebuilt (`reply-clause.ts:379-381`): `rebuildReplies` splices it (`src/interpret/read-reply.ts:614`), and two of the five branches, `deniedPlace` and `deniedPredicate`, write that splice.

**Cases so far**, each a branch of `saidPart` (`src/realize/replies.ts:27-74`):

- `571a6b695` (`verbless-sentences`): `answeredRestrictor`
- `2e076c240`: a lone `vul` after a claim with no verb; 8 files, +79 −13
- `4f602b29d` (`lone-vul-after-place-claim` C2): `deniedPlace`; 8 files, +200 −23
- `f23d1076b` (`rulings-realizer-variants-claims-frames` C2): `deniedPredicate`; 5 files, +50 −6
- `18a52803b` (`grammar-follow-ups-2026-12-17` C12): `genitiveReplaced`; 5 files, +63 −9

**Cases still open:** the seven replies in the table.

**Open stories it would trim:** none. `wizard-talk` brings short replies into the game, spelled with the line before them, so more of them will be written.

## Open decisions

1. **The general change, or a branch each time.** The realizer works out from two readings a fact the reader knew when it placed the reply's words.
   - (a) The reader records each unit of the reply with the unit of the sentence before that it went into, and how (filled, replaced, added); the realizer writes those units, and the branches go. About two phases.
   - (b) Carry on: about four more branches for the seven replies, each about a cluster, and another for the next kind.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). Three of the seven are written as another sentence, which is worse than a gap: the game or a tool that answers with one says something else.

   **User decision (2026-12-23):** (a). Three of the seven are written as another sentence, which is worse than a gap: the game or a tool that answers with one says something else.

2. **Which replies carry the record.**
   - (a) Every short reply: the rebuild and the lone `vul` splice both make it, and all five branches go.
   - (b) Rebuilt replies only: `deniedPlace`, `deniedPredicate` and `joinOnly` stay.

   **Class:** autonomous, Code shape.
   **Recommendation (medium):** (a). With (b) the realizer keeps two ways to write a reply, and the splice is where the next lone-`vul` case would land.

   **User decision (2026-12-23):** (a). With (b) the realizer keeps two ways to write a reply, and the splice is where the next lone-`vul` case would land.

3. **Writing a unit with no host.** A degree word said alone (`welazem.`, *very*) goes on an adjective the reply never says.
   - (a) The realizer writes each said unit alone, by its gloss, as the reader read it.
   - (b) The branches stay, and the record only feeds a check that names a reply no branch writes.

   **Class:** autonomous, Code shape.
   **Recommendation (medium):** (a). `fill-ask-jobs.md#short-replies` teaches the reply as the words alone, a `/w/` restrictor and an `om` pair are written so already, and the lone degree word is the one to try first.

   **User decision (2026-12-23):** (a). `fill-ask-jobs.md#short-replies` teaches the reply as the words alone, a `/w/` restrictor and an `om` pair are written so already, and the lone degree word is the one to try first.

## The change

Written for the recommended picks.

1. Run `npm run engine-diff -- --save --reuse` first.
2. **The record.** `Carried` (`src/interpret/reply-clause.ts:42`) gains what was said: each unit of the reply, the unit of the sentence before it went into, and how. The rebuild knows each where it places it: a replaced denial (line 382), a genitive (391-392), a filled blank (`fill`, called at 419), a `/w/` word on its host (439), an added unit (`lead`, 459) and what it replaces (`replacedBy`, 449). The splice in `src/interpret/read-reply.ts` records its `vul` and what it denies.
3. **The way through.** `setCarried`, `carryOver`, `project` and `carriedParts` pass the said half beside the carried half; `scripts/lib/engine-diff-shard.ts` prints it, so the diff shows a change in it.
4. **The writer.** `saidPart` writes the said units where the reply's own words stood. `answeredRestrictor`, `restrictorsOf`, `apartFromRestrictors`, `genitiveReplaced`, `apartFromGenitive`, `joinOnly`, `deniedPlace` and `deniedPredicate` go. A lone `/w/` restrictor (`src/realize/frames-occasion.ts`) and a lone `om` pair (`src/realize/details-relation.ts`) already have a writer with no host; a lone degree word may need one.
5. Tests in `src/realize/replies.test.ts`: each reply of the table comes back as itself, the two long ones as they were said, and one reply for each branch removed. In `src/interpret/read-reply.test.ts`, the record for a filled, a replaced and an added unit, and for a lone `vul`.

**Files:** `src/interpret/reply-clause.ts`, `src/interpret/read-reply.ts`, `src/interpret/read-reply.test.ts`, `src/interpret/normalize.ts`, `src/realize/meaning.ts`, `src/realize/replies.ts`, `src/realize/replies.test.ts`, `src/realize/details-relation.ts`, `src/realize/frames-occasion.ts`, `scripts/lib/engine-diff-shard.ts`.

## Definition of Done

- `npm test -- src/realize/replies.test.ts src/interpret/read-reply.test.ts`, with each reply of the table written back as itself
- `npm run engine-diff -- --diff` changes no reading, and only replies' written forms
- `npm run round-trip -- --check`
- `npm test`
- `npm run verify -- --changed`
