{{
  // Role + ability (`gwezuduyexal` *can be a teacher*) is classification only: `/ɡ/`. On `/h/` the pointer shape is a
  // say word's (`hwazam`), never a pointer. `pos` is the role part's text (the rule's `of`), read as its job.
  function bodyPosOk(pos, body) {
    const f = body.family;
    if (f && f.kind === "x" && f.xFamily === "pointer" && ROLE_JOBS[pos] === "adverb") return false;
    return !(f && f.kind === "x" && f.xFamily === "role" && f.stanceVowel) || ROLE_JOBS[pos] === "adjective";
  }

  // A top-level word: its text, then the fields its shape rule gives, each dropped already by the shape rule's own.
  function makeWord(raw, fields) {
    return { raw, ...fields };
  }

  // A field stated `unset`: present in the analysis with no value (a stand-in's `plural`).
  const shapeUnset = Symbol("unset");

  // The analysis a generated shape rule gives (src/forms/word-shape-rules.ts, shape-rows.md#shape-terms): its fields
  // in order, each keyed by its path, an object made for a path's head where it first stands, and a field whose value is
  // missing (undefined, null) or false dropped; an unset field stays, undefined.
  function shapeFields(fields) {
    const out = {};
    for (const [path, value] of fields) {
      if (value !== shapeUnset && (value === undefined || value === null || value === false)) continue;
      const keys = path.split(".");
      let at = out;
      for (const key of keys.slice(0, -1)) at = at[key] ??= {};
      at[keys[keys.length - 1]] = value === shapeUnset ? undefined : value;
    }
    return out;
  }

  // A shape value's `given` with a `field`: that field of what the part gave, one it leaves unset taken over as unset.
  function shapeGiven(value, field) {
    if (value === undefined || value === null) return undefined;
    return value[field] === undefined && Object.hasOwn(value, field) ? shapeUnset : value[field];
  }

  // A shape value's `concat`: the values that are not missing, joined, else the default.
  function shapeConcat(values, fallback) {
    const present = values.filter((value) => value !== undefined && value !== null);
    return present.length > 0 ? present.join("") : fallback;
  }

  // A capture's `text`: the text of every part it read, joined, so a root reads as the tree spells it.
  function shapeText(value) {
    if (Array.isArray(value)) return value.map(shapeText).join("");
    return value === undefined || value === null ? "" : value;
  }

  // A hosted `/b/` (`bl-`) is a complement: a content word, pronoun, pointer, tag, number, span,
  // stand-in (`blarl`), or a join, which is the whole complement when it has no items (`blar`, `blal`) and may take
  // `bl-` after hosted items too. A named join (`blan`) and a hook compound take none (clause.md#extra-nouns), nor does
  // a role compound with an ability tail, which goes on `/ɡ/` only (can-and-cant.md#can-be-role-ability).
  function blBodyOk(body) {
    const f = body.family;
    if (f.kind === "hookCompound") return false;
    if (f.kind === "x" && f.xFamily === "role" && f.stanceVowel) return false;
    return f.kind !== "joinMarker" || ["resume", "concrete", "abstract", "standInLocked", "standInOpen", "standInNamed", "standInBack"].includes(body.ending);
  }

  // A `[]` or `()` span whose payload is `=` alone is no word.
  function spanNotBlank(bracketed) {
    return !(bracketed.bracket === "[" || bracketed.bracket === "(") || bracketed.payload.trim() !== "=";
  }

  // A written number takes an ending only after a body: a digit group or a digitless exponent.
  function endingAfterBody(ending, stem) {
    return !ending || stem.groups.length > 0 || !!stem.digitlessExp;
  }

  // A cited written number with no body is a word only with the blank mark `=` (`=+`).
  function citedNumberHasBody(stem, mark) {
    return stem.groups.length > 0 || !!stem.digitlessExp || mark === "=";
  }

  // A place-name root has a consonant cluster and no **-l** / **-m** + `r` (phonology.md#place-name-roots).
  function clusterRootOk(root) {
    return /[^aeou]{2}/.test(root) && !/[lm]r/.test(root);
  }

  // A hook's ending: the job its form's last letter spells in the tree (`ENDING_JOBS`).
  function lastLetter(form) {
    return ENDING_JOBS[form.charAt(form.length - 1)];
  }

  // A mantissa + bare wa / wu is one digitless-exp stem (`bawa` = `1e`), in both spellings (`g+1e`): a `0` or `1` on
  // any marker, and any mantissa, several digits or a decimal, on a hyperbole's marker `+`, `-`, `#` (`gewa` = `3e`,
  // `bayebawa` = `1.1e`; special-values.md#hyperbole). A number stem's rewrite (src/forms/word-shape-fns.ts): it takes
  // the stem its row's fields give and returns it.
function foldDigitlessTail(stem) {
  const digitless = stem.digitlessExp;
  const only = stem.groups.length === 1 ? stem.groups[0] : null;
  const zeroOrOne = only && Object.keys(only).length === 1 && (only.mantissa === "0" || only.mantissa === "1");
  const hyperbole =
    only && only.mantissa !== undefined && Object.keys(only).every((k) => k === "mantissa" || k === "decimal") &&
    !stem.calendarOrdinal && (stem.marker === "+" || stem.marker === "-" || stem.marker === "#");
  if ((zeroOrOne || hyperbole) && (digitless === "e" || digitless === "e-")) {
    stem.groups = [];
    stem.digitlessExp = only.mantissa + digitless;
  }
  return stem;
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

// A lone exponent group is the writing's digitless-exp body (`rawage` = `+e3`), on a stem with no digitless exponent
// of its own. A number stem's rewrite (src/forms/word-shape-fns.ts): it takes the stem and returns it.
function foldBareExponent(stem) {
  if (stem.digitlessExp) return stem;
  const only = stem.groups.length === 1 ? stem.groups[0] : null;
  if (!only || !only.exponentSign || only.exponentDigits === undefined || only.percent || only.decimal) return stem;
  const exp = (only.exponentSign === "wa" ? "e" : "e-") + only.exponentDigits;
  const keys = Object.keys(only).filter((k) => k !== "hasJa");
  if (keys.length === 2) {
    stem.groups = [];
    stem.digitlessExp = exp;
  }
  return stem;
}

  // `^@` is the span's **-ln** (one thing the name applies to), `@` its **-n**, `~` its **-m** (spans.md#when-required).
  function spanEnding(marks) {
    if (marks && marks.includes("^@")) return "nameInstance";
    if (marks && marks.includes("@")) return "named";
    if (marks && marks.includes("~")) return "abstract";
    return "concrete";
  }

  // generated: forms ENDING_JOBS
  const ENDING_JOBS = { "rth": "standInBack", "ln": "nameInstance", "rl": "standInLocked", "rm": "standInOpen", "rn": "standInNamed", "l": "concrete", "m": "abstract", "n": "named", "r": "resume" };
  const ENDING_JOBS_SPELLED = { "rth": "standInBack", "ln": "nameInstance", "rl": "standInLocked", "rm": "standInOpen", "rn": "standInNamed", "l": "concrete", "m": "abstract", "n": "named", "r": "resume" };
  // /generated

  // generated: forms ROLE_JOBS
  const ROLE_JOBS = { "th": "stance", "z": "subject", "d": "object", "b": "extraNoun", "v": "verb", "g": "adjective", "w": "nextDescriber", "h": "adverb", "x": "joiner", "y": "act" };
  // /generated

  // generated: forms EXTRA_NOUN_HOOKS
  const EXTRA_NOUN_HOOKS = { "ael": "ael", "aem": "aem", "oel": "oel", "oem": "oem", "ual": "ual", "uam": "uam", "uel": "uel", "uem": "uem", "aol": "aol", "aom": "aom", "uol": "uol", "uom": "uom", "al": "al", "am": "am", "el": "el", "em": "em", "ul": "ul", "um": "um", "ol": "ol", "om": "om" };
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
      const leftEnding = ENDING_JOBS_SPELLED[leftCite.charAt(leftCite.length - 1)];
      if (leftEnding !== "concrete" && leftEnding !== "abstract") continue;
      const leftRoot = leftCite.slice(0, -1);
      if (!isVcvRoot(leftRoot) || leftRoot.length !== 5) continue;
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

// A PoS-less number stem alone, with no numericBodyOk test: the word-shape matcher reads a rejected body with it.
probe_numberStem = s:PoslessNumberStem EOF { return s; }

// ── Writing bracket atoms (`[]` `()`; `<>` is foreign / opaque) ────────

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

// ── Generated from the shape rows (src/grammar/shape-rows.ts) ──────────────────

// Every rule of the shape rows, the number body's among them, each row as one alternative, then the probes the
// ambiguity checker reads (src/forms/word-shape-rules.ts); `npm run grammar-sets -- --write` writes them.
// generated: shapes
Word
  = word:writingSpan
    { return word; }
  / word:freeNumber
    { return word; }
  / word:hook
    { return word; }
  / word:prefixedWord
    { return word; }
  / word:citation
    { return word; }

writingSpan
  = pos:("g" { return "g"; }) ("l" { return "l"; }) marks:WritingMarks? bracketed:BracketedPayload WordEnd &{ return spanNotBlank(bracketed); }
    { return makeWord(text(), shapeFields([["pos", ({"g":"adjective"})[pos]], ["gl", true], ["ending", spanEnding(marks)], ["family.kind", "writingSpan"], ["family.bracket", shapeGiven(bracketed, "bracket")], ["family.payload", shapeGiven(bracketed, "payload")], ["family.marks", (marks ?? [])]])); }
  / role:RolePrefix marks:WritingMarks? bracketed:BracketedPayload WordEnd &{ return spanNotBlank(bracketed); }
    { return makeWord(text(), { ...role, ...shapeFields([["ending", spanEnding(marks)], ["family.kind", "writingSpan"], ["family.bracket", shapeGiven(bracketed, "bracket")], ["family.payload", shapeGiven(bracketed, "payload")], ["family.marks", (marks ?? [])]]) }); }

WritingMarks
  = !(("@" / "~")* ("^@") ("^@" / "@")* ("~")) marks:("^@" / "@" / "~")+
    { return marks; }

freeNumber
  = role:RolePrefix mark:("~" / "@" / "=")? stem:WritingNumberStem ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; })? &{ return endingAfterBody(ending, stem); } plural:PluralSuffix?
    { return makeWord(text(), { ...role, ...shapeFields([["ending", (({"~":"abstract","@":"named","=":"resume"})[mark] ?? ({"rl":"standInLocked","rm":"standInOpen","rn":"standInNamed","l":"concrete","m":"abstract","n":"named","r":"resume"})[ending] ?? "concrete")], ["plural", (plural != null)], ["family.kind", "number"], ["family.stem", stem], ["family.writingEndingMark", mark]]) }); }
  / role:RolePrefix mark:("~" / "@" / "=")? stem:SpeechNumberStem ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return makeWord(text(), { ...role, ...shapeFields([["ending", (({"~":"abstract","@":"named","=":"resume"})[mark] ?? ({"rl":"standInLocked","rm":"standInOpen","rn":"standInNamed","l":"concrete","m":"abstract","n":"named","r":"resume"})[ending])], ["plural", (plural != null)], ["family.kind", "number"], ["family.stem", stem], ["family.writingEndingMark", mark]]) }); }

hook
  = form:HookForm WordEnd
    { return makeWord(text(), shapeFields([["ending", lastLetter(form)], ["family.kind", "hook"], ["family.form", form]])); }

HookForm
  = form:((("ao" { return "ao"; } / "ae" { return "ae"; } / "oe" { return "oe"; } / "ua" { return "ua"; } / "ue" { return "ue"; } / "uo" { return "uo"; } / "a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }) ("l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; })))
    { return shapeText(form); }

prefixedWord
  = pos:("g" { return "g"; }) ("l" { return "l"; }) body:PrefixedBody
    { return makeWord(text(), shapeFields([["pos", ({"g":"adjective"})[pos]], ["gl", true], ["ending", shapeGiven(body, "ending")], ["plural", shapeGiven(body, "plural")], ["family", shapeGiven(body, "family")]])); }
  / pos:("b" { return "b"; }) ("l" { return "l"; }) body:PrefixedBody &{ return blBodyOk(body); }
    { return makeWord(text(), shapeFields([["pos", ({"b":"extraNoun"})[pos]], ["bl", true], ["ending", shapeGiven(body, "ending")], ["plural", shapeGiven(body, "plural")], ["family", shapeGiven(body, "family")]])); }
  / pos:("h" { return "h"; }) body:sayWord
    { return makeWord(text(), shapeFields([["pos", ({"h":"adverb"})[pos]], ["ending", shapeGiven(body, "ending")], ["plural", shapeGiven(body, "plural")], ["family", shapeGiven(body, "family")]])); }
  / pos:("th" { return "th"; } / "z" { return "z"; } / "d" { return "d"; } / "b" { return "b"; } / "v" { return "v"; } / "g" { return "g"; } / "w" { return "w"; } / "h" { return "h"; } / "x" { return "x"; } / "y" { return "y"; }) body:PrefixedBody &{ return bodyPosOk(pos, body); }
    { return makeWord(text(), shapeFields([["pos", ({"th":"stance","z":"subject","d":"object","b":"extraNoun","v":"verb","g":"adjective","w":"nextDescriber","h":"adverb","x":"joiner","y":"act"})[pos]], ["ending", shapeGiven(body, "ending")], ["plural", shapeGiven(body, "plural")], ["family", shapeGiven(body, "family")]])); }

PrefixedBody
  = body:tagWord
    { return body; }
  / body:xWord
    { return body; }
  / body:plainContent
    { return body; }
  / body:hookCompound
    { return body; }
  / body:hookedJoin
    { return body; }
  / body:joinMarker
    { return body; }

tagWord
  = ("w" { return "w"; }) vowels:("ao" { return "ao"; } / "ae" { return "ae"; } / "oe" { return "oe"; } / "ua" { return "ua"; } / "ue" { return "ue"; } / "uo" { return "uo"; } / "a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }) ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ({"rl":"standInLocked","rm":"standInOpen","rn":"standInNamed","l":"concrete","m":"abstract","n":"named","r":"resume"})[ending]], ["plural", (plural != null)], ["family.kind", "tag"], ["family.vowels", ({"ao":["open","back"],"ae":["open","front"],"oe":["back","front"],"ua":["close","open"],"ue":["close","front"],"uo":["close","back"],"a":["open"],"e":["front"],"o":["back"],"u":["close"]})[vowels]]]); }

sayWord
  = ("w" { return "w"; }) reach:SeamVowel part:("z" { return "z"; } / "d" { return "d"; } / "b" { return "b"; } / "v" { return "v"; }) answer:("a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }) ending:("l" { return "l"; } / "m" { return "m"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ({"l":"concrete","m":"abstract","r":"resume"})[ending]], ["plural", (plural != null)], ["family.kind", "say"], ["family.reach", reach], ["family.part", ({"z":"subject","d":"object","b":"extraNoun","v":"verb"})[part]], ["family.answer", ({"a":"open","e":"front","o":"back","u":"close"})[answer]]]); }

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
    { return shapeFields([["ending", ({"r":"resume","l":"concrete","m":"abstract"})[ending]], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "pointer"], ["family.leftRoots", []], ["family.reachVowel", reach], ["family.part", ({"th":"stance","z":"subject","d":"object","b":"extraNoun","h":"adverb","g":"adjective","y":"act","w":"nextDescriber","x":"joiner","v":"verb"})[part]], ["family.pointerVowel", ({"a":"open","e":"front","o":"back","u":"close"})[pointer]]]); }

RoleCompound
  = ("w" { return "w"; }) reach:SeamVowel part:("th" { return "th"; } / "z" { return "z"; } / "d" { return "d"; } / "b" { return "b"; } / "h" { return "h"; } / "g" { return "g"; } / "y" { return "y"; } / "w" { return "w"; } / "x" { return "x"; }) roots:(ContentRoot|1.., ("x" { return "x"; })|) _g1:(("x" { return "x"; }) stance:("a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }) { return { stance: stance }; })? ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ({"rl":"standInLocked","rm":"standInOpen","rn":"standInNamed","l":"concrete","m":"abstract","n":"named","r":"resume"})[ending]], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "role"], ["family.leftRoots", []], ["family.reachVowel", reach], ["family.part", ({"th":"stance","z":"subject","d":"object","b":"extraNoun","h":"adverb","g":"adjective","y":"act","w":"nextDescriber","x":"joiner"})[part]], ["family.rightRoots", roots], ["family.stanceVowel", ({"a":"open","e":"front","o":"back","u":"close"})[_g1?.stance]]]); }

HookPrefix
  = vowels:HookPrefixVowels zone:("m" { return "m"; })? ("x" { return "x"; }) roots:(ContentRoot|1.., ("x" { return "x"; })|) _g1:(("th" { return "th"; }) reach:SeamVowel { return { reach: reach }; })? ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ({"rl":"standInLocked","rm":"standInOpen","rn":"standInNamed","l":"concrete","m":"abstract","n":"named","r":"resume"})[ending]], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "hookPrefix"], ["family.leftRoots", []], ["family.hook", shapeConcat([vowels, (zone ?? "l")])], ["family.rightRoots", roots], ["family.reachVowel", _g1?.reach]]); }

HookPrefixVowels
  = vowels:("ao" { return "ao"; } / "ae" { return "ae"; } / "oe" { return "oe"; } / "ua" { return "ua"; } / "ue" { return "ue"; } / "uo" { return "uo"; } / "a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; })
    { return vowels; }

SeamVowel
  = vowels:("ao" { return "ao"; } / "ae" { return "ae"; } / "oe" { return "oe"; } / "ua" { return "ua"; } / "ue" { return "ue"; } / "uo" { return "uo"; } / "a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; })
    { return ({"ao":"openBack","ae":"openFront","oe":"backFront","ua":"closeOpen","ue":"closeFront","uo":"closeBack","a":"open","e":"front","o":"back","u":"close"})[vowels]; }

ValueCompound
  = host:CompoundHost ("th" { return "th"; }) stance:SeamVowel _g1:(horizon:("l" { return "l"; } / "m" { return "m"; } / "r" { return "r"; }) locus:("ao" { return "ao"; } / "ae" { return "ae"; } / "oe" { return "oe"; } / "ua" { return "ua"; } / "ue" { return "ue"; } / "uo" { return "uo"; } / "a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }) { return { horizon: horizon, locus: locus }; })? ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ({"rl":"standInLocked","rm":"standInOpen","rn":"standInNamed","l":"concrete","m":"abstract","n":"named","r":"resume"})[ending]], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "sake"], ["family.leftRoots", host], ["family.stanceVowel", stance], ["family.horizon", ({"l":"concrete","m":"abstract","r":"resume"})[_g1?.horizon]], ["family.locus", ({"ao":"openBack","ae":"openFront","oe":"backFront","ua":"closeOpen","ue":"closeFront","uo":"closeBack","a":"open","e":"front","o":"back","u":"close"})[_g1?.locus]]]); }

LateralCompound
  = dir:ContentRoot ("th" { return "th"; }) anchor:CompoundHost ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ({"rl":"standInLocked","rm":"standInOpen","rn":"standInNamed","l":"concrete","m":"abstract","n":"named","r":"resume"})[ending]], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "lateral"], ["family.leftRoots", (dir == null ? undefined : [dir])], ["family.rightRoots", anchor]]); }

AbilityCompound
  = host:CompoundHost ("x" { return "x"; }) stance:("a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }) ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ({"rl":"standInLocked","rm":"standInOpen","rn":"standInNamed","l":"concrete","m":"abstract","n":"named","r":"resume"})[ending]], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "ability"], ["family.leftRoots", host], ["family.stanceVowel", ({"a":"open","e":"front","o":"back","u":"close"})[stance]]]); }

CompoundHost
  = roots:(ContentRoot|1.., ("x" { return "x"; })|)
    { return roots; }

NumericPrefix
  = stem:PoslessNumberStem &{ return numericBodyOk(stem); } _g1:(approx:("mx" { return "mx"; }) { return { approx: approx }; } / ("x" { return "x"; }) { return {}; }) roots:(ContentRoot|1.., ("x" { return "x"; })|) ending:("l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ({"l":"concrete","m":"abstract","n":"named","r":"resume"})[ending]], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "numeric"], ["family.leftRoots", []], ["family.rightRoots", roots], ["family.numberStem", stem], ["family.approx", (_g1?.approx != null)]]); }

OrdinaryCompound
  = left:ContentRoot ("x" { return "x"; }) roots:(ContentRoot|1.., ("x" { return "x"; })|) ending:NounEnding plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ending], ["plural", (plural != null)], ["family.kind", "x"], ["family.xFamily", "compound"], ["family.leftRoots", (left == null ? undefined : [left])], ["family.rightRoots", roots]]); }

hookedJoin
  = hook:HookedJoinHook ("x" { return "x"; }) series:("ao" { return "ao"; } / "ua" { return "ua"; } / "uo" { return "uo"; } / "ae" { return "ae"; } / "oe" { return "oe"; } / "ue" { return "ue"; } / "a" { return "a"; } / "o" { return "o"; } / "u" { return "u"; } / "e" { return "e"; }) ending:("l" { return "l"; } / "m" { return "m"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ({"l":"concrete","m":"abstract","r":"resume"})[ending]], ["plural", (plural != null)], ["family.kind", "joinMarker"], ["family.series", ({"ao":"inOrder","ua":"everythingBut","uo":"rankLess","ae":"andOr","oe":"equalRank","ue":"anythingBut","a":"and","o":"rankMore","u":"not","e":"orExactlyOne"})[series]], ["family.hook", hook]]); }

HookedJoinHook
  = hook:GeneratedHookedJoinHook &("x" { return "x"; })
    { return hook; }
  / vowels:HookPrefixVowels end:("m" { return "m"; } / "r" { return "r"; })?
    { return shapeConcat([vowels, (end ?? "l")]); }

joinMarker
  = series:("a" { return "a"; } / "o" { return "o"; } / "e" { return "e"; } / "u" { return "u"; }) ending:("rth" { return "rth"; } / "rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; }) WordEnd
    { return shapeFields([["ending", ({"rth":"standInBack","rl":"standInLocked","rm":"standInOpen","rn":"standInNamed"})[ending]], ["plural", shapeUnset], ["family.kind", "joinMarker"], ["family.series", ({"a":"and","o":"rankMore","e":"orExactlyOne","u":"not"})[series]]]); }
  / series:("ao" { return "ao"; } / "ua" { return "ua"; } / "uo" { return "uo"; } / "ae" { return "ae"; } / "oe" { return "oe"; } / "ue" { return "ue"; } / "a" { return "a"; } / "o" { return "o"; } / "u" { return "u"; } / "e" { return "e"; }) ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ({"rl":"standInLocked","rm":"standInOpen","rn":"standInNamed","l":"concrete","m":"abstract","n":"named","r":"resume"})[ending]], ["plural", (plural != null)], ["family.kind", "joinMarker"], ["family.series", ({"ao":"inOrder","ua":"everythingBut","uo":"rankLess","ae":"andOr","oe":"equalRank","ue":"anythingBut","a":"and","o":"rankMore","u":"not","e":"orExactlyOne"})[series]]]); }
  / series:("ao" { return "ao"; } / "ua" { return "ua"; } / "uo" { return "uo"; } / "ae" { return "ae"; } / "oe" { return "oe"; } / "ue" { return "ue"; } / "a" { return "a"; } / "o" { return "o"; } / "u" { return "u"; } / "e" { return "e"; }) ending:("rth" { return "rth"; }) WordEnd
    { return shapeFields([["ending", ({"rth":"standInBack"})[ending]], ["plural", shapeUnset], ["family.kind", "joinMarker"], ["family.series", ({"ao":"inOrder","ua":"everythingBut","uo":"rankLess","ae":"andOr","oe":"equalRank","ue":"anythingBut","a":"and","o":"rankMore","u":"not","e":"orExactlyOne"})[series]]]); }
  / series:("ao" { return "ao"; } / "ua" { return "ua"; } / "uo" { return "uo"; } / "ae" { return "ae"; } / "oe" { return "oe"; } / "ue" { return "ue"; } / "a" { return "a"; } / "o" { return "o"; } / "u" { return "u"; } / "e" { return "e"; }) ending:("ln" { return "ln"; }) WordEnd
    { return shapeFields([["ending", ({"ln":"nameInstance"})[ending]], ["plural", shapeUnset], ["family.kind", "joinMarker"], ["family.series", ({"ao":"inOrder","ua":"everythingBut","uo":"rankLess","ae":"andOr","oe":"equalRank","ue":"anythingBut","a":"and","o":"rankMore","u":"not","e":"orExactlyOne"})[series]]]); }

plainContent
  = "<" payload:ForeignPayload ">" ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; })
    { return shapeFields([["ending", ({"rl":"standInLocked","rm":"standInOpen","rn":"standInNamed","l":"concrete","m":"abstract","n":"named","r":"resume"})[ending]], ["plural", shapeUnset], ["family.kind", "foreign"], ["family.payload", payload]]); }
  / root:PlainRoot ending:NounEnding plural:PluralSuffix?
    { return shapeFields([["ending", ending], ["plural", (plural != null)], ["family.kind", "content"], ["family.roots", (root == null ? undefined : [root])]]); }

PlainRoot
  = root:ClusterRoot
    { return root; }
  / root:ContentRoot
    { return root; }

citation
  = body:CitedCompound
    { return makeWord(text(), shapeFields([["ending", shapeGiven(body, "ending")], ["plural", shapeGiven(body, "plural")], ["family", shapeGiven(body, "family")]])); }
  / word:numberCitation
    { return makeWord(text(), word); }
  / marks:WritingMarks? "<" payload:ForeignPayload ">" WordEnd
    { return makeWord(text(), shapeFields([["ending", spanEnding(marks)], ["family.kind", "writingSpan"], ["family.bracket", "<"], ["family.payload", payload], ["family.marks", (marks ?? [])]])); }
  / root:PlainRoot ending:NounEnding plural:PluralSuffix?
    { return makeWord(text(), shapeFields([["ending", ending], ["plural", (plural != null)], ["family.kind", "content"], ["family.roots", (root == null ? undefined : [root])]])); }
  / body:hookCompound
    { return makeWord(text(), shapeFields([["ending", shapeGiven(body, "ending")], ["plural", shapeGiven(body, "plural")], ["family", shapeGiven(body, "family")]])); }

CitedCompound
  = body:HookPrefix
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

numberCitation
  = mark:("~" / "@" / "=")? stem:WritingNumberStem &{ return citedNumberHasBody(stem, mark); } ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; })? &{ return endingAfterBody(ending, stem); } plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", (({"~":"abstract","@":"named","=":"resume"})[mark] ?? ({"rl":"standInLocked","rm":"standInOpen","rn":"standInNamed","l":"concrete","m":"abstract","n":"named","r":"resume"})[ending] ?? "concrete")], ["plural", (plural != null)], ["family.kind", "number"], ["family.stem", stem], ["family.writingEndingMark", mark]]); }
  / stem:SpeechNumberStem ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) plural:PluralSuffix? WordEnd
    { return shapeFields([["ending", ({"rl":"standInLocked","rm":"standInOpen","rn":"standInNamed","l":"concrete","m":"abstract","n":"named","r":"resume"})[ending]], ["plural", (plural != null)], ["family.kind", "number"], ["family.stem", stem]]); }

WritingNumberStem
  = marker:WritingMarker body:WritingNumberBody?
    { return foldDigitlessTail(shapeFields([["marker", marker], ["groups", (shapeGiven(body, "groups") ?? [])], ["digitlessExp", shapeGiven(body, "digitlessExp")]])); }
  / label:("_") ("#") body:WritingNumberBody?
    { return shapeFields([["marker", label], ["calendarOrdinal", true], ["groups", (shapeGiven(body, "groups") ?? [])], ["digitlessExp", shapeGiven(body, "digitlessExp")]]); }
  / label:("_") body:WritingCodeBody?
    { return shapeFields([["marker", label], ["groups", (body ?? [])]]); }

WritingMarker
  = marker:("_-" / "+-" / "#-" / "#" / "+" / "-")
    { return marker; }

WritingCodeBody
  = fields:(WritingCodeField|1.., ","|) &(PluralSuffix EOF / WS / EOF) &{ return codeFieldsOk(fields); }
    { return fields; }

WritingCodeField
  = m:WritingMantissa !("th" { return "th"; } / "b" { return "b"; } / "d" { return "d"; } / "g" { return "g"; } / "h" { return "h"; } / "z" { return "z"; } / "v" { return "v"; } / "r" { return "r"; } / "l" { return "l"; } / "n" { return "n"; } / "m" { return "m"; } / "w" { return "w"; } / "y" { return "y"; } / "u" { return "u"; } / "a" { return "a"; } / "o" { return "o"; } / "e" { return "e"; })
    { return shapeFields([["mantissa", shapeGiven(m, "digits")], ["decimal", shapeGiven(m, "decimal")]]); }
  / chars:((Digit* "." (("th" { return "th"; } / "b" { return "b"; } / "d" { return "d"; } / "g" { return "g"; } / "h" { return "h"; } / "z" { return "z"; } / "v" { return "v"; } / "r" { return "r"; } / "l" { return "l"; } / "n" { return "n"; } / "m" { return "m"; } / "w" { return "w"; } / "y" { return "y"; } / "u" { return "u"; } / "a" { return "a"; } / "o" { return "o"; } / "e" { return "e"; }) / Digit)+))
    { return shapeFields([["code", shapeText(chars)]]); }
  / chars:((("th" { return "th"; } / "b" { return "b"; } / "d" { return "d"; } / "g" { return "g"; } / "h" { return "h"; } / "z" { return "z"; } / "v" { return "v"; } / "r" { return "r"; } / "l" { return "l"; } / "n" { return "n"; } / "m" { return "m"; } / "w" { return "w"; } / "y" { return "y"; } / "u" { return "u"; } / "a" { return "a"; } / "o" { return "o"; } / "e" { return "e"; }) / Digit)+)
    { return shapeFields([["code", shapeText(chars)]]); }

WritingNumberBody
  = digitless:WritingDigitlessExp NumberBodyEnd
    { return shapeFields([["groups", []], ["digitlessExp", digitless]]); }
  / groups:(WritingDigitGroup|1.., ","|) digitless:WritingDigitlessExp? NumberBodyEnd
    { return shapeFields([["groups", groups], ["digitlessExp", digitless]]); }

WritingDigitGroup
  = mantissa:WritingMantissa exp:WritingExponent? percent:WritingPercent?
    { return shapeFields([["mantissa", shapeGiven(mantissa, "digits")], ["decimal", shapeGiven(mantissa, "decimal")], ["exponentSign", shapeGiven(exp, "sign")], ["exponentDigits", shapeGiven(exp, "digits")], ["percent", percent]]); }
  / exp:WritingExponent percent:WritingPercent?
    { return shapeFields([["exponentSign", shapeGiven(exp, "sign")], ["exponentDigits", shapeGiven(exp, "digits")], ["percent", percent]]); }
  / percent:WritingPercent
    { return shapeFields([["percent", percent]]); }

WritingExponent
  = sign:("e-" { return "e-"; }) digits:(Digit+)
    { return shapeFields([["sign", ({"e-":"wu"})[sign]], ["digits", shapeText(digits)]]); }
  / sign:("e" { return "e"; }) digits:(Digit+)
    { return shapeFields([["sign", ({"e":"wa"})[sign]], ["digits", shapeText(digits)]]); }

WritingMantissa
  = digits:((Digit+ "." Digit+))
    { return shapeFields([["digits", shapeText(digits)], ["decimal", true]]); }
  / digits:((Digit+ "."))
    { return shapeFields([["digits", shapeText(digits)], ["decimal", true]]); }
  / digits:(("." Digit+))
    { return shapeFields([["digits", shapeText(digits)], ["decimal", true]]); }
  / digits:(Digit+)
    { return shapeFields([["digits", shapeText(digits)]]); }

WritingPercent
  = percent:("%*" / "%")
    { return ({"%*":"yu","%":"yo"})[percent]; }

WritingDigitlessExp
  = exp:("0e-" / "0e" / "1e-" / "1e")
    { return exp; }
  / sign:("e-" { return "e-"; }) digits:(Digit+)
    { return shapeConcat([sign, shapeText(digits)]); }
  / sign:("e-" { return "e-"; })
    { return sign; }
  / sign:("e" { return "e"; }) digits:(Digit+)
    { return shapeConcat([sign, shapeText(digits)]); }
  / sign:("e" { return "e"; })
    { return sign; }

Digit
  = digit:[0-9]
    { return digit; }

NumberBodyEnd
  = &(("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; }) / PluralSuffix EOF / WS / EOF)
    { return shapeFields([]); }

SpeechNumberStem
  = !(m:("ruo" { return "ruo"; } / "roe" { return "roe"; } / "rue" { return "rue"; } / "rua" { return "rua"; } / "ra" { return "ra"; } / "ru" { return "ru"; } / "ro" { return "ro"; } / "re" { return "re"; }) &{ return !["re"].includes(m); } { return { m: m }; }) label:("re" { return "re"; }) !("o" { return "o"; }) body:SpeechCodeBody
    { return shapeFields([["marker", ({"re":"_"})[label]], ["groups", body]]); }
  / marker:("ruo" { return "ruo"; } / "roe" { return "roe"; } / "rue" { return "rue"; } / "rua" { return "rua"; } / "ra" { return "ra"; } / "ru" { return "ru"; } / "ro" { return "ro"; } / "re" { return "re"; }) body:SpeechDigitGroups digitless:SpeechDigitlessTail?
    { return foldBareExponent(foldDigitlessTail(shapeFields([["marker", ({"ruo":"#-","roe":"_","rue":"_-","rua":"+-","ra":"+","ru":"-","ro":"#","re":"_"})[marker]], ["groups", body], ["calendarOrdinal", ({"roe":true})[marker]], ["digitlessExp", digitless]]))); }

SpeechDigitGroups
  = groups:(SpeechDigitGroup|1.., ("the" { return "the"; })|)?
    { return (groups ?? []); }

SpeechCodeBody
  = _g1:(fields:(SpeechCodeField|1.., ("the" { return "the"; })|) &{ return codeFieldsOk(fields); } { return { fields: fields }; })?
    { return (_g1?.fields ?? []); }

SpeechCodeField
  = m:SpeechMantissa !SpeechCodeLetter
    { return shapeFields([["mantissa", shapeGiven(m, "digits")], ["decimal", shapeGiven(m, "decimal")]]); }
  / int:SpeechDigitSeq? ("ye" { return "ye"; }) frac:((SpeechCodeLetter / SpeechDigitSyllable)+)
    { return shapeFields([["code", shapeConcat([int, ".", shapeText(frac)])]]); }
  / chars:((SpeechCodeLetter / SpeechDigitSyllable)+)
    { return shapeFields([["code", shapeText(chars)]]); }

SpeechCodeLetter
  = name:("tho" { return "tho"; } / "bu" { return "bu"; } / "de" { return "de"; } / "go" { return "go"; } / "ha" { return "ha"; } / "zu" { return "zu"; } / "ve" { return "ve"; } / "ro" { return "ro"; } / "la" { return "la"; } / "nu" { return "nu"; } / "me" { return "me"; } / "wa" { return "wa"; } / "yu" { return "yu"; })
    { return ({"tho":"th","bu":"b","de":"d","go":"g","ha":"h","zu":"z","ve":"v","ro":"r","la":"l","nu":"n","me":"m","wa":"w","yu":"y"})[name]; }
  / ("'") vowel:("a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; })
    { return vowel; }

SpeechDigitGroup
  = sign:("wa" { return "wa"; } / "wu" { return "wu"; }) expDigits:SpeechDigitSeq ("ya" { return "ya"; }) mantissa:SpeechMantissa percent:("yu" { return "yu"; } / "yo" { return "yo"; })?
    { return shapeFields([["exponentSign", sign], ["exponentDigits", expDigits], ["mantissa", shapeGiven(mantissa, "digits")], ["decimal", shapeGiven(mantissa, "decimal")], ["hasJa", true], ["percent", percent]]); }
  / sign:("wa" { return "wa"; } / "wu" { return "wu"; }) expDigits:SpeechDigitSeq percent:("yu" { return "yu"; } / "yo" { return "yo"; })?
    { return shapeFields([["exponentSign", sign], ["exponentDigits", expDigits], ["percent", percent]]); }
  / mantissa:SpeechMantissa percent:("yu" { return "yu"; } / "yo" { return "yo"; })?
    { return shapeFields([["mantissa", shapeGiven(mantissa, "digits")], ["decimal", shapeGiven(mantissa, "decimal")], ["percent", percent]]); }

SpeechMantissa
  = int:SpeechDigitSeq ("ye" { return "ye"; }) frac:SpeechDigitSeq
    { return shapeFields([["digits", shapeConcat([int, ".", frac])], ["decimal", true]]); }
  / ("ye" { return "ye"; }) frac:SpeechDigitSeq
    { return shapeFields([["digits", shapeConcat([".", frac])], ["decimal", true]]); }
  / digits:SpeechDigitSeq
    { return shapeFields([["digits", digits]]); }

SpeechDigitSeq
  = digits:(SpeechDigitSyllable+)
    { return shapeText(digits); }

SpeechDigitSyllable
  = digit:("mo" { return "mo"; } / "ba" { return "ba"; } / "do" { return "do"; } / "ge" { return "ge"; } / "hu" { return "hu"; } / "za" { return "za"; } / "vo" { return "vo"; } / "re" { return "re"; } / "lu" { return "lu"; } / "na" { return "na"; })
    { return ({"mo":"0","ba":"1","do":"2","ge":"3","hu":"4","za":"5","vo":"6","re":"7","lu":"8","na":"9"})[digit]; }

SpeechDigitlessTail
  = digit:("mo" { return "mo"; } / "ba" { return "ba"; })? sign:("wa" { return "wa"; } / "wu" { return "wu"; })
    { return shapeConcat([({"mo":"0","ba":"1"})[digit], ({"wa":"e","wu":"e-"})[sign]]); }

PoslessNumberStem
  = !(m:("ruo" { return "ruo"; } / "roe" { return "roe"; } / "rue" { return "rue"; } / "rua" { return "rua"; } / "ra" { return "ra"; } / "ru" { return "ru"; } / "ro" { return "ro"; } / "re" { return "re"; }) &{ return !["re"].includes(m); } { return { m: m }; }) label:("re" { return "re"; }) !("o" { return "o"; }) body:SpeechCodeBody
    { return shapeFields([["marker", ({"re":"_"})[label]], ["groups", body]]); }
  / marker:("ruo" { return "ruo"; } / "roe" { return "roe"; } / "rue" { return "rue"; } / "rua" { return "rua"; } / "ra" { return "ra"; } / "ru" { return "ru"; } / "ro" { return "ro"; } / "re" { return "re"; }) &{ return !["roe","rua"].includes(marker); } body:SpeechDigitGroups digitless:SpeechDigitlessTail?
    { return foldBareExponent(foldDigitlessTail(shapeFields([["marker", ({"ruo":"#-","roe":"_","rue":"_-","rua":"+-","ra":"+","ru":"-","ro":"#","re":"_"})[marker]], ["groups", body], ["digitlessExp", digitless]]))); }

RolePrefix
  = pos:("b" { return "b"; }) ("l" { return "l"; })
    { return shapeFields([["pos", ({"b":"extraNoun"})[pos]], ["bl", true]]); }
  / pos:("th" { return "th"; } / "z" { return "z"; } / "d" { return "d"; } / "b" { return "b"; } / "v" { return "v"; } / "g" { return "g"; } / "w" { return "w"; } / "h" { return "h"; } / "x" { return "x"; } / "y" { return "y"; })
    { return shapeFields([["pos", ({"th":"stance","z":"subject","d":"object","b":"extraNoun","v":"verb","g":"adjective","w":"nextDescriber","h":"adverb","x":"joiner","y":"act"})[pos]]]); }

NounEnding
  = ending:("ln" { return "ln"; })
    { return ({"ln":"nameInstance"})[ending]; }
  / ending:("rl" { return "rl"; } / "rm" { return "rm"; } / "rn" { return "rn"; } / "l" { return "l"; } / "m" { return "m"; } / "n" { return "n"; } / "r" { return "r"; })
    { return ({"rl":"standInLocked","rm":"standInOpen","rn":"standInNamed","l":"concrete","m":"abstract","n":"named","r":"resume"})[ending]; }

PluralSuffix
  = ("x" { return "x"; })
    { return true; }

ContentRoot
  = first:("a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }) rest:RootTail
    { return shapeConcat([first, rest]); }

ClusterRoot
  = root:((("a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }) (("h" { return "h"; } / "w" { return "w"; } / "d" { return "d"; } / "y" { return "y"; } / "b" { return "b"; } / "g" { return "g"; } / "z" { return "z"; } / "m" { return "m"; } / "n" { return "n"; } / "v" { return "v"; } / "l" { return "l"; } / "r" { return "r"; })+ ("a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }))+)) &{ return clusterRootOk(shapeText(root)); }
    { return shapeText(root); }

RootTail
  = tail:((("h" { return "h"; } / "w" { return "w"; } / "d" { return "d"; } / "y" { return "y"; } / "b" { return "b"; } / "g" { return "g"; } / "z" { return "z"; } / "m" { return "m"; } / "n" { return "n"; } / "v" { return "v"; } / "l" { return "l"; } / "r" { return "r"; }) ("a" { return "a"; } / "e" { return "e"; } / "o" { return "o"; } / "u" { return "u"; }))+)
    { return shapeText(tail); }

probe_writingSpan
  = word:writingSpan EOF
    { return word; }

probe_freeNumber
  = word:freeNumber EOF
    { return word; }

probe_hook
  = word:hook EOF
    { return word; }

probe_prefixedWord
  = word:prefixedWord EOF
    { return word; }

probe_citation
  = word:citation EOF
    { return word; }

probe_prefixedX
  = pos:("g" { return "g"; }) ("l" { return "l"; }) body:xWord EOF
    { return makeWord(text(), shapeFields([["pos", ({"g":"adjective"})[pos]], ["gl", true], ["ending", shapeGiven(body, "ending")], ["plural", shapeGiven(body, "plural")], ["family", shapeGiven(body, "family")]])); }
  / pos:("b" { return "b"; }) ("l" { return "l"; }) body:xWord EOF
    { return makeWord(text(), shapeFields([["pos", ({"b":"extraNoun"})[pos]], ["bl", true], ["ending", shapeGiven(body, "ending")], ["plural", shapeGiven(body, "plural")], ["family", shapeGiven(body, "family")]])); }
  / pos:("th" { return "th"; } / "z" { return "z"; } / "d" { return "d"; } / "b" { return "b"; } / "v" { return "v"; } / "g" { return "g"; } / "w" { return "w"; } / "h" { return "h"; } / "x" { return "x"; } / "y" { return "y"; }) body:xWord &{ return bodyPosOk(pos, body); } EOF
    { return makeWord(text(), shapeFields([["pos", ({"th":"stance","z":"subject","d":"object","b":"extraNoun","v":"verb","g":"adjective","w":"nextDescriber","h":"adverb","x":"joiner","y":"act"})[pos]], ["ending", shapeGiven(body, "ending")], ["plural", shapeGiven(body, "plural")], ["family", shapeGiven(body, "family")]])); }

probe_prefixedPlain
  = pos:("g" { return "g"; }) ("l" { return "l"; }) body:plainContent EOF
    { return makeWord(text(), shapeFields([["pos", ({"g":"adjective"})[pos]], ["gl", true], ["ending", shapeGiven(body, "ending")], ["plural", shapeGiven(body, "plural")], ["family", shapeGiven(body, "family")]])); }
  / pos:("b" { return "b"; }) ("l" { return "l"; }) body:plainContent EOF
    { return makeWord(text(), shapeFields([["pos", ({"b":"extraNoun"})[pos]], ["bl", true], ["ending", shapeGiven(body, "ending")], ["plural", shapeGiven(body, "plural")], ["family", shapeGiven(body, "family")]])); }
  / pos:("th" { return "th"; } / "z" { return "z"; } / "d" { return "d"; } / "b" { return "b"; } / "v" { return "v"; } / "g" { return "g"; } / "w" { return "w"; } / "h" { return "h"; } / "x" { return "x"; } / "y" { return "y"; }) body:plainContent EOF
    { return makeWord(text(), shapeFields([["pos", ({"th":"stance","z":"subject","d":"object","b":"extraNoun","v":"verb","g":"adjective","w":"nextDescriber","h":"adverb","x":"joiner","y":"act"})[pos]], ["ending", shapeGiven(body, "ending")], ["plural", shapeGiven(body, "plural")], ["family", shapeGiven(body, "family")]])); }

probe_prefixedJoin
  = pos:("g" { return "g"; }) ("l" { return "l"; }) body:joinMarker EOF
    { return makeWord(text(), shapeFields([["pos", ({"g":"adjective"})[pos]], ["gl", true], ["ending", shapeGiven(body, "ending")], ["plural", shapeGiven(body, "plural")], ["family", shapeGiven(body, "family")]])); }
  / pos:("th" { return "th"; } / "z" { return "z"; } / "d" { return "d"; } / "b" { return "b"; } / "v" { return "v"; } / "g" { return "g"; } / "w" { return "w"; } / "h" { return "h"; } / "x" { return "x"; } / "y" { return "y"; }) body:joinMarker EOF
    { return makeWord(text(), shapeFields([["pos", ({"th":"stance","z":"subject","d":"object","b":"extraNoun","v":"verb","g":"adjective","w":"nextDescriber","h":"adverb","x":"joiner","y":"act"})[pos]], ["ending", shapeGiven(body, "ending")], ["plural", shapeGiven(body, "plural")], ["family", shapeGiven(body, "family")]])); }
// /generated

// ── Named functions (src/forms/word-shape-fns.ts) ───────────────────────────────

// A foreign payload: any text up to `>`.
ForeignPayload
  = chars:$( (!">" .)* ) { return chars; }

// ── Fused extra-noun hook after a citation (hooks.md Advanced) ──────────────

hookCompound
  = body:HookCompoundCite plural:PluralSuffix? WordEnd {
      const parts = splitHookCompound(body);
      return {
        ending: ENDING_JOBS[parts.hook.charAt(parts.hook.length - 1)],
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

// A hooked join's written hooks, which the row `HookedJoinHook.1` names.
// generated: forms HookedJoinHook
GeneratedHookedJoinHook
  = "aom" { return "aom"; }
  / "aem" { return "aem"; }
  / "uor" { return "uor"; }
  / "aer" { return "aer"; }
  / "uar" { return "uar"; }
  / "uer" { return "uer"; }
  / "oer" { return "oer"; }
  / "aor" { return "aor"; }
  / "oem" { return "oem"; }
  / "uam" { return "uam"; }
  / "uem" { return "uem"; }
  / "uom" { return "uom"; }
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

// ── Lexical primitives, the letters a hook compound reads (src/forms/word-blocks.ts) ──────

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

// generated: forms Vowel
Vowel
  = "a" { return "a"; }
  / "e" { return "e"; }
  / "o" { return "o"; }
  / "u" { return "u"; }
// /generated
