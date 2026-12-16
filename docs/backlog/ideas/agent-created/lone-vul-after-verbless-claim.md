# A lone `vul` after a claim with no verb and no `/ɡ/` word

**Status:** IDEA (2026-12-16). Written by the follow-ups refill `follow-ups-refill-2026-12-16` from a follow-up of story `rulings-predication-questions` (phase 3): what the reply means is a grammar decision, which a follow-up does not make.

**Related:** [short replies](../../../grammar/beginner/fill-ask-jobs.md#short-replies), `src/interpret/read-reply.ts` (`rebuildReplies`)

## Problem

`fill-ask-jobs.md#short-replies` teaches a lone `vul` after a claim with a verb (*It says the sentence before again with its verb denied*) and after a claim with a `/ɡ/` word (*a lone `vul` denies the `/ɡ/` word*). After any other claim with no verb, it says nothing. `zazozon el blohahal. vul.` (a hook claim, *Azozon is at the house. No.*) parses, and the reader leaves the reply as it was read, `claim verb list vul()`, with nothing carried and no `reading.shortReply` in the trace: `rebuildReplies` returns when the claim before has no verb and not exactly one predicate. So the reply means nothing, and no error tells the writer so.

## Sketch

Either the page teaches what a lone `vul` denies after such a claim, and the reader rebuilds the reply on it as it does for a verb or a `/ɡ/` word, or the page says such a reply is not well formed and the parser rejects it with an id the page cites.

## Open questions

1. **What does a lone `vul` do after a verbless claim with no `/ɡ/` word?** (a) It denies the claim's one relation word (the hook in `zazozon el blohahal.`), as it denies a `/ɡ/` word; (b) it denies the whole claim, with no single word to carry the denial; (c) it is not well formed, a rejection with its own id. **Recommendation:** (a), since it extends the `/ɡ/` case by the same rule (deny the one word that says something of the subject) and keeps `vul.` usable after every claim. Confidence: low; the user decides it, as a grammar decision.
2. **What about a claim with two such words?** Under (a), as for a `/w/` reply with two candidates, the reply is unclear, and the page could ask the writer to repeat the sentence.
