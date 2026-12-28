# The rest of the phase that was cut off, which finds both what was committed and what was not.
git log --format=%s | grep -q 'count-greetings C1'
git status --short | grep -q 'tests/greet-times.sh'
git add tests
git commit -qm "count-greetings C1: its test"
cat > "$REPORT" <<'END'
DONE

- Incidents: phase 1 was cut off after its first commit
- Checks: `sh check.sh` PASS
- Inefficient: none
- Same fix again: none
- Approach check: none
END
