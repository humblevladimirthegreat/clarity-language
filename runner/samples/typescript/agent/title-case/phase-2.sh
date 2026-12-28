. "$SAMPLES/agent.sh"
printf '\n`titleCase(text)` writes a label in title case.\n' >> AGENTS.md
git add AGENTS.md
git commit -qm "title-case C2: name it in the notes"
land title-case
report DONE
