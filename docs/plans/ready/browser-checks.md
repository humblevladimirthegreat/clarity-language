# Make the dev container ready for installs and Chromium, then run the browser checks

**Status:** READY, 2026-12-09; planned by the run queue.
**Epic:** `follow-ups.md`, the story `browser-checks.md` (all of it, both parts): the dev container moves the `allow-scripts` line out of `~/.npmrc` before its `npm install` and installs Playwright's Chromium with its system libraries; then the print lint passes on the consonants, numbers, word-reach and vowels cheat sheets with only their `<PageBreak />` lines moved, and the lexicon page's search is checked for `water` and `🔥`. Kind `other` (`follow-ups.md#kinds`).
**Related:** `.devcontainer/devcontainer.json`, `docs/meta/procedures/cheat-sheets.md`, `scripts/lint-cheat-sheet-print.ts`, `docs/grammar/cheat-sheets/consonants.md`, `docs/grammar/cheat-sheets/numbers.md`, `docs/grammar/cheat-sheets/word-reach.md`, `docs/grammar/cheat-sheets/vowels.md`, `docs/grammar/.vitepress/components/LexiconSearch.vue`, `docs/grammar/lexicon.md`.

## Implementation plan

One phase. Part 2's checks need Chromium, and Part 1's container change cannot help them in this run, because the run cannot rebuild its own container. So the conductor sets up Chromium's libraries once before the wave, by the workaround Part 2 step 1 names, and all six units run at once. D1 is Part 1. S1 to S4 and L1 are Part 2.

Checked on this worktree, 2026-12-09. Line numbers are this tree's.

- **Machine:** `uname -m` is `aarch64` (dpkg `arm64`). The unpacked libraries sit under `usr/lib/aarch64-linux-gnu`, not the story's `x86_64-linux-gnu`. `sudo -n true` works.
- **npm:** npm 11.19.0. `~/.npmrc` line 1 is `allow-scripts=@anthropic-ai/claude-code`. The global config `/usr/local/share/npm-global/etc/npmrc` does not exist yet. Its folder's parent, `/usr/local/share/npm-global`, is owned by `node` with group `npm`, mode `rwxrwsr-x`, so creating the folder needs no `sudo`.
- **What fails now:** with the line in the user config, both `npm install --save-dev --dry-run left-pad` and a plain `npm install --dry-run` fail with `EALLOWSCRIPTS`. So the `npm install` in today's `postCreateCommand` fails in a rebuilt container, and the move must come before it.
- **What a move fixes:** with the line only in a global config file and `npm_config_allow_scripts` unset, the same dry-run install passes. With the variable set, it fails again.
- **Where the variable comes from:** `npm` itself exports `npm_config_allow_scripts` to every child of `npm run` / `npm exec`, from either config file (`npm exec -c env` shows it both ways). A process outside npm has no such variable (the VS Code server's environment, pid 70), so the `claude-code` feature does not set it through `containerEnv`, and no `remoteEnv` entry is needed. An install started inside an npm script still inherits the variable and still fails, including an agent under `npm run run-queue`. `scripts/npm-ci.mjs` line 17 already drops it for `npm ci`. That gap is the runner's, outside this story, so the conductor logs it as a follow-up (see [commits](#commits)).
- **Install scripts:** `npm config ls -l` shows `allow-scripts = [""]` and `dangerously-allow-all-scripts = false`, and `@anthropic-ai/claude-code` has a `postinstall`. Dropping the line would block that script on a global update, so moving it is right.
- **Chromium:** `~/.cache/ms-playwright` holds `chromium-1248` and `chromium_headless_shell-1248`. A rebuild loses it, since only `/home/node/.claude` is a volume. `ldd` on `chrome-headless-shell` reports 13 libraries `not found`: `libnspr4`, `libnss3`, `libnssutil3`, `libatk-1.0`, `libdbus-1`, `libXcomposite`, `libXdamage`, `libXfixes`, `libXrandr`, `libgbm`, `libxkbcommon`, `libasound`, `libatspi`. `apt-get download --print-uris libnspr4 libnss3 libdbus-1-3` resolves, so the package lists are present.
- **The print lint:** `scripts/lint-cheat-sheet-print.ts` runs `vitepress dev docs/grammar` on `--port` (default 4173). `freePort`, lines 134-144, tries the next 19 ports. `withOrigin`, lines 146-166, waits for the server to print its URL. The site's base is `/grammar/` (`docs/grammar/.vitepress/config.*` line 34). `--only ID` takes a sidebar slug, `--calibrate` writes PDFs under `tmp/out/cheat-sheet-print/`, and `--json` prints the report as JSON.
- **The markers:** `consonants.md` has 2 (lines 52 and 87), `numbers.md` 13, `word-reach.md` 4 (lines 32, 53, 76, 96) and `vowels.md` 4 (lines 50, 87, 120, 145).
- **The lexicon page:** `docs/grammar/lexicon.md` line 25 is `<LexiconSearch />`. In `LexiconSearch.vue`, the search box is the `<input>` at line 108 (placeholder *Search literal, metaphor, role English, synonym, root, mnemonic…*), and each result is a `<tr v-for="(row, i) in results">` (line 139).
- **The build:** the shared `node_modules` has no `vue-tsc`, so `npm run build`, and with it a full `npm run verify`, dies at `tsc vitepress`. The follow-ups from `runner-fixes.md`, `run-stats-schema.md` and `markup-next-index.md` already log this. [The checks](#checks) say what to run instead.
- **Doc mentions:** no page under `docs/meta/` describes the `apt-get download` / `LD_LIBRARY_PATH` workaround or the `env -u npm_config_allow_scripts` install. The one setup line to update is `docs/meta/procedures/cheat-sheets.md` line 26.

### Phases

- **P1 Container config, print breaks, lexicon search.** Units: D1, S1, S2, S3, S4, L1.
  - **Before launching:**
    1. Run `npm run verify -- --baseline --reuse` in the run worktree.
    2. Set up Chromium's libraries once, without installing anything system-wide. Write a script under `tmp/scratch/chromium-libs/` (no heredoc) that does four things:
       - Read the package list from `npx playwright install-deps --dry-run chromium`.
       - Run `apt-get download` on those packages into `tmp/scratch/chromium-libs/debs/`.
       - Unpack each one with `dpkg -x` into `tmp/scratch/chromium-libs/root/`.
       - Loop: run `ldd` on `~/.cache/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-linux-arm64/chrome-headless-shell` and on `~/.cache/ms-playwright/chromium-1248/chrome-linux*/chrome`, with `LD_LIBRARY_PATH` set to the absolute `root/usr/lib/aarch64-linux-gnu:root/lib/aarch64-linux-gnu`, until neither reports `not found`. Download the package for each name still missing.
    3. Check that Chromium starts: `LD_LIBRARY_PATH=… npm run lint:cheat-sheet-print -- --only consonants --report`.
    4. Put the absolute `LD_LIBRARY_PATH` value in every brief.
    5. If Chromium does not start, stop the phase before the wave and report the missing library. Never `sudo apt-get install` the libraries.
  - **Why the units can run at once:** each unit edits files no other unit edits. D1 edits `.devcontainer/` and `cheat-sheets.md`, S1 to S4 one sheet each, and L1 only scratch files. None needs another's output.
  - **After the merge:** [the checks](#checks).
  - **Tail:** none. No prose under `docs/grammar/` changes (only `<PageBreak />` lines), so the plan has no style tail.

### Units

**D1 Move the `allow-scripts` line before `npm install`, and install Chromium with its libraries, in the dev container's create step.**
Agent `worker`, `model: opus`, effort `medium`. No procedure. Design: `follow-ups.md#charter`; the story `browser-checks.md`, Part 1, *The change* steps 1-3.
(1) Read `.devcontainer/devcontainer.json` (35 lines) with the Read tool. Move the commands of `postCreateCommand` into a new script, `.devcontainer/post-create.sh` (bash, `set -euo pipefail`), and set `postCreateCommand` to `bash .devcontainer/post-create.sh`. The script's steps, in this order:
    - (a) the `sudo chown` of `/home/node/.claude`, as today
    - (b) **before `npm install`**, the move:
      - read `userconfig` and `globalconfig` with `npm config get`
      - when the user config has an `allow-scripts=` line, create the global file's folder (`mkdir -p`, no `sudo` needed), append the line to the global file unless that file already has it (`grep -qxF`), and delete it from the user config
      - leave a container that already ran the step unchanged
      - add a comment that the `claude-code` feature's setting then holds for global installs only, which keeps the feature's intent
    - (c) the `apt-get` / `python3-venv` / `.venv` / `pip` steps, as today
    - (d) `npm install`
    - (e) `npx playwright install --with-deps chromium`. This form, not the story's `install-deps`, also downloads the browser, which a rebuilt container lacks (`~/.cache` is not a volume). Playwright calls `sudo` itself for the libraries when not root; confirm that from its `--dry-run` output.
    - (f) `node scripts/echo-pronunciation.ts`, as today
  Add no `remoteEnv` entry: the variable comes from npm, not from `containerEnv` (see the plan's findings). Confirm that by checking `/proc/70/environ`, or another process outside npm (`pgrep -u node -f vscode-server`), for `npm_config_allow_scripts`, and say so in your report.
(2) Test the move without touching the real `~/.npmrc`:
    - Copy `~/.npmrc` to `tmp/scratch/d1/user.npmrc`, and use a missing `tmp/scratch/d1/etc/npmrc` as the global file.
    - Run the script's move step alone, with `npm_config_userconfig` and `npm_config_globalconfig` pointing at those copies: put the step in a function the script calls, or a `--npmrc-only` flag.
    - Run it a second time and check nothing changes.
    - Then, with `env -u npm_config_allow_scripts` and the same two variables, run `npm install --save-dev --dry-run left-pad`, a plain `npm install --dry-run`, and `npm install -g --dry-run @anthropic-ai/claude-code`. Each must report no `EALLOWSCRIPTS`.
    - Run `npx playwright install --with-deps --dry-run chromium` and keep the command it prints.
    - Run `python3 -m json.tool .devcontainer/devcontainer.json` to check that the JSON parses, and `bash -n .devcontainer/post-create.sh` to check the script's syntax.
    - Never run the whole script, `sudo apt-get install` or `playwright install-deps` without `--dry-run`: the rebuild is the user's.
    - Then, in `docs/meta/procedures/cheat-sheets.md` line 26 (*Setup*), say that the dev container installs Playwright's Chromium with its system libraries when it is created (`.devcontainer/post-create.sh`), and that a container built before this change needs `npx playwright install --with-deps chromium` once. Read lines 20-30 first. Then run `npm run verify -- --changed`.
    - In your report, give the user's checks for a rebuilt container, from the story's Definition of Done:
      - `npm install --save-dev --dry-run left-pad` reports no `EALLOWSCRIPTS`
      - `ldconfig -p | grep -c 'libnspr4\|libnss3\|libdbus-1'` prints a number above 0
      - `npm run lint:cheat-sheet-print -- --only consonants` starts Chromium
**May edit:** `.devcontainer/devcontainer.json`, `.devcontainer/post-create.sh`, `docs/meta/procedures/cheat-sheets.md`.

**S1 Move the consonants sheet's page breaks until the print lint passes.**
Agent `worker`, `model: opus`, effort `medium`. Procedure `docs/meta/procedures/cheat-sheets.md` (*Print breaks*, lines 20-30). Design: the story `browser-checks.md`, Part 2, *The change* step 2. Reproduction: `npm run lint:cheat-sheet-print -- --only consonants` did not run, because Chromium could not start. The markers at lines 52 (before `### Ending traits`) and 87 (before `## Other jobs`) were placed by judgment.
(1) Read the print rules: `docs/meta/procedures/cheat-sheets.md` lines 20-30, and the **Print** and **Print breaks** paragraphs of `docs/meta/grammar-docs.md` (lines 583 and 589).
(2) Run `LD_LIBRARY_PATH=<the path in your brief> npm run lint:cheat-sheet-print -- --only consonants --port 4200 --calibrate`. Follow the sheet's process in the digest.
**May edit:** `docs/grammar/cheat-sheets/consonants.md` (`<PageBreak />` lines only).

**S2 Move the numbers sheet's page breaks until the print lint passes.**
Agent `worker`, `model: opus`, effort `medium`. Procedure `docs/meta/procedures/cheat-sheets.md` (*Print breaks*, lines 20-30). Design: the story `browser-checks.md`, Part 2, *The change* step 2. Reproduction: `npm run lint:cheat-sheet-print -- --only numbers` did not run. The `<PageBreak />` before the value-class table under `## Special values {#special}` (heading line 357; markers at lines 384 and 397) was a guess. The sheet has 13 markers.
(1) Read the print rules: `docs/meta/procedures/cheat-sheets.md` lines 20-30, and the **Print** and **Print breaks** paragraphs of `docs/meta/grammar-docs.md` (lines 583 and 589).
(2) Run `LD_LIBRARY_PATH=<the path in your brief> npm run lint:cheat-sheet-print -- --only numbers --port 4220 --calibrate`. Follow the sheet's process in the digest.
**May edit:** `docs/grammar/cheat-sheets/numbers.md` (`<PageBreak />` lines only).

**S3 Move the word-reach sheet's page breaks until the print lint passes and no page is left half empty.**
Agent `worker`, `model: opus`, effort `medium`. Procedure `docs/meta/procedures/cheat-sheets.md` (*Print breaks*, lines 20-30). Design: the story `browser-checks.md`, Part 2, *The change* step 2. Reproduction: `npm run lint:cheat-sheet-print -- --only word-reach` did not run. The `<PageBreak />` at line 32, before `## Order: which word covers which`, was a guess, and the page after the traits table (`## The seven traits`, line 18) may be half empty.
(1) Read the print rules: `docs/meta/procedures/cheat-sheets.md` lines 20-30, and the **Print** and **Print breaks** paragraphs of `docs/meta/grammar-docs.md` (lines 583 and 589).
(2) Run `LD_LIBRARY_PATH=<the path in your brief> npm run lint:cheat-sheet-print -- --only word-reach --port 4240 --calibrate`. Follow the sheet's process in the digest.
(3) Once it passes, look at each page of `tmp/out/cheat-sheet-print/word-reach.pdf` (the Read tool with `pages`). If a page, the one after the traits table in particular, is less than about half full, and the next block fits in the leftover space, move a marker so the block packs into it, then run the lint again. Give each page's fill in your report.
**May edit:** `docs/grammar/cheat-sheets/word-reach.md` (`<PageBreak />` lines only).

**S4 Move the vowels sheet's page breaks until the print lint passes.**
Agent `worker`, `model: opus`, effort `medium`. Procedure `docs/meta/procedures/cheat-sheets.md` (*Print breaks*, lines 20-30). Design: the story `browser-checks.md`, Part 2, *The change* step 2. Reproduction: `npm run lint:cheat-sheet-print -- --only vowels` did not run. The `<PageBreak />` at line 50, after the series table under `## The three series {#scales}`, was placed by judgment.
(1) Read the print rules: `docs/meta/procedures/cheat-sheets.md` lines 20-30, and the **Print** and **Print breaks** paragraphs of `docs/meta/grammar-docs.md` (lines 583 and 589).
(2) Run `LD_LIBRARY_PATH=<the path in your brief> npm run lint:cheat-sheet-print -- --only vowels --port 4260 --calibrate`. Follow the sheet's process in the digest.
**May edit:** `docs/grammar/cheat-sheets/vowels.md` (`<PageBreak />` lines only).

**L1 Search the lexicon page for `water` and `🔥` in Chromium.**
Agent `worker`, `model: opus`, effort `medium`. No procedure. Design: the story `browser-checks.md`, Part 2, *The change* step 3. Reproduction: no screen check of the lexicon search has run since `LexiconSearch.vue` started to import `@lexicon-index` (`src/lexicon-index.ts`), because Chromium could not start.
(1) Write `tmp/scratch/lexicon-search-check.mjs`. It starts `node node_modules/vitepress/bin/vitepress.js dev docs/grammar --port 4280 --strictPort --host 127.0.0.1`, in the way of `withOrigin` and `waitForOutput` in `scripts/lint-cheat-sheet-print.ts` lines 108-166 (read them first). Then it opens `http://127.0.0.1:4280/grammar/lexicon.html` in Playwright's `chromium` and collects every console error and page error. For each of `water` and `🔥`, it fills the search `<input>` (`LexiconSearch.vue` line 108; read lines 100-145), waits for the result rows (the `<tr v-for>` at line 139), and prints the number of rows and the first row's text. Finally it stops the server.
(2) Run it with `LD_LIBRARY_PATH=<the path in your brief> node tmp/scratch/lexicon-search-check.mjs`. If either term shows no rows, or the console shows an error, stop and report it: the fix is in the search code, outside this story. Edit no tracked file.
**May edit:** `tmp/scratch/lexicon-search-check.mjs`.

### Rule digest

> Story `browser-checks` (epic `follow-ups.md`): the dev container moves the `allow-scripts` line out of `~/.npmrc` before its `npm install` and installs Playwright's Chromium with its system libraries (D1); the print lint passes on the consonants, numbers, word-reach and vowels cheat sheets with only their `<PageBreak />` lines moved (S1 to S4); and a Chromium search of the lexicon page finds `water` and `🔥` (L1).
>
> - **Chromium:** the run cannot rebuild its container, so Chromium's libraries are unpacked under the run worktree's `tmp/scratch/chromium-libs/`. Run every Chromium command with `LD_LIBRARY_PATH` set to the absolute path your brief names. Never install a library system-wide (`sudo apt-get install`, or `playwright install-deps` without `--dry-run`). If Chromium does not start, stop and report the first error lines and the missing library.
> - **A sheet's process (S1 to S4):**
>   - List the sheet's markers first with `grep -n 'PageBreak\|^##' <sheet>`.
>   - Run your unit's lint command; add `--json --report` to see each page's slices. Its `--port` is yours, so units do not race for one.
>   - Move, add or remove `<PageBreak />` lines until the command passes. Keep each table whole on one page and each heading with the text under it. A marker stands alone on its line, with a blank line before and after, like the sheet's existing markers.
>   - Change no other line of the sheet. If only a change to text or tables would pass (a table taller than one page, say), stop and report it.
>   - Never shrink type, change the print CSS, or add a CSS `break-before`.
>   - When the lint passes, `git diff -U0 <sheet>` must show only `<PageBreak />` and blank lines; then run `npm run verify -- --changed`.
>   - Give the markers' new line numbers, each with the heading it now precedes.
> - The PDFs under `tmp/out/cheat-sheet-print/` and scripts under `tmp/scratch/` are never committed.
> - Only the conductor commits; a worker never does. `scripts/lib/test-doc-reads.json` is the conductor's: never run `test-doc-reads --write`.
> - Touch only the files on your **May edit** line. Never edit `AGENTS.md`, anything under `.claude/`, `data/` or `~/.npmrc`. Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename in backticks.
> - Read a slice with the Read tool before you Edit it: an Edit on an unread file fails. Edits by Edit or Write calls, never a heredoc, `sed -i`, `-c` or `-e`. Never use `git stash`. Run each long command (the lint, `verify --changed`) in its own Bash call, in the foreground.
> - `verify --changed` may count 16 `lint ageben` keys, `resolve.carry.*` and `resolve.supposition`, as new. They come from a baseline whose build died early (no `vue-tsc`). They are not yours: do not look into them.
> - At 40 tool calls the call hook reports your context. Under 100k, go on with the items whose files you have read, and stop at the first item boundary once it passes 100k or when the next item needs files you have not read. When you stop, leave the tree green and report: done, **left:** (as steps), **read:** (the file ranges you read and what you found there), files touched.
>
> *Reserved:* `AGENTS.md`, `.claude/`, `data/`, `docs/backlog/`, `docs/plans/`, `package.json`, `scripts/`, `src/`, and every file not on your **May edit** line.
>
> *Report* (about 80 words): done: one line | files: count, with lines changed | result:
> - S units: the lint's last line, the markers' lines and headings before → after
> - L1: the rows for `water` and for `🔥`, each first row's text, the console errors
> - D1: each dry run's result, and the rebuild checks for the user
>
> | check: the `verify --changed` line | anything that needs the user | **left:** | **read:** | inefficient:

### Checks

- **Each unit:** its own command, then `npm run verify -- --changed`. L1 changes no tracked file, so it has no scoped check.
- **After the merge, in this order:**
  1. Run the story's print proof once on the merged tree, in one call: `LD_LIBRARY_PATH=… npm run lint:cheat-sheet-print -- --only consonants --only numbers --only word-reach --only vowels`. It must pass.
  2. Check that `git diff <fork commit> -- docs/grammar/cheat-sheets/` shows only `<PageBreak />` and blank lines.
  3. Check for `node_modules/.bin/vue-tsc`.
     - If it is there, run one full `npm run verify` against the phase's baseline. It is the final check and runs the build. Run nothing after it.
     - If it is missing (the known follow-up), skip the full verify, which would die at `tsc vitepress` and print a PASS that checks nothing. Run `npm run verify -- --since <fork commit>` as the only check. On the Status line, record the Definition of Done's `npm run build` as blocked by the missing `vue-tsc`.
- **Not checked by the run:** D1's rebuild checks. The Definition of Done's container checks need a rebuilt container. The phase report lists them for the user, from D1's report.

### Commits

1. `browser-checks D1: move allow-scripts before npm install, install Chromium with its libraries` (`.devcontainer/`, `cheat-sheets.md`).
2. One commit per sheet: `browser-checks S1: consonants print breaks`, and the same for S2 numbers, S3 word-reach and S4 vowels. A sheet the lint already passed unchanged gets no commit.
3. L1 commits nothing. Its counts go in the phase report.
4. One commit adds an item to `docs/backlog/follow-ups.md`: an install started inside an npm script (an agent under `npm run run-queue`) still inherits `npm_config_allow_scripts`, which npm exports from any config file, so it still fails with `EALLOWSCRIPTS`. Its likely fix is in the runner's spawn environment, as `scripts/npm-ci.mjs` line 17 does for `npm ci`.
5. The landing commit: the plan removed, and a *landed* clause on `follow-ups.md`'s Status line.

Expected: about 7.

At the end of the phase, and if the user says to stop partway, the conductor consolidates the plan before the session ends.

## Open decisions

- **A script file for the create step** (D1, autonomous). The create step grows to six steps with a guarded move, so it goes into `.devcontainer/post-create.sh`, which can be tested in parts. **Recommendation:** the script. A one-line `postCreateCommand` cannot have its move step tested alone.
- **`playwright install --with-deps chromium` in place of `install-deps chromium`** (D1, autonomous). A rebuilt container has no `~/.cache/ms-playwright`, so the browser must be downloaded as well as its libraries. **Recommendation:** `--with-deps`.
- **Libraries by the workaround, not `sudo install-deps`, in this run** (conductor, autonomous). Part 1's in-container check says `sudo npx playwright install-deps chromium` would install the libraries here too, but Part 2 says never to install them system-wide from the run. **Recommendation:** the workaround under `tmp/scratch/chromium-libs/` for the checks, and `--dry-run` for D1's command. That leaves the machine as it was, and the rebuild is the user's.
- **No `remoteEnv` entry** (D1, autonomous). The variable comes from npm's export to its child processes, not from the feature's `containerEnv`, so clearing it in `remoteEnv` would change nothing. **Recommendation:** none, with the follow-up in [commits](#commits) for installs started under an npm script.
