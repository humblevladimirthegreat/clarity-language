PARKED
- Incidents: none
- Checks: verify --since main: FAIL, only the `round-trip variants` job's rises (34 keys at 0 rose, 5 new, ok 7067 → 11095, no ok-listed trip lost); every other check passes
- Inefficient: the hooks' procedure sections and persisted outputs took the context to 118k before the first edit
- Same fix again: none
- Resized: gap-classes-context-variants 3 → 1 (three clusters, about 45k by outline --cluster, one engine, no grammar rows; the self-answer builders `questionOf` and `denialOf` already existed). Other stories of the epic like this one: none

## Open decisions

1. **How the variant ratchet takes context variants that fail.** The context variants found what the epic built them to find. 34 keys stored at 0 in the variant ratchet now have failing trips (`edge:force` 0 → 29 from questions, `shared:ordinary` 0 → 71 mostly from denials). `--accept` refuses a key stored at 0 (rule 6 of `realizer.md#round-trip`: such a rise means an ok trip failed, which does not hold for new texts). So the Done items' `--lower --accept` cannot record these keys, and `--variants --check` cannot pass, unless a check changes.
   - (a) In the variant ratchet only, `--accept` takes a key stored at 0 when no ok-listed trip failed, since the rise then comes from texts new to the corpus. Rule 6 stays for the doc ratchet, and its sentence in `realizer.md#round-trip` says so.
   - (b) Context variants get a ratchet of their own (`context-ratchet.json`, with its ok list and notes). Every key is new there and is accepted under rule 7 as it stands, and the slot-variant ratchet keeps its zeros.
   - (c) A failing context variant stays out of every ratchet and is listed in the `--rejected` triage report beside the rejections. Only the ok ones join the variant ratchet's ok list.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). It follows the epic's design as written: context variants join the variant ratchet, and `--variants --lower --accept` records them. It is also the smallest change. Ok-listed trips stay protected, each key is then held at its new count so any further rise fails, and the stories that fix these gaps lower them. (b) is defensible because it keeps the slot-variant zeros strict, but it adds a second ratchet to run, check and document.
