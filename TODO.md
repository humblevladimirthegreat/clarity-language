
redirects settings: https://us-east-2.console.aws.amazon.com/amplify/apps/d2xds94zsgwptg/redirects
copy redirects from dist/amplify-redirects.json

my name: obuyen (innovation) gageben (clarity)

discord invite:
https://discord.gg/CAMGw2Akhc

npm run run-queue -- --ceiling 99
npm run run-queue -- --resume
npm run runner-ui
npm run release
begin a driver session
/compact we don't need to keep any info about past completed stories or AGENTS.md file. We only need the instructions for how to continue the workflow

# TODO
-contact form / about me
-cheat sheet for reading a word?
-should any other cheat sheets be added?
-speed reading view becomes outline mode?
-syntax highlighting should cover scoping/carry rules
-cheat sheet distinguish cue vs exact match
-change llms.txt to download the reader instead of parser?
-English to abegen cards
-consider yael vs yaerl vs yaern
-wordnet/wikidata equivalent
-goal-oriented epic
-reconsider hand-written agent summaries
-reconsider changing -m from unstated 
-stop at has strict option where it "stops now" when hitting time
-allow wl- for right-placed modifier. especially useful for plus-minus-bound-on-w. also reconsider banning w numbers
-epic auditor
-remove start/resume from runner UI
-clearer view on what optimize is doing
-view past stories, can view retro/tips if there was one otherwise have button to start retro. stories that were done more than 20 stories ago are auto deleted
-check why ui button presses take seconds to update
-codebase glossary
-review suspicious use of regex (likely means we need better structure)
-surface cache misses due to locks/wait
-do exhaustive (subagent led) review to reconsider closed/unassigned forms. New ideas should be written to ideas/agent-created
-We can upgrade to 7.1 once @typescript-eslint/parser publishes a stable release whose peer range includes typescript@7 and vue-tsc ships a stable version built on @vue/language-core 4. Update the effect v4 accordingly (includes migrating our own lints)
-audit forms-from-rows, does everything generalize. Are there anything that looks unnecessarily specific cases where a general one would do?
-audit design-search, does it appropriately use forms-from-rows?
-full auto mode (auto resolves medium decisions, researches low decisions)
-change style writer to opus

RUNNER UI
-runner ui: remove next cards from runner pane, instead highlight yellow "next when this ends"
-add copy button for story ids
-reset memory guard in Measure from now. 
-move peak context from done stories top view to inside 

epic order (used later by):
0. shared-interpretation
1. ageben-spec: generic-ui, agent-tool-permissions, structural-search, ageben-plan, plan-planner
2. who-knows-what: wizard-adventure, knowledge-store, argument-map, ageben-agent, structural-search
3. bounded-evaluator: generic-ui, agent-tool-permissions, wizard-adventure, plan-executor, ageben-agent
4. mind-map-view: argument-map, syntax-highlighting
5. agent-tool-permissions: generic-ui, plan-executor, plan-planner, tool-sandbox, ageben-agent, wizard-adventure
6. structural-search: knowledge-store
7. generic-ui: ageben-plan, plan-planner, ageben-agent, knowledge-store
8. syntax-highlighting: (none)
9. knowledge-store: ageben-plan, plan-planner, ageben-agent, argument-map
10. wizard-adventure (milestone 2 at least): plan-executor, ageben-agent
11. argument-map: (none)
12. ageben-plan (the shape of a plan and a method: ten-method trial first, then a machine read off a fully ordered plan; no solver): plan-executor, plan-planner, ageben-agent
13. plan-executor (walks a plan's state machine with XState, v5 or v6 by which is stable then; tested on hand-written ordered plans in the wizard world; its XState spike on hand-built machines can run any time; look into @xstate/effect and @xstate/webmcp then): plan-planner, tool-sandbox, ageben-agent
14. plan-planner (the solver work: methods to steps, ordering, weaving standing instructions): ageben-agent
15. tool-sandbox (when the first tools with real effects arrive; Wassette spike first): ageben-agent
16. ageben-agent: (none)

save for near end of limit resets:
-review published-lexicon for consistency - are there conflicts with special forms, or do some words mean the same as another? Revise as needed. Don't modify roots used by lexicon-overlays.
-review published-lexicon for psychology - are there any abstract roots that are prone to cognitive biases that would benefit from special attention such as carefully choosing the concrete or promoting to grammar?


Finger code (experimental, docs/grammar/finger-code.md; remove the warning once tested):
-piano on a real instrument, with a player controlling the timing: do the held coda and the one-beat word rest read at speed, is the hook mark easy to hear, do `n` (a sixth) and `e` + hook (a seventh) sound smooth
-guitar on a real instrument: can `z` / `g` (D3 / D4) be told apart by ear, are hammered vowels loud enough under plucked strings
-signed legibility: film real sentences at a normal syllable rate. Check one-finger pairs (`b` / `d`, `u` / `a`, `o` / `e`), hooked vs straight (a hooked index can pass for pointing; hooked fingers look shorter from the front), the claw (`x`) vs a fist, and hooked `th` with the pinky folded. If the claw fails, `x` falls back to thumb + middle + ring + pinky
-touch legibility: palm press and tapping at a normal syllable rate; knuckle vs fingertip with light fast presses; the many-dot shapes (`v`, `e`, `n`); whether the lift-off word gap is clear. If hooked runs fail by touch, a brush across the palm marks `b y th x`
-the `r` shape (thumb + three, pinky folded) is the one awkward run; fallback is the thumb touching the pinky tip with the other three raised
-sideways vowel hand: comfortable over a long conversation? Fallback: fingers diagonal
-gesture meanings: the raised thumb (`z`) and horns (`m`) are rude in some regions; check before teaching widely
-spares and free layers: vowel-hand thumb; consonant-hand pinky alone, middle + ring + pinky, thumb + index + pinky, thumb + a hooked run; piano 2 + 4 and 3 + 5; white keys; hand location, wrist movement, the face. Candidates: the period, `/y/` turns, tone marks, span fences
-speech edges (phonology.md#speech-edges): the finger code has its word and sentence rests, but no channel renders the scope-island break (the next beat half a beat late, before and after the island)
-render parsed doc examples through the finger code (the site player covers typed text only)

Dictionary entries (open lexicon / concepts, not the closed list above):
-unconditional self acceptance
-apology
-Inner why?
-how inner self protects
-planning has importance value, consider numbered alternates
-pleasure now vs glad afterwards
-types of resistance: thoughts, behavior, attention

assertiveness rights: Ground yourself in the idea that you’re allowed to:
-say “no”
-express opinions
-make mistakes
-be treated with basic respect and be heard
-change your mind
-ask for what you need
-feel whatever emotions arise
-take time to decide
-make decisions without explaining yourself
-say “I don’t know” / “I don’t understand”
-end conversations

setback responses:
-not change yet
-not worth it, begin again
-accept
-this is training(difficult)
-be at peace anyway
-curiosity
-defusion
-distancing

git stats:
echo "Commits: $(git rev-list --count main)" && git log main --numstat --format= | awk '$1!="-"{a+=$1;d+=$2} END{print "Added: "a"\nDeleted: "d"\nTotal changed: "a+d"\nCurrent lines: "a-d}'
