# Equal readings

<!-- retie: skip -->

When two texts say the same thing: the pass that gives a reading its normal form, and the comparison of two normal readings. What a reading holds is the [interpreter's](interpreter.md#terms).

## The normal pass

**An equivalence is stated in one place: the normal pass.** `normalize` (`src/interpret/normalize.ts`) rewrites each construction a reading holds into the one the pages say makes the same claim, each rewrite citing its grammar sentence. The solver, matching, standing and equal readings all read its output: the log's reads normalize each reading ([the log](interpreter.md#the-log)), and `translate()`, the solver's question paths and `sameReadings` normalize what they are given. The pass copies and never changes its input, and a normal reading passes through. The realizer and the round trip read the reading as written. Its rewrites, each pinned by `src/interpret/normalize.test.ts`:

- **Can on one adjective as the vowel built in:** `oda` on `/w/` before the plain word (`wodaxam guzemem`) is *can* built into the adjective or role word (`guzemexam`, `gwuzaruyoxam`), which takes "the same `x`, vowel, and ending" ([ability fallback](../grammar/beginner/can-and-cant.md#ability-fallback)): the detail is the plain adjective's, its one ability frame the built vowel's. Its words stay as written, so a tool that spells or compares it reads the plain word (`plainWords`, `src/interpret/match.ts`).
- **Can on a claim's one quality as in the verb:** a verbless claim whose one predicate is a plain quality with *can* on it (`zazozon gozuyexal.`, `zazozon wodaxal gozuyel.`) is the verb with the vowel (`zazozon vozuyexal.`): "As a quality, the same word goes on `/ɡ/`" ([can](../grammar/beginner/can-and-cant.md#can-xa)). The plain words still differ (`zazozon gozuyel.`, `zazozon vozuyel.`), and a role word has no verb form. The realizer writes such a claim as the verb form, which the ability row prefers (`qualityCan`, `src/realize/meaning.ts`).
- **The closed *iff* hinges as `thewum`:** `thohel` and `thebel` "make the same claim as `thewum`" ([closed hinges](../grammar/intermediate/because-and-iff.md#closed-hinges)), on `/th/`, on a noun's `/ɡ/` word and as a `/ɡ/` predicate (`zerulal gohel blugalal.` is `zerulal gewum blugalal.`).
- **A closed `gal` after a row of adjectives** is the row's own adjectives: it "makes the same claim as the bare row" ([unspecified member](../grammar/beginner/joins.md#unspecified-member-r-phrase)).
- **The one told as an instruction's subject:** after `dorl` with the person told in the outer `/b/`, "you may leave out the inner `/z/`, and the one who is to do it is then the one told" ([stand-in vowels](../grammar/intermediate/stand-in-vowels.md#stand-in)), so `zazozon vezuyol balazun dorl vehohel.` is `zazozon vezuyol balazun dorl zalazur vehohel.` (`src/interpret/read-told.test.ts`).
- **A tag pair as the list of its two:** `zwaor` "says in one word what a list of `zwar` and `zwor` closed by `zam` says", and `zwaon` is both pseudonyms "together, as `zwaor` does" ([tag pairs](../grammar/intermediate/tag-pronouns.md#tag-pairs)). Each member keeps the pair's word, its own tag and the term that tag names, which the reader gives the pair as `antecedents`. `zwaorx` is the list with the associates on its last member. The part of a pair in an event (`dwaom`) is no list.
- **A sentence-initial `xan` or `xun` as `xevewom`:** a sentence that starts with `xan` "links back to the last one as `xevewom` does", and one with `xun` "also denies its own clause, as `vul` does" ([sentence linkers](../grammar/intermediate/sentence-linkers.md#sentence-linkers)), so `xun zalazun vowurol.` is `xevewom zalazun vowurol vul.` The link keeps its word. A command's link is `xan`'s, since `xan` and `xun` stop it with the command before and `xevewom` stops nothing, so `yol vehohel. xun vowurol.` is `yol vehohel. xan vowurol vul.` With no verb, `xun` denies the clause's `/ɡ/` word, as `gul` does.

## The comparison

`sameReadings` (`src/interpret/equal.ts`) says whether two texts say the same thing: `same`, `different` or `unsettled`. It compares canonical forms of their normal readings built on the realizer's [meaning view](realizer.md#meaning-view), so the comparison and the realizer share one definition of meaning. Its canonical form turns no construction into another; it keeps only the comparisons that ignore order and those of form and reference below.

The rules, each pinned by `src/interpret/equal.test.ts`:

- **Form dropped:** no word, position, construction id or anchor is compared, nor a value that says only how a word was written, such as which side of its noun a `/ɡ/` span stands on ([spans before the noun](../grammar/intermediate/spans-as-words.md#gl-spans)). Each such value is a line of the table `FORM_ONLY` in `equal.ts`, with its page's cite, so a new one is a line there and never a strip of its own.
- **Numbers by value, not writing.** A numeric prefix's count compares by its value as a free count does, so the bodies `+3e3` and `+3,000` name "the same part count its plain digits give" ([part count with an exponent](../grammar/advanced/numeric-derivation.md#part-count-with-exponent)). A bare magnitude (`+e3`) and a zero count with an exponent (`+0e-1`, [measured as zero](../grammar/advanced/numeric-derivation.md#zero-exponent-derivation)) keep their writing, and a prefixed word still differs from one with another marker or root.
- **A join word by the values it is read with.**
- **Roles by letter,** not by text order.
- **Details and links as multisets;** opening hooks keep text order.
- **A pairing by its lists.**
- **A tie's names as a multiset.**
- **Range ends** as a multiset, for the series where either order names the same members.
- **Frames with their order:** frames as a multiset, each `order` entry as (over, under, kind).
- **First mentions commute:** an `order` entry between two new members that first-mention nouns bring in (a noun or an and-list of them) is left out (`zodozel dogozel vayebel.` and `dogozel zodozel vayebel.`, [direct object](../grammar/beginner/clause.md#direct-object-d)); a join that stands for its member (`zal godozel`, *no dog*), an *every* phrase or a stance word keeps its own entries with each. An unspecified member on `a`, *something* (`zar`, `blar`), counts as such a first mention, since "the join then stands for one member of its list that you aren't naming" ([unspecified member](../grammar/beginner/joins.md#unspecified-member-r-phrase)), so `al blar zodozel vezuvel.` and `zodozel vezuvel al blar.` are equal; `zer` *anything*, `zor` and `zur` keep their entries.
- **A carried frame** compares as one of the reading's own frames.
- **A carried act** (the force frame's `carried`, from a linker or topic) compares as the sentence's own act, since the new sentence "keeps that move's speech act" ([continue](../grammar/beginner/speech-moves.md#continue-x)), so `yal zodozel vowurol. xezem zogozel veruvol.` and `zodozel vowurol. xezem zogozel veruvol.` are equal.
- **Unsettled pairs:** an `unordered` pair in different text order gives `unsettled`.
- **The omitted act word:** a sentence with no `force` frame takes the statement act; the reader still leaves the frame out ([reader rule](interpreter.md#reader-rules) 4).
- **Pronouns by referent.** A pointer bound to a part (`names` `part`, [reader rule](interpreter.md#reader-rules) 6) keeps that part in its referent, so the unsaid doer of an event, the one it happened to and the event are three referents: "`zwudur` is *whatever it happened to*, when no sentence said what" ([whoever it was](../grammar/beginner/pronouns.md#whoever-it-was)), and "`dwuher` is the event's own manner" ([content of the event](../grammar/intermediate/role-parts.md#content-of-the-event)). A new one on `-l` compares as the noun it copies, whatever its reach vowel: "so on `-l` the reach vowel changes nothing" ([reach](../grammar/intermediate/role-parts.md#reach)).
- **Unread constructions** by construction, key, reason and word.
- **Nested readings** recursively, in place.
