# Folder grants bounded by place

**Status:** IDEA, 2026-12-20. From a follow-up of the `agent-permissions-sets` run, written by the follow-ups refill `follow-ups-refill-2026-12-20`.  
**Related:** [the permissions library's sets](../../meta/agent-permissions.md), [bounding who counts](../../grammar/advanced/hooked-joins.md#hooked-joins), [every and none, by set](../../grammar/intermediate/universals-domains.md#kind-domains).

## Problem

A policy grants what one folder holds as *everything «src» holds*, `dual gwedovonal bl<src>`: the undergoer role compound of the folder verb with pair reach, which the permissions library reads and tests. A hooked join bounds a set by place in the same way, `daxual bl<src>` (*everything in «src»*), a second way to say the same grant. The folder-grant decision of the permissions epic (now closed) did not weigh it, and the solver has no row that reads a hooked join as a set in a grant.

## Sketch

Put the two forms before the user side by side:

- *everything «src» holds*: `zazozon dual gwedovonal bl<src> varuyol hwuval.` (built and tested)
- *everything in «src»*: `zazozon daxual bl<src> varuyol hwuval.` (no row yet)

If the user takes the second, the hooked join's set (the members in the hook's relation to the landmark) needs a fact the caller can supply, as the folder verb's facts are now (`z<src> d<src/a.ts> vovonal.`): a place fact for each of the call's `folders`, and a solver row that reads `daxual bl<F>` in a `/d/` role as the set of things in `F`.

## Open questions

1. Is a hooked join a grant form at all, beside the folder verb? Options: (a) yes, a second way to grant a folder; (b) no, the folder verb is the one form, and a hooked join in a grant is read as now (no standing). **Recommendation (low):** (a), since a second way to say the same thing costs nothing, and *everything in «src»* is the phrasing a learner reaches for first; no basis yet on whether *in* and *held by* should mean the same set for nested folders.
2. Does *in* reach every depth, as the folder verb's facts do (each of `folders` at any depth), or only the folder's own files? No basis to choose; it decides which facts the caller hands the library.
3. Which fact carries it: the folder verb's facts reused (a row that reads the hook as the verb), or a place fact of its own? **Recommendation (low):** reuse the folder verb's facts, so the caller's facts stay one kind.
