// The rows of word-endings.md, proper-names.md and place-name-roots.md (the endings family): what the engines do
// today (filled in P2 of grammar-tables-clause).
//
// `word.ending.abstract` and `word.ending.nameInstance` are members of `parser.WORD_ENDING_CONSTRUCTIONS`, but each carries its own
// class key and cite, and `reads.classKey` takes no `{member}` template: two plain rows. The ten `sentence.*`
// productions homed on word-endings.md#greeting are the parser's skeleton of a text (clause-rules.ts, unit-rules.ts,
// package-rules.ts); no field names a punctuation token, end of text or *no role letter*, so their templates state
// only the parts a slot can name.
import type { GrammarFile } from "./types.js";

export const grammar = {
  file: "src/grammar/endings.ts",
  wordRules: [
    {
      // enforceNameInstance (src/parse/enforce-word.ts) reads this rule's letters through `wordRuleAllows`; it
      // also passes a word with no role letter (the citation `azozoln.`), and rejects a
      // `gl-` word and a role-pronoun root (`uwen`, `awan`, `ayan`, `eyen`, `alen`): no field states those three, and
      // the section's sentences cited here teach them. The `/ɡ/ /v/ /h/ /w/ /th/` spellings are
      // `reserved.nameInstanceSlot`.
      id: "nameInstanceSlot",
      feature: "name instance -ln",
      rejection: "nameInstanceSlot",
      roles: ["subject", "object", "extraNoun", "joiner", "act"],
      endings: ["nameInstance"],
      message: "-ln (span ^@) is one thing a name applies to: it fills /z/ /d/ /b/, sets the topic on /x/, calls on /y/, or stands as a citation, never on /ɡ/ /v/ /h/ /w/ /th/, the holder a /th/ word names included (`theyomazozon`), and never on a pronoun root or a `gl-` word (`glolowon zaloln`)",
      cite: [
        { anchor: "proper-names.md#name-instance--ln", quote: "End the word in `-ln` instead of `-n`, on `/z/`, `/d/`, or `/b/`, or on `/x/` and `/y/` (the last two examples of this section)." },
        { anchor: "proper-names.md#name-instance--ln", quote: "It never goes on a [special pronoun](/pronouns#special-pronouns) either: `uwe` names the speaker by their part in this conversation, not by a name, so `zuweln` is not a word." },
        { anchor: "proper-names.md#name-instance--ln", quote: "The same holds with the family name first (`glolowon zaloln`): `-ln` never goes on a `gl-` word." },
      ],
      agentText: [
        { anchor: "proper-names.md#name-instance--ln", says: "`-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} in place of `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = one thing the name applies to, not the named thing itself; on `/z/`, `/d/`, `/b/`, `/x/`, `/y/`, never on `/ɡ/`, `/v/`, `/h/`, `/w/`, `/th/`, a special pronoun (`zuweln` is not a word) or a `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} word (family name first: `glolowon zaloln`)." },
      ],
      accept: [{ text: "zalazun dazozoln vayebel.", teach: true }, { text: "xazozoln zalazun dazozor vayebel.", teach: true }, { text: "yazozoln.", teach: true }, "azozoln.", "glolowon zaloln vowurol."],
      reject: ["zuweln", "zawaln", "zayaln", "zeyeln", "zaleln", "glazozoln"],
    },
  ],
  constructions: [
    // ---- word-endings.md#word-endings ----
    {
      id: "word.family.content",
      shape: "word",
      summary: "content word",
      taughtAt: "phonology.md#word-edges",
      slots: [{ endings: ["concrete", "abstract", "named", "nameInstance", "resume", "standInLocked", "standInOpen"] }],
      reads: { class: "structure", classKey: "wordFamily:content", classAnchor: "phonology.md#word-edges", classNote: "Read by its `lexReading`" },
      status: "allowed",
      cite: [
        { anchor: "word-endings.md#word-endings", quote: "A content word’s last letter tells the listener how to take its meaning: a new ordinary kind, the root’s abstract sense, or a name." },
        { anchor: "knowing.md#ending-traits", quote: "On an ordinary content word such as `azozol` or `azozom`, `-l`, `-m` and `-n` pick which reading of the root the lexicon gives, and that choice isn't one of the four traits." },
        { anchor: "phonology.md#word-edges", quote: "A content word (a word built on a root, the part that carries its meaning, such as a noun or a verb) ends in one of four consonants, `-l`, `-m`, `-n` or `-r`, and that consonant closes the last syllable." },
        { anchor: "word-endings.md#named-n-beginner", quote: "On a content word the ending picks which reading of the root the lexicon gives: `-l` the concrete sense, `-m` the published abstract sense, and `-n` a name." },
        { anchor: "phonotactics.md#phonotactics", quote: "Every content word you met in Beginner had a role letter, a root, and one of the endings `-l` / `-m` / `-n` / `-r`: `zazozon` is `z` + `azozo` + `-n`." },
        { anchor: "proper-names.md#countries-traditions", quote: "So `-l` gives the symbol and `-m` belonging to its people, and `-n` and `-ln` stay the usual name endings:" },
        { anchor: "place-name-roots.md#place-name-roots", quote: "The endings are the ones any country root takes: `azabanan` is *Japan*, `gazabanam` is *Japanese* (belonging to its people), and `dazabanal` is *a Japanese flag* ([countries](/proper-names#countries-traditions))." },
        { anchor: "singability.md#word-shapes-that-are-easy-to-sing", quote: "A content word or a stand-in ends in one of a short list of endings, so you can hear where it stops even when a song removes the pauses of speech." },
        { anchor: "compounds.md#words-you-look-up-not-build", quote: "A few dictionary words end in a bare tail in place of a second root, and those have no join letter.", exceptionTo: "compounds.md#words-you-look-up-not-build" },
      ],
      agentText: [
        { anchor: "knowing.md#ending-traits", says: "Not a trait: on an ordinary content word, `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} pick the lexicon reading (the content scale, word-endings#named-n-beginner)." },
        { anchor: "phonology.md#word-edges", says: "a content word ends in one of `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}." },
        { anchor: "word-endings.md#named-n", says: "Three endings, one root: `azozol` *swan*, `azozom` *grace*, `azozon` *Azozon*.", name: "three-endings-one" },
        { anchor: "word-endings.md#named-n", says: "Content scale = these three endings on a content word: the ending picks the lexicon reading (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} concrete, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} published abstract, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} a name).", name: "content-scale-these" },
        { anchor: "phonotactics.md#phonotactics-word-shape", says: "content word = one lowercase word (a capital reads as its lowercase letter, phonology#phonology), parts in this order: role letter; optional `l`{data-form=none} after `g`{data-form=form.roleLetter.adjective} (`gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted}, adjective before its noun) or after `b`{data-form=form.roleLetter.extraNoun} (`bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, hosted extra noun); root(s), each V(CV)+; mid-word `x`{data-form=form.wordMark.compoundSeam} = compound seam; mid-word `th`{data-form=form.wordMark.reachSeam} = `th`{data-form=form.wordMark.reachSeam} seam, three families: sake + vowel (`thunatham`), other root + reach vowel or stack (label reach, `gonumuthul`), direction root + facing person (the one whose left or front it names; viewpoint lateral); dictionary compound = one stem, no `x`{data-form=form.wordMark.compoundSeam}; ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}; optional plural `-x`{data-form=form.pluralMark.plural} after the ending; a stand-in ends `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen}.", name: "content-word-one" },
        { anchor: "phonotactics.md#phonotactics-word-shape", says: "Edge table = every word edge and every mid-word close: word-final `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} / `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} / `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} / `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} (one of a name), `-lx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete+form.pluralMark.plural} / `-mx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract+form.pluralMark.plural} / `-nx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named+form.pluralMark.plural} / `-rx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume+form.pluralMark.plural} / `-lnx`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance+form.pluralMark.plural}, `-rl`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInLocked} / `-rm`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInOpen} (stand-in or pinned resume), `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} (stand-in pointing back), `-rn`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInNamed} (names a kind of content); mid-word only `m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} before `x`{data-form=form.wordMark.compoundSeam} (hook prefix's `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} zone; approximate numeric prefix), `m`{data-form=form.letter.labialNasal} or `r`{data-form=form.letter.approximant} before `x`{data-form=form.wordMark.compoundSeam} (hooked join: `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} zone or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} point-back), the syllabic `l`{data-form=none} of `blr`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted+'r'} / `blw`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted+form.wordMark.roleMarker} (a held beat, not a close), consonant runs in a place-name root.", name: "edge-table-every" },
        { anchor: "place-name-roots.md#place-name-roots", says: "Endings as on any country root: `azabanan` Japan, `gazabanam` Japanese (belonging to its people), `dazabanal` a Japanese flag; `gavranzam` French." },
        { anchor: "proper-names.md#countries-traditions", says: "country and tradition roots are a lexicon class read on the content scale (word-endings.md#named-n-beginner): the published concrete sense is the symbol, the abstract sense belonging to its people; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} and `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} are the ordinary name endings.", name: "country-and-tradition" },
        { anchor: "proper-names.md#countries-traditions", says: "A country root (`azabana`) or a tradition root (`uguge`) takes all four endings, one job each.", name: "country-root-or" },
        { anchor: "compounds.md#words-you-look-up-not-build", says: "A few entries end in a bare tail in place of a second root and have no join letter (`zebahehal` = bedroom: `ebahe` *bed* + `ha`{data-form=form.letter.glottalFricative+form.letter.openVowel})." },
      ],
      noTeaching: {
        "compounds.md#words-you-look-up-not-build": "names the entry `zebahehal` on its own, in no sentence",
      },
      accept: [
        { text: "azozol", teach: true },
        { text: "azozom", teach: true },
        { text: "azozon", teach: true },
        "zalazun danal vayebel.",
        { text: "zazozon", teach: true },
        // A country root takes all four endings (proper-names.md#countries-traditions).
        { text: "zazozon dazabanal vayebel.", teach: true },
        "zazozon dazabanan vayebel.",
        "zazozon dazabanaln vayebel.",
        "zazozon gazabanam.",
        // A place-name root that keeps a cluster takes them the same way (place-name-roots.md#place-name-roots).
        { text: "zazozon gavranzam.", teach: true },
        // A capital reads as its lowercase letter (phonology.md#phonology).
        "Zazozon vowurol.",
        // A word in `-rn` names a kind of content (phonotactics.md#phonotactics's edge table).
        "zarn vowurol.",
        "zebahehal vuzuvem.",
      ],
      reject: ["zazozob vowurol.", "zazozo vowurol."],
      same: [["Zazozon vowurol.", "zazozon vowurol."]],
    },
    {
      id: "word.reading.ordinary",
      idKey: "lexReading:ordinary",
      shape: "word",
      summary: "ordinary content reading",
      taughtAt: "phonology.md#word-edges",
      slots: [{}],
      status: "allowed",
      cite: { anchor: "word-endings.md#word-endings", quote: "A content word’s last letter tells the listener how to take its meaning: a new ordinary kind, the root’s abstract sense, or a name." },
      accept: [{ text: "azozol", teach: true }, { text: "azozom", teach: true }, { text: "azozon", teach: true }, "zalazun danal vayebel."],
      reject: [],
    },
    {
      // The reading of an overlay word (read-context.ts `wordKey`): no construction id maps to it, so the row has no
      // `summary`, and no page of the endings family says it.
      id: "word.reading.overlay",
      shape: "word",
      slots: [{}],
      reads: { class: "structure", classKey: "lexReading:overlay", classNote: "Read by its `overlay` row" },
      status: "allowed",
      cite: { anchor: "parser-pipeline.md#overlay-kinds", quote: "`classify` maps `kind` → `LexReading`; morph gloss uses `gloss`." },
      accept: ["zalazun haram vudurul."],
      reject: [],
    },
    // ---- word-endings.md#concrete-l ----
    {
      id: "word.ending.concrete",
      shape: "word",
      summary: "-l concrete / literal",
      taughtAt: "phonology.md#word-edges",
      slots: [{ endings: ["concrete"] }],
      reads: { class: "label", classKey: "ending:concrete", classAnchor: "phonology.md#word-edges" },
      status: "allowed",
      cite: [
        { anchor: "word-endings.md#concrete-l", quote: "To mention that kind of thing for the first time, end the citation with `-l`." },
      ],
      agentText: [
        { anchor: "word-endings.md#concrete-l", says: "`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = first mention of a kind in the root's everyday concrete meaning (a scene you could point at); the listener takes a new, ordinary instance of the kind.", name: "first-mention-of" },
        { anchor: "word-endings.md#concrete-l", says: "Citation = root + `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}: `azozo` → `azozol` *swan*.", name: "citation-root-swan" },
      ],
      accept: [{ text: "azozol", teach: true }, "anal", "zalazun danal vayebel."],
      reject: [],
    },
    // ---- word-endings.md#abstract-m ----
    {
      id: "word.ending.abstract",
      shape: "word",
      summary: "-m abstract / metaphor",
      slots: [{ endings: ["abstract"] }],
      reads: { class: "label", classKey: "ending:abstract" },
      status: "allowed",
      cite: [
        { anchor: "word-endings.md#abstract-m", quote: "When you introduce that sense for the first time, end the citation with `-m`, and the word means the idea instead of the picture." },
        // The lexicon check refuses `ovemem` (UnknownWordError, no rejection id): `oveme` has no published abstract.
        { anchor: "word-endings.md#abstract-m", quote: "A root with no published abstract has no `-m` word at all." },
        { anchor: "word-endings.md#abstract-m", quote: "`oveme`, the face root, gives `ovemel` *face* and nothing on `-m`: that form is no more a word than one built on a root the lexicon doesn't have." },
        { anchor: "predication.md#property-is-adj", quote: "To say someone belongs to a country or tradition (*Japanese*), use the `-m` ending." },
        { anchor: "proper-names.md#countries-traditions", quote: "A person, a quality, or a thing from that people (*Japanese food*) takes `-m`:" },
      ],
      agentText: [
        { anchor: "predication.md#property-is-adj", says: "Belonging to a country or tradition = `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`gazabanam` = Japanese)." },
        { anchor: "word-endings.md#abstract-m", says: "`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = first mention of the root's abstract sense: an idea you can't point at, grown out of the concrete picture.", name: "first-mention-of" },
        { anchor: "word-endings.md#abstract-m", says: "Many roots have one; the lexicon lists it as the root's published abstract.", name: "many-roots-have" },
        { anchor: "word-endings.md#abstract-m", says: "A root with no published abstract has no `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} word (`ovemel` *face*, nothing on `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}).", name: "root-with-no" },
        { anchor: "word-endings.md#abstract-m", says: "Same root, last letter picks the sense: `azozol` *swan* vs `azozom` *grace*; `anal` *book* vs `anam` *knowledge*.", name: "same-root-last" },
        { anchor: "proper-names.md#countries-traditions", says: "`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = the named whole (`azabanan` Japan; Christianity); `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} = belonging to its people (`gazabanam` Japanese; `gugugem` Christian); `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} = its flag or symbol (`dazabanal` a Japanese flag; `dugugel` a crucifix); `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} = one thing that bears the name (`dazabanaln`, a ship named Japan).", name: "named-whole-japan" },
        { anchor: "proper-names.md#countries-traditions", says: "A nationality is no special case: a person, quality or thing from that people → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (`zazozon gazabanam.`); `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on `/ɡ/` = a named label instead (style, brand, family name), so `zazozon gazabanan.` is not *Azozon is Japanese*.", name: "nationality-is-no" },
      ],
      accept: [{ text: "azozom", teach: true }, { text: "anam", teach: true }, "zalazun danam vayebel.", { text: "zazozon gazabanam.", teach: true }],
      reject: ["ovemem"],
      differ: [["zazozon gazabanam.", "zazozon gazabanan."]],
    },
    // ---- word-endings.md#named-n-beginner ----
    {
      id: "word.ending.named",
      idKey: "ending:named",
      shape: "word",
      summary: "-n proper name",
      taughtAt: "phonology.md#word-edges",
      slots: [{ endings: ["named"] }],
      status: "allowed",
      cite: [
        { anchor: "word-endings.md#named-n-beginner", quote: "To make a name from a root, end the citation with `-n`." },
        { anchor: "proper-names.md#titled-phrases", quote: "A one-word name, a hyphenated name with mid-word `x`, and each part of a full name still end the content word in `-n`." },
        { anchor: "pronouns.md#special-pronouns", quote: "They take the ordinary role letter for their role in the clause, and in this use they end in `-n`, like a name." },
        { anchor: "proper-names.md#multipart-names", quote: "The given name is the noun, with `-n`, and the family name follows it as a `/ɡ/` word with `-n`: like a brand, a family is a named group the person falls under." },
        { anchor: "proper-names.md#proper-name--n", quote: "The first letter still says the word’s role in the clause; `-n` says you mean the thing that bears that name, not the kind the root describes." },
      ],
      agentText: [
        { anchor: "pronouns.md#special-pronouns", says: "closed roots name people by their part in this conversation; ordinary role letter + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, like a name." },
        { anchor: "word-endings.md#named-n", says: "`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = the word is a name for one particular person or place, not an instance of a kind.", name: "word-is-name" },
        { anchor: "word-endings.md#named-n", says: "Citation = root + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: `azozon` *Azozon*; English keeps the name, not the root's meaning.", name: "citation-root-azozon" },
        { anchor: "proper-names.md#proper-name--n", says: "`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} on any role letter = the thing that bears that name, not the kind the root describes; the first letter still gives the role.", name: "on-any-role" },
        { anchor: "proper-names.md#proper-name--n", says: "`/z/` `/d/` `/b/` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = named entity (person, place, titled work, brand, product line); `/v/` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = named event, rite or titled action (`zahelan vozuyen.` sings Ozuyen vs `zahelan vozuyel.` sings); `/ɡ/` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = named style, brand, family or category (`zebahel gazozon.`); `/w/` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = named scale, grade or criterion on the following adjective; `/h/` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} = named standard, channel or official frame; `/y/` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} always calls (`yalazun.`, a kind as a title `yagayun.`); `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is the designated ending trait (knowing.md#ending-traits), `/y/` + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} the named exception.", name: "named-entity-person" },
        { anchor: "proper-names.md#titled-phrases-hook-join-span", says: "A one-word name, a hyphenated name with mid-word `x`{data-form=form.wordMark.compoundSeam}, and each part of a full name still end the content word in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}." },
        { anchor: "proper-names.md#multipart-names", says: "full name = given name as the noun with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}, then the family name as a `/ɡ/` word with `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} (`zalon golowon vowurol.`): like a brand, a family is a named group the person falls under; the person is one noun in one role." },
      ],
      noTeaching: {
        "proper-names.md#titled-phrases": "The section states in prose that a one-word, a hyphenated and a full name keep `-n`; its examples are titled phrases, and proper-names.md#multipart-names shows those names.",
      },
      accept: [
        { text: "azozon", teach: true },
        { text: "zahelan vozuyen.", teach: true },
        { text: "zuwen vowurol.", teach: true },
        { text: "zalon golowon vowurol.", teach: true },
        "zaloxolowon vowurol.",
      ],
      reject: [],
      differ: [["zahelan vozuyen.", "zahelan vozuyel."]],
      reader: { says: [
        { anchor: "proper-names.md#proper-name--n", says: "Handle = one lexicon root + `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} for an office with a long official title, used like any proper name, first mention included (`zanan vezuyol.` = Anan announces)." },
        { anchor: "proper-names.md#titled-phrases-hook-join-span", says: "Inner words keep their own endings: kind `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, abstract `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, resume `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, and a person or place that is itself a name `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}." },
        { anchor: "proper-names.md#multipart-names", says: "The family itself: `zuvayal golowon`; what it uses takes the *whose* hook (`dohahal om bluvayal golowon`).", name: "family-itself-what" },
        { anchor: "proper-names.md#multipart-names", says: "A nativized loan takes the same four endings as any content word.", name: "nativized-loan-takes" },
      ] },
      choose: [
        { anchor: "proper-names.md#multipart-names", name: "given-name-first", picks: [{ form: "the given name first", when: "most names" }, { form: "the family name first, through `gl-`{data-form=form.roleLetter.adjective+form.wordMark.hosted} (`glolowon zalon`)", when: "your culture names people family first" }] },
        { anchor: "proper-names.md#multipart-names", name: "business-or-product", picks: [{ form: "one `x`{data-form=form.wordMark.compoundSeam} word", when: "a compact label for a business or product" }, { form: "the product's `/ɡ/` name", when: "its maker" }, { form: "a titled phrase or a span", when: "a name with grammar inside" }] },
      ],
    },
    // ---- word-endings.md#greeting: the skeleton of a text ----
    {
      id: "sentence.document.sentence",
      idKey: "body:sentence",
      shape: "placement",
      summary: "a text is one or more sentences",
      placement: { scope: "sentence", positions: [{ name: "sentence", rest: true, min: 1 }] },
      status: "allowed",
      cite: { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
      accept: ["zazozon vowurol.", "zazozon vowurol. zalazun vayebel.", { text: "azozon.", teach: true }],
      reject: [],
    },
    {
      // The period between sentences: no slot field names a punctuation token.
      id: "sentence.document.Period",
      idKey: "body:sentence",
      shape: "placement",
      summary: "sentence end",
      placement: { scope: "sentence", positions: [{ name: "sentence", rest: true, min: 1 }] },
      status: "allowed",
      cite: { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
      accept: ["zazozon vowurol. zalazun vayebel.", { text: "azozon.", teach: true }],
      reject: [],
    },
    {
      // The end of the text: no slot field names it.
      id: "sentence.document.EOF",
      idKey: "body:sentence",
      shape: "placement",
      summary: "end of text",
      placement: { scope: "sentence", positions: [{ name: "sentence", rest: true, min: 1 }] },
      status: "allowed",
      cite: { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
      accept: ["zazozon vowurol.", "zazozon vowurol", { text: "azozon.", teach: true }],
      reject: [],
    },
    {
      id: "sentence.sentence.bodyClause",
      idKey: "body:sentence",
      shape: "placement",
      summary: "body with no turn cluster (implied yal, or the turn's earlier act)",
      placement: { scope: "sentence", positions: [{ name: "body", rest: true, min: 1 }] },
      status: "allowed",
      cite: { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
      noTeaching: {
        "word-endings.md#greeting": "part of the text's skeleton homed on the greeting; a greeting is a fragment with no clause, and a clause is first shown at clause.md#who-acts-and-the-action.",
      },
      accept: ["zazozon vowurol."],
      reject: [],
    },
    {
      // One citation phrase alone, or a run of `/w/` words alone; no slot field says *no role letter*.
      id: "sentence.sentence.fragment",
      shape: "placement",
      summary: "one citation phrase as the whole body (a greeting, a name, a fill answer), or a run of /w/ words alone (a short reply)",
      placement: {
        scope: "sentence",
        positions: [{ choice: [{ name: "citation", min: 1, max: 1 }, { name: "details", slot: { roles: ["nextDescriber"] }, min: 1 }] }],
      },
      reads: { class: "structure", classKey: "body:fragment", classAnchor: "spans.md#asides-th", classNote: "A body with no clause" },
      status: "allowed",
      cite: [
        { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
        { anchor: "proper-names.md#multipart-names", quote: "The citation `alon golowon` has no role letter, so it only names." },
      ],
      agentText: [
        { anchor: "proper-names.md#multipart-names", says: "Citation `alon golowon` has no role letter and only names; `alon golowon.` greets; `yalon golowon.` calls; `zalon golowon.` alone is a sentence, *Alon is an Olowon*." },
      ],
      accept: [{ text: "azozon.", teach: true }, "azozon", { text: "alon golowon.", teach: true }, { text: "alon golowon", teach: true }],
      reject: [],
    },
    {
      id: "sentence.bodyClause.clause",
      idKey: "body:sentence",
      shape: "placement",
      summary: "clause body",
      placement: { scope: "clause", positions: [{ name: "clause", rest: true, min: 1 }] },
      status: "allowed",
      cite: { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
      noTeaching: {
        "word-endings.md#greeting": "part of the text's skeleton homed on the greeting; a greeting is a fragment with no clause, and a clause is first shown at clause.md#who-acts-and-the-action.",
      },
      accept: ["zazozon vowurol."],
      reject: [],
    },
    {
      // A clause, or a stand-in clause join (the stand-in itself is `sentence.clauseItem.standIn`, joins/clauses.ts).
      id: "sentence.clause.clauseItem",
      idKey: "body:sentence",
      shape: "placement",
      summary: "clause, or a stand-in clause join",
      placement: { scope: "clause", positions: [{ name: "item", rest: true, min: 1 }] },
      status: "allowed",
      cite: { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
      noTeaching: {
        "word-endings.md#greeting": "part of the text's skeleton homed on the greeting; a greeting is a fragment with no clause, and a clause is first shown at clause.md#who-acts-and-the-action.",
      },
      accept: ["zazozon vowurol."],
      reject: [],
    },
    {
      id: "sentence.clauseItem.unit",
      idKey: "body:sentence",
      shape: "placement",
      summary: "role-lettered unit in a clause",
      placement: { scope: "clause", positions: [{ name: "unit", rest: true, min: 1 }] },
      status: "allowed",
      cite: { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
      noTeaching: {
        "word-endings.md#greeting": "part of the text's skeleton homed on the greeting; a greeting is a fragment with no clause, and a clause is first shown at clause.md#who-acts-and-the-action.",
      },
      accept: ["zazozon vowurol.", "zalazun dazozoln vayebel."],
      reject: [],
    },
    {
      id: "sentence.unit.subjectCoord",
      idKey: "unit:np",
      shape: "placement",
      summary: "/z/ subject phrase",
      slots: [{ roles: ["subject"] }],
      placement: { scope: "clause", positions: [{ name: "subject", slot: { roles: ["subject"] }, min: 1 }] },
      // The realizer writes the roles before the verb (`before`, src/realize/claim.ts bodyPieces).
      prefer: { preferSlot: "before" },
      status: "allowed",
      cite: { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
      noTeaching: {
        "word-endings.md#greeting": "part of the text's skeleton homed on the greeting; a greeting is a fragment with no subject, and a subject is first shown at clause.md#who-acts-and-the-action.",
      },
      accept: ["zazozon vowurol.", "zazozon zalazun zal vowurol."],
      reject: [],
    },
    {
      // A word with no role letter and what describes it (`glPackageCitation`); the reader maps it to `ending:named`
      // (src/interpret/classes.ts), whose hand anchor is proper-names.md#name-instance--ln.
      id: "sentence.npPackage.Citation",
      shape: "placement",
      summary: "word with no role letter, with what describes it",
      placement: {
        scope: "sentence",
        positions: [
          { name: "citation", min: 1, max: 1 },
          { name: "describer", slot: { roles: ["adjective"] }, min: 0 },
        ],
      },
      reads: { class: "label", classKey: "ending:named", classNote: "Named reference; the term's `named`" },
      status: "allowed",
      cite: [
        { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
        { anchor: "word-endings.md#word-endings", quote: "Outside a sentence (a list, a heading, a dictionary line) you write root + ending, with no first letter for the word’s role in a sentence." },
        { anchor: "word-endings.md#citation-forms", quote: "A citation has no first letter, and in a sentence you add one for the word’s role." },
        { anchor: "word-endings.md#named-n-beginner", quote: "To make a name from a root, end the citation with `-n`." },
      ],
      accept: [{ text: "azozon.", teach: true }, { text: "azozon", teach: true }, "alon golowon."],
      reject: [],
    },
    {
      // greetingHead (src/parse/scope.ts) stays code: a bare left edge, no linker or topic marker, one named citation
      // whose head is not itself a `greeting` reading, and a period after it (with none, at the end of the text, the
      // citation is a label).
      id: "reading.greeting",
      shape: "predicate",
      summary: "a named citation said alone: hello / goodbye",
      predicate: "greetingHead",
      reads: { class: "frame:force", classKey: "reading:greeting", reach: "clause" },
      prefer: { realize: "isGreeting" },
      status: "allowed",
      cite: [
        { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
        { anchor: "word-endings.md#greeting", quote: "Write it exactly as the citation, with no first letter added." },
        { anchor: "word-endings.md#greeting", quote: "**Compare with:** in a list or a heading, the same citation has no period, and there it isn't a greeting or a goodbye." },
        { anchor: "word-endings.md#citation-forms", quote: "A [greeting](#greeting), your own name said as a hello or a goodbye, is the named citation followed by a period (`SELFn.`)." },
      ],
      agentText: [
        { anchor: "word-endings.md#greeting", says: "greeting / simple goodbye = the speaker's own named citation + period, no first letter: `SELFn.`.", name: "greeting-simple-goodbye" },
        { anchor: "word-endings.md#greeting", says: "It names the speaker, not the person greeted: `azozon.` = Azozon saying hello, not hello to Azozon.", name: "it-names-speaker" },
        { anchor: "word-endings.md#greeting", says: "No period (list, heading) → plain citation, not a greeting or goodbye.", name: "no-period-list" },
        { anchor: "word-endings.md#citation-forms", says: "Greeting = named citation + period (`SELFn.`)." },
      ],
      accept: [{ text: "azozon.", teach: true }, "zazozon vowurol. azozon.", "uwen."],
      reject: ["zazozon."],
      reader: { says: [
        { anchor: "word-endings.md#greeting", says: "Said on arriving = hello; on leaving = goodbye.", name: "said-on-arriving" },
        { anchor: "word-endings.md#greeting", says: "In a text, a name's first greeting = its hello, the same name's greeting again = its goodbye, and what follows starts a new conversation.", name: "in-text-name" },
        { anchor: "word-endings.md#greeting", says: "Same form to a stranger or a group (`SELFn.` to a group = *hi, all*).", name: "same-form-to" },
      ] },
    },
    {
      // `-n` with no role letter or `/y/` is the greeting lex reading (classify.ts); the construction is homed on
      // conversation-length.md, the class row here.
      id: "word.reading.greeting",
      shape: "word",
      summary: "conversation-length bid",
      reader: {
        prompt: "A name joined to `-presence`, `-minutes`, `-ask`, or `-passing` is a hello (`SELF-…`) or a call (`y-X-…`) that also says how long the speaker can talk: `-presence` = I have time, we can stay; `-minutes` = I have a few minutes; `-ask` = I have one question or comment; `-passing` = just saying hi, not starting a talk. At a goodbye: leaving soon, about to leave, leaving now. It is the speaker's own time, a statement, never a question to the other person.",
        says: [
          { anchor: "conversation-length.md#conversation-length", says: "The four follow the size series (label-seams#size-series), most time at `a`{data-form=form.vowelSeries.open}, none at `u`{data-form=form.vowelSeries.close}." },
        ],
      },
      taughtAt: "conversation-length.md#conversation-length",
      slots: [{ endings: ["named"] }],
      reads: { class: "frame:force", classKey: "lexReading:greeting" },
      status: "allowed",
      cite: [
        { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
        { anchor: "conversation-length.md#conversation-length", quote: "A name with this vowel is a **bid**: your offer of how much time you have." },
      ],
      agentText: [
        { anchor: "conversation-length.md#conversation-length", says: "`-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} is still the named ending; without the vowel, `SELFn.` is the basic hello." },
      ],
      accept: [{ text: "azozon.", teach: true }, "alahexon.", { text: "aloxon golowon.", teach: true }],
      reject: [],
    },
    // ---- word-endings.md#citation-forms ----
    {
      // A word with no role letter: no slot field states the absence of one, so the slot is `{}`, as `token.content`'s is.
      id: "token.citationFallback",
      idKey: "lexReading:ordinary",
      shape: "word",
      summary: "word with no role letter: names, filling no slot",
      taughtAt: "phonology.md#word-edges",
      slots: [{}],
      status: "allowed",
      cite: [
        { anchor: "word-endings.md#citation-forms", quote: "A citation has no first letter, and in a sentence you add one for the word’s role." },
      ],
      agentText: [
        { anchor: "word-endings.md#citation-forms", says: "citation = lowercase root + ending, no first letter: `azozol`, `azozom`, `azozon` (a name is lowercase too)." },
      ],
      accept: [{ text: "azozol", teach: true }, { text: "azozom", teach: true }, { text: "azozon.", teach: true }],
      reject: [],
    },
    // ---- proper-names.md#name-instance--ln ----
    {
      id: "word.ending.nameInstance",
      shape: "word",
      summary: "-ln one thing the name applies to",
      slots: [{ endings: ["nameInstance"], roles: ["subject", "object", "extraNoun", "joiner", "act"] }],
      reads: {
        class: "label",
        classKey: "ending:nameInstance",
        classNote: "One thing the name applies to. On `/x/` a topic word (`unit:linker`), introduced and resumed as an `-l` topic (`topic.md#topic`); on `/y/` a call (`edge:vocative`) to one bearer of the name (`speech-moves.md#vocative`)",
      },
      status: "allowed",
      cite: [
        { anchor: "proper-names.md#name-instance--ln", quote: "End the word in `-ln` instead of `-n`, on `/z/`, `/d/`, or `/b/`, or on `/x/` and `/y/` (the last two examples of this section)." },
        { anchor: "proper-names.md#name-instance--ln", quote: "It ends in `n`, so it calls like any name on `/y/`; only `-l` and `-m` under `/y/` give a reaction." },
        { anchor: "proper-names.md#proper-name--n", quote: "A brand, a product line, a work, or a yearly event counts as one named thing, even though it has many units, copies, or runnings. To mean one of those, use `-ln`." },
      ],
      agentText: [
        { anchor: "proper-names.md#proper-name--n", says: "A brand, product line, work or yearly event = one named thing despite many units, copies or runnings; one of those → `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance}." },
        { anchor: "proper-names.md#name-instance--ln", says: "A new mention like `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}; the `n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} says which name it falls under.", name: "new-mention-like" },
        { anchor: "proper-names.md#name-instance--ln", says: "`zalazun dazozon vayebel.` (sees Azozon) vs `zalazun dazozoln vayebel.` (sees an Azozon: one bed of that brand, no separate word for *bed*).", name: "sees-azozon-vs" },
        { anchor: "proper-names.md#name-instance--ln", says: "`-x`{data-form=form.pluralMark.plural} after `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} = a set of them (`zalazun dazozolnx vayebel.` = Alazun sees some Azozons); on a full name `zaloln golowon`.", name: "after-set-of" },
        { anchor: "proper-names.md#name-instance--ln", says: "`zazozoln vuzuvem.` = there is an Azozon; a later `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume (`dazozor`) = that same one, not the brand.", name: "there-is-azozon" },
        { anchor: "proper-names.md#name-instance--ln", says: "`/x/` + `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} = topic, one thing the name applies to (`xazozoln zalazun dazozor vayebel.`).", name: "topic-one-thing" },
        { anchor: "proper-names.md#name-instance--ln", says: "`/y/` + `-ln`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.nameInstance} calls one bearer (`yazozoln.`); only `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} and `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} under `/y/` give a reaction.", name: "calls-one-bearer" },
      ],
      noTeaching: {
        "proper-names.md#proper-name--n": "The section only points ahead to `-ln` for one of a named thing; its examples are `-n` words, and proper-names.md#name-instance--ln shows `-ln`.",
      },
      accept: [
        { text: "zalazun dazozoln vayebel.", teach: true },
        { text: "zalazun dozuyeln vayebel.", teach: true },
        { text: "zalazun dazozolnx vayebel.", teach: true },
        "zaloln golowon vowurol.",
        { text: "xazozoln zalazun dazozor vayebel.", teach: true },
        { text: "zazozoln vuzuvem.", teach: true },
        { text: "yazozoln.", teach: true },
      ],
      reject: [],
      differ: [["zalazun dazozon vayebel.", "zalazun dazozoln vayebel."]],
      reader: { says: [
        { anchor: "proper-names.md#name-instance--ln", says: "One of a brand or product line = one unit; of a work = one copy or one performance (`dozuyeln`); of a yearly event = one running; of a person = someone with that name." },
      ] },
    },
    {
      // The hand entry of unassigned-reserved.md § Name instances (`-ln`).
      id: "reserved.nameInstanceSlot",
      shape: "word",
      rejection: "nameInstanceSlot",
      slotsList: "rejected",
      slots: [{ endings: ["nameInstance"], roles: ["adjective", "verb", "adverb", "nextDescriber", "stance"] }],
      status: "open",
      note: "**-ln** names one thing that fills a role, and these slots take no participant",
      advice: "Put the `-ln` word on `/z/`, `/d/` or `/b/`, or use `-n` on `/ɡ/` to put a noun in the brand (`zebahel gazozon`).",
      cite: [{ anchor: "proper-names.md#name-instance--ln", quote: "Of the role letters, `-ln` goes only on `/z/`, `/d/`, `/b/`, `/x/` and `/y/`, never on `/ɡ/`, `/v/`, `/h/`, `/w/` or `/th/`." }],
      agentText: [
        { anchor: "proper-names.md#name-instance--ln", says: "Near misses: `gazozon` after a noun puts it in the brand (`zebahel gazozon`); `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} on the root = the root's own sense (`dazozol` a swan)." },
      ],
      accept: ["zebahel gazozon vowurol."],
      reject: ["gazozoln", "vazozoln", "hazozoln", "wazozoln", "thazozoln"],
    },
    {
      // `-ln` on a join series (`daln`, `zaeln`): the word grammar reads it as a join word with the name ending, so
      // that this row (`enforceWord`, src/parse/enforce-word.ts, before the name-instance letters) gives it an id.
      id: "reserved.joinNameInstance",
      shape: "word",
      rejection: "joinNameInstance",
      slotsList: "rejected",
      slots: [{ roles: ["subject", "object", "extraNoun", "verb", "joiner", "adjective", "adverb", "nextDescriber", "stance", "act"], set: "parser.JOIN_SERIES", endings: ["nameInstance"] }],
      status: "open",
      note: "**-ln** names one thing a name applies to. A join word closes a list or stands for a member of one, and as a name it takes `-n` and names the whole list (`dan`), so it has no one thing for `-ln` to pick.",
      advice: "Put `-ln` on the noun that names the thing (`dazozoln`); a join word ends in `-l`, `-m`, `-n` or `-r` (`dal`).",
      message: "-ln goes on a noun, one thing a name applies to (`dazozoln`); a join word takes no -ln, it ends in -l, -m, -n or -r (`dal`)",
      cite: { anchor: "proper-names.md#name-instance--ln", quote: "End the word in `-ln` instead of `-n`, on `/z/`, `/d/`, or `/b/`, or on `/x/` and `/y/` (the last two examples of this section)." },
      accept: [],
      reject: ["daln", "zaeln", "haln", "thuoln", "zazozon vowurol daln.", "zazozon waeln guzemel."],
    },
    // ---- endings whose letters the word has no reading for (`enforceEndingLetters`, src/parse/enforce-word.ts) ----
    // The parser read these words without the letters. Both rows run last in `enforceWord`, so a word with a rule of its
    // own (a tag, a sake word, `/v/` ability) is refused by that rule. The third of the kind is a number's
    // (`number.reserved.markAndEnding`, numbers/markers.ts), and the fourth a linker's (`reserved.pluralLinkerAgain`,
    // plurality.ts).
    {
      id: "reserved.standInEnding",
      shape: "word",
      rejection: "standInEnding",
      slotsList: "rejected",
      slots: [{ family: ["content", "number", "x"], endings: ["standInNamed"] }],
      status: "open",
      note: "`-rn` on a word with a root or a number: on a stand-in it names the kind of content the next sentence is (`varn` *states that*), and a root or a number says nothing of a next sentence.",
      advice: "Take out one of the two letters: `zodozen` (a name) or `zodozer` (the dog again) for `zodozern`.",
      message: "-rn is a stand-in's ending (`darn`, `vorn`); a word with a root, or a number, ends in one of its two letters",
      cite: { anchor: "stand-in-roles.md#speech-act-verbs", quote: "Only a stand-in takes it, so `zodozern` and `gragern` are not words." },
      agentText: [
        { anchor: "stand-in-roles.md#speech-act-verbs", says: "Only a stand-in takes `-rn`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInNamed}; `zodozern` and `gragern` are not words.", name: "only-a-stand-in" },
      ],
      accept: ["zazozon varn zalazun vehohel.", "zodozer vowurol.", "zodozen vowurol."],
      reject: ["zodozern vowurol.", "zazozorn vowurol.", "zuwern vowurol.", "zazozon vozuyern.", "zazozon vozuyexarn.", "zazozon gelazern.", "zazozon hewern vowurol.", "zodozel gragern vowurol.", "zanaxalazurn vowurol.", "zodozernx vowurol.", "odozern."],
    },
    {
      // The word grammar reads `-rl` / `-rm` on a content word or a compound as `-r` pinned to a sense (`readResumeSense`,
      // src/forms/word.ts), so a closed overlay word with a pin is one on `-r`: no slot field reads the pin.
      id: "reserved.pinnedEnding",
      shape: "word",
      rejection: "pinnedEnding",
      predicate: "pinsNoSense",
      slots: [{ family: ["content"], reading: ["overlay"] }, { family: ["number", "x"], endings: ["standInLocked", "standInOpen"] }],
      status: "open",
      note: "`-rl` / `-rm` on a word that resumes no root: a pin says which sense of an earlier word you mean, and a word whose `-r` has a meaning of its own (`thagor`), a number, or a word built with `x` other than a compound has no two senses to pick from.",
      advice: "Take out one of the two letters: `thomar` or `thomal` for `thomarl`.",
      message: "-rl / -rm pins one sense of an earlier content word or compound (`zodozerl`), or ends a stand-in (`darl`); this word has no two senses, so it ends in one letter",
      cite: [
        { anchor: "resume-sense.md#resume-sense", quote: "Only a content word or a compound takes `-rl` / `-rm`; a name has no sense to pin." },
        { anchor: "resume-sense.md#resume-sense", quote: "They have no earlier word to pin, so `thagorl` is not a word." },
      ],
      agentText: [
        { anchor: "resume-sense.md#resume-sense", says: "A word whose `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} has a meaning of its own (`thagor`) takes no pin: `thagorl` is not a word.", name: "own-meaning-no-pin" },
      ],
      accept: ["zodozel vowurol. zodozerl vayebel.", "zazozon thomar vowurol.", "zazozon thagor vowurol."],
      reject: ["zazozon thomarl vowurol.", "zazozon thomarm vowurol.", "zazozon thagorl vowurol.", "zodozel growubarl vowurol.", "zazozon vozuyexarl.", "alazuxerl.", "zalazun theyomazozorl vudurul."],
    },
  ],
  prose: {
    judged: ["word-endings.md", "proper-names.md", "place-name-roots.md"],
    noise: [
      { anchor: "word-endings.md#citation-forms", quote: "Its English is the bare sense, with no *a* or *the* in front: *swan*, *grace*, *Azozon*.", why: "English translation advice" },
      { anchor: "word-endings.md#beginner-practice", quote: "Every answer is a citation (no first letter).", why: "practice instructions" },
      { anchor: "proper-names.md#proper-names-and-titled-phrases", quote: "This page puts the name ending from Beginner on every role letter, for titles, brands, and named events.", why: "a page overview" },
      { anchor: "proper-names.md#titled-phrases-hook-join-span", quote: "A span is named at its fence, the `@` mark; a span exists only in writing, and aloud you say its marks as words.", why: "writing against speech, no rule of the parse" },
      { anchor: "proper-names.md#multipart-names", quote: "Put the family name first, as a [`gl-` adjective](/left-bound-adjectives) before the given name (`glolowon zalon`), only when your culture names people family first.", why: "usage advice: both orders parse" },
      { anchor: "proper-names.md#multipart-names", quote: "A family name is an adjective, and the only noun that completes an adjective is a [`bl-` word](/clause#extra-nouns), the second person or thing of a relation word, right after it.", why: "restates clause.md#extra-nouns, whose family owns the rule" },
    ],
    pending: [
      { anchor: "proper-names.md#proper-name--n", quote: "On `/y/`, a word that ends in `-n` always calls: `yalazun.` calls Alazun, and `yagayun.` calls someone by the title *Guard*.", why: "the call is speech-moves.md's vocative, which no row states yet" },
      { anchor: "place-name-roots.md#place-name-roots", quote: "A name with no cluster is at least seven letters and ends in `n` plus its last vowel, so `azabana`, from *Japan*, ends in `na`.", why: "a root-shape rule (`convert-word`); no field states a root's shape" },
    ],
  },
  claimedPages: ["word-endings.md"],
  claims: [
    { cite: { anchor: "word-endings.md#abstract-m", quote: "A root with no published abstract has no `-m` word at all." }, untestable: "That such a root has no `-m` word: the dictionary refuses the word, as it does one on a root that it lacks, and gives no rejection id that a claim could name." },
    { cite: { anchor: "word-endings.md#abstract-m", quote: "`oveme`, the face root, gives `ovemel` *face* and nothing on `-m`: that form is no more a word than one built on a root the lexicon doesn't have." }, works: "… gelazem.", fill: [{ roles: ["subject"], root: "oveme", endings: ["concrete"], plural: false }] },
    { cite: { anchor: "word-endings.md#abstract-m", quote: "`oveme`, the face root, gives `ovemel` *face* and nothing on `-m`: that form is no more a word than one built on a root the lexicon doesn't have." }, untestable: "That the `-m` form is no word: the dictionary refuses it, as it does a word on a root that it lacks, and gives no rejection id that a claim could name." },
    { cite: { anchor: "word-endings.md#greeting", quote: "Since the greeting doesn't name the other person, it works the same for a stranger whose name you don't know and for a whole room: `SELFn.` said to a group is *hi, all*." }, untestable: "Whether a greeting is said to a stranger, a friend or a room is no part of the text." },
    { cite: { anchor: "proper-names.md#name-instance--ln", quote: "It ends in `n`, so it calls like any name on `/y/`; only `-l` and `-m` under `/y/` give a reaction." }, works: "… zalazun vezuyol.", fill: [{ group: "nameInstance", as: "act" }, { group: "name", as: "act" }] },
    { cite: { anchor: "proper-names.md#name-instance--ln", quote: "It ends in `n`, so it calls like any name on `/y/`; only `-l` and `-m` under `/y/` give a reaction." }, refused: "…x zalazun vezuyol.", by: "pluralInterjection", fill: [{ group: "noun", as: "act", only: [{ said: "only `-l` and `-m` under `/y/` give a reaction", endings: ["concrete", "abstract"] }] }] },
    { cite: { anchor: "proper-names.md#name-instance--ln", quote: "It ends in `n`, so it calls like any name on `/y/`; only `-l` and `-m` under `/y/` give a reaction." }, works: "…x zalazun vezuyol.", fill: [{ group: "name", as: "act" }] },
    { cite: { anchor: "proper-names.md#titled-phrases-hook-join-span", quote: "Change the hook’s ending to `-n`, and the same words are a name:" }, worksIn: "zazozon dedudal el … vayebel.", soWorksIn: "zazozon dedudal en … vayebel.", fill: [{ group: "noun", as: "object" }] },
    { cite: { anchor: "proper-names.md#multipart-names", quote: "A [call](/speech-moves#vocative) takes the family name the same way (`yalon golowon.` *Alon Olowon!*)." }, worksIn: "zalon … vezuyol.", soWorksIn: "yalon ….", fill: [{ group: "name", as: "adjective" }, { roles: ["adjective"], root: "olowo", endings: ["named"], plural: false, notGl: true }] },
    { cite: { anchor: "proper-names.md#multipart-names", quote: "A [call](/speech-moves#vocative) takes the family name the same way (`yalon golowon.` *Alon Olowon!*)." }, works: "… golowon.", fill: [{ group: "name", as: "act" }] },
  ],
  summaries: {
    texts: [
      { anchor: "word-endings.md#named-n", says: "Most roots can be a name, including the reader's own (name helper or lexicon).", name: "most-roots-can", kind: "noise", about: "remark", why: "a pointer to the name helper and the lexicon; it names no root that cannot be a name" },
      { anchor: "word-endings.md#citation-forms", says: "English for a citation = the bare sense, no article: *swan*, *grace*, *Azozon*.", name: "english-for-citation", kind: "noise", about: "remark", why: "English translation advice" },
      { anchor: "proper-names.md#multipart-names", says: "A dictionary compound is one stem with no mid-word `x`{data-form=form.wordMark.compoundSeam} (`zebahehal`).", kind: "pending", why: "a dictionary word is a lexicon row (`tables.compounds`); no field states one" },
    ],
    order: [
      { anchor: "phonology.md#vowels", order: ["sound sound.vowelLetters", "sound sound.oppositeVowels", "sound sound.undoVowel", "sound sound.vowelPitch", "sound sound.orderSeries", "sound sound.vowelPair", "sound sound.trustSound", "sound sound.feelingLouder"] },
      { anchor: "phonology.md#consonants", order: ["sound sound.consonantLetters", "sound sound.voicedPairs", "sound sound.preferVoiced", "sound sound.oneSound", "sound sound.xLetter", "sound sound.yLetter", "sound sound.thLetter"] },
      { anchor: "phonology.md#word-edges", order: ["word.family.content", "sound sound.syllableStart", "sound sound.wordClose"] },
      { anchor: "phonology.md#rhythm-and-stress", order: ["sound sound.evenSyllables", "sound sound.firstStress", "sound sound.stressLoudness", "sound sound.wordBoundary", "sound sound.holdEnding"] },
      { anchor: "phonology.md#thinking-sounds", order: ["sound sound.pauseSounds", "sound sound.pauseThinking", "sound sound.pauseWord", "sound sound.neverHoldU"] },
      { anchor: "word-endings.md#concrete-l", order: ["word.ending.concrete#first-mention-of", "word.ending.concrete#citation-root-swan"] },
      { anchor: "word-endings.md#abstract-m", order: ["word.ending.abstract#first-mention-of", "word.ending.abstract#many-roots-have", "word.ending.abstract#root-with-no", "word.ending.abstract#same-root-last"] },
      { anchor: "word-endings.md#named-n", order: ["word.ending.named#word-is-name", "word.ending.named#citation-root-azozon", "word.family.content#three-endings-one", "word.family.content#content-scale-these", "noise#most-roots-can"] },
      { anchor: "word-endings.md#greeting", order: ["reading.greeting#greeting-simple-goodbye", "reader reading.greeting#said-on-arriving", "reader reading.greeting#in-text-name", "reading.greeting#it-names-speaker", "reader reading.greeting#same-form-to", "reading.greeting#no-period-list"] },
      { anchor: "word-endings.md#citation-forms", order: ["token.citationFallback", "noise#english-for-citation", "citationInClause (src/grammar/questions/core.ts)", "reading.greeting"] },
      { anchor: "letter-names.md#letter-names", order: ["sound sound.spellAloud", "sound sound.nameShape", "sound sound.nameList", "sound sound.nameShort", "number.code (src/grammar/numbers/markers.ts)", "sound sound.alphabetOrder", "sound sound.digitNames", "sound sound.nameInClause"] },
      { anchor: "letter-names.md#vowel-pitch-practice", order: ["sound sound.pitchDrill", "sound sound.drillPatterns"] },
      { anchor: "phonotactics.md#phonotactics-word-shape", order: ["word.family.content#content-word-one", "word.family.content#edge-table-every", "sound sound.rootShape", "sound sound.onePronunciation", "sound sound.vowelStack", "sound sound.stackPitch", "token.linker (src/grammar/speech/turns.ts)"] },
      { anchor: "phonotactics.md#number-word-exception", order: ["word.family.number (src/grammar/numbers/core.ts)", "number.marker.scalarPos (src/grammar/numbers/core.ts)", "number.marker.ordinalEnd (src/grammar/numbers/roles.ts)", "number.code (src/grammar/numbers/markers.ts)", "sound sound.codeNoRoot", "sound sound.codeBreak"] },
      { anchor: "phonotactics.md#syllabic-l", order: ["word.bl (src/grammar/clause/core.ts)", "sound sound.blVowel", "sound sound.syllabicL", "sound sound.syllabicNoClose", "sound sound.syllabicHeld"] },
      { anchor: "place-name-roots.md#place-name-roots", order: ["root place", "root placeCluster", "root placeLength", "word.family.content", "root placeOther"] },
      { anchor: "proper-names.md#proper-name--n", order: ["word.ending.named#on-any-role", "word.ending.named#named-entity-person", "reader word.ending.named", "word.ending.nameInstance"] },
      { anchor: "proper-names.md#name-instance--ln", order: ["nameInstanceSlot", "word.ending.nameInstance#new-mention-like", "word.ending.nameInstance#sees-azozon-vs", "reader word.ending.nameInstance", "word.ending.nameInstance#after-set-of", "word.ending.nameInstance#there-is-azozon", "span.mark.^@ (src/grammar/spans/words.ts)", "word.ending.nameInstance#topic-one-thing", "word.ending.nameInstance#calls-one-bearer", "reserved.nameInstanceSlot"] },
      { anchor: "proper-names.md#countries-traditions", order: ["word.family.content#country-and-tradition", "word.family.content#country-root-or", "word.ending.abstract#named-whole-japan", "word.ending.abstract#nationality-is-no"] },
      { anchor: "proper-names.md#titled-phrases-hook-join-span", order: ["reading.namedList#name-of-several (src/grammar/joins/structure.ts)", "reader word.ending.named", "sentence.hookUnit.ExtraNoun (src/grammar/hooks/core.ts)", "reading.namedList#join-on-join (src/grammar/joins/structure.ts)", "span.mark.@ (src/grammar/spans/core.ts)", "word.ending.named"] },
      { anchor: "proper-names.md#multipart-names", order: ["word.ending.named", "choose word.ending.named#given-name-first", "resolve.content.bound (src/grammar/pronouns/resume.ts)", "sentence.sentence.fragment", "reader word.ending.named#family-itself-what", "sentence.npPackage.B (src/grammar/clause/core.ts)", "join.series (src/grammar/joins/lists.ts)", "word.xFamily.compound (src/grammar/compounds.ts)", "choose word.ending.named#business-or-product", "reader word.ending.named#nativized-loan-takes", "pending"] },
      { anchor: "singability.md#word-shapes-that-are-easy-to-sing", order: ["sound sound.singableShape", "word.gl (src/grammar/clause/modifiers.ts)"] },
      { anchor: "singability.md#vowel-pitch-values", order: ["sound sound.pitchSteps", "sound sound.matchSteps", "sound sound.pentatonic", "sound sound.pitchIntervals", "sound sound.pitchHelps", "sound sound.pitchDrift", "sound sound.whisper", "sound sound.syllabicPitch"] },
      { anchor: "singability.md#never-quiet", order: ["sound sound.neverQuiet"] },
      { anchor: "singability.md#voice-and-certainty", order: ["sound sound.wordsCarry", "force.and (src/grammar/speech/turns.ts)", "sound sound.pitchCarries", "sound sound.unwrittenRise", "sound sound.listenWords"] },
      { anchor: "singability.md#speech-edges", order: ["sound sound.edgesByTime", "sound sound.edgeWords", "sound sound.silentEdges", "sound sound.breakAndRest", "sound sound.periodRest", "sound sound.islandBreak", "sound sound.edgeTable", "joinlessRun (src/grammar/joins/lists.ts)", "sound sound.songEdges"] },
      { anchor: "singability.md#audible-start", order: ["sound sound.missedRest", "force.and (src/grammar/speech/turns.ts)"] },
      { anchor: "singability.md#one-note", order: ["sound sound.oneNote", "sound sound.songPitch", "sound sound.songMarks"] },
    ],
  },
} satisfies GrammarFile;
