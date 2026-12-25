// The groups of words that sentences of the grammar speak of, by id (grammar-tables.md#claims-groups): what the pages
// call each, where its words stand, and the slot that picks them out. A claim's fill names a group (`GroupPick`), so
// *any noun* is tried on the same nouns wherever it stands. `NO_GROUP` lists the phrases that name no group of words.
//
// A group holds only words that some sentence takes. Its words are read alone, so a group of open roots is told from a
// closed word by its reading, and a pointer (`-r`) or a call for one bearer of a name (`-ln`) is no noun, verb or adjective.
import type { WordGroup } from "./types.js";

export const WORD_GROUPS = {
  // ---- open words, by the job a sentence gives them ----
  noun: {
    phrases: ["noun", "nouns"],
    places: ["subject", "object", "extraNoun", "hosted", "joiner", "act", "bare"],
    pick: { family: ["content"], reading: ["ordinary"], notSet: "closed.pronoun", endings: ["concrete", "abstract", "named"] },
    except: [{ root: { pronoun: "generic" }, plural: true }, { root: { pronoun: "topic" } }],
  },
  verb: { phrases: ["verb", "verbs", "act", "acts"], places: ["verb"], pick: { family: ["content"], reading: ["ordinary"], notSet: "closed.pronoun", endings: ["concrete", "abstract"] } },
  adjective: { phrases: ["adjective", "adjectives", "`/ɡ/` word", "`/ɡ/` words"], places: ["adjective", "beforeNoun"], pick: { family: ["content"], reading: ["ordinary"], notSet: "closed.pronoun", endings: ["concrete", "abstract"] } },
  adverb: { phrases: ["adverb", "adverbs"], places: ["adverb"], pick: { family: ["content"], reading: ["ordinary"], notSet: "closed.pronoun", endings: ["concrete", "abstract"], plural: false } },
  contentWord: {
    phrases: ["content word", "content words", "content root", "content roots", "`/x/` content word", "citation", "citations", "listed occasion", "word"],
    places: ["subject", "object", "extraNoun", "hosted", "joiner", "act", "adverb", "stance", "nextDescriber", "bare"],
    pick: { family: ["content"], reading: ["ordinary"], notSet: "closed.pronoun", notEndings: ["nameInstance"] },
    except: [{ root: { pronoun: "generic" }, plural: true }],
  },

  // ---- every word after one letter ----
  hWord: { phrases: ["`/h/` word", "`/h/` words", "`/h/`"], places: ["adverb"], pick: {} },
  thWord: { phrases: ["`/th/` word", "`/th/` words", "word about the whole claim"], places: ["stance"], pick: {} },
  wWord: { phrases: ["`/w/` word", "`/w/` words"], places: ["nextDescriber"], pick: {} },
  yWord: { phrases: ["`/y/` word", "`/y/` words", "act word"], places: ["act"], pick: {} },
  landmark: { phrases: ["landmark", "landmarks", "hosted `bl-` word", "`bl-` word", "`bl-` words"], places: ["hosted"], pick: {} },

  // ---- closed function words ----
  hook: { phrases: ["hook", "hooks", "extra-noun hook", "extra-noun hooks"], places: ["bare"], pick: { kind: "hook" } },
  rangeHook: { phrases: ["range hook", "range hooks"], places: ["bare"], pick: { kind: "hook", vowels: ["backFront", "closeFront", "closeBack", "closeOpen"] } },
  stackedHook: { phrases: ["two-vowel hook", "two-vowel hooks", "stacked hook", "stacked hooks"], places: ["bare"], pick: { kind: "hook", vowels: ["openFront", "openBack", "backFront", "closeOpen", "closeFront", "closeBack"] } },
  discourseHook: { phrases: ["discourse hook", "discourse hooks"], places: ["bare"], pick: { set: "closed.discourseHook" } },
  pointBackHook: { phrases: ["hook on `-r`"], places: ["bare"], pick: { set: "closed.pointBackHook" } },
  joinWord: {
    phrases: ["join", "joins", "join word", "join words"],
    places: ["subject", "object", "extraNoun", "hosted", "joiner", "verb", "adverb", "adjective", "nextDescriber", "stance"],
    pick: { set: "parser.JOIN_SERIES", reading: ["join"] },
  },
  hookedJoin: { phrases: ["hooked join", "hooked joins"], places: ["subject", "object", "extraNoun", "hosted", "adverb"], pick: { set: "parser.JOIN_SERIES", vowels: ["open", "front", "back", "close", "openFront", "openBack", "backFront", "closeOpen", "closeFront", "closeBack"] } },
  restrictor: { phrases: ["restrictor", "restrictors"], places: ["adverb", "nextDescriber"], pick: { reading: ["restrictor"] } },
  standIn: { phrases: ["stand-in", "stand-ins"], places: ["subject", "object", "extraNoun", "hosted"], pick: { kind: "standIn" } },
  linker: { phrases: ["linker", "linkers", "sentence linker", "sentence linkers"], places: ["joiner"], pick: { kind: "linker" } },
  turnWord: { phrases: ["turn word", "turn words"], places: ["act"], pick: { set: "closed.turn" } },
  requestWord: { phrases: ["request word"], places: ["act"], pick: { set: "closed.stance" } },
  polarWord: { phrases: ["polar word", "polar words"], places: ["act"], pick: { set: "closed.polar" } },
  personPronoun: { phrases: ["person pronoun"], places: ["subject", "object", "extraNoun", "hosted", "joiner", "bare"], pick: { set: "closed.pronoun" }, except: [{ set: "closed.pronoun", root: "topic" }] },
  sayWord: { phrases: ["say word", "say words", "letters and answers"], places: ["adverb"], pick: { answer: ["open", "close", "back", "front"] } },

  // ---- open roots with a closed job ----
  stance: { phrases: ["stance", "stances", "`/th/` stance", "`/th/` stances"], places: ["stance"], pick: { overlayKind: ["evidential", "plan", "want", "decision", "clause_hinge", "notional", "residue", "former_climate", "mirative", "attempt", "stimulus", "identity"] } },
  channel: { phrases: ["channel", "channels", "comment of yours"], places: ["stance"], pick: { set: "overlay.evidential" } },
  plan: { phrases: ["plan", "plans"], places: ["stance"], pick: { set: "overlay.plan" } },
  want: { phrases: ["want", "wants"], places: ["stance"], pick: { set: "overlay.want" } },
  decision: { phrases: ["decision", "decisions"], places: ["stance"], pick: { set: "overlay.decision" } },
  heldChannel: { phrases: ["seam word", "seam words"], places: ["stance"], pick: { seam: "x", holderKind: ["evidential"] } },
  timeHinge: { phrases: ["time hinge", "time hinges"], places: ["adverb"], pick: { set: "overlay.clauseHinge", roots: ["until", "by", "before", "after", "while"] } },
  closedRoot: {
    phrases: ["closed root", "closed roots"],
    places: ["adverb", "stance"],
    pick: { roots: ["ohe", "ahu", "eze", "ero", "aru", "uvahu", "aba", "ala", "aho", "eda", "oho", "eva", "egalo", "eraho", "avuna", "uzuru", "obo", "ada", "ulo", "aha", "uva", "ehugo"], reading: ["ordinary"] },
  },
  hinge: { phrases: ["hinge", "hinges"], places: ["stance", "adverb", "adjective"], pick: { set: "overlay.clauseHinge" } },
  relationRoot: { phrases: ["relation root", "relation roots"], places: ["adverb", "adjective"], pick: { set: "overlay.locative" } },
  ofRelation: { phrases: ["of-relation", "of-relations"], places: ["adverb", "adjective"], pick: { set: "overlay.ofRelation" } },
  joinRelation: { phrases: ["join relation", "join relations"], places: ["adverb", "adjective"], pick: { set: "overlay.joinRelation" } },
  stageWord: { phrases: ["stage word"], places: ["adverb"], pick: { set: "overlay.phasal" } },
  degreeWord: { phrases: ["degree word", "degree words"], places: ["nextDescriber", "adverb"], pick: { roots: ["ameze", "adowe", "elaze", "ohala", "uhura", "aburo"], reading: ["ordinary"], endings: ["concrete", "abstract"], plural: false } },
  arrowRoot: { phrases: ["arrow root", "arrow roots"], places: ["adverb", "adjective"], pick: { family: ["content"], roots: ["onuho", "azuho", "aho", "ewuho", "unuho", "anuho", "ozuho", "uzuho"] } },
  feelingRoot: { phrases: ["feeling root", "feeling roots"], places: ["stance", "object", "adjective"], pick: { family: ["content"], roots: ["onumu", "odebe", "evemu", "ehamu", "ebuma", "eme", "onomu"] } },

  // ---- words of two parts ----
  sakeWord: { phrases: ["sake word", "sake words", "sake root", "sake roots", "comment of yours"], places: ["stance", "nextDescriber"], pick: { reading: ["sake"], horizon: false } },
  feelingWord: { phrases: ["feeling word", "feeling words"], places: ["stance"], pick: { reading: ["sake"], horizon: true } },
  roleCompound: { phrases: ["role compound", "role compounds"], places: ["subject", "object", "joiner"], pick: { family: ["x"], reading: ["ordinary"], part: ["subject", "object", "verb"] } },
  labelReachWord: { phrases: ["label reach word", "label reach words", "root, a vowel"], places: ["adjective"], pick: { reading: ["ordinary"], stanceVowel: ["open", "front", "back", "close", "openFront", "openBack", "backFront", "closeOpen", "closeFront", "closeBack"] } },
  lateral: { phrases: ["viewpoint lateral", "viewpoint laterals", "root, a root"], places: ["adverb", "adjective"], pick: { seam: "th" }, except: [{ landmark: true }] },
  compound: { phrases: ["compound", "compounds"], places: ["subject", "object", "joiner", "bare"], pick: { family: ["x"], reading: ["ordinary"] }, except: [{ seam: "th" }] },
  nameInstance: { phrases: ["`-ln` word", "`-ln` words"], places: ["subject", "object", "act"], pick: { family: ["content"], endings: ["nameInstance"] } },
  abilityWord: { phrases: ["ability word", "ability words"], places: ["verb"], pick: { reading: ["ability"] } },
  prefixedWord: { phrases: ["numeric prefix", "numeric prefixes"], places: ["subject", "object", "verb", "adjective", "adverb"], pick: { family: ["x"], body: {} } },

  // ---- numbers ----
  number: { phrases: ["number", "numbers", "number word", "number words", "`/y/` number"], places: ["subject", "object", "extraNoun", "hosted", "verb", "adjective", "adverb", "stance", "act", "joiner", "nextDescriber", "bare"], pick: { family: ["number"] } },
  count: { phrases: ["count", "counts"], places: ["adjective", "bare"], pick: { family: ["number"], body: { plain: true, markers: ["ra"], digits: { min: 1 } } } },
  ordinal: { phrases: ["ordinal", "ordinals"], places: ["adjective", "verb", "adverb", "act", "bare"], pick: { family: ["number"], body: { plain: true, markers: ["ro", "ruo"], digits: { min: 1 } } } },
  signedNumber: { phrases: ["signed number"], places: ["adjective", "bare"], pick: { family: ["number"], body: { plain: true, markers: ["ra", "ru"], digits: { min: 1 } } } },
  errorBound: { phrases: ["error bound", "error bounds"], places: ["nextDescriber"], pick: { family: ["number"], body: { plain: true, markers: ["rua"], digits: { min: 1 } } } },
  emptyNumber: { phrases: ["number with no digits"], places: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "stance", "nextDescriber"], pick: { family: ["number"], body: { digits: { min: 0, max: 0 }, tails: [] } } },
  bareSize: { phrases: ["bare size"], places: ["subject", "object", "extraNoun", "adjective"], pick: { family: ["number"], body: { markers: ["ra", "ru"], groupCount: { max: 0 }, exponent: { digits: { min: 1 } } } } },
  hyperbole: { phrases: ["hyperbole"], places: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "act", "joiner"], pick: { family: ["number"], body: { digits: { min: 1 }, tails: ["wa", "wu"] } } },
  limitNumber: { phrases: ["special number", "special numbers"], places: ["verb", "adjective", "adverb", "act"], pick: { family: ["number"], body: { special: true, tails: ["wa", "wu"] } } },
  generation: { phrases: ["generation", "generations"], places: ["verb", "adjective", "adverb", "act"], pick: { family: ["number"], body: { markers: ["ro", "ruo"], exponent: { digits: { min: 1 } }, digit: { min: 1 } } } },
} as const satisfies Record<string, WordGroup>;

/** What stands after *any*, *every*, *all*, *each*, *no* or *other* on a page and names no group of words, with that word. One that is that word alone (`every`) is matched only where nothing follows it (*an every, …*). */
export const NO_GROUP = [
  // times, cases, sentences and people
  "any time", "all times", "every other case", "any sentence", "any other sentence", "other person", "each of them", "each member",
  // letters, vowels, endings and digits, whose words the claims name
  "other two vowels", "other three vowels", "other vowel", "any other pair", "other two endings", "other digits", "other role letters",
  // what a sentence lacks
  "no longer", "no reading", "no say", "no claim", "no digits", "no name joined on", "no occasion words", "no single root", "no `/z/` word", "no plain `/b/`", "no hinge",
  // *each* for the words just named, and a mention of the word itself
  "each is", "each with its own", "each takes", "no and", "every", "all", "any other",
  // things, not words
  "any one of the options", "any other drink",
  // a comparison with no claim of its own
  "any displaced `-r`",
] as const satisfies readonly string[];
