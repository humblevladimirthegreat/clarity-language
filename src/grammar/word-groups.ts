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
    pick: { family: ["content", "x"], reading: ["ordinary"], notSet: "closed.pronoun", endings: ["concrete", "abstract", "named"] },
    except: [{ root: { pronoun: "generic" }, endings: ["named"], plural: true }, { root: { pronoun: "topic" }, endings: ["named"] }],
  },
  name: { phrases: ["name", "names"], places: ["subject", "object", "extraNoun", "hosted", "adjective", "act", "bare"], pick: { family: ["content", "x"], reading: ["ordinary"], notSet: "closed.pronoun", endings: ["named"] }, except: [{ root: { pronoun: "generic" }, plural: true }, { root: { pronoun: "topic" } }] },
  verb: { phrases: ["verb", "verbs", "act", "acts"], places: ["verb"], pick: { family: ["content", "x"], reading: ["ordinary"], notSet: "closed.pronoun", endings: ["concrete", "abstract", "named"] } },
  adjective: { phrases: ["adjective", "adjectives"], places: ["adjective", "beforeNoun", "bare"], pick: { family: ["content", "x"], reading: ["ordinary"], notSet: "closed.pronoun", endings: ["concrete", "abstract", "named"] } },
  adverb: { phrases: ["adverb", "adverbs"], places: ["adverb"], pick: { family: ["content", "x"], reading: ["ordinary"], notSet: "closed.pronoun", endings: ["concrete", "abstract", "named"], plural: false } },
  contentWord: {
    phrases: ["content word", "content words", "content root", "content roots", "`/x/` content word"],
    places: ["subject", "object", "extraNoun", "hosted", "joiner", "act", "verb", "adjective", "adverb", "stance", "nextDescriber", "bare"],
    pick: { family: ["content", "x"], reading: ["ordinary"], notSet: "closed.pronoun", notEndings: ["nameInstance"] },
    except: [{ root: { pronoun: "generic" }, endings: ["named"], plural: true }],
  },
  occasion: { phrases: ["listed occasion", "listed occasions"], places: ["adverb", "nextDescriber"], pick: { family: ["content"], reading: ["ordinary"], notSet: "closed.pronoun", notEndings: ["nameInstance"] } },
  citation: { phrases: ["citation", "citations"], places: ["bare"], pick: { family: ["content", "x", "number"], reading: ["ordinary"], notSet: "closed.pronoun", notEndings: ["nameInstance"] } },

  // ---- every word ----
  word: { phrases: ["word", "words"], places: ["subject", "object", "extraNoun", "hosted", "joiner", "act", "verb", "adjective", "adverb", "stance", "nextDescriber", "bare"], pick: {} },

  // ---- every word after one letter ----
  hWord: { phrases: ["`/h/` word", "`/h/` words", "`/h/`"], places: ["adverb"], pick: {} },
  thWord: { phrases: ["`/th/` word", "`/th/` words", "word about the whole claim"], places: ["stance"], pick: {} },
  wWord: { phrases: ["`/w/` word", "`/w/` words"], places: ["nextDescriber"], pick: {} },
  yWord: { phrases: ["`/y/` word", "`/y/` words", "turn word", "turn words"], places: ["act"], pick: {} },
  landmark: { phrases: ["landmark", "landmarks", "hosted `bl-` word", "`bl-` word", "`bl-` words"], places: ["hosted"], pick: {} },

  // ---- closed function words ----
  hook: { phrases: ["hook", "hooks", "extra-noun hook", "extra-noun hooks"], places: ["bare"], pick: { kind: "hook" } },
  rangeHook: { phrases: ["range hook", "range hooks"], places: ["bare"], pick: { kind: "hook", vowels: ["backFront", "closeFront", "closeBack", "closeOpen", "openBack"] } },
  stackedHook: { phrases: ["two-vowel hook", "two-vowel hooks", "stacked hook", "stacked hooks"], places: ["bare"], pick: { kind: "hook", vowels: ["openFront", "openBack", "backFront", "closeOpen", "closeFront", "closeBack"] } },
  discourseHook: { phrases: ["discourse hook", "discourse hooks"], places: ["bare"], pick: { set: "closed.discourseHook" } },
  pointBackHook: { phrases: ["hook on `-r`"], places: ["bare"], pick: { set: "closed.pointBackHook" } },
  joinWord: {
    phrases: ["join", "joins", "join word", "join words", "clause join", "clause joins", "`u` join", "`u` joins"],
    places: ["subject", "object", "extraNoun", "hosted", "joiner", "verb", "adjective", "stance"],
    pick: { set: "parser.JOIN_SERIES", reading: ["join"] },
  },
  hookedJoin: { phrases: ["hooked join", "hooked joins"], places: ["subject", "object", "extraNoun", "hosted", "adverb"], pick: { set: "parser.JOIN_SERIES", vowels: ["open", "front", "back", "close", "openFront", "openBack", "backFront", "closeOpen", "closeFront", "closeBack"] } },
  restrictor: { phrases: ["restrictor", "restrictors"], places: ["adverb", "nextDescriber"], pick: { reading: ["restrictor"] } },
  standIn: { phrases: ["stand-in", "stand-ins"], places: ["subject", "object", "extraNoun", "hosted"], pick: { kind: "standIn" } },
  linker: { phrases: ["linker", "linkers", "sentence linker", "sentence linkers"], places: ["joiner"], pick: { kind: "linker", roots: ["aho", "eze", "ugohu", "ugoro", "evewo", "aveda"], endings: ["concrete", "abstract", "resume"] }, except: [{ roots: ["ugoro", "evewo", "aveda"], endings: ["concrete"] }, { plural: true }] },
  firmAct: { phrases: ["firm act word", "firm act words", "act word on this page"], places: ["act"], pick: { set: "closed.turn" } },
  polarWord: { phrases: ["polar word", "polar words"], places: ["act"], pick: { set: "closed.polar" }, except: [{ set: "closed.polar", root: "wonder" }] },
  personPronoun: { phrases: ["person pronoun"], places: ["subject", "object", "extraNoun", "hosted", "joiner", "bare"], pick: { set: "closed.pronoun" }, except: [{ set: "closed.pronoun", root: "topic" }] },
  sayWord: { phrases: ["say word", "say words", "letters and answers", "word about the whole claim"], places: ["adverb"], pick: { answer: ["open", "close", "back", "front"] } },

  // ---- open roots with a closed job ----
  stance: { phrases: ["stance", "stances"], places: ["stance"], pick: { notEndings: ["nameInstance"], family: ["content", "x", "number", "joinMarker"] } },
  fixedStance: { phrases: ["`/th/` stance", "`/th/` stances"], places: ["stance"], pick: { overlayKind: ["evidential", "plan", "want", "decision", "clause_hinge", "notional", "residue", "former_climate", "mirative", "attempt", "stimulus", "identity", "phasal", "cause", "may"] } },
  channel: { phrases: ["channel", "channels", "comment of yours"], places: ["stance"], pick: { set: "overlay.evidential" } },
  plan: { phrases: ["plan", "plans"], places: ["stance"], pick: { set: "overlay.plan" } },
  want: { phrases: ["want", "wants"], places: ["stance"], pick: { set: "overlay.want" } },
  decision: { phrases: ["decision", "decisions"], places: ["stance"], pick: { set: "overlay.decision" } },
  heldChannel: { phrases: ["channel with a name joined on"], places: ["stance"], pick: { seam: "x", holderKind: ["evidential"] } },
  timeHinge: { phrases: ["time hinge", "time hinges"], places: ["adverb", "adjective"], pick: { set: "overlay.clauseHinge", roots: ["until", "by", "before", "after", "while"] } },
  closedRoot: {
    phrases: ["closed root", "closed roots"],
    places: ["adverb", "adjective", "stance", "nextDescriber", "subject", "object", "extraNoun", "verb", "joiner"],
    pick: { roots: ["owa", "ewo", "aba", "aho", "ahu", "ala", "aru", "ebe", "ena", "ero", "ewu", "eze", "ohe", "ova", "uno", "uvahu", "oge", "abe", "ana", "eba", "evu", "eyo", "ubo", "uge", "eha", "ela", "ore", "ewe", "avuna", "eda", "egalo", "eraho", "eva", "oho", "uzuru", "oma", "eme", "eyu", "ada", "aha", "ehugo", "obo", "ozowu", "ulo", "uva", "ave", "awu", "elo", "uvu", "ago", "ane", "ara", "oyo", "alo", "oda", "uba", "ego", "oheve", "uwe", "awa", "aya", "eye", "ugohu", "ugoro", "evewo", "aveda"] },
  },
  hinge: { phrases: ["hinge", "hinges"], places: ["stance", "adverb", "adjective", "nextDescriber"], pick: { set: "overlay.clauseHinge" } },
  relationRoot: { phrases: ["relation root", "relation roots"], places: ["adverb", "adjective"], pick: { overlayKind: ["locative", "likeness", "exchange", "proxy"] } },
  ofRelation: { phrases: ["of-relation", "of-relations"], places: ["adverb", "adjective"], pick: { set: "overlay.ofRelation" } },
  joinRelation: { phrases: ["join relation", "join relations"], places: ["adverb", "adjective"], pick: { set: "overlay.joinRelation" } },
  stageWord: { phrases: ["stage word"], places: ["adverb", "nextDescriber", "stance"], pick: { set: "overlay.phasal" } },
  degreeWord: {
    phrases: ["degree word", "degree words"],
    places: ["nextDescriber"],
    pick: { roots: ["ameze", "adowe", "elaze", "ohala", "uhura", "aburo", "eme"], reading: ["ordinary"], endings: ["concrete", "abstract"], plural: false },
    // Each is one fixed word (`wamezem`, `wohalal`); very-and-slightly.md sets `haburom`, on the verb, apart. `wemem` grades like
    // them (mood-on-one-adjective.md).
    except: [{ roots: ["ameze", "adowe", "elaze", "uhura", "aburo", "eme"], endings: ["concrete"] }, { root: "ohala", endings: ["abstract"] }],
  },
  arrowRoot: { phrases: ["arrow root", "arrow roots"], places: ["adverb", "adjective"], pick: { family: ["content"], roots: ["onuho", "azuho", "aho", "ewuho", "unuho", "anuho", "ozuho", "uzuho"] } },
  feelingRoot: {
    phrases: ["feeling root", "feeling roots", "comment of yours"],
    places: ["stance", "object", "adjective"],
    pick: { family: ["content"], roots: ["oleze", "ewemu", "onumu", "evemu", "odebe", "ubamo", "ehamu", "adamu", "ugoma", "ureme", "ebuma", "eme", "onomu", "alama", "uzamo", "agame", "amame", "ezomo", "unumu", "ubemu", "avamu", "ogamu", "omume", "uvamu", "anomu", "agamu", "ozumu", "udemu", "ezomu", "anemu", "avemu", "olama", "ozemo", "edeme"] },
    // `themem` is *it turns out* (mirative.md), not a surprised attitude.
    except: [{ roles: ["stance"], root: "eme" }],
  },
  // The feelings about something still open, whose sentence claims nothing: the roots of the `open-attitude` member of the
  // `attitude` family (feelings/more.ts), which a test holds these to.
  openFeeling: {
    phrases: ["feeling root", "feeling roots", "comment of yours"],
    places: ["stance"],
    pick: { family: ["content"], roots: ["eguyo", "eveme", "uhame", "ozemu", "ubaya", "ehaye", "ezala", "ehaha", "egowo", "uduma", "ugove", "oguge"], reading: ["ordinary"], endings: ["abstract"] },
  },

  // ---- words of two parts ----
  sakeWord: { phrases: ["sake word", "sake words", "sake root", "sake roots", "comment of yours"], places: ["stance", "nextDescriber", "adjective"], pick: { reading: ["sake"], horizon: false } },
  feelingWord: { phrases: ["feeling word", "feeling words"], places: ["stance", "nextDescriber", "adjective"], pick: { reading: ["sake"], horizon: true } },
  roleCompound: { phrases: ["role compound", "role compounds"], places: ["subject", "object", "extraNoun", "hosted", "adjective", "adverb", "act", "joiner"], pick: { family: ["x"], reading: ["ordinary"], part: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "stance", "nextDescriber", "act", "joiner"] } },
  labelReachWord: { phrases: ["label reach word", "label reach words", "root, a vowel"], places: ["adjective", "subject", "object", "extraNoun", "hosted", "verb", "adverb"], pick: { reading: ["ordinary"], stanceVowel: ["open", "front", "back", "close", "openFront", "openBack", "backFront", "closeOpen", "closeFront", "closeBack"] } },
  lateral: { phrases: ["viewpoint lateral", "viewpoint laterals"], places: ["adverb", "adjective", "subject", "object", "extraNoun", "hosted"], pick: { seam: "th", leftRoots: ["onuho", "azuho", "aho", "ewuho", "unuho", "anuho", "ozuho", "uzuho", "abuho", "oduho"] }, except: [{ landmark: true }] },
  compound: { phrases: ["compound", "compounds"], places: ["subject", "object", "extraNoun", "hosted", "verb", "adjective", "joiner", "bare"], pick: { family: ["x"], reading: ["ordinary"], stanceVowel: 0 }, except: [{ seam: "th" }, { part: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "stance", "nextDescriber", "act", "joiner"] }] },
  nameInstance: { phrases: ["`-ln` word", "`-ln` words"], places: ["subject", "object", "extraNoun", "hosted", "joiner", "act"], pick: { family: ["content"], endings: ["nameInstance"] } },
  // Any that is well formed on its own; most need someone an earlier sentence names, so a claim's frame names one first.
  rolePointer: { phrases: ["role pointer", "role pointers"], places: ["subject", "object", "extraNoun"], pick: { pointerVowel: ["open", "front", "back", "close"] } },
  abilityWord: { phrases: ["ability word", "ability words", "word about the whole claim"], places: ["verb", "adjective", "adverb", "nextDescriber", "bare"], pick: { reading: ["ability"] } },
  prefixedWord: { phrases: ["numeric prefix", "numeric prefixes"], places: ["subject", "object", "extraNoun", "hosted", "verb", "adjective", "adverb", "nextDescriber", "stance", "act", "joiner"], pick: { family: ["x"], body: {} } },

  // ---- numbers ----
  number: { phrases: ["number", "numbers", "number word", "number words"], places: ["subject", "object", "extraNoun", "hosted", "verb", "adjective", "adverb", "stance", "act", "joiner", "nextDescriber", "bare"], pick: { family: ["number"] } },
  shoutedNumber: { phrases: ["`/y/` number", "`/y/` numbers"], places: ["act"], pick: { family: ["number"] } },
  count: { phrases: ["count", "counts"], places: ["adjective", "adverb", "subject", "object", "extraNoun", "hosted", "bare"], pick: { family: ["number"], body: { plain: true, markers: ["ra"], digits: { min: 1 } } } },
  ordinal: { phrases: ["ordinal", "ordinals"], places: ["adjective", "verb", "adverb", "act", "nextDescriber", "joiner", "stance", "subject", "object", "extraNoun", "hosted", "bare"], pick: { family: ["number"], body: { plain: true, markers: ["ro", "ruo"], digits: { min: 1 } } } },
  signedNumber: { phrases: ["signed number"], places: ["adjective", "adverb", "bare"], pick: { family: ["number"], body: { plain: true, sign: ["+", "-"] } } },
  errorBound: { phrases: ["error bound", "error bounds"], places: ["nextDescriber"], pick: { family: ["number"], body: { markers: ["rua"], digits: { min: 1 }, tails: [] } } },
  emptyNumber: { phrases: ["number with no digits"], places: ["subject", "object", "extraNoun", "hosted", "verb", "adjective", "adverb", "stance", "nextDescriber", "joiner", "act"], pick: { family: ["number"], body: { digits: { min: 0, max: 0 }, tails: [], groupCount: { max: 0 } } } },
  bareSize: { phrases: ["bare size"], places: ["subject", "object", "extraNoun", "adjective"], pick: { family: ["number"], body: { markers: ["ra", "ru"], groupCount: { max: 0 }, exponent: { digits: { min: 1 } } } } },
  hyperbole: { phrases: ["hyperbole"], places: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "stance", "act", "joiner"], pick: { family: ["number"], body: { markers: ["ra", "ru", "ro"], digits: { min: 1 }, tails: ["wa", "wu"] } } },
  limitNumber: { phrases: ["special number", "special numbers"], places: ["subject", "object", "extraNoun", "hosted", "verb", "adjective", "adverb", "nextDescriber", "stance", "act", "joiner"], pick: { family: ["number"], body: { markers: ["ra", "ru", "ro"], special: true, digits: { min: 0, max: 0 }, tails: ["wa", "wu"] } } },
  generation: { phrases: ["generation", "generations"], places: ["subject", "object", "verb", "adjective", "adverb", "act", "joiner"], pick: { family: ["number"], body: { markers: ["ro", "ruo"], exponent: { digits: { min: 1 } }, notTails: ["mowa", "mowu"] } } },
} as const satisfies Record<string, WordGroup>;

/** What stands after *any*, *every*, *all*, *each*, *no* or *other* on a page and names no group of words, with that word. One that is that word alone (`every`) is matched only where nothing follows it (*an every, …*). */
export const NO_GROUP = [
  // times, cases, sentences and people
  "any time", "all times", "every time", "each time", "every night", "every day", "each day", "other times", "other time", "every occasion", "any occasion", "each of those times", "all the times", "any one particular time",
  "every other case", "every case", "every scene", "any sentence", "any other sentence", "any statement", "every turn", "any yes/no question", "other person", "any other particular individual", "no one", "each of them", "all of them", "any of them", "each one",
  "each member", "other members", "any such participant",
  // what a list holds, whose words the claims name
  "every item", "each item", "no item", "any item", "every pairing", "every role", "all four act vowels",
  // letters, vowels, endings and digits, whose words the claims name
  "other two vowels", "other three vowels", "other vowel", "any other pair", "other two endings", "other digits", "other role letters", "every letter", "every part consonant", "each digit", "each comma",
  // what a sentence or a word lacks
  "no longer", "no reading", "no time reading", "no say", "no claim", "no digits", "no name joined on", "no occasion", "no single root", "no hinge", "no part", "no host", "no relation", "no gap", "no sequence", "no role letter", "no letter", "no clause", "no verb", "no blank", "no sentence", "no body", "no event",
  "no job", "no anchor", "no associates", "no doer", "no kind to copy", "no quality", "no sake", "no role of the verb", "no span", "no mark", "no slot", "no call", "no published abstract", "no fault", "no room", "no time when", "no thing", "no separate word", "no earlier sentence", "no earlier building", "no prior telling",
  "no `/z/`", "no plain `/b/`", "no `bl-` word", "no `/b/`", "no `/g/`", "no `z`", "no `blarl`", "no `vuzuvem`", "no `-x`", "no `-m` word", "no `/w/` sake word",
  // *each* and *other* for what was just named, and a mention of the word itself
  "each is", "each with its own", "each takes", "each placement", "each root's place", "each other", "no and", "every", "all", "any other", "no.", "no, a reply of `/th/`", "no, like", "no), a call", "no, or with how often", "no takes that denial away", "no corrects the sentence", "no, not yet", "no, at night", "other", "no leaves",
  "any of these four words", "no noun", "no single verb", "no word for", "no act word", "no other word has an `r`", "any first mention", "any order", "no more a word", "no pointer", "all right after", "all be watched",
  // things, not words
  "any one of the options", "any other drink",
  // a comparison with no claim of its own
  "any displaced `-r`",
] as const satisfies readonly string[];
