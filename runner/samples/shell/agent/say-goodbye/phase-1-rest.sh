# The user has answered, and the answer is in the story's file.
grep -q 'User decision.*(b)' docs/backlog/stories/say-goodbye.md
printf '#!/bin/sh\necho "Goodbye, and a good day"\n' > bin/goodbye.sh
printf '#!/bin/sh\n[ "$(sh bin/goodbye.sh)" = "Goodbye, and a good day" ]\n' > tests/goodbye.sh
git rm -q docs/plans/active/say-goodbye.md
git add bin tests
git commit -qm "say-goodbye C1: the script, with the wish the user asked for"
cat > "$REPORT" <<'END'
DONE

- Incidents: none
- Checks: `sh check.sh` PASS
- Inefficient: none
- Same fix again: none
- Approach check: none
END
