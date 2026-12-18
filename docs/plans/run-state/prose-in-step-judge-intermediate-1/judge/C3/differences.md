# Differences a rule of settling covers

Both are rule 6 (*a reading the page teaches and the engine leaves out*): the row states the reading and the reader gains it. No page change: the page already teaches the reading. Recommendation: the page side (medium confidence); both forms parse and read naturally, and no page gives the narrower reach a cost.

## 1. A free-standing mark reaches only up to the next free-standing mark

- Anchor: `tone-marks.md#showing-your-tone`, summary: "free-standing + space → the words after it, up to the period or the next free-standing mark (`? zazozon vowurol.`)" (the prose: "A later one applies only to the words after it, so two of them divide the sentence into two stretches", gloss *strong about Azozon, joking about the rest*).
- Forms (`parse.mjs`, `reading.mjs`): `! zazozon % dodozel vayebel.` parses (`tone.mark.strong`, `tone.mark.joking`).
- The engine now: the start `!` is a whole-clause frame (`frame attitude edge:tone mark ! rest`, from `src/parse/scope.ts`), and the later `%` sits on `dodozel` and `vayebel` (`placeTones`, `src/interpret/tones.ts`). So `dodozel vayebel` carry both `!` and `%`.
- The change: row `tone.scope.rest` (`src/grammar/questions/core.ts`) states that a free-standing mark stops at the next free-standing mark, proved by a `same` pair `["! zazozon % dodozel vayebel.", "!zazozon % dodozel vayebel."]`; the reader places a start mark that a later free-standing mark cuts short on the words before that mark, not as a whole-clause frame. Then `tone.ts` drops the pending entry and cites the sentence on `tone.scope.rest` (or `tone.mark.joking`).

## 2. An attached mark overrides the outer mark for its word

- Anchor: `tone-marks.md#showing-your-tone`, summary: "An attached mark overrides the sentence's or span's mark for that word (`! zazozon ?vowurol.`); to mix tones on one word, stack them there." (prose: "When a word inside a marked sentence or span has a mark attached to it, the attached mark overrides the outer one for that word.")
- Forms: `! zazozon ?vowurol.` parses (`tone.mark.strong` teach witness); `! zazozon ?!vowurol.` (`tone.mark.stack`) is the page's way to keep both.
- The engine now: `frame attitude edge:tone mark ! rest` over the clause, and `vowurol (attitude edge:tone mark ? word)`: `vowurol` is under both marks, so the reading cannot tell `! zazozon ?vowurol.` (only unsure) from `! zazozon ?!vowurol.` (strong and unsure).
- The change: row `tone.scope.word` (`src/grammar/questions/core.ts`) states that an attached mark replaces an outer free-standing or span mark on its word, proved by a `differ` pair `["! zazozon ?vowurol.", "! zazozon ?!vowurol."]` (and a `same` pair `["! zazozon ?vowurol.", "!zazozon ?vowurol."]` if the reader settles on word frames for the start mark, as in 1); the reader drops the outer mark from a word that carries its own. Then `tone.ts` drops the pending entry and cites the sentence on `tone.scope.word`.

Both touch one reader rule (where the start mark's frame stops), so they settle together.
