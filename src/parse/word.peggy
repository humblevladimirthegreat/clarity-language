{{
  // Role + ability (`gwezuduyexal` *can be a teacher*) is classification only: `/ɡ/`. On `/h/` the pointer shape is a
  // say word's (`hwazam`), never a pointer.
  function bodyPosOk(pos, body) {
    const f = body.family;
    if (f && f.kind === "x" && f.xFamily === "pointer" && pos === "h") return false;
    return !(f && f.kind === "x" && f.xFamily === "role" && f.stanceVowel) || pos === "g";
  }

  // An x-word body, which the shape rows generate, leaves out a plural it has not, so its word's `plural` drops when
  // missing as a false one does; a hand-written body with no plural keeps it, undefined.
  function makeWord(raw, fields) {
    const word = { raw, ...fields };
    if (word.gl === false) delete word.gl;
    if (word.bl === false) delete word.bl;
    if (word.plural === false || (word.plural === undefined && word.family && word.family.kind === "x")) delete word.plural;
    if (word.ending === undefined) delete word.ending;
    return word;
  }

  // The analysis a generated shape rule gives (src/parse/word-shape-rules.ts, grammar-tables.md#shape-terms): its fields
  // in order, each keyed by its path, an object made for a path's head where it first stands, and a field whose value is
  // missing (undefined, null) or false dropped.
  function shapeFields(fields) {
    const out = {};
    for (const [path, value] of fields) {
      if (value === undefined || value === null || value === false) continue;
      const keys = path.split(".");
      let at = out;
      for (const key of keys.slice(0, -1)) at = at[key] ??= {};
      at[keys[keys.length - 1]] = value;
    }
    return out;
  }

  // A shape value's `concat`: the values that are not missing, joined, else the default.
  function shapeConcat(values, fallback) {
    const present = values.filter((value) => value !== undefined && value !== null);
    return present.length > 0 ? present.join("") : fallback;
  }

  // A capture's `code`: the codes of every part it read, joined, so a root reads its default spelling.
  function shapeCode(value) {
    if (Array.isArray(value)) return value.map(shapeCode).join("");
    return value === undefined || value === null ? "" : value;
  }

  // A hosted `/b/` (`bl-`) is a complement: a content word, pronoun, pointer, tag, number, span,
  // stand-in (`blarl`), or a join, which is the whole complement when it has no items (`blar`, `blal`) and may take
  // `bl-` after hosted items too. A named join (`blan`) and a hook compound take none (clause.md#extra-nouns).
  function blBodyOk(body) {
    const f = body.family;
    if (f.kind === "hookCompound") return false;
    return f.kind !== "joinMarker" || ["r", "l", "m", "rl", "rm", "rn", "rth"].includes(body.ending);
  }

  function contentFamily(roots) {
    return { kind: "content", roots };
  }

  function numberFamily(stem, writingEndingMark) {
    const family = { kind: "number", stem };
    if (writingEndingMark) family.writingEndingMark = writingEndingMark;
    return family;
  }

  function xFamily(name, extra) {
    return { kind: "x", xFamily: name, ...extra };
  }

  function writingSpanFamily(bracket, payload, marks) {
    return {
      kind: "writingSpan",
      bracket,
      payload,
      marks: marks || [],
    };
  }

  // The written marker of a spoken one, by the spoken marker's job (number-markers.md#body).
  const WRITTEN_MARKERS = {
    plus: "+", minus: "-", rank: "#", rankFromEnd: "#-", label: "_", labelRank: "_", negativeLabel: "_-", errorBound: "+-",
  };

  // A mantissa + bare wa / wu is one digitless-exp stem (`bawa` = `1e`), in both spellings (`g+1e`): a `0` or `1` on
  // any marker, and any mantissa, several digits or a decimal, on a hyperbole's marker `+`, `-`, `#` (`gewa` = `3e`,
  // `bayebawa` = `1.1e`; special-values.md#hyperbole).
function foldDigitlessTail(stem, digitless) {
  const only = stem.groups.length === 1 ? stem.groups[0] : null;
  const zeroOrOne = only && Object.keys(only).length === 1 && (only.mantissa === "0" || only.mantissa === "1");
  const hyperbole =
    only && only.mantissa !== undefined && Object.keys(only).every((k) => k === "mantissa" || k === "decimal") &&
    !stem.calendarOrdinal && (stem.marker === "+" || stem.marker === "-" || stem.marker === "#");
  if ((zeroOrOne || hyperbole) && (digitless === "e" || digitless === "e-")) {
    stem.groups = [];
    stem.digitlessExp = only.mantissa + digitless;
  } else stem.digitlessExp = digitless;
}

// A code's fields (number-markers.md#letter-codes): no comma, spoken `the`, stands between a letter and a digit, in
// either order (`_b,12`, `_1,b`), since the switch is audible; one between two digits or two letters splits two fields.
function codeFieldsOk(groups) {
  const isDigit = (c) => c >= "0" && c <= "9";
  for (let i = 1; i < groups.length; i++) {
    const left = groups[i - 1].code ?? groups[i - 1].mantissa;
    const right = groups[i].code ?? groups[i].mantissa;
    if (isDigit(left[left.length - 1]) !== isDigit(right[0])) return false;
  }
  return true;
}

// A numeric prefix's body (numeric-derivation.md, unassigned-reserved.md#numeric-prefixes): no percentage points
// (`yu`), and none of the open cells: `+e0`, `+0e0`, `±Ne0`, `±0e-0`, `#0e0`, `-e-0`, `-e-N` past two,
// the bare `+e-N` (a kind has no band below tens), `-eN`, `-N%`, and a rank (`#`, `#-`) with exponent digits,
// a decimal or a percent (a hyperbole keeps its decimal mantissa: `#1.1e`). A `#-` body with a digitless exponent
// is `specialValueMarker` (enforce-word.ts).
// The stacked markers (`errorBound` and `labelRank`) are left out by the grammar (PoslessNumberStem), by the job
// its marker reads as, so a marker that only starts with one is not.
function numericBodyOk(stem) {
  if (stem.groups.some((g) => g.percent === "yu")) return false;
  const { marker } = stem;
  const rank = marker === "#" || marker === "#-";
  if (rank && (stem.groups.some((g) => g.exponentDigits !== undefined) || /e-?\d/.test(stem.digitlessExp ?? ""))) return false;
  if (rank && !stem.digitlessExp && stem.groups.some((g) => g.decimal || g.percent)) return false;
  if (marker === "-" && stem.groups.some((g) => g.percent)) return false;
  if (stem.groups.length === 0) {
    const exp = stem.digitlessExp ?? "";
    if (marker === "+" && (exp === "e0" || /^e-\d+$/.test(exp))) return false;
    if (marker === "-" && /^e\d+$/.test(exp)) return false;
    if (marker === "-" && /^e-\d+$/.test(exp) && (Number(exp.slice(2)) === 0 || Number(exp.slice(2)) >= 3)) return false;
    return true;
  }
  const only = stem.groups.length === 1 ? stem.groups[0] : null;
  if (!only || only.mantissa === undefined || !only.exponentSign) return true;
  const keys = Object.keys(only).filter((k) => k !== "hasJa");
  if (keys.length !== 3) return true;
  const expZero = only.exponentDigits === "0" && (only.exponentSign === "wa" || only.mantissa === "0");
  if ((marker === "+" || marker === "-") && expZero) return false;
  return true;
}

// A lone exponent group is the writing's digitless-exp body (`rawage` = `+e3`).
function foldBareExponent(stem) {
  const only = stem.groups.length === 1 ? stem.groups[0] : null;
  if (!only || !only.exponentSign || only.exponentDigits === undefined || only.percent || only.decimal) return;
  const exp = (only.exponentSign === "wa" ? "e" : "e-") + only.exponentDigits;
  const keys = Object.keys(only).filter((k) => k !== "hasJa");
  if (keys.length === 2) {
    stem.groups = [];
    stem.digitlessExp = exp;
  }
}

  // `^@` is the span's **-ln** (one thing the name applies to), `@` its **-n**, `~` its **-m** (spans.md#when-required).
  function spanEnding(marks) {
    if (marks && marks.includes("^@")) return "ln";
    if (marks && marks.includes("@")) return "n";
    if (marks && marks.includes("~")) return "m";
    return "l";
  }

  function endingFromWritingMark(mark, fallback) {
    if (mark === "~") return "m";
    if (mark === "@") return "n";
    if (mark === "=") return "r";
    return fallback;
  }

  function compactGroup(group) {
    const out = {};
    for (const [key, value] of Object.entries(group)) {
      if (value !== undefined && value !== null && value !== false && value !== "") out[key] = value;
    }
    return out;
  }

  // generated: forms EXTRA_NOUN_HOOKS
  const EXTRA_NOUN_HOOKS = { "ael": "ael", "aem": "aem", "aol": "aol", "aom": "aom", "oel": "oel", "oem": "oem", "ual": "ual", "uam": "uam", "uel": "uel", "uem": "uem", "uol": "uol", "uom": "uom", "al": "al", "am": "am", "el": "el", "em": "em", "ol": "ol", "om": "om", "ul": "ul", "um": "um" };
  // /generated
  // generated: forms ROOT_LETTERS
  const ROOT_VOWELS = "aeou";
  const ROOT_CONS = "hwdybgzmnvlr";
  // /generated

  function isVcvRoot(root) {
    if (!root || root.length % 2 === 0) return false;
    for (let i = 0; i < root.length; i++) {
      const ch = root[i];
      if (i % 2 === 0) {
        if (ROOT_VOWELS.indexOf(ch) < 0) return false;
      } else if (ROOT_CONS.indexOf(ch) < 0) return false;
    }
    return true;
  }

  function splitHookCompound(cite) {
    let body = cite;
    if (body.charAt(body.length - 1) === "x") body = body.slice(0, -1);
    for (const hook of Object.keys(EXTRA_NOUN_HOOKS)) {
      if (body.length < hook.length + 4 || body.slice(-hook.length) !== hook) continue;
      const leftCite = body.slice(0, -hook.length);
      const leftEnding = leftCite.charAt(leftCite.length - 1);
      if (leftEnding !== "l" && leftEnding !== "m") continue;
      const leftRoot = leftCite.slice(0, -1);
      if (!isVcvRoot(leftRoot) || leftRoot.length < 3) continue;
      return { leftRoot: leftRoot, leftEnding: leftEnding, hook: EXTRA_NOUN_HOOKS[hook] };
    }
    return null;
  }
}}

// ── Top level ────────────────────────────────────────────────────────────────

start
  = word:Word EOF { return word; }

words
  = head:Word tail:(WS+ w:Word { return w; })* WS* EOF {
      return [head, ...tail];
    }

WS = [ \t\n\r]+

EOF = !.

WordEnd = &(WS / EOF)

NumberBodyEnd = &(Ending / PluralSuffix EOF / WS / EOF)

Word
  = writingSpan
  / freeNumber
  / hook
  / prefixedWord
  / citation

// Independent probes for the ambiguity checker (not used by ordinary parse).
probe_writingSpan = word:writingSpan EOF { return word; }
probe_freeNumber = word:freeNumber EOF { return word; }
probe_hook = word:hook EOF { return word; }
probe_prefixedWord = word:prefixedWord EOF { return word; }
probe_citation = word:citation EOF { return word; }
// A PoS-less number stem alone, with no numericBodyOk test: the word-shape matcher reads a rejected body with it.
probe_numberStem = s:PoslessNumberStem EOF { return s; }

probe_prefixedX
  = pos:AdjectivePos HostedMark body:xWord EOF {
      return makeWord(text(), {
        pos,
        gl: true,
        ending: body.ending,
        plural: body.plural,
        family: body.family,
      });
    }
  / pos:ExtraNounPos HostedMark body:xWord EOF {
      return makeWord(text(), {
        pos,
        bl: true,
        ending: body.ending,
        plural: body.plural,
        family: body.family,
      });
    }
  / pos:Pos body:xWord &{ return bodyPosOk(pos, body); } EOF {
      return makeWord(text(), {
        pos,
        ending: body.ending,
        plural: body.plural,
        family: body.family,
      });
    }

probe_prefixedPlain
  = pos:AdjectivePos HostedMark body:plainContent EOF {
      return makeWord(text(), {
        pos,
        gl: true,
        ending: body.ending,
        plural: body.plural,
        family: body.family,
      });
    }
  / pos:ExtraNounPos HostedMark body:plainContent EOF {
      return makeWord(text(), {
        pos,
        bl: true,
        ending: body.ending,
        plural: body.plural,
        family: body.family,
      });
    }
  / pos:Pos body:plainContent EOF {
      return makeWord(text(), {
        pos,
        ending: body.ending,
        plural: body.plural,
        family: body.family,
      });
    }

probe_prefixedJoin
  = pos:AdjectivePos HostedMark body:joinMarker EOF {
      return makeWord(text(), {
        pos,
        gl: true,
        ending: body.ending,
        plural: body.plural,
        family: body.family,
      });
    }
  / pos:Pos body:joinMarker EOF {
      return makeWord(text(), {
        pos,
        ending: body.ending,
        plural: body.plural,
        family: body.family,
      });
    }

// ── Writing bracket atoms (`[]` `()`; `<>` is foreign / opaque) ────────

writingSpan
  = pos:AdjectivePos HostedMark marks:WritingMarks? bracketed:BracketedPayload WordEnd
    &{ return !(bracketed.bracket === "[" || bracketed.bracket === "(") || bracketed.payload.trim() !== "="; }
    {
      return makeWord(text(), {
        pos,
        gl: true,
        ending: spanEnding(marks),
        family: writingSpanFamily(bracketed.bracket, bracketed.payload, marks),
      });
    }
  / role:RolePrefix marks:WritingMarks? bracketed:BracketedPayload WordEnd
    &{ return !(bracketed.bracket === "[" || bracketed.bracket === "(") || bracketed.payload.trim() !== "="; }
    {
      const ending = spanEnding(marks);
      return makeWord(text(), {
        ...role,
        ending,
        family: writingSpanFamily(bracketed.bracket, bracketed.payload, marks),
      });
    }

WritingMarks
  = marks:("^@" / "@" / "~")+ { return marks; }

BracketedPayload
  = "[" payload:SquareInner "]" { return { bracket: "[", payload }; }
  / "(" payload:RoundInner ")" { return { bracket: "(", payload }; }
  / "<" payload:$((!">" .)*) ">" { return { bracket: "<", payload }; }
  // A close-all `|` closes every span still open, so a span of the same bracket pair may stay open inside
  // (`d[ azozon d[ abezum |]`, span-nesting.md#close-forms-complete-editorial-close-all).
  / "[" payload:$((OpaqueIsland / !"|]" .)* "|") "]" { return { bracket: "[", payload }; }
  / "(" payload:$((OpaqueIsland / !"|)" .)* "|") ")" { return { bracket: "(", payload }; }
  // The `|` closes them whatever their brackets, so the bracket after it may be an inner span's
  // (`d[ azozon th(hugowul |)`).
  / "[" payload:$((OpaqueIsland / !"|)" .)* "|") ")" { return { bracket: "[", payload }; }
  / "(" payload:$((OpaqueIsland / !"|]" .)* "|") "]" { return { bracket: "(", payload }; }

// Native interiors may nest; skip opaque `<>` so `d<]>` does not close `[…]`.
SquareInner
  = chars:SquareChar* { return chars.join(""); }

SquareChar
  = OpaqueIsland
  / "[" inner:SquareInner "]" { return "[" + inner + "]"; }
  / !"]" c:. { return c; }

RoundInner
  = chars:RoundChar* { return chars.join(""); }

RoundChar
  = OpaqueIsland
  / "(" inner:RoundInner ")" { return "(" + inner + ")"; }
  / !")" c:. { return c; }

OpaqueIsland
  = "<" p:$((!">" .)*) ">" { return "<" + p + ">"; }

// ── Free number words (writing + speech) ────────────────────────────────────

// Plural **-x** parses on any number; enforce keeps it to plural labels (numbers.md § Labels). A written word with
// nothing after its marker symbol stops there (`g+`, `g~+`), with no ending letter (number-markers.md#body).
freeNumber
  = role:RolePrefix mark:WritingEndingMark? stem:WritingNumberStem ending:Ending?
    &{ return !ending || stem.groups.length > 0 || !!stem.digitlessExp; } plural:PluralSuffix? {
      return makeWord(text(), {
        ...role,
        ending: endingFromWritingMark(mark, ending || "l"),
        plural: !!plural,
        family: numberFamily(stem, mark || undefined),
      });
    }
  / role:RolePrefix mark:WritingEndingMark? stem:SpeechNumberStem ending:Ending plural:PluralSuffix? WordEnd {
      return makeWord(text(), {
        ...role,
        ending: endingFromWritingMark(mark, ending),
        plural: !!plural,
        family: numberFamily(stem, mark || undefined),
      });
    }

WritingEndingMark
  = "~" / "@" / "="

// Writing-style number stem (mantissa, then exponent — opposite of speech)
WritingNumberStem
  // The marker branch comes first, so the negative label `_-` is not read as a code `_`.
  = marker:WritingMarker body:WritingNumberBody? {
      const stem = { marker, groups: body && body.groups ? body.groups : [] };
      if (body && body.digitlessExp) foldDigitlessTail(stem, body.digitlessExp);
      return stem;
    }
  / "_" "#" body:WritingNumberBody? {
      // Calendar-ordinal date (numbers.md § Time): fields read day, month, year.
      const stem = { marker: "_", calendarOrdinal: true, groups: body && body.groups ? body.groups : [] };
      if (body && body.digitlessExp) stem.digitlessExp = body.digitlessExp;
      return stem;
    }
  / "_" body:WritingCodeBody? {
      return { marker: "_", groups: body || [] };
    }

WritingMarker
  = "_-" / "+-" / "#-" / "#" / "+" / "-"

// A code (`_`, number-markers.md#letter-codes): fields of digits and letters, no exponent or percent. Letters are
// always characters, so the ending comes from the mark (`z@_nl`), never a trailing letter.
WritingCodeBody
  = head:WritingCodeField tail:("," f:WritingCodeField { return f; })* &(PluralSuffix EOF / WS / EOF)
    &{ return codeFieldsOk([head, ...tail]); } {
      return [head, ...tail];
    }

WritingCodeField
  = m:WritingMantissa !CodeLetter { return compactGroup({ mantissa: m.digits, decimal: m.decimal }); }
  // After the point a code holds letters, as a field after a comma does (`_101.9vm`); a count keeps digits.
  / chars:$(Digit* "." (CodeLetter / Digit)+) { return { code: chars }; }
  / chars:$((CodeLetter / Digit)+) { return { code: chars }; }

// generated: forms CodeLetter
CodeLetter
  = "th" { return "th"; }
  / "b" { return "b"; }
  / "d" { return "d"; }
  / "g" { return "g"; }
  / "h" { return "h"; }
  / "z" { return "z"; }
  / "v" { return "v"; }
  / "r" { return "r"; }
  / "l" { return "l"; }
  / "n" { return "n"; }
  / "m" { return "m"; }
  / "w" { return "w"; }
  / "y" { return "y"; }
  / "u" { return "u"; }
  / "a" { return "a"; }
  / "o" { return "o"; }
  / "e" { return "e"; }
// /generated

WritingNumberBody
  = digitless:WritingDigitlessExp NumberBodyEnd {
      return { groups: [], digitlessExp: digitless };
    }
  / head:WritingDigitGroup tail:("," g:WritingDigitGroup { return g; })* digitless:WritingDigitlessExp? NumberBodyEnd {
      const out = { groups: [head, ...tail] };
      if (digitless) out.digitlessExp = digitless;
      return out;
    }

WritingDigitGroup
  = mantissa:WritingMantissa exp:WritingExponent? percent:WritingPercent? {
      return compactGroup({
        mantissa: mantissa.digits,
        decimal: mantissa.decimal,
        exponentSign: exp && exp.sign,
        exponentDigits: exp && exp.digits,
        percent,
      });
    }
  / exp:WritingExponent percent:WritingPercent? {
      return compactGroup({
        exponentSign: exp.sign,
        exponentDigits: exp.digits,
        percent,
      });
    }
  / percent:WritingPercent {
      return compactGroup({ percent });
    }

WritingExponent
  = "e-" digits:Digit+ { return { sign: "wu", digits: digits.join("") }; } // form: the written exponent letter of a numeral is a glyph, as a digit is (number-markers.md)
  / "e" digits:Digit+ { return { sign: "wa", digits: digits.join("") }; } // form: the written exponent letter of a numeral is a glyph, as a digit is (number-markers.md)

WritingMantissa
  = int:Digit+ "." frac:Digit+ {
      return { digits: int.join("") + "." + frac.join(""), decimal: true };
    }
  / int:Digit+ "." {
      return { digits: int.join("") + ".", decimal: true };
    }
  / "." frac:Digit+ {
      return { digits: "." + frac.join(""), decimal: true };
    }
  / digits:Digit+ {
      return { digits: digits.join("") };
    }

WritingPercent
  = "%*" { return "yu"; }
  / "%" { return "yo"; }

WritingDigitlessExp
  = "0e-" { return "0e-"; } // form: the written exponent letter of a numeral is a glyph, as a digit is (number-markers.md)
  / "0e" { return "0e"; } // form: the written exponent letter of a numeral is a glyph, as a digit is (number-markers.md)
  / "1e-" { return "1e-"; } // form: the written exponent letter of a numeral is a glyph, as a digit is (number-markers.md)
  / "1e" { return "1e"; } // form: the written exponent letter of a numeral is a glyph, as a digit is (number-markers.md)
  / "e-" digits:Digit+ { return "e-" + digits.join(""); } // form: the written exponent letter of a numeral is a glyph, as a digit is (number-markers.md)
  / "e-" { return "e-"; } // form: the written exponent letter of a numeral is a glyph, as a digit is (number-markers.md)
  / "e" digits:Digit+ { return "e" + digits.join(""); } // form: the written exponent letter of a numeral is a glyph, as a digit is (number-markers.md)
  / "e" { return "e"; } // form: the written exponent letter of a numeral is a glyph, as a digit is (number-markers.md)

Digit = [0-9]

// Speech-style: PoS + r + V + groups + ending. Marker normalizes to writing glyphs.
// A label opens a spoken code only when no longer marker starts there: an inventory may spell the label as the
// start of another marker (the label `ro` beside the rank `roe`), which the label alternative would cut short.
SpeechNumberStem
  = !(m:SpeechMarker &{ return m !== "label"; }) LabelMarker !BackVowel body:SpeechCodeBody {
      return { marker: "_", groups: body };
    }
  / marker:SpeechMarker body:SpeechDigitGroups
    digitless:SpeechDigitlessTail? {
      const stem = { marker: WRITTEN_MARKERS[marker], groups: body.groups };
      if (marker === "labelRank") stem.calendarOrdinal = true;
      if (digitless) foldDigitlessTail(stem, digitless);
      else foldBareExponent(stem);
      return stem;
    }


// Groups after the first are opened by the separator `the` (digitless-exponents.md#group-separator).
SpeechDigitGroups
  = head:SpeechDigitGroup tail:(GroupSeparator g:SpeechDigitGroup { return g; })* {
      return { groups: [head, ...tail] };
    }
  / "" { return { groups: [] }; }

// A spoken code: one syllable per character, fields split by `the`. A vowel character follows a break `'`.
SpeechCodeBody
  = head:SpeechCodeField tail:(GroupSeparator f:SpeechCodeField { return f; })* &{ return codeFieldsOk([head, ...tail]); } { return [head, ...tail]; }
  / "" { return []; }

SpeechCodeField
  = m:SpeechMantissa !SpeechCodeLetter { return compactGroup({ mantissa: m.digits, decimal: m.decimal }); }
  // After `ye` a code holds letters (`grebamobayenavemel`), as the written field after its point does.
  / int:SpeechDigitSeq? DecimalPoint frac:(SpeechCodeLetter / SpeechDigitSyllable)+ {
      return { code: (int || "") + "." + frac.join("") };
    }
  / chars:(SpeechCodeLetter / SpeechDigitSyllable)+ { return { code: chars.join("") }; }

// A letter of a spoken code: its letter name, or a vowel after a break `'` (letter-names.md#letter-names).
SpeechCodeLetter
  = LetterName
  / "'" v:Vowel { return v; }

SpeechDigitGroup
  = sign:ExponentSign expDigits:SpeechDigitSeq ExponentEnd mantissa:SpeechMantissa percent:SpeechPercent? {
      return compactGroup({
        exponentSign: sign,
        exponentDigits: expDigits,
        mantissa: mantissa.digits,
        decimal: mantissa.decimal,
        hasJa: true,
        percent,
      });
    }
  / sign:ExponentSign expDigits:SpeechDigitSeq percent:SpeechPercent? {
      return compactGroup({
        exponentSign: sign,
        exponentDigits: expDigits,
        percent,
      });
    }
  / mantissa:SpeechMantissa percent:SpeechPercent? {
      return compactGroup({
        mantissa: mantissa.digits,
        decimal: mantissa.decimal,
        percent,
      });
    }

SpeechMantissa
  = int:SpeechDigitSeq DecimalPoint frac:SpeechDigitSeq {
      return { digits: int + "." + frac, decimal: true };
    }
  / DecimalPoint frac:SpeechDigitSeq {
      return { digits: "." + frac, decimal: true };
    }
  / digits:SpeechDigitSeq {
      return { digits };
    }

// generated: forms SpeechPercent
SpeechPercent
  = "yu" { return "yu"; }
  / "yo" { return "yo"; }
// /generated

// The digits of a run of digit syllables.
SpeechDigitSeq
  = syll:SpeechDigitSyllable+ { return syll.join(""); }

// generated: forms SpeechDigitSyllable
SpeechDigitSyllable
  = "mo" { return "0"; }
  / "ba" { return "1"; }
  / "do" { return "2"; }
  / "ge" { return "3"; }
  / "hu" { return "4"; }
  / "za" { return "5"; }
  / "vo" { return "6"; }
  / "re" { return "7"; }
  / "lu" { return "8"; }
  / "na" { return "9"; }
// /generated

// After the marker: an exponent sign alone, or the digit 0 or 1 and a sign (zero×exp / hyperbole).
SpeechDigitlessTail
  = digit:DigitZeroOrOne? sign:ExponentSign { return (digit || "") + (sign === "wa" ? "e" : "e-"); }

// PoS-less number stem (numeric prefix left half). Spelled CV only:
// shorthand (`+3`, `#e`) is for free numbers, never inside a numeric prefix. The stacked markers `ua` (±) and `oe`
// (calendar ordinal) give no prefix (unassigned-reserved.md#numeric-prefixes).
PoslessNumberStem
  = !(m:SpeechMarker &{ return m !== "label"; }) LabelMarker !BackVowel body:SpeechCodeBody {
      return { marker: "_", groups: body };
    }
  / marker:SpeechMarker &{ return marker !== "errorBound" && marker !== "labelRank"; } body:SpeechDigitGroups
    digitless:SpeechDigitlessTail? {
      const stem = { marker: WRITTEN_MARKERS[marker], groups: body.groups };
      if (digitless) foldDigitlessTail(stem, digitless);
      else foldBareExponent(stem);
      return stem;
    }

// ── Hooks (prefix-less; ending required; -r on a simplex vowel, extra-noun point-back, or a range hook; no -x) ────────────────────────

hook
  = form:HookForm WordEnd {
      return makeWord(form, {
        ending: form.charAt(form.length - 1),
        family: { kind: "hook", form },
      });
    }

HookForm
  = SeriesVowels HookEnding { return text(); }

// ── Prefixed words (PoS + body) ─────────────────────────────────────────────

prefixedWord
  = pos:AdjectivePos HostedMark body:PrefixedBody {
      return makeWord(text(), {
        pos,
        gl: true,
        ending: body.ending,
        plural: body.plural,
        family: body.family,
      });
    }
  / pos:ExtraNounPos HostedMark body:PrefixedBody &{ return blBodyOk(body); } {
      return makeWord(text(), {
        pos,
        bl: true,
        ending: body.ending,
        plural: body.plural,
        family: body.family,
      });
    }
  / pos:AdverbPos body:sayWord {
      return makeWord(text(), {
        pos,
        ending: body.ending,
        plural: body.plural,
        family: body.family,
      });
    }
  / pos:Pos body:PrefixedBody &{ return bodyPosOk(pos, body); } {
      return makeWord(text(), {
        pos,
        ending: body.ending,
        plural: body.plural,
        family: body.family,
      });
    }

PrefixedBody
  = tagWord
  / xWord
  / plainContent
  / hookCompound
  / hookedJoin
  / joinMarker

// ── Tag pronouns (pronouns.md#tag-pronouns) ─────────────────────────────────

// Role letter + `w` + tag vowel + ending (`zwal` assign, `zwar` recall, `zwam` share). Roots start with a
// vowel, so a `w` right after the role letter is always this marker. A stacked vowel is two tags at once
// (`zwaor` *A and O*). enforce.ts keeps the slots and endings.
tagWord
  = RoleMarker vowels:SeriesVowels ending:Ending plural:PluralSuffix? WordEnd {
      return {
        ending,
        plural: !!plural,
        family: { kind: "tag", vowels: vowels.split("") },
      };
    }

// ── Say words (feelings.md#say-words) ───────────────────────────────────────────

// `w` + label reach + whose say (`z` / `d` / `b` / `v`) + answer vowel + **-l** / **-m** / **-r** (`hwavam`, `hwadum`).
// A consonant after the reach vowel keeps it apart from a tag (`zwar`). Only on `/h/`: elsewhere the shape is a role pointer's.
sayWord
  = RoleMarker reach:SeamVowel part:SayPart answer:Vowel ending:SayEnding plural:PluralSuffix? WordEnd {
      return {
        ending,
        plural: !!plural,
        family: { kind: "say", reach, part, answer },
      };
    }

// ── Generated from the shape rows (src/grammar/shape-rows.ts) ──────────────────

// The rules of GENERATED_SHAPE_RULES (src/parse/word-shape-rules.ts), each row as the alternative it mirrors;
// `npm run grammar-sets -- --write` writes them.
// generated: shapes
xWord
  = body:RolePointer
    { return body; }
  / body:RoleCompound
    { return body; }
  / body:HookPrefix
    { return body; }
  / body:ValueCompound
    { return body; }
  / body:LateralCompound
    { return body; }
  / body:AbilityCompound
    { return body; }
  / body:NumericPrefix
    { return body; }
  / body:OrdinaryCompound
    { return body; }

RolePointer
  = ("w" { return "w"; }) reach:SeamVowel part:("th" { return "th"; } / "z" { return "z"; } / "d" { return "d"; } / "b" { return "b"; } / "h" { return "h"; } / "g" { return "g"; } / "y" { return "y"; } / "w" { return "w"; } / "x" { return "x"; } / "v" { return "v"; }) pointer:("a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }) ending:("r" { return "r"; } / "l" { return "l"; } / "m" { return "m"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ending], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "pointer"], ["family.leftRoots", []], ["family.reachVowel", reach], ["family.part", part], ["family.pointerVowel", pointer]]); }

RoleCompound
  = ("w" { return "w"; }) reach:SeamVowel part:("th" { return "th"; } / "z" { return "z"; } / "d" { return "d"; } / "b" { return "b"; } / "h" { return "h"; } / "g" { return "g"; } / "y" { return "y"; } / "w" { return "w"; } / "x" { return "x"; }) roots:(ContentRoot|1.., ("x" { return "x"; })|) _g1:(("x" { return "x"; }) stance:("a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }) { return { stance: stance }; })? ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ending], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "role"], ["family.leftRoots", []], ["family.reachVowel", reach], ["family.part", part], ["family.rightRoots", roots], ["family.stanceVowel", _g1?.stance]]); }

HookPrefix
  = vowels:HookPrefixVowels zone:("m" { return "m"; })? ("x" { return "x"; }) roots:(ContentRoot|1.., ("x" { return "x"; })|) _g1:(("th" { return "th"; }) reach:SeamVowel { return { reach: reach }; })? ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ending], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "hookPrefix"], ["family.leftRoots", []], ["family.hook", shapeConcat([vowels, (zone ?? "l")])], ["family.rightRoots", roots], ["family.reachVowel", _g1?.reach]]); }

HookPrefixVowels
  = vowels:("ao" { return "ao"; } / "ae" { return "ae"; } / "oe" { return "oe"; } / "ua" { return "ua"; } / "ue" { return "ue"; } / "uo" { return "uo"; } / "a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; })
    { return vowels; }

SeamVowel
  = vowels:("ao" { return "ao"; } / "ae" { return "ae"; } / "oe" { return "oe"; } / "ua" { return "ua"; } / "ue" { return "ue"; } / "uo" { return "uo"; } / "a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; })
    { return vowels; }

ValueCompound
  = host:CompoundHost ("th" { return "th"; }) stance:SeamVowel _g1:(horizon:("l" { return "l"; } / "m" { return "m"; } / "r" { return "r"; }) locus:("ao" { return "ao"; } / "ae" { return "ae"; } / "oe" { return "oe"; } / "ua" { return "ua"; } / "ue" { return "ue"; } / "uo" { return "uo"; } / "a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }) { return { horizon: horizon, locus: locus }; })? ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ending], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "sake"], ["family.leftRoots", host], ["family.stanceVowel", stance], ["family.horizon", _g1?.horizon], ["family.locus", _g1?.locus]]); }

LateralCompound
  = dir:ContentRoot ("th" { return "th"; }) anchor:CompoundHost ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ending], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "lateral"], ["family.leftRoots", (dir == null ? undefined : [dir])], ["family.rightRoots", anchor]]); }

AbilityCompound
  = host:CompoundHost ("x" { return "x"; }) stance:("a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }) ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ending], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "ability"], ["family.leftRoots", host], ["family.stanceVowel", stance]]); }

CompoundHost
  = roots:(ContentRoot|1.., ("x" { return "x"; })|)
    { return roots; }

NumericPrefix
  = stem:PoslessNumberStem &{ return numericBodyOk(stem); } _g1:(approx:("mx" { return "mx"; }) { return { approx: approx }; } / ("x" { return "x"; }) { return {}; }) roots:(ContentRoot|1.., ("x" { return "x"; })|) ending:("l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ending], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "numeric"], ["family.leftRoots", []], ["family.rightRoots", roots], ["family.numberStem", stem], ["family.approx", (_g1?.approx != null)]]); }

OrdinaryCompound
  = left:ContentRoot ("x" { return "x"; }) roots:(ContentRoot|1.., ("x" { return "x"; })|) ending:NounEnding plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ending], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "compound"], ["family.leftRoots", (left == null ? undefined : [left])], ["family.rightRoots", roots]]); }

ContentRoot
  = first:("a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }) rest:RootTail
    { return shapeConcat([first, rest]); }

RootTail
  = tail:((("h" { return "h"; } / "w" { return "w"; } / "d" { return "d"; } / "y" { return "y"; } / "b" { return "b"; } / "g" { return "g"; } / "z" { return "z"; } / "m" { return "m"; } / "n" { return "n"; } / "v" { return "v"; } / "l" { return "l"; } / "r" { return "r"; }) ("a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }))+)
    { return shapeCode(tail); }
// /generated

ForeignPayload
  = chars:$( (!">" .)* ) { return chars; }

// ── Fused extra-noun hook after a citation (hooks.md Advanced) ──────────────

hookCompound
  = body:HookCompoundCite plural:PluralSuffix? WordEnd {
      const parts = splitHookCompound(body);
      return {
        ending: parts.hook.charAt(parts.hook.length - 1),
        plural: !!plural,
        family: {
          kind: "hookCompound",
          leftRoot: parts.leftRoot,
          leftEnding: parts.leftEnding,
          hook: parts.hook,
        },
      };
    }

HookCompoundCite
  = chars:$(Vowel (Vowel / Onset)+)
    &{ return splitHookCompound(chars) != null; }
    { return chars; }

// ── Join markers ────────────────────────────────────────────────────────────

// Hooked join: extra-noun hook vowel(s) + the hook's ending (`m` the zone, `r` point back; **-l** unwritten) + `x` +
// join vowel(s) + join ending (`zexual` *everyone at …*, `zemxuam`, `zerxarx`; hooks.md#hooked-joins). After the seam a
// hook prefix has a root (vowel, consonant, vowel), and this has only vowels and an ending, so the two never meet.
// The join's **-n** and stand-in codas have no reading here, nor `l` or `n` before the seam.
hookedJoin
  = hook:HookedJoinHook CompoundSeam series:JoinSeries ending:HookedJoinEnding plural:PluralSuffix? WordEnd {
      return {
        ending,
        plural: !!plural,
        family: { kind: "joinMarker", series, hook },
      };
    }

// A hooked join's hook as its code: a hook the hook sets hold by its written form, any other by its vowels and ending,
// which classify.ts rejects or reads as written.
HookedJoinHook
  = hook:GeneratedHookedJoinHook &CompoundSeam { return hook; }
  / vowels:HookPrefixVowels hookEnd:HookedJoinHookEnding? { return vowels + (hookEnd || "l"); }

// generated: forms HookedJoinHook
GeneratedHookedJoinHook
  = "aom" { return "aom"; }
  / "aem" { return "aem"; }
  / "aer" { return "aer"; }
  / "uer" { return "uer"; }
  / "aor" { return "aor"; }
  / "oem" { return "oem"; }
  / "uam" { return "uam"; }
  / "uem" { return "uem"; }
  / "uom" { return "uom"; }
  / "oer" { return "oer"; }
  / "uar" { return "uar"; }
  / "uor" { return "uor"; }
  / "ao" { return "aol"; }
  / "ae" { return "ael"; }
  / "am" { return "am"; }
  / "ar" { return "ar"; }
  / "er" { return "er"; }
  / "ur" { return "ur"; }
  / "um" { return "um"; }
  / "em" { return "em"; }
  / "or" { return "or"; }
  / "om" { return "om"; }
  / "oe" { return "oel"; }
  / "ua" { return "ual"; }
  / "ue" { return "uel"; }
  / "uo" { return "uol"; }
  / "a" { return "al"; }
  / "u" { return "ul"; }
  / "e" { return "el"; }
  / "o" { return "ol"; }
// /generated


joinMarker
  = series:StandInSeries cluster:StandInCoda WordEnd {
      return {
        ending: cluster,
        family: { kind: "joinMarker", series },
      };
    }
  / series:JoinSeries ending:Ending plural:PluralSuffix? WordEnd {
      return {
        ending,
        plural: !!plural,
        family: { kind: "joinMarker", series },
      };
    }
  // `-rth` on two vowels (`daerth`) reads as a join word with the stand-in's ending so that its row
  // (`reserved.standInSeries`, `reserved.standInRole.yx`) rejects it, as it does `-rl` / `-rm` (`daerl`).
  / series:JoinSeries ending:StandInBackEnding WordEnd {
      return {
        ending,
        family: { kind: "joinMarker", series },
      };
    }
  // `-ln` on a join series (`daln`, `zaeln`) reads as a join word with the name ending so that its row
  // (`reserved.joinNameInstance`) rejects it, where the word grammar had no reading of it.
  / series:JoinSeries ending:NameInstanceEnding WordEnd {
      return {
        ending,
        family: { kind: "joinMarker", series },
      };
    }

// generated: forms StandInSeries
StandInSeries
  = "a" { return "a"; }
  / "o" { return "o"; }
  / "e" { return "e"; }
  / "u" { return "u"; }
// /generated

// generated: forms StandInCoda
StandInCoda
  = "rth" { return "rth"; }
  / "rl" { return "rl"; }
  / "rm" { return "rm"; }
  / "rn" { return "rn"; }
// /generated

// generated: forms JoinSeries
JoinSeries
  = "ao" { return "ao"; }
  / "ua" { return "ua"; }
  / "uo" { return "uo"; }
  / "ae" { return "ae"; }
  / "oe" { return "oe"; }
  / "ue" { return "ue"; }
  / "a" { return "a"; }
  / "o" { return "o"; }
  / "u" { return "u"; }
  / "e" { return "e"; }
// /generated

// ── Plain content / foreign ─────────────────────────────────────────────────

plainContent
  = "<" payload:ForeignPayload ">" ending:Ending {
      return {
        ending,
        family: { kind: "foreign", payload },
      };
    }
  / root:(ClusterRoot / ContentRoot) ending:NounEnding plural:PluralSuffix? {
      return {
        ending,
        plural: !!plural,
        family: contentFamily([root]),
      };
    }

// ── Citation (prefix-less root + ending) ────────────────────────────────────

citation
  = body:(HookPrefix / ValueCompound / LateralCompound / AbilityCompound / NumericPrefix / OrdinaryCompound)
    {
      return makeWord(text(), {
        ending: body.ending,
        plural: body.plural,
        family: body.family,
      });
    }
  / numberCitation
  / marks:WritingMarks? "<" payload:ForeignPayload ">" WordEnd {
      const ending = spanEnding(marks);
      return makeWord(text(), {
        ending,
        family: writingSpanFamily("<", payload, marks),
      });
    }
  / root:(ClusterRoot / ContentRoot) ending:NounEnding plural:PluralSuffix? {
      return makeWord(text(), {
        ending,
        plural: !!plural,
        family: contentFamily([root]),
      });
    }
  / body:hookCompound {
      return makeWord(text(), {
        ending: body.ending,
        plural: body.plural,
        family: body.family,
      });
    }

// A number with no role letter (word-endings.md#citation-forms): `ragel` / `+3` *three*, `rodol` / `#2` *second*. Written,
// it needs a digit or an exponent after the marker, so a bare `+` or an ending mentioned as `-l` is not a word, except
// a blank, whose `=` mark shows it (`=+`). A resume (`=+3`, `rager`) and a blank (`=+`, `rar`) cite like any number.
numberCitation
  = mark:WritingEndingMark? stem:WritingNumberStem
    &{ return stem.groups.length > 0 || !!stem.digitlessExp || mark === "="; }
    ending:Ending? &{ return !ending || stem.groups.length > 0 || !!stem.digitlessExp; } plural:PluralSuffix? WordEnd {
      return makeWord(text(), {
        ending: endingFromWritingMark(mark, ending || "l"),
        plural: !!plural,
        family: numberFamily(stem, mark || undefined),
      });
    }
  / stem:SpeechNumberStem ending:Ending plural:PluralSuffix? WordEnd {
      return makeWord(text(), {
        ending,
        plural: !!plural,
        family: numberFamily(stem, undefined),
      });
    }

// ── Lexical primitives ──────────────────────────────────────────────────────

// Role letter, or hosted `/b/` `bl-` (clause.md#extra-nouns), before a number or a writing span.
RolePrefix
  = pos:ExtraNounPos HostedMark { return { pos, bl: true }; }
  / pos:Pos { return { pos }; }

// generated: forms Pos
Pos
  = "th" { return "th"; }
  / "z" { return "z"; }
  / "d" { return "d"; }
  / "b" { return "b"; }
  / "v" { return "v"; }
  / "g" { return "g"; }
  / "w" { return "w"; }
  / "h" { return "h"; }
  / "x" { return "x"; }
  / "y" { return "y"; }
// /generated

// generated: forms Ending
Ending
  = "rl" { return "rl"; }
  / "rm" { return "rm"; }
  / "rn" { return "rn"; }
  / "l" { return "l"; }
  / "m" { return "m"; }
  / "n" { return "n"; }
  / "r" { return "r"; }
// /generated

// A noun-shaped content word may also end in **-ln**: one thing the name applies to (word-endings.md#name-instance--ln).
NounEnding
  = NameInstanceEnding
  / Ending

PluralSuffix
  = PluralMark { return true; }

// A place-name root with a consonant cluster (phonology.md#place-name-roots): a vowel first and last,
// no vowel run, and no **-l** / **-m** + `r` (the closed root-first numeric shape). Only a plain content word
// or a citation takes one; compounds and seams take ordinary roots.
ClusterRoot
  = root:$(Vowel (Onset+ Vowel)+) &{ return /[^aeou]{2}/.test(root) && !/[lm]r/.test(root); } {
      return root;
    }

// generated: forms Onset
Onset
  = "h" { return "h"; }
  / "w" { return "w"; }
  / "d" { return "d"; }
  / "y" { return "y"; }
  / "b" { return "b"; }
  / "g" { return "g"; }
  / "z" { return "z"; }
  / "m" { return "m"; }
  / "n" { return "n"; }
  / "v" { return "v"; }
  / "l" { return "l"; }
  / "r" { return "r"; }
// /generated

// ── Generated parts (src/parse/word-blocks.ts) ─────────────────────────────────

// generated: forms AdjectivePos
AdjectivePos
  = "g" { return "g"; }
// /generated

// generated: forms ExtraNounPos
ExtraNounPos
  = "b" { return "b"; }
// /generated

// generated: forms AdverbPos
AdverbPos
  = "h" { return "h"; }
// /generated

// generated: forms SayPart
SayPart
  = "z" { return "z"; }
  / "d" { return "d"; }
  / "b" { return "b"; }
  / "v" { return "v"; }
// /generated

// generated: forms HostedMark
HostedMark
  = "l" { return "l"; }
// /generated

// generated: forms RoleMarker
RoleMarker
  = "w" { return "w"; }
// /generated

// generated: forms CompoundSeam
CompoundSeam
  = "x" { return "x"; }
// /generated

// generated: forms PluralMark
PluralMark
  = "x" { return "x"; }
// /generated

// generated: forms HookEnding
HookEnding
  = "l" { return "l"; }
  / "m" { return "m"; }
  / "n" { return "n"; }
  / "r" { return "r"; }
// /generated

// generated: forms SayEnding
SayEnding
  = "l" { return "l"; }
  / "m" { return "m"; }
  / "r" { return "r"; }
// /generated

// generated: forms HookedJoinEnding
HookedJoinEnding
  = "l" { return "l"; }
  / "m" { return "m"; }
  / "r" { return "r"; }
// /generated

// generated: forms HookedJoinHookEnding
HookedJoinHookEnding
  = "m" { return "m"; }
  / "r" { return "r"; }
// /generated

// generated: forms NameInstanceEnding
NameInstanceEnding
  = "ln" { return "ln"; }
// /generated

// generated: forms StandInBackEnding
StandInBackEnding
  = "rth" { return "rth"; }
// /generated

// generated: forms SeriesVowels
SeriesVowels
  = "ao" { return "ao"; }
  / "ae" { return "ae"; }
  / "oe" { return "oe"; }
  / "ua" { return "ua"; }
  / "ue" { return "ue"; }
  / "uo" { return "uo"; }
  / "a" { return "a"; }
  / "e" { return "e"; }
  / "o" { return "o"; }
  / "u" { return "u"; }
// /generated

// generated: forms Vowel
Vowel
  = "a" { return "a"; }
  / "e" { return "e"; }
  / "o" { return "o"; }
  / "u" { return "u"; }
// /generated

// generated: forms BackVowel
BackVowel
  = "o" { return "o"; }
// /generated

// generated: forms LetterName
LetterName
  = "tho" { return "th"; }
  / "bu" { return "b"; }
  / "de" { return "d"; }
  / "go" { return "g"; }
  / "ha" { return "h"; }
  / "zu" { return "z"; }
  / "ve" { return "v"; }
  / "ro" { return "r"; }
  / "la" { return "l"; }
  / "nu" { return "n"; }
  / "me" { return "m"; }
  / "wa" { return "w"; }
  / "yu" { return "y"; }
// /generated

// generated: forms DigitZeroOrOne
DigitZeroOrOne
  = "mo" { return "0"; }
  / "ba" { return "1"; }
// /generated

// generated: forms SpeechMarker
SpeechMarker
  = "ruo" { return "rankFromEnd"; }
  / "roe" { return "labelRank"; }
  / "rue" { return "negativeLabel"; }
  / "rua" { return "errorBound"; }
  / "ra" { return "plus"; }
  / "ru" { return "minus"; }
  / "ro" { return "rank"; }
  / "re" { return "label"; }
// /generated

// generated: forms LabelMarker
LabelMarker
  = "re" { return "re"; }
// /generated

// generated: forms ExponentSign
ExponentSign
  = "wa" { return "wa"; }
  / "wu" { return "wu"; }
// /generated

// generated: forms ExponentEnd
ExponentEnd
  = "ya" { return "ya"; }
// /generated

// generated: forms DecimalPoint
DecimalPoint
  = "ye" { return "ye"; }
// /generated

// generated: forms GroupSeparator
GroupSeparator
  = "the" { return "the"; }
// /generated
