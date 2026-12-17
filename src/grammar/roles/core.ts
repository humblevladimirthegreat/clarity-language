// The rows of roles.md and viewpoint.md (the roles family): role compounds, their scopes, the instance and the laterals;
// what the engines do today (filled in P2 of grammar-tables-roles-intention).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/roles/core.ts",
  constructions: [
    // ---- the role compound (`classify.ts` reads it `xFamily:role`): letter + `w` + reach vowel + part consonant + stem + ending ----
    {
      id: "word.xFamily.role",
      shape: "word",
      summary: "role compound",
      reader: "A role word `REACH-PART-verb` names one part of the verb's event: `agent` the one who does it, `patient` what it acts on or makes, `recipient` the one it is given or told to, or the other party of a relation; or a quality of that event: `manner` how, `state` what it left, `stance` the reason or feeling, `extent` how much, `move` the remark, `outcome` what followed. The reach word first says how far the label reaches: `episode` this time only, `role` as their practiced role, `pair` true in one relationship (with the `b-` party), `type` the kind of person they are, `situation` the label belongs to the circumstances, not the person (a `b-` word after it is that situation; no cause is claimed), `using` playing the role for a purpose, `toward-role` becoming one (not wanting to be), `except-episode` / `except-pair` that type except this time / with that party, `outside-role` as themselves, not in that role (never a refusal of the role). `z-episode-agent-teach` = someone who teaches (this time), `z-role-agent-teach` = a teacher, `g-role-agent-teach` = is a teacher, `h-role-agent-teach` = as a teacher (the role the act is done in), `d-episode-manner-walk` = a way of walking.",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      // `-n` names no one: like `-l` and `-m` it is any such participant (`ywozebebun` calls the doctor).
      reads: { class: "label", classKey: "xFamily:role", named: false },
      status: "allowed",
      cite: [
        { anchor: "roles.md#role-compounds", quote: "Ageben builds that name as one content word, a **role compound**, which you can use as a participant." },
        { anchor: "roles.md#role-compounds", quote: "Write a person or thing letter (`/z/`, `/d/` or `/b/`), then `w`, the reach vowel `u`, the part consonant `z`, the event root, and an ordinary [word ending](word-endings.md)." },
        // The lexicon check refuses `zodozwuzeduyol` (UnknownWordError, no rejection id): no root holds a role compound.
        { anchor: "roles.md#role-compounds", quote: "It is never one piece of another compound." },
        { anchor: "roles.md#the-extra-b-party-b", quote: "With `-l`, `-m`, or `-n`, the word is *any* such participant: someone who does it, something it acts on or makes, someone told." },
      ],
      accept: [{ text: "zwuzeduyol veruvol.", teach: true }, { text: "zazozon dwuzeduyol vayebel.", teach: true }, "zwuzonumul vezuvel.", "zalazun dwozebebun vayebel.", { text: "zazozon vezuyol. zwubezuyor veruvol.", teach: true }],
      reject: ["zodozwuzeduyol vezuvel."],
    },

    // ---- the part consonant and the reach vowel (trace only: `role.part.${part}`, `role.scope.${reachVowel}`) ----
    // `role.scope.a`, `.e` and the stacked scopes are anchored on label-seams.md (predication/reach.ts).
    {
      id: "role.part.z",
      idKey: "xFamily:role",
      shape: "word",
      summary: "agent z",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: { anchor: "roles.md#role-compounds", quote: "After `w` comes `u`, which says one act is enough, and then a second `z`, which says the person is the doer of the event." },
      accept: [{ text: "zwuzeduyol veruvol.", teach: true }],
      reject: [],
    },
    {
      id: "role.part.d",
      idKey: "xFamily:role",
      shape: "word",
      summary: "patient d",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: { anchor: "roles.md#the-undergoer-d", quote: "In the event's own sentence that person sat in `/d/`, the direct object's letter, so write `d` as the part consonant." },
      accept: [{ text: "zazozon dogozel vayebel. zwudayeber veruvol.", teach: true }],
      reject: [],
    },
    {
      id: "role.part.b",
      idKey: "xFamily:role",
      shape: "word",
      summary: "recipient b",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: [
        { anchor: "roles.md#the-extra-b-party-b", quote: "To name them from the verb stem, write `b` as the part consonant." },
        { anchor: "roles.md#the-extra-b-party-b", quote: "In the event's own sentence, that person is the recipient: a `/b/` word with no relation word before it, the [extra noun](clause.md#extra-nouns) that receives what the verb passes on." },
        { anchor: "roles.md#the-extra-b-party-b", quote: "You can name that party with no prior telling: `zwubezuyol` is someone told something (the `-l` sense of *speech*), and `zwobezuyol` is *a confidant*, someone regularly told things." },
      ],
      accept: [{ text: "zazozon vezuyol. zwubezuyor veruvol.", teach: true }, "zwubezuyol veruvol.", "zwobezuyol veruvol."],
      reject: [],
    },
    {
      id: "role.scope.u",
      idKey: "xFamily:role",
      shape: "word",
      summary: "this episode u",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: [
        { anchor: "roles.md#role-compounds", quote: "After `w` comes `u`, which says one act is enough, and then a second `z`, which says the person is the doer of the event." },
        { anchor: "roles.md#one-time-or-a-practice", quote: "With `u`, the word never claims a practice, so one fight is enough for the first sentence below." },
        { anchor: "roles.md#saying-someone-does-it", quote: "With `u`, the word says only that they do it, with no claim about how often." },
      ],
      accept: [{ text: "zwuzuvuvul vezuvel.", teach: true }, { text: "zazozon gwuzeduyol.", teach: true }, { text: "zwuzeduyol veruvol.", teach: true }],
      reject: [],
    },
    {
      id: "role.scope.o",
      idKey: "xFamily:role",
      shape: "word",
      summary: "practiced role o",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: { anchor: "roles.md#one-time-or-a-practice", quote: "To say that, write `o` as the reach vowel instead of `u`." },
      accept: [{ text: "zwozeduyol veruvol.", teach: true }],
      reject: [],
    },

    // ---- this instance (`-r`): `role.instance` traces on `-r` only; with no earlier stem, the one you both know ----
    // The bound reading, `resolve.role.bound` (class `anaphor:role`), is pronouns/resume.ts's row.
    {
      id: "role.instance",
      idKey: "xFamily:role",
      shape: "word",
      summary: "-r this instance",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role", endings: ["r"] }],
      prefer: { realize: "plainWord" },
      status: "allowed",
      cite: { anchor: "roles.md#this-instance-r", quote: "For that, put the ending `-r` on the role compound." },
      accept: [{ text: "zazozon veduyol. zwuzeduyor vezuvel.", teach: true }, "zazozon gwuzuvuvur."],
      reject: [],
    },
    {
      id: "resolve.role.unbound",
      shape: "reach",
      summary: "role -r with no earlier match",
      taughtAt: "roles.md#role-compounds",
      reach: "none",
      slots: [{ endings: ["r"] }],
      reads: { class: "link", classKey: "anaphor:role" },
      status: "allowed",
      // The class key's hand anchor first (`anaphor:role`, as on `resolve.role.bound`).
      cite: [
        { anchor: "pronouns.md#resume-r", quote: "A word built this way is a resume, and it means the most recent word with that same stem." },
        { anchor: "roles.md#this-instance-r", quote: "When no earlier sentence has that stem, `-r` still points at a particular event: one the listener already knows, the way a [resume](pronouns.md#resume-r) with nothing earlier to match means the one you both know." },
        { anchor: "roles.md#the-extra-b-party-b", quote: "`-r` points back to the latest verb, event noun, or relation with that whole stem (including a stem already inside a role compound) and names *this instance*; with nothing earlier to match, it names the participant of an event the listener already knows." },
        { anchor: "roles.md#beginner-english-to-ageben", quote: "With no earlier building in the conversation, **`-r`** points at the building you both already know." },
      ],
      noTeaching: {
        "pronouns.md#resume-r": "The class row of a role resume with no earlier match: pronouns.md#resume-r states the resume rule every -r shares, before role compounds are taught; its witnesses stand in the roles.md sections it cites.",
      },
      accept: [{ text: "zwuzeduyor vezuvel.", teach: true }, { text: "zwuzoguyor vezuvel.", teach: true }, { text: "zwubezuyor veruvol.", teach: true }],
      reject: [],
    },

    // ---- the slots a role compound fills (`enforceWord`, enforce-word.ts, on a role compound with no overlay) ----
    // The `/h/` slot takes a role compound only with a slot part `z`, `d` or `b` (`SLOT_PARTS`): no slot field names
    // a part consonant, so that condition stays code, and the `/h/` rejection is witnessed on
    // `reserved.contentPartCompound` (run-state R1, Fields).
    {
      id: "roleCompoundSlot",
      shape: "word",
      rejection: "roleCompoundSlot",
      slots: [{ letters: ["z", "d", "b", "g", "x"] }, { letters: ["y"], endings: ["n", "r"] }, { letters: ["h"] }],
      slotsList: "allowed",
      status: "allowed",
      message: "a role compound goes on /z/, /d/, /b/, /ɡ/, as a topic under /x/, as a call under /y/ (-n / -r), or under /h/ with a slot part (acting as); not on /v/, /w/, or /th/, and not a content part on /h/",
      messageAt: "roles.md#role-compounds",
      cite: [
        { anchor: "roles.md#saying-someone-does-it", quote: "So a role compound fills `/z/`, `/d/`, `/b/` or `/ɡ/`." },
        { anchor: "roles.md#saying-someone-does-it", quote: "Under `/y/` with `-n` or `-r` it calls someone (`ywozebebun` calls the doctor)." },
        { anchor: "roles.md#saying-someone-does-it", quote: "To say someone *is one who teaches*, put the same role compound on `/ɡ/`, right after the noun and with no word for *is*." },
        { anchor: "roles.md#the-extra-b-party-b", quote: "A role compound fills `/z/`, `/d/` or `/b/`." },
      ],
      accept: [{ text: "zazozon gwozeduyol.", teach: true }, { text: "zazozon daral varal bwozeduyol.", teach: true }, { text: "ywozebebun.", teach: true }, "ywozebebur.", "xwozeduyol vezuvel.", "zazozon vowurol hwozeduyol."],
      reject: ["ywozebebul.", "ywozebebum."],
    },
    // The § Role compounds hand entry: a role compound on `/v/`, `/w/` or `/th/`.
    {
      id: "reserved.roleCompoundSlot",
      shape: "word",
      rejection: "roleCompoundSlot",
      slots: [{ letters: ["v", "w", "th"] }],
      slotsList: "rejected",
      status: "open",
      note: "A role compound names a participant or a quality of an event, and these slots take none.",
      advice: "Put a role compound on `/z/`, `/d/`, `/b/` or `/ɡ/`, or use the verb itself on `/v/`.",
      cite: { anchor: "roles.md#saying-someone-does-it", quote: "So a role compound fills `/z/`, `/d/`, `/b/` or `/ɡ/`." },
      accept: [],
      reject: ["zazozon vwuzeduyol.", "zazozon vowurol wwuzeduyol.", "zazozon vowurol thwuzeduyol.", "vwuzeduyol"],
    },
    // `v` as a part consonant: the word grammar gives no word, and role-parts.md states why.
    {
      id: "roleCompoundEventPart",
      shape: "word",
      noWord: true,
      wordShape: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["z", "d", "b", "g", "h"] }, min: 1, max: 1 },
          { name: "w", spell: ["w"], min: 1, max: 1 },
          { name: "reach", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
          { name: "part", spell: ["v"], min: 1, max: 1 },
          { name: "ROOT", root: true, min: 1, max: 1 },
          { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
          { name: "ending", spell: ["l", "m", "n", "r", "rl", "rm", "rn"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
        ],
      },
      status: "allowed",
      cite: { anchor: "role-parts.md#content-of-the-event", quote: "`v` has no compound, because the event noun is the stem (`dowurol`), and its pointer `dwuver` is *that event*." },
      accept: ["zazozon dowurol vayebel.", { text: "dowurol", teach: true }],
      reject: ["zwavowurel vezuvel.", "zazozon dwuvowurol vayebel."],
    },
    // The § Role compounds hand entry: a content-part compound on `/h/`. The code rejects a role compound on `/h/`
    // whose part consonant is no slot part (`SLOT_PARTS`, enforce-word.ts); no slot field names the part consonant.
    {
      id: "reserved.contentPartCompound",
      shape: "predicate",
      rejection: "roleCompoundSlot",
      predicate: "enforceWord",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role", letters: ["h"] }],
      status: "open",
      note: "The manner of an event as an adverb is the ordinary `/h/` word, and a person-as-adverb on `/h/` is acting as, which needs a slot part.",
      advice: "Use the ordinary `/h/` word (`howurol`).",
      site: "roles.md#saying-someone-does-it",
      accept: ["zazozon vowurol hwozeduyol."],
      reject: ["zazozon vowurol hwuhowurol.", "hwuhowurol"],
    },
    // The § Role compounds hand entry: a `th` reach after the stem; the word grammar gives no word.
    {
      id: "reserved.roleReachAfterStem",
      shape: "word",
      status: "closed",
      decision: "design-decisions.md#role-reach-at-the-front",
      noWord: true,
      wordShape: {
        scope: "word",
        positions: [
          { name: "PoS", slot: { letters: ["z", "d", "b", "g", "h"] }, min: 1, max: 1 },
          { name: "w", spell: ["w"], min: 1, max: 1 },
          { name: "reach", spell: ["ao", "ae", "oe", "ua", "ue", "uo", "a", "e", "o", "u"], min: 1, max: 1 },
          { name: "part", spell: ["th", "z", "d", "b", "h", "g", "y", "w", "x"], min: 1, max: 1 },
          { name: "ROOT", root: true, min: 1, max: 1 },
          { repeat: { group: [{ name: "x", spell: ["x"], min: 1, max: 1 }, { name: "ROOT", root: true, min: 1, max: 1 }] }, min: 0 },
          { name: "reach", spell: ["tha", "the", "tho", "thu", "thao", "thae", "thoe", "thua", "thue", "thuo"], min: 1, max: 1 },
          { name: "ending", spell: ["l", "m", "n", "r", "rl", "rm", "rn"], min: 1, max: 1 },
          { name: "plural", spell: ["x"], min: 0, max: 1 },
        ],
      },
      advice: "Write the reach once, right after `w` (`zwuzeduyol`).",
      site: "roles.md#role-compounds",
      accept: [],
      reject: ["zwazuduyethel vezuvel.", "zwuzuduyethel vezuvel."],
    },
    // The § Role compounds hand entry: a role word for a hooked part or a separate result. Their spellings parse as
    // hook-prefix words (`doxezuvel` = `d-for-x-sleep`), so the reservation is of a reading, with no spelling.
    {
      id: "reserved.roleHookedPart",
      shape: "word",
      noSpelling: true,
      noWord: true,
      status: "closed",
      decision: "design-decisions.md#hooked-parts-and-the-result",
      note: "A role word for a hooked part (scene, instrument, goal, source, path, bearer) or a separate result: no part consonant names one",
      advice: "Name a kind of place, tool or time with an ordinary compound with a head root (`daruyoxuwal`), and resume a named landmark or point back to it with its hook.",
      accept: [],
      reject: [],
    },
    // The § Role compounds hand entry: a special pronoun (root + `-n`) as the stem, the special pronouns
    // (`rolePronounRoots()`, resolve.ts) as literals. The slot holds on any x family; the site runs it on a role word only.
    {
      id: "roleCompoundStem",
      shape: "word",
      rejection: "roleCompoundStem",
      slots: [{ endings: ["n"], rightRoots: ["uwe", "awa", "aya"] }],
      slotsList: "rejected",
      status: "open",
      note: "It is neither an event nor a label.",
      advice: "Use the root on `-l` as the stem (`zwuzuwel`).",
      message: "a role compound names a role of an event; a special pronoun is not an event",
      messageAt: "roles.md#role-compounds",
      cite: [
        { anchor: "roles.md#the-extra-b-party-b", quote: "A [special pronoun](pronouns.md#special-pronouns) such as `uwen` (*the speaker*) names a person, not an event, so `zwuzuwen` is not a word." },
        { anchor: "roles.md#the-extra-b-party-b", quote: "The same root on `-l` is an ordinary content word with a verb sense (*perform*), so it can be a stem: `zwuzuwel` is *someone who performs*." },
      ],
      accept: ["zwuzuwel vezuvel."],
      reject: ["zwuzuwen vezuvel.", "zwuzuwen"],
    },

    // ---- the viewpoint lateral (`classify.ts` reads it `xFamily:lateral`): arrow root + mid-word `th` + anchor + ending ----
    {
      id: "word.xFamily.lateral",
      shape: "word",
      summary: "viewpoint lateral",
      reader: "A direction joined by `-th-` to a person (or `←X`, one already named) is a side of that one's facing, not a compass point: north-th = ahead of them, south-th = behind, west-th = on their left, east-th = on their right (`h-west-th-X` = on X's left). `-th-landmark` with a `bl-` noun is that thing's own front: `[g-north-th-landmark | bl-car]` = in front of the car. A bare direction is the compass point.",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "lateral" }],
      reads: { class: "label", classKey: "xFamily:lateral" },
      status: "allowed",
      cite: [
        { anchor: "viewpoint.md#a-side-of-a-facing-person", quote: "For a side of someone, write the same arrow root, then mid-word **`th`**, then the person or thing whose facing counts as north, then an ordinary [word ending](/word-endings)." },
        { anchor: "viewpoint.md#a-side-of-a-facing-person", quote: "A compound built this way is called a viewpoint lateral." },
        { anchor: "viewpoint.md#a-side-of-a-facing-person", quote: "The [sake](/sakes#sake-inventory) roots are never a direction: after one of them, `th` starts a sake word, even when a root-shaped piece follows ([*Six more urges*](feelings.md#emotion-compose))." },
      ],
      accept: [{ text: "yol vowurol hewuhothazozon.", teach: true }, { text: "zanal gewuhothazozon.", teach: true }, "zodozel vehohel gazuhothel blohahal."],
      // A sake root before `th` starts a sake word, which takes no `-n`: no lateral is read.
      reject: [{ text: "zanal gurothazozon.", rejection: "sakeEnding" }],
    },

    // ---- the landmark's own front: arrow root + `th` + `e` (`enforceWord`, and the row below) ----
    // The arrow roots (`arrowRoots()`, classify.ts) as literals, left of a reach seam. The slot holds on any x family;
    // the site runs it on a scope word only.
    {
      id: "labelReachArrow",
      shape: "word",
      rejection: "labelReachArrow",
      slots: [{ leftRoots: ["onuho", "unuho", "aho", "ozuho", "azuho", "uzuho", "ewuho", "anuho"] }],
      slotsList: "rejected",
      status: "allowed",
      message: "on a direction root the th seam takes only e (the landmark's own facing)",
      cite: { anchor: "viewpoint.md#landmark-facing", quote: "Arrow roots take no other reach vowel." },
      accept: [{ text: "zodozel vehohel gewuhothel blohahal.", teach: true }],
      reject: [
        "zodozel vehohel gewuhothul blohahal.",
        "zodozel vehohel gewuhothal blohahal.",
        "zodozel vehohel gewuhothol blohahal.",
        "zodozel vehohel gewuhothuol blohahal.",
        "gewuhothul",
      ],
    },
    // A landmark lateral (`DIR th e`) needs its bound `/b/` right after it (the bound-word sites of
    // enforce-structure.ts run this row).
    {
      id: "landmarkLateralBound",
      shape: "partner",
      rejection: "landmarkLateralBound",
      slots: [{ landmark: true }],
      partner: { side: "after", need: "required", adjacent: true, slot: {} },
      status: "allowed",
      message: "a landmark lateral (DIR th e) needs its landmark in hosted /b/",
      cite: { anchor: "viewpoint.md#landmark-facing", quote: "A word built this way (an arrow root, `th`, then `e`) always takes a `/b/` landmark, because the landmark is where the facing comes from." },
      accept: [{ text: "zazozon vowurol honuhothel blohel.", teach: true }, { text: "zodozel vehohel gewuhothel blohahal.", teach: true }],
      reject: ["zodozel vehohel gewuhothel.", "zazozon vowurol honuhothel.", "zodozel vehohel gewuhothel dohahal."],
    },
  ],
  prose: {
    judged: ["roles.md", "viewpoint.md"],
    noise: [
      { anchor: "roles.md#one-time-or-a-practice", quote: "The second claims that fighting is this person's practiced role, so after only one fight it's the wrong word.", why: "says when `o` fits; no form is ruled out" },
      { anchor: "roles.md#the-event-itself", quote: "You don't need a role compound for that: put the event root on a thing letter with no `w` and no part consonant, so `duvuvul` is *a fight*.", why: "points to the plain event noun; no form is ruled out" },
      { anchor: "roles.md#the-event-itself", quote: "Use `wuz`, `wud`, or `wub` only when you mean who fights, who is fought, or the extra `/b/` party.", why: "usage advice on when to write a role compound; no form is ruled out" },
      { anchor: "roles.md#saying-someone-does-it", quote: "The role compound in the example before this one says only that the guard is one who fights.", why: "glosses one example; no form is ruled out" },
      { anchor: "viewpoint.md#left-right-and-facing", quote: "Gravity *up* / *down* needs no facing person, since everyone shares it.", why: "the page's preamble on meaning; no form is ruled out" },
      { anchor: "viewpoint.md#gravity", quote: "Up and down are the same for everyone, whichever way they face, so there is usually no facing person to name.", why: "says what gravity words mean; no form is ruled out" },
      { anchor: "viewpoint.md#gravity", quote: "Write **`abuho`** (skyward) or **`oduho`** (toward the pull) as an ordinary content word, with no `th` after it.", why: "advice for the shared up and down; the section goes on to name a person after `th`" },
      { anchor: "viewpoint.md#gravity", quote: "That is the shared *up* only while the person is upright, so name the person when they are lying down and you mean their own *up*:", why: "says when to name the person; no form is ruled out" },
      { anchor: "viewpoint.md#gravity", quote: "The third root in the table, `evuho`, is the up–down axis only: it names the vertical line and leaves out which way along it.", why: "glosses a root's meaning; no form is ruled out" },
      { anchor: "viewpoint.md#viewpoint-vs-landmark", quote: "Azozon's facing only settles which side of the tree counts as left.", why: "glosses an example's reading; no form is ruled out" },
      { anchor: "viewpoint.md#viewpoint-vs-landmark", quote: "With no `/b/` word, the place is measured from the facing person: `zanal gewuhothazozon.` is *The book is on Azozon's left*.", why: "glosses the reading with no landmark; no form is ruled out" },
      { anchor: "viewpoint.md#viewpoint-vs-landmark", quote: "Use [*along*](locative-relations.md#path-and-far-side), the path word `herahom`, with the hill as its landmark, then a bare gravity word with no `/b/`:", why: "advice on saying *up the hill*; no form is ruled out" },
      { anchor: "viewpoint.md#viewpoint-vs-landmark", quote: "They give no compass heading.", why: "contrasts the locative relations' meaning; no form is ruled out" },
      { anchor: "viewpoint.md#endings-and-resume", quote: "A bare direction word has no anchor, so it still takes its ending on the direction itself: `gewuhol` *west*, `gabuhol` *up*.", why: "says what the ending reads on a bare direction word; no form is ruled out" },
    ],
    pending: [
      { anchor: "roles.md#one-time-or-a-practice", quote: "A role compound always has one of these vowels, at the front, right after `w`.", why: "the reach is required by the role word's shape in the word grammar (a bare `zwzeduyol` fails to parse); design-decisions.md#role-reach-at-the-front; no field states it" },
      { anchor: "roles.md#one-time-or-a-practice", quote: "There's no role word without it, so naming someone from one act and calling them a teacher are each a choice you make.", why: "the reach is required by the role word's shape in the word grammar (a bare `zwzeduyol` fails to parse); design-decisions.md#role-reach-at-the-front; no field states it" },
    ],
  },
} satisfies GrammarFile;
