# The second phase: what the handoff left, then the landing.
. "$SAMPLES/agent.sh"
grep -q '^1. C2 (D2)' docs/plans/active/greet-by-name.md
printf '\nGive the name as the argument: `sh bin/greet.sh Ada`.\n' >> AGENTS.md
git add AGENTS.md
git commit -qm "greet-by-name C2: say how to give the name"
land greet-by-name
report DONE
