// The groups of words that sentences of the grammar speak of, by id (grammar-tables.md#claims-groups): what the pages
// call each, where its words stand, and the slot that picks them out. A claim's fill names a group (`GroupPick`), so
// *any noun* is tried on the same nouns wherever it stands. `NO_GROUP_NOUNS` and `NO_GROUP` list
// what names no group of words.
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
  word: { phrases: ["word", "words"], places: ["subject", "object", "extraNoun", "hosted", "joiner", "act", "verb", "adjective", "beforeNoun", "adverb", "stance", "nextDescriber", "bare"], pick: {} },

  // ---- every word after one letter ----
  hWord: { phrases: ["`/h/` word", "`/h/` words", "`/h/`"], places: ["adverb"], pick: {} },
  thWord: { phrases: ["`/th/` word", "`/th/` words", "word about the whole claim"], places: ["stance"], pick: {} },
  wWord: { phrases: ["`/w/` word", "`/w/` words", "`/w/`"], places: ["nextDescriber"], pick: {} },
  yWord: {
    phrases: ["`/y/` word", "`/y/` words", "turn word", "turn words",
      "opening `/y/` words"],
    places: ["act"],
    pick: {},
  },
  landmark: { phrases: ["landmark", "landmarks", "hosted `bl-` word", "`bl-` word", "`bl-` words"], places: ["hosted"], pick: {} },

  // ---- closed function words ----
  hook: { phrases: ["hook", "hooks", "extra-noun hook", "extra-noun hooks"], places: ["bare"], pick: { kind: "hook" } },
  // The twenty hooks that bring in a landmark of their own (`ul`, `um`): none on `-r`, which points back, and none on `-n`, which makes one name of two.
  gridHook: { phrases: ["hook in the extra-noun grid", "hook in the grid"], places: ["bare"], pick: { kind: "hook", endings: ["concrete", "abstract"] } },
  // What a join is written with after its role letter or its seam (`ual` in `zual` and `zexual`): the ten vowels and vowel pairs on each ending, spelled as the hooks are.
  joinPart: { phrases: ["join ending", "join endings", "vowels and an ending"], places: ["bare"], pick: { kind: "hook" } },
  // A hook after B in a chain `A HOOK B HOOK C`. A plain `-r` hook takes no noun, the `ae` hooks stand between no two phrases of one role, and `-n` makes B and C one name.
  laterHook: {
    phrases: ["later hook"],
    places: ["bare"],
    pick: { kind: "hook", endings: ["concrete", "abstract", "resume"] },
    except: [{ vowels: ["openFront"] }, { vowels: ["open", "front", "back", "close"], endings: ["resume"] }],
  },
  // The four relation words with no role letter, each on `-m` and `-l` (`abam`, `ewel`), between two phrases of one role.
  sameRoleWord: {
    phrases: ["same-role word", "same-role words", "later word"],
    places: ["bare"],
    pick: { family: ["content"], roots: ["aba", "ala", "ero", "ewe"], endings: ["concrete", "abstract"], plural: false },
  },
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
  // A stand-in on `-rn` under `/v/`, a verb that names a speech act (`varn`, `vuorn`, stand-in-roles.md).
  speechActVerb: { phrases: ["speech-act verb", "speech-act verbs"], places: ["verb"], pick: { set: "parser.JOIN_SERIES", endings: ["standInNamed"] } },
  // Every word that names what comes next: any content word that opens a sentence on `/x/`, a person pronoun (`xayan`) and a call for one
  // bearer of a name (`xazozoln`) too. The words `except` lists are the six linkers, and each of them again on `-r` (`xahor`). A number
  // there gives a point its place in the talk (`xrodol`) and names no topic, and no tag stands after `/x/`.
  topicWord: { phrases: ["topic word", "topic words"], places: ["joiner"], pick: { family: ["content", "x"], reading: ["ordinary"] }, except: [{ roots: ["aho", "eze", "ugohu"], endings: ["concrete"] }, { roots: ["aho", "eze", "ugohu", "ugoro", "evewo", "aveda"], endings: ["abstract", "resume"] }] },
  linker: { phrases: ["linker", "linkers", "sentence linker", "sentence linkers"], places: ["joiner"], pick: { kind: "linker", roots: ["aho", "eze", "ugohu", "ugoro", "evewo", "aveda"], endings: ["concrete", "abstract", "resume"] }, except: [{ roots: ["ugoro", "evewo", "aveda"], endings: ["concrete"] }, { plural: true }] },
  actWord: { phrases: ["act word", "act words"], places: ["act"], pick: { set: "parser.JOIN_SERIES", roots: ["and", "orExactlyOne", "rankMore", "not"], endings: ["concrete", "abstract", "resume"], plural: false } },
  firmAct: { phrases: ["firm act word", "firm act words", "act word on this page"], places: ["act"], pick: { set: "closed.turn" } },
  polarWord: { phrases: ["polar word", "polar words"], places: ["act"], pick: { set: "closed.polar" }, except: [{ set: "closed.polar", root: "wonder" }] },
  personPronoun: { phrases: ["person pronoun"], places: ["subject", "object", "extraNoun", "hosted", "joiner", "bare"], pick: { set: "closed.pronoun" }, except: [{ set: "closed.pronoun", root: "topic" }] },
  sayWord: { phrases: ["say word", "say words", "intention adverb", "intention adverbs", "letters and answers", "word about the whole claim"], places: ["adverb"], pick: { answer: ["open", "close", "back", "front"] } },
  // The words that say how you know something or how it stands (mood-on-one-adjective.md): the channels, MAY and NOTIONAL on `/th/`, RESIDUE and FORMER on `/h/`, and each of them on `/w/`.
  moodWord: { phrases: ["mood word", "mood words"], places: ["stance", "adverb", "nextDescriber"], pick: { overlayKind: ["evidential", "may", "notional", "residue", "former_climate"] } },
  // An intention adverb is a say word, an ability word or one of these (can-and-cant.md#intention-adverbs), so its phrases stand in all three groups.
  tryWord: { phrases: ["intention adverb", "intention adverbs", "word about the whole claim"], places: ["adverb"], pick: { set: "overlay.attempt" } },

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
  closedHinge: { phrases: ["closed hinge", "closed hinges"], places: ["stance", "adverb", "adjective"], pick: { set: "overlay.clauseHinge", roots: ["iffEnough", "iffNeeded", "soThatOnly", "whileOnly"] } },
  relationRoot: { phrases: ["relation root", "relation roots"], places: ["adverb", "adjective"], pick: { overlayKind: ["locative", "likeness", "exchange", "proxy"] } },
  ofRelation: { phrases: ["of-relation", "of-relations"], places: ["adverb", "adjective"], pick: { set: "overlay.ofRelation" } },
  listVerb: { phrases: ["list verb", "list verbs"], places: ["verb"], pick: { set: "overlay.listVerb" } },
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

  // The roots of the dictionary whose concrete sense is a country's or territory's flag (kind `named`, data/lexicon-published.csv).
  // The United Nations (`uyuwene`) and the European Union (`uyurabeyanyunyana`) have a flag and are no country.
  countryRoot: {
    phrases: ["country root", "country roots"],
    places: ["subject", "object", "extraNoun", "hosted", "verb", "adjective", "adverb", "joiner", "act", "bare"],
    pick: { family: ["content"], reading: ["ordinary"], roots: ["azenzanaylanda", "andora", "uyuweyene", "avganazdana", "andegwa", "anwela", "albeyneya", "armeneya", "angola", "andargdega", "arzandena", "ameraganzamowa", "ozdreya", "ozdreylya", "orubana", "alandaylandza", "azorbayzana", "abazneya", "abarbeydozo", "abanladeze", "ebelzama", "oborgenavazo", "abalgereya", "abareyne", "oborande", "ebenene", "ezeyndbardelame", "obormyuda", "ubrunaya", "abaleveyana", "ogorebeyanedorlandza", "abrazele", "abahamazana", "ubudana", "ubuveyaylanda", "abadzwana", "ebelarazana", "ebelezene", "aganadana", "ogogozaylandza", "agangogenzaza", "ezendralavraganrebablaga", "agango", "ezwedzorlanda", "ogodevwara", "ugugaylandza", "ezelene", "agamorunu", "azayna", "agalambeya", "eglebordanaylanda", "azarga", "ogozdarega", "ugyuba", "egeybvorde", "ugyurazawa", "egrezmazaylanda", "azaybraza", "ezegeyana", "ozormane", "edeygogarzeya", "ezebudene", "edenmarga", "adamenegana", "adamenaganrebablaga", "alzereya", "ezeyudana", "egwadoro", "ezdoneya", "ezabda", "ewezdornzahera", "eredreya", "ezbeyne", "edewobeyana", "evenlanda", "evezene", "ovoglandaylandza", "amaygroneza", "everowaylandza", "avranza", "agabana", "uyugeyene", "egreneyda", "ozorza", "evrenzgeyana", "ogornze", "aganana", "ezebroldoro", "egrenlanda", "agambeya", "egenene", "agwadalubu", "egwadoreyalgene", "egreze", "azawdzorza", "agwadamala", "agwama", "egenebezawana", "agayana", "ohongono", "ohordaylanda", "ahanduraza", "ogroweyza", "eheyde", "ahangore", "aganereyaylandza", "endoneza", "ayorlanda", "ezreyala", "aylavmana", "endeya", "azagozono", "eragana", "eranana", "ayzlanda", "edalene", "ozorze", "azameyga", "ozordana", "azabana", "egenya", "egergezdana", "agambodeya", "egerebadene", "ogomorozono", "ezeyndgedze", "onordgoreya", "azawdgoreya", "uguweyde", "egeymanaylandza", "agazagzdana", "alawozono", "elebanana", "ezeyndluza", "elegdanzdayna", "ezrelanga", "alaybereya", "elezodono", "eledaweyneya", "alagzamborgo", "aladveya", "elebeyana", "omoragono", "amanagono", "omoldova", "amandaneygro", "ezeyndmardene", "amadagazgoro", "amarzalaylandza", "onordmazadoneya", "amalene", "amyanmara", "amangoleya", "amagawana", "onordornmereyanaylandza", "amardenege", "omoredeyneya", "amanzorada", "omolda", "omoredeyazana", "omoldayvza", "amalawene", "emegzago", "amaleyza", "omozambege", "anamebeyana", "unugaladoneyana", "anayzoro", "onorvagaylanda", "anayzereya", "enegoragwa", "enedorlandza", "onorweye", "anabolono", "anawurunu", "enewuweyene", "unuzelanda", "omanana", "abanamana", "oborunu", "evrenzbaleneza", "ababyuwanugene", "evelabenze", "abagezdana", "obolanda", "ezeyndbyere", "ebedgernaylandza", "ebwerdorego", "abalazdayna", "oborzagala", "abalawana", "eberagweye", "agadarana", "erewunyana", "oromeyneya", "ozorbeya", "arazana", "arawanda", "ozodeyareybeya", "azalamanaylandza", "ezeyzelze", "uzudana", "ezwedana", "ezenaborono", "ezeyndhelana", "ozloveneya", "azvalbara", "ozlovageya", "ezeralewono", "azanmoreno", "ezenagolono", "azamaleyana", "ozorenamana", "azawdzudana", "azawdomo", "elzalvadoro", "ezendmardana", "ezereyana", "ezwadene", "edrezdandaguna", "odorgzgeygozo", "azadana", "evrenzadornderadoreze", "odogono", "adaylanda", "adazegezdana", "odogalawana", "edemorlezdeye", "odorgmenezdana", "udunezana", "adanga", "odorgeye", "edrenedada", "uduvalunu", "adaywana", "adanzeyneya", "uyugreyne", "uyuganda", "uyuwezawdlayenaylandza", "uyuwezeyene", "oyoragweye", "uzbegezdana", "avadegana", "ezeyndvenzanda", "evenezweyla", "ebredezvorzenaylandza", "uyuwezvorzenaylandza", "evednama", "avanuwadunu", "owolezene", "azamowana", "ogozovono", "eyemana", "emeyodono", "azawdavraga", "azambeya", "ezembabweye", "englanda", "azgadlanda", "eweylze"] },
  },

  // ---- words of two parts ----
  sakeWord: { phrases: ["sake word", "sake words", "sake root", "sake roots", "comment of yours"], places: ["stance", "nextDescriber", "adjective"], pick: { reading: ["sake"], horizon: false } },
  feelingWord: { phrases: ["feeling word", "feeling words"], places: ["stance", "nextDescriber", "adjective"], pick: { reading: ["sake"], horizon: true } },
  roleCompound: { phrases: ["role compound", "role compounds"], places: ["subject", "object", "extraNoun", "hosted", "adjective", "adverb", "act", "joiner"], pick: { family: ["x"], reading: ["ordinary"], part: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "stance", "nextDescriber", "act", "joiner"] } },
  labelReachWord: { phrases: ["label reach word", "label reach words", "root, a vowel"], places: ["adjective", "subject", "object", "extraNoun", "hosted", "verb", "adverb"], pick: { reading: ["ordinary"], stanceVowel: ["open", "front", "back", "close", "openFront", "openBack", "backFront", "closeOpen", "closeFront", "closeBack"] } },
  lateral: { phrases: ["viewpoint lateral", "viewpoint laterals"], places: ["adverb", "adjective", "subject", "object", "extraNoun", "hosted"], pick: { seam: "th", leftRoots: ["onuho", "azuho", "aho", "ewuho", "unuho", "anuho", "ozuho", "uzuho", "abuho", "oduho"] }, except: [{ landmark: true }] },
  // An arrow word that `th` and `e` measure from the front of the landmark after it (`gazuhothel blohahal`).
  landmarkLateral: { phrases: ["landmark lateral", "landmark laterals"], places: ["adverb", "adjective", "subject", "object", "extraNoun", "hosted", "verb", "beforeNoun"], pick: { landmark: true, leftRoots: ["onuho", "azuho", "aho", "ewuho", "unuho", "anuho", "ozuho", "uzuho"] } },
  // The words `rootShaped` leaves out, which make a feeling word after a sake root and `th` (`alel` in `guwathalel`).
  feelingTail: { phrases: ["root-shaped feeling tail", "root-shaped feeling tails"], places: ["bare"], pick: { family: ["content"], reading: ["ordinary"], feelingTail: ["open", "back", "close"], endings: ["concrete", "abstract", "resume"], plural: false, pinned: false } },
  // The letters of a content root and its ending, after a letter or a seam (`odozel` in `hewuhothodozel`). It leaves out the
  // roots whose letters are a feeling tail too, such as *star*: after a sake root and `th`, `alel` makes a feeling word (`guwathalel`).
  // Those on `e`, the vowel of advice, which takes no feeling tail, are refused for the tail and not for the root (`guwathelol`).
  rootShaped: { phrases: ["root-shaped piece", "root-shaped pieces"], places: ["bare"], pick: { family: ["content"], reading: ["ordinary"], notSet: "closed.pronoun", notEndings: ["nameInstance"] }, except: [{ feelingTail: ["open", "front", "back", "close"] }] },
  compound: { phrases: ["compound", "compounds"], places: ["subject", "object", "extraNoun", "hosted", "verb", "adjective", "joiner", "bare"], pick: { family: ["x"], reading: ["ordinary"], stanceVowel: 0 }, except: [{ seam: "th" }, { part: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "stance", "nextDescriber", "act", "joiner"] }] },
  // What may follow a number body and its `x`, such as `ezuyol` in `zragexezuyol`: a content root and one ending. It leaves out a
  // pinned resume (`-rl`, `-rm`), an ending that no numeric prefix takes (`numeric.ending`).
  numericStem: { phrases: ["stem of a numeric prefix", "stems of a numeric prefix"], places: ["bare"], pick: { family: ["content"], reading: ["ordinary"], notSet: "closed.pronoun", notEndings: ["nameInstance"], pinned: false } },
  // The same words as `compound`, where a page names the seam: roots joined by `x`, and no number body, part consonant or `th`.
  xCompound: { phrases: ["`x` compound", "`x` compounds"], places: ["subject", "object", "extraNoun", "hosted", "verb", "adjective", "joiner", "bare"], pick: { family: ["x"], reading: ["ordinary"], stanceVowel: 0 }, except: [{ seam: "th" }, { body: {} }, { part: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "stance", "nextDescriber", "act", "joiner"] }] },
  // A two-part name (`zazozoxalazuln`) is one too, but the word lists spell none on `-ln` yet (`rootSpellings`, claim-words.ts), so a
  // claim writes one in its frame.
  nameInstance: { phrases: ["`-ln` word", "`-ln` words"], places: ["subject", "object", "extraNoun", "hosted", "joiner", "act", "bare"], pick: { family: ["content", "x"], reading: ["ordinary"], endings: ["nameInstance"] } },
  // Any that is well formed on its own; most need someone an earlier sentence names, so a claim's frame names one first.
  rolePointer: { phrases: ["role pointer", "role pointers"], places: ["subject", "object", "extraNoun"], pick: { pointerVowel: ["open", "front", "back", "close"] } },
  // Any that is well formed on its own: a recall (`zwar`, `zwan`, `zwam`) needs an earlier sentence that assigns its tag, so a claim's frame assigns one first.
  tag: { phrases: ["tag", "tags"], places: ["subject", "object", "extraNoun", "hosted"], pick: { family: ["tag"] } },
  abilityWord: { phrases: ["ability word", "ability words", "intention adverb", "intention adverbs", "word about the whole claim"], places: ["verb", "adjective", "adverb", "nextDescriber", "bare"], pick: { reading: ["ability"] } },
  prefixedWord: { phrases: ["numeric prefix", "numeric prefixes"], places: ["subject", "object", "extraNoun", "hosted", "verb", "adjective", "adverb", "nextDescriber", "stance", "act", "joiner"], pick: { family: ["x"], body: {} } },

  // ---- numbers ----
  number: { phrases: ["number", "numbers", "number word", "number words"], places: ["subject", "object", "extraNoun", "hosted", "verb", "adjective", "adverb", "stance", "act", "joiner", "nextDescriber", "bare"], pick: { family: ["number"] } },
  shoutedNumber: { phrases: ["`/y/` number", "`/y/` numbers"], places: ["act"], pick: { family: ["number"] } },
  count: { phrases: ["count", "counts"], places: ["adjective", "adverb", "subject", "object", "extraNoun", "hosted", "bare"], pick: { family: ["number"], body: { plain: true, markers: ["ra"], digits: { min: 1 } } } },
  ordinal: { phrases: ["ordinal", "ordinals"], places: ["adjective", "verb", "adverb", "act", "nextDescriber", "joiner", "stance", "subject", "object", "extraNoun", "hosted", "bare"], pick: { family: ["number"], body: { plain: true, markers: ["ro", "ruo"], digits: { min: 1 } } } },
  numberLabel: { phrases: ["number label", "number labels"], places: ["subject", "object", "extraNoun", "hosted", "bare"], pick: { family: ["number"], body: { markers: ["re"], digits: { min: 1 } } }, except: [{ body: { markers: ["roe"] } }] },
  signedNumber: { phrases: ["signed number"], places: ["adjective", "adverb", "bare"], pick: { family: ["number"], body: { plain: true, sign: ["+", "-"] } } },
  errorBound: { phrases: ["error bound", "error bounds"], places: ["nextDescriber"], pick: { family: ["number"], body: { markers: ["rua"], digits: { min: 1 }, tails: [] } } },
  emptyNumber: { phrases: ["number with no digits"], places: ["subject", "object", "extraNoun", "hosted", "verb", "adjective", "adverb", "stance", "nextDescriber", "joiner", "act"], pick: { family: ["number"], body: { digits: { min: 0, max: 0 }, tails: [], groupCount: { max: 0 } } } },
  bareSize: { phrases: ["bare size"], places: ["subject", "object", "extraNoun", "adjective"], pick: { family: ["number"], body: { markers: ["ra", "ru"], groupCount: { max: 0 }, exponent: { digits: { min: 1 } } } } },
  hyperbole: { phrases: ["hyperbole"], places: ["subject", "object", "extraNoun", "verb", "adjective", "adverb", "stance", "act", "joiner"], pick: { family: ["number"], body: { markers: ["ra", "ru", "ro"], digits: { min: 1 }, tails: ["wa", "wu"] } } },
  limitNumber: { phrases: ["special number", "special numbers"], places: ["subject", "object", "extraNoun", "hosted", "verb", "adjective", "adverb", "nextDescriber", "stance", "act", "joiner"], pick: { family: ["number"], body: { markers: ["ra", "ru", "ro"], special: true, digits: { min: 0, max: 0 }, tails: ["wa", "wu"] } } },
  generation: { phrases: ["generation", "generations"], places: ["subject", "object", "verb", "adjective", "adverb", "act", "joiner"], pick: { family: ["number"], body: { markers: ["ro", "ruo"], exponent: { digits: { min: 1 } }, notTails: ["mowa", "mowu"] } } },
} as const satisfies Record<string, WordGroup>;

/** The nouns that name no group of words, in the singular: one after *any*, *every*, *all*, *each*, *no* or *other* speaks of none, unless a group's phrase there is longer. */
export const NO_GROUP_NOUNS = [
  "reply",
  // times, sentences and people
  "time", "particular time", "night", "day", "occasion", "case", "scene", "sentence", "statement", "turn", "yes/no question", "person", "particular individual", "member", "participant",
  "answer", "mention", "first mention",
  // what a list holds, and the letters, vowels, endings and digits of a word, whose words the claims name
  "item", "option", "pairing", "pair", "phrase", "role", "letter", "role letter", "part consonant", "vowel", "act vowel", "ending", "digit", "comma", "mark", "space", "stress",
  // what a sentence or a word has or lacks
  "reading", "time reading", "departure reading", "say", "claim", "name joined on", "root", "part", "host", "relation", "gap", "sequence", "clause", "second clause", "subject", "blank",
  "body", "event", "job", "anchor", "associate", "doer", "kind to copy", "quality", "sake", "sense", "urge", "span", "slot", "call", "bid", "topic", "resume", "assignment",
  "published abstract", "fault", "room", "order", "group", "route", "separate word", "earlier word", "earlier match", "earlier sentence", "prior telling",
  "list", "earlier number", "likelihood", "mantissa", "frame", "source", "level", "date", "range", "ranking", "end", "side", "row", "further purpose", "model", "dependent clause", "evidence clause",
  "label reach vowel",
  // what a written number has
  "sign",
  "exponent digit", "digitless exponent",
  // what a number under `/x/` numbers
  "point",
  "earlier pair", "snapshot",
  // things in an example, not words
  "thing", "building", "earlier building", "cat", "farmer", "book", "box", "drink", "loyalty mentioned",
] as const satisfies readonly string[];

/** What stands after one of those words and names no group though its noun may, with that word: *no hinge*, where *any hinge* speaks of every hinge. One that is that word alone (`every`) is matched only where nothing follows it (*an every, …*). */
export const NO_GROUP = [
  "no one", "each of them", "all of them", "any of them", "each one", "no longer", "no hinge", "no act word", "no verb", "no `/z/`", "no plain `/b/`", "no `bl-` word", "no `/b/`", "no `/g/`", "no `z`",
  "no `blarl`", "no `vuzuvem`", "no `-x`", "no `-m` word", "no `/w/` sake word", "each is", "each with its own", "each takes", "each word takes its own ending", "each placement", "each other", "every", "all", "any other",
  "other", "no leaves", "any of these four words", "no noun", "no single verb", "no word for", "no other word has an `r`", "no more a word", "no pointer", "all right after",
  "all be watched", "any displaced `-r`", "each plain word", "no / false", "no `yel`", "no `xarl`", "no `-rl`", "no `/x/` word", "no `-r`", "every one of them",
  "every other one", "each belongs", "all of a noun's", "all the rest", "each only stands", "each of these", "each as a move", "all it takes", "each", "each other / one another", "each other only", "other forbids",
  "no `ya`", "no manner word", "no more than", "each closes", "each follows", "each keeping", "each opens", "each need", "each has its own", "other to differ from", "any, then",
  "no landmark",
  "each of the eight ranks",
  // the letter a fused verb goes without, and the ten hooks taken up again as one (hook-compounds.md, hooked-joins.md)
  "no `x` in the middle", "every one takes",
  // a part consonant that builds no role compound, and a clause with none of the words the sentence before lists (role-parts.md)
  "no compound", "no such word",
  // what the body of a numeric prefix lacks (numeric-derivation.md)
  "no `wa`", "no ones band", "no exponent digits",
  // a piece of a number word, and *all but a hair* (special-values.md)
  "no `yo` / `yu`", "no `ye`", "all but a hair",
  // what a number from the end, a bound and a kin number lack (stacked-markers.md, generations.md)
  "no place", "no digitless exponent", "no bound", "no other stacked marker", "no count from the end", "no farthest relative",
  // an ending (join-limits.md)
  "no `-n`",
] as const satisfies readonly string[];
