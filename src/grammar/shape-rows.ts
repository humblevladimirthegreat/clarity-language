// The shape rows of the word grammar (shape-rows.md#shape-rows): each alternative of the 59 rules of
// src/forms/word.peggy that state a word's shape or its number body, as a row in the shape terms, in the rule's order.
// Two choices whose order matters are rules of their own: `PlainRoot` (a cluster root before a plain one) and
// `CitedCompound` (citation's compounds). A `shape` part names a rule of these rows, or a rule that stays hand-written
// (src/forms/word-shape-fns.ts): a span's payload, a hook compound, the hooked join's generated hooks, and the frame's
// end of input and whitespace. `{ notFollowedBy: { rest: true } }` is the word's end, `WordEnd`. The number body's
// glyphs are the written form tables (`form.writtenMarker`, `form.writingMark`, `form.numberEndingMark`,
// `form.writtenPercent`, `form.writtenExponent`, `form.codeBreak`), each member with the job of the spoken form it
// writes, so a row names a twin by job; its folds are the rewrites `foldDigitlessTail` and `foldBareExponent`. Every rule
// of these rows is generated from them into the grammar (src/forms/word-shape-rules.ts), with the word's `raw` and the
// probes.
import type { GrammarFileWith } from "./types.js";

export const grammar: GrammarFileWith<"wordShapes"> = {
  file: "src/grammar/shape-rows.ts",
  wordShapes: [
    { id: "Word.1", shape: { parts: [{ name: "word", shape: "writingSpan" }], value: { given: "word" } } },
    { id: "Word.2", shape: { parts: [{ name: "word", shape: "freeNumber" }], value: { given: "word" } } },
    { id: "Word.3", shape: { parts: [{ name: "word", shape: "hook" }], value: { given: "word" } } },
    { id: "Word.4", shape: { parts: [{ name: "word", shape: "prefixedWord" }], value: { given: "word" } } },
    { id: "Word.5", shape: { parts: [{ name: "word", shape: "citation" }], value: { given: "word" } } },

    // A writing span: a role letter (or hosted `gl-`, `bl-`), its marks, and a bracketed payload (`[]` `()`; `<>` is
    // foreign / opaque); a `[]` or `()` span of `=` alone is no word.
    {
      id: "writingSpan.1",
      shape: {
        parts: [{ name: "pos", set: "form.roleLetter", jobs: ["adjective"] }, { set: "form.wordMark", jobs: ["hosted"] }, { optional: { name: "marks", shape: "WritingMarks" } }, { name: "bracketed", shape: "BracketedPayload" }, { notFollowedBy: { rest: true } }, { check: "spanNotBlank", of: ["bracketed"] }],
        fields: { pos: { job: "pos" }, gl: { constant: true }, ending: { fn: "spanEnding", of: ["marks"] }, "family.kind": { constant: "writingSpan" }, "family.bracket": { given: "bracketed", field: "bracket" }, "family.payload": { given: "bracketed", field: "payload" }, "family.marks": { first: [{ given: "marks" }], default: { constant: [] } } },
      },
    },
    {
      id: "writingSpan.2",
      shape: {
        parts: [{ name: "role", shape: "RolePrefix" }, { optional: { name: "marks", shape: "WritingMarks" } }, { name: "bracketed", shape: "BracketedPayload" }, { notFollowedBy: { rest: true } }, { check: "spanNotBlank", of: ["bracketed"] }],
        inherit: ["role"],
        fields: { ending: { fn: "spanEnding", of: ["marks"] }, "family.kind": { constant: "writingSpan" }, "family.bracket": { given: "bracketed", field: "bracket" }, "family.payload": { given: "bracketed", field: "payload" }, "family.marks": { first: [{ given: "marks" }], default: { constant: [] } } },
      },
    },
    // No `~` after `^@` (spans-as-words.md#one-of-a-title); `~` and `@` go in either order (spans.md#exact-approximate-proper).
    { id: "WritingMarks.1", shape: { parts: [{ notFollowedBy: { seq: [{ repeat: { set: "form.writingMark", notJobs: ["nameInstance"] }, min: 0 }, { set: "form.writingMark", jobs: ["nameInstance"] }, { repeat: { set: "form.writingMark", notJobs: ["abstract"] }, min: 0 }, { set: "form.writingMark", jobs: ["abstract"] }] } }, { name: "marks", repeat: { set: "form.writingMark" } }], value: { list: "marks" } } },

    // Plural **-x** parses on any number; enforce keeps it to plural labels (numbers.md § Labels). A written word with
    // nothing after its marker symbol stops there (`g+`, `g~+`), with no ending letter (number-markers.md#body). A
    // writing ending mark gives the ending of its job (`~` **-m**, `@` **-n**, `=` **-r**).
    {
      id: "freeNumber.1",
      shape: {
        parts: [{ name: "role", shape: "RolePrefix" }, { optional: { name: "mark", set: "form.numberEndingMark" } }, { name: "stem", shape: "WritingNumberStem" }, { optional: { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] } }, { check: "endingAfterBody", of: ["ending", "stem"] }, { optional: { name: "plural", shape: "PluralSuffix" } }],
        inherit: ["role"],
        fields: { ending: { first: [{ carried: "mark", values: { abstract: "abstract", named: "named", resume: "resume" } }, { job: "ending" }], default: { constant: "concrete" } }, plural: { present: "plural" }, "family.kind": { constant: "number" }, "family.stem": { given: "stem" }, "family.writingEndingMark": { text: "mark" } },
      },
    },
    {
      id: "freeNumber.2",
      shape: {
        parts: [{ name: "role", shape: "RolePrefix" }, { optional: { name: "mark", set: "form.numberEndingMark" } }, { name: "stem", shape: "SpeechNumberStem" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        inherit: ["role"],
        fields: { ending: { first: [{ carried: "mark", values: { abstract: "abstract", named: "named", resume: "resume" } }, { job: "ending" }] }, plural: { present: "plural" }, "family.kind": { constant: "number" }, "family.stem": { given: "stem" }, "family.writingEndingMark": { text: "mark" } },
      },
    },

    // Hooks: prefix-less, the ending required; -r on a simplex vowel, an extra-noun point-back, or a range hook; no -x.
    { id: "hook.1", shape: { parts: [{ name: "form", shape: "HookForm" }, { notFollowedBy: { rest: true } }], fields: { ending: { fn: "lastLetter", of: ["form"] }, "family.kind": { constant: "hook" }, "family.form": { given: "form" } } } },
    { id: "HookForm.1", shape: { parts: [{ name: "form", capture: { seq: [{ set: "form.vowelSeries" }, { set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "named", "resume"] }] } }], value: { text: "form" } } },

    {
      id: "prefixedWord.1",
      shape: {
        parts: [{ name: "pos", set: "form.roleLetter", jobs: ["adjective"] }, { set: "form.wordMark", jobs: ["hosted"] }, { name: "body", shape: "PrefixedBody" }],
        fields: { pos: { job: "pos" }, gl: { constant: true }, ending: { given: "body", field: "ending" }, plural: { given: "body", field: "plural" }, family: { given: "body", field: "family" } },
      },
    },
    {
      id: "prefixedWord.2",
      shape: {
        parts: [{ name: "pos", set: "form.roleLetter", jobs: ["extraNoun"] }, { set: "form.wordMark", jobs: ["hosted"] }, { name: "body", shape: "PrefixedBody" }, { check: "blBodyOk", of: ["body"] }],
        fields: { pos: { job: "pos" }, bl: { constant: true }, ending: { given: "body", field: "ending" }, plural: { given: "body", field: "plural" }, family: { given: "body", field: "family" } },
      },
    },
    {
      id: "prefixedWord.3",
      shape: {
        parts: [{ name: "pos", set: "form.roleLetter", jobs: ["adverb"] }, { name: "body", shape: "sayWord" }],
        fields: { pos: { job: "pos" }, ending: { given: "body", field: "ending" }, plural: { given: "body", field: "plural" }, family: { given: "body", field: "family" } },
        priority: 2,
      },
    },
    {
      id: "prefixedWord.4",
      shape: {
        parts: [{ name: "pos", set: "form.roleLetter" }, { name: "body", shape: "PrefixedBody" }, { check: "bodyPosOk", of: ["pos", "body"] }],
        fields: { pos: { job: "pos" }, ending: { given: "body", field: "ending" }, plural: { given: "body", field: "plural" }, family: { given: "body", field: "family" } },
        priority: 1,
      },
    },
    { id: "PrefixedBody.1", shape: { parts: [{ name: "body", shape: "tagWord" }], value: { given: "body" } } },
    { id: "PrefixedBody.2", shape: { parts: [{ name: "body", shape: "xWord" }], value: { given: "body" }, priority: 3 } },
    { id: "PrefixedBody.3", shape: { parts: [{ name: "body", shape: "plainContent" }], value: { given: "body" }, priority: 2 } },
    { id: "PrefixedBody.4", shape: { parts: [{ name: "body", shape: "hookCompound" }], value: { given: "body" }, priority: 1 } },
    { id: "PrefixedBody.5", shape: { parts: [{ name: "body", shape: "hookedJoin" }], value: { given: "body" } } },
    { id: "PrefixedBody.6", shape: { parts: [{ name: "body", shape: "joinMarker" }], value: { given: "body" } } },

    // Tag pronouns (pronouns.md#tag-pronouns): role letter + `w` + tag vowel + ending (`zwal` assign, `zwar` recall,
    // `zwam` share). Roots start with a vowel, so a `w` right after the role letter is always this marker. A stacked
    // vowel is two tags at once (`zwaor` *A and O*). enforce.ts keeps the slots and endings.
    {
      id: "tagWord.1",
      shape: {
        parts: [{ set: "form.wordMark", jobs: ["roleMarker"] }, { name: "vowels", set: "form.vowelSeries" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "tag" }, "family.vowels": { vowels: "vowels" } },
      },
    },
    // Say words (feelings.md#say-words): `w` + label reach + whose say (`z` / `d` / `b` / `v`) + answer vowel + **-l** /
    // **-m** / **-r** (`hwavam`, `hwadum`). A consonant after the reach vowel keeps it apart from a tag (`zwar`). Only on
    // `/h/`: elsewhere the shape is a role pointer's.
    {
      id: "sayWord.1",
      shape: {
        parts: [{ set: "form.wordMark", jobs: ["roleMarker"] }, { name: "reach", shape: "SeamVowel" }, { name: "part", set: "form.roleLetter", jobs: ["subject", "object", "extraNoun", "verb"] }, { name: "answer", set: "form.vowelSeries", jobs: ["open", "front", "back", "close"] }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "resume"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "say" }, "family.reach": { given: "reach" }, "family.part": { job: "part" }, "family.answer": { job: "answer" } },
      },
    },

    // The mid-word x families, in the order their shapes are tried.
    { id: "xWord.1", shape: { parts: [{ name: "body", shape: "RolePointer" }], value: { given: "body" } } },
    { id: "xWord.2", shape: { parts: [{ name: "body", shape: "RoleCompound" }], value: { given: "body" } } },
    { id: "xWord.3", shape: { parts: [{ name: "body", shape: "HookPrefix" }], value: { given: "body" } } },
    { id: "xWord.4", shape: { parts: [{ name: "body", shape: "ValueCompound" }], value: { given: "body" }, priority: 2 } },
    { id: "xWord.5", shape: { parts: [{ name: "body", shape: "LateralCompound" }], value: { given: "body" }, priority: 1 } },
    { id: "xWord.6", shape: { parts: [{ name: "body", shape: "AbilityCompound" }], value: { given: "body" } } },
    { id: "xWord.7", shape: { parts: [{ name: "body", shape: "NumericPrefix" }], value: { given: "body" } } },
    { id: "xWord.8", shape: { parts: [{ name: "body", shape: "OrdinaryCompound" }], value: { given: "body" } } },

    // Role pointer: `w` + label reach + part consonant + pointer vowel + **-r** / **-l** / **-m** (`zwuzer`, `dwudel`,
    // `dwuzem`; pronouns.md#role-pointers). The pointer vowel picks the event: `e` same, `a` other, `o` self, `u` unsaid.
    // **-r** names the participant or quality, **-l** a new one of its kind, **-m** its part in the event. Then the word
    // ends; a compound's stem goes on (`zwuzer` against `zwuzerayel`). Content parts (`h` `g` `th` `w` `y` `x` `v`)
    // follow the same shape (roles.md#content-of-the-event); `v` is pointers only. The part consonant is the slot or
    // quality the word names (roles.md#role-compounds), its jobs in the order the letters are tried.
    {
      id: "RolePointer.1",
      shape: {
        parts: [{ set: "form.wordMark", jobs: ["roleMarker"] }, { name: "reach", shape: "SeamVowel" }, { name: "part", set: "form.roleLetter", jobs: ["stance", "subject", "object", "extraNoun", "adverb", "adjective", "act", "nextDescriber", "joiner", "verb"] }, { name: "pointer", set: "form.vowelSeries", jobs: ["open", "front", "back", "close"] }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["resume", "concrete", "abstract"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "pointer" }, "family.leftRoots": { constant: [] }, "family.reachVowel": { given: "reach" }, "family.part": { job: "part" }, "family.pointerVowel": { job: "pointer" } },
      },
    },
    // Role compound: `w` + label reach + part consonant + stem + ending (`zwazuduyel`, roles.md#role-compounds). The stem
    // may itself be an ordinary compound (`zwazudozoxowurel` *someone who walks dogs*). Optional tail: ability (`x` +
    // stance vowel) on `/ɡ/` only (`gwezuduyexal` *can be a teacher*, intention.md#role-ability). Reach is written once,
    // at the front: no `th` seam after the stem. `v` forms no compounds: the part names a participant or a quality of a
    // named event, and `v` would only repeat the stem as an event noun.
    {
      id: "RoleCompound.1",
      shape: {
        parts: [{ set: "form.wordMark", jobs: ["roleMarker"] }, { name: "reach", shape: "SeamVowel" }, { name: "part", set: "form.roleLetter", jobs: ["stance", "subject", "object", "extraNoun", "adverb", "adjective", "act", "nextDescriber", "joiner"] }, { name: "roots", repeat: { shape: "ContentRoot" }, separator: { set: "form.wordMark", jobs: ["compoundSeam"] } }, { optional: { seq: [{ set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "stance", set: "form.vowelSeries", jobs: ["open", "front", "back", "close"] }] } }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "role" }, "family.leftRoots": { constant: [] }, "family.reachVowel": { given: "reach" }, "family.part": { job: "part" }, "family.rightRoots": { list: "roots" }, "family.stanceVowel": { job: "stance" } },
      },
    },
    // Hook prefix: extra-noun hook vowel(s) + seam + stem + ending (`guexavuvul` *anti-fighting*, hooks.md#hook-prefixes).
    // Plain `x` is the hook's **-l** reading, `mx` its **-m** zone (`guemxewulel` *headwind*). No root has `x` and every
    // root starts with a vowel, so one or two vowels before the seam are never a root. The stem may be an ordinary
    // compound (`guexahehaxowurel`) and take label reach after it (`zuexavuvuthel`). A hook-compound citation as the
    // stem (`guexowurelul` *anti-leaving*) parses as one long root here, and classify.ts splits it, as on a plain word.
    {
      id: "HookPrefix.1",
      shape: {
        parts: [{ name: "vowels", shape: "HookPrefixVowels" }, { optional: { name: "zone", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["abstract"] } }, { set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "roots", repeat: { shape: "ContentRoot" }, separator: { set: "form.wordMark", jobs: ["compoundSeam"] } }, { optional: { seq: [{ set: "form.wordMark", jobs: ["reachSeam"] }, { name: "reach", shape: "SeamVowel" }] } }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "hookPrefix" }, "family.leftRoots": { constant: [] }, "family.hook": { concat: [{ given: "vowels" }, { first: [{ text: "zone" }], default: { member: "parser.WORD_ENDING_CONSTRUCTIONS.concrete" } }] }, "family.rightRoots": { list: "roots" }, "family.reachVowel": { given: "reach" } },
      },
    },
    // The extra-noun hooks' vowels (hooks.md#extra-noun-intermediate); other pairs (`ea`, `ou`, …) have no hook.
    { id: "HookPrefixVowels.1", shape: { parts: [{ name: "vowels", set: "form.vowelSeries" }], value: { text: "vowels" } } },
    // Simplex or stacked seam after mid-word `th` (sakes.md; label-seams.md#label-reach).
    { id: "SeamVowel.1", shape: { parts: [{ name: "vowels", set: "form.vowelSeries" }], value: { job: "vowels" } } },
    // Sakes: sake root + `th` + stance vowel (sakes.md); optional emotion tail = horizon letter + urge hook vowel(s)
    // (field `locus`), then the duration ending (how-you-feel.md#feeling-word). On a non-sake host the tailed shape is a
    // viewpoint lateral (classify.ts).
    {
      id: "ValueCompound.1",
      shape: {
        parts: [{ name: "host", shape: "CompoundHost" }, { set: "form.wordMark", jobs: ["reachSeam"] }, { name: "stance", shape: "SeamVowel" }, { optional: { seq: [{ name: "horizon", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "resume"] }, { name: "locus", set: "form.vowelSeries" }] } }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "sake" }, "family.leftRoots": { given: "host" }, "family.stanceVowel": { given: "stance" }, "family.horizon": { job: "horizon" }, "family.locus": { job: "locus" } },
      },
    },
    // Viewpoint lateral: direction + `th` + whose facing counts (viewpoint.md#a-side-of-a-facing-person).
    // **-r** resumes the anchor (`hewezathuzozer` *on Uzozen's left*).
    {
      id: "LateralCompound.1",
      shape: {
        parts: [{ name: "dir", shape: "ContentRoot" }, { set: "form.wordMark", jobs: ["reachSeam"] }, { name: "anchor", shape: "CompoundHost" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "lateral" }, "family.leftRoots": { list: "dir" }, "family.rightRoots": { given: "anchor" } },
      },
    },
    // Ability (or conversation-length bid on a name): host + `x` + vowel.
    {
      id: "AbilityCompound.1",
      shape: {
        parts: [{ name: "host", shape: "CompoundHost" }, { set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "stance", set: "form.vowelSeries", jobs: ["open", "front", "back", "close"] }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "ability" }, "family.leftRoots": { given: "host" }, "family.stanceVowel": { job: "stance" } },
      },
    },
    { id: "CompoundHost.1", shape: { parts: [{ name: "roots", repeat: { shape: "ContentRoot" }, separator: { set: "form.wordMark", jobs: ["compoundSeam"] } }], value: { list: "roots" } } },
    // Numeric prefix: number body + `x` (exact) or `mx` (approximately that number) + stem (numeric-derivation.md).
    // The body starts with `r`, which no root, hook vowel, or role marker does, and number words hold no `x`, so the
    // first `x` after the body is the seam. The stem may be an ordinary compound; its last root is the kind. It takes
    // one of four endings, never -rl / -rm / -rn (numeric-derivation.md#numeric-derivation).
    {
      id: "NumericPrefix.1",
      shape: {
        parts: [{ name: "stem", shape: "PoslessNumberStem" }, { check: "numericBodyOk", of: ["stem"] }, { choice: [{ name: "approx", set: "form.wordMark", jobs: ["approximateSeam"] }, { set: "form.wordMark", jobs: ["compoundSeam"] }] }, { name: "roots", repeat: { shape: "ContentRoot" }, separator: { set: "form.wordMark", jobs: ["compoundSeam"] } }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "named", "resume"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "numeric" }, "family.leftRoots": { constant: [] }, "family.rightRoots": { list: "roots" }, "family.numberStem": { given: "stem" }, "family.approx": { present: "approx" } },
      },
    },
    {
      id: "OrdinaryCompound.1",
      shape: {
        parts: [{ name: "left", shape: "ContentRoot" }, { set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "roots", repeat: { shape: "ContentRoot" }, separator: { set: "form.wordMark", jobs: ["compoundSeam"] } }, { name: "ending", shape: "NounEnding" }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { given: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "compound" }, "family.leftRoots": { list: "left" }, "family.rightRoots": { list: "roots" } },
      },
    },

    // Hooked join: extra-noun hook vowel(s) + the hook's ending (`m` the zone, `r` point back; **-l** unwritten) + `x` +
    // join vowel(s) + join ending (`zexual` *everyone at …*, `zemxuam`, `zerxarx`; hooks.md#hooked-joins). After the seam
    // a hook prefix has a root (vowel, consonant, vowel), and this has only vowels and an ending, so the two never meet.
    // The join's **-n** and stand-in codas have no reading here, nor `l` or `n` before the seam.
    {
      id: "hookedJoin.1",
      shape: {
        parts: [{ name: "hook", shape: "HookedJoinHook" }, { set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "series", set: "parser.JOIN_SERIES" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "resume"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "joinMarker" }, "family.series": { job: "series" }, "family.hook": { given: "hook" } },
      },
    },
    // A hooked join's hook as its text: a hook the hook sets hold by its written form, any other by its vowels and
    // ending, which classify.ts rejects or reads as written.
    { id: "HookedJoinHook.1", shape: { parts: [{ name: "hook", shape: "GeneratedHookedJoinHook" }, { followedBy: { set: "form.wordMark", jobs: ["compoundSeam"] } }], value: { given: "hook" }, priority: 2 } },
    { id: "HookedJoinHook.2", shape: { parts: [{ name: "vowels", shape: "HookPrefixVowels" }, { optional: { name: "end", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["abstract", "resume"] } }], value: { concat: [{ given: "vowels" }, { first: [{ text: "end" }], default: { member: "parser.WORD_ENDING_CONSTRUCTIONS.concrete" } }] }, priority: 1 } },
    {
      id: "joinMarker.1",
      shape: {
        parts: [{ name: "series", set: "parser.JOIN_SERIES", jobs: ["and", "rankMore", "orExactlyOne", "not"] }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["standInLocked", "standInOpen", "standInNamed", "standInBack"] }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { unset: true }, "family.kind": { constant: "joinMarker" }, "family.series": { job: "series" } },
        priority: 2,
      },
    },
    {
      id: "joinMarker.2",
      shape: {
        parts: [{ name: "series", set: "parser.JOIN_SERIES" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "joinMarker" }, "family.series": { job: "series" } },
        priority: 1,
      },
    },
    // `-rth` on two vowels (`daerth`) reads as a join word with the stand-in's ending so that its row
    // (`reserved.standInSeries`, `reserved.standInRole.yx`) rejects it, as it does `-rl` / `-rm` (`daerl`).
    {
      id: "joinMarker.3",
      shape: {
        parts: [{ name: "series", set: "parser.JOIN_SERIES" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["standInBack"] }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { unset: true }, "family.kind": { constant: "joinMarker" }, "family.series": { job: "series" } },
        priority: 1,
      },
    },
    // `-ln` on a join series (`daln`, `zaeln`) reads as a join word with the name ending so that its row
    // (`reserved.joinNameInstance`) rejects it, where the word grammar had no reading of it.
    {
      id: "joinMarker.4",
      shape: {
        parts: [{ name: "series", set: "parser.JOIN_SERIES" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["nameInstance"] }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { unset: true }, "family.kind": { constant: "joinMarker" }, "family.series": { job: "series" } },
      },
    },

    {
      id: "plainContent.1",
      shape: {
        parts: [{ glyph: ["<"] }, { name: "payload", shape: "ForeignPayload" }, { glyph: [">"] }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }],
        fields: { ending: { job: "ending" }, plural: { unset: true }, "family.kind": { constant: "foreign" }, "family.payload": { given: "payload" } },
      },
    },
    {
      id: "plainContent.2",
      shape: {
        parts: [{ name: "root", shape: "PlainRoot" }, { name: "ending", shape: "NounEnding" }, { optional: { name: "plural", shape: "PluralSuffix" } }],
        fields: { ending: { given: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "content" }, "family.roots": { list: "root" } },
      },
    },
    { id: "PlainRoot.1", shape: { parts: [{ name: "root", shape: "ClusterRoot" }], value: { given: "root" }, priority: 2 } },
    { id: "PlainRoot.2", shape: { parts: [{ name: "root", shape: "ContentRoot" }], value: { given: "root" }, priority: 1 } },

    {
      id: "citation.1",
      shape: {
        parts: [{ name: "body", shape: "CitedCompound" }],
        fields: { ending: { given: "body", field: "ending" }, plural: { given: "body", field: "plural" }, family: { given: "body", field: "family" } },
        priority: 3,
      },
    },
    { id: "citation.2", shape: { parts: [{ name: "word", shape: "numberCitation" }], value: { given: "word" } } },
    {
      id: "citation.3",
      shape: {
        parts: [{ optional: { name: "marks", shape: "WritingMarks" } }, { glyph: ["<"] }, { name: "payload", shape: "ForeignPayload" }, { glyph: [">"] }, { notFollowedBy: { rest: true } }],
        fields: { ending: { fn: "spanEnding", of: ["marks"] }, "family.kind": { constant: "writingSpan" }, "family.bracket": { constant: "<" }, "family.payload": { given: "payload" }, "family.marks": { first: [{ given: "marks" }], default: { constant: [] } } },
      },
    },
    {
      id: "citation.4",
      shape: {
        parts: [{ name: "root", shape: "PlainRoot" }, { name: "ending", shape: "NounEnding" }, { optional: { name: "plural", shape: "PluralSuffix" } }],
        fields: { ending: { given: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "content" }, "family.roots": { list: "root" } },
        priority: 2,
      },
    },
    {
      id: "citation.5",
      shape: {
        parts: [{ name: "body", shape: "hookCompound" }],
        fields: { ending: { given: "body", field: "ending" }, plural: { given: "body", field: "plural" }, family: { given: "body", field: "family" } },
        priority: 1,
      },
    },
    { id: "CitedCompound.1", shape: { parts: [{ name: "body", shape: "HookPrefix" }], value: { given: "body" } } },
    { id: "CitedCompound.2", shape: { parts: [{ name: "body", shape: "ValueCompound" }], value: { given: "body" }, priority: 2 } },
    { id: "CitedCompound.3", shape: { parts: [{ name: "body", shape: "LateralCompound" }], value: { given: "body" }, priority: 1 } },
    { id: "CitedCompound.4", shape: { parts: [{ name: "body", shape: "AbilityCompound" }], value: { given: "body" } } },
    { id: "CitedCompound.5", shape: { parts: [{ name: "body", shape: "NumericPrefix" }], value: { given: "body" } } },
    { id: "CitedCompound.6", shape: { parts: [{ name: "body", shape: "OrdinaryCompound" }], value: { given: "body" } } },
    // A number with no role letter (word-endings.md#citation-forms): `ragel` / `+3` *three*, `rodol` / `#2` *second*.
    // Written, it needs a digit or an exponent after the marker, so a bare `+` or an ending mentioned as `-l` is not a
    // word, except a blank, whose `=` mark shows it (`=+`). A resume (`=+3`, `rager`) and a blank (`=+`, `rar`) cite
    // like any number.
    {
      id: "numberCitation.1",
      shape: {
        parts: [{ optional: { name: "mark", set: "form.numberEndingMark" } }, { name: "stem", shape: "WritingNumberStem" }, { check: "citedNumberHasBody", of: ["stem", "mark"] }, { optional: { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] } }, { check: "endingAfterBody", of: ["ending", "stem"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { first: [{ carried: "mark", values: { abstract: "abstract", named: "named", resume: "resume" } }, { job: "ending" }], default: { constant: "concrete" } }, plural: { present: "plural" }, "family.kind": { constant: "number" }, "family.stem": { given: "stem" }, "family.writingEndingMark": { text: "mark" } },
      },
    },
    {
      id: "numberCitation.2",
      shape: {
        parts: [{ name: "stem", shape: "SpeechNumberStem" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { job: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "number" }, "family.stem": { given: "stem" } },
      },
    },

    // The number body, written (number-markers.md#body): the marker, then the groups, each mantissa before its exponent
    // (the opposite of speech). The marker row comes first, so the negative label `_-` is not read as a code `_`; `_#`
    // is the label, then the rank: a calendar-ordinal date, whose fields read day, month, year (numbers.md § Time).
    {
      id: "WritingNumberStem.1",
      shape: {
        parts: [{ name: "marker", shape: "WritingMarker" }, { optional: { name: "body", shape: "WritingNumberBody" } }],
        fields: { marker: { given: "marker" }, groups: { first: [{ given: "body", field: "groups" }], default: { constant: [] } }, digitlessExp: { given: "body", field: "digitlessExp" } },
        rewrite: ["foldDigitlessTail"],
        priority: 2,
      },
    },
    {
      id: "WritingNumberStem.2",
      shape: {
        parts: [{ name: "label", set: "form.writtenMarker", jobs: ["label"] }, { set: "form.writtenMarker", jobs: ["rank"] }, { optional: { name: "body", shape: "WritingNumberBody" } }],
        fields: { marker: { text: "label" }, calendarOrdinal: { constant: true }, groups: { first: [{ given: "body", field: "groups" }], default: { constant: [] } }, digitlessExp: { given: "body", field: "digitlessExp" } },
        priority: 2,
      },
    },
    {
      id: "WritingNumberStem.3",
      shape: {
        parts: [{ name: "label", set: "form.writtenMarker", jobs: ["label"] }, { optional: { name: "body", shape: "WritingCodeBody" } }],
        fields: { marker: { text: "label" }, groups: { first: [{ given: "body" }], default: { constant: [] } } },
        priority: 1,
      },
    },
    // Every written marker but the label, which opens a code or a date; the longest first (`#-2`).
    { id: "WritingMarker.1", shape: { parts: [{ name: "marker", set: "form.writtenMarker", notJobs: ["label"] }], value: { text: "marker" } } },
    // A code (`_`, number-markers.md#letter-codes): fields of digits and letters, no exponent or percent. Letters are
    // always characters, so the ending comes from the mark (`z@_nl`), never a trailing letter.
    {
      id: "WritingCodeBody.1",
      shape: {
        parts: [{ name: "fields", repeat: { shape: "WritingCodeField" }, separator: { glyph: [","] } }, { followedBy: { choice: [{ seq: [{ shape: "PluralSuffix" }, { shape: "EOF" }] }, { shape: "WS" }, { shape: "EOF" }] } }, { check: "codeFieldsOk", of: ["fields"] }],
        value: { list: "fields" },
      },
    },
    {
      id: "WritingCodeField.1",
      shape: {
        parts: [{ name: "m", shape: "WritingMantissa" }, { notFollowedBy: { set: "form.letter", jobs: ["dentalFricative", "labialStop", "alveolarStop", "velarStop", "glottalFricative", "alveolarFricative", "labiodentalFricative", "approximant", "lateral", "alveolarNasal", "labialNasal", "labialGlide", "palatalGlide", "closeVowel", "openVowel", "backVowel", "frontVowel"] } }],
        fields: { mantissa: { given: "m", field: "digits" }, decimal: { given: "m", field: "decimal" } },
        priority: 3,
      },
    },
    // After the point a code holds letters, as a field after a comma does (`_101.9vm`); a count keeps digits.
    {
      id: "WritingCodeField.2",
      shape: {
        parts: [{ name: "chars", capture: { seq: [{ repeat: { shape: "Digit" }, min: 0 }, { glyph: ["."] }, { repeat: { choice: [{ set: "form.letter", jobs: ["dentalFricative", "labialStop", "alveolarStop", "velarStop", "glottalFricative", "alveolarFricative", "labiodentalFricative", "approximant", "lateral", "alveolarNasal", "labialNasal", "labialGlide", "palatalGlide", "closeVowel", "openVowel", "backVowel", "frontVowel"] }, { shape: "Digit" }] } }] } }],
        fields: { code: { text: "chars" } },
        priority: 2,
      },
    },
    {
      id: "WritingCodeField.3",
      shape: {
        parts: [{ name: "chars", capture: { repeat: { choice: [{ set: "form.letter", jobs: ["dentalFricative", "labialStop", "alveolarStop", "velarStop", "glottalFricative", "alveolarFricative", "labiodentalFricative", "approximant", "lateral", "alveolarNasal", "labialNasal", "labialGlide", "palatalGlide", "closeVowel", "openVowel", "backVowel", "frontVowel"] }, { shape: "Digit" }] } } }],
        fields: { code: { text: "chars" } },
        priority: 1,
      },
    },
    // A body: a digitless exponent alone (`+e3`), or digit groups split by `,` and an optional digitless exponent after.
    { id: "WritingNumberBody.1", shape: { parts: [{ name: "digitless", shape: "WritingDigitlessExp" }, { shape: "NumberBodyEnd" }], fields: { groups: { constant: [] }, digitlessExp: { given: "digitless" } }, priority: 2 } },
    {
      id: "WritingNumberBody.2",
      shape: {
        parts: [{ name: "groups", repeat: { shape: "WritingDigitGroup" }, separator: { glyph: [","] } }, { optional: { name: "digitless", shape: "WritingDigitlessExp" } }, { shape: "NumberBodyEnd" }],
        fields: { groups: { list: "groups" }, digitlessExp: { given: "digitless" } },
        priority: 1,
      },
    },
    {
      id: "WritingDigitGroup.1",
      shape: {
        parts: [{ name: "mantissa", shape: "WritingMantissa" }, { optional: { name: "exp", shape: "WritingExponent" } }, { optional: { name: "percent", shape: "WritingPercent" } }],
        fields: { mantissa: { given: "mantissa", field: "digits" }, decimal: { given: "mantissa", field: "decimal" }, exponentSign: { given: "exp", field: "sign" }, exponentDigits: { given: "exp", field: "digits" }, percent: { given: "percent" } },
      },
    },
    {
      id: "WritingDigitGroup.2",
      shape: {
        parts: [{ name: "exp", shape: "WritingExponent" }, { optional: { name: "percent", shape: "WritingPercent" } }],
        fields: { exponentSign: { given: "exp", field: "sign" }, exponentDigits: { given: "exp", field: "digits" }, percent: { given: "percent" } },
      },
    },
    { id: "WritingDigitGroup.3", shape: { parts: [{ name: "percent", shape: "WritingPercent" }], fields: { percent: { given: "percent" } } } },
    // A written exponent and its digits; its sign is the spoken exponent word of its job.
    {
      id: "WritingExponent.1",
      shape: {
        parts: [{ name: "sign", set: "form.writtenExponent", jobs: ["exponentDown"] }, { name: "digits", capture: { repeat: { shape: "Digit" } } }],
        fields: { sign: { carried: "sign", from: "form.numberWord" }, digits: { text: "digits" } },
      },
    },
    {
      id: "WritingExponent.2",
      shape: {
        parts: [{ name: "sign", set: "form.writtenExponent", jobs: ["exponentUp"] }, { name: "digits", capture: { repeat: { shape: "Digit" } } }],
        fields: { sign: { carried: "sign", from: "form.numberWord" }, digits: { text: "digits" } },
      },
    },
    { id: "WritingMantissa.1", shape: { parts: [{ name: "digits", capture: { seq: [{ repeat: { shape: "Digit" } }, { glyph: ["."] }, { repeat: { shape: "Digit" } }] } }], fields: { digits: { text: "digits" }, decimal: { constant: true } }, priority: 3 } },
    { id: "WritingMantissa.2", shape: { parts: [{ name: "digits", capture: { seq: [{ repeat: { shape: "Digit" } }, { glyph: ["."] }] } }], fields: { digits: { text: "digits" }, decimal: { constant: true } }, priority: 2 } },
    { id: "WritingMantissa.3", shape: { parts: [{ name: "digits", capture: { seq: [{ glyph: ["."] }, { repeat: { shape: "Digit" } }] } }], fields: { digits: { text: "digits" }, decimal: { constant: true } } } },
    { id: "WritingMantissa.4", shape: { parts: [{ name: "digits", capture: { repeat: { shape: "Digit" } } }], fields: { digits: { text: "digits" } }, priority: 1 } },
    // A written percent, the longest first (`+%*`); its value is the spoken percent word of its job.
    { id: "WritingPercent.1", shape: { parts: [{ name: "percent", set: "form.writtenPercent" }], value: { carried: "percent", from: "form.numberWord" } } },
    // A digitless exponent: a `0` or `1` with the exponent (`0e-`), or the exponent with its digits or alone, the
    // longest first (`+e0`).
    { id: "WritingDigitlessExp.1", shape: { parts: [{ name: "exp", joined: [{ glyph: ["0", "1"] }, { set: "form.writtenExponent" }] }], value: { text: "exp" } } },
    { id: "WritingDigitlessExp.2", shape: { parts: [{ name: "sign", set: "form.writtenExponent", jobs: ["exponentDown"] }, { name: "digits", capture: { repeat: { shape: "Digit" } } }], value: { concat: [{ text: "sign" }, { text: "digits" }] }, priority: 3 } },
    { id: "WritingDigitlessExp.3", shape: { parts: [{ name: "sign", set: "form.writtenExponent", jobs: ["exponentDown"] }], value: { text: "sign" }, priority: 2 } },
    { id: "WritingDigitlessExp.4", shape: { parts: [{ name: "sign", set: "form.writtenExponent", jobs: ["exponentUp"] }, { name: "digits", capture: { repeat: { shape: "Digit" } } }], value: { concat: [{ text: "sign" }, { text: "digits" }] }, priority: 2 } },
    { id: "WritingDigitlessExp.5", shape: { parts: [{ name: "sign", set: "form.writtenExponent", jobs: ["exponentUp"] }], value: { text: "sign" }, priority: 1 } },
    { id: "Digit.1", shape: { parts: [{ name: "digit", letters: "digit" }], value: { text: "digit" } } },
    // A body ends where an ending, a plural at the end, a space or the end of input follows.
    {
      id: "NumberBodyEnd.1",
      shape: {
        parts: [{ followedBy: { choice: [{ set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["standInLocked", "standInOpen", "standInNamed", "concrete", "abstract", "named", "resume"] }, { seq: [{ shape: "PluralSuffix" }, { shape: "EOF" }] }, { shape: "WS" }, { shape: "EOF" }] } }],
      },
    },

    // The number body, spoken: PoS + r + V + groups + ending; the marker gives the stem its written twin, by job. A label
    // opens a spoken code only when no longer marker starts there: an inventory may spell the label as the start of
    // another marker (the label `ro` beside the rank `roe`), which the label row would cut short.
    {
      id: "SpeechNumberStem.1",
      shape: {
        parts: [{ notFollowedBy: { seq: [{ name: "m", set: "form.numberMarker" }, { jobOf: "m", notJobs: ["label"] }] } }, { name: "label", set: "form.numberMarker", jobs: ["label"] }, { notFollowedBy: { set: "form.letter", jobs: ["backVowel"] } }, { name: "body", shape: "SpeechCodeBody" }],
        fields: { marker: { carried: "label", from: "form.writtenMarker" }, groups: { given: "body" } },
        priority: 2,
      },
    },
    // The calendar ordinal has no written marker of its own: its written twin is the label's, with `calendarOrdinal`.
    {
      id: "SpeechNumberStem.2",
      shape: {
        parts: [{ name: "marker", set: "form.numberMarker" }, { name: "body", shape: "SpeechDigitGroups" }, { optional: { name: "digitless", shape: "SpeechDigitlessTail" } }],
        fields: { marker: { carried: "marker", from: "form.writtenMarker", twin: { labelRank: "label" } }, groups: { given: "body" }, calendarOrdinal: { carried: "marker", values: { labelRank: true } }, digitlessExp: { given: "digitless" } },
        rewrite: ["foldDigitlessTail", "foldBareExponent"],
        priority: 1,
      },
    },
    // Groups after the first are opened by the separator `the` (digitless-exponents.md#group-separator).
    {
      id: "SpeechDigitGroups.1",
      shape: {
        parts: [{ optional: { name: "groups", repeat: { shape: "SpeechDigitGroup" }, separator: { set: "form.numberWord", jobs: ["groupSeparator"] } } }],
        value: { first: [{ list: "groups" }], default: { constant: [] } },
      },
    },
    // A spoken code: one syllable per character, fields split by `the`. A vowel character follows a break `'`.
    {
      id: "SpeechCodeBody.1",
      shape: {
        parts: [{ optional: { seq: [{ name: "fields", repeat: { shape: "SpeechCodeField" }, separator: { set: "form.numberWord", jobs: ["groupSeparator"] } }, { check: "codeFieldsOk", of: ["fields"] }] } }],
        value: { first: [{ list: "fields" }], default: { constant: [] } },
      },
    },
    {
      id: "SpeechCodeField.1",
      shape: {
        parts: [{ name: "m", shape: "SpeechMantissa" }, { notFollowedBy: { shape: "SpeechCodeLetter" } }],
        fields: { mantissa: { given: "m", field: "digits" }, decimal: { given: "m", field: "decimal" } },
        priority: 3,
      },
    },
    // After `ye` a code holds letters (`grebamobayenavemel`), as the written field after its point does.
    {
      id: "SpeechCodeField.2",
      shape: {
        parts: [{ optional: { name: "int", shape: "SpeechDigitSeq" } }, { set: "form.numberWord", jobs: ["decimalPoint"] }, { name: "frac", capture: { repeat: { choice: [{ shape: "SpeechCodeLetter" }, { shape: "SpeechDigitSyllable" }] } } }],
        fields: { code: { concat: [{ given: "int" }, { constant: "." }, { text: "frac" }] } },
        priority: 2,
      },
    },
    { id: "SpeechCodeField.3", shape: { parts: [{ name: "chars", capture: { repeat: { choice: [{ shape: "SpeechCodeLetter" }, { shape: "SpeechDigitSyllable" }] } } }], fields: { code: { text: "chars" } }, priority: 1 } },
    // A letter of a spoken code: its letter name, or a vowel after a break `'` (letter-names.md#letter-names).
    { id: "SpeechCodeLetter.1", shape: { parts: [{ name: "name", set: "form.letterName" }], value: { carried: "name", from: "form.letter" } } },
    { id: "SpeechCodeLetter.2", shape: { parts: [{ set: "form.codeBreak" }, { name: "vowel", set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }], value: { text: "vowel" } } },
    // A group: an exponent and its digits, then `ya` and the mantissa; an exponent alone; or a mantissa alone; each
    // with an optional percent.
    {
      id: "SpeechDigitGroup.1",
      shape: {
        parts: [{ name: "sign", set: "form.numberWord", jobs: ["exponentUp", "exponentDown"] }, { name: "expDigits", shape: "SpeechDigitSeq" }, { set: "form.numberWord", jobs: ["exponentEnd"] }, { name: "mantissa", shape: "SpeechMantissa" }, { optional: { name: "percent", set: "form.numberWord", jobs: ["percentagePoints", "percent"] } }],
        fields: { exponentSign: { text: "sign" }, exponentDigits: { given: "expDigits" }, mantissa: { given: "mantissa", field: "digits" }, decimal: { given: "mantissa", field: "decimal" }, hasJa: { constant: true }, percent: { text: "percent" } },
        priority: 2,
      },
    },
    {
      id: "SpeechDigitGroup.2",
      shape: {
        parts: [{ name: "sign", set: "form.numberWord", jobs: ["exponentUp", "exponentDown"] }, { name: "expDigits", shape: "SpeechDigitSeq" }, { optional: { name: "percent", set: "form.numberWord", jobs: ["percentagePoints", "percent"] } }],
        fields: { exponentSign: { text: "sign" }, exponentDigits: { given: "expDigits" }, percent: { text: "percent" } },
        priority: 1,
      },
    },
    {
      id: "SpeechDigitGroup.3",
      shape: {
        parts: [{ name: "mantissa", shape: "SpeechMantissa" }, { optional: { name: "percent", set: "form.numberWord", jobs: ["percentagePoints", "percent"] } }],
        fields: { mantissa: { given: "mantissa", field: "digits" }, decimal: { given: "mantissa", field: "decimal" }, percent: { text: "percent" } },
      },
    },
    {
      id: "SpeechMantissa.1",
      shape: {
        parts: [{ name: "int", shape: "SpeechDigitSeq" }, { set: "form.numberWord", jobs: ["decimalPoint"] }, { name: "frac", shape: "SpeechDigitSeq" }],
        fields: { digits: { concat: [{ given: "int" }, { constant: "." }, { given: "frac" }] }, decimal: { constant: true } },
        priority: 2,
      },
    },
    {
      id: "SpeechMantissa.2",
      shape: {
        parts: [{ set: "form.numberWord", jobs: ["decimalPoint"] }, { name: "frac", shape: "SpeechDigitSeq" }],
        fields: { digits: { concat: [{ constant: "." }, { given: "frac" }] }, decimal: { constant: true } },
      },
    },
    { id: "SpeechMantissa.3", shape: { parts: [{ name: "digits", shape: "SpeechDigitSeq" }], fields: { digits: { given: "digits" } }, priority: 1 } },
    // The digits of a run of digit syllables.
    { id: "SpeechDigitSeq.1", shape: { parts: [{ name: "digits", capture: { repeat: { shape: "SpeechDigitSyllable" } } }], value: { text: "digits" } } },
    { id: "SpeechDigitSyllable.1", shape: { parts: [{ name: "digit", set: "form.digit" }], value: { carried: "digit", values: { zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9" } } } },
    // After the marker: an exponent sign alone, or the digit 0 or 1 and a sign (zero×exp / hyperbole), as the written
    // digitless exponent.
    {
      id: "SpeechDigitlessTail.1",
      shape: {
        parts: [{ optional: { name: "digit", set: "form.digit", jobs: ["zero", "one"] } }, { name: "sign", set: "form.numberWord", jobs: ["exponentUp", "exponentDown"] }],
        value: { concat: [{ carried: "digit", values: { zero: "0", one: "1" } }, { carried: "sign", from: "form.writtenExponent" }] },
      },
    },
    // The PoS-less stem, a numeric prefix's left half (numeric-derivation.md), spelled CV only: shorthand (`+3`, `#e`)
    // is for free numbers, never inside a prefix. The stacked markers `ua` (±) and `oe` (calendar ordinal) give no
    // prefix (unassigned-reserved.md#numeric-prefixes), by the job the marker reads as, so a marker that only starts
    // with one is not left out.
    {
      id: "PoslessNumberStem.1",
      shape: {
        parts: [{ notFollowedBy: { seq: [{ name: "m", set: "form.numberMarker" }, { jobOf: "m", notJobs: ["label"] }] } }, { name: "label", set: "form.numberMarker", jobs: ["label"] }, { notFollowedBy: { set: "form.letter", jobs: ["backVowel"] } }, { name: "body", shape: "SpeechCodeBody" }],
        fields: { marker: { carried: "label", from: "form.writtenMarker" }, groups: { given: "body" } },
        priority: 2,
      },
    },
    {
      id: "PoslessNumberStem.2",
      shape: {
        parts: [{ name: "marker", set: "form.numberMarker" }, { jobOf: "marker", notJobs: ["errorBound", "labelRank"] }, { name: "body", shape: "SpeechDigitGroups" }, { optional: { name: "digitless", shape: "SpeechDigitlessTail" } }],
        fields: { marker: { carried: "marker", from: "form.writtenMarker", twin: { labelRank: "label" } }, groups: { given: "body" }, digitlessExp: { given: "digitless" } },
        rewrite: ["foldDigitlessTail", "foldBareExponent"],
        priority: 1,
      },
    },

    // Role letter, or hosted `/b/` `bl-` (clause.md#extra-nouns), before a number or a writing span.
    { id: "RolePrefix.1", shape: { parts: [{ name: "pos", set: "form.roleLetter", jobs: ["extraNoun"] }, { set: "form.wordMark", jobs: ["hosted"] }], fields: { pos: { job: "pos" }, bl: { constant: true } }, priority: 2 } },
    { id: "RolePrefix.2", shape: { parts: [{ name: "pos", set: "form.roleLetter" }], fields: { pos: { job: "pos" } }, priority: 1 } },
    // A noun-shaped content word may also end in **-ln**: one thing the name applies to (word-endings.md#name-instance--ln).
    { id: "NounEnding.1", shape: { parts: [{ name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["nameInstance"] }], value: { job: "ending" }, priority: 2 } },
    { id: "NounEnding.2", shape: { parts: [{ name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }], value: { job: "ending" }, priority: 1 } },
    { id: "PluralSuffix.1", shape: { parts: [{ set: "form.pluralMark" }], value: { constant: true } } },
    { id: "ContentRoot.1", shape: { parts: [{ name: "first", set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }, { name: "rest", shape: "RootTail" }], value: { concat: [{ text: "first" }, { given: "rest" }] } } },
    // A place-name root with a consonant cluster (phonology.md#place-name-roots): a vowel first and last, no vowel run,
    // and no **-l** / **-m** + `r` (the closed root-first numeric shape). Only a plain content word or a citation takes
    // one; compounds and seams take ordinary roots.
    {
      id: "ClusterRoot.1",
      shape: {
        parts: [{ name: "root", capture: { seq: [{ set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }, { repeat: { seq: [{ repeat: { set: "form.letter", jobs: ["glottalFricative", "labialGlide", "alveolarStop", "palatalGlide", "labialStop", "velarStop", "alveolarFricative", "labialNasal", "alveolarNasal", "labiodentalFricative", "lateral", "approximant"] } }, { set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }] } }] } }, { check: "clusterRootOk", of: ["root"] }],
        value: { text: "root" },
      },
    },
    {
      id: "RootTail.1",
      shape: {
        parts: [{ name: "tail", capture: { repeat: { seq: [{ set: "form.letter", jobs: ["glottalFricative", "labialGlide", "alveolarStop", "palatalGlide", "labialStop", "velarStop", "alveolarFricative", "labialNasal", "alveolarNasal", "labiodentalFricative", "lateral", "approximant"] }, { set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }] } } }],
        value: { text: "tail" },
      },
    },
  ],
};
