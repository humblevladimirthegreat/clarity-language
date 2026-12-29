# Lexicon editing

Editors only. How root spellings are made and changed in the lexicon CSVs. What each CSV owns is in the `AGENTS.md` routing table; overlay kinds are in [parser pipeline](../parser-pipeline.md#overlay-kinds).

| Task | Load it with `npm run -s procedure -- lexicon <task>` when you |
|------|------|
| `add-root` | add a published root row: its seed, label, senses, tail columns and spelling |
| `retitle-root` | change a row's concrete label |
| `edit-senses` | change a row's abstract sense or its aliases |
| `set-event-senses` | fill or change a row's `event` cell |
| `set-root-tail` | fill or change a row's `kind`, `shape`, `size` or `onset` cell |
| `respell-root` | respell a placed root, change its length, or rerun placement |
| `add-compound` | add a dictionary compound or a tail-suffix row, or choose a compound's head |
| `move-overlay` | move an overlay from one published row to another |
| `edit-core` | edit the `core` column, or check it against its checkpoints |
| `set-number-pegs` | turn digits into peg roots or words into digits, or check the pegs after a respelling |
| `write-placeholder` | write a root whose spelling is not yet placed, in a proposal, a draft page or a story |

## Root spellings come from `convert-word`
<!-- when: task=add-root, retitle-root, set-root-tail, respell-root, move-overlay; runs=convert-word -->

Never make up a root spelling by hand, whether for a new row, a respelling, or a shorter root for a row that gains an overlay. Generate it with:

```
npm run convert-word -- --lexicon --only LITERAL
```

`--lexicon --all` re-places the whole lexicon; `--help` gives each flag. Under `--all` a five-letter row keeps its root unless moving meets its size or first consonant or saves a confusing pair, so a rerun respells nothing ([onset](#onset)).

A hand-picked spelling bypasses the checks that placement runs. Placement:

- keeps a row's root length, and gives a new row three letters only when it is overlay-backed ([root length](#root-length))
- builds a root's last two letters from the row's `kind` and `shape` ([root tails](#root-tails)); a five-letter root's first three letters keep same-kind roots apart ([onset](#onset)), and a three-letter root's first vowel is chosen so overlay-group members never share their first two letters ([root length](#root-length)).
- skips roots already held by other rows and stems used in [`lexicon-compounds.csv`](../../../data/lexicon-compounds.csv), and any root that would give a listed or hook compound a second split ([seams](#seams)). A new three-letter root also clears the holder check against the five-letter roots that stay put; five-letter rows placed in the same run are checked against the new three-letter spellings.
- never spells a root with an English word the doc lint reads as English in code (*are*), since the retie refuses one
- rewrites the overlay and compound rows that spell the old root, and writes `tmp/state/lexicon-retie-map.json` for `retie-docs`

`npm run convert-word -- <english>` (no `--lexicon`) only prints a candidate. Use it to explore, not as a source for a hand edit.

## Seeds: concrete senses and pictographs
<!-- when: task=add-root, add-compound -->

Every published row needs a **concrete** sense: a thing you can picture, from which the abstract sense is reached. The `emoji` column holds the row's **seed** pictograph, which is optional. A row may have none, but overlays name their host row by its seed, and [`src/closed-roots.ts`](../../../src/closed-roots.ts) names rows by seed too. So a row without a seed cannot host an overlay or be a closed root until that tooling keys rows another way.

Prefer an emoji seed, and prefer emoji-seeded roots as the head and left root of a compound. When a needed concrete sense has no free seed and no existing row can take it as an alias without strain, add a row with a non-emoji pictograph seed or, failing that, no seed (*oven*, *vinegar*, *whistle*). Seedless rows go at the end of the CSV, after the non-emoji seeds, and tooling names them by their concrete label.

### What can be a seed
<!-- when: task=add-root -->

1. **An RGI emoji.** This is the default.
2. **A non-emoji Unicode pictograph** that pictures the concrete sense and renders in a plain CSV without installing a font. The sets in use are Musical Symbols (`U+1D100`), Linear B Ideograms (`U+10080`) and Alchemical Symbols (`U+1F700`, only the signs shaped like an object: crucible, scepter, caduceus). Egyptian Hieroglyphs also render and may be added, sign by sign, using a sign list for the meaning, since Unicode names them only by code (`R001`).

Never a seed:

- **Phaistos Disc signs.** They show as tofu without an installed font, and the script is undeciphered, so the sign names are guesses.
- **CJK characters.** Most learners can't read them as pictures, and they suggest a link to Chinese or Japanese.
- **Abstract marks.** This covers alchemical metal and substance signs, geometric shapes, arrows, math operators, and ♯ ♭ ♮ (which read as `#` and `b`).
- **Pictographs with words in them.** This covers 🆕, 🆒, 🔙, 🆗, keycaps and the Japanese buttons, since a seed carries no English or other text.

### Which emoji to skip
<!-- when: task=add-root -->

- **Gendered person and profession variants** (man-X, woman-X). Use the neutral person form.
- **Visual variants of an existing seed:** an animal's face next to its body (🐴 next to 🐎), near-identical faces (🤣 next to 😂), the globe regions, colored hearts, books and squares, clock times, skin tones, and left- or right-facing versions.
- One seed per row, one row per seed.
- **No good emoji:** flag the sense for human review rather than seeding it loosely.

### Labels and senses
<!-- when: task=add-root, retitle-root, edit-senses, add-compound -->

- **Your call:** settle a sense, alias or gloss choice (a sense collision included) without asking the user, and record it with a one-line reason where the work is tracked. Grammar decisions stay the user's.
- **Concrete label:** the English word people use for the thing, not the Unicode name (*cupid*, not *heart with arrow*; *tongue-out*, not *face with tongue*). Flag rows follow [flag rows](#flag-rows). `convert-word` needs a CMU pronunciation for the label. Add a missing one to `CMU_OVERRIDES` in [`src/cmu-dict.ts`](../../../src/cmu-dict.ts) rather than bending the label.
- **Renaming a concrete label:** the [knowledge store](../knowledge-store.md#hash-version) names roots by it. Change the label in the glosses under `data/packs/` too, raise `HASH_VERSION`, and run `npm run pack-hashes -- --write --renamed OLD=NEW`.
- **Multiword labels and glosses:** join the words with hyphens, never spaces: *gas-pump*, *black-pepper*, *wedding-dress*. This holds for concrete labels, compound glosses and aliases alike.
- **Units:** a unit (*mile*, *foot*, *pound*), imperial ones included, is an abstract sense on an existing root (*mile* on `unoba`), not a new row.
- **Abstract senses:** never repeat another row's concrete or abstract. When a new row takes over a sense, move it off the old row.
- **No unstated mind, no bare verdict:** no sense, lemma or alias states someone else's unstated mind or adds only a verdict to a describable act or kind ([D-75](../design-decisions.md#by-design)).
- **Aliases may repeat:** an `english_aliases` cue may also be another row's alias or sense. A cue that fits several roots lists all of them, so lexicon search finds each one. Within a row, an alias still never repeats that row's own concrete or abstract.

### Event senses {#event-senses}
<!-- when: task=add-root, retitle-root, edit-senses, set-event-senses -->

The `event` column of [`lexicon-published.csv`](../../../data/lexicon-published.csv) says which of a root's senses name an event: `none`, `concrete` (the sense on **-l**), `abstract` (on **-m**) or `both`. On `/ɡ/` such a sense is [under way](/predication#in-progress), so the [solver](../solver.md) takes *is walking* to say *walks*. The cell is never empty: a new or changed sense is judged with its row, and the parser of the CSV throws on an empty cell.

A sense is an event when both hold:

- **Its label names something that its doer does or goes through**, and that can be under way: a verb (*walk*, *hatch*) or a noun for doing it (*theft*, *waiting*).
- **The root's verb reports that same event.** *Robbery* with the verb *rob* does. *Eye* with the verb *see* does not.

These are not events: a thing or its maker (*trick*, *guard*), a state (*in-bed*, *isolation*), a trait (*curiosity*), a feeling (*rage*), a result (*loss*), a field or a named game (*warfare*, *tennis*), and an occasion (*wedding*). When in doubt, write `none`: a wrong *event* makes the solver answer *yes* where nobody said so, and a wrong `none` only leaves it at *unknown*.

### No English puns
<!-- when: task=add-root, edit-senses, add-compound -->

A link from seed to abstract sense, from a compound's left root to its meaning, or in a mnemonic must not depend on how an English word sounds or is spelled: no *thyme* from *time*, no *sage* from *wisdom*. Learners who don't speak English get nothing from the pun. Use a link through the thing itself, such as its use, look, or what it goes with (*dill* from *pickle*). A fixed English idiom whose image works in other languages is fine (*a grain of salt*).

### Row order
<!-- when: task=add-root -->

Rows follow Unicode emoji order (the `emoji-test.txt` / CLDR order), with 👓 pinned first. Non-emoji seeds come after the flags, in code point order. Add a new row at its place, not at the bottom.

## Flag rows
<!-- when: task=add-root, retitle-root, edit-senses -->

A row whose emoji is a country or territory flag labels its concrete sense `<place>-flag` (`japan-flag`): **-l** is the flag, **-n** names the place, and the abstract is the demonym ([countries and traditions](/proper-names#countries-traditions)). [Placement](#root-spellings-come-from-convert-word) ignores the `-flag` suffix when it looks up the pronunciation, so a root is spelled from the place name. Use `stripFlagSuffix` from [`src/flag-label.ts`](../../../src/flag-label.ts) rather than matching the suffix by hand.

Tradition and religion rows follow the same split (**-n** the tradition, **-m** an adherent or quality, **-l** the symbol), so each needs an abstract column that names the adherent.

## Placeholder spellings
<!-- when: task=write-placeholder, add-root, add-compound, move-overlay -->

When a root's spelling is not yet known (a proposal, a draft page, a planned overlay), write the row's **emoji** where the spelling would go, with any affixes around it (`gl🔤l`). Never invent a provisional spelling, even a plausible one: it would look real and could be copied. The emoji is replaced by the generated root when `convert-word` places the row, and the retie procedure ([respelling a row](#respelling-a-row)) covers any page that already holds it.

## Root length
<!-- when: task=add-root, respell-root, move-overlay -->

- **Three letters:** rows backed by an overlay, plus the marked pronouns. These are annealed so short roots stay apart from each other. Inside one overlay group (one overlay kind on one PoS), no two share their first two letters. Roots of different kinds already differ in the second letter; roots of the same kind must differ in the first vowel. Each kind + shape holds at most four three-letter roots (`a e o u` first).
- **Five letters:** every other row, spelled by its [root tail](#root-tails).

A sense being common in English (a high word-frequency rank) does not earn a three-letter root.

A placed row keeps its length. So a row that gains its first overlay keeps its five-letter root, and one that loses its last overlay keeps its short root, until an editor decides to change it: clear the row's root (and fill or clear `kind` and `shape`), then run `convert-word --only` on it.

## Root tails {#root-tails}
<!-- when: task=add-root, retitle-root, set-root-tail, respell-root -->

A root ends in a **tail**: its last consonant names the **kind** of thing its concrete sense is, and its final vowel the thing's **job**. A five-letter root is `V C V | C V`; a three-letter root is `V | C V`. The learner-facing letter map, with each letter's anchor in the grammar, is in [root-tails.md § root tails](/root-tails#root-tails).

The `kind` and `shape` columns of [`lexicon-published.csv`](../../../data/lexicon-published.csv) record the call for each three- or five-letter row, as a word (`creature`, `takes-away`), never as a letter; the letter map lives once in [`src/root-tails.ts`](../../../src/root-tails.ts). `shape` is empty on a `named` row, whose final vowel is free. The `size` column steers a five-letter row's middle vowel ([size](#size)) and stays empty on a three-letter row. **Changing a row's kind, shape or size is a respelling:** rerun `convert-word --lexicon --only` on it, then the retie ([respelling a row](#respelling-a-row)).

### Kind {#kind}
<!-- when: task=add-root, retitle-root, set-root-tail -->

The kind follows the row's **concrete** sense, as its label names it. The abstract sense takes the tail of its seed: *compassion* is a body root because it is reached through *heart*. Edge rules:

- **People vs doing:** an action only a person could do (teach, judge, cook, pray) is `person`. An action any creature could do (run, climb, fall) is `doing`.
- **People vs creatures:** a being you address as someone (ogre, vampire, alien) is `person`. An animal or animal-shaped monster (dragon, unicorn) is `creature`.
- **On the body:** what is worn, carried or put on the body (ring, bag, lipstick, soap, bandage, pill) is `body`, not `tool`. Parts of creatures (wing, horn, paw prints) are `body` too.
- **Play vs title:** toys, game pieces, sport gear and vehicles (ball, dice, kite, skis, bicycle) are `doing`. A named sport or scored game (soccer, golf, boxing, horse-race) is `title`.
- **Kitchen:** dishware and cooking gear (plate, spoon, pan, teapot) are `food`.
- **Fixtures vs tools:** a thing built into a place (door, window, bed, toilet) is `place`. A thing you pick up and use (broom, key) is `tool`. Speakers and screens are `tool`; measuring tools and instruments are `counting`.
- **Marks vs where:** a thing whose job is a mark on a surface (a writing-system sign, a symbol, a UI button, a prohibition icon, a religion mark) is `sign`. A thing that occupies or names a location (street furniture, a facility pictograph, a compass heading) is `place`. Buildings of worship stay `place`; worship and pray are `person`.
- **Paper vs marks vs tools:** a thing that carries wording (book, envelope, label, ticket, newspaper) is `title`. A mark on a surface is `sign`. A thing that makes marks (pen, brush) is `tool`.
- **Faces** are `mind` unless the label names a thing (*mask* is `body`). Gestures only a person makes (wave, clap) are `person`; bare hands are `body`.
- **Colors, metals and gems** are `nature`. **Numbers, charts, clocks, times of day and the zodiac** are `counting`; sun, moon and stars are `nature`. Country and territory flags are `named`; other flags take the kind their label names.
- **Compounds** need no kind: a stem ends in its head root, so it keeps the head's tail.

### Shape {#shape}
<!-- when: task=add-root, retitle-root, set-root-tail, add-compound -->

The shape is the thing's job, from the vowel series: `holds` (**a**: containers, groups, masses, open spaces, what comes many at once, what stores, what you go inside), `one` (**e**: one whole, compact thing), `order` (**o**: ranked, sequenced, a stage or cycle, a path you travel or are led along, a heading), `takes-away` (**u**: cuts, removes, hides, ends, forbids, harms, stings, sickens, wards off). **Tie rule:** test `takes-away`, then `holds`, then `order`, and take the first that fits. Read `holds` literally (a building holds people, a hat holds the head, a bun holds its filling) and `order` broadly (ranked sets, life stages, cycles, what carries or leads you along a way).

When no job fits, `one` is **not** the default. Use the fallback: for a thing you can see, its outline (hollow or open `holds`, long `order`, sharp or spiky `takes-away`, round or compact `one`); for a feeling or face, its direction (toward others `holds`, toward a standing or what comes next `order`, against `takes-away`, inward `one`); for an action, how it unfolds (with others `holds`, along a course `order`, stops or hurts `takes-away`, once on the spot `one`). Symbols of a faith or a gender stay `one`.

### Size {#size}
<!-- when: task=add-root, retitle-root, set-root-tail -->

The size is how big the concrete sense is against a person, and it steers the root's **middle vowel**: `big` (**a**: about your size or bigger), `medium` (**o**: between your hand and you), `small` (**e**: no bigger than your hand), `none` (**u**: nothing you could measure: a substance, liquid, color, weather or direction; an act or gesture; a symbol, which works at any size; a time, number or notation). Judge the typical member (a dog is `medium`, an adult `big`); when unsure between two sizes, take `medium`. Religious symbols are all `none`.

Every five-letter row needs a size except in `mind`, where every row would be `none`; `mind`, `named` and three-letter rows stay empty, and a `mind` row's middle vowel goes to the echo ([onset](#onset)). A three-letter root has no middle vowel, so size does not apply. In the mixed kinds, things get a measured size and the rest `none`: in `doing` a vehicle or toy versus an action, in `person` a being versus an act, in `sign` an object versus a symbol, in `title` a paper or mail object versus a sport or a legal-name mark, in `counting` a clock or instrument versus a time or number.

It's a placement preference, not a check, but it outranks everything else the placer weighs: a root gives up its size vowel only when every first vowel and first consonant in its tail and size is taken or barred. The tails report (`convert-word --report`) prints the share that match.

### Onset {#onset}
<!-- when: task=retitle-root, set-root-tail, respell-root -->

The first consonant echoes the English label, the middle vowel follows the [size](#size), and the **first vowel** keeps roots apart. A **confusing pair** is two roots of the same kind whose first two letters match, and [placement](#root-spellings-come-from-convert-word) avoids them. Roots of different kinds never confuse, since the tail tells them apart, and learning order plays no part. The size vowel outranks the English label's first consonant (p/b, t/d, k/g, s/z, f/v merged), which outranks distinctness, so distinctness moves only the first vowel; the weights are in `src/root-tails-place.ts`. A cell (kind, shape, size, first consonant) holds four roots, one per first vowel; a fifth row gives up its English first consonant, never its size vowel, and a non-core row gives it up before a [core](#core-vocabulary-column) one. When a cell is over-full, prefer retitling one of its rows to a synonym whose first consonant has room (*stadium* → *arena*), keeping the old label as an alias; a compound head keeps its label, since it names the category. A row moves only to meet its size or first consonant or to save a pair. Ties go to the closer full English echo, then to fewer stops (`b d g`). A label CMU doesn't know only loses the English cost and the tie-breaks.

**The `onset` column** records the English first consonant the placer aims for, as an Ageben letter (`g` for *glasses*, `n` for *knife*): the label's first consonant from CMU, with the merges above. It is filled only on five-letter tail rows, and stays empty when the label starts with a vowel (*eye*); `npm test` rejects it anywhere else, or as anything but one of `b d g h y l m n r v w z`. The placer reads the cell, not CMU, so the cell is the decision and flashcards read it without CMU ([letters](../flashcards.md#letters)). A root whose second letter differs from its onset gave the echo up in a full cell. Fill it with `convert-word -- --onsets` (`--lexicon` also fills the rows it places):

- A cell that differs from CMU is kept, since it may correct CMU. A label CMU lacks stays empty and is listed: fill it by hand from the English sound.
- **Retitling a row** changes its English echo: clear the cell, then run `convert-word --lexicon --only` on the row, which refills it and may move the root to meet it (then the retie, [respelling a row](#respelling-a-row)).

Placement is seeded, so the same data gives the same roots. Each kind has 48 first-two-letter prefixes, so past 48 rows some confusing pairs are unavoidable.

### Seams {#seams}
<!-- when: task=respell-root -->

A five-letter root may have any consonant second, so two seams read by knowing the roots rather than by letter position. [Placement](#root-spellings-come-from-convert-word) keeps each to one reading, and `npm test` and `check-compounds` check both:

- **Nine-letter dictionary words.** A stem is 3 + join + 5 or 5 + join + 3, and with **l / m / n / r** second both can fit. `validateCompoundRows` rejects a listed stem with two published-root splits, and placement skips a root that would make one.
- **Holder hosts.** A five-letter root whose first four letters are a `/th/` overlay form (`anar`) would read on `/th/` as that form + grade + a holder: a holder seam on an evidential or MAY form, an error on any other. Placement never gives a root such an onset.

Hook compounds are not a seam: only a five-letter root fuses with a hook (D-50), so a five-letter root with **l** or **m** second, plus **-l** or **-m**, never reads as a three-letter root + ending + hook, and its onset may be any three-letter root.

## Respelling a row
<!-- when: task=respell-root, retitle-root, set-root-tail, move-overlay; runs=retie-docs -->

A retie changes the spelling of the same sense everywhere. Never bulk-replace old roots across Markdown, and code never spells a root as a string literal; use [`src/closed-roots.ts`](../../../src/closed-roots.ts).

1. `npm run convert-word -- --lexicon --only LITERAL`, or `--all`.

   A listed compound whose hook changes while its root stays (the *walk* + hook verbs of [`lexicon-compounds.csv`](../../../data/lexicon-compounds.csv), such as `owurolao` → `owurolae`) gets no map from `convert-word`. Write one under `tmp/state/` with a `compounds` list of `{ "oldStem", "newStem" }`, each stem the compound without its last letter, as [`src/retie/map.ts`](../../../src/retie/map.ts) reads it, and pass it to steps 2 and 3 as `npm run retie-docs -- --map PATH`.

2. `npm run retie-docs` (dry run). When it prints `language name 👓 old → new`, also run `npm run rename-language` (dry run), then `-- --write`, in the same change.
3. Commit, then `npm run retie-docs -- --write`, then commit again, so the rewrite's diff stands alone ([fence automated rewrites](../../../.runner/node_modules/story-runner/docs/conducting.md#fence-automated-rewrites)).
4. `npm run build` and `npm test`, and read the review list and warnings.

What the retie still leaves to a person (the language name, skipped pages, tests it cannot follow): [retie known issues](retie.md). Writing rules that keep pages retie-safe: [retie-safe writing](../grammar-docs.md#retie-safe-writing).

## Number pegs {#number-pegs}
<!-- when: task=set-number-pegs, respell-root, retitle-root, set-root-tail, move-overlay; runs=pegs -->

**`node scripts/pegs.mjs`** turns digits into the roots that spell them and words into digits (`--help` gives the flags). The method is taught on [pegs.md](../../grammar/pegs.md); `npm test` fails if a respelling empties a cell, so run `pegs.mjs --check` after any respelling.

## Moving an overlay to another row
<!-- when: task=move-overlay -->

Moving a sense (an overlay) from one published row to another is a **replacement**, not a retie. `retie-docs` follows a row's own respelling, so it never moves forms from the old row's root to the new one.

1. In [`lexicon-overlays.csv`](../../../data/lexicon-overlays.csv), change each moved row's `emoji` to the target row and its `sense_form` to spell the target row's **current** root. Update `gloss`, `definition` and `mnemonic` to match.
2. Run `npm run convert-word -- --lexicon --only <target>`. It keeps the target's root length ([root length](#root-length)): to give a five-letter target that gains its first overlay a three-letter root, clear its root first, as that section says. When the run respells the target, it rewrites the overlay `sense_form`s to match.
3. Run `retie-docs` for the target's respelling, as for any respelling ([respelling a row](#respelling-a-row)).
4. By hand, replace every doc use of the **old** root in the moved sense with the new root, and fix the morph glosses and English wording. Leave uses of the old row's ordinary sense alone. Check with `node scripts/find.mjs` or grep for the old sense forms.
5. `npm run build` and `npm test`.

## Dictionary compounds
<!-- when: task=add-compound -->

A row in [`lexicon-compounds.csv`](../../../data/lexicon-compounds.csv) is one stem: **left root + join + head root** ([dictionary compounds](/compounds#dictionary-compounds)). The join is the left root's own word ending. The `join` column names it by its job, and `stem` spells it (`validateCompoundRows` holds the two together), so a [closed-form retie](retie.md#closed-forms) that moves the ending moves the stem. It picks the sense of the **left** root only: `concrete` when its concrete sense narrows the head (*door* + *bell* = *doorbell*), `abstract` when its abstract sense does (*formality* + *shoe* = *dress shoe*), `named` / `resume` for a name or a resume. The whole-word ending added at use picks the sense of the entry: **-l** reads the row's `concrete`, **-m** its `abstract`. Fill `abstract` only when the head's abstract sense really carries over (*bedroom* **-m** = *sanctum*), never because the left root has one.

A **tail-suffix** row has an empty `join` and a two-letter `right`: a five-letter left root + a kind consonant + a job vowel ([tail suffixes](/tail-suffixes#tail-suffixes)). The consonant is one of `z y b v h d w g n`, never `l` / `m` (a five-letter root + `lV` / `mV` + **-l** / **-m** spells a hook compound) or `r` (counting wants a specific head). The vowel follows the same job rules and tie order as a root's [shape](#shape). Use a suffix when the head **is** the kind (*friend* = *hug* + person `ye`); when the head is a more specific kind than its tail, list two full roots (*doorbell* ends in *bell*).

**No 3 + join + 3.** That seven-letter stem is also the shape of five letters + a suffix, so two three-letter roots never make a listed compound. Use a five-letter member on either side, or a suffix on a five-letter left. A three-letter root never takes a suffix: `VCV` + `CV` is a five-letter root.

### When a compound earns a row

Add a row only when all of these hold:

1. **It is one thing**, not a list or a thing plus a property (*a blue dog* is two words).
2. **It is a fixed kind** that English or most languages name with one word or a fixed phrase. Pairings made on the spot stay live `x` compounds.
3. **No root already has the sense** as `concrete`, `abstract` or alias. Many specific kinds are seeds already (*garlic*, *owl*).
4. **The head is the most specific root that fits**, and the entry is a *kind of* the head's concrete.
5. **The left root narrows the head in a way a learner can guess**, or the mnemonic makes the link easy to remember, never through an English pun ([no English puns](#no-english-puns)).

Some English words stay out by design: kin terms are [kin generations](/generations#kin-generations), doers are [role compounds](/roles#role-compounds), and a tie between people is a [social relation](/social-ties#social-relations) unless English has a fixed noun for the person (*friend*). Young and sexed animals are the animal's root plus a `/ɡ/` adjective: `gohoyol` *young*, `geboyol` *newborn*, `guvugel` *female*, `gemugel` *male* ([young, male and female animals](../../grammar/say-people-places.md#young-animals)). There are two exceptions. A seed that already pictures one stays a root (🐤 *chick*, 🐓 *rooster*). A young animal that looks like a different creature gets its own row (*caterpillar*, *tadpole*), because a learner can't picture it from *young* plus the adult animal. Why not compounds: [design decisions](../design-decisions.md#young-and-sexed-animals).

### Compound heads
<!-- when: task=add-compound, retitle-root -->

A compound takes the most specific head root that fits: *sparrow* is built on 🐦 *bird*, not 𓄛 *animal*; *basil* on 🌿 *herb*. A generic head (𓄛 *animal*, 🫙 *jar*, 🧺 *basket*) heads a compound only when no narrower root covers the whole class (*pet*, *livestock*). A head's `concrete` label should name the whole category (🍈 *fruit*, 🥫 *metal*, 🥢 *stick*, 🧪 *tube*), so learners read the stem as a kind of it.

A compound cannot head another compound. *Cup*, *roof*, *fence*, *river* and the other compounds stay leaves; a kind of cup goes on 🥣 *bowl* directly or stays a live `x` compound.

When a needed head is missing, add it before writing its compounds, since moving compounds onto a new head later respells their stems. Prefer **retitling** a row whose emoji already pictures the generic sense and which has little to lose (🫐 *blueberry* → *berry*, 🥢 *chopsticks* → *stick*); the old specific sense becomes a compound. A retitle keeps the row, so nothing built on it moves; its root moves only if the new label's first consonant calls for it ([onset](#onset)). Otherwise add a seed ([what can be a seed](#what-can-be-a-seed)) and place it with `convert-word`.

### Adding compounds
<!-- when: task=add-compound; runs=compound-fill, check-compounds -->

`npm run compound-fill` drafts compounds one head at a time, naming roots by seed or English label, never by spelling; `--help` gives each command and the draft CSV's header:

1. `heads` picks a head.
2. `synsets` and `candidates` find the kinds under it in WordNet.
3. `check` finds exact hits on an existing sense. For near matches use `find-english --kind root` and `lexicon-search`.
4. Write a draft CSV and run `draft <file>` on it. The mnemonic opens *"<left> specifying <head> is …"*.
5. `draft <file> --write` appends the rows. `compound-fill` drafts two-root rows only; write a tail-suffix row by hand. Then run `npm run check-compounds` and `npm test`.

`check-compounds` does not catch an ending-plus-stem form that also reads as an overlay plus a root; the morph-gloss lint in `npm test` does. If a stem splits two ways, pick a different left root; never respell a root to make the split unique.

## Core vocabulary column
<!-- when: task=edit-core; runs=core-vocabulary -->

The `core` column in [`lexicon-published.csv`](../../../data/lexicon-published.csv) and [`lexicon-compounds.csv`](../../../data/lexicon-compounds.csv) names the stage checkpoint that introduces a core learner root, as `page.md#id` of its checkpoint heading: `### Practice` (`clause.md#beginner-practice`), or a legacy `### Translation practice` (`clause.md#beginner-translation-practice`). Replacing a legacy checkpoint retargets its cells by hand; `retie-docs` does not see a hand-renamed heading. An empty cell means the root is not core. The order of the core list is the path order of those checkpoints. House names, the `SELF` root, discourse-role specials, topic and generic pronouns, the nine [sake](/sakes#sake-inventory) roots, and closed overlay words are never core.

- `npm run core-vocabulary` reports the column per checkpoint, against its cap of new roots, and suggests fixes for [look-alike](../translation-exercises.md#look-alikes) pairs (`--help` gives the flags).
- The column is edited by hand; `core-vocabulary -- --write` only seeds an empty column from the stage banks.
- `retie-docs` retargets `core` anchors when a heading id changes, as it does for overlay `anchor` cells. `npm test` fails when a `core` cell names no stage checkpoint.
