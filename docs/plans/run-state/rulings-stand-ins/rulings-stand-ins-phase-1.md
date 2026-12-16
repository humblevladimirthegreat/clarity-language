PARKED

Phase 1 stopped at preflight: the handoff `docs/plans/active/rulings-stand-ins.md` is committed (`rulings-stand-ins: preflight handoff, parked on item 10's dropped inner /z/`) with the work map, every item's repro output and the facts the clusters need. No other file changed. All eight items (8, 10 to 16) reproduce; none was already settled, and no rule has settled one yet.

- Incidents: none. The finding behind the park: item 10 and the Definition of Done reject a dependent with no `/z/`, but that form is the tree's passive and weather dependent (`thohem blarl verulal`, the wizard fixtures' `thebem blarl dwor vohexal`), about 28 engine sentences and one page example. Items 12, 15 and 16 carry owner-class decisions, listed in the handoff for their clusters.
- Checks: `handoff-check` ok; `verify --since main: PASS, 0 new, 0 resolved, 0 baseline still open`. The start baseline with `--harness` ended with exit 0.
- Inefficient: both stand-in row files and `stand-in-vowels.md#stand-in` were read whole to map, in a phase that edited neither; three lookups ran as single calls.

## Open decisions

1. **A dependent clause with no `/z/` outside the told-to instruction.** Item 10 and the Definition of Done reject it everywhere but after `dorl` / `durl` in the outer `/d/` with one plain `/b/`. The repro confirms the parser accepts it, but the form is not only a slip: it is how the tree says *if it rains* (`thohem blarl verulal`), *only if it can be opened* (`thebem blarl dwor vohexal`, four action descriptions of the wizard fixtures) and *needs no one's support* (`say-people-places.md`), the reading `no-subject.md` teaches for any sentence. About 28 engine sentences and one page example use it.
   - (a) Reject it as the Definition of Done says. A dependent then always names its `/z/`; a passive or weather dependent needs a doer written in, the wizard's action descriptions change what they say (*only if someone can open it*), and the fixtures, the ratchet lines and the page example are rewritten.
   - (b) Rule 1's intuitive branch: the form stays, read as `no-subject.md` reads it (nothing said about who acts), and only the told-to shape reads the one told. `stand-in-vowels.md#stand-in` and `dependents.md#dependent-clauses` say so, with *write the name again* kept as advice for *wants to walk*; the rows gain the accept witnesses, the first and third `pending` entries of `stand-in-vowels.ts` go, and the Definition of Done's rejection for item 10 is dropped.
   - (c) Reject it only after `dorl` / `durl` outside the told-to shape (`zazozon valom dorl vehohel.`), where an instruction names neither a doer nor a person told, and keep it after `darl`, `derl` and a hinge.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (b). A learner who knows `no-subject.md` writes *if it rains* and *if it is opened* this way unprompted, the engine already reads it as that page says, and no page gives a cost for it; (a) takes the passive out of every dependent to catch one slip, and (c) keeps most of the gain of (a) but still rejects *wishes it to be opened*.
