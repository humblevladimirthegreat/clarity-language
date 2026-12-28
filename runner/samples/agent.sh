# What the stand-in's scripts share: each reads this file first (`. "$SAMPLES/agent.sh"`).

# report OUTCOME [INCIDENT]: the phase's report.
report() {
  cat > "$REPORT" <<END
$1

- Incidents: ${2:-none}
- Checks: the whole check PASS
- Inefficient: none
- Same fix again: none
- Approach check: none
- Resized: none
END
}

# handoff STORY CLOSED LEFT: writes and commits the handoff of a phase that settled D1 in the file CLOSED, with D2 left in LEFT.
handoff() {
  mkdir -p docs/plans/active
  cat > "docs/plans/active/$1.md" <<END
# $1: handoff

**Status:** IN PROGRESS, 2026-01-01, phase 1 done.

**Landable cut:** C1: D1 holds through it.

## Work map

- D1: C1. Done.
- D2: C2. Open.

Clusters:

- C1 (D1): landable.
- C2 (D2): landable.

## Done items that hold

- D1: phase 1.

## Closed files

- \`$2\`

## Clusters left

1. C2 (D2): \`$3\`.

## Open files

None.

## Facts

None.

## Decisions settled

None.
END
  git add docs
  git commit -qm "$1: phase 1's handoff"
}

# land STORY: deletes the handoff, as a story's last phase does.
land() {
  git rm -q "docs/plans/active/$1.md"
  git commit -qm "$1: the Definition of Done holds"
}

# on_main FILE MESSAGE: commits standard input as FILE on the main branch, as a person working in the main checkout does.
on_main() {
  main=$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")
  cat > "$main/$1"
  git -C "$main" add "$1"
  git -C "$main" commit -qm "$2"
}
