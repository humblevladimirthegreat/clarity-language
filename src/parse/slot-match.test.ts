/** The slot reader (slot-match.ts): which words a row's slot picks out, field by field, on words given whole. */
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { overlayKey } from "./classify.js";
import { memberOfText, membersOfText, memberText } from "../forms/set-jobs.js";
import { onEnding } from "../forms/word-endings.js";
import { ENDING, ROLE } from "../grammar/jobs.generated.js";
import { checkSlot, slotMatches, unitMatches } from "./slot-match.js";
import { tokenizeUtterance } from "../forms/tokenize.js";
import type { Ending, LexWord } from "./types.js";
import { GRAMMAR_SETS } from "../grammar/sets.generated.js";
import { GRAMMAR_FILES } from "../grammar/index.js";
import { jobOfText } from "../forms/inventory.js";
import { loadDefaultTables } from "./default-tables.js";
import { HOOK_MEMBER_SETS } from "../forms/hook-members.js";
import { CLOSED_ENTRIES, withLexiconClosedRoots } from "../closed-roots.js";
import { ab } from "../ageben-marks.js";

/** The overlay whose row's sense form the tree writes as `form`: of the first of `sets` that holds it. */
const overlayOf = (form: string, sets: readonly string[] = OVERLAY_SETS) => {
  const set = [...sets, ...OVERLAY_SETS].find((s) => jobOfText(s, form) !== undefined)!;
  return { senseForm: form, kind: set.slice("overlay.".length), job: jobOfText(set, form) };
};
const OVERLAY_SETS = Object.keys(GRAMMAR_SETS).filter((set) => set.startsWith("overlay."));


/** A holder of `/th/` `abe` over a name: its host keeps the concrete ending, and the whole word is named. */
const HELD = onEnding(`${onEnding("thabe", ENDING.concrete)}azawa`, ENDING.named);

describe("slot-match: slotMatches", () => {
  it("reads a hook's vowels as its member's column and its ending as its member's", () => {
    const word = { raw: ab("aor"), pos: undefined, ending: "resume", family: { kind: "hook", members: membersOfText(HOOK_MEMBER_SETS, ab("aor")) } } as never;
    assert.equal(slotMatches({ vowels: ["openBack"], endings: ["resume"] }, word), true);
    assert.equal(slotMatches({ vowels: ["openBack"], endings: ["concrete"] }, word), false);
    assert.equal(slotMatches({ vowels: ["backFront"] }, word), false);
  });

  it("reads the hook kind: any hook form, with its ending", () => {
    const hook = (form: string) => ({ raw: form, pos: undefined, ending: memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", form.at(-1)!), family: { kind: "hook", members: membersOfText(HOOK_MEMBER_SETS, form) } }) as never;
    const content = { raw: "ban", pos: ROLE.extraNoun, ending: "named", family: { kind: "content", roots: ["ba"] } } as never;
    assert.equal(slotMatches({ kind: "hook", endings: ["named"] }, content), false);
    assert.equal(slotMatches({ kind: "hook", endings: ["named"], job: ["discourse"] }, hook(memberText("parser.HOOK_EXTRA_NOUN", "forNamed")), "discourse"), true);
    assert.equal(slotMatches({ kind: "hook", endings: ["named"], job: ["discourse"] }, hook(memberText("parser.HOOK_EXTRA_NOUN", "forNamed")), "clause"), false);
  });

  // A hooked join (`zerxual`): hook `er`, join series `everythingBut` (`ua`) with ending `l`.
  const join = (raw: string, pos: string, hook: string | undefined, series: string, ending: string, bl = false) =>
    ({ raw, pos: pos === undefined ? undefined : memberOfText("form.roleLetter", pos), ending: memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", ending), bl, family: { kind: "joinMarker", hook: hook === undefined ? undefined : membersOfText(HOOK_MEMBER_SETS, hook), series } }) as never;

  it("reads a hooked join's seam from its hook's ending: resume, abstract and concrete", () => {
    assert.equal(slotMatches({ seam: "abstract" }, join(ab("zerxual"), "z", ab("er"), "everythingBut", ab("l"))), false);
    assert.equal(slotMatches({ seam: "concrete" }, join(ab("zexual"), "z", ab("el"), "everythingBut", ab("l"))), true);
    // A join with no hook carries no seam.
    assert.equal(slotMatches({ seam: "concrete" }, join(ab("xual"), "x", undefined, "everythingBut", ab("l"))), false);
  });

  it("reads a numeric prefix's approximate seam as abstract, and its exact seam as none", () => {
    const numeric = (approx: boolean) => ({ raw: ab("zragemxezuyel"), pos: ROLE.subject, ending: "concrete", family: { kind: "x", xFamily: "numeric", approx } }) as never;
    assert.equal(slotMatches({ seam: "abstract" }, numeric(true)), true);
    assert.equal(slotMatches({ seam: "abstract" }, numeric(false)), false);
  });

  it(ab("keeps x the holder seam: a hooked join on an -l hook is no holder, and a holder no hooked join's seam", "-l"), () => {
    const holder = { raw: ab("theyomazozon"), pos: ROLE.stance, ending: "named", family: { kind: "x", xFamily: "holder" } } as never;
    assert.equal(slotMatches({ seam: "x" }, holder), true);
    assert.equal(slotMatches({ seam: "x" }, join(ab("zexual"), "z", ab("el"), "everythingBut", ab("l"))), false);
  });

  it("reads notBl and a set by the word part its members spell", () => {
    assert.equal(slotMatches({ notBl: true }, join(ab("zexual"), "z", ab("el"), "everythingBut", ab("l"))), true);
    assert.equal(slotMatches({ notBl: true }, join(ab("blexual"), "b", ab("el"), "everythingBut", ab("l"), true)), false);
    // TIME_HOOKS reads the hook part, TIME_JOINS the join part (series and ending): `hoxal` is hook `ol`, join `al`.
    assert.equal(slotMatches({ set: "parser.TIME_HOOKS" }, join(ab("hoxal"), "h", ab("ol"), "and", ab("l"))), false);
    assert.equal(slotMatches({ set: "parser.TIME_JOINS" }, join(ab("hoxal"), "h", ab("ol"), "and", ab("l"))), true);
    assert.equal(slotMatches({ set: "parser.POINT_BACK_HOOKS" }, join(ab("zerxual"), "z", ab("er"), "everythingBut", ab("l"))), true);
  });

  it("reads an overlay set by the overlay's sense form, and a number body by its marker spelled", () => {
    const overlay = (raw: string, pos: string, senseForm: string) => ({ raw, pos: pos === undefined ? undefined : memberOfText("form.roleLetter", pos), ending: memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", senseForm.at(-1)!), family: { kind: "content", roots: [] }, overlay: overlayOf(senseForm) }) as never;
    const number = (raw: string, marker: string) => ({ raw, pos: ROLE.extraNoun, ending: "concrete", bl: true, family: { kind: "number", stem: { marker, groups: [] } } }) as never;
    assert.equal(slotMatches({ roles: ["stance"], set: "overlay.evidential" }, overlay(ab("thevum"), "th", ab("evum"))), true);
    assert.equal(slotMatches({ roles: ["stance"], set: "overlay.evidential" }, overlay(ab("thagom"), "th", ab("agom"))), false);
    assert.equal(slotMatches({ body: { markers: ["ro", "ruo"] } }, number("bl#1", "#")), true);
    assert.equal(slotMatches({ body: { markers: ["ro", "ruo"] } }, number(ab("blruol"), "ruo")), true);
    assert.equal(slotMatches({ body: { markers: ["ro", "ruo"] } }, number(ab("blrel"), "re")), false);
    assert.equal(slotMatches({ body: { markers: ["ro"] } }, overlay(ab("thevum"), "th", ab("evum"))), false);
  });

  it("reads the stand-in kind, with its series as the root", () => {
    const blarl = { raw: ab("blarl"), pos: ROLE.extraNoun, ending: "standInLocked", bl: true, family: { kind: "joinMarker", series: "and" } } as never;
    const zexual = join(ab("zexual"), "z", ab("el"), "everythingBut", ab("l"));
    assert.equal(slotMatches({ kind: "standIn", root: "and" }, blarl), true);
    assert.equal(slotMatches({ kind: "standIn", root: "orExactlyOne" }, blarl), false);
    assert.equal(slotMatches({ kind: "standIn" }, zexual), false);
  });

  it("reads the linker kind, and notKind: a word of none of the kinds it names", () => {
    const linker = { raw: ab("xodol"), pos: ROLE.joiner, ending: "concrete", family: { kind: "content", roots: ["odo"] } } as never;
    const noun = { raw: ab("zalazun"), pos: ROLE.subject, ending: "named", family: { kind: "content", roots: ["alazu"] } } as never;
    const blarl = { raw: ab("blarl"), pos: ROLE.extraNoun, ending: "standInLocked", bl: true, family: { kind: "joinMarker", series: "and" } } as never;
    const al = { raw: ab("al"), pos: undefined, ending: "concrete", family: { kind: "hook", members: membersOfText(HOOK_MEMBER_SETS, ab("al")) } } as never;
    assert.equal(slotMatches({ kind: "linker" }, linker), true);
    assert.equal(slotMatches({ kind: "linker" }, noun), false);
    const neither = { notKind: ["hook" as const, "linker" as const] };
    assert.equal(slotMatches(neither, noun), true);
    assert.equal(slotMatches(neither, al), false);
    assert.equal(slotMatches(neither, linker), false);
    assert.equal(slotMatches({ notKind: ["standIn"] }, blarl), false);
  });
});

describe("slot-match: the x-family parts and the bl- word", () => {
  // Families as the parser gives them (classify): a stacked sake, a feeling with a horizon, a label reach, a holder.
  const x = (raw: string, pos: string, ending: Ending, family: object) => ({ raw, pos: pos === undefined ? undefined : memberOfText("form.roleLetter", pos), ending, family: { kind: "x", ...family } }) as never;
  const guwathaol = x(ab("guwathaol"), "g", ENDING.concrete, { xFamily: "sake", leftRoots: ["uwa"], stanceVowel: "openBack" });
  const guwathal = x(ab("guwathal"), "g", ENDING.concrete, { xFamily: "sake", leftRoots: ["uwa"], stanceVowel: "open" });
  const guwathemol = x(ab("guwathemol"), "g", ENDING.concrete, { xFamily: "sake", leftRoots: ["uwa"], stanceVowel: "front", horizon: "abstract", locus: "back" });
  const zuwethan = x(ab("zuwethan"), "z", ENDING.named, { xFamily: "scope", leftRoots: ["uwe"], stanceVowel: "open" });
  const theyomeyenx = x(ab("theyomeyenx"), "th", ENDING.named, { xFamily: "holder", leftRoots: ["eyo"], rightRoots: ["eye"], grade: "abstract" });
  const noun = { raw: ab("zazozon"), pos: ROLE.subject, ending: "named", family: { kind: "content", roots: ["azozo"] } } as never;

  it("reads the stance vowel as a count of letters or a list of vowels", () => {
    assert.equal(slotMatches({ stanceVowel: 2 }, guwathaol), true);
    assert.equal(slotMatches({ stanceVowel: 2 }, guwathal), false);
    assert.equal(slotMatches({ stanceVowel: 0 }, theyomeyenx), true);
    assert.equal(slotMatches({ stanceVowel: ["open"] }, guwathal), true);
    assert.equal(slotMatches({ stanceVowel: ["open"] }, guwathemol), false);
    assert.equal(slotMatches({ stanceVowel: 0 }, noun), false);
  });

  it("reads whether the word has a horizon", () => {
    assert.equal(slotMatches({ horizon: true, stanceVowel: ["front"] }, guwathemol), true);
    assert.equal(slotMatches({ horizon: true }, guwathal), false);
    assert.equal(slotMatches({ horizon: false }, noun), false);
  });

  it("reads left and right roots as any root on that side", () => {
    assert.equal(slotMatches({ leftRoots: ["uwe", "awa"], endings: ["named"] }, zuwethan), true);
    assert.equal(slotMatches({ leftRoots: ["awa"] }, zuwethan), false);
    assert.equal(slotMatches({ seam: "x", rightRoots: ["eye"], endings: ["named"] }, theyomeyenx), true);
    assert.equal(slotMatches({ rightRoots: ["eyo"] }, theyomeyenx), false);
    assert.equal(slotMatches({ rightRoots: ["eye"] }, zuwethan), false);
    assert.equal(slotMatches({ leftRoots: ["azozo"] }, noun), false);
  });

  it("reads a bl- word, bl's twin of notBl", () => {
    const blazozon = { raw: ab("blazozon"), pos: ROLE.extraNoun, ending: "named", bl: true, family: { kind: "content", roots: ["azozo"] } } as never;
    const bazozon = { raw: ab("bazozon"), pos: ROLE.extraNoun, ending: "named", family: { kind: "content", roots: ["azozo"] } } as never;
    assert.equal(slotMatches({ roles: ["extraNoun"], bl: true }, blazozon), true);
    assert.equal(slotMatches({ roles: ["extraNoun"], bl: true }, bazozon), false);
  });

  it("tells a gl- word from a plain adjective", () => {
    const word = (gl: boolean) => ({ raw: gl ? ab("gledudal") : ab("gedudal"), pos: ROLE.adjective, ending: "concrete", ...(gl ? { gl } : {}), family: { kind: "content", roots: ["eduda"] } }) as never;
    assert.deepEqual([slotMatches({ gl: true }, word(true)), slotMatches({ gl: true }, word(false))], [true, false]);
    assert.deepEqual([slotMatches({ notGl: true }, word(true)), slotMatches({ notGl: true }, word(false))], [false, true]);
  });
});

describe("slot-match: a join's series", () => {
  it("reads a join's series as its root and as its member of parser.JOIN_SERIES", () => {
    const xon = { raw: ab("xon"), pos: ROLE.joiner, ending: "named", family: { kind: "joinMarker", series: "rankMore" } } as never;
    assert.equal(slotMatches({ roles: ["joiner"], set: "parser.JOIN_SERIES", root: "rankMore", endings: ["named"] }, xon), true);
    assert.equal(slotMatches({ roles: ["joiner"], set: "parser.JOIN_SERIES", root: "everythingBut", endings: ["named"] }, xon), false);
    assert.equal(slotMatches({ set: "parser.JOIN_SERIES" }, { raw: ab("an"), pos: undefined, ending: "named", family: { kind: "hook", members: membersOfText(HOOK_MEMBER_SETS, ab("an")) } } as never), false);
  });

  const series = (raw: string, letter: string) => ({ raw, pos: memberOfText("form.roleLetter", letter), ending: memberOfText("parser.WORD_ENDING_CONSTRUCTIONS", raw.at(-1)!), family: { kind: "joinMarker", series: memberOfText("parser.JOIN_SERIES", raw.slice(1, -1)) } }) as never;
  const hook = { raw: ab("ual"), pos: undefined, ending: "concrete", family: { kind: "hook", members: membersOfText(HOOK_MEMBER_SETS, ab("ual")) } } as never;

  it("reads a kind join's series as its member of parser.KIND_SERIES", () => {
    assert.equal(slotMatches({ roles: ["subject"], set: "parser.KIND_SERIES" }, series(ab("zual"), "z")), true);
    assert.equal(slotMatches({ set: "parser.KIND_SERIES" }, series(ab("zal"), "z")), false);
    assert.equal(slotMatches({ set: "parser.KIND_SERIES" }, hook), false);
  });

  it("reads a rank join's series as its member of parser.RANK_SERIES", () => {
    assert.equal(slotMatches({ roles: ["subject"], set: "parser.RANK_SERIES" }, series(ab("zol"), "z")), true);
    assert.equal(slotMatches({ set: "parser.RANK_SERIES" }, series(ab("zual"), "z")), false);
    assert.equal(slotMatches({ set: "parser.RANK_SERIES" }, hook), false);
  });
});

describe("slot-match: a pointer's event vowel, a part and a tag's count", () => {
  // A role pointer and a role compound as classify gives them, a say word, and a tag and a tag pair.
  const zwuzor = { raw: ab("zwuzor"), pos: ROLE.subject, ending: "resume", family: { kind: "x", xFamily: "role", leftRoots: [], part: ROLE.subject, pointerVowel: "back" } } as never;
  const hwuhowurol = { raw: ab("hwuhowurol"), pos: ROLE.adverb, ending: "concrete", family: { kind: "x", xFamily: "role", leftRoots: [], part: ROLE.adverb } } as never;
  const hwudum = { raw: ab("hwudum"), pos: ROLE.adverb, ending: "abstract", family: { kind: "say", reach: "close", part: ROLE.object, answer: "close" } } as never;
  const zwal = { raw: ab("zwal"), pos: ROLE.subject, ending: "concrete", family: { kind: "tag", vowels: ["open"] } } as never;
  const zwael = { raw: ab("zwael"), pos: ROLE.subject, ending: "concrete", family: { kind: "tag", vowels: ["open", "front"] } } as never;
  const noun = { raw: ab("zazozon"), pos: ROLE.subject, ending: "named", family: { kind: "content", roots: ["azozo"] } } as never;

  it("reads a pointer's event vowel from the binding where the site passes one, else from the word", () => {
    assert.equal(slotMatches({ pointerVowel: ["back"] }, zwuzor), true);
    assert.equal(slotMatches({ pointerVowel: ["open", "close"] }, zwuzor), false);
    assert.equal(slotMatches({ pointerVowel: ["close"] }, zwuzor, undefined, { pronoun: zwuzor, kind: "pointer", part: ROLE.subject, pointerVowel: "close" }), true);
    assert.equal(slotMatches({ pointerVowel: ["back"] }, noun), false);
  });

  it("reads a part from the binding, a role compound or pointer, or a say word; a word with none never matches", () => {
    assert.equal(slotMatches({ part: ["adjective", "nextDescriber"] }, zwuzor, undefined, { pronoun: zwuzor, kind: "pointer", part: ROLE.adjective, pointerVowel: "open" }), true);
    assert.equal(slotMatches({ part: ["adjective", "nextDescriber"] }, zwuzor), false);
    assert.equal(slotMatches({ roles: ["adverb"], part: ["adverb", "adjective"] }, hwuhowurol), true);
    assert.equal(slotMatches({ part: ["object"] }, hwudum), true);
    assert.equal(slotMatches({ part: ["subject"] }, noun), false);
  });

  it("counts a tag's vowels: a pair names two, and a word that is no tag none", () => {
    assert.equal(slotMatches({ endings: ["concrete"], tagVowels: 2 }, zwael), true);
    assert.equal(slotMatches({ endings: ["concrete"], tagVowels: 2 }, zwal), false);
    assert.equal(slotMatches({ tagVowels: 1 }, noun), false);
  });
});

describe("slot-match: a unit's kind and what it hosts", () => {
  // `gadamul` as a plain predicate and with a hosted `/b/`, a resume hook, and a noun phrase (no word of its own).
  const gadamul = { raw: ab("gadamul"), pos: ROLE.adjective, ending: "concrete", family: { kind: "content", roots: ["adamu"] } } as never;
  const plain = { kind: "predicate", adj: { word: gadamul, modifiers: [] } } as never;
  const hosting = { kind: "predicate", adj: { word: gadamul, modifiers: [], hosted: {} } } as never;
  const resume = { kind: "hook", word: { raw: ab("or"), pos: undefined, ending: "resume", family: { kind: "hook", members: membersOfText(HOOK_MEMBER_SETS, ab("or")) } }, modifiers: [], job: "resume" } as never;
  const np = { kind: "np", coord: { level: "z", parts: [] } } as never;

  it("reads a unit's kind, and the slot's word fields on the unit's own word", () => {
    assert.equal(unitMatches({ unit: ["predicate"], roles: ["adjective"] }, plain), true);
    assert.equal(unitMatches({ unit: ["adjectiveCoord", "np"] }, plain), false);
    assert.equal(unitMatches({ unit: ["np"] }, np), true);
    assert.equal(unitMatches({ unit: ["np"], roles: ["subject"] }, np), false);
    assert.equal(unitMatches({ kind: "hook", job: ["resume"] }, resume), true);
  });

  it("reads hosts on a predicate or an /h/ word: a hosted /b/ or none, and any other unit never matches", () => {
    assert.equal(unitMatches({ unit: ["predicate"], hosts: false }, plain), true);
    assert.equal(unitMatches({ unit: ["predicate"], hosts: false }, hosting), false);
    assert.equal(unitMatches({ unit: ["predicate"], hosts: true }, hosting), true);
    assert.equal(unitMatches({ hosts: false }, np), false);
  });

  it("never picks out a word handed over with no unit by a unit field", () => {
    assert.equal(slotMatches({ unit: ["predicate"] }, gadamul), false);
    assert.equal(slotMatches({ hosts: false }, gadamul), false);
  });
});

const tables = loadDefaultTables();

/** One word as the classifier gives it (no sentence rules run). */
const lex = (raw: string): LexWord => (tokenizeUtterance(raw, tables)[0]!.payload as LexWord);

describe("slot-match: the reading, a say word's answer, the overlay and holder kinds, the family, notSet", () => {
  it("reads the lexicon reading and the family kind", () => {
    assert.equal(slotMatches({ reading: ["sake"] }, lex(ab("thobatham"))), true);
    assert.equal(slotMatches({ reading: ["sake"] }, lex(ab("thavurom"))), false);
    assert.equal(slotMatches({ reading: ["ordinary"], family: ["content"] }, lex(ab("thavurom"))), true);
    assert.equal(slotMatches({ family: ["content"] }, lex(ab("thobatham"))), false);
  });

  it("reads a say word's label reach; a word that is no say word never matches", () => {
    assert.equal(slotMatches({ reach: ["close", "front"] }, lex(ab("hwudum"))), true);
    assert.equal(slotMatches({ reach: ["closeFront"] }, lex(ab("hwuedum"))), true);
    assert.equal(slotMatches({ reach: ["close", "front"] }, lex(ab("hwuedum"))), false);
    assert.equal(slotMatches({ reach: ["open", "front", "back", "close"] }, lex(ab("thagom"))), false);
  });

  it("reads a say word's answer; a word that is no say word never matches", () => {
    assert.equal(slotMatches({ answer: ["close", "back"] }, lex(ab("hwudum"))), true);
    assert.equal(slotMatches({ answer: ["open", "back"] }, lex(ab("hwudum"))), false);
    assert.equal(slotMatches({ answer: ["open", "front", "back", "close"] }, lex(ab("thagom"))), false);
  });

  it("reads a closed overlay's kind; a word with no overlay never matches", () => {
    assert.equal(slotMatches({ overlayKind: ["plan", "want"] }, lex(ab("thagom"))), true);
    assert.equal(slotMatches({ overlayKind: ["evidential"] }, lex(ab("thagom"))), false);
    assert.equal(slotMatches({ overlayKind: ["sake"] }, lex(ab("thobatham"))), false);
  });

  // isBarStance and isZoneStance look the row up by the word's letter and sense form; overlayKind reads the kind the
  // classifier copied from that row. Every /th/ and /h/ overlay row a word spells gives the same kind both ways.
  it("reads the same overlay kind as the table lookup on every /th/ and /h/ overlay word", () => {
    let seen = 0;
    for (const [key, row] of tables.overlays) {
      if (row.pos !== "th" && row.pos !== "h") continue;
      const word = lex(`${row.pos}${key.split("\0")[1]}`);
      if (!word.overlay || !word.pos) continue;
      seen++;
      assert.equal(word.overlay.kind, tables.overlays.get(overlayKey(word.pos, word.overlay.senseForm))?.kind, word.raw);
    }
    assert.ok(seen > 20, `only ${seen} overlay words read`);
  });

  it("reads a holder's host's overlay kind from the tables, and refuses a read with none", () => {
    assert.equal(slotMatches({ holderKind: ["evidential"] }, lex(HELD), undefined, undefined, tables), true);
    assert.equal(slotMatches({ holderKind: ["plan"] }, lex(HELD), undefined, undefined, tables), false);
    assert.equal(slotMatches({ holderKind: ["evidential"] }, lex(ab("thabem")), undefined, undefined, tables), false);
    assert.throws(() => slotMatches({ holderKind: ["evidential"] }, lex(HELD)), /holderKind/);
  });

  it("reads notSet as set's twin: a published linker is in parser.LINKER_ENGLISH, a topic word is not", () => {
    assert.equal(slotMatches({ roles: ["joiner"], notSet: "parser.LINKER_ENGLISH" }, lex(ab("xahom"))), false);
    assert.equal(slotMatches({ roles: ["joiner"], notSet: "parser.LINKER_ENGLISH" }, lex(ab("xazozon"))), true);
    assert.throws(() => checkSlot("testRow", { notSet: "parser.NUMBER_FEATURE_CONSTRUCTIONS" }), /notSet/);
  });

  it("reads a closed pronoun by its job, a holder's host kind with the tables, and a sake by its host's row", () => {
    assert.equal(slotMatches({ set: "closed.pronoun" }, lex(ab("zawanx"))), true);
    assert.equal(slotMatches({ set: "closed.pronoun", root: "listener" }, lex(ab("zawanx"))), false);
    assert.equal(slotMatches({ set: "closed.pronoun", root: "youAll" }, lex(ab("zawanx"))), true);
    // The word holds its job, and its parts are the job's (pronoun-parts.ts); a holder's pronoun anchor holds none.
    assert.equal(lex(ab("zawanx")).pronoun, "youAll");
    assert.equal(lex(ab("zayam")).pronoun, "softWe");
    assert.equal(lex(ab("zayam")).ending, "abstract");
    assert.equal(lex(ab("zayel")).pronoun, undefined);
    assert.equal(lex(HELD).pronoun, undefined);
    assert.equal(slotMatches({ set: "parser.HOLDER_HOST_KINDS" }, lex(HELD), undefined, undefined, tables), true);
    assert.throws(() => slotMatches({ set: "parser.HOLDER_HOST_KINDS" }, lex(HELD)), /HOLDER_HOST_KINDS/);
    assert.equal(slotMatches({ set: "overlay.sake", root: "physical" }, lex(ab("thobatham"))), true);
    assert.equal(slotMatches({ set: "overlay.sake", root: "autonomy" }, lex(ab("thobatham"))), false);
  });

  it("reads a set member as a root by the set's part, as a set row's member row means it", () => {
    // `thevum`'s root is `evu`, its sense form `evum`: the member root is the sense form.
    assert.equal(slotMatches({ roles: ["stance"], set: "overlay.evidential", root: "memory" }, lex(ab("thevum"))), true);
    assert.equal(slotMatches({ roles: ["stance"], set: "overlay.evidential", root: "memoryStrong" }, lex(ab("thevum"))), false);
    // A root that is no member reads as before.
    assert.equal(slotMatches({ roles: ["stance"], root: "evu" }, lex(ab("thevum"))), true);
  });
});

describe("slot-match: a number body's group count, and a numeric prefix's body", () => {
  it("bounds how many digit groups a body has", () => {
    assert.equal(slotMatches({ body: { groupCount: { max: 0 } } }, lex(ab("wrar"))), true);
    assert.equal(slotMatches({ body: { groupCount: { min: 1 } } }, lex(ab("wrar"))), false);
    assert.equal(slotMatches({ body: { groupCount: { min: 1 } } }, lex("bl_90x")), true);
    assert.equal(slotMatches({ body: { groupCount: { max: 0 } } }, lex("bl_90x")), false);
  });

  it("reads a numeric prefix's body before its x", () => {
    assert.equal(slotMatches({ roles: ["subject"], body: { markers: ["ruo"] } }, lex(ab("zruowaxobewom"))), true);
    assert.equal(slotMatches({ roles: ["subject"], body: { markers: ["ra"] } }, lex(ab("zruowaxobewom"))), false);
    assert.equal(slotMatches({ body: {} }, lex(ab("thavurom"))), false);
  });
});

describe("slot-match: a number body's sign, as an offset from now reads it", () => {
  it("picks out a signed body that is not zero", () => {
    assert.equal(slotMatches({ body: { sign: ["+"] } }, lex(ab("gragel"))), true);
    assert.equal(slotMatches({ body: { sign: ["-"] } }, lex(ab("gragel"))), false);
    assert.equal(slotMatches({ body: { sign: ["-"] } }, lex(ab("brul"))), true);
    assert.equal(slotMatches({ body: { sign: ["+", "-"] } }, lex(ab("gramol"))), false);
    assert.equal(slotMatches({ body: { sign: ["+", "-"] } }, lex(ab("thavurom"))), false);
  });
});

describe("slot-match: a resume pinned to one sense", () => {
  it(ab("tells `-rl` and `-rm` from plain `-r`, which `endings` reads as the same ending", "-rl", "-rm", "-r"), () => {
    const words = [ab("zodozerl"), ab("zodozerm"), ab("zodozer"), ab("zodozel")].map(lex);
    assert.deepEqual(words.map((word) => slotMatches({ endings: ["resume"] }, word)), [true, true, true, false]);
    assert.deepEqual(words.map((word) => slotMatches({ pinned: true }, word)), [true, true, false, false]);
    assert.deepEqual(words.map((word) => slotMatches({ endings: ["resume"], pinned: false }, word)), [false, false, true, false]);
  });
});

describe("slot-match: a root named by its pronoun's job", () => {
  /** The slots that refuse the generic pronoun its plural. */
  const generic = GRAMMAR_FILES.flatMap((file) => file.constructions ?? []).find((row) => row.id === "genericPlural")!.slots!;
  const plural = (raw: string) => ({ raw, pos: ROLE.subject, ending: "named", plural: true, family: { kind: "content", roots: [raw.slice(1, 4)] } }) as unknown as LexWord;
  const refused = () => [ab("zeyenx"), ab("zalenx")].map((raw) => generic.some((slot) => slotMatches(slot, plural(raw))));

  it(ab("follows a trade of topic and generic: zalenx is refused as the generic pronoun is, and zeyenx is not", "zalenx", "zeyenx"), () => {
    assert.deepEqual(refused(), [true, false]);
    const [star, person] = ["star", "person"].map((name) => CLOSED_ENTRIES.find((entry) => entry.name === name)!) as [(typeof CLOSED_ENTRIES)[number], (typeof CLOSED_ENTRIES)[number]];
    const traded = new Map([[star.root, { emoji: person.emoji, root: star.root }], [person.root, { emoji: star.emoji, root: person.root }]]);
    withLexiconClosedRoots(traded, () => assert.deepEqual(refused(), [false, true]));
  });
});
