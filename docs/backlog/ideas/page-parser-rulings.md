# Page and parser: lines that need a ruling

**Status:** IDEA, 2026-12-24. Lines the story `page-parser-differences.md` met that the rules of [settling a difference](../../meta/grammar-tables.md#settling) leave open. Each keeps its behaviour until the user rules on it.
**Related:** [short replies](../../grammar/beginner/fill-ask-jobs.md#short-replies), [existence](../../grammar/beginner/predication.md#existence), `src/parse/enforce-structure.ts` (`enforceVerbless`).

## Lines

1. **A noun and a feeling word as a reply.** `yel zar vowurol. zalazun thawethamam.` is refused (`feelingNounNoVerb`), while `yel zar vowurol. zalazun thomam.` parses.
   - **For refusing it:** `predication.md#existence` says a noun and a feeling word with no verb is no sentence, and gives no exception for a reply.
   - **For allowing it:** `fill-ask-jobs.md#short-replies` lets a reply fill the blank with its noun and add any stance word, and a feeling word sits on `/th/` as a stance word does.
   - **Recommendation (medium):** allow it where the noun fills a blank of the question right before, and refuse it everywhere else. There the reply's noun already has its job, so the sentence can't be taken for *there is Alazun*, and a learner who can answer with *maybe* expects to answer with a feeling too.
