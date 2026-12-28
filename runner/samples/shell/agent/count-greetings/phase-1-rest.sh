# The rest of the phase that was cut off, which finds both what was committed and what was not.
. "$SAMPLES/agent.sh"
git log --format=%s | grep -q 'count-greetings C1'
git status --short | grep -q 'tests/greet-times.sh'
git add tests
git commit -qm "count-greetings C1: its test"
report DONE "phase 1 was cut off after its first commit"
