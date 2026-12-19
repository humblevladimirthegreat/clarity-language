# Write a short reply from what the rebuild added

**Status:** IDEA, 2026-12-19.

**Related:** [`src/realize/replies.ts`](../../../../src/realize/replies.ts), [`src/interpret/reply-clause.ts`](../../../../src/interpret/reply-clause.ts), [fill-ask-jobs.md#short-replies](../../../grammar/beginner/fill-ask-jobs.md#short-replies).

## Problem

The reader rebuilds a short reply as its full sentence (`src/interpret/reply-clause.ts`): its words fill a blank, replace the one word of their kind, or are added. The realizer then works the other way, in `saidPart`: it takes the rebuilt reading, drops what the sentence before said, and writes the rest. Each reply kind whose rebuilt reading does not split cleanly into carried and new parts got a branch of its own when a trip stopped on it:

- a lone `vul` on a verbless claim, as its denial alone (`2e076c240`, *grammar-gaps.md 1b: … V1 lone vul after a verbless claim*), and its `/ɡ/` predicate list (`deniedPredicate`);
- a lone `vul` after a place claim, as `vul` alone, its landmark carried (`4f602b29d`, `lone-vul-after-place-claim` C2: `deniedPlace`);
- a reply to an asked `/w/` restrictor, as the restrictor alone (`571a6b695`, `verbless-sentences.md`: `answeredRestrictor`);
- a reply of `om` + `bl-` alone, as the pair alone, its noun carried (`grammar-follow-ups-2026-12-17` C12, *decide the short-reply realizer fix*: `genitiveReplaced`).

Each branch rebuilds by hand, from the two readings, a fact the reader already knew when it made the splice: which unit of the sentence before the reply's words went into, and which they replaced. The next reply the rebuild accepts whose new part sits inside a carried term (a degree word on a carried adjective, a hook on a carried landmark, a member added to a carried list) will be written with its whole term, read back as another sentence, and fail as the `om` reply did, until one more branch is added.

## Sketch

The rebuild already returns what the reply carries (`carriedOf`, kept on the view by `markCarried`). It also returns what the reply said: each unit of the reply with the unit of the sentence before it went into and how (filled, replaced, added). `saidPart` writes those units where the reply's own words stood, and its branches go away; a new splice in `reply-clause.ts` is then written back by the same code that made it.

## Open questions

1. **Can every said unit be written alone?** A said unit whose host is carried (the `om` pair, a `/w/` restrictor) is written without its host today only because a branch says how. Options: (a) the rebuild records the said units as the reply's own words, and the realizer writes them by their glosses with no host, as the reader read them; (b) keep the branches and add only the record, for a check that names a reply no branch writes. **Recommendation (medium):** (a), since it is the reader's own split.
2. **Does a reply the reader read with no rebuild (`read-reply.ts`'s splice) need the same record?** It shares objects with the sentence before, so `saidPart`'s object test already finds its carried parts; only rebuilt replies need it.
