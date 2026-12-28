# The one phase of a new project's first story.
. "$SAMPLES/agent.sh"
echo "What this project is for." > README.md
git add README.md
git commit -qm "first-story C1: the read-me"
report DONE
