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
        { cites: [{ anchor: "intention.md#plan", quote: "Next to another word about the whole sentence, the earlier of the two covers the later" }], with: ["intention"] },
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
      status: "allowed",
      cite: [
        { anchor: "intention.md#plan", quote: "For a plan, that word is **PLAN**: **`thago`** plus an ending, by default **`thagom`**." },
        { anchor: "intention.md#endings-how-much-of-the-plan-is-worked-out", quote: "The ending on PLAN says how fully you have planned it: `-l` for a plan with backups ready, `-m` for the steps, `-r` for the direction only." },
        { anchor: "review.md#beginner-what-changes", quote: "With **`thagor`**, I only intend to swim: the direction, details open." },
        { anchor: "try.md#trying", quote: "[PLAN](/intention#plan-predict) goes before the verb too, but it is a stance: the plan is the speaker's, even when someone else does the act." },
        { anchor: "try.md#fallback", quote: "A fully prepared [PLAN](/intention#plan-predict) (`thagol`) already has backups. To name them, chain the clauses with `xen`, first choice first, and put PLAN on each one:" },
      ],
      agentText: [
        { anchor: "intention.md#plan", says: "PLAN = `thago` + ending as a `/th/` stance word before the ordinary verb: what the speaker means to do, about a later act; it does not claim the act happens.", name: "plan-ending-as" },
        { anchor: "intention.md#plan", says: "Contrast: `zuwen thagom vowurol.` (I plan to walk) vs `zuwen vowurol.` (reported as happening); leave PLAN out when only saying what happens.", name: "contrast-i-plan" },
        { anchor: "intention.md#plan", says: "The plan is the speaker's even when someone else acts: `zazozon thagom vowurol.` = I plan for Azozon to walk; someone else's plan is their view, so say how you know it.", name: "plan-is-speaker" },
        { anchor: "intention.md#plan", says: "Whole-sentence scope: next to another whole-sentence word, the earlier covers the later.", name: "whole-sentence-scope" },
        { anchor: "intention.md#plan", says: "Endings = how fully planned, on the settled-to-passing scale: `thagol` (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) atlas, backups ready; `thagom` (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) itinerary, steps laid out (soft default: the middle, the form when unsure, knowing.md#when-unsure); `thagor` (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) sketch, direction only; `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} → ordinary name.", name: "endings-how-fully" },
        { anchor: "try.md#trying", says: "Not a stance, no holder, since others can watch an attempt: `zazozon howam vowurol.` = Azozon tries to walk, where PLAN is the speaker's (`zazozon thagom vowurol.` = I plan for Azozon to walk)." },
        { anchor: "try.md#fallback", says: "A fully prepared PLAN (`thagol`) already has backups; to name them, chain the clauses with `xen`, first choice first, PLAN on each: `zuwen thagol vowurol xen zuwen thagol vozuyel xen zuwen thagol vezuvel.` Near misses: plain *or* `xel` has no first choice and no backup (`zazozon howar vowurol xel zazozor vozuyel.`); ability (`zazozon varuyoxal.`) says whether someone can, an attempt makes no claim either way; PLAN = intention before acting, attempt = acting with the outcome open." },
      ],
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
    },
    {
      id: "overlay.attempt.adverb",
      shape: "word",
      slots: [{ roles: ["adverb"], set: "overlay.attempt" }],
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
      // WANT, PLAN or DECISION hosting a `/b/`, but a number offset on WANT or PLAN: the hosted `/b/`, or the amount after
      // a time unit (`amountOn`, the units of measures-and-percent.md#stock-units): a counted noun (`blodozel grazal`) names
      // whose it is, as the noun alone does. The offset is a number word (`family`): a noun with a numeric prefix is a noun.
      // Its site, `enforceIntentionHost` (enforce-structure.ts, every `hUnit`), runs this row.
      id: "intentionHost",
      shape: "partner",
      rejection: "intentionHost",
      slots: [
        { roles: ["stance"], set: "overlay.want" },
        { roles: ["stance"], set: "overlay.plan" },
        { roles: ["stance"], set: "overlay.decision" },
      ],
      partner: {
        side: "after",
        need: "forbidden",
        adjacent: true,
        slot: {},
        except: [
          { host: { roles: ["stance"], set: "overlay.want" }, partner: { family: ["number"] }, offset: true, amountOn: { roles: ["extraNoun"], endings: ["abstract"], roots: ["azero", "umuro", "ugoru", "azuro", "ogoro", "amalo", "ovuva"] } },
          { host: { roles: ["stance"], set: "overlay.plan" }, partner: { family: ["number"] }, offset: true, amountOn: { roles: ["extraNoun"], endings: ["abstract"], roots: ["azero", "umuro", "ugoru", "azuro", "ogoro", "amalo", "ovuva"] } },
        ],
      },
      status: "closed",
      decision: "D-46",
      advice: "Someone else's want, plan or decision goes through a holder (`zazozon theyomazozon thogem vowurol.`).",
      message: "WANT and PLAN take no /b/ person and DECISION no /b/ at all: with no holder it is your own; someone else's goes through a holder seam (`theyomazozon thagom`)",
      cite: [
        { anchor: "want-and-decide.md#whose-intention", quote: "In Ageben, WANT and DECISION with nothing else marked are yours, and neither takes a `/b/` for whose it is." },
        { anchor: "want-and-decide.md#decision-revisability", quote: "Because it carries no time, DECISION takes no `/b/`, not even a time offset." },
        { anchor: "stance-bars.md#who-sets-the-bar", quote: "WANT takes no `/b/` for a person." },
        // The user's decision 7 of grammar-rulings (2026-12-15): a time offset names when, not whose.
        { anchor: "stance-bars.md#who-sets-the-bar", quote: "A time offset in a `/b/` after WANT is no person: it says when, not whose, so WANT takes it, and it dates the bar as it [dates a channel](/dated-channel#counting-from-now):" },
        { anchor: "want-and-decide.md#decision-revisability", quote: "takes no `/b/`, not even a time offset" },
        { anchor: "want-and-decide.md#whose-intention", quote: "A count changes nothing: *five dogs* in `/b/` right after WANT or PLAN would still say whose it is, so it isn't a sentence there." },
        { anchor: "want-and-decide.md#want", quote: "WANT alone can't say that: you give it with a [holder](holder.md#naming-a-holder), the person whose view a sentence gives, with their name joined onto a channel or MAY." },
      ],
      agentText: [
        { anchor: "want-and-decide.md#want", says: "With nothing else marked the want is the speaker's; someone else's want is their view → a holder says whose it is and how you know it." },
        { anchor: "want-and-decide.md#decision-revisability", says: "DECISION ≠ PLAN: PLAN (`zuwen thagom vozuyel.`) = how fully planned, about a later act; DECISION = how readily the choice may change, carries no time (fits before the act and during it), takes no `/b/`, not even a time offset; act still ahead → add PLAN. ≠ a say word on yourself: `zuwen vowurol hwuzal.` (a promise others can hold you to) vs `zuwen thogel vowurol.` (a choice only you can see)." },
        { anchor: "want-and-decide.md#whose-intention", says: "bare WANT / DECISION = the speaker's (`zazozon thalom vowurol.` = I want Azozon to walk); neither takes a `/b/` for whose it is.", name: "bare-want-decision" },
        { anchor: "want-and-decide.md#whose-intention", says: "Someone else's want or decision = their view → a holder (their name joined onto a channel or MAY; a channel says how you know) before the stance: `zazozon thebamazozon thalom vowurol.` (I hear Azozon wants to walk), `zazozon theyomazozon thogem vowurol.` (I gather Azozon has decided to walk).", name: "someone-else-s" },
        { anchor: "want-and-decide.md#whose-intention", says: "*We*: the stance alone is still the speaker's, the group as subject (`zayan thalom vowurol.` = I want us to walk); to claim the listener shares it → the interlocutors as holder (`zayan theyomayan thalom vowurol.`); exclusive *we* → `uwenx` as subject (`zuwenx thalom vowurol.`), the others' wants → them as holder (`theyomazozonx`); the speaker is never a holder.", name: "we-stance-alone" },
        { anchor: "want-and-decide.md#whose-intention", says: "A counted noun (*five dogs*) in `/b/` right after WANT or PLAN = whose it is, so not a sentence.", name: "counted-noun-five" },
        { anchor: "stance-bars.md#who-sets-the-bar", saidBy: "barCount (src/grammar/sakes/bars.ts)" },
        { anchor: "stance-bars.md#who-sets-the-bar", says: "A time offset in WANT's `/b/` says when, not whose, and is allowed: it dates the bar (`zanal thalom blugorum gragel zuol garolem.` = lighter than I'll want it three hours from now)." },
      ],
      accept: [
        "zazozon thalom blugorum grugel vowurol.",
        "zazozon thagom blugorum gragel vowurol.",
        { text: "zazozon theyomazozon thogem vowurol.", teach: true },
        { text: "zanal thalom blugorum gragel zuol garolem.", teach: true },
        // Someone else's want through a holder; with *we*, the stance alone stays the speaker's (#whose-intention).
        "zazozon thebamazozon thalom vowurol.",
        "zayan thalom vowurol.",
        "zayan theyomayan thalom vowurol.",
        "zuwenx thalom vowurol.",
      ],
      reject: [
        { text: "zazozon thalom blalazun vowurol.", rejection: "intentionHost" },
        { text: "zazozon thalom blodozel grazal vowurol.", rejection: "intentionHost" },
        { text: "zazozon thagom blodozel grazal vowurol.", rejection: "intentionHost" },
        { text: "zazozon thagom blalazun vowurol.", rejection: "intentionHost" },
        { text: "zazozon thogem blalazun vowurol.", rejection: "intentionHost" },
        { text: "zazozon thogem blral vowurol.", rejection: "intentionHost" },
        { text: "zazozon thogem blugorum grugel vowurol.", rejection: "intentionHost" },
        { text: "zanal thalom blalazun zuol garolem.", rejection: "intentionHost" },
        { text: "zanal thagom blalazun zuol garolem.", rejection: "intentionHost" },
        { text: "zanal thalom blrubaxezuyol zuol garolem.", rejection: "intentionHost" },
      ],
    },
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
        { anchor: "intention.md#plan", quote: "Don't put the map root on `/h/`, as if *plan* were an adverb like *hastily*: a plan is in a mind, so PLAN is always a `/th/` stance." },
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
      { anchor: "intention.md#endings-how-much-of-the-plan-is-worked-out", quote: "You know how far your own plan is worked out, so a listener takes `thagom` from you to mean you have no backups yet", why: "what a listener infers from the ending; no form is ruled out" },
      { anchor: "intention.md#beginner-pick-one", quote: "is a sketch, only the direction; **-l** would claim backups are ready.", why: "a practice answer's explanation; no form is ruled out" },
      { anchor: "try.md#try-sitting", quote: "A clause join then adds a backup that is used only if the attempt fails.", why: "the page's introduction to a reading of `xen`; no form is ruled out" },
      { anchor: "try.md#trying", quote: "An attempt is something others can watch, so it isn't a stance and needs no holder", why: "why the attempt is on `/h/`; `zazozon thowam varuyol.` is another word (th-experiment), not a form ruled out" },
      { anchor: "try.md#fallback", quote: "As with any `xen`, the backup applies only if the attempt before it fails, so exactly one of them holds.", why: "the reading of the join `xen` (joins family); no form is ruled out" },
      { anchor: "try.md#fallback", quote: "an attempt makes no claim either way.", why: "a comparison with ability; no form is ruled out" },
      { anchor: "try.md#fallback", quote: "which has no first choice and no backup.", why: "a comparison with `xel`; no form is ruled out" },
      { anchor: "try.md#intermediate-pick-one", quote: "commits to the attempt; **-r** is only a trial run.", why: "a practice answer's explanation; no form is ruled out" },
      { anchor: "want-and-decide.md#want-endings", quote: "After `uom`, the stance word says what the event goes against and no longer applies to the claim.", why: "the reading of `uom` (the contrary family, residue/contrary.ts); no form is ruled out here" },
      { anchor: "want-and-decide.md#decision-revisability", quote: "DECISION says how readily you may change a choice, and it carries no time.", why: "the reading of DECISION; the `/b/` it rules out is the next sentence, backed by `intentionHost`" },
      { anchor: "want-and-decide.md#decision-revisability", quote: "`zuwen vowurol hwuzal.` is *I promise to walk*, which others can hold you to", why: "a comparison of two readings; no form is ruled out" },
      { anchor: "want-and-decide.md#endings-changeability", quote: "Use `-m` when you don't know whether the decision is final", why: "when to pick the `-m` ending (knowing.md#when-unsure); no form is ruled out" },
      { anchor: "want-and-decide.md#endings-changeability", quote: "This is a hint, not a claim, like *no backups yet* on your own", why: "what a listener infers from the ending; no form is ruled out" },
      { anchor: "want-and-decide.md#whose-intention", quote: "In a question, a bare WANT, PLAN, or DECISION asks about the listener's mind, with no holder.", why: "a reading of a question over an intention word, named by the `force × intention` pair exception (which runs nothing); no form is ruled out" },
      { anchor: "want-and-decide.md#whose-intention", quote: "says only that you chose how things go, the way a coach decides who plays, with nothing asked of Azozon.", why: "a reading; no form is ruled out" },
    ],
    pending: [],
  },
  summaries: {
    texts: [
      { anchor: "intention.md#plan", says: "Default `thagom`.", name: "default", kind: "noise", why: "the ending to pick when unsure (knowing.md#when-unsure); every ending is accepted, so no form is ruled out" },
      { anchor: "intention.md#plan", says: "No level is better: match the detail to the plan.", name: "no-level-is", kind: "noise", why: "usage advice; no form is ruled out" },
      { anchor: "intention.md#plan", says: "From the speaker, `thagom` is taken as no backups yet (else `thagol`).", name: "from-speaker-is", kind: "noise", why: "what a listener infers from the ending; no form is ruled out" },
      { anchor: "try.md#trying", says: "As a plain noun the root keeps its meaning (`zowal` a tube).", kind: "noise", why: "a gloss of the root's own lexicon sense (`owa`, tube); the attempt reading needs `/h/` (the overlay row's slot), and no form is ruled out" },
      { anchor: "want-and-decide.md#want", says: "Near misses: `zazozon theguyom vowurol.` (hopefully) = hope about whether a claim turns out true, `thalom` = wanting the act itself; a motive says which sake the act serves, not that it is wanted; SEEKING among a feeling's stacked urges = turning toward someone for comfort, not a plain want.", kind: "noise", why: "a comparison of WANT's reading with hope, motive and SEEKING; no form is ruled out" },
      { anchor: "want-and-decide.md#decision-revisability", says: "As a plain noun or verb the root keeps its own meaning (`zogel` a checkmark, `vogel` to check / tick).", kind: "noise", why: "a gloss of the root's own lexicon sense (`oge`, check); the DECISION reading needs `/th/` (the overlay row's slot), and no form is ruled out" },
      { anchor: "want-and-decide.md#whose-intention", says: "Near miss: requirement `zazozon vowurol hwuvom blalazun.` (Alazun requires Azozon to walk) = a demand on Azozon, who owes the walk, vs `zazozon thogem vowurol.` (I've decided that Azozon walks) = the speaker chose how things go, nothing asked of Azozon.", kind: "noise", why: "a comparison of two readings (a requirement and DECISION); no form is ruled out" },
    ],
    order: [
      { anchor: "intention.md#plan", order: ["overlay.plan.stance#plan-ending-as", "noise#default", "overlay.plan.stance#contrast-i-plan", "joinlessRun (src/grammar/joins/lists.ts)", "overlay.plan.stance#plan-is-speaker", "retiredIntentionRoot", "overlay.plan.stance#whole-sentence-scope", "overlay.plan.stance#endings-how-fully", "noise#no-level-is", "noise#from-speaker-is"] },
      { anchor: "try.md#trying", order: ["overlay.attempt.adverb#attempt-ending-word", "overlay.attempt.adverb#says-attempt-happens", "overlay.attempt.adverb#intention-adverb-about", "overlay.plan.stance", "joinlessRun (src/grammar/joins/lists.ts)", "noise", "overlay.attempt.adverb#endings-commitment-on", "countHost (src/grammar/knowing/core.ts)"] },
      { anchor: "try.md#fallback", order: ["sentence.clause.midJoin (src/grammar/joins/clauses.ts)", "overlay.attempt.adverb", "overlay.plan.stance"] },
      { anchor: "want-and-decide.md#want", order: ["overlay.want.stance#want-ending-as", "overlay.want.stance#azozon-walks-vs", "intentionHost", "overlay.want.stance#wanting-person-or", "overlay.want.stance#contrast-set-want", "noise"] },
      { anchor: "want-and-decide.md#decision-revisability", order: ["overlay.decision.stance#decision-ending-as", "overlay.decision.stance#i-ve-decided", "noise", "intentionHost", "overlay.decision.stance#ending-how-final", "overlay.decision.stance#contrast-vs-stacked"] },
      { anchor: "want-and-decide.md#whose-intention", order: ["intentionHost#bare-want-decision", "intentionHost#someone-else-s", "overlay.want.stance", "intentionHost#we-stance-alone", "noise", "intentionHost#counted-noun-five"] },
    ],
  },
} satisfies GrammarFile;
