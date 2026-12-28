# A decision that is the user's, so the phase parks before its first edit.
mkdir -p docs/plans/active
cat > docs/plans/active/say-goodbye.md <<'END'
# say-goodbye: handoff

**Status:** IN PROGRESS, 2026-01-01, phase 1 parked.

**Landable cut:** none (nothing is built yet).

## Work map

- D1 (a goodbye): C1. Open.

Clusters:

- C1 (D1): landable.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1): `bin/goodbye.sh` and `tests/goodbye.sh`, both new.

## Open files

None.

## Facts

None.

## Decisions settled

None.

## Decisions for the user

1. **A wish too.** Recommended: (a).
END
git add docs
git commit -qm "say-goodbye: the map, and a decision for the user"
cat > "$REPORT" <<'END'
PARKED

- Incidents: none
- Checks: none run
- Inefficient: none
- Same fix again: none
- Approach check: none
- Resized: none

## Open decisions

1. **A wish too.** The story asks for a goodbye, and not whether a wish belongs to it.
   - (a) the goodbye alone
   - (b) the goodbye and a wish

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). It is all that the story names.
END
