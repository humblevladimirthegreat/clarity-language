# Mends the function. Meanwhile someone changes the same line on the main branch.
. "$SAMPLES/agent.sh"
sed 's/-${month}-/\/${month}\//' src/dates.ts | on_main src/dates.ts "Slashes in a day's label"
sed 's/-${month}-/-${String(month).padStart(2, "0")}-/' src/dates.ts > tmp/dates.ts
cp tmp/dates.ts src/dates.ts
npm run -s test
git add src
git commit -qm "mend-dates C1: two digits for a month"
report DONE
