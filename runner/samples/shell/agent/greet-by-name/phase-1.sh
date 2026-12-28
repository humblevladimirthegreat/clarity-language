# The first of two phases: the script and its test, then a handoff.
. "$SAMPLES/agent.sh"
printf '#!/bin/sh\necho "Hello${1:+, $1}"\n' > bin/greet.sh
echo '[ "$(sh bin/greet.sh Ada)" = "Hello, Ada" ]' >> tests/greet.sh
git add bin tests
git commit -qm "greet-by-name C1: greet a person by name"
handoff greet-by-name bin/greet.sh AGENTS.md
report HANDOFF
