# clarity-language

Design docs and tooling for [Ageben](https://www.reddit.com/r/ClarityLanguage), a constructed language whose words and grammar make room for gratitude, bias awareness and authentic choice. The grammar lives under `docs/grammar/` and is published as a VitePress site, with lexicon search, cheat sheets, Anki flashcards and the Claritish on-ramp. The code under `src/` parses, reads, translates and checks Ageben. [AGENTS.md](AGENTS.md) maps which file owns what. Community: [Reddit](https://www.reddit.com/r/ClarityLanguage) and [Discord](https://discord.gg/CAMGw2Akhc).

## Run queues

A run queue plans and runs a series of plans one after another, unattended. Start, resume and stop it yourself, from the main checkout in a terminal; a hook denies these to agent sessions. The queue file is `docs/plans/queues/<queue>.json`, and [queues.md](docs/meta/procedures/queues.md) covers the rest.

```bash
# Start; needs a limit: --ceiling (the share of the 7-day window this run may fill) or --plans (98% then).
# Runs in the background, output in tmp/logs/run-queue-<queue>.log
npm run run-queue -- <queue> [--ceiling 90] [--plans 3]

npm run run-queue -- <queue> --status   # each ticket's status, any stop, whether it is running
npm run run-queue -- <queue> --stop     # graceful stop: the running phase or planner finishes first
npm run run-queue -- <queue> --resume   # carry on after a stop, once its cause is settled (also in the background)
```

## Setup

Node 24 or later (see [`.nvmrc`](.nvmrc)), then:

```bash
npm install
```

Or open the repo in the [Dev Container](.devcontainer/devcontainer.json), which installs Node 24, a Python venv and the npm packages.

## Scripts

The main ones; `package.json` lists every script.

| Script | Purpose |
|--------|---------|
| `npm run dev` | VitePress local preview of the grammar site (served under `/grammar/`) |
| `npm run build` | Regenerate the word parser, typecheck, run the tests and the docs checks, then build the site into `dist/`. Run it after editing `docs/grammar/` |
| `npm test` | The test suite (Node's test runner via `tsx`); `npm test -- FILE` runs one file |
| `npm run verify` | Build and tests, printing only errors new since `npm run verify -- --baseline`; `--changed` checks only what changed |
| `npm run typecheck` | Typecheck without emit |
| `npm run parse` | Parse an Ageben sentence; `--llm-prompt` gives what it means |
| `npm run find` | Find doc examples by construction |
| `npm run english-helper` | Suggest Ageben for an English sentence |
| `npm run lexicon-search` | Lexicon search CLI (the site has the same search at `/grammar/lexicon`) |
| `npm run convert-word` | Convert English to an Ageben root; `--lexicon` rewrites the CSVs and writes `tmp/state/lexicon-retie-map.json` |
| `npm run retie-docs` | Dry-run respelling from that map across `docs/`, `AGENTS.md`, `README.md`, heading anchors and test fixtures (`--write` to apply, once per map) |
| `npm run grammar-rows` | Check and render the grammar tables under `src/grammar/` |
| `npm run engine-diff` | Record what the parser, reader and solver give for the doc examples, and compare a later run |
| `npm run flashcards` | Generate the Anki flashcard packs |
| `npm run conduct` | Run one phase of a plan (used by runs and run queues) |
| `npm run run-queue` | Run a queue of plans (see [Run queues](#run-queues)) |
| `npm run usage-window`, `npm run token-report` | Usage of the 7-day window, and the token cost of sessions |
| `npm run docs:publish` | Production site build, what Amplify runs |
| `npm run docs:preview` | Preview the production build |

Design authority is [`docs/grammar/purpose.md`](docs/grammar/purpose.md) (psychological purpose and limits; feature criteria in [`docs/meta/feature-criteria.md`](docs/meta/feature-criteria.md)), [`docs/grammar/introduction.md`](docs/grammar/introduction.md), [`docs/grammar/clause.md`](docs/grammar/clause.md) and the other grammar pages, not the parser. Learner banding and reading order live in `docs/meta/` (editors only). Amplify builds the site with [`amplify.yml`](amplify.yml), site root `/grammar/`. Old public paths and the hosted 404 live in [`scripts/site-redirects.json`](scripts/site-redirects.json); paste `dist/amplify-redirects.json` into Amplify **Rewrites and redirects** ([site-redirects.md](docs/meta/site-redirects.md)).

## License

Software and tooling are under the [Apache License 2.0](LICENSE). Grammar, pedagogy, and lexicon data are under [CC BY 4.0](LICENSE-DOCS). Path map, Ageben credit, and name rules are in [NOTICE](NOTICE).
