# The first time, the machine dies with the rebase under way and its conflict open. The second merger settles it.
if [ ! -e tmp/waiting ]; then
  git rebase main || touch tmp/waiting
  exec sleep 600
fi
if git rebase main; then exit 1; fi
git checkout --theirs src/dates.ts
git add src
GIT_EDITOR=true git rebase --continue
echo '{ "outcome": "rebased" }' > "$REPORT"
