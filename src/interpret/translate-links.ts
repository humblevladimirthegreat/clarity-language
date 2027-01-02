/**
 * Translator rows for the discourse hooks that act on the claim before them (hooks.md#discourse-hooks):
 *
 * - R4d decision O-2: *instead* (`el`), *never mind* (`em`) and *drop the last point* (`ur`) withdraw the reading their
 *   link points to. The hook is used, its note names that reading, and finish() drops that reading's `on(Id)` fact, so
 *   nothing it claimed holds and a question about it is not answered *yes* from it.
 * - R4d decision O-3: *except* (`ul`, `um`) keeps the general claim before it, minus the members the exception names in
 *   the same role: the prior reading's universal or member rule takes `X != M` for each named member `M`, and its
 *   per-member pool terms skip `M`. An exception with no universal or list in that role (a first mention) skips nothing,
 *   and the two readings never clash through it. After an open one (`um`) the claim only could be so of the members it
 *   does not name, as an open *every* (row 10).
 */
import { assertNever, invariant } from "../assert.js";
import { linkedYou, turnPersons } from "./log.js";
import { openKey, TIME_HINGE, WHILE } from "./looser.js";
import { isThenNot } from "./read-clauses.js";
import { contentKind, isPerson, throughAntecedent, type ListTerm, type PersonTerm } from "./steps.js";
import { type Translator } from "./translate.js";
import { deniedMemberRows, memberRows, membersBeside } from "./translate-members.js";
import { denies, readingParts } from "./translate-steps.js";
import { orBounds, pool as poolClaim, secondClause } from "./translate-conditions.js";
import { clauseAbility, noteAbility } from "./translate-ability.js";
import { termWords } from "./translate-dropped.js";
import { askedOf, claimedOf, correctionOf, deniable, hedgedAnswer, openAnswer, sayAgain } from "./translate-answers.js";
import { readingFrames } from "./translate-frames.js";
import { closedMark, inOwnView, unclaimedView, unsure, writeMarks } from "./translate-marks.js";
import { useCarried } from "./translate-next-sentence.js";
import { beforeThat, deniedStepTime, timeOf } from "./translate-sequence.js";
import { isSoft } from "./translate-soft-we.js";
import { NoRow } from "./translate-speech-acts.js";
import { answerable, claimTerms, denied, held, type HeldView, isEmptyClaim, name, negativeBody, newTopic, statementAct, str, termFrames } from "./translate-helpers.js";
import { filledRules, hookJobs } from "./translate-rows.js";
import { wrapText, type Ctx, type Literal, type Subst, type Talk, type Why, type Wrap } from "./translate-types.js";
import type { Claim, Detail, Link, Reading, ReadingId, Term } from "./types.js";
import { ENDING, ROLE, SERIES } from "../grammar/jobs.generated.js";
import { phraseHookOf } from "./value.js";
import { memberText } from "../forms/set-jobs.js";
import { extraNounMembers, hookMemberOfParts, hookParts } from "../forms/hook-members.js";
import { CLAIM_ROLES } from "./claim-roles.js";
import { writtenAs } from "../forms/word-reads.js";

/** R4d-5: the discourse hooks, by job, that add (`al`, `aol`, `ael`), reword (`ol`) or return (`ar`, `or`, `er`) and keep the clause. */
const KEPT_HOOKS = hookJobs("kept");
/** O-2: the discourse hooks, by job, that withdraw the claim they point to. */
const WITHDRAW_HOOKS = hookJobs("withdraw");
/** O-3: the discourse hooks, by job, that state an exception to the claim they point to. */
const EXCEPT_HOOKS = hookJobs("except");

/**
 * A discourse hook: at a sentence's front (`edge:hook`), or after a clause join, a sentence linker
 * or a stand-in (`hookJob:discourse`). Each does its own job in any place (discourse-hooks.md#discourse-placements).
 */
export function discourseHook(l: Link): boolean {
  return (l.key === "edge:hook" || l.key === "hookJob:discourse") && l.kind === "discourse";
}

/** For talk(): whether `l` is a withdrawing or excepting hook that points back; a withdrawal names its reading in `out`. */
export function pointBack(l: Link, out: Talk): boolean {
  if (!discourseHook(l) || !l.to) return false;
  const job = l.values?.["job"] ?? "";
  if (WITHDRAW_HOOKS.has(job)) out.withdraws = l.to;
  return WITHDRAW_HOOKS.has(job) || EXCEPT_HOOKS.has(job);
}

/**
 * The discourse hooks that open `held`, a sentence a stand-in or a speech-act verb of `by` holds (`zazozon varn el
 * zalazun vezuvel.`, discourse-hooks.md#discourse-placements), and leave its term as it is: the hook is part of what is
 * said or seen, so a withdrawing one takes back nothing of the log. Not read: an excepting hook, whose exception no row
 * writes there, and a withdrawing one under the speaker's own verb (`zuwen varn el …`), which takes back the claim before.
 */
export function heldHooks(held: Reading, by: Reading): Link[] {
  const own = by.claim.roles.subject?.kind === "speaker";
  return held.links.filter((l) => discourseHook(l) && (KEPT_HOOKS.has(l.values?.["job"] ?? "") || (!own && WITHDRAW_HOOKS.has(l.values?.["job"] ?? ""))));
}

/** Row 64: each used hook of a sentence one of the written readings (`among`) holds ({@link heldHooks}) is a note on that sentence. */
export function noteHeldHooks(tr: Translator, among: readonly Reading[]): void {
  for (const v of tr.visited) if (!among.includes(v)) for (const l of v.links) if (discourseHook(l) && tr.used.has(l)) tr.notes.push({ reading: v.id, frame: { ...l, construction: l.key } });
}

/** O-2: the program's lines with each withdrawn reading's `on(Id).` fact dropped. */
export function withdrawn(lines: readonly string[], ids: ReadonlySet<ReadingId>): string[] {
  const off = new Set([...ids].map((id) => `on(${JSON.stringify(id)}).`));
  return lines.filter((l) => !off.has(l));
}

/** O-3: the readings whose `ul` / `um` points to `prior`, each with the link its hook makes. */
export function exceptionsTo(tr: Translator, prior: ReadingId): { hook: Link; reading: Reading }[] {
  return [...tr.byId.values()].flatMap((reading) => {
    const hook = reading.links.find((l) => discourseHook(l) && l.to === prior && EXCEPT_HOOKS.has(l.values?.["job"] ?? ""));
    return hook ? [{ hook, reading }] : [];
  });
}

/**
 * O-3: the members an exception names against `list`, the universal or list term in one of `prior`'s roles: each named
 * individual (through a resume pronoun's antecedent) in the same role of a later reading whose `ul` / `um` points to `prior`,
 * and each that a same-role word there names as "a second member" of that role (`ul zazozon abam zalazun.`). A person of the
 * turn is one of them ({@link personsOf}): "the two sentences never contradict each other" (hooks.md#discourse-hooks).
 */
export function excepted(tr: Translator, prior: ReadingId, list: Term | ListTerm): string[] {
  const roles = rolesOf(tr, prior, list);
  const out: string[] = [];
  for (const { reading } of exceptionsTo(tr, prior)) {
    for (const role of roles) {
      const t = reading.claim.roles[role];
      for (const m of [...(t?.kind === "list" ? t.members : t ? [t] : []), ...membersBeside(reading.claim, role)]) {
        const x = throughAntecedent(m);
        if (isPerson(x)) out.push(...personsOf(tr, x, reading));
        if (x.kind !== "thing" || !x.named) continue;
        out.push(name(x.root));
        // The log names them, though a sentence that only names them claims nothing (namesException), so *everyone* asks of them.
        tr.individuals.set(name(x.root), x);
      }
    }
  }
  return out;
}

/**
 * Whoever a universal leaves out: its `leftovers` and those a later exception names. With one of either, so is each *we*
 * of the log and of the question: a *we* is the speaker and whoever else it takes in, so it may take in the one left out
 * (pronouns.md#special-pronouns), and nothing says that it doesn't. A soft *we* asks each person it takes in by itself.
 */
export function leftOutOf(tr: Translator, prior: ReadingId, list: Term | ListTerm, leftovers: readonly string[] = []): string[] {
  const out = [...leftovers, ...excepted(tr, prior, list)];
  if (!out.length || list.kind !== "list" || list.values["series"] !== SERIES.everythingBut) return out;
  const wes = [...tr.byId.values()].flatMap((reading) => claimTerms(reading.claim).flatMap((t) => (t.kind === "we" && !isSoft(t) ? [tr.turnPerson(t, "we", tr.people.get(t) ?? reading.id)] : [])));
  return [...new Set([...out, ...wes])];
}

/** Who a person term of `reading` is, as the program writes them: *we* is the speaker and whoever it takes in, the listener among them. */
function personsOf(tr: Translator, t: PersonTerm, reading: Reading): string[] {
  const from = tr.people.get(t) ?? reading.id;
  if (t.kind === "we") return [tr.turnPerson({ kind: "speaker", word: t.word }, "speaker", from), tr.turnPerson(t, "we", from), tr.listener(from)];
  return [tr.term(t, memberText("form.roleLetter", ROLE.subject), { reading, id: str(reading.id), subst: new Map(), asserted: false, out: [] })];
}

/** The roles `list` fills in the claim of `prior`. */
function rolesOf(tr: Translator, prior: ReadingId, list: Term | ListTerm): (typeof CLAIM_ROLES)[number][] {
  const claim = tr.byId.get(prior)?.claim;
  return claim ? CLAIM_ROLES.filter((r) => claim.roles[r] === list) : [];
}

/**
 * Whether an exception against `list` is open (`um`): "`um …` gives one exception among others"
 * (discourse-hooks.md#discourse), so of anyone it does not name the claim only could be so, as an open *every* says (row 10).
 */
export function openlyExcepted(tr: Translator, prior: ReadingId, list: Term | ListTerm): boolean {
  const roles = rolesOf(tr, prior, list);
  return exceptionsTo(tr, prior).some(({ hook, reading }) => hook.values?.["job"] === "exceptOpen" && roles.some((r) => reading.claim.roles[r]));
}

/** The joins of a list whose items an exception takes out, whichever of them the list means. */
const NAMING: ReadonlySet<string | undefined> = new Set([SERIES.and, SERIES.orExactlyOne, SERIES.andOr, SERIES.not]);

/**
 * Whether `t` is a name, *I* or *you*, or one list of them, and so all that an exception takes out: "It takes out only the
 * people or things it names" (hooks.md#discourse-hooks). A set (*except every cat*) and someone no name tells apart are
 * not, and *we* is one against `everyone` alone: whether it takes in a member of a list is open.
 */
function onlyNames(t: Term, everyone: boolean): boolean {
  if (t.kind === "list") return t.members.length > 0 && t.parts.length === 1 && !t.bound && NAMING.has(t.values["series"]) && t.members.every((m) => m.kind !== "list" && onlyNames(m, everyone));
  const x = throughAntecedent(t);
  return isPerson(x) ? x.kind !== "we" || everyone : x.kind === "thing" && x.named;
}

/**
 * O-3: why a claim about a set or a list has no row: a later `ul` or `um` takes out of it a phrase that {@link excepted}
 * does not read whole (one with a hook of its own, *except Azozon, or rather Alazun*, among them), or an item of a list whose rules take none out (*or*, a denial), so the claim as it was said holds
 * of some it no longer does.
 */
export function unreadException(tr: Translator, prior: Reading): Why | undefined {
  const reads = (list: ListTerm, t: Term): boolean => {
    const { series } = list.values;
    if (!onlyNames(t, series === SERIES.everythingBut)) return false;
    const out = new Set(excepted(tr, prior.id, list));
    return series === SERIES.and || series === SERIES.everythingBut || !list.members.map(throughAntecedent).some((m) => (isPerson(m) ? personsOf(tr, m, prior) : m.kind === "thing" && m.named ? [name(m.root)] : []).some((x) => out.has(x)));
  };
  for (const { hook, reading } of exceptionsTo(tr, prior.id)) {
    for (const role of CLAIM_ROLES) {
      const [list, t] = [prior.claim.roles[role], reading.claim.roles[role]];
      const hooked = [...reading.claim.details, ...(t?.kind === "list" ? (t.sharedDetails ?? []) : [])].some((d) => phraseHookOf(d) && d.values["part"] === role);
      if (list?.kind === "list" && t && (hooked || !reads(list, t))) return { construction: "hook.except", key: hook.key, reason: "noRow" };
    }
  }
  return undefined;
}

/** O-2: takes back the claim a reading's hook withdraws, though the reading itself has no row: the claim is no longer said. */
export function withdrawUnread(tr: Translator, reading: Reading): void {
  const talk: Talk = { used: [] };
  for (const l of reading.links) if (!pointBack(l, talk) && onTheContrary(l)) blocked(tr, l.to!, talk);
  if (talk.withdraws) tr.withdrawn.add(talk.withdraws);
}

/**
 * Whether a reading only names an exception (`zual vowurol. ul zazozon.`): a short sentence after `ul` or `um` whose verb
 * or predicate is the sentence before's own words. It takes out whom it names, and says nothing of them (hooks.md#except-ul:
 * "Whether it also holds for B is left open, so if you mean that it doesn't, say that too").
 */
export function namesException(tr: Translator, reading: Reading): boolean {
  const hook = reading.links.find((l) => discourseHook(l) && !!l.to && EXCEPT_HOOKS.has(l.values?.["job"] ?? ""));
  const prior = hook?.to ? tr.byId.get(hook.to)?.claim : undefined;
  if (!prior) return false;
  const heads = (claim: Claim) => [claim.verb, ...claim.predicate].flatMap((t) => (t ? termWords(t) : []));
  const [own, before] = [heads(reading.claim), new Set(heads(prior))];
  return own.length > 0 && own.every((w) => before.has(w));
}

// ── Who *you* is ────────────────────────────────────────────────────────────

/**
 * *You* through its links (`linkedYou`): singular *you* is the party of the one call its `listener` link points to, or
 * the other of two speakers its link names (speech-moves.md#vocative); plural *you* the people its `addressees` links
 * name (collectives.md#addressing-several-people). With no one found (a goodbye ended it, no one was called, a call to
 * several for singular *you*), *you* is no one the log names (`listener(N)`). Undefined in a question, which keeps the
 * turn's listener, but for one asked in a turn of the log (`AskedTurn`) after a call of its own: the call names *you*
 * there as it does in the turn.
 */
export function linkedListener(tr: Translator, t: Term, ctx: Ctx): string | undefined {
  // A *you* said in another turn (a pronoun's antecedent, a short reply's) is that turn's.
  const home = tr.home(t, ctx);
  const own = ctx.reading.links.some((l) => (l.kind === "listener" || l.kind === "addressees") && "word" in t && l.words.includes(t.word));
  const { links } = own ? ctx.reading : home;
  const at = tr.turnOf.get(home.id.split("/")[0]!);
  if (!at) {
    const you = linkedYou(t, links, "", (p) => tr.consts.get(p), (l) => tr.use(l));
    const called = links.some((l) => l.frame?.party && (l.kind === "listener" || l.kind === "addressees") && t.kind === "listener" && l.words.includes(t.word));
    return called && tr.askedIn(ctx.reading.id.split("/")[0]!) ? you || undefined : undefined;
  }
  const you = linkedYou(t, links, turnPersons({ speaker: at.entry.speaker }, at.turn).listener, (p) => tr.consts.get(p), (l) => tr.use(l));
  return you && tr.whoAnswers(you);
}

// ── What the pool keeps ─────────────────────────────────────────────────────

/**
 * R4d-7 (in-clause-hooks.md#hook-resume): a point-back hook adds the extra-noun detail of the hook it resumes, with this
 * hook's vowels and that hook's ending (`-l` where no extra-noun hook named the landmark: a hooked join's, a hosted
 * `bl-` word), on the resumed landmark's own term, so *there* is the same place. The details
 * go in the claim's term and in the claim the pool keeps for it, so a question is matched against them too. So does the
 * time a *before that* linker gives (verb-and-stance-joins.md#combining-verb-clause-and-stance-joins: "`xuon` tells what
 * happened earlier"), so *before that, he never sang* denies nothing of now, and the time of a denied step of a sequence
 * ({@link deniedStepTime}).
 */
export function resumedDetails(tr: Translator, claim: Claim, reading: Reading): Detail[] {
  // The reading's own claim, or a copy of it with one term put in (a denied verb, a list member).
  if (claim.details !== reading.claim.details) return [];
  const before = beforeThat(reading);
  const time = before ? timeOf(before.words[0]!, before.anchor) : deniedStepTime(tr, reading);
  const resumedHooks = reading.links.flatMap((l): Detail[] => {
    const own = l.kind === "hookResume" ? l.words[0] : undefined;
    const resumed = l.resumed?.words[0];
    if (!own || !resumed || !l.resumed?.hosted || own.family.kind !== "hook" || resumed.family.kind !== "hook") return [];
    tr.use(l);
    // A landmark no extra-noun hook named is resumed on the point-back hook's own detail: its hook reads on `-l`.
    // The extra-noun member of the point-back's column on that ending (hook-members.ts `hookParts`), held as its code.
    const ending = resumed === own ? ENDING.concrete : hookParts(resumed.family.members).ending;
    const job = hookMemberOfParts("extraNoun", { column: hookParts(own.family.members).column, ending });
    invariant(job !== undefined, `no extra-noun hook in the column of ${own.raw} on ${ending}`);
    return [{ ...l.resumed, words: [{ ...writtenAs(resumed, memberText("parser.HOOK_EXTRA_NOUN", job)), family: { kind: "hook", members: extraNounMembers(job) } }], details: undefined, frames: undefined }];
  });
  return time ? [time, ...resumedHooks] : resumedHooks;
}

/**
 * The claim the pool keeps for a term, as its term was written, so a question is matched against what was claimed: with
 * R4d-7's resumed hook details, and R4d-8's backward stand-ins as the content they point to.
 */
export function pooled(tr: Translator, claim: Claim, reading: Reading): Claim {
  const resumed = resumedDetails(tr, claim, reading);
  const roles = { ...claim.roles };
  for (const r of CLAIM_ROLES) {
    const t = roles[r];
    const back = t?.kind === "pronoun" ? reading.links.find((l) => l.kind === "standInBack" && l.words.includes(t.word) && l.to) : undefined;
    const content = back?.to ? tr.byId.get(back.to) : undefined;
    if (back && content && content !== reading) roles[r] = { kind: "clause", reading: content, ...contentKind(back.words[0]!) };
  }
  const changed = resumed.length > 0 || CLAIM_ROLES.some((r) => roles[r] !== claim.roles[r]);
  return changed ? { ...claim, roles, details: [...claim.details, ...resumed] } : claim;
}

// ── Links in the claim path ─────────────────────────────────────────────────

/**
 * R4d-1, R4d-3 to R4d-5 (R4d decisions O-4, O-5): the links that add no term. Used: a sentence linker, topic word or
 * agenda number (`unit:linker`), a span topic (`body:topicMarker`), a tag (`slot:tag`; its phrase takes its own row),
 * a discourse hook that adds, rewords or returns (`edge:hook`, {@link KEPT_HOOKS}), and a polar word with no verdict
 * (`ua`, `oe`, `ae`, `ue`, or any polar word on a command or with no reading before it). R4d-2: `ao` / `uo` on any
 * ending (`-r` too, O-4) on a yes / no question or a statement is a verdict on that reading's claim; on a fill question,
 * or a reading with a frame or a list, it stays unused. A verdict on a check-back or a bare question is one on
 * the claim that one asks about ({@link askedAbout}). Of two polar words only the first can be a verdict; the second goes to the notes. O-1: *therefore* (`xahom`, gloss `therefore`) names the reading its `cause` starts from.
 */
export function talkOf(tr: Translator, reading: Reading): Talk {
  const out: Talk = { used: [] };
  let answered = false;
  for (const l of reading.links) {
    if (l.key === "unit:linker" || l.key === "body:topicMarker" || l.key === "slot:tag") {
      out.used.push(l);
      if (l.key === "unit:linker" && l.values?.["gloss"] === "therefore" && l.to) out.therefore = l.to;
      // A question states nothing, so it takes nothing back.
      if (onTheContrary(l) && !tr.isAsked(reading.id)) blocked(tr, l.to!, out);
    } else if (discourseHook(l) && (KEPT_HOOKS.has(l.values?.["job"] ?? "") || pointBack(l, out))) out.used.push(l);
    else if (l.key === "edge:polar") {
      const series = l.values?.["series"];
      if (!series) continue;
      // In two polar words the first is the answer and the second only qualifies it (questions.md#polar-particle).
      if (answered) {
        out.used.push(l);
        continue;
      }
      answered = true;
      const at = l.to ? tr.byId.get(l.to) : undefined;
      const to = at && askedAbout(tr, at);
      const force = to?.frames.find((f) => f.key === "edge:force");
      const command = force?.values["series"] === SERIES.rankMore || force?.values["series"] === SERIES.not;
      if (([SERIES.everythingBut, SERIES.equalRank, SERIES.andOr, SERIES.anythingBut] as readonly string[]).includes(series) || ((series === SERIES.inOrder || series === SERIES.rankLess) && (!to || command))) out.used.push(l);
      else if ((series === SERIES.inOrder || series === SERIES.rankLess) && to && (answerable(askedOf(to)) || (series === SERIES.rankLess && deniable(askedOf(to))))) {
        const sign = series === SERIES.inOrder ? 1 : -1;
        if (hedgedAnswer(tr, reading, to)) {
          out.used.push(l);
          continue;
        }
        const view = viewOver(tr, to);
        // A *no* that says what holds instead has no row inside a view, nor has an answer to a claim whose view has none.
        if (view === "noRow" || (view && sign < 0 && correctionOf(tr, reading, to))) continue;
        // *No, hopefully* (`yuol theguyom.`): the hope is about the answer, which then claims nothing. No row in a view.
        const open = openAnswer(tr, reading, to);
        if (open && view) continue;
        out.used.push(l);
        out.answer = { to, sign, view: open ? { kind: "attitude", root: name(open) } : view };
      }
    }
  }
  return out;
}

/**
 * What describes a topic word whose thing is known, a name or what a return goes back to, said of that thing as a resumed
 * noun's adjectives and `om` are (`xodozer gadamul zalen vezuvel.`: the same dog, now tired). "Right after a topic word it
 * describes that word's noun, and is no part of the clause" (left-bound-adjectives.md), so it is the speaker's own claim
 * beside whatever the clause says, denies or leaves open, also where the clause never names the topic. Written after the
 * reading's own lines, each detail on its own: one with no row is left as dropped, and takes no answer with it.
 */
export function topicSaid(tr: Translator, reading: Reading): void {
  for (const { topic, details = [] } of reading.links) {
    const known = topic && throughAntecedent(topic);
    // A return that goes back to nothing in the log has no thing of its own to say it of.
    if (!topic || newTopic(topic) || known?.kind !== "thing" || (known === topic && !known.named)) continue;
    const out = tr.lines.splice(tr.lines.lastIndexOf(`% ${reading.id}`));
    const ctx: Ctx = { reading, id: str(reading.id), subst: new Map(), asserted: true, out };
    for (const d of details) {
      try {
        tr.term({ ...topic, details: [d] } as Term, "topic", ctx);
      } catch (e) {
        if (!(e instanceof NoRow)) throw e;
        tr.wrote.delete(d);
      }
    }
    tr.lines.push(...out);
  }
}

/** Writes a *yes* or *no* alone as the sentence it answers, where a question asks about a word on its claim, or a statement claims one ({@link sayAgain}). */
export function answerAgain(tr: Translator, reading: Reading): boolean {
  const polar = reading.links.find((l) => l.key === "edge:polar" && l.values?.["series"]);
  const series = polar?.values?.["series"];
  const at = polar?.to ? tr.byId.get(polar.to) : undefined;
  if (!polar || !at || tr.used.has(polar) || (series !== SERIES.inOrder && series !== SERIES.rankLess)) return false;
  const to = askedAbout(tr, at);
  return !viewOver(tr, to) && sayAgain(tr, reading, polar, to);
}

/** Whether `l` is *on the contrary* (`xugohul`), with a sentence before it. */
const onTheContrary = (l: Link): boolean => l.key === "unit:linker" && l.values?.["gloss"] === "on-the-contrary" && !!l.to;

/**
 * What *on the contrary* (`xugohul`) does to the sentence `prior` before it (sentence-linkers.md#sentence-linkers): "After a
 * statement, it blocks what the statement says", so that claim is taken back and answered with *no*. "After a denial, it
 * blocks the claim that was denied", which the denial has done. Its speaker's remarks are no part of the claim. A claim
 * about several, or about everyone, is only taken back: it is blocked as a whole, so any one of them may still do it.
 */
function blocked(tr: Translator, prior: ReadingId, out: Talk): void {
  const to = tr.byId.get(prior);
  const no = to?.links.some((l) => l.key === "edge:polar" && l.values?.["series"] === SERIES.rankLess);
  const denial = to && claimTerms(to.claim).some((t) => t.kind === "list" && t.frames?.some((f) => f.key === "joinSeries:not"));
  if (!to || no || denial || to.frames.some((f) => f.key === "edge:force" && !statementAct(f))) return;
  out.withdraws = prior;
  if (answerable(claimedOf(to)) && !viewOver(tr, to)) out.answer = { to, sign: -1, view: undefined };
}

/**
 * The view or the imagined scene a bare statement keeps from a sentence before it ("Your later statements with no channel
 * of their own", word-reach.md#past-the-period). A verdict answers the sentence as it was said, so it stays in there too.
 */
function viewOver(tr: Translator, to: Reading): Wrap | "noRow" | undefined {
  const carried = to.links.find((l) => l.kind === "carriedFrame" && (l.key === "carry:holder" || l.key === "carry:notional"));
  if (!carried) return undefined;
  // Where the statement itself was left out, the reading that set the view still has it, without what else it claims.
  const set = carried.to ? tr.wraps.get(carried.to) : undefined;
  const wrap = tr.wraps.get(to.id) ?? (set?.kind === "view" ? { kind: set.kind, holder: set.holder, ...(set.scene ? { scene: set.scene } : {}) } : undefined);
  return wrap ?? "noRow";
}

/**
 * The sentence a verdict on `to` answers: `to` itself, or for a sentence with an empty claim the one it asks about. A
 * check-back (`zalazun vowurol. yel yaol.`) points back with its own polar word and asks the listener for that answer
 * (polar-inventory.md#check-backs); a question word with no body (`yel.`, *huh?*) asks about what was just said, the
 * sentence before it (questions.md#question).
 */
function askedAbout(tr: Translator, to: Reading): Reading {
  let at = to;
  while (isEmptyClaim(at.claim)) {
    const bare = at.frames.some((f) => f.key === "reading:bareQuestion");
    const back = at.links.find((l) => l.key === "edge:polar" && l.values?.["series"] && l.to)?.to;
    const before = bare ? tr.sentences[tr.sentences.indexOf(at) - 1] : back === undefined ? undefined : tr.byId.get(back);
    if (!before) break;
    at = before;
  }
  return at;
}

/**
 * R4d-2: a verdict takes the claim T of the reading it answers, written at that reading's sites (so its `zawan` stays
 * the one answering): `holds(T) :- on(Id).` for `ao`, row 2's `holds(neg(T)) :- on(Id).` for `uo`. A first mention in
 * T takes the answer's own constants under `ao` (row 14; its witness lines are the answer's) and its kind under `uo`.
 * A negative body ({@link negativeBody}) flips the sign, with T the claim with its denied item. A *no* whose speaker
 * says what holds instead ({@link correctionOf}) denies T as it was asked and no case of it: `holds(corrected(T)) :- on(Id).`
 * Inside a view the answered sentence keeps ({@link viewOver}), T is claimed or denied there.
 * R4d decision O-1: `xahom` between two plain claims adds row 10's `holds(cause(Prior, Next)) :- on(Id).`
 */
export function talkRules(tr: Translator, reading: Reading, talk: Talk, out: string[]): void {
  if (talk.withdraws) tr.withdrawn.add(talk.withdraws);
  if (talk.answer) {
    const { to, view } = talk.answer;
    // A negative body: `yaol` asserts it (the item denied), `yuol` its denial (the item).
    const negative = negativeBody(to.claim);
    const sign = negative ? -talk.answer.sign : talk.answer.sign;
    if (sign > 0) for (const f of to.frames) if (f.key === "slot:newMember" && f.hosted) tr.newMembers.add(f.hosted);
    const had = tr.witnesses.get(to.id);
    const ctx: Ctx = { reading: to, id: str(reading.id), subst: new Map(), asserted: sign > 0 && (view ? "held" : true), out, ...(view ? { wrap: view } : {}) };
    const { text: t, claim } = negative ? tr.substituted(to.claim, negative, negative.members[0]!, ctx) : { text: tr.claim(to.claim, ctx), claim: to.claim };
    const instead = sign < 0 && !negative ? correctionOf(tr, reading, to) : undefined;
    // Row 34's rule for the verdict's sign, or for a *no* its speaker corrects; one on a statement clashes with it.
    const when = instead ? (tr.readings.includes(to.id) ? "correctedStatement" : "corrected") : sign > 0 ? "positive" : "negative";
    for (const r of filledRules(34, { when, values: { T: t, To: str(to.id) }, wrap: (x) => tr.w(ctx, x) })) tr.rule(ctx, r.head, r.body, r.kind);
    if (instead) tr.corrected.set(`corrected(${t})`, { claim, reading: to.id, by: instead.id });
    else poolClaim(tr, reading, t, claim, sign);
    const lines = tr.witnesses.get(to.id);
    if (!had && lines) {
      tr.witnesses.delete(to.id);
      const own = tr.witnesses.get(reading.id) ?? new Map<string, number>();
      for (const [line, times] of lines) own.set(line, (own.get(line) ?? 0) + times);
      tr.witnesses.set(reading.id, own);
    }
  }
  const prior = talk.therefore ? tr.plainTerms.get(talk.therefore) : undefined;
  const next = tr.plainTerms.get(reading.id);
  if (!prior || !next) return;
  const ctx: Ctx = { reading, id: str(reading.id), subst: new Map(), asserted: true, out };
  for (const r of filledRules(33, { values: { Prior: prior, Next: next } })) tr.rule(ctx, r.head, r.body, r.kind);
}

/**
 * A time hinge's content (dependents.md#time-hinges): the `while` row, for `herom blarl` with its clause after it, or with
 * the next sentence, which fillStandIns (translate-next-sentence.ts) has put in the same place. The row writes the
 * reading's claim without the hinge, the content's claim, and `while(E1, E2)`, kept apart from `cause`; *only while*
 * (`herol`) says the same and `onlywhile(E1, E2)`. Undefined leaves the detail on the claim as before (a `bl-` noun,
 * another time hinge, a clause the row does not take).
 */
export type During = { detail: Detail; content: Reading };
export function duringOf(tr: Translator, reading: Reading, plain: boolean): During | undefined {
  const detail = reading.claim.details.find((d) => d.key.startsWith(TIME_HINGE) && d.hosted?.kind === "clause");
  if (detail?.hosted?.kind !== "clause") return undefined;
  const content = detail.hosted.reading;
  const ok = plain && openKey(detail.key) === WHILE && !tr.unrowed(content) && !content.stanceLists?.length;
  const flat = (c: Claim) => !claimTerms(c).some((t) => t.kind === "list" || t.kind === "clause" || termFrames(t).length);
  if (!ok || content.frames.some((f) => f.key !== "slot:newMember") || !flat(content.claim) || !flat(reading.claim)) return undefined;
  if (!tr.visited.includes(content)) tr.visited.push(content);
  for (const l of reading.links) if (l.kind === "standIn" && l.to === content.id) tr.use(l);
  useCarried(tr, reading, content);
  return { detail, content };
}

/** The `while` row's rules, once the reading's own claim (without the hinge) is written as `E1`. */
export function duringRules(tr: Translator, during: During, e1: string, ctx: Ctx): void {
  const { content } = during;
  tr.write(during.detail);
  const at: Ctx = { ...ctx, reading: content, asserted: false };
  const text = tr.claim(content.claim, at);
  const e2 = inOwnView(tr, content.claim, text, at);
  tr.rule(ctx, e2, []);
  poolClaim(tr, content, text, content.claim, 1);
  secondClause(tr, content, text, ctx);
  tr.rule(ctx, `while(${e1},${e2})`, []);
  if (during.detail.key !== WHILE) tr.rule(ctx, `onlywhile(${e1},${e2})`, []);
}

/** A clause list's job by its join: rows 50 and 62. */
type ClauseJob = "and" | "seq" | "thenNot" | "or" | "deny";

/**
 * A clause list as the row reads it: a member clause, or a list with its job and its members. `denial` is the denial
 * on the verb of a clause that is an item ({@link verbDenial}), so the item's term is its claim, said denied. `item` is a
 * member of a list inside a list (translate-nested.ts): its clause is the reading's claim with the member in the place of
 * the whole list.
 */
export type ClauseNode = { kind: "clause"; reading: Reading; denial?: ListTerm; item?: { list: ListTerm; member: Term } } | ListNode;
export type ListNode = { kind: "list"; list: ListTerm; job: ClauseJob; members: ClauseNode[] };

/**
 * An item of an *or* list, a denial or a group: its term, its slot, and `sign` below 0 when it is said denied. `view`:
 * the view its own word holds it in ({@link unclaimedView}), with the sign of what the view holds.
 */
type Item = { text: string; slot: string; sign: 1 | -1; view?: HeldView };

/**
 * An event a `then` step can name: a member's claim, or, with `slot`, whichever member of an *or* list holds. `body`
 * holds each group the event is inside, as an item of an *or* list: the step is there only when the group holds.
 */
type End = { term: string; slot?: string; body?: Literal[] };

/**
 * Row 50's sequence (`xan`; `xun`, which the reader gives as `xan` with its later verb denied), and row 62's set joins
 * between clauses (joins.md#clause-joins): `xal` / `xam` claim each clause, `xel` / `xem` / `xael` / `xaem` are an *or*
 * list over the clauses, and `xul` / `xum` deny each one. Undefined for any other join (`xen`, `xual`, `xar`, a rank).
 */
export function clauseJob(list: ListTerm): ClauseJob | undefined {
  const { series, ending } = list.values;
  if (list.frames?.length || list.sharedDetails?.length) return undefined;
  if (series === SERIES.and && ending === ENDING.named) return isThenNot(list.join) ? "thenNot" : "seq";
  if (ending !== ENDING.concrete && ending !== ENDING.abstract) return undefined;
  if (series === SERIES.and) return "and";
  if (series === SERIES.orExactlyOne || series === SERIES.andOr) return "or";
  if (series === SERIES.not) return "deny";
  return undefined;
}

/**
 * The denial on a clause's verb, `vul` after it or `xun` before the clause (clause-sequence.md#clause-sequence), when
 * the verb is its one item and the clause has no other list: the clause is then its claim, denied. A list with a member
 * written in its place (`one`) is no list here: each of several told not to sit is told it of themselves.
 */
export function verbDenial(claim: Claim, one?: Subst): ListTerm | undefined {
  const lists = claimTerms(claim).filter((x): x is ListTerm => x.kind === "list" && !one?.has(x));
  const d = lists[0];
  return d && lists.length === 1 && d === claim.verb && denies(d, "joinSeries:not") && d.members.length === 1 && d.parts.length === 1 ? d : undefined;
}

/** Whether every list in `node` is an *and* list, so each of its clauses is claimed by itself. */
function onlyAnd(node: ClauseNode): boolean {
  return node.kind === "clause" || (node.job === "and" && node.members.every(onlyAnd));
}

/** Whether each `then` step inside `node` runs between clauses: no *or* list, denial or `xun` list is a step's end. */
function plainSteps(node: ClauseNode): boolean {
  return node.kind === "clause" || ((node.job === "and" || node.job === "seq") && node.members.every(plainSteps));
}

/**
 * The list `t` as a {@link ClauseNode}, or undefined when a part has no row. Each member has a row, nested clauses
 * aside, and no frame but first mentions and a statement act word (row 52). An item of an *or* list or a denial, and
 * each clause of a list that is such an item (`grouped`), is a plain clause, with no link but a resumed word's and no list but a denial on
 * its verb ({@link verbDenial}); a first mention in it is written as its kind, since the list claims no such thing by
 * itself (*a dog sleeps or Azozon sings* does not say that there is a dog). A clause with an ability has a row in an *and* list alone, and none with *possibly* beside it. A list that is an item is a group of any job, which
 * {@link groupItem} gives a term (row 62); a sequence in a group steps between clauses only ({@link plainSteps}).
 */
function clauseNode(tr: Translator, t: Term, under?: ClauseJob, grouped = false): ClauseNode | undefined {
  const strict = grouped || under === "or" || under === "deny";
  if (t.kind === "clause") {
    const m = t.reading;
    const able = clauseAbility(tr, m);
    if (able && ("reason" in able || strict || under !== "and" || unsure(m.claim))) return undefined;
    if (m.claim.clauses || tr.unrowed(m, !!able) || m.frames.some((f) => f.key !== "slot:newMember" && !statementAct(f))) return undefined;
    if (!strict) return { kind: "clause", reading: m };
    const denial = verbDenial(m.claim);
    // A pointer to an earlier word is written with its term (`Translator.resume`).
    if (m.links.some((l) => l.kind !== "anaphor") || (!denial && claimTerms(m.claim).some((x) => x.kind === "list"))) return undefined;
    return { kind: "clause", reading: m, ...(denial ? { denial } : {}) };
  }
  if (t.kind !== "list") return undefined;
  const job = clauseJob(t);
  if (!job || t.members.length < 2) return undefined;
  const members = t.members.map((m) => clauseNode(tr, m, job, strict));
  if (!members.every((m): m is ClauseNode => !!m)) return undefined;
  // `xun` denies its later clause's verb, so its members are clauses.
  if (job === "thenNot" && members.some((m) => m.kind === "list")) return undefined;
  if (strict && job === "seq" && !members.every(plainSteps)) return undefined;
  return { kind: "list", list: t, job, members };
}

/** Whether the joined sentence `content` is a group {@link sentenceGroup} writes: each part has a row, its clauses plain. */
export function joinedSentence(tr: Translator, content: Reading): boolean {
  const list = content.claim.clauses;
  return !!list && clauseNode(tr, list, undefined, true)?.kind === "list";
}

/**
 * Row 64: a joined sentence that is another sentence's term (after a speech-act verb, or a stand-in's dependent), as
 * the one term `grp(Id, K)` that {@link groupItem} gives a group: `Id` the reading that files it (`ctx.id`) and `K`
 * the sentence's own place under that reading, or `place`, the role of a stand-in pointing back at it, as a string (`zazozon varn zalazun vehohel xal zahelan veruvol.`:
 * `grp("t:0.0","d")`), so a question states the group's rules as its statement does, but for the id. Its clauses are
 * plain, as a group's are ({@link clauseNode}), and the group's rules say what the term means whether or not anything
 * claims it: they are written once into `ctx.out`, outside the choice, gate and variables of the rule around the
 * sentence. Undefined when the sentence is no such group ({@link joinedSentence}).
 */
export function sentenceGroup(tr: Translator, content: Reading, ctx: Ctx, place?: string): string | undefined {
  const list = content.claim.clauses;
  const node = list && clauseNode(tr, list, undefined, true);
  if (node?.kind !== "list") return undefined;
  const slash = content.id.indexOf("/");
  const out: string[] = [];
  const item = groupItem(tr, node, ctx.id, str(place ?? (slash < 0 ? content.id : content.id.slice(slash + 1))), { reading: content, id: ctx.id, subst: new Map(), asserted: false, out }, new Map());
  for (const member of clauseLeaves(node)) {
    if (!tr.visited.includes(member)) tr.visited.push(member);
    tr.use(...member.frames);
  }
  tr.use(...clauseLists(node));
  for (const line of out) if (!ctx.out.includes(line)) ctx.out.push(line);
  return item.text;
}

/** The member clauses of `node`, in order. */
function clauseLeaves(node: ClauseNode): Reading[] {
  return node.kind === "clause" ? [node.reading] : node.members.flatMap(clauseLeaves);
}

/** Whether a list of `node` that is not denied is an *and* list closed on `-l`. */
function closedClauses(node: ClauseNode): boolean {
  if (node.kind === "clause" || node.job === "deny") return false;
  return (node.list.values["series"] === SERIES.and && node.list.values["ending"] === ENDING.concrete) || node.members.some(closedClauses);
}

/** The list terms of `node`, outermost first. */
function clauseLists(node: ClauseNode): ListTerm[] {
  return node.kind === "clause" ? [] : [node.list, ...node.members.flatMap(clauseLists)];
}

/**
 * A clause list (clause-sequence.md#clause-sequence, joins.md#clause-joins, scope-islands.md#clause-groups), under the
 * outer reading's `on(Id)`. Row 50: `xan` (*and then*) between two clauses claims each one, and `xun` (*and then not*),
 * "the same as `xan` with `vul` after the later clause", which the reader gives as a `u` denial on the later clause's
 * verb (`zazozon vehohel xun zazozor vowurol.`: `ehohe(z(azozo))`, `neg(owuro(z(azozo)))`). Row 62: `xal` / `xam`
 * claim each clause as row 1 does; `xel`, `xem`, `xael` and `xaem` are row 8's *or* list with each clause an item
 * (`fits(i(Key, K), P)`); `xul` / `xum` deny each clause as row 2 does. A group (a list on the left, or an island in
 * braces) is one member of the list around it: an *and* list and a sequence take any group, and an *or* list and a
 * denial take a group of any job, over plain or denied clauses and further groups, as the one term `grp(Key, K)`
 * ({@link groupItem}). Only when the outer reading has nothing but the list, and each
 * member has a row and no frame but a first mention's; a written statement act word (row 52) is the outer reading's
 * alone (no member holds a copy), and it is used and goes to the notes. A first mention is `nm(Id, Place)` on its member's id, so
 * two members' first mentions stay apart, and a later member's resume binds the earlier member's constant. Row 51: a
 * later member's discourse hooks each do their job, as at the front; a withdrawing hook (`el`, `em`, `ur`) leaves
 * out the member before it, its rules and its `then` steps, and an excepting hook (`ul`, `um`) skips its named members
 * in that member's list or universal ({@link excepted}). Returns whether it wrote it. The order is kept as data, as
 * row 47 keeps `while`: each `xan` step adds `then(E1, E2)` ({@link thenSteps}); a `xun` list adds none.
 */
export function clauseList(tr: Translator, outer: Reading): boolean {
  const list = outer.claim.clauses;
  const { verb, roles, predicate, details } = outer.claim;
  if (list?.kind !== "list") return false;
  if (verb || Object.keys(roles).length || predicate.length || details.length || outer.frames.some((f) => !statementAct(f)) || outer.links.length || outer.unread.length || outer.stanceLists?.length) return false;
  const root = clauseNode(tr, list);
  if (root?.kind !== "list") return false;
  const members = clauseLeaves(root);
  // A step of a sequence is its act, and an ability claims none.
  if (!onlyAnd(root) && members.some((m) => clauseAbility(tr, m))) return false;
  const id = str(outer.id);
  const out: string[] = [];
  tr.visited = [outer, ...members];
  // Row 51: a later clause's discourse hooks, each by its own job as at the front (rows 37, 41, 42). A withdrawing hook
  // takes back the clause before it: that member's rules are not written, and it is no `then` step.
  const hooks = members.map((m) => {
    const talk: Talk = { used: [] };
    for (const l of m.links) if (discourseHook(l) && (KEPT_HOOKS.has(l.values?.["job"] ?? "") || pointBack(l, talk))) talk.used.push(l);
    return talk;
  });
  const gone = new Set<ReadingId>();
  for (const talk of hooks) {
    tr.use(...talk.used);
    if (talk.withdraws && members.some((m) => m.id === talk.withdraws)) gone.add(talk.withdraws);
    else if (talk.withdraws) tr.withdrawn.add(talk.withdraws);
  }
  for (const member of members) {
    for (const f of member.frames) if (f.hosted) tr.newMembers.add(f.hosted);
    tr.use(...member.frames);
  }
  const ok = writeClauses(tr, root, { reading: outer, id, subst: new Map(), asserted: false, out }, gone, new Map());
  if (ok !== true) {
    tr.leave(outer, ok);
    return true;
  }
  // A closed join says that nothing else happened (joins.md#join-endings), which only a question with one asks for. A
  // withdrawing hook says that its clause stands in place of the one before (hooks.md#discourse-hooks).
  const ctx: Ctx = { reading: outer, id, subst: new Map(), asserted: false, out };
  writeMarks(tr, outer, ctx, new Set([
    ...(closedClauses(root) ? [closedMark(memberText("form.roleLetter", ROLE.joiner))] : []),
    ...members.flatMap((m) => (gone.has(m.id) ? [`replaced(${tr.claim(m.claim, { ...ctx, reading: m })})`] : [])),
  ]));
  tr.use(...clauseLists(root), ...outer.frames);
  tr.useSharedLinks();
  const parts = tr.visited.flatMap((v) => readingParts(v, v === outer));
  const unused = parts.filter((p) => !tr.used.has(p.of));
  if (unused.length) {
    tr.leave(outer, { construction: unused[0]!.key, key: unused[0]!.key, reason: "unused", unused: unused.map((p) => p.text) });
    return true;
  }
  tr.accounting.set(outer.id, { parts, used: tr.used });
  outer.frames.forEach((frame) => tr.notes.push({ reading: outer.id, frame }));
  hooks.forEach((talk, i) => talk.used.forEach((l) => tr.notes.push({ reading: members[i]!.id, frame: { ...l, construction: l.key } })));
  noteHeldHooks(tr, [outer, ...members]);
  tr.readings.push(outer.id);
  tr.lines.push(`% ${outer.id}`, `on(${id}).`, ...out);
  return true;
}

/**
 * Writes `node`'s rules into `ctx.out` under the outer reading's `on(Id)` (`ctx.id`), as {@link clauseList} says. `keys`
 * names each *or* list and each whole-list denial, a clause's own among them, for its item slots and its markers: the
 * outer reading's id for the first, its own after.
 */
export function writeClauses(tr: Translator, node: ClauseNode, ctx: Ctx, gone: ReadonlySet<ReadingId>, keys: Map<ListTerm, string>, deny = false): true | Why {
  if (node.kind === "clause") {
    const m = node.reading;
    if (node.item) {
      const { text, claim } = tr.substituted(m.claim, node.item.list, node.item.member, deny ? { ...ctx, asserted: false } : ctx);
      poolClaim(tr, m, text, claim, deny ? -1 : 1);
      tr.fromRow(ctx, deny ? 2 : 1, { values: deny ? { "T[k]": text } : { T: text } });
      return true;
    }
    const able = clauseAbility(tr, m);
    if (able && "reason" in able) return able;
    const at: Ctx = { reading: m, id: ctx.id, subst: new Map(), asserted: !able, out: gone.has(m.id) ? [] : ctx.out, ...(able ? { wrap: able } : {}), ...(deny ? { deny: true } : {}), keyOf: (list) => orKey(list, ctx, keys) };
    const view = unclaimedView(tr, m.claim, at);
    if (view) [at.wrap, at.asserted] = [view, "held"];
    const ok = tr.body(m, readingFrames(m), at);
    if (able && ok === true && !gone.has(m.id)) noteAbility(tr, m.claim, able, at);
    return ok;
  }
  const noRow: Why = { construction: "clauseJoin", reason: "noRow" };
  // A withdrawn item would leave the list's bounds over an item no longer said.
  if ((node.job === "or" || node.job === "deny") && node.members.some((m) => clauseLeaves(m).some((r) => gone.has(r.id)))) return noRow;
  if (node.job === "or") {
    const key = orKey(node.list, ctx, keys);
    orBounds(tr, node.list, node.members.map((m, k) => itemOf(tr, m, key, k + 1, ctx, keys)), ctx, key);
    return true;
  }
  for (const [k, m] of node.members.entries()) {
    // Row 2 on a group, the denial of its one term; on a clause that is denied itself, the clause.
    if (node.job === "deny" && (m.kind === "list" || m.denial)) {
      const item = itemOf(tr, m, orKey(node.list, ctx, keys), k + 1, ctx, keys);
      tr.rule(ctx, unsaid(item), []);
      continue;
    }
    // On a clause that *possibly* covers, the denial of its view: *neither* denies that it may be so.
    if (node.job === "deny" && m.kind === "clause" && unsure(m.reading.claim)) {
      const { reading } = m;
      const at: Ctx = { ...ctx, reading, asserted: false };
      const text = tr.claim(reading.claim, at);
      poolClaim(tr, reading, text, reading.claim, 1);
      tr.rule(ctx, `neg(${inOwnView(tr, reading.claim, text, at)})`, []);
      continue;
    }
    const ok = writeClauses(tr, m, ctx, gone, keys, node.job === "deny");
    if (ok !== true) return ok;
  }
  if (node.job === "seq") return thenSteps(tr, node.members, ctx, gone, keys);
  return true;
}

/** An item's term as it is said, and as it is denied. */
const said = (item: Item): string => (item.sign < 0 ? `neg(${item.text})` : item.text);
const unsaid = (item: Item): string => (item.sign < 0 ? item.text : `neg(${item.text})`);

/**
 * Row 62: member `k` of the list keyed `key` as an item: a group ({@link groupItem}), or a clause, whose term is its
 * claim, with its slot `i(Key, K)` and its term in the pool. A clause with a denial on its verb ({@link verbDenial}) is
 * the claim without it, said denied. One that *possibly* or `hunom` covers is the view of that word, which is denied as a
 * whole, `neg(view(possible, T))`.
 */
function itemOf(tr: Translator, node: ClauseNode, key: string, k: number, ctx: Ctx, keys: Map<ListTerm, string>): Item {
  if (node.kind === "list") return groupItem(tr, node, key, k, ctx, keys);
  const reading = node.reading;
  const at = { ...ctx, reading, asserted: false };
  const { text, claim } = node.item ? tr.substituted(reading.claim, node.item.list, node.item.member, at) : node.denial ? tr.substituted(reading.claim, node.denial, node.denial.members[0]!, at) : { text: tr.claim(reading.claim, at), claim: reading.claim };
  if (node.denial) tr.use(node.denial, ...(node.denial.frames ?? []));
  const slot = `i(${key},${k})`;
  tr.slots.set(slot, { reading: reading.id, claim });
  poolClaim(tr, reading, text, claim, node.denial ? -1 : 1);
  const wrap = ctx.wrap ? undefined : unclaimedView(tr, claim, at);
  const own = wrap ? { ...at, wrap } : at;
  if (node.denial) deniedMemberRows(tr, reading, { text, claim, sign: -1 }, [node.denial], own);
  else memberRows(tr, reading, text, claim, own);
  const sign = node.denial ? -1 : 1;
  return wrap ? { text: wrapText(wrap, sign < 0 ? `neg(${text})` : text), slot, sign: 1, view: { wrap, sign } } : { text, slot, sign };
}

/**
 * What a group that is no *or* list says, as items that all hold: each member of an *and* list, a sequence or a `xun`
 * list, a list among them that is no *or* list by its own members, and each member of a denial, denied.
 */
function conjuncts(node: ListNode): { node: ClauseNode; sign: 1 | -1 }[] {
  return node.members.flatMap((m): { node: ClauseNode; sign: 1 | -1 }[] => {
    if (node.job === "deny") return [{ node: m, sign: -1 }];
    return m.kind === "list" && m.job !== "or" ? conjuncts(m) : [{ node: m, sign: 1 }];
  });
}

/**
 * Row 62: a group as one item of an *or* list, a denial or another group (scope-islands.md#clause-groups,
 * joins.md#clause-joins), the term `grp(Key, K)`: `Key` the key of the list it is an item of ({@link orKey}; a group's
 * own term for a group inside it), `K` the item's number, or for a sentence that is a term its place ({@link sentenceGroup}). The item's slot `i(Key, K)` fits only the group's own term
 * (`Translator.groups`), so row 8's bounds join on it unchanged. Its own items ({@link itemOf}) are keyed by its term.
 *
 * - An *and* list, a sequence, a `xun` list or a denial ({@link conjuncts}) holds just when each item is as it says,
 *   with each `then` step of a sequence: holding it claims each (`holds(M) :- holds(grp(Key, K)), on(Id).`), each one
 *   so gives it, joined as row 8 joins an item (`fits(i(grp(Key, K), J), P)`), and one item the other way denies it.
 *   Of a group that is denied, every item but one as said turns the last; a sequence can fail by its order alone, so
 *   it has no such rule.
 * - An *or* list is row 8 under the group: its choices and bounds hold when the group does ({@link orBounds}). The
 *   group holds when its bounds are met: one item with `ael` / `aem`, one item and every other denied with `el` /
 *   `em`, and with `em` every item denied too. It is denied when every item is (but `em`), or when two hold (`el`,
 *   `em`); a denied `ael` / `aem` group denies each item.
 */
function groupItem(tr: Translator, node: ListNode, key: string, k: number | string, ctx: Ctx, keys: Map<ListTerm, string>): Item {
  const text = `grp(${key},${k})`;
  const slot = `i(${key},${k})`;
  tr.groups.set(slot, text);
  const whole: Literal = { atom: `holds(${text})`, premise: text };
  const gone: Literal = { atom: `holds(neg(${text}))`, premise: `neg(${text})` };
  if (node.job === "or") {
    keys.set(node.list, text);
    const items = node.members.map((m, j) => itemOf(tr, m, text, j + 1, ctx, keys));
    orBounds(tr, node.list, items, ctx, text, [whole]);
    const { series, ending } = node.list.values;
    const rest = (j: number): Literal[] => items.flatMap((_, i) => (i === j ? [] : denied(items, i)));
    const none = items.flatMap((_, i) => denied(items, i));
    items.forEach((_, j) => tr.rule(ctx, text, series === SERIES.orExactlyOne ? [...held(items, j), ...rest(j)] : held(items, j)));
    if (series === SERIES.orExactlyOne && ending === ENDING.abstract) tr.rule(ctx, text, none);
    else tr.rule(ctx, `neg(${text})`, none);
    if (series === SERIES.orExactlyOne) items.forEach((_, j) => items.forEach((_, i) => i > j && tr.rule(ctx, `neg(${text})`, [...held(items, j), ...held(items, i)])));
    else for (const item of items) tr.rule(ctx, unsaid(item), [gone]);
    return { text, slot, sign: 1 };
  }
  const members = conjuncts(node).map((c, j): Item => {
    const item = itemOf(tr, c.node, text, j + 1, ctx, keys);
    return { ...item, sign: item.sign === c.sign ? 1 : -1 };
  });
  const steps = groupSteps(tr, node, ctx, keys);
  for (const m of members) tr.rule(ctx, said(m), [whole]);
  for (const s of steps) tr.rule(ctx, s, [whole]);
  tr.rule(ctx, text, [...members.flatMap((_, j) => held(members, j)), ...steps.map((s) => ({ atom: `holds(${s})`, premise: s }))]);
  members.forEach((_, j) => tr.rule(ctx, `neg(${text})`, denied(members, j)));
  if (!steps.length) members.forEach((m, j) => tr.rule(ctx, unsaid(m), [gone, ...members.flatMap((_, i) => (i === j ? [] : held(members, i)))]));
  return { text, slot, sign: 1 };
}

/** The `then` terms of a group's sequences (row 50), each step between two plain clauses' claims ({@link plainSteps}). */
function groupSteps(tr: Translator, node: ClauseNode, ctx: Ctx, keys: Map<ListTerm, string>): string[] {
  if (node.kind === "clause") return [];
  const steps = node.members.flatMap((m) => groupSteps(tr, m, ctx, keys));
  if (node.job !== "seq") return steps;
  for (let i = 1; i < node.members.length; i++) {
    const [left, right] = [ends(tr, node.members[i - 1]!, "last", ctx, new Set(), keys), ends(tr, node.members[i]!, "first", ctx, new Set(), keys)];
    for (const e1 of left) for (const e2 of right) steps.push(`then(${e1.term},${e2.term})`);
  }
  return steps;
}

/** An *or* list's key: the outer reading's id for the first, then the reading's id with the list's number. */
function orKey(list: ListTerm, ctx: Ctx, keys: Map<ListTerm, string>): string {
  const known = keys.get(list);
  if (known) return known;
  const key = keys.size === 0 ? ctx.id : str(`${ctx.reading.id}/l${keys.size}`);
  keys.set(list, key);
  return key;
}

/**
 * Row 50's order (clause-sequence.md#clause-sequence): for each `xan` step, `holds(then(E1, E2)) :- on(Id).`, E1 and E2
 * the two members' claims as row 1 writes them (`zazozon vehohel xan zazozor vowurol.`:
 * `then(ehohe(z(azozo)),owuro(z(azozo)))`), kept apart from `while` and `cause`. Row 62: a group is one member, and a
 * step to or from it names each clause it ends on ({@link ends}): every clause of an *and* list, the nearer end of a
 * sequence, and, of an *or* list, the item that holds, as row 8 joins it (`then(ehohe(z(azozo)),P1) :-
 * fits(i(Id,1),P1), holds(P1), on(Id).`), or each clause a group that is an item ends on, when the group holds. A
 * step with a withdrawn member in `gone` (row 51) is not written, and none is to or from a clause that is denied, an
 * item or a member of the sequence itself: it did not happen, as `xun` writes no step.
 */
function thenSteps(tr: Translator, members: readonly ClauseNode[], ctx: Ctx, gone: ReadonlySet<ReadingId>, keys: Map<ListTerm, string>): true {
  for (let i = 1; i < members.length; i++) {
    const [left, right] = [ends(tr, members[i - 1]!, "last", ctx, gone, keys), ends(tr, members[i]!, "first", ctx, gone, keys)];
    for (const [a, e1] of left.entries()) {
      for (const [b, e2] of right.entries()) {
        const [t1, body1] = endTerm(e1, `L${a + 1}`);
        const [t2, body2] = endTerm(e2, `R${b + 1}`);
        for (const r of filledRules(50, { values: { E1: t1, E2: t2 } })) tr.rule(ctx, r.head, [...body1, ...body2, ...r.body], r.kind);
      }
    }
  }
  return true;
}

/**
 * An end's term in a `then` step, with what the step needs: its claim, or for an *or* item the variable `v`, bound by
 * the item's slot; and each group it is inside.
 */
function endTerm(end: End, v: string): [string, Literal[]] {
  const body = end.body ?? [];
  return end.slot ? [v, [{ atom: `fits(${end.slot},${v})` }, { atom: `holds(${v})`, premise: v }, ...body]] : [end.term, body];
}

/** The clauses `node` starts (`first`) or ends (`last`) on, for a `then` step; none when it names no event. */
function ends(tr: Translator, node: ClauseNode, side: "first" | "last", ctx: Ctx, gone: ReadonlySet<ReadingId>, keys: Map<ListTerm, string>): End[] {
  if (node.kind === "clause") {
    if (gone.has(node.reading.id) || node.denial || verbDenial(node.reading.claim)) return [];
    const at = { ...ctx, reading: node.reading };
    return [{ term: wrapText(unclaimedView(tr, node.reading.claim, at), tr.claim(node.reading.claim, at)) }];
  }
  switch (node.job) {
    case "and":
      return node.members.flatMap((m) => ends(tr, m, side, ctx, gone, keys));
    case "seq":
      return ends(tr, side === "first" ? node.members[0]! : node.members.at(-1)!, side, ctx, gone, keys);
    case "or": {
      const key = orKey(node.list, ctx, keys);
      return node.members.flatMap((m, k): End[] => {
        const slot = `i(${key},${k + 1})`;
        if (m.kind === "clause") return m.denial ? [] : [{ term: "", slot }];
        // A group that holds is no one event: the step names each clause the group ends on, when the group holds.
        const group = tr.groups.get(slot);
        invariant(group, `a group that is an item of an *or* list has its term (${slot})`);
        return ends(tr, m, side, ctx, gone, keys).map((e) => ({ ...e, body: [...(e.body ?? []), { atom: `holds(${group})`, premise: group }] }));
      });
    }
    // A `xun` list starts on its first clause and ends on one that did not happen, and a denial names no event.
    case "thenNot":
      return side === "first" ? ends(tr, node.members[0]!, side, ctx, gone, keys) : [];
    case "deny":
      return [];
    default:
      return assertNever(node.job);
  }
}
