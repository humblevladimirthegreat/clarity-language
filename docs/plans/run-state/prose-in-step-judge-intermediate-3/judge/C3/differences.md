# Differences for the owner to settle

## locative-relations.md#locative-relations: source before goal (rule 1)

- Quote: "From and to = one hook per landmark, source before goal"; prose: "write the source before the goal".
- Forms (parse.mjs): `zazozon oel bledavol vowurol ul blezahol.` parses, `z-Azozon | [toward | bl-train] | v-walk | [from | bl-station]`, read as two place extras of the clause, as `zazozon ul blezahol vowurol oel bledavol.` is. After the verb, `zazozon vowurol oel bledavol ul blezahol.` parses with `ul blezahol` describing the train (`hookJob.fromTo`'s rule, `ranges.md#ranges`).
- Engine now: accepts either order; no row rejects the goal first.
- Recommend the page side (rule 1's second branch), medium confidence: the goal-first form parses and reads naturally as two extras, and no page gives it a cost. Row: `sentence.hookUnit.ExtraNoun` (`hooks/core.ts`) gains `zazozon oel bledavol vowurol ul blezahol.` as an accept witness and a cite of the reworded sentence; page: "write the source before the goal" becomes the usual order, with a line that after the verb a hook right after the goal's landmark describes that landmark; summary sentence reworded to match. Engine: no change, so no fixture or test moves.

## locative-relations.md#locative-relations: a hook on a noun (rule 6)

- Quote: "Hook on a noun = *the guard in a bank*, no *who*-clause (`zagayul al blabahal vehohel.`)"; prose: "*The guard in a bank* is the same hook on a noun", and #host-rule: "right after a noun it describes that noun".
- Forms: `zagayul al blabahal vehohel.` parses, `z-guard | [in | bl-bank] | v-sit`; `reading.mjs` gives `detail place hookJob:extraNoun al of blabahal` on the claim, with no `{…}` on the guard's binder (compare `zazozon vowurol al blohahal em bluwen.`, where `em bluwen` sits on `blohahal`'s binder).
- Engine now: a hook and its `bl-` word describe the noun only right after a `/b/` landmark or recipient (`sentence.hookUnit.ExtraNoun`'s cite, `extra-noun-hooks.md#extra-noun-stacked-vowels-and-loose-m`); after a subject they are a clause extra.
- Rule 6 offers the engine side: `sentence.hookUnit.ExtraNoun` states the hosted reading after a `/z/` noun in `reads`, and the reader gains it. That moves every pre-verb extra-noun hook after a subject (such as `zazozon ul bl_9 oel bl_17 vowurol.` on `hookJob.fromTo` and `zazozon al blohahal vowurol em bluwen.` on `sentence.hookUnit.ExtraNoun`, `hooks.md#extra-noun`'s `al blohahal zazozon vowurol.` aside), so it needs a `find.mjs --from` pass and an engine-diff review I did not run. I recommend asking the user, leaning to the page side (low confidence): the page says the hook placed after the subject places the sitting (*a guard sits in a bank*), which reads the same here, and keeps `hooks.md#extra-noun`'s one host rule.
