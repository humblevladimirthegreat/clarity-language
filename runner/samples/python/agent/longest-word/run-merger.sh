# Settles the conflict by keeping both functions.
git rebase main && exit 1
grep -v -e '^<<<<<<<' -e '^>>>>>>>' textstats/__init__.py | sed 's/^=======$/\
/' > tmp/both.py
cp tmp/both.py textstats/__init__.py
git add textstats
GIT_EDITOR=true git rebase --continue
echo '{ "outcome": "rebased" }' > "$REPORT"
