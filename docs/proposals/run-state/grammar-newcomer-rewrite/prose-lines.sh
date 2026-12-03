#!/bin/sh
# Print the hand-written prose lines of each file (file:line: text), skipping generated and read-by blocks,
# tables, front matter, comments, code fences, headings and blank lines.
for f in "$@"; do
awk -v F="$f" '
  NR==1 && /^---/ {fm=1; next}
  fm && /^---/ {fm=0; next}
  fm {next}
  /^<!-- generated/ || /^<!-- read-by/ {skip=1}
  skip { if (/^<!-- \/generated -->/ || /^-->/) skip=0; next }
  /^```/ {code=!code; next}
  code {next}
  /^<[A-Z]/ || /^\|/ || /^<!--/ || /^#/ || /^<a id=/ || /^[[:space:]]*$/ {next}
  {print F ":" NR ": " $0}
' "$f"
done
