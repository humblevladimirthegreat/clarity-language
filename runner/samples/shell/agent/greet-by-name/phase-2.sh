# The second phase: what the handoff left, then the landing.
grep -q '^1. C2 (D2)' docs/plans/active/greet-by-name.md
printf '\nGive the name as the argument: `sh bin/greet.sh Ada`.\n' >> AGENTS.md
git add AGENTS.md
git commit -qm "greet-by-name C2: say how to give the name"
git rm -q docs/plans/active/greet-by-name.md
git commit -qm "greet-by-name: the Definition of Done holds"
cat > "$REPORT" <<'END'
DONE

- Incidents: none
- Checks: `sh check.sh` PASS
- Inefficient: none
- Same fix again: none
- Approach check: none
END
