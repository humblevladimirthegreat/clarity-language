#!/bin/sh
# Checks each script's syntax, then runs every test.
set -eu
cd "$(dirname "$0")"
for file in bin/*.sh tests/*.sh; do
  sh -n "$file"
done
for test in tests/*.sh; do
  sh "$test" || { echo "FAIL $test"; exit 1; }
  echo "ok $test"
done
