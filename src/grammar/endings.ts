// The rows of word-endings.md, proper-names.md and place-name-roots.md (the endings family): what the engines do
// today (filled in P2 of grammar-tables-clause).
//
// `word.ending.m` and `word.ending.ln` are members of `parser.WORD_ENDING_CONSTRUCTIONS`, but each carries its own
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
      letters: ["z", "d", "b", "x", "y"],
      endings: ["ln"],
      message: "-ln (span ^@) is one thing a name applies to: it fills /z/ /d/ /b/, sets the topic on /x/, calls on /y/, or stands as a citation, never on /ɡ/ /v/ /h/ /w/ /th/, and never on a pronoun root or a `gl-` word (`glolowon zaloln`)",
      cite: [
        { anchor: "proper-names.md#name-instance--ln", quote: "End the word in `-ln` instead of `-n`, on `/z/`, `/d/`, or `/b/`, or on `/x/` and `/y/` (the last two examples of this section)." },
        { anchor: "proper-names.md#name-instance--ln", quote: "It never goes on a [special pronoun](/pronouns#special-pronouns) either: `uwe` names the speaker by their part in this conversation, not by a name, so `zuweln` is not a word." },
        { anchor: "proper-names.md#name-instance--ln", quote: "The same holds with the family name first (`glolowon zaloln`): `-ln` never goes on a `gl-` word." },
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
      slots: [{}],
      reads: { class: "structure", classKey: "wordFamily:content", classAnchor: "phonology.md#word-edges", classNote: "Read by its `lexReading`" },
      status: "allowed",
      cite: { anchor: "word-endings.md#word-endings", quote: "A content word’s last letter tells the listener how to take its meaning: a new ordinary kind, the root’s abstract sense, or a name." },
      accept: [{ text: "azozol", teach: true }, { text: "azozom", teach: true }, { text: "azozon", teach: true }, "zalazun danal vayebel."],
      reject: [],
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
      id: "word.ending.l",
      shape: "word",
      summary: "-l concrete / literal",
      taughtAt: "phonology.md#word-edges",
      slots: [{ endings: ["l"] }],
      reads: { class: "label", classKey: "ending:l", classAnchor: "phonology.md#word-edges" },
      status: "allowed",
      cite: { anchor: "word-endings.md#concrete-l", quote: "To mention that kind of thing for the first time, end the citation with `-l`." },
      accept: [{ text: "azozol", teach: true }, "anal", "zalazun danal vayebel."],
      reject: [],
    },
    // ---- word-endings.md#abstract-m ----
    {
      id: "word.ending.m",
      shape: "word",
      summary: "-m abstract / metaphor",
      slots: [{ endings: ["m"] }],
      reads: { class: "label", classKey: "ending:m" },
      status: "allowed",
      cite: [
        { anchor: "word-endings.md#abstract-m", quote: "When you introduce that sense for the first time, end the citation with `-m`, and the word means the idea instead of the picture." },
        // The lexicon check refuses `ovemem` (UnknownWordError, no rejection id): `oveme` has no published abstract.
        { anchor: "word-endings.md#abstract-m", quote: "A root with no published abstract has no `-m` word at all." },
        { anchor: "word-endings.md#abstract-m", quote: "`oveme`, the face root, gives `ovemel` *face* and nothing on `-m`: that form is no more a word than one built on a root the lexicon doesn't have." },
      ],
      accept: [{ text: "azozom", teach: true }, { text: "anam", teach: true }, "zalazun danam vayebel."],
      reject: ["ovemem"],
    },
    // ---- word-endings.md#named-n-beginner ----
    {
      id: "word.ending.n",
      idKey: "ending:n",
      shape: "word",
      summary: "-n proper name",
      taughtAt: "phonology.md#word-edges",
      slots: [{ endings: ["n"] }],
      status: "allowed",
      cite: { anchor: "word-endings.md#named-n-beginner", quote: "To make a name from a root, end the citation with `-n`." },
      accept: [{ text: "azozon", teach: true }, "zahelan vozuyen."],
      reject: [],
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
        positions: [{ choice: [{ name: "citation", min: 1, max: 1 }, { name: "details", slot: { letters: ["w"] }, min: 1 }] }],
      },
      reads: { class: "structure", classKey: "body:fragment", classAnchor: "spans.md#asides-th", classNote: "A body with no clause" },
      status: "allowed",
      cite: [
        { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
        { anchor: "proper-names.md#multipart-names", quote: "The citation `alon golowon` has no role letter, so it only names." },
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
      id: "sentence.unit.zCoord",
      idKey: "unit:np",
      shape: "placement",
      summary: "/z/ subject phrase",
      slots: [{ letters: ["z"] }],
      placement: { scope: "clause", positions: [{ name: "subject", slot: { letters: ["z"] }, min: 1 }] },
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
      // A word with no role letter and what describes it (`glPackageCitation`); the reader maps it to `ending:n`
      // (src/interpret/classes.ts), whose hand anchor is proper-names.md#name-instance--ln.
      id: "sentence.npPackage.Citation",
      shape: "placement",
      summary: "word with no role letter, with what describes it",
      taughtAt: "word-endings.md#greeting",
      placement: {
        scope: "sentence",
        positions: [
          { name: "citation", min: 1, max: 1 },
          { name: "describer", slot: { letters: ["g"] }, min: 0 },
        ],
      },
      reads: { class: "label", classKey: "ending:n", classNote: "Named reference; the term's `named`" },
      status: "allowed",
      cite: [
        { anchor: "proper-names.md#name-instance--ln", quote: "With `-n`, Alazun sees the named one:" },
        { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
        { anchor: "word-endings.md#word-endings", quote: "Outside a sentence (a list, a heading, a dictionary line) you write root + ending, with no first letter for the word’s role in a sentence." },
        { anchor: "word-endings.md#citation-forms", quote: "A citation has no first letter, and in a sentence you add one for the word’s role." },
      ],
      noTeaching: {
        "proper-names.md#name-instance--ln": "Every sentence of the section gives its name a role letter; a name standing alone with none is a cited word, not a sentence a learner says here.",
      },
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
      ],
      accept: [{ text: "azozon.", teach: true }, "zazozon vowurol. azozon.", "uwen."],
      reject: ["zazozon."],
    },
    {
      // `-n` with no role letter or `/y/` is the greeting lex reading (classify.ts); the construction is homed on
      // conversation-length.md, the class row here.
      id: "word.reading.greeting",
      shape: "word",
      summary: "conversation-length bid",
      reader: "A name joined to `-presence`, `-minutes`, `-ask`, or `-passing` is a hello (`SELF-…`) or a call (`y-X-…`) that also says how long the speaker can talk: `-presence` = I have time, we can stay; `-minutes` = I have a few minutes; `-ask` = I have one question or comment; `-passing` = just saying hi, not starting a talk. At a goodbye: leaving soon, about to leave, leaving now. It is the speaker's own time, a statement, never a question to the other person.",
      taughtAt: "conversation-length.md#conversation-length",
      slots: [{ endings: ["n"] }],
      reads: { class: "frame:force", classKey: "lexReading:greeting" },
      status: "allowed",
      cite: [
        { anchor: "word-endings.md#greeting", quote: "To say hello or a simple goodbye, say your own name: your named citation, followed by a period." },
        { anchor: "conversation-length.md#conversation-length", quote: "A name with this vowel is a **bid**: your offer of how much time you have." },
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
      cite: { anchor: "word-endings.md#citation-forms", quote: "A citation has no first letter, and in a sentence you add one for the word’s role." },
      accept: [{ text: "azozol", teach: true }, { text: "azozom", teach: true }, { text: "azozon.", teach: true }],
      reject: [],
    },
    // ---- proper-names.md#name-instance--ln ----
    {
      id: "word.ending.ln",
      shape: "word",
      summary: "-ln one thing the name applies to",
      slots: [{ endings: ["ln"], letters: ["z", "d", "b", "x", "y"] }],
      reads: {
        class: "label",
        classKey: "ending:ln",
        classNote: "One thing the name applies to. On `/x/` a topic word (`unit:linker`), introduced and resumed as an `-l` topic (`topic.md#topic`); on `/y/` a call (`edge:vocative`) to one bearer of the name (`speech-moves.md#vocative`)",
      },
      status: "allowed",
      cite: [
        { anchor: "proper-names.md#name-instance--ln", quote: "End the word in `-ln` instead of `-n`, on `/z/`, `/d/`, or `/b/`, or on `/x/` and `/y/` (the last two examples of this section)." },
        { anchor: "proper-names.md#name-instance--ln", quote: "It ends in `n`, so it calls like any `/y/` word on `-n`; only `-l` and `-m` under `/y/` give a reaction." },
      ],
      accept: [
        { text: "zalazun dazozoln vayebel.", teach: true },
        { text: "zalazun dozuyeln vayebel.", teach: true },
        { text: "zalazun dazozolnx vayebel.", teach: true },
        "zaloln golowon vowurol.",
        { text: "xazozoln zalazun dazozor vayebel.", teach: true },
        { text: "zazozoln vuzuvem.", teach: true },
        { text: "yazozoln.", teach: true },
        "azozoln.",
      ],
      reject: [],
    },
    {
      // The hand entry of unassigned-reserved.md § Name instances (`-ln`).
      id: "reserved.nameInstanceSlot",
      shape: "word",
      rejection: "nameInstanceSlot",
      slotsList: "rejected",
      slots: [{ endings: ["ln"], letters: ["g", "v", "h", "w", "th"] }],
      status: "open",
      note: "**-ln** names one thing that fills a role, and these slots take no participant",
      advice: "Put the `-ln` word on `/z/`, `/d/` or `/b/`, or use `-n` on `/ɡ/` to put a noun in the brand (`zebahel gazozon`).",
      cite: { anchor: "proper-names.md#name-instance--ln", quote: "Of the role letters, `-ln` goes only on `/z/`, `/d/`, `/b/`, `/x/` and `/y/`, never on `/ɡ/`, `/v/`, `/h/`, `/w/` or `/th/`." },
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
      slots: [{ letters: ["z", "d", "b", "v", "x", "g", "h", "w", "th", "y"], set: "parser.JOIN_SERIES", endings: ["ln"] }],
      status: "open",
      note: "**-ln** names one thing a name applies to, and a join word names no thing: it closes a list or stands for a member of one.",
      advice: "Put `-ln` on the noun that names the thing (`dazozoln`); a join word ends in `-l`, `-m`, `-n` or `-r` (`dal`).",
      message: "-ln goes on a noun, one thing a name applies to (`dazozoln`); a join word takes no -ln, it ends in -l, -m, -n or -r (`dal`)",
      cite: { anchor: "proper-names.md#name-instance--ln", quote: "End the word in `-ln` instead of `-n`, on `/z/`, `/d/`, or `/b/`, or on `/x/` and `/y/` (the last two examples of this section)." },
      accept: [],
      reject: ["daln", "zaeln", "haln", "thuoln", "zazozon vowurol daln.", "zazozon waeln guzemel."],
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
} satisfies GrammarFile;
