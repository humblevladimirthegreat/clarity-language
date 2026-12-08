---
{
  "status": "todo",
  "epic": "follow-ups.md",
  "priority": null,
  "after": [],
  "related": [
    "cheat-sheet-print-checks"
  ],
  "size": 1,
  "defer_until": null,
  "kind": "other",
  "audit": "review"
}
---
Make the dev container ready for two jobs that now need workarounds: a project `npm install <pkg>`, and starting Playwright's Chromium for a screen or print check.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-07 (`mind-map-view.md` P1): "`npm install <pkg>` fails with `EALLOWSCRIPTS` (*--allow-scripts is not allowed in project-scoped installs*) under npm 11.19, because the environment sets `npm_config_allow_scripts=@anthropic-ai/claude-code` and `~/.npmrc` line 1 has `allow-scripts=@anthropic-ai/claude-code`; P1 installed with `env -u npm_config_allow_scripts npm_config_userconfig=/dev/null npm install …`. Move the entry to the global npmrc or drop it from the devcontainer's environment, so project installs work as written."
- 2026-12-07 (`mind-map-view.md` P4): "Playwright's Chromium does not start in the dev container: `libnspr4.so`, `libnss3` and other system libraries are missing. V1 ran it with `apt-get download` into `/tmp/v1-libs` and `LD_LIBRARY_PATH`; add the libraries to the container image so a screen check needs no workaround."

**State at the refill (2026-12-08):** both stand. `~/.npmrc` line 1 is still `allow-scripts=@anthropic-ai/claude-code` under npm 11.19.0 (the global config is `/usr/local/share/npm-global/etc/npmrc`); `.devcontainer/devcontainer.json` sets no `npm_config_*` variable itself, so the entry and the variable come from the `claude-code` devcontainer feature. `ldconfig -p` finds none of `libnspr4`, `libnss3`, `libdbus-1`; Playwright's `chromium-1248` is installed under `~/.cache/ms-playwright`. The image is `typescript-node:24-bookworm`.

**The change.**

1. `.devcontainer/devcontainer.json` `postCreateCommand`: after the feature has run, move the `allow-scripts=…` line from `~/.npmrc` into the global npmrc (`npm config get globalconfig`), so the feature's setting holds for global installs only, and unset `npm_config_allow_scripts` for the project (a `remoteEnv` entry that clears it, if the feature sets it through `containerEnv`; check `env` in a rebuilt container). Moving the line keeps the feature's intent, where deleting it would not.
2. Same command: add `npx playwright install-deps chromium` (it installs Chromium's system libraries with `apt-get`, which the command already runs under `sudo`), after `npm install`, so the libraries are in the container and `LD_LIBRARY_PATH` is not needed.
3. Where `docs/meta/` describes the `apt-get download` / `LD_LIBRARY_PATH` workaround or the `env -u npm_config_allow_scripts …` install (grep both), drop the workaround or say it is for a container built before this change.

**Files:** `.devcontainer/devcontainer.json`, any `docs/meta/` page step 3 finds.

**Definition of Done:** in a container rebuilt from the new config (by hand: the run cannot rebuild its own container), `npm install --save-dev --dry-run left-pad` reports no `EALLOWSCRIPTS`, `ldconfig -p | grep -c 'libnspr4\|libnss3\|libdbus-1'` is above 0, and `npm run lint:cheat-sheet-print -- --only consonants` starts Chromium (it may still report findings). Until the rebuild, check the JSON parses and the commands run in the current container (`sudo npx playwright install-deps chromium` installs the libraries here too). Not cloud: the proof is a container rebuild.
