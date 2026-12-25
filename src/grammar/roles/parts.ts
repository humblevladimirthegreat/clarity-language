// The rows of role-parts.md (the roles family): the content parts, acting as and the pointer parts;
// what the engines do today (filled in P2 of grammar-tables-roles-intention).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/roles/parts.ts",
  constructions: [
    // ---- acting as: a participant's role compound on `/h/` (the `z d b` limit is `roleCompoundSlot`, roles/core.ts) ----
    {
      id: "role.actingAs",
      idKey: "xFamily:role",
      shape: "word",
      summary: "slot-part role compound on /h/: the role the act is done in",
      slots: [{ roles: ["adverb"], set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: [
        { anchor: "role-parts.md#acting-as", quote: "Write the same role compound, with a part consonant for a participant (`z`, `d`, or `b`), on `/h/`." },
        { anchor: "role-parts.md#acting-as", quote: "English *as a teacher, I …* names the role the act is done in, and adds no person to the event." },
      ],
      agentText: [
        { anchor: "role-parts.md#acting-as", says: "a role compound with a participant part (`z`{data-form=form.roleLetter.subject}, `d`{data-form=form.roleLetter.object}, `b`{data-form=form.roleLetter.extraNoun}) on `/h/` = the role the act is done in (a person cannot be an adverb): `zazozon vezuyol hwozeduyol.` = Azozon speaks as a teacher.", name: "role-compound-with" },
        { anchor: "role-parts.md#acting-as", says: "Reach as usual: `hwuzeduyol` as the one teaching this time, `hwozeduyol` as a teacher, `hwezeduyol blalazun` as a teacher to Alazun (pair `e`{data-form=form.vowelSeries.front} takes its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} party, as on `/ɡ/`), `hwuozeduyol` not as a teacher (off duty).", name: "reach-as-usual" },
        { anchor: "role-parts.md#acting-as", says: "Other parts: `hwodebebul` as a patient (`d`{data-form=form.roleLetter.object}), `hwobezuyol` as a confidant (`b`{data-form=form.roleLetter.extraNoun}).", name: "other-parts-as" },
        { anchor: "role-parts.md#acting-as", says: "Near misses: resemblance = likeness (`zazozon vezuyol hewem blwozeduyol.` = Azozon speaks like a teacher); `/ɡ/` says the person is one (`zazozon gwozeduyol.`); an ordinary `/h/` adverb = how the event goes (`hadurom`).", name: "near-miss" },
      ],
      accept: [{ text: "zazozon vezuyol hwozeduyol.", teach: true }, "zazozon vezuyol hwuzeduyol.", "zazozon vezuyol hwezeduyol blalazun.", "zazozon vezuyol hwuozeduyol.", { text: "zalazun vezuyol hwodebebul.", teach: true }, "zazozon vezuyol hwobezuyol."],
      reject: [],
    },
    // ---- the content parts on a role compound (`v` has none: the event noun is the stem) ----
    {
      id: "role.part.adverb",
      idKey: "xFamily:role",
      shape: "word",
      summary: "manner h",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: [
        { anchor: "role-parts.md#content-of-the-event", quote: "Write the same role-word shape, and put a part consonant for that quality after the reach vowel." },
        { anchor: "role-parts.md#content-of-the-event", quote: "Six of the parts build a compound on a stem, as `h` does in `dwuhowurol`: `dwuguguyol` is *how cooked it is*, `dwuthowurol` *a reason to walk*, `dwuwowurol` *the amount of walking*, `dwuyowurol` *a remark about walking*, and `dwuxowurol` *what comes of walking*." },
      ],
      agentText: [
        { anchor: "role-parts.md#content-of-the-event", says: "the role-word shape with a quality part after the reach vowel = a quality of the event, as a thing you can talk about, resume, or point to: `dwuhowurol` a way of walking; a participant part on the same stem still names a participant (`dwuzowurol` someone who walks).", name: "role-word-shape" },
        { anchor: "role-parts.md#content-of-the-event", saidBy: "roleCompoundEventPart (src/grammar/roles/core.ts)" },
        { anchor: "role-parts.md#content-of-the-event", says: "Reach still applies (`dwohowurol` someone's usual way of walking, `dwahowurol` a walking style).", name: "reach-still-applies" },
        { anchor: "role-parts.md#content-of-the-event", says: "A landmark is a thing (resume, or a hook pointer); an `h`{data-form=form.roleLetter.adverb} part is a quality of the event.", name: "landmark-is-thing" },
      ],
      accept: [{ text: "dwuhowurol vayebel.", teach: true }, "dwohowurol vayebel.", "dwahowurol vayebel."],
      reject: [],
    },
    {
      id: "role.part.adjective",
      idKey: "xFamily:role",
      shape: "word",
      summary: "state g",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: [
        { anchor: "role-parts.md#content-of-the-event", quote: "Write the same role-word shape, and put a part consonant for that quality after the reach vowel." },
        { anchor: "role-parts.md#content-of-the-event", quote: "Six of the parts build a compound on a stem, as `h` does in `dwuhowurol`: `dwuguguyol` is *how cooked it is*, `dwuthowurol` *a reason to walk*, `dwuwowurol` *the amount of walking*, `dwuyowurol` *a remark about walking*, and `dwuxowurol` *what comes of walking*." },
      ],
      accept: ["dwuguguyol vayebel.", { text: "dwuguguyol", teach: true }],
      reject: [],
    },
    {
      id: "role.part.stance",
      idKey: "xFamily:role",
      shape: "word",
      summary: "stance th",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: [
        { anchor: "role-parts.md#content-of-the-event", quote: "Write the same role-word shape, and put a part consonant for that quality after the reach vowel." },
        { anchor: "role-parts.md#content-of-the-event", quote: "Six of the parts build a compound on a stem, as `h` does in `dwuhowurol`: `dwuguguyol` is *how cooked it is*, `dwuthowurol` *a reason to walk*, `dwuwowurol` *the amount of walking*, `dwuyowurol` *a remark about walking*, and `dwuxowurol` *what comes of walking*." },
      ],
      accept: ["dwuthowurol vayebel.", { text: "dwuthowurol", teach: true }],
      reject: [],
    },
    {
      id: "role.part.nextDescriber",
      idKey: "xFamily:role",
      shape: "word",
      summary: "extent w",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: [
        { anchor: "role-parts.md#content-of-the-event", quote: "Write the same role-word shape, and put a part consonant for that quality after the reach vowel." },
        { anchor: "role-parts.md#content-of-the-event", quote: "Six of the parts build a compound on a stem, as `h` does in `dwuhowurol`: `dwuguguyol` is *how cooked it is*, `dwuthowurol` *a reason to walk*, `dwuwowurol` *the amount of walking*, `dwuyowurol` *a remark about walking*, and `dwuxowurol` *what comes of walking*." },
      ],
      accept: ["dwuwowurol vayebel.", { text: "dwuwowurol", teach: true }],
      reject: [],
    },
    {
      id: "role.part.act",
      idKey: "xFamily:role",
      shape: "word",
      summary: "speech move y",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: [
        { anchor: "role-parts.md#content-of-the-event", quote: "Write the same role-word shape, and put a part consonant for that quality after the reach vowel." },
        { anchor: "role-parts.md#content-of-the-event", quote: "Six of the parts build a compound on a stem, as `h` does in `dwuhowurol`: `dwuguguyol` is *how cooked it is*, `dwuthowurol` *a reason to walk*, `dwuwowurol` *the amount of walking*, `dwuyowurol` *a remark about walking*, and `dwuxowurol` *what comes of walking*." },
      ],
      accept: ["dwuyowurol vayebel.", { text: "dwuyowurol", teach: true }],
      reject: [],
    },
    {
      id: "role.part.joiner",
      idKey: "xFamily:role",
      shape: "word",
      summary: "outcome x",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "role" }],
      status: "allowed",
      cite: [
        { anchor: "role-parts.md#content-of-the-event", quote: "Write the same role-word shape, and put a part consonant for that quality after the reach vowel." },
        { anchor: "role-parts.md#content-of-the-event", quote: "Six of the parts build a compound on a stem, as `h` does in `dwuhowurol`: `dwuguguyol` is *how cooked it is*, `dwuthowurol` *a reason to walk*, `dwuwowurol` *the amount of walking*, `dwuyowurol` *a remark about walking*, and `dwuxowurol` *what comes of walking*." },
      ],
      accept: ["dwuxowurol vayebel.", { text: "dwuxowurol", teach: true }],
      reject: [],
    },
    // ---- the content parts on a role pointer: the latest matching event (what each reads is `bindContentPointer`, resolve.ts) ----
    {
      id: "pointer.part.adverb",
      idKey: "xFamily:pointer",
      shape: "word",
      summary: "pointer to the manner",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "pointer" }],
      solve: {
        fn: "Translator.term",
        table: {
          row: 97,
          title: "A quality of an event: its own manner, state, reason or extent",
          keys: "`anaphor:pointer` (link) with `names` `part`, on a quality part (`dwuher`, `dwuger`, `dwuther`, `dwuwer`)",
          anchors: "`role-parts.md#content-of-the-event`",
          program: "The role's term is the quality, `filled(E, P)` as in row 96, with the reach vowel after it for any but `u` (`zazozon veruvol. zahelan dwuger vayebel.`: `ayebe(z(ahela),d(filled(\"t:0.0\",g)))`). A `g` pointer is bound to the participant whose state it is, and `E` is the event that participant is in. So the state is never the person, nor the way the event. A pointer to a word the clause has (`dwuher` after `hadurom`) is that word. Another one, on `-l` (`dwuhel` *another way*), is a constant of its own, `pro(E, Word)`, which nothing else fits",
        },
      },
      truth: [
        { says: "{A} {P}. {B} dwuher {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { fact: "toManner", from: { does: "P", who: "A" }, claim: { does: "Q", who: "B" } }, { open: { does: "Q", who: "B", to: "A" } }] }, cite: { anchor: "role-parts.md#content-of-the-event", quote: "If that clause named no manner word, `dwuher` is the event's own manner: how walking went, unnamed." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "role-parts.md#content-of-the-event", quote: "Pointers drop the stem and read the latest matching event, as [role pointers](/pronouns#role-pointers) do for people:" },
        { anchor: "role-parts.md#content-of-the-event", quote: "If that clause named no manner word, `dwuher` is the event's own manner: how walking went, unnamed." },
      ],
      agentText: [
        { anchor: "role-parts.md#content-of-the-event", says: "A pointer drops the stem and reads the latest matching event: `zazozon vowurol hadurom. zahelan dwuher vayebel.` = Ahelan sees the way it was done; `h`{data-form=form.roleLetter.adverb} pointer reads the event's manner, state, reason or extent words on `/h/`; no manner word → the event's own manner, unnamed." },
      ],
      accept: [{ text: "zazozon vowurol hadurom. zahelan dwuher vayebel.", teach: true }],
      reject: [],
      // With no manner word the pointer names the event's own manner (the reader's `names` `part`), which is not the event.
      differ: [["zazozon vowurol. zahelan dwuher vayebel.", "zazozon vowurol. zahelan dwuver vayebel."]],
    },
    {
      id: "pointer.part.adjective",
      idKey: "xFamily:pointer",
      shape: "word",
      summary: "pointer to the resulting state",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "pointer" }],
      solve: { fn: "Translator.term" },
      truth: [
        { says: "{A} {P}. {B} dwuger {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { fact: "toState", from: { does: "P", who: "A" }, claim: { does: "Q", who: "B" } }, { open: { does: "Q", who: "B", to: "A" } }] }, cite: { anchor: "role-parts.md#content-of-the-event", quote: "A `g` pointer is the `/d/` participant's state when the event has one, and the `/z/` participant's otherwise." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "role-parts.md#content-of-the-event", quote: "Pointers drop the stem and read the latest matching event, as [role pointers](/pronouns#role-pointers) do for people:" },
        { anchor: "role-parts.md#content-of-the-event", quote: "A `g` pointer is the `/d/` participant's state when the event has one, and the `/z/` participant's otherwise." },
      ],
      agentText: [
        { anchor: "role-parts.md#content-of-the-event", says: "`g`{data-form=form.roleLetter.adjective} pointer = the `/d/` participant's state when the event has one, else the `/z/` participant's." },
      ],
      accept: [{ text: "zazozon dalazun vabuvul. zahelan dwuger vayebel.", teach: true }, { text: "zazozon veruvol. zahelan dwuger vayebel.", teach: true }],
      reject: [],
      // The state is not the participant it is the state of.
      differ: [["zazozon veruvol. zahelan dwuger vayebel.", "zazozon veruvol. zahelan dwuzer vayebel."]],
    },
    {
      id: "pointer.part.stance",
      idKey: "xFamily:pointer",
      shape: "word",
      summary: "pointer to the stance",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "pointer" }],
      solve: { fn: "Translator.term" },
      truth: [
        { says: "{A} {P}. {B} dwuther {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { fact: "toReason", from: { does: "P", who: "A" }, claim: { does: "Q", who: "B" } }, { open: { does: "Q", who: "B", to: "A" } }] }, cite: { anchor: "role-parts.md#content-of-the-event", quote: "With no such word, `dwuther` is still *the reason for it*, with the reason left unnamed." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "role-parts.md#content-of-the-event", quote: "Pointers drop the stem and read the latest matching event, as [role pointers](/pronouns#role-pointers) do for people:" },
        { anchor: "role-parts.md#content-of-the-event", quote: "With no such word, `dwuther` is still *the reason for it*, with the reason left unnamed." },
      ],
      agentText: [
        { anchor: "role-parts.md#content-of-the-event", says: "`th`{data-form=form.roleLetter.stance} pointer reads sake words, feeling roots, causation hinges on `/th/`; with none, still the reason for it." },
      ],
      accept: [{ text: "zazozon vowurol. zahelan dwuther vayebel.", teach: true }],
      reject: [],
      differ: [["zazozon vowurol. zahelan dwuther vayebel.", "zazozon vowurol. zahelan dwuher vayebel."]],
    },
    {
      id: "pointer.part.nextDescriber",
      idKey: "xFamily:pointer",
      shape: "word",
      summary: "pointer to the extent",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "pointer" }],
      solve: { fn: "Translator.term" },
      truth: [
        { says: "{A} {P}. {B} dwuwer {Q}.", truth: { all: [{ does: "P", who: "A" }, { does: "Q", who: "B" }, { fact: "toExtent", from: { does: "P", who: "A" }, claim: { does: "Q", who: "B" } }, { open: { does: "Q", who: "B", to: "A" } }] }, cite: { anchor: "role-parts.md#content-of-the-event", quote: "`w` always reads the event's own extent: a `/w/` word grades the next adjective, never the event, so `dwuwer` is *that much*." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "role-parts.md#content-of-the-event", quote: "Pointers drop the stem and read the latest matching event, as [role pointers](/pronouns#role-pointers) do for people:" },
        { anchor: "role-parts.md#content-of-the-event", quote: "`w` always reads the event's own extent: a `/w/` word grades the next adjective, never the event, so `dwuwer` is *that much*." },
      ],
      agentText: [
        { anchor: "role-parts.md#content-of-the-event", says: "`w`{data-form=form.roleLetter.nextDescriber} pointer = the event's own extent (a `/w/` word grades the next adjective, never the event)." },
      ],
      accept: [{ text: "zazozon vowurol. zahelan dwuwer vayebel.", teach: true }],
      reject: [],
      differ: [["zazozon vowurol. zahelan dwuwer vayebel.", "zazozon vowurol. zahelan dwuher vayebel."]],
    },
    {
      id: "pointer.part.act",
      idKey: "xFamily:pointer",
      shape: "word",
      summary: "pointer to the speech move",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "pointer" }],
      status: "allowed",
      cite: [
        { anchor: "role-parts.md#content-of-the-event", quote: "Pointers drop the stem and read the latest matching event, as [role pointers](/pronouns#role-pointers) do for people:" },
        { anchor: "role-parts.md#content-of-the-event", quote: "A `y` pointer reaches turns, where the other pointers reach events: `dwuyer` is the latest turn, `dwuyar` the one before it, `dwuyor` this very turn, and `dwuyur` whatever was said." },
      ],
      agentText: [
        { anchor: "role-parts.md#content-of-the-event", says: "`y`{data-form=form.roleLetter.act} pointers reach turns: `dwuyer` the latest turn, `dwuyar` the one before it, `dwuyor` this very turn, `dwuyur` whatever was said; a statement with no act word is a turn too (`zazozon vowurol. zahelan dwuyer vayebel.`); `dwuyem` what the saying did." },
      ],
      accept: [
        "yel zazozon vowurol. zahelan dwuyer vayebel.",
        "yel zazozon vowurol. zahelan dwuyem vayebel.",
        { text: "zazozon vowurol. zahelan dwuyer vayebel.", teach: true },
        "zazozon vowurol. zalazun veruvol. zahelan dwuyar vayebel.",
        "zahelan dwuyor vayebel.",
        "zazozon vowurol. zahelan dwuyur vayebel.",
      ],
      reject: [],
      // The turn is not the event it says.
      differ: [["zazozon vowurol. zahelan dwuyer vayebel.", "zazozon vowurol. zahelan dwuver vayebel."]],
    },
    {
      id: "pointer.part.joiner",
      idKey: "xFamily:pointer",
      shape: "word",
      summary: "pointer to the outcome",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "pointer" }],
      status: "allowed",
      cite: [
        { anchor: "role-parts.md#content-of-the-event", quote: "Pointers drop the stem and read the latest matching event, as [role pointers](/pronouns#role-pointers) do for people:" },
        { anchor: "role-parts.md#content-of-the-event", quote: "If the next sentence after an event opened with a [consequence linker](sentence-linkers.md#sentence-linkers) (`xahom` *therefore*, `xahol` *it follows that*), an `x` pointer is that sentence's event:" },
      ],
      agentText: [
        { anchor: "role-parts.md#content-of-the-event", says: "`x`{data-form=form.roleLetter.joiner} pointer = the event of the next sentence when it opened with a consequence linker (`xahom`, `xahol`)." },
      ],
      accept: [{ text: "zazozon vabuvul. xahom zalazun vozumul. zahelan dwuxer vayebel.", teach: true }],
      reject: [],
    },
    {
      id: "pointer.part.verb",
      idKey: "xFamily:pointer",
      shape: "word",
      summary: "pointer to the event",
      slots: [{ set: "parser.WORD_XFAMILY_CONSTRUCTIONS", root: "pointer" }],
      status: "allowed",
      cite: [
        { anchor: "role-parts.md#content-of-the-event", quote: "Pointers drop the stem and read the latest matching event, as [role pointers](/pronouns#role-pointers) do for people:" },
        { anchor: "role-parts.md#content-of-the-event", quote: "`v` has no compound, because the event noun is the stem (`dowurol`), and its pointer `dwuver` is *that event*." },
      ],
      accept: [{ text: "zazozon vowurol. zahelan dwuver vayebel.", teach: true }],
      reject: [],
      // The event pointer names the event itself, as the event noun resumed does.
      same: [["zazozon vowurol. zahelan dwuver vayebel.", "zazozon vowurol. zahelan dowuror vayebel."]],
    },

    // ---- the `a` pointer on `g` and `w` (`enforcePointer`, enforce-binding.ts, chooses the binding and runs these rows) ----
    {
      id: "pointerOtherState",
      shape: "word",
      rejection: "pointerOtherState",
      slots: [{ part: ["adjective"], pointerVowel: ["open"] }],
      slotsList: "rejected",
      status: "allowed",
      message: "a state pointer takes no other vowel (a): no clause names a resulting state for the other to differ from",
      cite: [{ anchor: "role-parts.md#content-of-the-event", quote: "`dwugar` and `dwuwar` are not words: no clause names a resulting state or an amount for *the other* to differ from." }],
      agentText: [
        { anchor: "role-parts.md#content-of-the-event", template: "slots", name: "slots" },
      ],
      accept: ["zazozon dodozel vowurol. zahelan dwuger vayebel.", { text: "zazozon veruvol. zahelan dwuger vayebel.", teach: true }],
      reject: ["zazozon vowurol. zahelan dwugar vayebel."],
    },
    {
      id: "pointerOtherExtent",
      shape: "word",
      rejection: "pointerOtherExtent",
      slots: [{ part: ["nextDescriber"], pointerVowel: ["open"] }],
      slotsList: "rejected",
      status: "allowed",
      message: "an extent pointer takes no other vowel (a): no clause names an amount for the other to differ from",
      cite: [{ anchor: "role-parts.md#content-of-the-event", quote: "`dwugar` and `dwuwar` are not words: no clause names a resulting state or an amount for *the other* to differ from." }],
      agentText: [
        { anchor: "role-parts.md#content-of-the-event", template: "slots", name: "slots" },
      ],
      accept: [{ text: "zazozon vowurol. zahelan dwuwer vayebel.", teach: true }],
      reject: ["zazozon dodozel vowurol. zahelan dwuwar vayebel."],
    },

    // ---- reservations: shapes with no reading yet ----
    {
      id: "reserved.roleNonPart",
      shape: "word",
      noWord: true,
      wordShape: {
        parts: [
          { name: "PoS", set: "form.roleLetter", jobs: ["subject", "object", "extraNoun", "adjective", "adverb"] },
          { name: "w", set: "form.wordMark", jobs: ["roleMarker"] },
          { name: "reach", set: "form.vowelSeries" },
          { choice: [{ seq: [{ name: "nonPart", set: "parser.WORD_ENDING_CONSTRUCTIONS", jobs: ["concrete", "abstract", "named", "resume"] }, { repeat: { name: "vowel", set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }, max: 2 }] }, { seq: [{ name: "part", set: "form.roleLetter" }, { repeat: { name: "vowel", set: "form.letter", jobs: ["openVowel", "frontVowel", "backVowel", "closeVowel"] }, min: 2, max: 2 }] }] },
          { name: "ending", set: "parser.WORD_ENDING_CONSTRUCTIONS", notJobs: ["nameInstance", "standInBack"] },
          { optional: { name: "plural", set: "form.pluralMark" } },
        ],
      },
      status: "closed",
      decision: "design-decisions.md#kind-indefinites",
      advice: "Use a part consonant: `z` `d` `b` `h` `g` `th` `w` `y` `x` `v`.",
      cite: { anchor: "role-parts.md#content-of-the-event", quote: "Watch the part consonant, the letter after the reach vowel." },
      accept: [],
      reject: ["zweyual vowurol.", "zazozon veruvol hweral."],
    },
  ],
  prose: {
    judged: ["role-parts.md"],
    noise: [
      { anchor: "role-parts.md#role-parts", quote: "The sections below cover how far a role holds (its reach vowel), a role word used as an adverb for the role an act is done in, landmarks, which have no role word, and the part consonant that makes a role word name a quality of the event.", why: "the page's overview; each rule is stated in its own section" },
      { anchor: "role-parts.md#places-tools-times", quote: "A role compound names a participant only: the doer, what the event acts on or makes, or the extra `/b/` party.", why: "says what the three participant parts name; the hooked parts are retired on roles/core.ts's rows" },
      { anchor: "role-parts.md#places-tools-times", quote: "A place, tool, or time is a landmark, brought in with an [extra-noun hook](/hooks#extra-noun) (`al blohahal` *in a house*, `aol blanewul` *using a knife*), and it has no role compound.", why: "says a landmark goes on a hook; the hooked parts are retired on roles/core.ts's rows" },
      { anchor: "role-parts.md#places-tools-times", quote: "The pointer is the hook with `-r` and no `/b/` word, and it points back to the landmark already in play:", why: "restates the hook pointer, whose rule (`hookResumeNoun`) is in-clause-hooks.md's" },
      { anchor: "role-parts.md#content-of-the-event", quote: "With no `/d/` participant, the same pointer is Azozon's state:", why: "a condition of the `g` sentence before it, which `pointer.part.adjective` cites" },
    ],
    pending: [],
  },
  summaries: {
    texts: [
    ],
    order: [
      { anchor: "role-parts.md#reach", order: ["role.scope.open (src/grammar/predication/reach.ts)", "reserved.roleReachAfterStem (src/grammar/roles/core.ts)", "role.scope.close (src/grammar/roles/core.ts)", "pointer.share (src/grammar/pronouns/pointers.ts)", "pointer.new (src/grammar/pronouns/pointers.ts)"] },
      { anchor: "role-parts.md#acting-as", order: ["role.actingAs#role-compound-with", "role.actingAs#reach-as-usual", "role.actingAs#other-parts-as", "role.actingAs#near-miss"] },
      { anchor: "role-parts.md#places-tools-times", order: ["reader word.xFamily.role#role-compound-names (src/grammar/roles/core.ts)", "choose word.xFamily.role#kind-of-tool (src/grammar/roles/core.ts)", "choose word.xFamily.role#landmark-clause-named (src/grammar/roles/core.ts)", "choose word.xFamily.role#that-landmark-as (src/grammar/roles/core.ts)", "choose word.xFamily.role#landmark-nobody-named (src/grammar/roles/core.ts)", "choose word.xFamily.role#who-pays-who (src/grammar/roles/core.ts)"] },
      { anchor: "role-parts.md#content-of-the-event", order: ["role.part.adverb#role-word-shape", "roleCompoundEventPart (src/grammar/roles/core.ts)", "pointer.part.adverb", "role.part.adverb#reach-still-applies", "pointer.part.adjective", "pointer.part.nextDescriber", "pointerOtherState#slots", "pointerOtherExtent#slots", "pointer.part.stance", "pointer.part.act", "pointer.part.joiner", "role.part.adverb#landmark-is-thing"] },
    ],
  },
} satisfies GrammarFile;
