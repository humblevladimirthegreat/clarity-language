# Differences a settling rule covers

## set-joins.md#named-phrase-n: the named list (`-n` on a list join), rule 6

- Quotes: "the `-n` names the whole list as one title, as it names a person" and "Contrast: `zobodel zubudal zal` = bread and butter, an ordinary list of two things; `zobodel zubudal zan` = the familiar bundle." (the members sentence, "Members keep their usual endings unless a member is itself a name", follows once the row exists).
- Rule: 6, a reading the page teaches and the engine leaves out.
- Forms (parse.mjs): `zobodel zubudal zan vagedal.` → `NAME[z-bread | z-butter | z-and] | v-candy`; `zalazun zahelan zan` → `NAME[z-Alazun | z-Ahelan | z-and]`; `dogudal dedudal dan` → `NAME[d-coffee | d-tea | d-and]`; `zobodel zubudal zal vagedal.` → `[z-bread | z-butter | z-and] | v-candy`.
- Engine now: the parse accepts every form; the reader gives `zobodel zubudal zan vagedal.` the plain list term `zan(zobodel, zubudal)` with no name and no first-mention binder (`zal` gets a `newMember` binder). `NAME[…]` exists only in the gloss (gloss-structure.ts); `structure.ts`'s header says the section has no row.
- Change: a new row (in `structure.ts`, homed on `set-joins.md#named-phrase-n`) for a `/z/` `/d/` `/b/` list join on `-n`, with a classification key and a `reads` entry for the named bundle (one name term over the list, as a proper name), accept witnesses `zobodel zubudal zan` (teach) and `zalazun zahelan zan` (teach), and `differ: [["zobodel zubudal zal vagedal.", "zobodel zubudal zan vagedal."]]`; the reader gains the name reading. The page already says what it means, so it needs no change; the three pending entries become cites.
- Recommendation: settle on the page side (keep the form, give it the reading). Confidence: medium, since the name term's shape is a design choice for the owner.
