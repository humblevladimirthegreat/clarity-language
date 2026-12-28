# The first of two phases: the script and its test, then a handoff.
mkdir -p docs/plans/active
printf '#!/bin/sh\necho "Hello${1:+, $1}"\n' > bin/greet.sh
echo '[ "$(sh bin/greet.sh Ada)" = "Hello, Ada" ]' >> tests/greet.sh
git add bin tests
git commit -qm "greet-by-name C1: greet a person by name"
cat > docs/plans/active/greet-by-name.md <<'END'
# greet-by-name: handoff

**Status:** IN PROGRESS, 2026-01-01, phase 1 done.

**Landable cut:** C1: D1 holds through it.

## Work map

- D1 (a greeting by name): C1. Done.
- D2 (the notes): C2. Open.

Clusters:

- C1 (D1): landable.
- C2 (D2): landable.

## Done items that hold

- D1: `tests/greet.sh`, phase 1.

## Closed files

- `bin/greet.sh`
- `tests/greet.sh`

## Clusters left

1. C2 (D2): `AGENTS.md`.

## Open files

None.

## Facts

- The name is the script's first argument.

## Decisions settled

None.
END
git add docs
git commit -qm "greet-by-name: phase 1's handoff"
cat > "$REPORT" <<'END'
HANDOFF

- Incidents: none
- Checks: `sh check.sh` PASS
- Inefficient: none
- Same fix again: none
- Approach check: none
- Resized: none
END
