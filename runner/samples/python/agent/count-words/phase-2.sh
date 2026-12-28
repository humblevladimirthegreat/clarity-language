. "$SAMPLES/agent.sh"
printf '\n`words(text)` counts the words.\n' >> AGENTS.md
git add AGENTS.md
git commit -qm "count-words C2: name it in the notes"
land count-words
report DONE
