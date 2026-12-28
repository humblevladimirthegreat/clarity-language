# Implementation experiments: this project

## Shared installs
<a id="shared-installs"></a>
<!-- when: adds=isolating-the-arm -->

- **Symlink `node_modules` and `.venv`** from the main checkout only when both `package.json` and the lockfile are unchanged since the base. `package.json` counts too, although the `setup` check names only the lockfile as its input.
- **Copy `tmp/cache`.**

## Tests of the two sides
<a id="tests-of-the-two-sides"></a>
<!-- when: adds=comparing -->

- **The tests** to run in both worktrees are the full `npm test`.
