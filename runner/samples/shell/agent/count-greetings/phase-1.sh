# The machine dies in the middle of this phase: one file is committed, and one is not.
printf '#!/bin/sh\nfor i in $(seq "$1"); do sh bin/greet.sh; done\n' > bin/greet-times.sh
git add bin
git commit -qm "count-greetings C1: greet a number of times"
printf '#!/bin/sh\n[ "$(sh bin/greet-times.sh 3 | wc -l)" -eq 3 ]\n' > tests/greet-times.sh
touch tmp/waiting
exec sleep 600
