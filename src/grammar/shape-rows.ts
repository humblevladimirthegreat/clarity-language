// The shape rows of the word grammar (grammar-tables.md#shape-rows): each alternative of the 37 rules of
// src/parse/word.peggy that state a word's shape, as a row in the shape terms, in the rule's order. Two choices whose
// order matters are rules of their own: `PlainRoot` (a cluster root before a plain one) and `CitedCompound`
// (citation's compounds). A `shape` part names a rule of these rows, or a rule that stays hand-written
// (src/parse/word-shape-fns.ts): the number body's three stems, a span's payload, a hook compound and the hooked join's
// generated hooks. `{ notFollowedBy: { rest: true } }` is the word's end, `WordEnd`. Every rule of these rows is
// generated from them into the grammar (src/parse/word-shape-rules.ts), with the word's `raw` and the probes.
import type { GrammarFile } from "./types.js";

export const grammar = {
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
        fields: { pos: { code: "pos" }, gl: { constant: true }, ending: { fn: "spanEnding", of: ["marks"] }, "family.kind": { constant: "writingSpan" }, "family.bracket": { given: "bracketed", field: "bracket" }, "family.payload": { given: "bracketed", field: "payload" }, "family.marks": { first: [{ given: "marks" }], default: { constant: [] } } },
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
    { id: "WritingMarks.1", shape: { parts: [{ name: "marks", repeat: { glyph: ["^@", "@", "~"] } }], value: { list: "marks" } } },

    // Plural **-x** parses on any number; enforce keeps it to plural labels (numbers.md § Labels). A written word with
    // nothing after its marker symbol stops there (`g+`, `g~+`), with no ending letter (number-markers.md#body).
    {
      id: "freeNumber.1",
      shape: {
        parts: [{ name: "role", shape: "RolePrefix" }, { optional: { name: "mark", shape: "WritingEndingMark" } }, { name: "stem", shape: "WritingNumberStem" }, { optional: { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] } }, { check: "endingAfterBody", of: ["ending", "stem"] }, { optional: { name: "plural", shape: "PluralSuffix" } }],
        inherit: ["role"],
        fields: { ending: { first: [{ carried: "mark", values: { "~": "m", "@": "n", "=": "r" } }, { code: "ending" }], default: { constant: "l" } }, plural: { present: "plural" }, "family.kind": { constant: "number" }, "family.stem": { given: "stem" }, "family.writingEndingMark": { given: "mark" } },
      },
    },
    {
      id: "freeNumber.2",
      shape: {
        parts: [{ name: "role", shape: "RolePrefix" }, { optional: { name: "mark", shape: "WritingEndingMark" } }, { name: "stem", shape: "SpeechNumberStem" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        inherit: ["role"],
        fields: { ending: { first: [{ carried: "mark", values: { "~": "m", "@": "n", "=": "r" } }, { code: "ending" }] }, plural: { present: "plural" }, "family.kind": { constant: "number" }, "family.stem": { given: "stem" }, "family.writingEndingMark": { given: "mark" } },
      },
    },
    { id: "WritingEndingMark.1", shape: { parts: [{ name: "mark", glyph: ["~", "@", "="] }], value: { code: "mark" } } },

    // Hooks: prefix-less, the ending required; -r on a simplex vowel, an extra-noun point-back, or a range hook; no -x.
    { id: "hook.1", shape: { parts: [{ name: "form", shape: "HookForm" }, { notFollowedBy: { rest: true } }], fields: { ending: { fn: "lastLetter", of: ["form"] }, "family.kind": { constant: "hook" }, "family.form": { given: "form" } } } },
    { id: "HookForm.1", shape: { parts: [{ name: "form", capture: { seq: [{ set: "form.vowelSeries" }, { set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "named", "resume"] }] } }], value: { code: "form" } } },

    {
      id: "prefixedWord.1",
      shape: {
        parts: [{ name: "pos", set: "form.roleLetter", jobs: ["adjective"] }, { set: "form.wordMark", jobs: ["hosted"] }, { name: "body", shape: "PrefixedBody" }],
        fields: { pos: { code: "pos" }, gl: { constant: true }, ending: { given: "body", field: "ending" }, plural: { given: "body", field: "plural" }, family: { given: "body", field: "family" } },
      },
    },
    {
      id: "prefixedWord.2",
      shape: {
        parts: [{ name: "pos", set: "form.roleLetter", jobs: ["extraNoun"] }, { set: "form.wordMark", jobs: ["hosted"] }, { name: "body", shape: "PrefixedBody" }, { check: "blBodyOk", of: ["body"] }],
        fields: { pos: { code: "pos" }, bl: { constant: true }, ending: { given: "body", field: "ending" }, plural: { given: "body", field: "plural" }, family: { given: "body", field: "family" } },
      },
    },
    {
      id: "prefixedWord.3",
      shape: {
        parts: [{ name: "pos", set: "form.roleLetter", jobs: ["adverb"] }, { name: "body", shape: "sayWord" }],
        fields: { pos: { code: "pos" }, ending: { given: "body", field: "ending" }, plural: { given: "body", field: "plural" }, family: { given: "body", field: "family" } },
        priority: 2,
      },
    },
    {
      id: "prefixedWord.4",
      shape: {
        parts: [{ name: "pos", set: "form.roleLetter" }, { name: "body", shape: "PrefixedBody" }, { check: "bodyPosOk", of: ["pos", "body"] }],
        fields: { pos: { code: "pos" }, ending: { given: "body", field: "ending" }, plural: { given: "body", field: "plural" }, family: { given: "body", field: "family" } },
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
        fields: { ending: { code: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "tag" }, "family.vowels": { letters: "vowels" } },
      },
    },
    // Say words (feelings.md#say-words): `w` + label reach + whose say (`z` / `d` / `b` / `v`) + answer vowel + **-l** /
    // **-m** / **-r** (`hwavam`, `hwadum`). A consonant after the reach vowel keeps it apart from a tag (`zwar`). Only on
    // `/h/`: elsewhere the shape is a role pointer's.
    {
      id: "sayWord.1",
      shape: {
        parts: [{ set: "form.wordMark", jobs: ["roleMarker"] }, { name: "reach", shape: "SeamVowel" }, { name: "part", set: "form.roleLetter", jobs: ["subject", "object", "extraNoun", "verb"] }, { name: "answer", set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "resume"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { code: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "say" }, "family.reach": { given: "reach" }, "family.part": { code: "part" }, "family.answer": { code: "answer" } },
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
        parts: [{ set: "form.wordMark", jobs: ["roleMarker"] }, { name: "reach", shape: "SeamVowel" }, { name: "part", set: "form.roleLetter", jobs: ["stance", "subject", "object", "extraNoun", "adverb", "adjective", "act", "nextDescriber", "joiner", "verb"] }, { name: "pointer", set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["resume", "concrete", "abstract"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { code: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "pointer" }, "family.leftRoots": { constant: [] }, "family.reachVowel": { given: "reach" }, "family.part": { code: "part" }, "family.pointerVowel": { code: "pointer" } },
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
        parts: [{ set: "form.wordMark", jobs: ["roleMarker"] }, { name: "reach", shape: "SeamVowel" }, { name: "part", set: "form.roleLetter", jobs: ["stance", "subject", "object", "extraNoun", "adverb", "adjective", "act", "nextDescriber", "joiner"] }, { name: "roots", repeat: { shape: "ContentRoot" }, separator: { set: "form.wordMark", jobs: ["compoundSeam"] } }, { optional: { seq: [{ set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "stance", set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }] } }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { code: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "role" }, "family.leftRoots": { constant: [] }, "family.reachVowel": { given: "reach" }, "family.part": { code: "part" }, "family.rightRoots": { list: "roots" }, "family.stanceVowel": { code: "stance" } },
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
        fields: { ending: { code: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "hookPrefix" }, "family.leftRoots": { constant: [] }, "family.hook": { concat: [{ given: "vowels" }, { first: [{ code: "zone" }], default: { constant: "l" } }] }, "family.rightRoots": { list: "roots" }, "family.reachVowel": { given: "reach" } },
      },
    },
    // The extra-noun hooks' vowels (hooks.md#extra-noun-intermediate); other pairs (`ea`, `ou`, …) have no hook.
    { id: "HookPrefixVowels.1", shape: { parts: [{ name: "vowels", set: "form.vowelSeries" }], value: { code: "vowels" } } },
    // Simplex or stacked seam after mid-word `th` (sakes.md; label-seams.md#label-reach).
    { id: "SeamVowel.1", shape: { parts: [{ name: "vowels", set: "form.vowelSeries" }], value: { code: "vowels" } } },
    // Sakes: sake root + `th` + stance vowel (sakes.md); optional emotion tail = horizon letter + urge hook vowel(s)
    // (field `locus`), then the duration ending (how-you-feel.md#feeling-word). On a non-sake host the tailed shape is a
    // viewpoint lateral (classify.ts).
    {
      id: "ValueCompound.1",
      shape: {
        parts: [{ name: "host", shape: "CompoundHost" }, { set: "form.wordMark", jobs: ["reachSeam"] }, { name: "stance", shape: "SeamVowel" }, { optional: { seq: [{ name: "horizon", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "resume"] }, { name: "locus", set: "form.vowelSeries" }] } }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { code: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "sake" }, "family.leftRoots": { given: "host" }, "family.stanceVowel": { given: "stance" }, "family.horizon": { code: "horizon" }, "family.locus": { code: "locus" } },
      },
    },
    // Viewpoint lateral: direction + `th` + whose facing counts (viewpoint.md#a-side-of-a-facing-person).
    // **-r** resumes the anchor (`hewezathuzozer` *on Uzozen's left*).
    {
      id: "LateralCompound.1",
      shape: {
        parts: [{ name: "dir", shape: "ContentRoot" }, { set: "form.wordMark", jobs: ["reachSeam"] }, { name: "anchor", shape: "CompoundHost" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { code: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "lateral" }, "family.leftRoots": { list: "dir" }, "family.rightRoots": { given: "anchor" } },
      },
    },
    // Ability (or conversation-length bid on a name): host + `x` + vowel.
    {
      id: "AbilityCompound.1",
      shape: {
        parts: [{ name: "host", shape: "CompoundHost" }, { set: "form.wordMark", jobs: ["compoundSeam"] }, { name: "stance", set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { code: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "ability" }, "family.leftRoots": { given: "host" }, "family.stanceVowel": { code: "stance" } },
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
        fields: { ending: { code: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "x" }, "family.xFamily": { constant: "numeric" }, "family.leftRoots": { constant: [] }, "family.rightRoots": { list: "roots" }, "family.numberStem": { given: "stem" }, "family.approx": { present: "approx" } },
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
        fields: { ending: { code: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "joinMarker" }, "family.series": { code: "series" }, "family.hook": { given: "hook" } },
      },
    },
    // A hooked join's hook as its code: a hook the hook sets hold by its written form, any other by its vowels and
    // ending, which classify.ts rejects or reads as written.
    { id: "HookedJoinHook.1", shape: { parts: [{ name: "hook", shape: "GeneratedHookedJoinHook" }, { followedBy: { set: "form.wordMark", jobs: ["compoundSeam"] } }], value: { given: "hook" }, priority: 2 } },
    { id: "HookedJoinHook.2", shape: { parts: [{ name: "vowels", shape: "HookPrefixVowels" }, { optional: { name: "end", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["abstract", "resume"] } }], value: { concat: [{ given: "vowels" }, { first: [{ code: "end" }], default: { constant: "l" } }] }, priority: 1 } },
    {
      id: "joinMarker.1",
      shape: {
        parts: [{ name: "series", set: "parser.STAND_IN_CONSTRUCTIONS" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["standInLocked", "standInOpen", "standInNamed", "standInBack"] }, { notFollowedBy: { rest: true } }],
        fields: { ending: { code: "ending" }, plural: { unset: true }, "family.kind": { constant: "joinMarker" }, "family.series": { code: "series" } },
        priority: 2,
      },
    },
    {
      id: "joinMarker.2",
      shape: {
        parts: [{ name: "series", set: "parser.JOIN_SERIES" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { code: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "joinMarker" }, "family.series": { code: "series" } },
        priority: 1,
      },
    },
    // `-rth` on two vowels (`daerth`) reads as a join word with the stand-in's ending so that its row
    // (`reserved.standInSeries`, `reserved.standInRole.yx`) rejects it, as it does `-rl` / `-rm` (`daerl`).
    {
      id: "joinMarker.3",
      shape: {
        parts: [{ name: "series", set: "parser.JOIN_SERIES" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["standInBack"] }, { notFollowedBy: { rest: true } }],
        fields: { ending: { code: "ending" }, plural: { unset: true }, "family.kind": { constant: "joinMarker" }, "family.series": { code: "series" } },
        priority: 1,
      },
    },
    // `-ln` on a join series (`daln`, `zaeln`) reads as a join word with the name ending so that its row
    // (`reserved.joinNameInstance`) rejects it, where the word grammar had no reading of it.
    {
      id: "joinMarker.4",
      shape: {
        parts: [{ name: "series", set: "parser.JOIN_SERIES" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["nameInstance"] }, { notFollowedBy: { rest: true } }],
        fields: { ending: { code: "ending" }, plural: { unset: true }, "family.kind": { constant: "joinMarker" }, "family.series": { code: "series" } },
      },
    },

    {
      id: "plainContent.1",
      shape: {
        parts: [{ glyph: ["<"] }, { name: "payload", shape: "ForeignPayload" }, { glyph: [">"] }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }],
        fields: { ending: { code: "ending" }, plural: { unset: true }, "family.kind": { constant: "foreign" }, "family.payload": { given: "payload" } },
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
        parts: [{ optional: { name: "mark", shape: "WritingEndingMark" } }, { name: "stem", shape: "WritingNumberStem" }, { check: "citedNumberHasBody", of: ["stem", "mark"] }, { optional: { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] } }, { check: "endingAfterBody", of: ["ending", "stem"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { first: [{ carried: "mark", values: { "~": "m", "@": "n", "=": "r" } }, { code: "ending" }], default: { constant: "l" } }, plural: { present: "plural" }, "family.kind": { constant: "number" }, "family.stem": { given: "stem" }, "family.writingEndingMark": { given: "mark" } },
      },
    },
    {
      id: "numberCitation.2",
      shape: {
        parts: [{ name: "stem", shape: "SpeechNumberStem" }, { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }, { optional: { name: "plural", shape: "PluralSuffix" } }, { notFollowedBy: { rest: true } }],
        fields: { ending: { code: "ending" }, plural: { present: "plural" }, "family.kind": { constant: "number" }, "family.stem": { given: "stem" } },
      },
    },

    // Role letter, or hosted `/b/` `bl-` (clause.md#extra-nouns), before a number or a writing span.
    { id: "RolePrefix.1", shape: { parts: [{ name: "pos", set: "form.roleLetter", jobs: ["extraNoun"] }, { set: "form.wordMark", jobs: ["hosted"] }], fields: { pos: { code: "pos" }, bl: { constant: true } }, priority: 2 } },
    { id: "RolePrefix.2", shape: { parts: [{ name: "pos", set: "form.roleLetter" }], fields: { pos: { code: "pos" } }, priority: 1 } },
    // A noun-shaped content word may also end in **-ln**: one thing the name applies to (word-endings.md#name-instance--ln).
    { id: "NounEnding.1", shape: { parts: [{ name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["nameInstance"] }], value: { code: "ending" }, priority: 2 } },
    { id: "NounEnding.2", shape: { parts: [{ name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] }], value: { code: "ending" }, priority: 1 } },
    { id: "PluralSuffix.1", shape: { parts: [{ set: "form.pluralMark" }], value: { constant: true } } },
    { id: "ContentRoot.1", shape: { parts: [{ name: "first", set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }, { name: "rest", shape: "RootTail" }], value: { concat: [{ code: "first" }, { given: "rest" }] } } },
    // A place-name root with a consonant cluster (phonology.md#place-name-roots): a vowel first and last, no vowel run,
    // and no **-l** / **-m** + `r` (the closed root-first numeric shape). Only a plain content word or a citation takes
    // one; compounds and seams take ordinary roots.
    {
      id: "ClusterRoot.1",
      shape: {
        parts: [{ name: "root", capture: { seq: [{ set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }, { repeat: { seq: [{ repeat: { set: "form.letter", jobs: ["glottalFricative", "labialGlide", "alveolarStop", "palatalGlide", "labialStop", "velarStop", "alveolarFricative", "labialNasal", "alveolarNasal", "labiodentalFricative", "lateral", "approximant"] } }, { set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }] } }] } }, { check: "clusterRootOk", of: ["root"] }],
        value: { code: "root" },
      },
    },
    {
      id: "RootTail.1",
      shape: {
        parts: [{ name: "tail", capture: { repeat: { seq: [{ set: "form.letter", jobs: ["glottalFricative", "labialGlide", "alveolarStop", "palatalGlide", "labialStop", "velarStop", "alveolarFricative", "labialNasal", "alveolarNasal", "labiodentalFricative", "lateral", "approximant"] }, { set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }] } } }],
        value: { code: "tail" },
      },
    },
  ],
} satisfies GrammarFile;
