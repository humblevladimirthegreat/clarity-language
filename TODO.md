
redirects settings: https://us-east-2.console.aws.amazon.com/amplify/apps/d2xds94zsgwptg/redirects
copy redirects from dist/amplify-redirects.json

my name: obuyen (innovation) gageben (clarity)

discord invite:
https://discord.gg/CAMGw2Akhc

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
-refactoring template
-goal-oriented queue
-reduce test time
-stories can be marked to force reload at completion

grammar tables order (suggested 2026-12-03; why it goes there):
1. grammar-tables-first-families: done 2026-12-04 (position field, hooks and joins in rows), deleted; its leftovers are in 2 and 4. (executable-grammar-tables is the finished pilot; its plan is deleted, the epic and the run-state folder kept as its record)
2. pilot-ruling-leftovers: done 2026-12-04 (the hook rejections, the solver rows 51 to 59, the matcher fixes, the kind reading of `zuan`, the holder-host guard with 22 respelled roots), deleted
3. numeric-prefix-bodies: independent of the tables; after 2 only so one language change moves the harness at a time. Could go first
4. grammar-tables-later-batches: READY 2026-12-04; the run queue `grammar-tables` plans and runs one batch per story, per the batch template in grammar-tables.md; each batch's rulings follow it the way 2 follows 1. Batch 1, grammar-tables-knowing-frames: done 2026-12-04 (the knowing and residue families in rows, their engines reading them, no output changed), deleted; its differences wait in the idea knowing-frames-rulings, its costs and missing fields are in grammar-tables-later-batches. Ticket grammar-tables-first-leftovers: done 2026-12-04 (the leftover hooks rules, keys and reservations in rows, the engines reading them, no output changed), deleted; its two differences wait in the idea grammar-tables-first-leftovers-rulings, its costs and the rules still in code are in grammar-tables-later-batches. Ticket grammar-tables-clause: done 2026-12-05 (the word endings and the clause in rows, nine class keys from rows, no output changed), deleted; its ten differences wait in the idea grammar-tables-clause-rulings, its costs and the rules still in code are in grammar-tables-later-batches. Ticket grammar-tables-speech-dependents: done 2026-12-05 (the speech moves and the dependents in rows, 16 class keys, 11 frame keys and the force and call profiles from rows, no output changed); its differences wait in the idea grammar-tables-speech-dependents-rulings, its costs and the rules still in code are in grammar-tables-later-batches. Ticket grammar-tables-compounds-pronouns: done 2026-12-05 (the compounds, pronouns and plurality in rows, tagSlot, tagEnding, pluralOnPos and pointerSlot from rows, 13 class keys from rows, no output changed); its differences wait in the idea grammar-tables-compounds-pronouns-rulings, its costs and the rules still in code are in grammar-tables-later-batches. Ticket grammar-tables-predication-questions: done 2026-12-05 (predication, questions and fill-ask in rows, labelReachSlot from its row, nine class keys from rows, no output changed); its differences wait in the idea grammar-tables-predication-questions-rulings, its costs and the rules still in code are in grammar-tables-later-batches. Ticket grammar-tables-spans-causation: done 2026-12-05 (spans and causation in rows, the span slot site and the island rules from rows, the count reader over islands, six class keys and two frame keys from rows, no output changed); its differences wait in the idea grammar-tables-spans-causation-rulings, its costs and the rules still in code are in grammar-tables-later-batches. Ticket grammar-tables-sakes-restrictors: done 2026-12-05 (sakes, bars and restrictors in rows, sakeSlot, prescriptionSlot and sakeEnding from rows, nine frame keys and the sake and occasion profiles from rows, no output changed); its differences wait in the idea grammar-tables-sakes-restrictors-rulings, its costs and the rules still in code are in grammar-tables-later-batches. Ticket grammar-tables-numbers: done 2026-12-05 (the numbers family in rows, the th#- stance number from its row, the number class keys and the stance frame key from rows, no output changed); its differences wait in the idea grammar-tables-numbers-rulings, its costs, the number-body fields and the rules still in code are in grammar-tables-later-batches. Ticket grammar-tables-comparatives-relations: done 2026-12-05 (the comparatives and relations families in rows, 20 class keys from rows, the parser sites left in code for missing fields, no output changed); its differences wait in the idea grammar-tables-comparatives-relations-rulings, its costs, the count over list parts and the rules still in code are in grammar-tables-later-batches. Ticket grammar-tables-feelings-topic: done 2026-12-05 (the feelings and topic families in rows, permission-consent judged in knowing/say.ts, topicOfTopic from its row, three frame keys, the attitude and say profiles and four class keys from rows, no output changed); its differences wait in the idea grammar-tables-feelings-topic-rulings, its costs and the rules still in code are in grammar-tables-later-batches
5. after-the-tables: READY 2026-12-06, priority 1, made from the ideas word-grammar-from-rows (step 1; a generated word.peggy is a non-goal), agent-summaries and grammar-tables-realizer; its stories run in that order: word-rejection-ids, agent-summaries, realizer-reads-rows
any time, no dependency: page-checks

epic order (used later by):
0. shared-interpretation
1. ageben-spec: generic-ui, agent-tool-permissions, structural-search
2. who-knows-what: wizard-adventure, knowledge-store, argument-map, ageben-agent, structural-search
3. bounded-evaluator: generic-ui, agent-tool-permissions, wizard-adventure, ageben-agent
4. mind-map-view: argument-map, syntax-highlighting
5. agent-tool-permissions: generic-ui, ageben-agent, wizard-adventure
6. structural-search: knowledge-store
7. generic-ui: ageben-agent, knowledge-store
8. syntax-highlighting: (none)
9. knowledge-store: ageben-agent, argument-map
10. wizard-adventure (milestone 2 at least): ageben-agent
11. argument-map: (none)
12. ageben-agent: (none)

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

Grammar question (newcomer-rewrite-leftovers P2): english.md's *goal reached* and `al` rows state a rule that locative-relations.md, the page they point to, does not; which page is right?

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
