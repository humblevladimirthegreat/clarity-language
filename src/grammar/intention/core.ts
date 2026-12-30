// The rows of intention.md, try.md and want-and-decide.md (the intention family): plan, try, want and decide;
// what the engines do today (filled in P2 of grammar-tables-roles-intention).
import type { GrammarFile } from "../types.js";

export const grammar = {
  file: "src/grammar/intention/core.ts",
  families: [
    {
      family: "intention",
      anchor: "intention.md#plan",
      traits: { reach: "clause", order: "text", layer: "claim", owner: "view", doubling: "nest" },
      underForce: { anchor: "want-and-decide.md#whose-intention" },
      holderSeam: { anchor: "want-and-decide.md#whose-intention" },
      self: true,
      // The first entry names `attitude × intention` and `ability × intention`; the second is the hand profile's `text`
      // (`intention × intention`).
      textCites: [
        { cites: [{ anchor: "clause.md#which-covers-which", quote: "When one sentence has two such words, the earlier one covers the later one: it's about the later word and the claim together." }], with: ["attitude", "ability"] },
        { cites: [{ anchor: "intention.md#plan", quote: "Next to another word about the whole sentence, the earlier of the two covers the later ([which word covers which](clause.md#which-covers-which))." }], with: ["intention"] },
      ],
      members: [{ id: "aim", keys: ["overlay:want:stance", "overlay:plan:stance", "overlay:decision:stance"], claims: false, anchor: "evidentiality.md#carry-forward" }],
      // The four forms of `FRAME_KEY_TABLE` (scope.ts), each with its reach and anchor there.
      forms: [
        { key: "overlay:plan:stance", reach: "clause", anchor: "intention.md#plan", inShortReply: "dropped" },
        { key: "overlay:decision:stance", reach: "clause", anchor: "want-and-decide.md#decision-revisability", inShortReply: "dropped" },
        { key: "overlay:attempt:adverb", reach: "clause", anchor: "try.md#trying" },
        { key: "overlay:want:stance", reach: "clause", anchor: "want-and-decide.md#want", inShortReply: "dropped" },
      ],
      boundaryColumn: "outerFrames",
      // No wrap and no composesWith: the solver's intention rows stay code, and a composesWith would change `pairRule`.
    },
  ],
  constructions: [
    // ---- the overlay rows (`lexicon-overlays.csv`, kinds plan, attempt, want and decision) ----
    {
      id: "overlay.plan.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.plan" }],
      hosted: ["laterOffset", "date"],
      eachMember: true,
      memberId: "overlay.{member}.stance",
      reads: { class: "frame:intention", family: "intention", classKey: "overlay:plan:stance", reach: "clause" },
      // The realizer writes it as MAY or a channel, after the roles and before the verb, in the order the words cover each
      // other (`placeStanceWords`, frames-stance.ts).
      prefer: { preferSlot: "late" },
      solve: {
        fn: "wrapOf",
        rules: [{ head: "holds(W(T))", body: ["on(Id)"], kind: "holds" }],
        table: {
          row: 56,
          title: "Your intention: PLAN, WANT or DECISION",
          keys: "`overlay:plan:stance`, `overlay:want:stance`, `overlay:decision:stance` (frame:intention) as the reading's only frame",
          anchors: "`intention.md#plan`, `want-and-decide.md#want`",
          program: "`holds(W(T)) :- on(Id).` and no `holds(T)`: the intention claims no act. `W` is `plan`, `want` or `decision` by the key (`ZONE_INTENTIONS`; `zazozon thagom vowurol.`: `plan(owuro(z(azozo)))`), and the word goes to `Translation.notes`. A question with one is asked inside its wrap (`prepare` in `solve.ts`); with a force word (`yel zawan vowurol thagom.`) it asks the listener's, and stays left. The slot is `translate-holder.ts`'s, the wrap `wrapOf`'s. Beside `uom` and its stance (row 63, `zazozon vowurol uom thebam thagom.`) the intention is written the same way, and the mark against the stance needs the act. Attempt, a second intention, any other frame beside it, a carried holder, and a list claim stay left",
        },
      },
      truth: [
        { says: "{A} {P} thagom.", truth: { fact: "planned", claim: { does: "P", who: "A" } }, cite: { anchor: "intention.md#plan", quote: "The plan stays yours when someone else does the act: `zazozon thagom vowurol` is *I plan for Azozon to walk*." } },
        { says: "{A} {P} thalom.", truth: { fact: "wanted", claim: { does: "P", who: "A" } }, cite: { anchor: "want-and-decide.md#want", quote: "The sentence then says you want the act, not that the act happens." } },
        { says: "{A} {P} thogem.", truth: { fact: "decided", claim: { does: "P", who: "A" } }, cite: { anchor: "want-and-decide.md#decision-revisability", quote: "Like PLAN, it is yours when nothing else is marked, and it does not say the act happens." } },
      ],
      status: "allowed",
      cite: [
        { anchor: "intention.md#plan", quote: "For a plan, that word is **PLAN**: **`thago`** plus an ending, by default **`thagom`**." },
        { anchor: "intention.md#endings-how-much-of-the-plan-is-worked-out", quote: "The ending on PLAN says how fully you have planned it: `-l` for a plan with backups ready, `-m` for the steps, `-r` for the direction only." },
        { anchor: "review.md#beginner-what-changes", quote: "With **`thagor`**, I only intend to swim: the direction, details open." },
        { anchor: "try.md#trying", quote: "[PLAN](/intention#plan-predict) goes before the verb too, but it is a stance: the plan is the speaker's, even when someone else does the act." },
        { anchor: "try.md#fallback", quote: "A fully prepared [PLAN](/intention#plan-predict) (`thagol`) already has backups. To name them, chain the clauses with `xen`, first choice first, and put PLAN on each one:" },
        { anchor: "resume-sense.md#resume-sense", quote: "Some words use `-r` for a meaning of their own instead of a resume, as [`thagor`](/intention) does.", exceptionTo: "word.ending.resume" },
      ],
      agentText: [
        { anchor: "intention.md#plan", says: "PLAN = `thago` + ending as a `/th/` stance word before the ordinary verb: what the speaker means to do, about a later act; it does not claim the act happens.", name: "plan-ending-as" },
        { anchor: "intention.md#plan", says: "Contrast: `zuwen thagom vowurol.` (I plan to walk) vs `zuwen vowurol.` (reported as happening); leave PLAN out when only saying what happens.", name: "contrast-i-plan" },
        { anchor: "intention.md#plan", says: "The plan is the speaker's even when someone else acts: `zazozon thagom vowurol.` = I plan for Azozon to walk; someone else's plan is their view, so say how you know it.", name: "plan-is-speaker" },
        { anchor: "intention.md#plan", says: "Endings = how fully planned, on the settled-to-passing scale: `thagol` (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) atlas, backups ready; `thagom` (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) itinerary, steps laid out (soft default: the middle, the form when unsure, knowing.md#when-unsure); `thagor` (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) sketch, direction only; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} → ordinary name.", name: "endings-how-fully" },
        { anchor: "try.md#trying", says: "Not a stance, no holder, since others can watch an attempt: `zazozon howam vowurol.` = Azozon tries to walk, where PLAN is the speaker's (`zazozon thagom vowurol.` = I plan for Azozon to walk)." },
        { anchor: "try.md#fallback", says: "A fully prepared PLAN (`thagol`) already has backups; to name them, chain the clauses with `xen`, first choice first, PLAN on each: `zuwen thagol vowurol xen zuwen thagol vozuyel xen zuwen thagol vezuvel.` Near misses: plain *or* `xel` has no first choice and no backup (`zazozon howar vowurol xel zazozor vozuyel.`); ability (`zazozon varuyoxal.`) says whether someone can, an attempt makes no claim either way; PLAN = intention before acting, attempt = acting with the outcome open." },
        { anchor: "intention.md#plan", template: "reach", name: "reach" },
      ],
      noTeaching: {
        "resume-sense.md#resume-sense": "names a word whose `-r` is no resume; the plan page shows it",
      },
      accept: [
        "zuwen th{member} vowurol.",
        { text: "zuwen thagor vazuvol.", teach: true },
        { text: "zuwen thagor vowurol.", teach: true },
        { text: "zuwen thagom vowurol.", teach: true },
        { text: "zazozon thagom vowurol.", teach: true },
        { text: "zuwen thagol vowurol xen zuwen thagol vozuyel xen zuwen thagol vezuvel.", teach: true },
      ],
      reject: [],
      differ: [
        ["zuwen th{member} vowurol.", "zuwen th{other} vowurol."],
        ["zuwen thagom thalom vowurol.", "zuwen thalom thagom vowurol."],
      ],
      reader: { says: [
        { anchor: "intention.md#plan", says: "From the speaker, `thagom` is taken as no backups yet (else `thagol`).", name: "from-speaker-is" },
      ] },
      choose: [
        { anchor: "intention.md#plan", name: "default", picks: [{ form: "`thagom`", when: "by default" }] },
      ],
    },
    {
      id: "overlay.attempt.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.attempt" }],
      hosted: [],
      eachMember: true,
      memberId: "overlay.{member}.adverb",
      reads: { class: "frame:intention", family: "intention", classKey: "overlay:attempt:adverb", reach: "clause" },
      // The realizer writes it as MAY or a channel, after the roles and before the verb, in the order the words cover each
      // other (`placeStanceWords`, frames-stance.ts).
      prefer: { preferSlot: "late" },
      status: "allowed",
      cite: [
        { anchor: "try.md#trying", quote: "In Ageben the attempt is the `/h/` word, and `varuyol` is still the only verb." },
        { anchor: "try.md#fallback", quote: "An intention adverb covers only its own clause, so the backup above is a plain *Azozon sings*." },
      ],
      agentText: [
        { anchor: "try.md#trying", says: "attempt = `howa` + ending, an `/h/` word before the ordinary verb: `zazozon howam varuyol.` = Azozon tries to write.", name: "attempt-ending-word" },
        { anchor: "try.md#trying", says: "Says the attempt happens, not whether it works; without it the act itself is reported (`zazozon varuyol.`).", name: "says-attempt-happens" },
        { anchor: "try.md#trying", says: "Intention adverb: about the whole clause; next to another such word, the earlier covers the later (`zazozon thomam howam varuyol.` = Azozon may be trying to write).", name: "intention-adverb-about" },
        { anchor: "try.md#trying", says: "Endings = commitment, on the settled-to-passing scale (knowing.md#settled-to-passing; `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} kept up until the question is settled, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} made right now, as a sample): `howal` committed (keeps trying until it works or is ruled out); `howam` a real go (proper effort, dropped if a fair try fails; the middle, the form when unsure, knowing.md#when-unsure); `howar` trial run (low-stakes probe, failing is useful to know; use it to lower the stakes); `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} → ordinary name.", name: "endings-commitment-on" },
        { anchor: "try.md#fallback", says: "An intention adverb covers only its own clause: the backup is plain unless it takes its own (`zazozon howar vowurol xen zazozor howal vozuyel.` = probe the first, commit to the backup)." },
        { anchor: "try.md#trying", template: "hosted", name: "hosted" },
      ],
      accept: ["zazozon h{member} varuyol.", { text: "zazozon howar vowurol xen zazozor vozuyel.", teach: true }, { text: "zazozon howam varuyol.", teach: true }, { text: "zazozon thomam howam varuyol.", teach: true }],
      reject: [],
      differ: [
        ["zazozon h{member} varuyol.", "zazozon h{other} varuyol."],
        // Without the attempt word the clause reports the act itself; beside MAY, the earlier word covers the later.
        ["zazozon howam varuyol.", "zazozon varuyol."],
        ["zazozon thomam howam varuyol.", "zazozon howam thomam varuyol."],
      ],
    },
    {
      id: "overlay.want.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.want" }],
      hosted: ["offset", "date"],
      eachMember: true,
      memberId: "overlay.{member}.stance",
      reads: { class: "frame:intention", family: "intention", classKey: "overlay:want:stance", reach: "clause" },
      // The realizer writes it as MAY or a channel, after the roles and before the verb, in the order the words cover each
      // other (`placeStanceWords`, frames-stance.ts).
      prefer: { preferSlot: "late" },
      status: "allowed",
      cite: [
        { anchor: "want-and-decide.md#want", quote: "Put **`thalo`** plus an ending on `/th/` before the ordinary verb; this stance word is called **WANT**." },
        { anchor: "review-intermediate.md#intermediate-pick-one", quote: "**`-l`** keeps coming back; **`-m`** holds only through these days." },
        { anchor: "want-and-decide.md#whose-intention", quote: "After a holder, WANT and DECISION are the holder's, just as PLAN is for [someone else's plan](/holder#holder-plans-and-motives)." },
      ],
      agentText: [
        { anchor: "want-and-decide.md#want", says: "WANT = `thalo` + ending as a `/th/` stance word before the ordinary verb: the speaker wants the act; no claim that the act happens.", name: "want-ending-as" },
        { anchor: "want-and-decide.md#want", says: "`zazozon vowurol.` (Azozon walks) vs `zazozon thalom vowurol.` (I want Azozon to walk); own act: `zuwen thalom vowurol.` (I want to walk).", name: "azozon-walks-vs" },
        { anchor: "want-and-decide.md#want", says: "Wanting a person or thing → name the act that would get it, the person or thing in `/d/`: `zuwen thalom dazozon vayebel.` Ending = how long the wanting lasts, the settled-to-passing scale read as duration: `thalol` (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) a want that keeps coming back; `thalom` (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) the middle, *these days*, holds through this stretch of life, the form when unsure (knowing.md#when-unsure); `thalor` (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) a want that will pass, a whim; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} → ordinary proper name.", name: "wanting-person-or" },
        { anchor: "want-and-decide.md#want", says: "Contrast set: `zalazun thalol vozuyel.`, `zalazun thalom vozuyel.`, `zalazun thalor vozuyel.` WANT + PLAN stack, WANT first: `zuwen thalol thagom vowurol.` *Against my wishes* = WANT after the hook `uom`, and then the event is claimed: `zazozon vowurol uom thalom.`; someone else's wishes → a holder between `uom` and WANT.", name: "contrast-set-want" },
        { anchor: "want-and-decide.md#whose-intention", says: "Someone else's *hopes* = holder + WANT: `zalazun theyomazozon thalom vowurol.` *Against their wishes* = `uom`, then the holder word, then the stance: `zalazun vezuvel uom theyomazozon thalom.` Question: bare WANT / PLAN / DECISION asks about the listener's mind, no holder (`yel zawan vowurol thalom.`); a holder in a question asks how the listener can tell what that person has in mind (`yel zazozon vowurol theyomazozon thalom.`); a rhetorical question is the speaker's claim, so its stance stays the speaker's." },
        { anchor: "want-and-decide.md#want", says: "Near misses: `zazozon theguyom vowurol.` (hopefully) = hope about whether a claim turns out true, `thalom` = wanting the act itself; a motive says which sake the act serves, not that it is wanted; SEEKING among a feeling's stacked urges = turning toward someone for comfort, not a plain want.", name: "near-miss" },
      ],
      accept: [
        "zuwen th{member} vowurol.",
        { text: "zazozon thalol vowurol.", teach: true },
        { text: "zazozon thalom vowurol.", teach: true },
        // A wanted person or thing goes in `/d/` of the act that would get it (#want).
        { text: "zuwen thalom dazozon vayebel.", teach: true },
        // One want with each ending, WANT before PLAN, and WANT after `uom` (#want-endings).
        "zalazun thalol vozuyel.",
        "zalazun thalom vozuyel.",
        "zalazun thalor vozuyel.",
        "zuwen thalol thagom vowurol.",
        "zazozon vowurol uom thalom.",
        // Someone else's hopes and wishes: a holder before WANT, after `uom` too (#whose-intention).
        "zalazun theyomazozon thalom vowurol.",
        { text: "zalazun vezuvel uom theyomazozon thalom.", teach: true },
      ],
      reject: [],
      differ: [
        ["zuwen th{member} vowurol.", "zuwen th{other} vowurol."],
        ["zazozon thalom vowurol.", "zazozon vowurol."],
        // After `uom` the holder word comes before the stance; after it, the holder is no longer inside the contrary.
        ["zalazun vezuvel uom theyomazozon thalom.", "zalazun vezuvel uom thalom theyomazozon."],
      ],
    },
    {
      id: "overlay.decision.stance",
      shape: "word",
      slots: [{ roles: ["stance"], set: "overlay.decision" }],
      hosted: [],
      eachMember: true,
      memberId: "overlay.{member}.stance",
      reads: { class: "frame:intention", family: "intention", classKey: "overlay:decision:stance", reach: "clause" },
      // The realizer writes it as MAY or a channel, after the roles and before the verb, in the order the words cover each
      // other (`placeStanceWords`, frames-stance.ts).
      prefer: { preferSlot: "late" },
      status: "allowed",
      cite: [
        { anchor: "want-and-decide.md#decision-revisability", quote: "Its ending says whether the decision is final or only for now, or leaves that unstated, so you can say how open a choice is without changing the verb." },
        { anchor: "review-intermediate.md#intermediate-what-changes", quote: "With **`thoger`**, I have decided to pay only for now." },
      ],
      agentText: [
        { anchor: "want-and-decide.md#decision-revisability", says: "DECISION = `thoge` + ending as a `/th/` stance word before the ordinary verb: the speaker has made a choice; the speaker's when nothing else is marked; no claim that the act happens.", name: "decision-ending-as" },
        { anchor: "want-and-decide.md#decision-revisability", says: "`zuwen thogem vozuyel.` = I've decided to sing.", name: "i-ve-decided" },
        { anchor: "want-and-decide.md#decision-revisability", says: "Ending = how final the decision is, not how long the act lasts; the two ends of the settled-to-passing scale, as changeability on an unmet sake: `thogel` (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) irreversible, *for good*; `thoger` (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) temporary, *for now*; `thogem` (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) leaves how final unstated, the form when unsure whether it is final (knowing.md#when-unsure); from the speaker it suggests the decision can still change (else `thogel`), an implicature like *no backups yet* on the speaker's own PLAN, not a claim; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} → ordinary name.", name: "ending-how-final" },
        { anchor: "want-and-decide.md#decision-revisability", says: "Contrast: `zuwen thogel vozuyel.` vs `zuwen thoger vozuyel.` Stacked, the earlier covers the later (clause#which-covers-which); the usual order is WANT, PLAN, DECISION: `zuwen thagom thogel vowurol.`, `zuwen thalol thagom thogel vowurol.`; turned around, they still read in the order said: `zuwen thogel thagom vowurol.` = I've firmly decided to plan to walk, `zuwen thagom thalom vowurol.` = I plan to want to walk; PLAN and DECISION endings both run `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} most settled → `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} most passing: `zuwen thagor thoger vowurol.` *Against my decision* = DECISION after the hook `uom`: `zazozon vowurol uom thogem.`, `zuwen vowurol uom thogel.`", name: "contrast-vs-stacked" },
        { anchor: "want-and-decide.md#whose-intention", says: "Near miss: requirement `zazozon vowurol hwuvom blalazun.` (Alazun requires Azozon to walk) = a demand on Azozon, who owes the walk, vs `zazozon thogem vowurol.` (I've decided that Azozon walks) = the speaker chose how things go, nothing asked of Azozon.", name: "near-miss" },
      ],
      accept: [
        "zuwen th{member} vowurol.",
        { text: "zuwen thogel varal.", teach: true },
        { text: "zuwen thogem vozuyel.", teach: true },
        // The two ends; stacked with WANT and PLAN in either order; after `uom` (#endings-changeability).
        "zuwen thogel vozuyel.",
        "zuwen thoger vozuyel.",
        "zuwen thagom thogel vowurol.",
        "zuwen thalol thagom thogel vowurol.",
        "zuwen thogel thagom vowurol.",
        "zuwen thagor thoger vowurol.",
        "zazozon vowurol uom thogem.",
        "zuwen vowurol uom thogel.",
      ],
      reject: [],
      differ: [
        ["zuwen th{member} vowurol.", "zuwen th{other} vowurol."],
        // The earlier covers the later: a plan you decided on, or a decision to plan.
        ["zuwen thagom thogel vowurol.", "zuwen thogel thagom vowurol."],
      ],
    },

    // ---- reservation (§ Role-letter structure) ----
    {
      // `/h/` on the map root and the check root (`CLOSED.map`, `CLOSED.check`, closed-roots.ts), any ending but `-n`
      // (`hagon` and `hogen` are names). One slot per root: a slot names one root.
      id: "retiredIntentionRoot",
      shape: "word",
      retired: true,
      status: "closed",
      decision: "D-48",
      advice: "PLAN and DECISION are `/th/` stances: `thagom`, `thogem` (`zazozon thagom vowurol.`); someone else's goes through a holder.",
      cite: [
        { anchor: "intention.md#plan", quote: "Except in a name, don't put the map root on `/h/`, as if *plan* were an adverb like *hastily*: a plan is in a mind, so PLAN is always a `/th/` stance." },
      ],
      agentText: [
        { anchor: "intention.md#plan", says: "In a question PLAN asks the listener's plan: `yel zawan vowurol thagom.` The map root never goes on `/h/` (no PLAN adverb): a plan is in a mind, so PLAN is always a `/th/` stance; someone else's plan comes later, through a word naming whose view it is." },
      ],
      accept: [{ text: "zazozon thagom vowurol.", teach: true }, "zazozon thogem vowurol.", "zazozon hagon vowurol.", "zazozon hogen vowurol."],
      reject: [
        { text: "zazozon hagom vowurol.", rejection: "retiredIntentionRoot" },
        { text: "zazozon hogem vowurol.", rejection: "retiredIntentionRoot" },
        { text: "zazozon hagol vowurol.", rejection: "retiredIntentionRoot" },
        { text: "zazozon hagor vowurol.", rejection: "retiredIntentionRoot" },
        { text: "zazozon hogel vowurol.", rejection: "retiredIntentionRoot" },
        { text: "zazozon hoger vowurol.", rejection: "retiredIntentionRoot" },
      ],
    },
  ],
  pairExceptions: [
    {
      // A command or a question over WANT, PLAN or DECISION: `noRow` as found (`pairRule`, translate-pairs.ts: neither
      // frame lists the other in `composesWith`). Reading: `yel zawan vowurol thalom.` → `edge:force > overlay:want:stance`.
      over: "force",
      under: "intention",
      rules: "noRow",
      cite: { anchor: "want-and-decide.md#whose-intention", quote: "In a question, a bare WANT, PLAN, or DECISION asks about the listener's mind, with no holder." },
    },
  ],
  prose: {
    judged: ["intention.md", "try.md", "want-and-decide.md"],
    noise: [
      { anchor: "intention.md#plan", quote: "Leave PLAN out when you are only saying what happens.", why: "usage advice; no form is ruled out" },
      { anchor: "intention.md#endings-how-much-of-the-plan-is-worked-out", quote: "No level is better: match the detail to the plan, and a sketch is often all a small or early plan needs.", why: "usage advice; no form is ruled out" },
      { anchor: "intention.md#endings-how-much-of-the-plan-is-worked-out", quote: "You know how far your own plan is worked out, so a listener takes `thagom` from you to mean you have no backups yet: if you had them, you would have said `thagol`.", why: "what a listener infers from the ending; no form is ruled out" },
      { anchor: "intention.md#beginner-pick-one", quote: "**-r** is a sketch, only the direction; **-l** would claim backups are ready.", why: "a practice answer's explanation; no form is ruled out" },
      { anchor: "try.md#try-sitting", quote: "A clause join then adds a backup that is used only if the attempt fails.", why: "the page's introduction to a reading of `xen`; no form is ruled out" },
      { anchor: "try.md#trying", quote: "An attempt is something others can watch, so it isn't a stance and needs no holder (no one named whose view it gives).", why: "why the attempt is on `/h/`; `zazozon thowam varuyol.` is another word (th-experiment), not a form ruled out" },
      { anchor: "try.md#fallback", quote: "As with any `xen`, the backup applies only if the attempt before it fails, so exactly one of them holds.", why: "the reading of the join `xen` (joins family); no form is ruled out" },
      { anchor: "try.md#fallback", quote: "**Compare with:** [ability](/can-and-cant#ability) says whether someone *can* do something, as in `zazozon varuyoxal.` (*Azozon can write*); an attempt makes no claim either way. [PLAN](/intention#plan-predict) is intention before acting, and an attempt is acting with the outcome open.", why: "a comparison with ability; no form is ruled out" },
      { anchor: "try.md#fallback", quote: "**Not the same job as:** plain *or*, `xel` ([clause joins](/joins#clause-joins)), which has no first choice and no backup.", why: "a comparison with `xel`; no form is ruled out" },
      { anchor: "try.md#intermediate-pick-one", quote: "**-l** commits to the attempt; **-r** is only a trial run.", why: "a practice answer's explanation; no form is ruled out" },
      { anchor: "want-and-decide.md#want-endings", quote: "After `uom`, the stance word says what the event goes against and no longer applies to the claim.", why: "the reading of `uom` (the contrary family, residue/contrary.ts); no form is ruled out here" },
      { anchor: "want-and-decide.md#decision-revisability", quote: "DECISION says how readily you may change a choice, and it carries no time.", why: "the reading of DECISION; the `/b/` it rules out is the next sentence, backed by `hostedJob`" },
      { anchor: "want-and-decide.md#decision-revisability", quote: "`zuwen vowurol hwuzal.` is *I promise to walk*, which others can hold you to; `zuwen thogel vowurol.` is *I've decided for good to walk*, a choice only you can see.", why: "a comparison of two readings; no form is ruled out" },
      { anchor: "want-and-decide.md#endings-changeability", quote: "Use `-m` when you don't know whether the decision is final ([when unsure](/knowing#when-unsure)).", why: "when to pick the `-m` ending (knowing.md#when-unsure); no form is ruled out" },
      { anchor: "want-and-decide.md#endings-changeability", quote: "This is a hint, not a claim, like *no backups yet* on your own [PLAN](/intention#plan-predict).", why: "what a listener infers from the ending; no form is ruled out" },
      { anchor: "want-and-decide.md#whose-intention", quote: "In a question, a bare WANT, PLAN, or DECISION asks about the listener's mind, with no holder.", why: "a reading of a question over an intention word, named by the `force × intention` pair exception (which runs nothing); no form is ruled out" },
      { anchor: "want-and-decide.md#whose-intention", quote: "`zazozon thogem vowurol.` (*I've decided that Azozon walks*) says only that you chose how things go, the way a coach decides who plays, with nothing asked of Azozon.", why: "a reading; no form is ruled out" },
    ],
    pending: [],
  },
  claimedPages: ["intention.md", "try.md", "want-and-decide.md"],
  claims: [
    { cite: { anchor: "intention.md#plan", quote: "Take `thagom` out, and the same words report the walk as happening:" }, worksIn: "zuwen thagom ….", soWorksIn: "zuwen ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "intention.md#plan", quote: "Take `thagom` out, and the same words report the walk as happening:" }, given: "zuwen thagom ….", notFollows: "zuwen ….", answer: "unknown", yesFrom: "zuwen ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "intention.md#plan", quote: "Except in a name, don't put the map root on `/h/`, as if *plan* were an adverb like *hastily*: a plan is in a mind, so PLAN is always a `/th/` stance." }, refused: "zazozon h… vowurol.", by: "retiredIntentionRoot", fill: [{ group: "contentWord", as: "bare", only: [{ said: "the map root", root: "ago", notEndings: ["named"], plural: false }] }] },
    { cite: { anchor: "intention.md#plan", quote: "Except in a name, don't put the map root on `/h/`, as if *plan* were an adverb like *hastily*: a plan is in a mind, so PLAN is always a `/th/` stance." }, works: "zazozon … vowurol.", fill: [{ roles: ["adverb"], root: "aduro", endings: ["abstract"], plural: false }] },
    { cite: { anchor: "intention.md#plan", quote: "Except in a name, don't put the map root on `/h/`, as if *plan* were an adverb like *hastily*: a plan is in a mind, so PLAN is always a `/th/` stance." }, works: "zazozon … vowurol.", fill: [{ group: "plan" }] },
    { cite: { anchor: "intention.md#plan", quote: "Except in a name, don't put the map root on `/h/`, as if *plan* were an adverb like *hastily*: a plan is in a mind, so PLAN is always a `/th/` stance." }, untestable: "That a plan is in a mind: it is the reason for the rule, and no tool reads it." },
    { cite: { anchor: "intention.md#plan", quote: "Except in a name, don't put the map root on `/h/`, as if *plan* were an adverb like *hastily*: a plan is in a mind, so PLAN is always a `/th/` stance." }, works: "zazozon … vowurol.", fill: [{ roles: ["adverb"], root: "ago", endings: ["named"], plural: false }] },
    { cite: { anchor: "intention.md#plan", quote: "Except in a name, don't put the map root on `/h/`, as if *plan* were an adverb like *hastily*: a plan is in a mind, so PLAN is always a `/th/` stance." }, untestable: "The map root on `/h/` with `-x`, which the first claim leaves out: no `/h/` word takes `-x`." },
    { cite: { anchor: "intention.md#endings-how-much-of-the-plan-is-worked-out", quote: "The ending on PLAN says how fully you have planned it: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} for a plan with backups ready, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} for the steps, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} for the direction only." }, works: "zuwen … vowurol.", fill: [{ group: "plan" }] },
    { cite: { anchor: "intention.md#endings-how-much-of-the-plan-is-worked-out", quote: "The ending on PLAN says how fully you have planned it: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} for a plan with backups ready, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} for the steps, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} for the direction only." }, given: "zuwen … vowurol.", notFollows: "zuwen thagol vowurol.", answer: "unknown", yesFrom: "zuwen thagol vowurol.", fill: [{ group: "plan", only: [{ said: "`-m` for the steps", endings: ["abstract"] }] }, { group: "plan", only: [{ said: "`-r` for the direction only", endings: ["resume"] }] }] },
    { cite: { anchor: "intention.md#endings-how-much-of-the-plan-is-worked-out", quote: "The ending on PLAN says how fully you have planned it: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} for a plan with backups ready, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} for the steps, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} for the direction only." }, given: "zuwen … vowurol.", notFollows: "zuwen thagor vowurol.", answer: "unknown", yesFrom: "zuwen thagor vowurol.", fill: [{ group: "plan", only: [{ said: "`-l` for a plan with backups ready", endings: ["concrete"] }] }, { group: "plan", only: [{ said: "`-m` for the steps", endings: ["abstract"] }] }] },
    { cite: { anchor: "intention.md#endings-how-much-of-the-plan-is-worked-out", quote: "The ending on PLAN says how fully you have planned it: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} for a plan with backups ready, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} for the steps, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} for the direction only." }, given: "zuwen … vowurol.", notFollows: "zuwen thagom vowurol.", answer: "unknown", yesFrom: "zuwen thagom vowurol.", fill: [{ group: "plan", only: [{ said: "`-r` for the direction only", endings: ["resume"] }] }] },
    { cite: { anchor: "intention.md#endings-how-much-of-the-plan-is-worked-out", quote: "The ending on PLAN says how fully you have planned it: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} for a plan with backups ready, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} for the steps, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} for the direction only." }, untestable: "That `-l` says the backups are ready, `-m` the steps and `-r` the direction: no question of the solver asks what a plan has worked out. Whether a plan with its backups ready also has its steps laid out (`thagol`, then `thagom`), the sentence does not say." },
    { cite: { anchor: "try.md#trying", quote: "Take `howam` out, and the same words report the writing itself:" }, worksIn: "zazozon howam ….", soWorksIn: "zazozon ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "try.md#trying", quote: "Take `howam` out, and the same words report the writing itself:" }, untestable: "That the longer sentence does not report the writing as done: the solver has no reading of a try yet, and leaves the sentence out." },
    { cite: { anchor: "try.md#trying", quote: "In Ageben the attempt is the `/h/` word, and `varuyol` is still the only verb." }, works: "zazozon … varuyol.", fill: [{ roles: ["adverb"], root: "owa", endings: ["concrete"], plural: false }, { roles: ["adverb"], root: "owa", endings: ["abstract"], plural: false }, { roles: ["adverb"], root: "owa", endings: ["resume"], plural: false }] },
    { cite: { anchor: "try.md#trying", quote: "In Ageben the attempt is the `/h/` word, and `varuyol` is still the only verb." }, refused: "zazozon … varuyol.", by: "joinlessRun", fill: [{ group: "contentWord", as: "verb", only: [{ said: "the attempt", root: "owa", plural: false }] }] },
    { cite: { anchor: "try.md#trying", quote: "In Ageben the attempt is the `/h/` word, and `varuyol` is still the only verb." }, refused: "zazozon howam … varuyol.", by: "joinlessRun", fill: [{ group: "verb" }] },
    { cite: { anchor: "try.md#trying", quote: "In Ageben the attempt is the `/h/` word, and `varuyol` is still the only verb." }, refused: "zazozon howam varuyol ….", by: "joinlessRun", fill: [{ group: "verb" }] },
    { cite: { anchor: "try.md#trying", quote: "In Ageben the attempt is the `/h/` word, and `varuyol` is still the only verb." }, untestable: "That the root says no try under another letter: the parser takes `zazozon thowam varuyol.` as well, with the root's own meaning, and no question of the solver asks which meaning a word has." },
    { cite: { anchor: "try.md#trying", quote: "In Ageben the attempt is the `/h/` word, and `varuyol` is still the only verb." }, untestable: "That the `/h/` word makes the writing a try, and that `varuyol` says what is tried: the solver has no reading of a try yet, and leaves the sentence out." },
    { cite: { anchor: "try.md#fallback", quote: "To name them, chain the clauses with `xen`, first choice first, and put PLAN on each one:" }, works: "zuwen … vowurol xen zuwen … vozuyel.", fill: [{ group: "plan" }] },
    { cite: { anchor: "try.md#fallback", quote: "To name them, chain the clauses with `xen`, first choice first, and put PLAN on each one:" }, works: "zuwen … vowurol xen zuwen … vozuyel xen zuwen … vezuvel.", fill: [{ group: "plan" }] },
    { cite: { anchor: "try.md#fallback", quote: "To name them, chain the clauses with `xen`, first choice first, and put PLAN on each one:" }, works: "zuwen thagol … xen zuwen thagol vozuyel xen zuwen thagol vezuvel.", fill: [{ group: "verb" }] },
    { cite: { anchor: "try.md#fallback", quote: "To name them, chain the clauses with `xen`, first choice first, and put PLAN on each one:" }, works: "zuwen thagol vowurol xen zuwen thagol … xen zuwen thagol vezuvel.", fill: [{ group: "verb" }] },
    { cite: { anchor: "try.md#fallback", quote: "To name them, chain the clauses with `xen`, first choice first, and put PLAN on each one:" }, works: "zuwen thagol vowurol xen zuwen thagol vozuyel xen zuwen thagol ….", fill: [{ group: "verb" }] },
    { cite: { anchor: "try.md#fallback", quote: "To name them, chain the clauses with `xen`, first choice first, and put PLAN on each one:" }, refused: "zuwen thagol vowurol. … zuwen thagol vozuyel.", by: "choiceJoinOpens", fill: [{ roles: ["joiner"], set: "parser.JOIN_SERIES", root: "orExactlyOne", endings: ["named"], plural: false }] },
    { cite: { anchor: "try.md#fallback", quote: "To name them, chain the clauses with `xen`, first choice first, and put PLAN on each one:" }, untestable: "That the first clause is the first choice, that each later one is a backup for the one before it, and that PLAN on each clause makes the backups part of the plan: the solver can't yet read clauses joined with `xen`, and the parser takes a backup with no PLAN too, as a plain claim." },
    { cite: { anchor: "review.md#beginner-what-changes", quote: "With **`thagor`**, I only intend to swim: the direction, details open." }, works: "zuwen … vazuvol.", fill: [{ group: "plan", only: [{ endings: ["resume"] }] }] },
    { cite: { anchor: "review.md#beginner-what-changes", quote: "With **`thagor`**, I only intend to swim: the direction, details open." }, given: "zuwen … vazuvol.", notFollows: "zuwen vazuvol.", answer: "unknown", yesFrom: "zuwen vazuvol.", fill: [{ group: "plan", only: [{ endings: ["resume"] }] }] },
    { cite: { anchor: "review.md#beginner-what-changes", quote: "With **`thagor`**, I only intend to swim: the direction, details open." }, given: "zuwen … vazuvol.", notFollows: "zuwen thagol vazuvol.", answer: "unknown", yesFrom: "zuwen thagol vazuvol.", fill: [{ group: "plan", only: [{ endings: ["resume"] }] }] },
    { cite: { anchor: "review.md#beginner-what-changes", quote: "With **`thagor`**, I only intend to swim: the direction, details open." }, given: "zuwen … vazuvol.", notFollows: "zuwen thagom vazuvol.", answer: "unknown", yesFrom: "zuwen thagom vazuvol.", fill: [{ group: "plan", only: [{ endings: ["resume"] }] }] },
    { cite: { anchor: "review.md#beginner-what-changes", quote: "With **`thagor`**, I only intend to swim: the direction, details open." }, untestable: "That the speaker does intend to swim, and that the direction is set: no question of the solver asks for an intention in other words than the plan word's own, or how far it is worked out." },
    { cite: { anchor: "want-and-decide.md#want", quote: "Like any `/th/` word with nothing else marked, the want is yours, the speaker's, and that holds here even though Azozon does the walking." }, works: "zazozon … vowurol.", fill: [{ group: "want" }] },
    { cite: { anchor: "want-and-decide.md#want", quote: "Like any `/th/` word with nothing else marked, the want is yours, the speaker's, and that holds here even though Azozon does the walking." }, works: "zazozon … vowurol.", fill: [{ group: "thWord" }], leftOut: ["stackedJoinResume", "asOfIntroduceBound", "asOfResumeUnbound", "numberResumeUnbound", "resumeSenseName", "missingLandmark"] },
    { cite: { anchor: "want-and-decide.md#want", quote: "Like any `/th/` word with nothing else marked, the want is yours, the speaker's, and that holds here even though Azozon does the walking." }, untestable: "Whose the want is: no question of the solver asks it." },
    { cite: { anchor: "want-and-decide.md#endings-changeability", quote: "PLAN and DECISION endings run the same way, from `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the most settled to `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} the most passing." }, works: "zuwen … vowurol.", fill: [{ group: "plan" }, { group: "decision" }] },
    { cite: { anchor: "want-and-decide.md#endings-changeability", quote: "PLAN and DECISION endings run the same way, from `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} the most settled to `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} the most passing." }, untestable: "Which ending is the more settled: no question of the solver asks how settled a plan is." },
    { cite: { anchor: "want-and-decide.md#decision-revisability", quote: "Because it carries no time, DECISION takes no `/b/`, not even a time offset." }, refused: "zazozon … vowurol.", by: "hostedJob", fill: [[{ group: "decision" }, { group: "landmark" }]], leftOut: ["standInHost"] },
    { cite: { anchor: "want-and-decide.md#decision-revisability", quote: "Because it carries no time, DECISION takes no `/b/`, not even a time offset." }, refused: "zazozon … blugorum grugel vowurol.", by: "hostedJob", fill: [{ group: "decision" }] },
    { cite: { anchor: "want-and-decide.md#decision-revisability", quote: "Because it carries no time, DECISION takes no `/b/`, not even a time offset." }, refused: "zazozon … blugorum gragel vowurol.", by: "hostedJob", fill: [{ group: "decision" }] },
    { cite: { anchor: "want-and-decide.md#decision-revisability", quote: "Because it carries no time, DECISION takes no `/b/`, not even a time offset." }, refused: "zazozon … bl_#22,7 vowurol.", by: "hostedJob", fill: [{ group: "decision" }] },
    { cite: { anchor: "want-and-decide.md#decision-revisability", quote: "Because it carries no time, DECISION takes no `/b/`, not even a time offset." }, works: "zazozon … vowurol.", fill: [{ group: "decision" }] },
    { cite: { anchor: "want-and-decide.md#decision-revisability", quote: "Because it carries no time, DECISION takes no `/b/`, not even a time offset." }, untestable: "That DECISION carries no time: no question of the solver asks when a choice was made." },
  ],
  summaries: {
    texts: [
      { anchor: "intention.md#plan", says: "No level is better: match the detail to the plan.", name: "no-level-is", kind: "noise", about: "remark", why: "usage advice; no form is ruled out" },
      { anchor: "try.md#trying", says: "As a plain noun the root keeps its meaning (`zowal` a tube).", kind: "noise", about: "lexicon", why: "a gloss of the root's own lexicon sense (`owa`, tube); the attempt reading needs `/h/` (the overlay row's slot), and no form is ruled out" },
      { anchor: "want-and-decide.md#decision-revisability", says: "As a plain noun or verb the root keeps its own meaning (`zogel` a checkmark, `vogel` to check / tick).", kind: "noise", about: "lexicon", why: "a gloss of the root's own lexicon sense (`oge`, check); the DECISION reading needs `/th/` (the overlay row's slot), and no form is ruled out" },
    ],
    order: [
      { anchor: "intention.md#plan", order: ["overlay.plan.stance#plan-ending-as", "choose overlay.plan.stance#default", "overlay.plan.stance#contrast-i-plan", "joinlessRun (src/grammar/joins/lists.ts)", "overlay.plan.stance#plan-is-speaker", "retiredIntentionRoot", "overlay.plan.stance#reach", "overlay.plan.stance#endings-how-fully", "noise#no-level-is", "reader overlay.plan.stance#from-speaker-is"] },
      { anchor: "try.md#trying", order: ["overlay.attempt.adverb#attempt-ending-word", "overlay.attempt.adverb#says-attempt-happens", "overlay.attempt.adverb#intention-adverb-about", "overlay.plan.stance", "joinlessRun (src/grammar/joins/lists.ts)", "noise", "overlay.attempt.adverb#endings-commitment-on", "overlay.attempt.adverb#hosted"] },
      { anchor: "try.md#fallback", order: ["sentence.clause.midJoin (src/grammar/joins/clauses.ts)", "overlay.attempt.adverb", "overlay.plan.stance"] },
      { anchor: "want-and-decide.md#want", order: ["overlay.want.stance#want-ending-as", "overlay.want.stance#azozon-walks-vs", "hostedJob (src/grammar/knowing/core.ts)", "overlay.want.stance#wanting-person-or", "overlay.want.stance#contrast-set-want", "overlay.want.stance#near-miss"] },
      { anchor: "want-and-decide.md#decision-revisability", order: ["overlay.decision.stance#decision-ending-as", "overlay.decision.stance#i-ve-decided", "noise", "hostedJob (src/grammar/knowing/core.ts)", "overlay.decision.stance#ending-how-final", "overlay.decision.stance#contrast-vs-stacked"] },
      { anchor: "want-and-decide.md#whose-intention", order: ["hostedJob#bare-want-decision (src/grammar/knowing/core.ts)", "hostedJob#someone-else-s (src/grammar/knowing/core.ts)", "overlay.want.stance", "hostedJob#we-stance-alone (src/grammar/knowing/core.ts)", "overlay.decision.stance#near-miss", "hostedJob#count-or-label (src/grammar/knowing/core.ts)"] },
    ],
  },
} satisfies GrammarFile;
