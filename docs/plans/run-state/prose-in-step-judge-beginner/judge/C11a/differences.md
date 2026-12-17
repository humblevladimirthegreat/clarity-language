# Differences found by leaf C11a

## 1. social-ties.md#genitive: `om` after a feeling or trait (settling rule 2)

- Quote: "Never a feeling or trait (trait = `/ɡ/` word on B)." (the prose's "`om` never names a feeling or trait either: …" is pending for the same reason)
- Forms (parse.mjs): `zazozon devemul om blalazun vayebel.` → `z-Azozon | [d-fear | [used-by | bl-Alazun]] | v-see`; `zazozon dalazum om blalazun vayebel.` → `[d-courage | [used-by | bl-Alazun]]`. Both parse.
- Engine now: `om` + `bl-` after any noun reads *in B's use*; no lexical class tells a feeling or trait noun apart.
- Change: row `hookJob.genitive` stays `allowed` and gains an accept witness (`zazozon devemul om blalazun vayebel.`), cited by the reworded sentence; the page and summary say what the form means (the feeling or trait is in B's use, which is odd, since B has a feeling or trait rather than uses it; for B's trait write a `/ɡ/` word on B), not that it is no sentence; no engine change.

## 2. social-ties.md#social-relations: a tie word after a joined subject (settling rule 6)

- Quote: "Joined subject and no `bl-` word → the tie points at the other members (`zazozon zalazun zal gamayam.` = are friends; `zazozon zalazun zal gohuyam.`)." (prose: "With no `bl-` word after a joined subject, the tie points at the other members, …", pending too)
- Forms (reading.mjs): `zazozon zalazun zal gamayam.` → `shared distribute adjective slot:adj gamayam`, no landmark; `zazozon zalazun zal gewem.` → `shared distribute likeness overlay:likeness:g gewem`, which solver row 28 (`Translator.asOne`) turns into each member like each other member.
- Engine now: the tie word is a plain SHARED adjective of each member: each is "companion-like", and nothing points at the others.
- Change: a row states the reading (on `shared.distribute`, joins/structure.ts, or a tie row in relations/core.ts: a hosting `/ɡ/` relation word with no `bl-` word after an `a` join reads each member to each other member, with `zazozon zalazun zal gamayam.` as a teaching witness and a `solve` entry reusing row 28's encoding, settling rule 7); the reader and solver extend row 28 from `overlay:likeness:g` to tie words. Open: no lexicon field marks a root whose `-m` sense is a tie (`zodozel zogozel zal gamahum.` must stay a plain adjective), so the engine needs one (a lexicon `kind`, or a closed tie list) before it can tell them apart; the page needs no change.
