# The gate's one fix, checked as the prompt says.
. "$SAMPLES/agent.sh"
sed -i.bak 's/split(" ")/split()/' textstats/__init__.py
rm textstats/__init__.py.bak
.venv/bin/python -m unittest discover -s tests -t .
git add textstats
git commit -qm "count-words C1: any space ends a word"
report HANDOFF "the gate failed on a tab between two words"
