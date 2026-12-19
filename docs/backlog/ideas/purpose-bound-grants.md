# Permission grants bound to a purpose

**Status:** IDEA, 2026-12-18. Cut back from the idea that became `agent-tool-permissions.md`, which leaves this part out.  
**Related:** [sakes](/for-a-sake), [met and unmet](/sakes), [say words](/permission-consent#say-words), [in force](../../meta/interpreter.md#in-force).

## Problem

A person often grants an agent an act for one purpose: *you may read this, for the sake of the review*. The permissions library of `agent-tool-permissions.md` keeps a grant until it is withdrawn, so a grant made for one task outlives it unless the person remembers to take it back.

## Sketch

A [sake](/for-a-sake) on the say word carries the purpose, and the sake's met / unmet ends the grant: once the review is done, the grant no longer stands.

## Open questions

1. Can software judge a sake met? No basis yet: something has to tell the library that the review is done, as a sentence in the log or as a fact from the caller.
2. Does a met sake withdraw the grant, as `inForce` withdraws a move, or only stop it counting? **Recommendation (low):** withdraw it, so the state reads the same as after a spoken withdrawal.
