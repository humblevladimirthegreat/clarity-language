/**
 * Translator rows for the discourse hooks that act on the claim before them (hooks.md#discourse-hooks):
 *
 * - R4d decision O-2: *instead* (`el`), *never mind* (`em`) and *drop the last point* (`ur`) withdraw the reading their
 *   link points to. The hook is used, its note names that reading, and finish() drops that reading's `on(Id)` fact, so
 *   nothing it claimed holds and a question about it is not answered *yes* from it.
 * - R4d decision O-3: *except* (`ul`, `um`) keeps the general claim before it, minus the members the exception names in
 *   the same role: the prior reading's universal or member rule takes `X != M` for each named member `M`, and its
 *   per-member pool terms skip `M`. An exception with no universal or list in that role (a first mention) skips nothing,
 *   and the two readings never clash through it.
 */
import { linkedYou, turnPersons } from "./log.js";
import { isThenNot } from "./read-clauses.js";
import { throughAntecedent, type ListTerm } from "./steps.js";
import { readingParts, type Translator } from "./translate.js";
import { pool as poolClaim } from "./translate-conditions.js";
import { answerable, claimTerms, name, negativeBody, statementAct, str, termFrames } from "./translate-helpers.js";
import { filledRules, hookJobs } from "./translate-rows.js";
import type { Ctx, Talk, Why } from "./translate-types.js";
import type { Claim, Detail, Link, Reading, ReadingId, Term } from "./types.js";

/** R4d-5: the discourse hooks, by job, that add (`al`, `aol`, `ael`), reword (`ol`) or return (`ar`, `or`, `er`) and keep the clause. */
const KEPT_HOOKS = hookJobs("kept");
/** O-2: the discourse hooks, by job, that withdraw the claim they point to. */
const WITHDRAW_HOOKS = hookJobs("withdraw");
/** O-3: the discourse hooks, by job, that state an exception to the claim they point to. */
const EXCEPT_HOOKS = hookJobs("except");

/**
 * A discourse hook: at a sentence's front (`edge:hook`), or after a clause join or a sentence linker
 * (`hookJob:discourse`). Each does its own job in any place (discourse-hooks.md#discourse-placements).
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

/** O-2: the program's lines with each withdrawn reading's `on(Id).` fact dropped. */
export function withdrawn(lines: readonly string[], ids: ReadonlySet<ReadingId>): string[] {
  const off = new Set([...ids].map((id) => `on(${JSON.stringify(id)}).`));
  return lines.filter((l) => !off.has(l));
}

/**
 * O-3: the members an exception names against `list`, the universal or list term in one of `prior`'s roles: each named
 * individual (through a resume pronoun's antecedent) in the same role of a later reading whose `ul` / `um` points to `prior`.
 */
export function excepted(tr: Translator, prior: ReadingId, list: Term | ListTerm): string[] {
  const claim = tr.byId.get(prior)?.claim;
  if (!claim) return [];
  const roles = (["z", "d", "b"] as const).filter((r) => claim.roles[r] === list);
  const out: string[] = [];
  for (const r of tr.byId.values()) {
    if (!r.links.some((l) => discourseHook(l) && l.to === prior && EXCEPT_HOOKS.has(l.values?.["job"] ?? ""))) continue;
    for (const role of roles) {
      const t = r.claim.roles[role];
      for (const m of t?.kind === "list" ? t.members : t ? [t] : []) {
        const x = throughAntecedent(m);
        if (x.kind === "thing" && x.named) out.push(name(x.root));
      }
    }
  }
  return out;
}

// ── Who *you* is ────────────────────────────────────────────────────────────

/**
 * *You* through its links (`linkedYou`): singular *you* is the party of the one call its `listener` link points to, or
 * the other of two speakers its link names (speech-moves.md#vocative); plural *you* the people its `addressees` links
 * name (collectives.md#addressing-several-people). With no one found (a goodbye ended it, no one was called, a call to
 * several for singular *you*), *you* is no one the log names (`listener(N)`). Undefined in a question, which keeps the
 * turn's listener.
 */
export function linkedListener(tr: Translator, t: Term, ctx: Ctx): string | undefined {
  const at = tr.turnOf.get(ctx.reading.id.split("/")[0]!);
  if (!at) {
    linkedYou(t, ctx.reading.links, "", undefined, (l) => tr.use(l));
    return undefined;
  }
  return linkedYou(t, ctx.reading.links, turnPersons({ speaker: at.entry.speaker }, at.turn).listener, (p) => tr.consts.get(p), (l) => tr.use(l));
}

// ── What the pool keeps ─────────────────────────────────────────────────────

/**
 * R4d-7 (in-clause-hooks.md#hook-resume): a point-back hook adds the extra-noun detail of the hook it resumes, with this
 * hook's vowels and that hook's ending, on the resumed landmark's own term, so *there* is the same place. The details
 * go in the claim's term and in the claim the pool keeps for it, so a question is matched against them too.
 */
export function resumedDetails(tr: Translator, claim: Claim, reading: Reading): Detail[] {
  // The reading's own claim, or a copy of it with one term put in (a denied verb, a list member).
  if (claim.details !== reading.claim.details) return [];
  return reading.links.flatMap((l) => {
    const own = l.kind === "hookResume" ? l.words[0] : undefined;
    const resumed = l.resumed?.words[0];
    if (!own || !resumed || !l.resumed?.hosted || own.family.kind !== "hook" || resumed.family.kind !== "hook") return [];
    tr.use(l);
    const form = own.family.form.slice(0, -1) + resumed.family.form.slice(-1);
    return [{ ...l.resumed, words: [{ ...resumed, raw: form, family: { kind: "hook", form } }], details: undefined, frames: undefined }];
  });
}

/**
 * The claim the pool keeps for a term, as its term was written, so a question is matched against what was claimed: with
 * R4d-7's resumed hook details, and R4d-8's backward stand-ins as the content they point to.
 */
export function pooled(tr: Translator, claim: Claim, reading: Reading): Claim {
  const resumed = resumedDetails(tr, claim, reading);
  const roles = { ...claim.roles };
  for (const r of ["z", "d", "b"] as const) {
    const t = roles[r];
    const back = t?.kind === "pronoun" ? reading.links.find((l) => l.kind === "standInBack" && l.words.includes(t.word) && l.to) : undefined;
    const content = back?.to ? tr.byId.get(back.to) : undefined;
    if (content && content !== reading) roles[r] = { kind: "clause", reading: content };
  }
  const changed = resumed.length > 0 || (["z", "d", "b"] as const).some((r) => roles[r] !== claim.roles[r]);
  return changed ? { ...claim, roles, details: [...claim.details, ...resumed] } : claim;
}

// ── Links in the claim path ─────────────────────────────────────────────────

/**
 * R4d-1, R4d-3 to R4d-5 (R4d decisions O-4, O-5): the links that add no term. Used: a sentence linker, topic word or
 * agenda number (`unit:linker`), a span topic (`body:topicMarker`), a tag (`slot:tag`; its phrase takes its own row),
 * a discourse hook that adds, rewords or returns (`edge:hook`, {@link KEPT_HOOKS}), and a polar word with no verdict
 * (`ua`, `oe`, `ae`, `ue`, or any polar word on a command or with no reading before it). R4d-2: `ao` / `uo` on any
 * ending (`-r` too, O-4) on a yes / no question or a statement is a verdict on that reading's claim; on a fill question,
 * or a reading with a frame or a list, it stays unused. Of two polar words only the first can be a verdict; the second
 * goes to the notes. O-1: *therefore* (`xahom`, gloss `therefore`) names the reading its `cause` starts from.
 */
export function talkOf(tr: Translator, reading: Reading): Talk {
  const out: Talk = { used: [] };
  let answered = false;
  for (const l of reading.links) {
    if (l.key === "unit:linker" || l.key === "body:topicMarker" || l.key === "slot:tag") {
      out.used.push(l);
      if (l.key === "unit:linker" && l.values?.["gloss"] === "therefore" && l.to) out.therefore = l.to;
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
      const to = l.to ? tr.byId.get(l.to) : undefined;
      const force = to?.frames.find((f) => f.key === "edge:force");
      const command = force?.values["series"] === "o" || force?.values["series"] === "u";
      if (["ua", "oe", "ae", "ue"].includes(series) || ((series === "ao" || series === "uo") && (!to || command))) out.used.push(l);
      else if ((series === "ao" || series === "uo") && to && answerable(to)) {
        out.used.push(l);
        out.answer = { to, sign: series === "ao" ? 1 : -1 };
      }
    }
  }
  return out;
}

/**
 * R4d-2: a verdict takes the claim T of the reading it answers, written at that reading's sites (so its `zawan` stays
 * the one answering): `holds(T) :- on(Id).` for `ao`, row 2's `holds(neg(T)) :- on(Id).` for `uo`. A first mention in
 * T takes the answer's own constants under `ao` (row 14; its witness lines are the answer's) and its kind under `uo`.
 * A negative body ({@link negativeBody}) flips the sign, with T the claim with its denied item.
 * R4d decision O-1: `xahom` between two plain claims adds row 10's `holds(cause(Prior, Next)) :- on(Id).`
 */
export function talkRules(tr: Translator, reading: Reading, talk: Talk, out: string[]): void {
  if (talk.withdraws) tr.withdrawn.add(talk.withdraws);
  if (talk.answer) {
    const { to } = talk.answer;
    // A negative body: `yaol` asserts it (the item denied), `yuol` its denial (the item).
    const negative = negativeBody(to.claim);
    const sign = negative ? -talk.answer.sign : talk.answer.sign;
    if (sign > 0) for (const f of to.frames) if (f.key === "slot:newMember" && f.hosted) tr.newMembers.add(f.hosted);
    const had = tr.witnesses.get(to.id);
    const ctx: Ctx = { reading: to, id: str(reading.id), subst: new Map(), asserted: sign > 0, out };
    const { text: t, claim } = negative ? tr.substituted(to.claim, negative, negative.members[0]!, ctx) : { text: tr.claim(to.claim, ctx), claim: to.claim };
    // Row 34's rule for the verdict's sign.
    for (const r of filledRules(34, { when: sign > 0 ? "positive" : "negative", values: { T: t } })) tr.rule(ctx, r.head, r.body, r.kind);
    poolClaim(tr, reading, t, claim, sign);
    const lines = tr.witnesses.get(to.id);
    if (!had && lines) {
      tr.witnesses.delete(to.id);
      tr.witnesses.set(reading.id, new Set([...(tr.witnesses.get(reading.id) ?? []), ...lines]));
    }
  }
  const prior = talk.therefore ? tr.plainTerms.get(talk.therefore) : undefined;
  const next = tr.plainTerms.get(reading.id);
  if (!prior || !next) return;
  const ctx: Ctx = { reading, id: str(reading.id), subst: new Map(), asserted: true, out };
  for (const r of filledRules(33, { values: { Prior: prior, Next: next } })) tr.rule(ctx, r.head, r.body, r.kind);
}

/**
 * A time hinge's content (dependents.md#time-hinges): the `while` row. `herom blarl` with its clause after it (inline)
 * or before a period, the next sentence through the reader's `grounds` link (next). The row writes the reading's claim
 * without the hinge, the content's claim (inline; the next sentence writes its own), and `while(E1, E2)`, kept apart
 * from `cause`. Undefined leaves the detail on the claim as before (a `bl-` noun, an inline clause the row does not
 * take); the other time hinges' next-sentence link has no row yet.
 */
export type During = { detail: Detail; content: Reading; inline: boolean };
export function duringOf(tr: Translator, reading: Reading, plain: boolean): During | Why | undefined {
  const detail = reading.claim.details.find((d) => d.key.startsWith("overlay:clause_hinge:*:") && (d.hosted?.kind === "clause" || d.hosted?.kind === "pronoun"));
  const hosted = detail?.hosted;
  if (!detail || !hosted) return undefined;
  const bad = { construction: detail.construction, key: detail.key, reason: "noRow" };
  const link = hosted.kind === "pronoun" ? reading.links.find((l) => l.kind === "grounds" && !l.frame && l.to && l.words.includes(hosted.word)) : undefined;
  const content = hosted.kind === "clause" ? hosted.reading : link?.to ? tr.byId.get(link.to) : undefined;
  if (!content) return undefined;
  const ok = plain && detail.key === "overlay:clause_hinge:*:while" && !tr.unrowed(content) && !content.stanceLists?.length;
  const flat = (c: Claim) => !claimTerms(c).some((t) => t.kind === "list" || t.kind === "clause" || termFrames(t).length);
  if (!ok || content.frames.some((f) => f.key !== "slot:newMember") || !flat(content.claim) || !flat(reading.claim)) return link ? bad : undefined;
  if (hosted.kind === "clause" && !tr.visited.includes(content)) tr.visited.push(content);
  for (const l of reading.links) if ((l.kind === "standIn" || l === link) && (l.to === content.id || (hosted.kind === "pronoun" && l.words.includes(hosted.word)))) tr.use(l);
  return { detail, content, inline: hosted.kind === "clause" };
}

/** The `while` row's rules, once the reading's own claim (without the hinge) is written as `E1`. */
export function duringRules(tr: Translator, during: During, e1: string, ctx: Ctx): void {
  const { content, inline } = during;
  const e2 = tr.claim(content.claim, { ...ctx, reading: content, asserted: false, ...(inline ? {} : { id: str(content.id) }) });
  if (inline) {
    tr.rule(ctx, e2, []);
    poolClaim(tr, content, e2, content.claim, 1);
  }
  tr.rule(ctx, `while(${e1},${e2})`, []);
}

/**
 * A clause sequence (clause-sequence.md#clause-sequence): `xan` (*and then*) between two clauses claims each one, and
 * `xun` (*and then not*), "the same as `xan` with `vul` after the later clause", which the reader gives as a `u` denial
 * on the later clause's verb (`zazozon vehohel xun zazozor vowurol.`: `ehohe(z(azozo))`, `neg(owuro(z(azozo)))`). Each
 * member is row 1 (or row 2) on the outer reading's `on(Id)`; the order told is not a term. Only when the outer reading
 * has nothing but the list, and each member has a row and no frame but a first mention's; a written statement act word
 * (row 52), on the outer reading and its copy on each member, is used and goes to the notes. A first mention is
 * `nm(Id, Place)` on its member's id, so two members' first mentions stay apart, and a later member's resume binds the
 * earlier member's constant. Row 51: a later member's discourse hooks each do their job, as at the front; a withdrawing
 * hook (`el`, `em`, `ur`) leaves out the member before it, its rules and its `then` steps, and an excepting hook
 * (`ul`, `um`) skips its named members in that member's list or universal ({@link excepted}). Returns whether it wrote
 * it. The order is kept as data, as row 47 keeps `while`: each `xan` step adds `then(E1, E2)` on the two members'
 * claims ({@link thenRules}); a `xun` list adds none.
 */
export function clauseSequence(tr: Translator, outer: Reading): boolean {
  const list = outer.claim.clauses;
  const { verb, roles, predicate, details } = outer.claim;
  if (list?.kind !== "list" || list.values["series"] !== "a" || list.values["ending"] !== "n" || list.frames?.length || list.sharedDetails?.length) return false;
  if (verb || Object.keys(roles).length || predicate.length || details.length || outer.frames.some((f) => !statementAct(f)) || outer.links.length || outer.unread.length || outer.stanceLists?.length) return false;
  const members = list.members.map((m) => (m.kind === "clause" ? m.reading : undefined));
  if (members.length < 2 || members.some((m) => !m || m.claim.clauses || tr.unrowed(m) || m.frames.some((f) => f.key !== "slot:newMember" && !statementAct(f)))) return false;
  const id = str(outer.id);
  const out: string[] = [];
  tr.visited = [outer, ...(members as Reading[])];
  // Row 51: a later clause's discourse hooks, each by its own job as at the front (rows 37, 41, 42). A withdrawing hook
  // takes back the clause before it: that member's rules are not written, and it is no `then` step.
  const hooks = (members as Reading[]).map((m) => {
    const talk: Talk = { used: [] };
    for (const l of m.links) if (discourseHook(l) && (KEPT_HOOKS.has(l.values?.["job"] ?? "") || pointBack(l, talk))) talk.used.push(l);
    return talk;
  });
  const gone = new Set<ReadingId>();
  for (const talk of hooks) {
    tr.use(...talk.used);
    if (talk.withdraws && members.some((m) => m!.id === talk.withdraws)) gone.add(talk.withdraws);
    else if (talk.withdraws) tr.withdrawn.add(talk.withdraws);
  }
  for (const member of members as Reading[]) {
    for (const f of member.frames) if (f.hosted) tr.newMembers.add(f.hosted);
    tr.use(...member.frames);
    const ok = tr.body(member, tr.readingFrames(member), { reading: member, id, subst: new Map(), asserted: true, out: gone.has(member.id) ? [] : out });
    if (ok !== true) {
      tr.leave(outer, ok);
      return true;
    }
  }
  if (!isThenNot(list.join)) thenRules(tr, members as Reading[], { reading: outer, id, subst: new Map(), asserted: false, out }, gone);
  tr.use(list, ...outer.frames);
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
  tr.readings.push(outer.id);
  tr.lines.push(`% ${outer.id}`, `on(${id}).`, ...out);
  return true;
}

/**
 * Row 50's order (clause-sequence.md#clause-sequence): for each `xan` step, `holds(then(E1, E2)) :- on(Id).`, E1 and E2
 * the two members' claims as row 1 writes them (`zazozon vehohel xan zazozor vowurol.`:
 * `then(ehohe(z(azozo)),owuro(z(azozo)))`), kept apart from `while` and `cause`. A step with a withdrawn member in
 * `gone` (row 51) is not written.
 */
export function thenRules(tr: Translator, members: readonly Reading[], ctx: Ctx, gone: ReadonlySet<ReadingId> = new Set()): void {
  const terms = members.map((m) => (gone.has(m.id) ? undefined : tr.claim(m.claim, { ...ctx, reading: m })));
  for (let i = 1; i < terms.length; i++) {
    const [e1, e2] = [terms[i - 1], terms[i]];
    if (e1 && e2) for (const r of filledRules(50, { values: { E1: e1, E2: e2 } })) tr.rule(ctx, r.head, r.body, r.kind);
  }
}
